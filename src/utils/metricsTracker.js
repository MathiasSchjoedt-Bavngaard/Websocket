// O(1)-memory sliding-window WebSocket metrics tracker, duplicate socket detector,
// and duplicate subscription detector. Runs strictly inside DevTools RAM.

export const RING_WINDOW_SECONDS = 60;
export const MAX_EVENT_TYPES = 200;
export const MAX_SUB_HASHES = 200;
export const DUPLICATE_SUB_WINDOW_MS = 5_000;

/**
 * Normalize a WebSocket URL to `origin + pathname` ONLY — stripping all query parameters
 * and credentials so auth tokens (?token=eyJ...) can never leak into warnings or grouping keys.
 */
export function normalizeWsUrlForGrouping(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return "unknown";
  try {
    const parsed = new URL(rawUrl);
    return `${parsed.protocol}//${parsed.host}${parsed.pathname}`;
  } catch {
    return rawUrl.split("?")[0].split("#")[0];
  }
}

/**
 * Non-cryptographic 32-bit FNV-1a hash so we never store full payloads in duplicate-sub maps.
 */
export function fnv1aHash(str) {
  let hash = 0x811c9dc5;
  const s = String(str ?? "");
  const limit = Math.min(s.length, 4096);
  for (let i = 0; i < limit; i += 1) {
    hash ^= s.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function estimateByteLength(data) {
  if (typeof data === "string") return data.length;
  if (data instanceof ArrayBuffer) return data.byteLength;
  if (data instanceof Uint8Array) return data.byteLength;
  if (data && typeof data.size === "number") return data.size;
  return 0;
}

function extractEventTypeLabel(rawData) {
  if (typeof rawData !== "string" || rawData.length > 64 * 1024) return null;
  const trimmed = rawData.trim();
  if (!trimmed.startsWith("{")) return null;
  try {
    const obj = JSON.parse(trimmed.endsWith("\x1e") ? trimmed.slice(0, -1) : trimmed);
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return null;
    for (const k of ["type", "event", "action", "method", "target", "cmd", "op"]) {
      if (Object.prototype.hasOwnProperty.call(obj, k) && typeof obj[k] === "string" && obj[k].trim()) {
        return obj[k].trim().slice(0, 64);
      }
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Compute live throughput metrics, sparkline buckets, top event types, duplicate active connections,
 * and duplicate outbound subscription warnings using bounded ES Maps and a fixed 60-second ring buffer.
 */
export function computeLiveMetrics(websocketEvents = [], connectionsMap = new Map(), now = Date.now()) {
  const nowSec = Math.floor(now / 1000);
  const ring = Array.from({ length: RING_WINDOW_SECONDS }, (_, idx) => ({
    sec: nowSec - (RING_WINDOW_SECONDS - 1 - idx),
    inCount: 0,
    outCount: 0,
    inBytes: 0,
    outBytes: 0,
  }));

  const eventTypes = new Map();
  const subTracker = new Map(); // `${connId}:${hash}` -> { count, lastTs, label, connectionId }
  let totalBytes = 0;
  let totalIn = 0;
  let totalOut = 0;

  for (const ev of websocketEvents) {
    if (!ev || ev.type !== "message") continue;
    const bytes = estimateByteLength(ev.data);
    totalBytes += bytes;

    const isOut = ev.direction === "outgoing" || ev.direction === "send";
    if (isOut) totalOut += 1;
    else totalIn += 1;

    const evSec = Math.floor((ev.timestamp || 0) / 1000);
    const offset = evSec - (nowSec - RING_WINDOW_SECONDS + 1);
    if (offset >= 0 && offset < RING_WINDOW_SECONDS) {
      const bucket = ring[offset];
      if (isOut) {
        bucket.outCount += 1;
        bucket.outBytes += bytes;
      } else {
        bucket.inCount += 1;
        bucket.inBytes += bytes;
      }
    }

    // Top event types (bounded to MAX_EVENT_TYPES = 200, excess grouped into "__other__")
    const label = extractEventTypeLabel(ev.data);
    if (label) {
      const bucketKey = eventTypes.has(label)
        ? label
        : eventTypes.size < MAX_EVENT_TYPES
        ? label
        : "__other__";
      const prev = eventTypes.get(bucketKey) || { count: 0, bytes: 0 };
      eventTypes.set(bucketKey, { count: prev.count + 1, bytes: prev.bytes + bytes });
    }

    // Duplicate outbound subscription heuristic (bounded to MAX_SUB_HASHES = 200, hash only)
    if (isOut && typeof ev.data === "string" && ev.data.length > 0) {
      const lower = ev.data.toLowerCase();
      const looksLikeSub =
        lower.includes("subscribe") || lower.includes("join") || lower.includes("watch");
      if (looksLikeSub) {
        const hash = fnv1aHash(ev.data);
        const key = `${ev.id || "conn"}:${hash}`;
        if (subTracker.has(key)) {
          const entry = subTracker.get(key);
          if ((ev.timestamp || 0) - entry.lastTs <= DUPLICATE_SUB_WINDOW_MS) {
            entry.count += 1;
            entry.lastTs = ev.timestamp || entry.lastTs;
          } else {
            entry.lastTs = ev.timestamp || entry.lastTs;
          }
        } else if (subTracker.size < MAX_SUB_HASHES) {
          subTracker.set(key, {
            connectionId: ev.id || "conn",
            hash,
            label: label || "subscribe",
            count: 1,
            lastTs: ev.timestamp || 0,
          });
        }
      }
    }
  }

  // Current 1-second rate (last bucket)
  const latestBucket = ring[RING_WINDOW_SECONDS - 1];
  const inMsgsPerSec = latestBucket.inCount;
  const outMsgsPerSec = latestBucket.outCount;
  const kbPerSec = Number(((latestBucket.inBytes + latestBucket.outBytes) / 1024).toFixed(2));

  // Duplicate active connections grouped strictly by sanitized origin + pathname
  const activeByNormalizedUrl = new Map();
  let activeSocketCount = 0;
  if (connectionsMap && typeof connectionsMap.values === "function") {
    for (const conn of connectionsMap.values()) {
      if (!conn) continue;
      if (conn.status === "open" || conn.status === "connecting") {
        activeSocketCount += 1;
        const safeUrl = normalizeWsUrlForGrouping(conn.url);
        const list = activeByNormalizedUrl.get(safeUrl) || [];
        list.push({ id: conn.id, timestamp: conn.timestamp || 0 });
        activeByNormalizedUrl.set(safeUrl, list);
      }
    }
  }

  const duplicateConnections = [];
  for (const [safeUrl, list] of activeByNormalizedUrl.entries()) {
    if (list.length >= 2) {
      duplicateConnections.push({
        url: safeUrl,
        count: list.length,
        connectionIds: list.map((c) => c.id),
      });
    }
  }

  const duplicateSubscriptions = [];
  for (const entry of subTracker.values()) {
    if (entry.count >= 2) {
      duplicateSubscriptions.push(entry);
    }
  }

  const topEventTypes = Array.from(eventTypes.entries())
    .map(([name, info]) => ({ name, count: info.count, bytes: info.bytes }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  return {
    inMsgsPerSec,
    outMsgsPerSec,
    kbPerSec,
    totalBytes,
    totalIn,
    totalOut,
    activeSocketCount,
    sparkline: ring.map((b) => b.inCount + b.outCount),
    topEventTypes,
    duplicateConnections,
    duplicateSubscriptions,
  };
}

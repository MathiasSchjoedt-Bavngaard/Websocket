// Pure, deterministic WebSocket Request <-> Response correlation engine and RTT calculator.
// Runs strictly inside the DevTools panel with bounded memory and prototype-pollution guards.

export const MAX_PENDING = 500;
export const MAX_PAIRS = 2000;
export const MAX_PATH_DEPTH = 6;
export const MAX_PARSE_BYTES = 512 * 1024;
export const DEFAULT_TIMEOUT_MS = 10_000;

const FORBIDDEN_SEGMENTS = new Set(["__proto__", "constructor", "prototype"]);
const BUILTIN_KEYS = [
  "id",
  "requestId",
  "request_id",
  "requestID",
  "correlationId",
  "correlation_id",
  "msgId",
  "seq",
  "invocationId",
];

/**
 * Safely traverse a dot-separated path on an object, rejecting prototype-pollution keys
 * and enforcing MAX_PATH_DEPTH.
 * @param {unknown} obj
 * @param {string} dotPath
 * @returns {string|number|null}
 */
export function safeGetByPath(obj, dotPath) {
  if (!obj || typeof obj !== "object" || typeof dotPath !== "string") return null;
  const trimmed = dotPath.trim();
  if (!trimmed) return null;

  const segments = trimmed.split(".");
  if (segments.length > MAX_PATH_DEPTH) return null;

  let current = obj;
  for (const seg of segments) {
    if (!seg || FORBIDDEN_SEGMENTS.has(seg)) return null;
    if (!current || typeof current !== "object") return null;
    if (!Object.prototype.hasOwnProperty.call(current, seg)) return null;
    current = current[seg];
  }

  if (typeof current === "string" && current.trim().length > 0 && current.length <= 256) {
    return current.trim();
  }
  if (typeof current === "number" && Number.isFinite(current)) {
    return String(current);
  }
  return null;
}

/**
 * Extract a Socket.IO ack ID if the frame uses Engine.IO/Socket.IO ack framing
 * (e.g. `4217["event",...]` or `42/admin,17[...]` <-> `4317[...]` or `43/admin,17[...]`).
 * @param {string} text
 * @returns {string|null}
 */
function extractSocketIoAckId(text) {
  // Packet 42 (EVENT) or 43 (ACK), optional /namespace, then digits immediately before '['
  const match = /^4[23](?:\/[^,\[]+,)?(\d+)\[/.exec(text);
  return match ? `sio_ack:${match[1]}` : null;
}

/**
 * Extract a correlation key from raw WebSocket message text.
 * Skips payloads larger than MAX_PARSE_BYTES to avoid UI stalls.
 * @param {unknown} rawData
 * @param {string} [customPath=""]
 * @returns {string|null}
 */
export function extractCorrelationKey(rawData, customPath = "") {
  if (typeof rawData !== "string") return null;
  if (rawData.length === 0 || rawData.length > MAX_PARSE_BYTES) return null;

  const trimmed = rawData.trim();
  if (!trimmed) return null;

  // 1. Socket.IO ack fast-path
  const sioKey = extractSocketIoAckId(trimmed);
  if (sioKey) return sioKey;

  // 2. JSON / SignalR (strip trailing \x1e record separator if present)
  const jsonCandidate = trimmed.endsWith("\x1e") ? trimmed.slice(0, -1) : trimmed;
  if (jsonCandidate[0] !== "{") return null;

  let parsed;
  try {
    parsed = JSON.parse(jsonCandidate);
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;

  // 2a. User-configured custom dot-path takes priority
  if (customPath && customPath.trim()) {
    const customVal = safeGetByPath(parsed, customPath);
    if (customVal !== null) return String(customVal);
  }

  // 2b. Built-in heuristics
  for (const key of BUILTIN_KEYS) {
    if (Object.prototype.hasOwnProperty.call(parsed, key)) {
      const val = parsed[key];
      if (typeof val === "string" && val.trim().length > 0 && val.length <= 256) {
        return val.trim();
      }
      if (typeof val === "number" && Number.isFinite(val)) {
        return String(val);
      }
    }
  }

  return null;
}

/**
 * Build a bounded, per-connection Request <-> Response correlation index.
 * Evaluates timeouts lazily using `now` (zero per-request timers).
 *
 * @param {Array} messages - Chronological or unsorted messages for a single connection
 * @param {Object} [options]
 * @param {string} [options.connectionId="default"]
 * @param {string} [options.customPath=""]
 * @param {number} [options.timeoutMs=10000]
 * @param {number} [options.now=Date.now()]
 * @returns {{ byMessageId: Map<string, object>, stats: { matched: number, pending: number, timedOut: number, avgRttMs: number } }}
 */
export function buildCorrelationIndex(
  messages,
  {
    connectionId = "default",
    customPath = "",
    timeoutMs = DEFAULT_TIMEOUT_MS,
    now = Date.now(),
  } = {}
) {
  const byMessageId = new Map();
  const pending = new Map();
  const pairOrder = [];
  const stats = { matched: 0, pending: 0, timedOut: 0, avgRttMs: 0 };

  if (!Array.isArray(messages) || messages.length === 0) {
    return { byMessageId, stats };
  }

  // Process in ascending chronological order without mutating caller array
  const chronological = [...messages].sort(
    (a, b) => (a.timestamp || 0) - (b.timestamp || 0)
  );

  let totalRtt = 0;

  for (const msg of chronological) {
    if (!msg || !msg.messageId) continue;
    const dir = msg.direction;
    if (dir !== "outgoing" && dir !== "incoming" && dir !== "send" && dir !== "receive") {
      continue;
    }

    const key = extractCorrelationKey(msg.data, customPath);
    if (!key) continue;

    // Namespace strictly by connectionId to prevent cross-connection bleed
    const scopedKey = `${connectionId}:${key}`;
    const isOutbound = dir === "outgoing" || dir === "send";

    if (isOutbound) {
      if (pending.size >= MAX_PENDING) {
        const oldestKey = pending.keys().next().value;
        if (oldestKey !== undefined) {
          pending.delete(oldestKey);
        }
      }
      const entry = {
        role: "request",
        key,
        requestMsgId: msg.messageId,
        sentAt: msg.timestamp || 0,
        status: "pending",
        rttMs: null,
        pairedMessageId: null,
      };
      pending.set(scopedKey, entry);
      byMessageId.set(msg.messageId, entry);
    } else {
      const pendingEntry = pending.get(scopedKey);
      if (pendingEntry) {
        const rttMs = Math.max(0, (msg.timestamp || 0) - pendingEntry.sentAt);
        pending.delete(scopedKey);

        const reqRecord = {
          role: "request",
          key,
          requestMsgId: pendingEntry.requestMsgId,
          responseMsgId: msg.messageId,
          pairedMessageId: msg.messageId,
          sentAt: pendingEntry.sentAt,
          receivedAt: msg.timestamp || 0,
          rttMs,
          status: "matched",
        };
        const resRecord = {
          role: "response",
          key,
          requestMsgId: pendingEntry.requestMsgId,
          responseMsgId: msg.messageId,
          pairedMessageId: pendingEntry.requestMsgId,
          sentAt: pendingEntry.sentAt,
          receivedAt: msg.timestamp || 0,
          rttMs,
          status: "matched",
        };

        byMessageId.set(pendingEntry.requestMsgId, reqRecord);
        byMessageId.set(msg.messageId, resRecord);
        pairOrder.push([pendingEntry.requestMsgId, msg.messageId]);
        stats.matched += 1;
        totalRtt += rttMs;

        // Enforce MAX_PAIRS FIFO cap
        while (pairOrder.length > MAX_PAIRS) {
          const [oldReqId, oldResId] = pairOrder.shift();
          byMessageId.delete(oldReqId);
          byMessageId.delete(oldResId);
        }
      }
    }
  }

  // Lazily mark unanswered requests as pending or timedOut
  const safeTimeout = Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : DEFAULT_TIMEOUT_MS;
  for (const entry of pending.values()) {
    const elapsed = Math.max(0, now - entry.sentAt);
    if (elapsed > safeTimeout) {
      entry.status = "timeout";
      entry.elapsedMs = elapsed;
      stats.timedOut += 1;
    } else {
      entry.status = "pending";
      entry.elapsedMs = elapsed;
      stats.pending += 1;
    }
  }

  if (stats.matched > 0) {
    stats.avgRttMs = Math.round(totalRtt / stats.matched);
  }

  return { byMessageId, stats };
}

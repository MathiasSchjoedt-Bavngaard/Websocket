// Smart Heartbeat Detector & Overdue ("Zombie") Connection Heuristic.
// Zero dynamic regex compilation; bounded ring buffer of last 10 heartbeat intervals.

export const MAX_HEARTBEAT_INSPECT_CHARS = 256;
export const HEARTBEAT_WINDOW_SIZE = 10;
export const MIN_OVERDUE_MS = 10_000;

const PLAIN_HEARTBEATS = new Set(["ping", "pong", "hb", "heartbeat", "2", "3"]);
const GRAPHQL_HEARTBEAT_TYPES = new Set(["ka", "ping", "pong"]);

/**
 * Determine whether a captured WebSocket message is a keep-alive / heartbeat frame.
 * Never compiles user-supplied regexes (ReDoS-proof).
 *
 * @param {object} msg
 * @param {string} [customLiteral=""] Optional literal exact-match or "key=value" rule
 * @returns {boolean}
 */
export function isHeartbeatMessage(msg, customLiteral = "") {
  if (!msg || msg.type === "connection" || msg.type === "open" || msg.type === "close" || msg.type === "error") {
    return false;
  }
  if (typeof msg.data !== "string") return false;
  if (msg.data.length > MAX_HEARTBEAT_INSPECT_CHARS) return false;

  const raw = msg.data;
  const trimmed = raw.trim();

  // STOMP / newline-only heartbeat
  if (raw === "\n" || raw === "\r\n") return true;

  // Plain text / Socket.IO Engine.IO ping(2)/pong(3)
  if (PLAIN_HEARTBEATS.has(trimmed.toLowerCase())) return true;

  // Custom literal rule (exact string or JSON key=value)
  const rule = typeof customLiteral === "string" ? customLiteral.trim() : "";
  if (rule && !rule.includes("=")) {
    if (trimmed.toLowerCase() === rule.toLowerCase()) return true;
  }

  // JSON-based heartbeats (SignalR {"type":6}, GraphQL-WS {"type":"ka"|"ping"|"pong"}, custom key=value)
  const jsonText = trimmed.endsWith("\x1e") ? trimmed.slice(0, -1) : trimmed;
  if (jsonText.startsWith("{") && jsonText.endsWith("}")) {
    try {
      const parsed = JSON.parse(jsonText);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        const keys = Object.keys(parsed);
        // SignalR ping frame
        if (parsed.type === 6 && keys.length === 1) return true;
        // GraphQL-WS / subscriptions-transport-ws keepalive
        if (
          typeof parsed.type === "string" &&
          GRAPHQL_HEARTBEAT_TYPES.has(parsed.type.toLowerCase()) &&
          keys.length <= 2
        ) {
          return true;
        }
        // Safe custom key=value matcher (rejects prototype keys)
        if (rule && rule.includes("=")) {
          const [k, v] = rule.split("=", 2).map((s) => s.trim());
          if (
            k &&
            k !== "__proto__" &&
            k !== "constructor" &&
            k !== "prototype" &&
            Object.prototype.hasOwnProperty.call(parsed, k) &&
            String(parsed[k]).toLowerCase() === v.toLowerCase()
          ) {
            return true;
          }
        }
      }
    } catch {
      return false;
    }
  }

  return false;
}

/**
 * Analyze heartbeat cadence over a connection's messages using a bounded 10-beat window.
 * @param {Array} messages
 * @param {{ now?: number, isOpen?: boolean, customMatcher?: string }} [options]
 */
export function analyzeHeartbeats(
  messages,
  { now = Date.now(), isOpen = true, customMatcher = "" } = {}
) {
  const recentTimestamps = [];
  let count = 0;

  if (Array.isArray(messages)) {
    const sorted = [...messages].sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
    for (const msg of sorted) {
      if (isHeartbeatMessage(msg, customMatcher)) {
        count += 1;
        recentTimestamps.push(msg.timestamp || 0);
        if (recentTimestamps.length > HEARTBEAT_WINDOW_SIZE + 1) {
          recentTimestamps.shift();
        }
      }
    }
  }

  if (count === 0) {
    return {
      count: 0,
      expectedIntervalMs: null,
      lastHeartbeatAt: null,
      silentMs: null,
      isOverdue: false,
    };
  }

  const lastHeartbeatAt = recentTimestamps[recentTimestamps.length - 1];
  const intervals = [];
  for (let i = 1; i < recentTimestamps.length; i += 1) {
    const delta = recentTimestamps[i] - recentTimestamps[i - 1];
    if (delta > 0) intervals.push(delta);
  }

  let expectedIntervalMs = null;
  if (intervals.length > 0) {
    intervals.sort((a, b) => a - b);
    expectedIntervalMs = intervals[Math.floor(intervals.length / 2)];
  }

  const silentMs = Math.max(0, now - lastHeartbeatAt);
  const overdueThreshold = expectedIntervalMs
    ? Math.max(expectedIntervalMs * 2.5, MIN_OVERDUE_MS)
    : null;
  const isOverdue = Boolean(isOpen && overdueThreshold !== null && silentMs > overdueThreshold);

  return {
    count,
    expectedIntervalMs,
    lastHeartbeatAt,
    silentMs,
    isOverdue,
  };
}

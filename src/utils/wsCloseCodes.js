// Complete RFC 6455 WebSocket close-code dictionary (1000-4999) with debugging hints.

const STANDARD_CLOSE_CODES = new Map([
  [1000, {
    title: "Normal Closure",
    severity: "info",
    hint: "The connection completed its purpose and closed cleanly.",
  }],
  [1001, {
    title: "Going Away",
    severity: "info",
    hint: "Server shutting down or browser navigating away from the page.",
  }],
  [1002, {
    title: "Protocol Error",
    severity: "error",
    hint: "Peer terminated due to malformed WebSocket framing or subprotocol violation.",
  }],
  [1003, {
    title: "Unsupported Data",
    severity: "error",
    hint: "Peer received a data type (text vs binary) it cannot accept.",
  }],
  [1005, {
    title: "No Status Received",
    severity: "warn",
    hint: "No close code was present in the close frame (browser-synthesized).",
  }],
  [1006, {
    title: "Abnormal Closure",
    severity: "error",
    hint: "Connection dropped without a close frame — check network drop, proxy idle timeout, TLS/CORS rejection, or backend crash.",
  }],
  [1007, {
    title: "Invalid Payload Data",
    severity: "error",
    hint: "Non-UTF-8 bytes in a text frame or payload inconsistent with message type.",
  }],
  [1008, {
    title: "Policy Violation",
    severity: "error",
    hint: "Often indicates expired auth token, missing permissions, or rate-limit enforcement.",
  }],
  [1009, {
    title: "Message Too Big",
    severity: "error",
    hint: "Frame exceeded the server's maximum payload size limit.",
  }],
  [1010, {
    title: "Mandatory Extension Missing",
    severity: "error",
    hint: "Client expected one or more WebSocket extensions not negotiated by the server.",
  }],
  [1011, {
    title: "Internal Server Error",
    severity: "error",
    hint: "Server encountered an unexpected exception while handling the connection.",
  }],
  [1012, {
    title: "Service Restart",
    severity: "warn",
    hint: "Server is restarting — client should reconnect with backoff.",
  }],
  [1013, {
    title: "Try Again Later",
    severity: "warn",
    hint: "Server temporarily overloaded — retry connection after a delay.",
  }],
  [1014, {
    title: "Bad Gateway",
    severity: "error",
    hint: "Upstream server behind a proxy/gateway returned an invalid response.",
  }],
  [1015, {
    title: "TLS Handshake Failure",
    severity: "error",
    hint: "TLS certificate or handshake verification failed (browser-synthesized).",
  }],
]);

/**
 * Decode any WebSocket close code (1000-4999) into structured diagnostic metadata.
 * @param {number} code
 * @returns {{ code: number, title: string, severity: 'info'|'warn'|'error', hint: string }}
 */
export function describeCloseCode(code) {
  const num = Number(code);
  if (!Number.isInteger(num)) {
    return {
      code: 0,
      title: "Unknown Close Code",
      severity: "warn",
      hint: "No valid numeric close code was reported.",
    };
  }

  if (STANDARD_CLOSE_CODES.has(num)) {
    return { code: num, ...STANDARD_CLOSE_CODES.get(num) };
  }

  if (num >= 3000 && num <= 3999) {
    return {
      code: num,
      title: "Library / Framework Close Code",
      severity: "warn",
      hint: "Registered by a WebSocket library or framework (range 3000–3999). Check the close reason.",
    };
  }

  if (num >= 4000 && num <= 4999) {
    return {
      code: num,
      title: "Application-Defined Close Code",
      severity: "warn",
      hint: "Private application close code (range 4000–4999). Inspect the server's close reason string.",
    };
  }

  return {
    code: num,
    title: "Reserved / Non-Standard Code",
    severity: "warn",
    hint: "Outside standard RFC 6455 definitions.",
  };
}

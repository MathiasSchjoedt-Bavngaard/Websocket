// SignalR JSON Hub Protocol decoder (\x1e record-separator delimited, supports batched frames).

const SIGNALR_TYPES = {
  1: "INVOCATION",
  2: "STREAM_ITEM",
  3: "COMPLETION",
  4: "STREAM_INVOCATION",
  5: "CANCEL_INVOCATION",
  6: "PING",
  7: "CLOSE",
};

export function decodeSignalR(raw) {
  if (typeof raw !== "string" || !raw.includes("\x1e")) return null;

  const chunks = raw.split("\x1e").filter((part) => part.trim().length > 0);
  if (chunks.length === 0) return null;

  const frames = [];
  for (const chunk of chunks) {
    try {
      const parsed = JSON.parse(chunk);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
      frames.push(parsed);
    } catch {
      return null;
    }
  }

  const first = frames[0];
  const typeLabel = SIGNALR_TYPES[first.type] || (first.protocol ? "HANDSHAKE" : "FRAME");
  const summary =
    frames.length > 1
      ? `SignalR batch (${frames.length} frames · ${typeLabel})`
      : first.target
      ? `SignalR ${typeLabel}: ${first.target}`
      : `SignalR ${typeLabel}`;

  return {
    protocol: "signalr",
    summary,
    meta: {
      frameCount: frames.length,
      packetType: typeLabel,
      target: first.target || null,
      invocationId: first.invocationId || null,
    },
    payload: frames.length === 1 ? first : frames,
    truncated: false,
  };
}

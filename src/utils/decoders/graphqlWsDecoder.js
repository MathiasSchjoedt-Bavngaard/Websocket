// GraphQL-WS (graphql-transport-ws & legacy subscriptions-transport-ws) + JSON-RPC 2.0 decoder.

const GQL_TYPES = new Set([
  "connection_init",
  "connection_ack",
  "connection_terminate",
  "connection_error",
  "ping",
  "pong",
  "ka",
  "subscribe",
  "start",
  "next",
  "data",
  "error",
  "complete",
  "stop",
]);

export function decodeGraphqlOrJsonRpc(raw) {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("{") || !trimmed.endsWith("}")) return null;

  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;

  // JSON-RPC 2.0
  if (parsed.jsonrpc === "2.0") {
    const kind = parsed.method
      ? `RPC ${parsed.method}`
      : parsed.error
      ? `RPC Error (${parsed.error.code ?? "?"})`
      : "RPC Result";
    const summary = parsed.id !== undefined ? `${kind} (id: ${parsed.id})` : kind;
    return {
      protocol: "jsonrpc",
      summary,
      meta: {
        method: parsed.method || null,
        id: parsed.id ?? null,
        hasError: Boolean(parsed.error),
      },
      payload: parsed,
      truncated: false,
    };
  }

  // GraphQL-WS
  if (typeof parsed.type === "string" && GQL_TYPES.has(parsed.type)) {
    const opName = parsed.payload?.operationName || null;
    const summaryParts = [`GraphQL ${parsed.type}`];
    if (opName) summaryParts.push(opName);
    if (parsed.id !== undefined) summaryParts.push(`#${parsed.id}`);
    return {
      protocol: "graphql-ws",
      summary: summaryParts.join(" · "),
      meta: {
        packetType: parsed.type,
        id: parsed.id ?? null,
        operationName: opName,
      },
      payload: parsed,
      truncated: false,
    };
  }

  return null;
}

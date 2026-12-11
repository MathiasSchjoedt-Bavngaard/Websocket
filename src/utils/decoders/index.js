// Protocol-Aware Decoder Registry with WeakMap auto-GC cache and manual override support.

import { decodeSocketIo } from "./socketIoDecoder.js";
import { decodeSignalR } from "./signalRDecoder.js";
import { decodeGraphqlOrJsonRpc } from "./graphqlWsDecoder.js";
import { decodeCbor, decodeMessagePack, detectCompressionFormat, safeDecompress } from "./binaryDecoder.js";

const decodeCache = new WeakMap();

function toBytes(data) {
  if (data instanceof Uint8Array) return data;
  if (data instanceof ArrayBuffer) return new Uint8Array(data);
  return null;
}

/**
 * Synchronously decode a WebSocket message (text or binary) into a unified envelope.
 * Caches results in a WeakMap keyed by message object when `mode === 'auto'`.
 */
export function decodeMessage(message, mode = "auto") {
  if (!message) return null;

  if (mode === "auto" && typeof message === "object" && decodeCache.has(message)) {
    return decodeCache.get(message);
  }

  const raw = message.data;
  let result = null;

  if (typeof raw === "string") {
    if (mode === "socketio" || mode === "auto") {
      result = decodeSocketIo(raw);
    }
    if (!result && (mode === "signalr" || mode === "auto")) {
      result = decodeSignalR(raw);
    }
    if (!result && (mode === "graphql-ws" || mode === "jsonrpc" || mode === "auto")) {
      const gqlOrRpc = decodeGraphqlOrJsonRpc(raw);
      if (gqlOrRpc && (mode === "auto" || gqlOrRpc.protocol === mode)) {
        result = gqlOrRpc;
      }
    }
    if (!result && (mode === "json" || mode === "auto")) {
      const trimmed = raw.trim();
      if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
        try {
          const parsed = JSON.parse(trimmed);
          result = {
            protocol: "json",
            summary: null,
            meta: {},
            payload: parsed,
            truncated: false,
          };
        } catch {
          // Fall through
        }
      }
    }
  } else {
    const bytes = toBytes(raw);
    if (bytes) {
      if (mode === "msgpack" || mode === "auto") {
        const mp = decodeMessagePack(bytes);
        if (mp.ok && mp.value !== null && typeof mp.value === "object") {
          result = {
            protocol: "msgpack",
            summary: `MessagePack (${bytes.length} B)`,
            meta: { byteLength: bytes.length },
            payload: mp.value,
            truncated: false,
          };
        }
      }
      if (!result && (mode === "cbor" || mode === "auto")) {
        const cb = decodeCbor(bytes);
        if (cb.ok && cb.value !== null && typeof cb.value === "object") {
          result = {
            protocol: "cbor",
            summary: `CBOR (${bytes.length} B)`,
            meta: { byteLength: bytes.length },
            payload: cb.value,
            truncated: false,
          };
        }
      }
    }
  }

  if (!result) {
    result = {
      protocol: message.isProtobuf ? "protobuf" : "raw",
      summary: null,
      meta: {},
      payload: raw,
      truncated: false,
    };
  }

  if (mode === "auto" && typeof message === "object") {
    decodeCache.set(message, result);
  }
  return result;
}

/**
 * Async helper for compressed binary payloads (gzip / deflate) with bomb guard and max 2 unwrap passes.
 */
export async function decodeBinaryAsync(bytes) {
  if (!(bytes instanceof Uint8Array)) return null;
  const format = detectCompressionFormat(bytes);
  if (format) {
    const decompressed = await safeDecompress(bytes, format);
    if (!decompressed.ok) {
      return {
        protocol: format,
        summary: decompressed.bombDetected ? "⚠ Decompression Bomb Blocked" : `${format} error`,
        meta: { format, bombDetected: Boolean(decompressed.bombDetected), error: decompressed.error },
        payload: { error: decompressed.error },
        truncated: Boolean(decompressed.bombDetected),
      };
    }
    const text = new TextDecoder("utf-8", { fatal: false }).decode(decompressed.bytes);
    const inner = decodeMessage({ data: text }, "auto");
    return {
      ...inner,
      meta: {
        ...inner.meta,
        compressedFormat: format,
        compressedBytes: bytes.length,
        decompressedBytes: decompressed.bytes.length,
      },
    };
  }
  return decodeMessage({ data: bytes }, "auto");
}

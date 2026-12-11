// Bounded, zero-eval pure-JS MessagePack & CBOR decoders + bomb-safe streaming gzip/deflate.

export const MAX_INPUT_BYTES = 1024 * 1024; // 1 MB
export const MAX_DECODE_DEPTH = 16;
export const MAX_COLLECTION_ITEMS = 5_000;
export const MAX_DECOMPRESSED_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_EXPANSION_RATIO = 50;

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const utf8Decoder = new TextDecoder("utf-8", { fatal: false });

function safeSetProp(obj, key, value) {
  const k = String(key);
  const safeKey = FORBIDDEN_KEYS.has(k) ? `[sanitized:${k}]` : k;
  Object.defineProperty(obj, safeKey, {
    value,
    enumerable: true,
    configurable: true,
    writable: true,
  });
}

/**
 * Streaming gzip/deflate decompression with strict byte & expansion-ratio bomb guards.
 * Aborts the stream immediately via reader.cancel() if either limit is exceeded.
 *
 * @param {Uint8Array} bytes
 * @param {'gzip'|'deflate'} format
 * @returns {Promise<{ ok: boolean, bytes?: Uint8Array, error?: string, bombDetected?: boolean }>}
 */
export async function safeDecompress(bytes, format = "gzip") {
  if (!(bytes instanceof Uint8Array) || bytes.length === 0) {
    return { ok: false, error: "Empty compressed payload" };
  }
  if (bytes.length > MAX_INPUT_BYTES) {
    return { ok: false, error: "Compressed payload exceeds 1 MB limit" };
  }
  if (typeof DecompressionStream !== "function") {
    return { ok: false, error: "DecompressionStream unavailable" };
  }

  const maxAllowed = Math.min(
    MAX_DECOMPRESSED_BYTES,
    Math.max(bytes.length * MAX_EXPANSION_RATIO, 64 * 1024)
  );

  let reader;
  try {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream(format));
    reader = stream.getReader();

    const chunks = [];
    let total = 0;

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value) {
        total += value.byteLength;
        if (total > maxAllowed) {
          await reader.cancel();
          return {
            ok: false,
            bombDetected: true,
            error: `Decompression aborted: output exceeded safety limit (${maxAllowed} bytes)`,
          };
        }
        chunks.push(value);
      }
    }

    const out = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      out.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return { ok: true, bytes: out };
  } catch (err) {
    try {
      if (reader) await reader.cancel();
    } catch {
      // Ignore cancel errors
    }
    return { ok: false, error: err?.message || "Decompression failed" };
  }
}

/**
 * Detect gzip (1f 8b) or zlib/deflate (78 9c / 78 da / 78 01) magic bytes.
 */
export function detectCompressionFormat(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 2) return null;
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) return "gzip";
  if (bytes[0] === 0x78 && (bytes[1] === 0x9c || bytes[1] === 0xda || bytes[1] === 0x01)) {
    return "deflate";
  }
  return null;
}

/**
 * Bounded pure-JS MessagePack decoder with strict bounds, depth, item, and prototype-pollution guards.
 * Never pre-allocates huge arrays from untrusted headers before verifying remaining bytes.
 */
export function decodeMessagePack(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length === 0 || bytes.length > MAX_INPUT_BYTES) {
    return { ok: false, error: "Invalid MessagePack input size" };
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 0;
  let totalItems = 0;

  function ensure(n) {
    if (n < 0 || offset + n > bytes.length) {
      throw new Error("Truncated MessagePack frame");
    }
  }

  function readArray(len, depth) {
    if (len > MAX_COLLECTION_ITEMS || len > bytes.length - offset) {
      throw new Error("MessagePack array length exceeds safe bounds");
    }
    const arr = [];
    for (let i = 0; i < len; i += 1) {
      totalItems += 1;
      if (totalItems > MAX_COLLECTION_ITEMS) throw new Error("Item limit exceeded");
      arr.push(readValue(depth + 1));
    }
    return arr;
  }

  function readMap(len, depth) {
    if (len > MAX_COLLECTION_ITEMS || len * 2 > bytes.length - offset) {
      throw new Error("MessagePack map length exceeds safe bounds");
    }
    const obj = {};
    for (let i = 0; i < len; i += 1) {
      totalItems += 1;
      if (totalItems > MAX_COLLECTION_ITEMS) throw new Error("Item limit exceeded");
      const k = readValue(depth + 1);
      const v = readValue(depth + 1);
      safeSetProp(obj, k, v);
    }
    return obj;
  }

  function readStr(len) {
    ensure(len);
    const slice = bytes.subarray(offset, offset + len);
    offset += len;
    return utf8Decoder.decode(slice);
  }

  function readBin(len) {
    ensure(len);
    const slice = bytes.subarray(offset, offset + len);
    offset += len;
    return `<bin:${slice.length}B>`;
  }

  function readValue(depth) {
    if (depth > MAX_DECODE_DEPTH) throw new Error("Max depth exceeded");
    ensure(1);
    const b = bytes[offset++];

    if (b <= 0x7f) return b; // positive fixint
    if (b >= 0xe0) return b - 256; // negative fixint
    if ((b & 0xe0) === 0xa0) return readStr(b & 0x1f); // fixstr
    if ((b & 0xf0) === 0x90) return readArray(b & 0x0f, depth); // fixarray
    if ((b & 0xf0) === 0x80) return readMap(b & 0x0f, depth); // fixmap

    switch (b) {
      case 0xc0: return null;
      case 0xc2: return false;
      case 0xc3: return true;
      case 0xc4: { ensure(1); const l = bytes[offset++]; return readBin(l); }
      case 0xc5: { ensure(2); const l = view.getUint16(offset); offset += 2; return readBin(l); }
      case 0xc6: { ensure(4); const l = view.getUint32(offset); offset += 4; return readBin(l); }
      case 0xca: { ensure(4); const v = view.getFloat32(offset); offset += 4; return v; }
      case 0xcb: { ensure(8); const v = view.getFloat64(offset); offset += 8; return v; }
      case 0xcc: { ensure(1); return bytes[offset++]; }
      case 0xcd: { ensure(2); const v = view.getUint16(offset); offset += 2; return v; }
      case 0xce: { ensure(4); const v = view.getUint32(offset); offset += 4; return v; }
      case 0xcf: { ensure(8); const v = Number(view.getBigUint64(offset)); offset += 8; return v; }
      case 0xd0: { ensure(1); const v = view.getInt8(offset); offset += 1; return v; }
      case 0xd1: { ensure(2); const v = view.getInt16(offset); offset += 2; return v; }
      case 0xd2: { ensure(4); const v = view.getInt32(offset); offset += 4; return v; }
      case 0xd3: { ensure(8); const v = Number(view.getBigInt64(offset)); offset += 8; return v; }
      case 0xd9: { ensure(1); const l = bytes[offset++]; return readStr(l); }
      case 0xda: { ensure(2); const l = view.getUint16(offset); offset += 2; return readStr(l); }
      case 0xdb: { ensure(4); const l = view.getUint32(offset); offset += 4; return readStr(l); }
      case 0xdc: { ensure(2); const l = view.getUint16(offset); offset += 2; return readArray(l, depth); }
      case 0xdd: { ensure(4); const l = view.getUint32(offset); offset += 4; return readArray(l, depth); }
      case 0xde: { ensure(2); const l = view.getUint16(offset); offset += 2; return readMap(l, depth); }
      case 0xdf: { ensure(4); const l = view.getUint32(offset); offset += 4; return readMap(l, depth); }
      default:
        throw new Error(`Unsupported MessagePack tag 0x${b.toString(16)}`);
    }
  }

  try {
    const value = readValue(0);
    if (offset !== bytes.length) {
      return { ok: false, error: "Trailing bytes after MessagePack value" };
    }
    return { ok: true, value };
  } catch (err) {
    return { ok: false, error: err?.message || "Invalid MessagePack" };
  }
}

/**
 * Bounded pure-JS CBOR decoder (RFC 8949 subset: ints, bytes, utf8, arrays, maps, floats, bool/null).
 */
export function decodeCbor(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length === 0 || bytes.length > MAX_INPUT_BYTES) {
    return { ok: false, error: "Invalid CBOR input size" };
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 0;
  let totalItems = 0;

  function ensure(n) {
    if (n < 0 || offset + n > bytes.length) {
      throw new Error("Truncated CBOR frame");
    }
  }

  function readLength(ai) {
    if (ai < 24) return ai;
    if (ai === 24) { ensure(1); return bytes[offset++]; }
    if (ai === 25) { ensure(2); const v = view.getUint16(offset); offset += 2; return v; }
    if (ai === 26) { ensure(4); const v = view.getUint32(offset); offset += 4; return v; }
    if (ai === 27) { ensure(8); const v = Number(view.getBigUint64(offset)); offset += 8; return v; }
    throw new Error("Unsupported CBOR additional info");
  }

  function readItem(depth) {
    if (depth > MAX_DECODE_DEPTH) throw new Error("Max CBOR depth exceeded");
    ensure(1);
    const initial = bytes[offset++];
    const major = initial >>> 5;
    const ai = initial & 0x1f;

    switch (major) {
      case 0: return readLength(ai);
      case 1: return -1 - readLength(ai);
      case 2: {
        const len = readLength(ai);
        ensure(len);
        offset += len;
        return `<bytes:${len}B>`;
      }
      case 3: {
        const len = readLength(ai);
        ensure(len);
        const s = utf8Decoder.decode(bytes.subarray(offset, offset + len));
        offset += len;
        return s;
      }
      case 4: {
        const len = readLength(ai);
        if (len > MAX_COLLECTION_ITEMS || len > bytes.length - offset) {
          throw new Error("CBOR array length exceeds safe bounds");
        }
        const arr = [];
        for (let i = 0; i < len; i += 1) {
          totalItems += 1;
          if (totalItems > MAX_COLLECTION_ITEMS) throw new Error("Item limit exceeded");
          arr.push(readItem(depth + 1));
        }
        return arr;
      }
      case 5: {
        const len = readLength(ai);
        if (len > MAX_COLLECTION_ITEMS || len * 2 > bytes.length - offset) {
          throw new Error("CBOR map length exceeds safe bounds");
        }
        const obj = {};
        for (let i = 0; i < len; i += 1) {
          totalItems += 1;
          if (totalItems > MAX_COLLECTION_ITEMS) throw new Error("Item limit exceeded");
          const k = readItem(depth + 1);
          const v = readItem(depth + 1);
          safeSetProp(obj, k, v);
        }
        return obj;
      }
      case 6: {
        readLength(ai); // semantic tag
        return readItem(depth + 1);
      }
      case 7: {
        if (ai === 20) return false;
        if (ai === 21) return true;
        if (ai === 22) return null;
        if (ai === 23) return undefined;
        if (ai === 26) { ensure(4); const v = view.getFloat32(offset); offset += 4; return v; }
        if (ai === 27) { ensure(8); const v = view.getFloat64(offset); offset += 8; return v; }
        throw new Error("Unsupported CBOR simple value");
      }
      default:
        throw new Error("Invalid CBOR major type");
    }
  }

  try {
    const value = readItem(0);
    if (offset !== bytes.length) {
      return { ok: false, error: "Trailing bytes after CBOR value" };
    }
    return { ok: true, value };
  } catch (err) {
    return { ok: false, error: err?.message || "Invalid CBOR" };
  }
}

/**
 * Utilities for converting WebSocket message strings into structured JS objects.
 * Handles standard JSON, double-encoded JSON strings, nested stringified JSON fields,
 * SignalR record separators (\x1e), and protocol-prefixed JSON payloads (e.g. Socket.IO).
 */

export function deepEqual(a, b) {
  if (a === b) return true;
  if (a === null || b === null) return a === b;
  if (typeof a !== typeof b) return false;
  if (typeof a !== "object") return false;

  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    return a.every((item, i) => deepEqual(item, b[i]));
  }

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;

  return keysA.every((key) => keysB.includes(key) && deepEqual(a[key], b[key]));
}

/**
 * Recursively parses string values that contain JSON objects or arrays.
 * Keeps primitive strings (like "123" or "true") untouched to avoid corrupting IDs.
 */
export function parseNestedJson(value, depth = 0) {
  if (depth > 20) return value;

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (
      (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
      (trimmed.startsWith("[") && trimmed.endsWith("]")) ||
      (trimmed.startsWith('"') && trimmed.endsWith('"'))
    ) {
      try {
        const parsed = JSON.parse(trimmed);
        if (typeof parsed === "object" && parsed !== null) {
          return parseNestedJson(parsed, depth + 1);
        }
        if (typeof parsed === "string" && parsed !== value) {
          const inner = parseNestedJson(parsed, depth + 1);
          if (typeof inner === "object" && inner !== null) {
            return inner;
          }
        }
      } catch {
        return value;
      }
    }
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => parseNestedJson(item, depth + 1));
  }

  if (value && typeof value === "object") {
    const result = {};
    for (const [key, val] of Object.entries(value)) {
      result[key] = parseNestedJson(val, depth + 1);
    }
    return result;
  }

  return value;
}

/**
 * Attempts to extract a JSON object or array embedded inside a protocol-prefixed string
 * (e.g. Socket.IO `42["event", {...}]` or SignalR `{...}\x1e`).
 */
export function findValidJson(text) {
  if (!text || typeof text !== "string") return null;

  // Strip trailing ASCII Record Separator (\x1e) used by SignalR
  const cleaned = text.replace(/\x1e+$/g, "").trim();
  if (cleaned !== text) {
    try {
      const parsed = JSON.parse(cleaned);
      if (typeof parsed === "object" && parsed !== null) {
        return parsed;
      }
    } catch {
      // fall through
    }
  }

  // Try matching outermost object or array
  const objIdx = cleaned.indexOf("{");
  const arrIdx = cleaned.indexOf("[");
  const candidates = [];

  if (objIdx !== -1) {
    const lastObj = cleaned.lastIndexOf("}");
    if (lastObj > objIdx) {
      candidates.push({ index: objIdx, slice: cleaned.slice(objIdx, lastObj + 1) });
    }
  }
  if (arrIdx !== -1) {
    const lastArr = cleaned.lastIndexOf("]");
    if (lastArr > arrIdx) {
      candidates.push({ index: arrIdx, slice: cleaned.slice(arrIdx, lastArr + 1) });
    }
  }

  // Prefer whichever starts earlier in the string
  candidates.sort((a, b) => a.index - b.index);

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate.slice);
      if (typeof parsed === "object" && parsed !== null) {
        return parsed;
      }
    } catch {
      // try next candidate
    }
  }

  return null;
}

/**
 * Parses a raw WebSocket message string into an inspectable JS object representation.
 */
export function parseMessageToObject(rawText) {
  if (!rawText || typeof rawText !== "string") {
    return {
      isValidJson: false,
      parsedData: null,
      displayData: String(rawText || ""),
      nestedParsedData: null,
      hasNestedData: false,
      hasPartialJson: false,
    };
  }

  try {
    let parsed;
    let hasPartialJson = false;

    try {
      parsed = JSON.parse(rawText);
      // Unwrap double-encoded JSON strings (e.g. `"{\"a\":1}"`)
      if (typeof parsed === "string") {
        const unwrapped = parseNestedJson(parsed);
        if (typeof unwrapped === "object" && unwrapped !== null) {
          parsed = unwrapped;
        } else {
          throw new Error("Primitive JSON string");
        }
      } else if (typeof parsed !== "object" || parsed === null) {
        throw new Error("Primitive JSON value");
      }
    } catch {
      parsed = findValidJson(rawText);
      if (!parsed) {
        throw new Error("No valid JSON found");
      }
      hasPartialJson = true;
    }

    const nestedParsed = parseNestedJson(parsed);
    const hasNestedData = !deepEqual(parsed, nestedParsed);

    return {
      isValidJson: true,
      parsedData: parsed,
      displayData: rawText,
      nestedParsedData: nestedParsed,
      hasNestedData,
      hasPartialJson,
    };
  } catch {
    return {
      isValidJson: false,
      parsedData: null,
      displayData: rawText,
      nestedParsedData: null,
      hasNestedData: false,
      hasPartialJson: false,
    };
  }
}

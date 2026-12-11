// Bounded, prototype-pollution-safe recursive JSON state diff engine.
// Runs strictly inside the DevTools panel.

import { parseMessageToObject } from "./jsonObjectUtils.js";

export const MAX_DIFF_DEPTH = 20;
export const MAX_DIFF_NODES = 10_000;
export const MAX_ARRAY_ITEMS = 500;
export const MAX_PAYLOAD_BYTES = 1024 * 1024; // 1 MB

const IDENTITY_KEYS = ["id", "key", "uuid"];
const EVENT_DISCRIMINATORS = ["type", "event", "action", "cmd", "op", "target", "method"];

function isPlainObject(val) {
  return val !== null && typeof val === "object" && !Array.isArray(val);
}

function escapeJsonPointer(segment) {
  return String(segment).replace(/~/g, "~0").replace(/\//g, "~1");
}

function detectIdentityKey(arrA, arrB) {
  if (arrA.length === 0 || arrB.length === 0) return null;
  if (!arrA.every(isPlainObject) || !arrB.every(isPlainObject)) return null;

  for (const candidate of IDENTITY_KEYS) {
    const aHas = arrA.every(
      (item) =>
        Object.prototype.hasOwnProperty.call(item, candidate) &&
        (typeof item[candidate] === "string" || typeof item[candidate] === "number")
    );
    const bHas = arrB.every(
      (item) =>
        Object.prototype.hasOwnProperty.call(item, candidate) &&
        (typeof item[candidate] === "string" || typeof item[candidate] === "number")
    );
    if (!aHas || !bHas) continue;

    // Ensure keys are unique within each array
    const setA = new Set(arrA.map((item) => String(item[candidate])));
    const setB = new Set(arrB.map((item) => String(item[candidate])));
    if (setA.size === arrA.length && setB.size === arrB.length) {
      return candidate;
    }
  }
  return null;
}

/**
 * Compute a bounded structural diff between two JS/JSON values.
 * Uses Map and Object.keys() exclusively to prevent prototype pollution.
 */
export function computeJsonDiff(before, after, options = {}) {
  const maxDepth = options.maxDepth ?? MAX_DIFF_DEPTH;
  const maxNodes = options.maxNodes ?? MAX_DIFF_NODES;
  const maxArrayItems = options.maxArrayItems ?? MAX_ARRAY_ITEMS;

  const budget = {
    nodes: 0,
    truncated: false,
    stats: { added: 0, removed: 0, changed: 0, unchanged: 0 },
  };

  function visit(a, b, path, depth) {
    if (budget.nodes >= maxNodes || depth > maxDepth) {
      budget.truncated = true;
      return { path, type: "unchanged", before: a, after: b, truncated: true };
    }
    budget.nodes += 1;

    if (Object.is(a, b)) {
      budget.stats.unchanged += 1;
      return { path, type: "unchanged", before: a, after: b };
    }

    // Both plain objects
    if (isPlainObject(a) && isPlainObject(b)) {
      const keySet = new Set([...Object.keys(a), ...Object.keys(b)]);
      const children = [];
      let hasDiff = false;

      for (const key of keySet) {
        const hasA = Object.prototype.hasOwnProperty.call(a, key);
        const hasB = Object.prototype.hasOwnProperty.call(b, key);
        const childPath = [...path, key];

        if (!hasA && hasB) {
          budget.nodes += 1;
          budget.stats.added += 1;
          hasDiff = true;
          children.push({ path: childPath, key, type: "added", after: b[key] });
        } else if (hasA && !hasB) {
          budget.nodes += 1;
          budget.stats.removed += 1;
          hasDiff = true;
          children.push({ path: childPath, key, type: "removed", before: a[key] });
        } else {
          const child = visit(a[key], b[key], childPath, depth + 1);
          child.key = key;
          if (child.type !== "unchanged") hasDiff = true;
          children.push(child);
        }

        if (budget.nodes >= maxNodes) {
          budget.truncated = true;
          break;
        }
      }

      return {
        path,
        type: hasDiff ? "changed" : "unchanged",
        kind: "object",
        children,
      };
    }

    // Both arrays
    if (Array.isArray(a) && Array.isArray(b)) {
      const sliceA = a.length > maxArrayItems ? a.slice(0, maxArrayItems) : a;
      const sliceB = b.length > maxArrayItems ? b.slice(0, maxArrayItems) : b;
      if (a.length > maxArrayItems || b.length > maxArrayItems) {
        budget.truncated = true;
      }

      const idKey = detectIdentityKey(sliceA, sliceB);
      const children = [];
      let hasDiff = false;

      if (idKey) {
        const mapA = new Map();
        const mapB = new Map();
        for (const item of sliceA) mapA.set(String(item[idKey]), item);
        for (const item of sliceB) mapB.set(String(item[idKey]), item);

        const allIds = new Set([...mapA.keys(), ...mapB.keys()]);
        for (const idVal of allIds) {
          const label = `[${idKey}=${idVal}]`;
          const childPath = [...path, label];
          const inA = mapA.has(idVal);
          const inB = mapB.has(idVal);
          if (!inA && inB) {
            budget.nodes += 1;
            budget.stats.added += 1;
            hasDiff = true;
            children.push({ path: childPath, key: label, type: "added", after: mapB.get(idVal) });
          } else if (inA && !inB) {
            budget.nodes += 1;
            budget.stats.removed += 1;
            hasDiff = true;
            children.push({ path: childPath, key: label, type: "removed", before: mapA.get(idVal) });
          } else {
            const child = visit(mapA.get(idVal), mapB.get(idVal), childPath, depth + 1);
            child.key = label;
            if (child.type !== "unchanged") hasDiff = true;
            children.push(child);
          }
          if (budget.nodes >= maxNodes) {
            budget.truncated = true;
            break;
          }
        }
      } else {
        const maxLen = Math.max(sliceA.length, sliceB.length);
        for (let i = 0; i < maxLen; i += 1) {
          const key = String(i);
          const childPath = [...path, key];
          if (i >= sliceA.length) {
            budget.nodes += 1;
            budget.stats.added += 1;
            hasDiff = true;
            children.push({ path: childPath, key, type: "added", after: sliceB[i] });
          } else if (i >= sliceB.length) {
            budget.nodes += 1;
            budget.stats.removed += 1;
            hasDiff = true;
            children.push({ path: childPath, key, type: "removed", before: sliceA[i] });
          } else {
            const child = visit(sliceA[i], sliceB[i], childPath, depth + 1);
            child.key = key;
            if (child.type !== "unchanged") hasDiff = true;
            children.push(child);
          }
          if (budget.nodes >= maxNodes) {
            budget.truncated = true;
            break;
          }
        }
      }

      return {
        path,
        type: hasDiff ? "changed" : "unchanged",
        kind: "array",
        children,
      };
    }

    // Primitive or type mismatch
    budget.stats.changed += 1;
    return { path, type: "changed", before: a, after: b };
  }

  const root = visit(before, after, [], 0);
  return {
    root,
    stats: budget.stats,
    truncated: budget.truncated,
    hasChanges: budget.stats.added + budget.stats.removed + budget.stats.changed > 0,
  };
}

/**
 * Parse and diff two raw WebSocket message strings (with nested JSON normalization and 1 MB guard).
 */
export function diffRawMessages(beforeRaw, afterRaw, options = {}) {
  const maxBytes = options.maxBytes ?? MAX_PAYLOAD_BYTES;
  if (
    (typeof beforeRaw === "string" && beforeRaw.length > maxBytes) ||
    (typeof afterRaw === "string" && afterRaw.length > maxBytes)
  ) {
    return {
      ok: false,
      error: "Payload exceeds 1 MB diff limit",
      truncated: true,
    };
  }

  const parsedA = parseMessageToObject(beforeRaw);
  const parsedB = parseMessageToObject(afterRaw);
  if (!parsedA.isValidJson || !parsedB.isValidJson) {
    return {
      ok: false,
      error: "Both messages must contain valid JSON to diff",
      truncated: false,
    };
  }

  const objA = parsedA.nestedParsedData ?? parsedA.parsedData;
  const objB = parsedB.nestedParsedData ?? parsedB.parsedData;
  return {
    ok: true,
    ...computeJsonDiff(objA, objB, options),
  };
}

function getEventDiscriminator(rawData) {
  const parsed = parseMessageToObject(rawData);
  if (!parsed.isValidJson) return null;
  const obj = parsed.nestedParsedData ?? parsed.parsedData;
  if (!isPlainObject(obj)) return null;
  for (const field of EVENT_DISCRIMINATORS) {
    if (Object.prototype.hasOwnProperty.call(obj, field) && typeof obj[field] === "string") {
      return `${field}:${obj[field]}`;
    }
  }
  return null;
}

/**
 * Find the most relevant previous message in the same connection and direction
 * (prefers matching event discriminator, falls back to immediately preceding JSON frame).
 */
export function findPreviousComparableMessage(messages, currentMessage) {
  if (!Array.isArray(messages) || !currentMessage) return null;

  const targetDiscriminator = getEventDiscriminator(currentMessage.data);
  const candidates = messages
    .filter(
      (m) =>
        m &&
        m.messageId !== currentMessage.messageId &&
        m.direction === currentMessage.direction &&
        (m.timestamp || 0) <= (currentMessage.timestamp || 0) &&
        typeof m.data === "string"
    )
    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  if (targetDiscriminator) {
    const sameType = candidates.find((m) => getEventDiscriminator(m.data) === targetDiscriminator);
    if (sameType) return sameType;
  }

  return candidates.find((m) => parseMessageToObject(m.data).isValidJson) || null;
}

/**
 * Convert a diff result into an RFC 6902 JSON Patch array.
 */
export function toRfc6902Patch(diffResult) {
  const ops = [];
  if (!diffResult || !diffResult.root) return ops;

  function collect(node) {
    if (!node || node.type === "unchanged") return;
    const pointer = "/" + node.path.map(escapeJsonPointer).join("/");

    if (node.type === "added") {
      ops.push({ op: "add", path: pointer, value: node.after });
    } else if (node.type === "removed") {
      ops.push({ op: "remove", path: pointer });
    } else if (Array.isArray(node.children)) {
      for (const child of node.children) collect(child);
    } else if (node.type === "changed") {
      ops.push({ op: "replace", path: pointer, value: node.after });
    }
  }

  collect(diffResult.root);
  return ops;
}

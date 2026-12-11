// Incremental, bounded JSON -> TypeScript Interface & JSON Schema (Draft 2020-12) inference engine.
// Emits ONLY structural types (zero raw payload values) and uses ES Maps to prevent prototype pollution.

import { parseMessageToObject } from "./jsonObjectUtils.js";

export const MAX_SCHEMA_BUCKETS = 100;
export const MAX_SCHEMA_DEPTH = 12;
export const MAX_PROPERTIES_PER_OBJECT = 200;
export const MAX_ARRAY_SAMPLE = 20;
export const MAX_UNION_VARIANTS = 8;

const SIMPLE_IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const DISCRIMINATORS = ["type", "event", "action", "cmd", "op", "target", "method"];

/**
 * Sanitize an arbitrary event label into a safe PascalCase TypeScript identifier.
 */
export function sanitizeInterfaceName(raw) {
  if (typeof raw !== "string" || !raw.trim()) return "WsPayload";
  const parts = raw
    .replace(/[^A-Za-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "WsPayload";
  let pascal = parts.map((p) => p[0].toUpperCase() + p.slice(1)).join("");
  if (/^[0-9]/.test(pascal)) pascal = `Ws${pascal}`;
  return /^[A-Za-z_][A-Za-z0-9_]*$/.test(pascal) ? pascal.slice(0, 64) : "WsPayload";
}

function formatTsKey(key) {
  return SIMPLE_IDENTIFIER.test(key) ? key : JSON.stringify(key);
}

/**
 * Infer a bounded internal type AST from a single JS/JSON value.
 * Never retains raw primitive values (no PII/secret leakage).
 */
export function inferTypeAst(value, depth = 0) {
  if (depth > MAX_SCHEMA_DEPTH) return { kind: "unknown" };
  if (value === null) return { kind: "primitive", type: "null" };
  if (value === undefined) return { kind: "unknown" };

  const t = typeof value;
  if (t === "string" || t === "number" || t === "boolean") {
    return { kind: "primitive", type: t };
  }

  if (Array.isArray(value)) {
    const sampleLimit = Math.min(value.length, MAX_ARRAY_SAMPLE);
    let itemAst = null;
    for (let i = 0; i < sampleLimit; i += 1) {
      const next = inferTypeAst(value[i], depth + 1);
      itemAst = itemAst ? mergeTypeAsts(itemAst, next, depth + 1) : next;
    }
    return { kind: "array", item: itemAst || { kind: "unknown" } };
  }

  if (t === "object") {
    const properties = new Map();
    const keys = Object.keys(value).slice(0, MAX_PROPERTIES_PER_OBJECT);
    for (const k of keys) {
      if (FORBIDDEN_KEYS.has(k)) continue;
      properties.set(k, {
        optional: false,
        ast: inferTypeAst(value[k], depth + 1),
      });
    }
    return { kind: "object", sampleCount: 1, properties };
  }

  return { kind: "unknown" };
}

function astSignature(ast) {
  if (!ast) return "unknown";
  if (ast.kind === "primitive") return ast.type;
  return ast.kind;
}

/**
 * Merge two type ASTs incrementally (marking properties missing in either sample as optional).
 */
export function mergeTypeAsts(a, b, depth = 0) {
  if (!a) return b;
  if (!b) return a;
  if (depth > MAX_SCHEMA_DEPTH) return { kind: "unknown" };
  if (a.kind === "unknown" || b.kind === "unknown") return { kind: "unknown" };

  if (a.kind === "primitive" && b.kind === "primitive") {
    if (a.type === b.type) return a;
    return { kind: "union", variants: [a, b] };
  }

  if (a.kind === "object" && b.kind === "object") {
    const properties = new Map();
    const allKeys = new Set([...a.properties.keys(), ...b.properties.keys()]);
    let count = 0;
    for (const key of allKeys) {
      if (count >= MAX_PROPERTIES_PER_OBJECT) break;
      count += 1;
      const propA = a.properties.get(key);
      const propB = b.properties.get(key);
      if (propA && propB) {
        properties.set(key, {
          optional: Boolean(propA.optional || propB.optional),
          ast: mergeTypeAsts(propA.ast, propB.ast, depth + 1),
        });
      } else if (propA) {
        properties.set(key, { optional: true, ast: propA.ast });
      } else {
        properties.set(key, { optional: true, ast: propB.ast });
      }
    }
    return {
      kind: "object",
      sampleCount: (a.sampleCount || 1) + (b.sampleCount || 1),
      properties,
    };
  }

  if (a.kind === "array" && b.kind === "array") {
    return {
      kind: "array",
      item: mergeTypeAsts(a.item, b.item, depth + 1),
    };
  }

  // Flatten union variants and cap at MAX_UNION_VARIANTS
  const listA = a.kind === "union" ? a.variants : [a];
  const listB = b.kind === "union" ? b.variants : [b];
  const merged = [...listA];

  for (const cand of listB) {
    const sig = astSignature(cand);
    const existingIdx = merged.findIndex((item) => astSignature(item) === sig);
    if (existingIdx !== -1) {
      merged[existingIdx] = mergeTypeAsts(merged[existingIdx], cand, depth + 1);
    } else {
      merged.push(cand);
    }
  }

  if (merged.length > MAX_UNION_VARIANTS) {
    return { kind: "unknown" };
  }
  return merged.length === 1 ? merged[0] : { kind: "union", variants: merged };
}

/**
 * Emit a safe TypeScript interface/type string from a type AST.
 */
export function emitTypeScript(ast, rawName = "WsPayload") {
  const safeName = sanitizeInterfaceName(rawName);

  function render(node, indent) {
    if (!node || node.kind === "unknown") return "unknown";
    if (node.kind === "primitive") return node.type;
    if (node.kind === "array") {
      const inner = render(node.item, indent);
      return node.item?.kind === "union" ? `(${inner})[]` : `${inner}[]`;
    }
    if (node.kind === "union") {
      return node.variants.map((v) => render(v, indent)).join(" | ");
    }
    if (node.kind === "object") {
      if (node.properties.size === 0) return "Record<string, unknown>";
      const pad = "  ".repeat(indent + 1);
      const closePad = "  ".repeat(indent);
      const lines = [];
      for (const [k, prop] of node.properties.entries()) {
        lines.push(`${pad}${formatTsKey(k)}${prop.optional ? "?" : ""}: ${render(prop.ast, indent + 1)};`);
      }
      return `{\n${lines.join("\n")}\n${closePad}}`;
    }
    return "unknown";
  }

  if (ast && ast.kind === "object") {
    return `export interface ${safeName} ${render(ast, 0)}`;
  }
  return `export type ${safeName} = ${render(ast, 0)};`;
}

/**
 * Emit a JSON Schema (Draft 2020-12) object from a type AST (structural types only).
 */
export function emitJsonSchema(ast, title = "WsPayload") {
  function toSchema(node) {
    if (!node || node.kind === "unknown") return {};
    if (node.kind === "primitive") return { type: node.type };
    if (node.kind === "array") return { type: "array", items: toSchema(node.item) };
    if (node.kind === "union") return { anyOf: node.variants.map(toSchema) };
    if (node.kind === "object") {
      const properties = {};
      const required = [];
      for (const [k, prop] of node.properties.entries()) {
        if (FORBIDDEN_KEYS.has(k)) continue;
        Object.defineProperty(properties, k, {
          value: toSchema(prop.ast),
          enumerable: true,
          configurable: true,
          writable: true,
        });
        if (!prop.optional) required.push(k);
      }
      const schema = { type: "object", properties };
      if (required.length > 0) schema.required = required;
      return schema;
    }
    return {};
  }

  return {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    title: sanitizeInterfaceName(title),
    ...toSchema(ast),
  };
}

function getBucketName(obj) {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return "Message";
  for (const field of DISCRIMINATORS) {
    if (Object.prototype.hasOwnProperty.call(obj, field) && typeof obj[field] === "string" && obj[field].trim()) {
      return obj[field].trim().slice(0, 64);
    }
  }
  return "Message";
}

/**
 * Group captured messages by event type (capped at MAX_SCHEMA_BUCKETS = 100)
 * and merge their structural type ASTs.
 */
export function inferSchemasByEvent(messages = []) {
  const buckets = new Map(); // eventName -> { name, sampleCount, ast }

  for (const msg of messages) {
    if (!msg || msg.type !== "message" || typeof msg.data !== "string") continue;
    const parsed = parseMessageToObject(msg.data);
    if (!parsed.isValidJson) continue;
    const obj = parsed.nestedParsedData ?? parsed.parsedData;
    const bucketName = getBucketName(obj);

    if (!buckets.has(bucketName) && buckets.size >= MAX_SCHEMA_BUCKETS) {
      continue;
    }

    const nextAst = inferTypeAst(obj, 0);
    if (buckets.has(bucketName)) {
      const existing = buckets.get(bucketName);
      existing.sampleCount += 1;
      existing.ast = mergeTypeAsts(existing.ast, nextAst, 0);
    } else {
      buckets.set(bucketName, {
        name: bucketName,
        sampleCount: 1,
        ast: nextAst,
      });
    }
  }

  return buckets;
}

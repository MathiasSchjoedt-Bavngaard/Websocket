// Live schema drift detector comparing incoming frames against a user-locked baseline AST.

import { MAX_SCHEMA_DEPTH } from "./schemaInference.js";

function valueMatchesAst(ast, value) {
  if (!ast || ast.kind === "unknown") return true;
  if (ast.kind === "primitive") {
    if (ast.type === "null") return value === null;
    return value !== null && typeof value === ast.type;
  }
  if (ast.kind === "array") return Array.isArray(value);
  if (ast.kind === "object") return value !== null && typeof value === "object" && !Array.isArray(value);
  if (ast.kind === "union") {
    return ast.variants.some((v) => valueMatchesAst(v, value));
  }
  return true;
}

function describeExpected(ast) {
  if (!ast || ast.kind === "unknown") return "unknown";
  if (ast.kind === "primitive") return ast.type;
  if (ast.kind === "array") return "array";
  if (ast.kind === "object") return "object";
  if (ast.kind === "union") return ast.variants.map(describeExpected).join(" | ");
  return "unknown";
}

function describeActual(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}

/**
 * Compare a parsed JSON sample against a locked baseline type AST.
 * @returns {{ hasDrift: boolean, breaking: Array<{path: string, message: string}>, additive: Array<{path: string, message: string}> }}
 */
export function detectSchemaDrift(baselineAst, sampleValue) {
  const breaking = [];
  const additive = [];

  function check(ast, value, path, depth) {
    if (!ast || ast.kind === "unknown" || depth > MAX_SCHEMA_DEPTH) return;

    if (!valueMatchesAst(ast, value)) {
      breaking.push({
        path: path || "(root)",
        message: `expected ${describeExpected(ast)}, got ${describeActual(value)} at ${path || "(root)"}`,
      });
      return;
    }

    if (ast.kind === "object" && value && typeof value === "object" && !Array.isArray(value)) {
      for (const [key, prop] of ast.properties.entries()) {
        const childPath = path ? `${path}.${key}` : key;
        const hasKey = Object.prototype.hasOwnProperty.call(value, key);
        if (!hasKey) {
          if (!prop.optional) {
            breaking.push({
              path: childPath,
              message: `missing required field "${childPath}"`,
            });
          }
        } else {
          check(prop.ast, value[key], childPath, depth + 1);
        }
      }

      for (const key of Object.keys(value)) {
        if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
        if (!ast.properties.has(key)) {
          const childPath = path ? `${path}.${key}` : key;
          additive.push({
            path: childPath,
            message: `new unseen field "${childPath}" (${describeActual(value[key])})`,
          });
        }
      }
    }

    if (ast.kind === "array" && Array.isArray(value) && value.length > 0) {
      check(ast.item, value[0], `${path}[]`, depth + 1);
    }
  }

  check(baselineAst, sampleValue, "", 0);

  return {
    hasDrift: breaking.length > 0 || additive.length > 0,
    breaking,
    additive,
  };
}

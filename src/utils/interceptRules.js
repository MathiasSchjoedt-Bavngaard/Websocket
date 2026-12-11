// Pure, prototype-pollution-safe matcher and JSON rewriter for WebSocket Breakpoints & Rewrite Rules.

export const MAX_RULE_PATH_DEPTH = 6;
export const MAX_PAUSED_PER_SOCKET = 50;
export const DEFAULT_BREAKPOINT_TTL_MS = 60_000;

const FORBIDDEN_SEGMENTS = new Set(["__proto__", "constructor", "prototype"]);

export function isSafeDotPath(dotPath) {
  if (typeof dotPath !== "string") return false;
  const trimmed = dotPath.trim();
  if (!trimmed) return false;
  const parts = trimmed.split(".");
  if (parts.length > MAX_RULE_PATH_DEPTH) return false;
  return parts.every((seg) => seg.length > 0 && !FORBIDDEN_SEGMENTS.has(seg));
}

export function getSafeJsonPath(obj, dotPath) {
  if (!obj || typeof obj !== "object" || !isSafeDotPath(dotPath)) return undefined;
  let cur = obj;
  for (const seg of dotPath.trim().split(".")) {
    if (!cur || typeof cur !== "object") return undefined;
    if (!Object.prototype.hasOwnProperty.call(cur, seg)) return undefined;
    cur = cur[seg];
  }
  return cur;
}

/**
 * Safely set a dot-path on a parsed JSON clone, rejecting __proto__/constructor/prototype.
 * @returns {{ ok: boolean, payload?: string }}
 */
export function applyRewriteToPayload(rawPayload, rewrite) {
  if (typeof rawPayload !== "string" || !rewrite || typeof rewrite !== "object") {
    return { ok: false };
  }

  if (rewrite.kind === "replaceSubstring") {
    const search = String(rewrite.search ?? "");
    const replaceWith = String(rewrite.value ?? "");
    if (!search || !rawPayload.includes(search)) return { ok: false };
    return { ok: true, payload: rawPayload.split(search).join(replaceWith) };
  }

  if (rewrite.kind === "setJsonPath") {
    if (!isSafeDotPath(rewrite.path)) return { ok: false };
    let clone;
    try {
      clone = JSON.parse(rawPayload);
    } catch {
      return { ok: false };
    }
    if (!clone || typeof clone !== "object" || Array.isArray(clone)) return { ok: false };

    let parsedValue = rewrite.value;
    if (typeof rewrite.value === "string") {
      try {
        parsedValue = JSON.parse(rewrite.value);
      } catch {
        parsedValue = rewrite.value;
      }
    }

    const segments = rewrite.path.trim().split(".");
    let cur = clone;
    for (let i = 0; i < segments.length - 1; i += 1) {
      const seg = segments[i];
      if (!Object.prototype.hasOwnProperty.call(cur, seg) || typeof cur[seg] !== "object" || cur[seg] === null) {
        cur[seg] = {};
      }
      cur = cur[seg];
    }
    const last = segments[segments.length - 1];
    Object.defineProperty(cur, last, {
      value: parsedValue,
      enumerable: true,
      configurable: true,
      writable: true,
    });
    return { ok: true, payload: JSON.stringify(clone) };
  }

  return { ok: false };
}

/**
 * Check whether an intercept rule matches a given frame.
 */
export function matchesInterceptRule(rule, { direction, url, payload }) {
  if (!rule || !rule.enabled) return false;
  if (rule.direction && rule.direction !== "both" && rule.direction !== direction) {
    return false;
  }
  if (rule.urlContains && typeof url === "string" && !url.includes(rule.urlContains)) {
    return false;
  }
  if (typeof payload !== "string") return false;

  const match = rule.match || {};
  if (match.kind === "contains") {
    if (!match.value) return true;
    return payload.includes(String(match.value));
  }
  if (match.kind === "jsonPathEquals") {
    if (!isSafeDotPath(match.path)) return false;
    try {
      const parsed = JSON.parse(payload);
      const val = getSafeJsonPath(parsed, match.path);
      return val !== undefined && String(val) === String(match.value ?? "");
    } catch {
      return false;
    }
  }
  return false;
}

// Recursive secret & PII redaction engine (ON by default for all session exports).

const REDACTED = "[REDACTED]";

const SENSITIVE_KEY_PATTERN =
  /^(password|passwd|pwd|secret|token|access_?token|refresh_?token|id_?token|api_?key|apikey|authorization|auth|cookie|set-cookie|session|session_?id|sid|csrf|xsrf|ssn|credit_?card|card_?number|cvv|private_?key|jwt|bearer)$/i;

const SENSITIVE_QUERY_PATTERN =
  /^(token|access_?token|auth|api_?key|apikey|key|sig|signature|session|session_?id|jwt|secret|password|pwd|bearer)$/i;

const JWT_REGEX = /eyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g;
const BEARER_REGEX = /\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi;
const API_KEY_PREFIX_REGEX = /\b(?:sk_live_|sk_test_|pk_live_|ghp_|gho_|AIza[0-9A-Za-z_-]{10,}|xox[baprs]-)[A-Za-z0-9_-]{6,}/g;
const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const IPV4_REGEX = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;

/**
 * Redact embedded credentials and sensitive query parameter values in a URL.
 */
export function redactUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return { url: "", redactedCount: 0 };
  let count = 0;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.username) { parsed.username = REDACTED; count += 1; }
    if (parsed.password) { parsed.password = REDACTED; count += 1; }
    for (const key of [...parsed.searchParams.keys()]) {
      if (SENSITIVE_QUERY_PATTERN.test(key)) {
        parsed.searchParams.set(key, REDACTED);
        count += 1;
      }
    }
    return { url: parsed.toString(), redactedCount: count };
  } catch {
    return { url: rawUrl, redactedCount: 0 };
  }
}

function redactStringPatterns(str, { redactEmailsAndIps = false } = {}) {
  let count = 0;
  let out = str;

  const replaceCounted = (regex, replacement) => {
    out = out.replace(regex, (match) => {
      count += 1;
      return typeof replacement === "function" ? replacement(match) : replacement;
    });
  };

  replaceCounted(JWT_REGEX, REDACTED);
  replaceCounted(BEARER_REGEX, (m) => `${m.split(/\s+/)[0]} ${REDACTED}`);
  replaceCounted(API_KEY_PREFIX_REGEX, REDACTED);

  if (redactEmailsAndIps) {
    replaceCounted(EMAIL_REGEX, "[REDACTED_EMAIL]");
    replaceCounted(IPV4_REGEX, "[REDACTED_IP]");
  }

  return { text: out, count };
}

function redactJsonValue(val, options, depth = 0) {
  if (depth > 20 || val === null || val === undefined) {
    return { value: val, count: 0 };
  }

  if (typeof val === "string") {
    const trimmed = val.trim();
    // Handle nested stringified JSON objects/arrays
    if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
      try {
        const inner = JSON.parse(trimmed);
        const res = redactJsonValue(inner, options, depth + 1);
        if (res.count > 0) {
          return { value: JSON.stringify(res.value), count: res.count };
        }
      } catch {
        // Not valid JSON, fall through to string pattern redaction
      }
    }
    const strRes = redactStringPatterns(val, options);
    return { value: strRes.text, count: strRes.count };
  }

  if (Array.isArray(val)) {
    let count = 0;
    const mapped = val.map((item) => {
      const r = redactJsonValue(item, options, depth + 1);
      count += r.count;
      return r.value;
    });
    return { value: mapped, count };
  }

  if (typeof val === "object") {
    let count = 0;
    const out = {};
    for (const key of Object.keys(val)) {
      if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        out[key] = REDACTED;
        count += 1;
      } else {
        const r = redactJsonValue(val[key], options, depth + 1);
        out[key] = r.value;
        count += r.count;
      }
    }
    return { value: out, count };
  }

  return { value: val, count: 0 };
}

/**
 * Redact secrets and optional PII in a raw WebSocket payload string.
 * @returns {{ text: string, redactedCount: number }}
 */
export function redactPayload(rawData, options = {}) {
  if (typeof rawData !== "string") {
    return { text: String(rawData ?? ""), redactedCount: 0 };
  }
  const trimmed = rawData.trim();
  const hasRecordSep = trimmed.endsWith("\x1e");
  const candidate = hasRecordSep ? trimmed.slice(0, -1) : trimmed;

  if ((candidate.startsWith("{") && candidate.endsWith("}")) || (candidate.startsWith("[") && candidate.endsWith("]"))) {
    try {
      const parsed = JSON.parse(candidate);
      const res = redactJsonValue(parsed, options, 0);
      const serialized = JSON.stringify(res.value) + (hasRecordSep ? "\x1e" : "");
      return { text: serialized, redactedCount: res.count };
    } catch {
      // Fall through to raw string redaction
    }
  }

  const strRes = redactStringPatterns(rawData, options);
  return { text: strRes.text, redactedCount: strRes.count };
}

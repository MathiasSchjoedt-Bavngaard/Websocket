// Session serializer (.wsv.json v1 & Markdown) and strict schema-validated import parser.

import { redactPayload, redactUrl } from "./sanitizer.js";

export const SESSION_FORMAT = "websocket-vaerktoej-session";
export const SESSION_VERSION = 1;
export const MAX_IMPORT_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_IMPORT_FRAMES = 5_000;

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function normalizeDirection(dir) {
  if (dir === "outgoing" || dir === "send") return "send";
  if (dir === "incoming" || dir === "receive") return "receive";
  return null;
}

/**
 * Build a replayable `.wsv.json` session object with automatic secret redaction ON by default.
 */
export function buildSessionExport(
  connection,
  messages = [],
  { redact = true, redactEmailsAndIps = false } = {}
) {
  let totalRedacted = 0;
  const rawUrl = connection?.url || "";
  let safeUrl = rawUrl;

  if (redact) {
    const urlRes = redactUrl(rawUrl);
    safeUrl = urlRes.url;
    totalRedacted += urlRes.redactedCount;
  }

  const messageFrames = (messages || [])
    .filter((m) => m && m.type === "message" && normalizeDirection(m.direction) !== null)
    .sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0))
    .slice(0, MAX_IMPORT_FRAMES);

  const startTs = messageFrames.length > 0 ? messageFrames[0].timestamp || 0 : 0;

  const frames = messageFrames.map((m) => {
    const rawText = typeof m.data === "string" ? m.data : String(m.data ?? "");
    let finalData = rawText;
    if (redact) {
      const r = redactPayload(rawText, { redactEmailsAndIps });
      finalData = r.text;
      totalRedacted += r.redactedCount;
    }
    return {
      offsetMs: Math.max(0, Math.round((m.timestamp || startTs) - startTs)),
      direction: normalizeDirection(m.direction),
      type: "text",
      data: finalData,
    };
  });

  return {
    session: {
      format: SESSION_FORMAT,
      version: SESSION_VERSION,
      exportedAt: new Date().toISOString(),
      redacted: Boolean(redact),
      connection: {
        url: safeUrl,
        protocol: "",
      },
      frames,
    },
    redactedCount: totalRedacted,
  };
}

/**
 * Render a clean Markdown report table suitable for GitHub/Jira issues.
 */
export function exportSessionMarkdown(connection, messages = [], options = {}) {
  const { session, redactedCount } = buildSessionExport(connection, messages, options);
  const lines = [
    `# WebSocket Session Report`,
    ``,
    `- **URL:** \`${session.connection.url}\``,
    `- **Exported At:** ${session.exportedAt}`,
    `- **Redacted:** ${session.redacted ? `Yes (${redactedCount} sensitive values redacted)` : "No"}`,
    `- **Frames:** ${session.frames.length}`,
    ``,
    `| Offset (ms) | Direction | Payload |`,
    `|---:|---|---|`,
  ];

  for (const frame of session.frames) {
    const escaped = frame.data.replace(/\|/g, "\\|").replace(/\r?\n/g, " ").slice(0, 300);
    lines.push(`| +${frame.offsetMs} | ${frame.direction === "send" ? "↑ Client → Server" : "↓ Server → Client"} | \`${escaped}\` |`);
  }

  return { markdown: lines.join("\n"), redactedCount };
}

function containsForbiddenKey(rawJsonText) {
  // Fast check before trusting object structure
  return /"(?:__proto__|constructor|prototype)"\s*:/.test(rawJsonText);
}

/**
 * Strictly parse and validate an imported `.wsv.json` file.
 * Enforces 10 MB limit, 5,000 frame cap, exact field types, and rejects prototype pollution keys.
 */
export function parseImportedSession(rawText) {
  if (typeof rawText !== "string" || rawText.length === 0) {
    return { ok: false, error: "Empty session file" };
  }
  if (rawText.length > MAX_IMPORT_BYTES) {
    return { ok: false, error: "Import file exceeds 10 MB safety limit" };
  }
  if (containsForbiddenKey(rawText)) {
    return { ok: false, error: "Rejected file containing forbidden prototype keys" };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: "Invalid JSON syntax" };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, error: "Session root must be a JSON object" };
  }
  if (parsed.format !== SESSION_FORMAT || parsed.version !== SESSION_VERSION) {
    return { ok: false, error: "Unsupported session format or version" };
  }
  if (!Array.isArray(parsed.frames)) {
    return { ok: false, error: "Session frames must be an array" };
  }
  if (parsed.frames.length > MAX_IMPORT_FRAMES) {
    return { ok: false, error: `Session exceeds maximum of ${MAX_IMPORT_FRAMES} frames` };
  }

  const validatedFrames = [];
  for (let i = 0; i < parsed.frames.length; i += 1) {
    const f = parsed.frames[i];
    if (!f || typeof f !== "object" || Array.isArray(f)) {
      return { ok: false, error: `Invalid frame object at index ${i}` };
    }
    for (const k of Object.keys(f)) {
      if (FORBIDDEN_KEYS.has(k)) {
        return { ok: false, error: `Forbidden key "${k}" at frame ${i}` };
      }
    }
    if (f.direction !== "send" && f.direction !== "receive") {
      return { ok: false, error: `Invalid direction at frame ${i}` };
    }
    if (typeof f.offsetMs !== "number" || !Number.isFinite(f.offsetMs) || f.offsetMs < 0) {
      return { ok: false, error: `Invalid offsetMs at frame ${i}` };
    }
    if (typeof f.data !== "string") {
      return { ok: false, error: `Frame data must be a string at index ${i}` };
    }
    validatedFrames.push({
      offsetMs: f.offsetMs,
      direction: f.direction,
      type: "text",
      data: f.data,
    });
  }

  return {
    ok: true,
    session: {
      format: SESSION_FORMAT,
      version: SESSION_VERSION,
      redacted: Boolean(parsed.redacted),
      connection: {
        url: typeof parsed.connection?.url === "string" ? parsed.connection.url : "",
      },
      frames: validatedFrames,
    },
  };
}

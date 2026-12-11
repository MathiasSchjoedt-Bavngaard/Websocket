import assert from "node:assert/strict";
import test from "node:test";
import { redactPayload, redactUrl } from "../src/utils/sanitizer.js";
import {
  buildSessionExport,
  exportSessionMarkdown,
  MAX_IMPORT_FRAMES,
  parseImportedSession,
} from "../src/utils/sessionSerializer.js";
import { createReplayController } from "../src/utils/replayEngine.js";

test("sanitizer redacts JWTs, Bearer headers, API keys, sensitive JSON keys, and URL tokens", () => {
  const fakeJwt = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3OCJ9.abcDEF1234567890";
  const urlRes = redactUrl(`wss://admin:pass123@api.example.com/ws?token=${fakeJwt}&room=7`);
  assert.equal(urlRes.url.includes("pass123"), false);
  assert.equal(urlRes.url.includes(fakeJwt), false);
  assert.equal(urlRes.url.includes("room=7"), true);

  const payload = JSON.stringify({
    type: "auth",
    password: "my-secret-password",
    headers: { authorization: `Bearer ${fakeJwt}` },
    nested: JSON.stringify({ api_key: "sk_live_abcdef123456", note: "safe" }),
    contact: "alice@example.com",
  });

  const redacted = redactPayload(payload, { redactEmailsAndIps: true });
  assert.equal(redacted.text.includes("my-secret-password"), false);
  assert.equal(redacted.text.includes(fakeJwt), false);
  assert.equal(redacted.text.includes("sk_live_abcdef123456"), false);
  assert.equal(redacted.text.includes("alice@example.com"), false);
  assert.ok(redacted.redactedCount >= 4);
});

test("sessionSerializer exports sanitized JSON/Markdown and rejects malicious imports", () => {
  const conn = { url: "wss://api.example.com/ws?token=topsecret" };
  const msgs = [
    { type: "message", direction: "outgoing", timestamp: 1000, data: '{"token":"abc","type":"hi"}' },
    { type: "message", direction: "incoming", timestamp: 1200, data: '{"ok":true}' },
  ];

  const { session, redactedCount } = buildSessionExport(conn, msgs, { redact: true });
  assert.ok(redactedCount >= 2);
  assert.equal(session.frames.length, 2);
  assert.equal(session.frames[1].offsetMs, 200);

  const validImport = parseImportedSession(JSON.stringify(session));
  assert.equal(validImport.ok, true);

  const md = exportSessionMarkdown(conn, msgs, { redact: true });
  assert.equal(md.markdown.includes("topsecret"), false);

  // Reject prototype pollution payload
  const polluted = '{"format":"websocket-vaerktoej-session","version":1,"frames":[{"offsetMs":0,"direction":"receive","data":"{}","__proto__":{"pwn":true}}]}';
  assert.equal(parseImportedSession(polluted).ok, false);

  // Reject > MAX_IMPORT_FRAMES
  const tooMany = JSON.stringify({
    format: "websocket-vaerktoej-session",
    version: 1,
    frames: Array.from({ length: MAX_IMPORT_FRAMES + 1 }, () => ({ offsetMs: 0, direction: "receive", data: "{}" })),
  });
  assert.equal(parseImportedSession(tooMany).ok, false);
});

test("replayEngine defaults strictly to inbound (receive) frames only, skipping outbound writes", () => {
  const emitted = [];
  const controller = createReplayController({
    frames: [
      { offsetMs: 0, direction: "send", data: '{"danger":"do-not-send-to-prod"}' },
      { offsetMs: 10, direction: "receive", data: '{"event":"safe-local-frame"}' },
    ],
    includeOutbound: false,
    onEmitFrame: (f) => emitted.push(f),
  });

  assert.equal(controller.totalFrames, 1);
  controller.step();
  assert.equal(emitted.length, 1);
  assert.equal(emitted[0].direction, "receive");
  controller.stop();
});

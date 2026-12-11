import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import {
  applyRewriteToPayload,
  isSafeDotPath,
  matchesInterceptRule,
} from "../src/utils/interceptRules.js";

test("matchesInterceptRule matches direction, URL filter, contains, and jsonPathEquals", () => {
  const rule = {
    enabled: true,
    mode: "breakpoint",
    direction: "outgoing",
    urlContains: "/ws/orders",
    match: { kind: "jsonPathEquals", path: "meta.type", value: "checkout" },
  };

  assert.equal(
    matchesInterceptRule(rule, {
      direction: "outgoing",
      url: "wss://api.example.com/ws/orders",
      payload: JSON.stringify({ meta: { type: "checkout" }, total: 100 }),
    }),
    true,
  );
  assert.equal(
    matchesInterceptRule(rule, {
      direction: "incoming",
      url: "wss://api.example.com/ws/orders",
      payload: JSON.stringify({ meta: { type: "checkout" } }),
    }),
    false,
  );
});

test("applyRewriteToPayload safely rewrites JSON paths and blocks prototype pollution", () => {
  assert.equal(isSafeDotPath("__proto__.isAdmin"), false);
  assert.equal(isSafeDotPath("constructor.prototype.x"), false);
  assert.equal(isSafeDotPath("a.b.c.d.e.f.g"), false);

  const blocked = applyRewriteToPayload('{"user":{}}', {
    kind: "setJsonPath",
    path: "__proto__.polluted",
    value: "true",
  });
  assert.equal(blocked.ok, false);
  assert.equal(({}).polluted, undefined);

  const ok = applyRewriteToPayload('{"user":{"role":"guest"}}', {
    kind: "setJsonPath",
    path: "user.role",
    value: '"admin"',
  });
  assert.equal(ok.ok, true);
  assert.deepEqual(JSON.parse(ok.payload), { user: { role: "admin" } });
});

test("injected script executes rewrite rules, pauses/resumes breakpoints, and auto-releases on reset", async () => {
  const injectedSource = await readFile(
    new URL("../src/content/injected.js", import.meta.url),
    "utf8",
  );
  const posted = [];
  const windowListeners = new Map();
  class FakeSocket {
    static CONNECTING = 0; static OPEN = 1; static CLOSING = 2; static CLOSED = 3;
    constructor(url) { this.url = url; this.readyState = 1; this.sent = []; this.listeners = new Map(); }
    addEventListener(t, fn) { const l = this.listeners.get(t) ?? []; l.push(fn); this.listeners.set(t, l); }
    removeEventListener() {}
    send(d) { this.sent.push(d); }
    close() {}
  }
  const fakeWindow = {
    WebSocket: FakeSocket,
    location: { href: "https://example.com/app", origin: "https://example.com" },
    addEventListener(t, fn) { const l = windowListeners.get(t) ?? []; l.push(fn); windowListeners.set(t, l); },
    postMessage(m) { posted.push(m); },
  };
  fakeWindow.top = fakeWindow;

  const timers = [];
  vm.runInContext(
    injectedSource,
    vm.createContext({
      ArrayBuffer, Blob, Date, JSON, Map, Math, Set, TextDecoder, URL, Uint8Array,
      atob, btoa,
      clearInterval() {},
      clearTimeout() {},
      console,
      history: { pushState() {}, replaceState() {} },
      queueMicrotask,
      setInterval() { return 1; },
      setTimeout(fn) { timers.push(fn); return timers.length; },
      window: fakeWindow,
    }),
  );

  const sendCtrl = (data) => {
    for (const fn of windowListeners.get("message") ?? []) {
      fn({ data, source: fakeWindow, origin: "https://example.com" });
    }
  };

  // 1. Auto-rewrite rule
  sendCtrl({
    source: "websocket-proxy-content",
    type: "set-intercept-rules",
    rules: [{
      id: "r1",
      enabled: true,
      mode: "rewrite",
      direction: "outgoing",
      match: { kind: "contains", value: "guest" },
      rewrite: { kind: "setJsonPath", path: "role", value: '"tester"' },
    }],
  });

  const ws = new fakeWindow.WebSocket("wss://example.com/ws");
  ws.send('{"role":"guest"}');
  assert.deepEqual(ws.sent, ['{"role":"tester"}']);

  // 2. Breakpoint pause & auto-release on reset-proxy-state (DevTools disconnect)
  sendCtrl({
    source: "websocket-proxy-content",
    type: "set-intercept-rules",
    rules: [{
      id: "b1",
      enabled: true,
      mode: "breakpoint",
      direction: "outgoing",
      match: { kind: "contains", value: "holdme" },
    }],
  });

  ws.send('{"msg":"holdme"}');
  assert.equal(ws.sent.length, 1, "frame should be paused before sending");

  // Simulate DevTools closing -> reset-proxy-state immediately releases paused frame!
  sendCtrl({ source: "websocket-proxy-content", type: "reset-proxy-state" });
  assert.equal(ws.sent.length, 2, "paused frame must auto-release on DevTools disconnect");
  assert.equal(ws.sent[1], '{"msg":"holdme"}');
});

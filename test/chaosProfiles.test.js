import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import {
  CHAOS_PRESETS,
  clampChaosConfig,
  computeChaosDelayMs,
  MAX_DELAY_MS,
  MAX_JITTER_MS,
  MIN_RECONNECT_STORM_SEC,
} from "../src/utils/chaosProfiles.js";

test("clampChaosConfig strictly clamps abusive/out-of-range parameters", () => {
  const clamped = clampChaosConfig({
    enabled: true,
    outgoing: { delayMs: 999_999, jitterMs: 50_000, dropPercent: 250 },
    incoming: { delayMs: -50, jitterMs: -10, dropPercent: -5 },
    reconnectStormSec: 1, // below min 5s
  });

  assert.equal(clamped.outgoing.delayMs, MAX_DELAY_MS);
  assert.equal(clamped.outgoing.jitterMs, MAX_JITTER_MS);
  assert.equal(clamped.outgoing.dropPercent, 100);
  assert.equal(clamped.incoming.delayMs, 0);
  assert.equal(clamped.incoming.dropPercent, 0);
  assert.equal(clamped.reconnectStormSec, MIN_RECONNECT_STORM_SEC);
  assert.ok(CHAOS_PRESETS.length >= 4);
  assert.ok(computeChaosDelayMs({ delayMs: 400, jitterMs: 100 }, () => 0.5) === 400);
});

test("injected script applies zombie mode and auto-disables chaos on reset-proxy-state", async () => {
  const injectedSource = await readFile(
    new URL("../src/content/injected.js", import.meta.url),
    "utf8",
  );
  const windowListeners = new Map();
  let clearedTimers = 0;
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
    postMessage() {},
  };
  fakeWindow.top = fakeWindow;

  vm.runInContext(
    injectedSource,
    vm.createContext({
      ArrayBuffer, Blob, Date, JSON, Map, Math, Set, TextDecoder, URL, Uint8Array,
      atob, btoa,
      clearInterval() { clearedTimers += 1; },
      clearTimeout() { clearedTimers += 1; },
      console,
      history: { pushState() {}, replaceState() {} },
      queueMicrotask,
      setInterval() { return 99; },
      setTimeout() { return 100; },
      window: fakeWindow,
    }),
  );

  const sendCtrl = (data) => {
    for (const fn of windowListeners.get("message") ?? []) {
      fn({ data, source: fakeWindow, origin: "https://example.com" });
    }
  };

  // Enable Silent Zombie Mode
  sendCtrl({
    source: "websocket-proxy-content",
    type: "set-chaos-config",
    config: { enabled: true, zombieMode: true, reconnectStormSec: 10 },
  });

  const ws = new fakeWindow.WebSocket("wss://example.com/ws");
  ws.send("swallowed-in-zombie");
  assert.equal(ws.sent.length, 0);

  // DevTools closes -> reset-proxy-state must immediately disable chaos & clear timers
  sendCtrl({ source: "websocket-proxy-content", type: "reset-proxy-state" });
  assert.ok(clearedTimers >= 1);

  ws.send("delivered-after-reset");
  assert.deepEqual(ws.sent, ["delivered-after-reset"]);
});

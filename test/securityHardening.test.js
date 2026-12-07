import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

class FakeMessagePort {
  constructor() {
    this.peer = null;
    this.onmessage = null;
  }

  postMessage(data) {
    if (this.peer && typeof this.peer.onmessage === "function") {
      this.peer.onmessage({ data });
    }
  }
}

class FakeMessageChannel {
  constructor() {
    this.port1 = new FakeMessagePort();
    this.port2 = new FakeMessagePort();
    this.port1.peer = this.port2;
    this.port2.peer = this.port1;
  }
}

class FakeWebSocket {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;

  constructor(url) {
    this.url = url;
    this.readyState = FakeWebSocket.OPEN;
    this.listeners = new Map();
    this.sent = [];
  }

  addEventListener(type, listener) {
    const list = this.listeners.get(type) ?? [];
    list.push(listener);
    this.listeners.set(type, list);
  }

  removeEventListener() {}

  send(data) {
    this.sent.push(data);
  }

  close() {}

  emit(type, event = {}) {
    for (const listener of this.listeners.get(type) ?? []) {
      listener.call(this, event);
    }
  }
}

function createEvent() {
  let listener;
  return {
    addListener(fn) {
      listener = fn;
    },
    emit(...args) {
      return listener?.(...args);
    },
  };
}

test("injected script does not expose websocketProxyDebug or ws._proxyControl", async () => {
  const injectedSource = await readFile(
    new URL("../src/content/injected.js", import.meta.url),
    "utf8",
  );
  const fakeWindow = {
    WebSocket: FakeWebSocket,
    location: { href: "https://secret.example/app", origin: "https://secret.example" },
    addEventListener() {},
    postMessage() {},
  };
  fakeWindow.top = fakeWindow;

  vm.runInContext(
    injectedSource,
    vm.createContext({
      ArrayBuffer,
      Blob,
      Date,
      JSON,
      Map,
      Math,
      TextDecoder,
      URL,
      Uint8Array,
      atob,
      btoa,
      clearInterval() {},
      clearTimeout() {},
      console,
      history: { pushState() {}, replaceState() {} },
      queueMicrotask,
      setInterval() { return 1; },
      setTimeout() { return 1; },
      window: fakeWindow,
    }),
  );

  assert.equal(fakeWindow.websocketProxyDebug, undefined);
  const ws = new fakeWindow.WebSocket("wss://secret.example/ws");
  assert.equal(ws._proxyControl, undefined);
});

test("MessageChannel handshake keeps payloads off window.postMessage and strips script token", async () => {
  const injectedSource = await readFile(
    new URL("../src/content/injected.js", import.meta.url),
    "utf8",
  );
  const windowPosts = [];
  const windowListeners = new Map();
  let removedAttribute = null;
  const fakeScript = {
    dataset: { wsChannelToken: "secret-token-123" },
    removeAttribute(attr) {
      removedAttribute = attr;
    },
  };
  const fakeWindow = {
    WebSocket: FakeWebSocket,
    location: { href: "https://secret.example/app", origin: "https://secret.example" },
    addEventListener(type, fn) {
      const list = windowListeners.get(type) ?? [];
      list.push(fn);
      windowListeners.set(type, list);
    },
    postMessage(message, targetOrigin, transfer) {
      windowPosts.push({ message, targetOrigin, transfer });
    },
  };
  fakeWindow.top = fakeWindow;

  const timers = [];
  vm.runInContext(
    injectedSource,
    vm.createContext({
      ArrayBuffer,
      Blob,
      Date,
      JSON,
      Map,
      Math,
      MessageChannel: FakeMessageChannel,
      TextDecoder,
      URL,
      Uint8Array,
      atob,
      btoa,
      clearInterval() {},
      clearTimeout() {},
      console,
      document: { currentScript: fakeScript },
      history: { pushState() {}, replaceState() {} },
      queueMicrotask,
      setInterval() { return 1; },
      setTimeout(cb) {
        timers.push(cb);
        return timers.length;
      },
      window: fakeWindow,
    }),
  );

  // Token attribute must be erased immediately
  assert.equal(fakeScript.dataset.wsChannelToken, undefined);
  assert.equal(removedAttribute, "data-ws-channel-token");

  // Exactly one handshake message sent to exact origin (not "*")
  assert.equal(windowPosts.length, 1);
  assert.equal(windowPosts[0].message.source, "websocket-proxy-handshake");
  assert.equal(windowPosts[0].message.token, "secret-token-123");
  assert.equal(windowPosts[0].targetOrigin, "https://secret.example");
  assert.equal(windowPosts[0].transfer.length, 1);

  const contentPort = windowPosts[0].transfer[0];
  const portMessages = [];
  contentPort.onmessage = (e) => portMessages.push(e.data);

  // Send a sensitive WebSocket message
  const ws = new fakeWindow.WebSocket("wss://secret.example/ws");
  ws.send("TOP_SECRET_PAYLOAD");
  while (timers.length > 0) timers.shift()();

  // Zero WebSocket payloads leaked to window.postMessage
  assert.equal(windowPosts.length, 1);
  // Delivered over private MessagePort instead
  const batch = portMessages.find((m) => m.type === "websocket-event-batch");
  assert.ok(batch);
  assert.ok(batch.payload.some((ev) => ev.data === "TOP_SECRET_PAYLOAD"));

  // Cross-origin / page window.postMessage control commands cannot reach injected.js
  assert.equal((windowListeners.get("message") ?? []).length, 0);

  // Control commands over the private port still work
  contentPort.postMessage({
    source: "websocket-proxy-content",
    type: "block-outgoing",
    enabled: true,
  });
  ws.send("SHOULD_BE_BLOCKED");
  assert.deepEqual(ws.sent, ["TOP_SECRET_PAYLOAD"]);
});

test("fallback mode rejects cross-origin and wrong-source window messages", async () => {
  const injectedSource = await readFile(
    new URL("../src/content/injected.js", import.meta.url),
    "utf8",
  );
  const windowListeners = new Map();
  const fakeWindow = {
    WebSocket: FakeWebSocket,
    location: { href: "https://secret.example/app", origin: "https://secret.example" },
    addEventListener(type, fn) {
      const list = windowListeners.get(type) ?? [];
      list.push(fn);
      windowListeners.set(type, list);
    },
    postMessage() {},
  };
  fakeWindow.top = fakeWindow;

  vm.runInContext(
    injectedSource,
    vm.createContext({
      ArrayBuffer,
      Blob,
      Date,
      JSON,
      Map,
      Math,
      TextDecoder,
      URL,
      Uint8Array,
      atob,
      btoa,
      clearInterval() {},
      clearTimeout() {},
      console,
      history: { pushState() {}, replaceState() {} },
      queueMicrotask,
      setInterval() { return 1; },
      setTimeout() { return 1; },
      window: fakeWindow,
    }),
  );

  const ws = new fakeWindow.WebSocket("wss://secret.example/ws");
  const listeners = windowListeners.get("message") ?? [];

  // Cross-origin attacker iframe attempts to block outgoing traffic
  for (const fn of listeners) {
    fn({
      source: {}, // not fakeWindow
      origin: "https://evil.example",
      data: { source: "websocket-proxy-content", type: "block-outgoing", enabled: true },
    });
    fn({
      source: fakeWindow,
      origin: "https://evil.example",
      data: { source: "websocket-proxy-content", type: "block-outgoing", enabled: true },
    });
  }

  ws.send("LEGIT_MESSAGE");
  assert.deepEqual(ws.sent, ["LEGIT_MESSAGE"]);
});

test("background purges closed tabs, isolates DevTools ports, and blocks privileged content-script commands", async () => {
  const bgSource = await readFile(
    new URL("../src/background/background.js", import.meta.url),
    "utf8",
  );
  const runtimeMessage = createEvent();
  const onConnect = createEvent();
  const tabRemoved = createEvent();
  const deliveredToTabs = [];

  const chrome = {
    runtime: {
      onConnect,
      onInstalled: createEvent(),
      onMessage: runtimeMessage,
      onStartup: createEvent(),
      onSuspend: createEvent(),
      onUpdateAvailable: createEvent(),
    },
    storage: {
      local: {
        get(_keys, cb) { cb({}); },
        set() {},
      },
    },
    tabs: {
      onRemoved: tabRemoved,
      onUpdated: createEvent(),
      query(_q, cb) {
        if (cb) cb([]);
        return Promise.resolve([]);
      },
      sendMessage(tabId, msg) {
        deliveredToTabs.push({ tabId, msg });
        return Promise.resolve({});
      },
    },
  };

  vm.runInContext(
    bgSource,
    vm.createContext({
      URL,
      chrome,
      clearInterval() {},
      console,
      Date,
      Map,
      Set,
      setInterval() { return 1; },
    }),
  );

  const sendRuntime = (msg, sender = {}) => {
    let res;
    runtimeMessage.emit(msg, sender, (r) => { res = r; });
    return res;
  };

  // Connect two DevTools ports for tab 10 and tab 20
  const port10Messages = [];
  const port20Messages = [];
  const makePort = (bucket) => {
    const onMsg = createEvent();
    return {
      name: "devtools",
      onMessage: onMsg,
      onDisconnect: createEvent(),
      postMessage(m) { bucket.push(m); },
    };
  };
  const port10 = makePort(port10Messages);
  const port20 = makePort(port20Messages);
  onConnect.emit(port10);
  onConnect.emit(port20);
  port10.onMessage.emit({ type: "init", tabId: 10 });
  port20.onMessage.emit({ type: "init", tabId: 20 });
  port10Messages.length = 0;
  port20Messages.length = 0;

  // Tab 10 sends a secret event -> must ONLY reach port 10, never port 20
  sendRuntime(
    { type: "websocket-event", data: { id: "c1", type: "message", data: "SECRET_TAB_10" } },
    { tab: { id: 10 } },
  );
  assert.equal(port10Messages.length, 1);
  assert.equal(port20Messages.length, 0);

  // Content script in tab 20 tries to read tab 10's data -> must only get tab 20's data (empty)
  const crossTabRead = sendRuntime({ type: "get-existing-data", tabId: 10 }, { tab: { id: 20 } });
  assert.equal(crossTabRead.data.length, 0);

  // Content script tries to send privileged control command -> rejected
  const forgedControl = sendRuntime(
    { type: "simulate-message", data: { tabId: 10, connectionId: "c1", message: "pwn" } },
    { tab: { id: 20 } },
  );
  assert.equal(forgedControl.success, false);
  assert.equal(deliveredToTabs.length, 0);

  // Closing tab 10 immediately purges its stored events from RAM
  tabRemoved.emit(10);
  const afterClose = sendRuntime({ type: "get-existing-data", tabId: 10 });
  assert.equal(afterClose.data.length, 0);
});

test("wsHistoryService strips credentials and sensitive query params before saving", async () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v),
  };

  const { default: wsHistoryService } = await import("../src/utils/wsHistoryService.js");
  wsHistoryService.clearHistory();
  wsHistoryService.addConnection("wss://admin:supersecret@internal.example/ws?room=42&token=abc123&api_key=xyz");

  const saved = wsHistoryService.getHistory();
  assert.equal(saved.length, 1);
  assert.equal(saved[0].url, "wss://internal.example/ws?room=42");
});

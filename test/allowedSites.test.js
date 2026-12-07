import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import {
  getHostFromUrl,
  isUrlAllowed,
  normalizeSitePattern,
} from "../src/utils/allowedSites.js";

test("normalizeSitePattern canonicalizes URLs, host:port, and wildcards", () => {
  assert.equal(normalizeSitePattern("https://Example.COM/foo?bar=1"), "example.com");
  assert.equal(normalizeSitePattern("http://localhost:3000/ws"), "localhost:3000");
  assert.equal(normalizeSitePattern("  *.Internal.Example.DK  "), "*.internal.example.dk");
  assert.equal(normalizeSitePattern(""), null);
  assert.equal(normalizeSitePattern("chrome://extensions"), null);
  assert.equal(normalizeSitePattern("not a host"), null);
});

test("isUrlAllowed fails closed when list is empty and matches hosts, ports, and subdomains accurately", () => {
  assert.equal(isUrlAllowed("https://example.com", []), false);
  assert.equal(isUrlAllowed("https://example.com", null), false);

  const allowlist = ["localhost:3000", "api.example.com", "*.dev.internal"];
  assert.equal(isUrlAllowed("http://localhost:3000/app", allowlist), true);
  assert.equal(isUrlAllowed("http://localhost:8080/app", allowlist), false);
  assert.equal(isUrlAllowed("https://api.example.com/v1", allowlist), true);
  assert.equal(isUrlAllowed("https://evil-api.example.com/v1", allowlist), false);
  assert.equal(isUrlAllowed("https://app.dev.internal/chat", allowlist), true);
  assert.equal(isUrlAllowed("https://dev.internal/chat", allowlist), false);
  assert.equal(isUrlAllowed("https://evildev.internal/chat", allowlist), false);
  assert.equal(isUrlAllowed("chrome://settings", allowlist), false);
});

test("getHostFromUrl returns host only for http/https URLs", () => {
  assert.equal(getHostFromUrl("https://app.example.com:8443/path"), "app.example.com:8443");
  assert.equal(getHostFromUrl("http://example.com/path"), "example.com");
  assert.equal(getHostFromUrl("chrome://extensions"), null);
  assert.equal(getHostFromUrl("file:///etc/passwd"), null);
});

async function runContentScript({ storageState, href }) {
  const contentSource = await readFile(
    new URL("../src/content/content.js", import.meta.url),
    "utf8",
  );
  const appendedScripts = [];
  const fakeWindow = {
    location: { href, origin: new URL(href).origin },
    addEventListener() {},
    removeEventListener() {},
    postMessage() {},
  };
  fakeWindow.top = fakeWindow;

  const fakeDocument = {
    readyState: "loading",
    head: {
      appendChild(node) {
        appendedScripts.push(node);
      },
    },
    createElement(tag) {
      return { tag, dataset: {}, src: "" };
    },
  };

  const chrome = {
    runtime: {
      getURL(p) { return `chrome-extension://test/${p}`; },
      onMessage: { addListener() {} },
      sendMessage() { return Promise.resolve({}); },
    },
    storage: {
      local: {
        get(_keys, cb) { cb(storageState); },
      },
    },
  };

  vm.runInContext(
    contentSource,
    vm.createContext({
      URL,
      Uint8Array,
      chrome,
      console,
      document: fakeDocument,
      window: fakeWindow,
    }),
  );
  await new Promise(setImmediate);
  return appendedScripts;
}

test("content script does NOT inject by default or when site is not on allowlist", async () => {
  // Fresh install (empty storage) -> must NOT inject
  const onDefault = await runContentScript({
    storageState: {},
    href: "https://secret.gov.dk/portal",
  });
  assert.equal(onDefault.length, 0);

  // Enabled, but empty allowlist -> must NOT inject
  const onEmptyList = await runContentScript({
    storageState: { "websocket-proxy-enabled": true, "websocket-allowed-sites": [] },
    href: "https://secret.gov.dk/portal",
  });
  assert.equal(onEmptyList.length, 0);

  // Enabled, different site on allowlist -> must NOT inject
  const onOtherSite = await runContentScript({
    storageState: { "websocket-proxy-enabled": true, "websocket-allowed-sites": ["localhost:3000"] },
    href: "https://secret.gov.dk/portal",
  });
  assert.equal(onOtherSite.length, 0);

  // Enabled AND site is on allowlist -> DOES inject
  const onAllowedSite = await runContentScript({
    storageState: { "websocket-proxy-enabled": true, "websocket-allowed-sites": ["localhost:3000"] },
    href: "http://localhost:3000/debug",
  });
  assert.equal(onAllowedSite.length, 1);
});

test("background initializes fresh install to disabled with empty allowlist", async () => {
  const bgSource = await readFile(
    new URL("../src/background/background.js", import.meta.url),
    "utf8",
  );
  let installedListener;
  let stored = null;

  const event = () => ({ addListener() {} });
  const chrome = {
    runtime: {
      onConnect: event(),
      onInstalled: { addListener(fn) { installedListener = fn; } },
      onMessage: event(),
      onStartup: event(),
      onSuspend: event(),
      onUpdateAvailable: event(),
    },
    storage: {
      local: {
        get(_keys, cb) { cb({}); },
        set(obj) { stored = obj; },
      },
    },
    tabs: {
      onRemoved: event(),
      onUpdated: event(),
      query(_q, cb) { if (cb) cb([]); return Promise.resolve([]); },
      sendMessage() { return Promise.resolve({}); },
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

  installedListener({ reason: "install" });
  assert.deepEqual(JSON.parse(JSON.stringify(stored)), {
    "websocket-proxy-enabled": false,
    "websocket-allowed-sites": [],
  });
});

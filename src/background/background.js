// Background script - Service Worker for Chrome Extension V3

// Store WebSocket connection data (bounded in-memory ring buffer)
const MAX_STORED_EVENTS = 10000;

let websocketData = {
  connections: [],
  isMonitoring: true, // Monitoring enabled by default
  blockOutgoing: false,
  blockIncoming: false,
};

function pushStoredEvent(eventData) {
  websocketData.connections.push(eventData);
  if (websocketData.connections.length > MAX_STORED_EVENTS) {
    websocketData.connections.splice(
      0,
      websocketData.connections.length - MAX_STORED_EVENTS
    );
  }
}

// New: Maintain DevTools port <-> tabId mapping
const devtoolsPorts = new Map(); // port -> tabId

// Optimized keep-alive mechanism with lifecycle management
let keepAliveTimer = null;

const startKeepAlive = () => {
  if (keepAliveTimer) return; // Prevent multiple timers
  
  keepAliveTimer = setInterval(() => {
    // Skip execution if no active DevTools connections
    if (devtoolsPorts.size === 0) return;
    
    console.log(`[WebSocket Proxy] Keep-alive tick: ${new Date().toISOString()}, Active DevTools connections: ${devtoolsPorts.size}`);
    
    // Send keep-alive to connected DevTools panels
    for (const [port, tabId] of devtoolsPorts.entries()) {
      try {
        port.postMessage({ type: "keep-alive", timestamp: Date.now() });
      } catch (error) {
        devtoolsPorts.delete(port);
      }
    }
    
    // Only query tabs that have DevTools connections
    const connectedTabIds = [...devtoolsPorts.values()];
    if (connectedTabIds.length > 0) {
      chrome.tabs.query({}, (tabs) => {
        tabs.filter(tab => connectedTabIds.includes(tab.id))
             .forEach(tab => {
               chrome.tabs.sendMessage(tab.id, { type: "keep-alive", timestamp: Date.now() }).catch(() => {});
             });
      });
    }
  }, 20000);
};

const stopKeepAlive = () => {
  if (keepAliveTimer) {
    clearInterval(keepAliveTimer);
    keepAliveTimer = null;
  }
};

// Clean up timer when extension is unloaded
chrome.runtime.onSuspend.addListener(() => {
  stopKeepAlive();
  
  // Clean up all DevTools ports
  for (const [port, tabId] of devtoolsPorts.entries()) {
    try {
      port.disconnect();
    } catch (error) {
      // Ignore errors
    }
  }
  devtoolsPorts.clear();
});

// Also clean up when extension is updated
chrome.runtime.onUpdateAvailable.addListener(() => {
  stopKeepAlive();
});

// Check if extension is enabled (off by default)
async function isExtensionEnabled() {
  return new Promise((resolve) => {
    chrome.storage.local.get(["websocket-proxy-enabled"], (result) => {
      resolve(result["websocket-proxy-enabled"] === true);
    });
  });
}

// Listen for messages from DevTools Panel, Popup, and Content Scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const isFromContentScript = Boolean(sender && sender.tab);
  const tabId = message.tabId || sender?.tab?.id;

  // Reject privileged control commands if sent from a content script context
  const privilegedTypes = new Set([
    "start-monitoring",
    "stop-monitoring",
    "block-outgoing",
    "block-incoming",
    "open-simulate-panel",
    "simulate-message",
    "simulate-system-event",
    "create-manual-websocket",
    "resume-traffic-monitoring",
    "toggle-extension",
    "set-intercept-rules",
    "resolve-breakpoint",
    "release-all-breakpoints",
    "set-chaos-config",
  ]);
  if (isFromContentScript && privilegedTypes.has(message.type)) {
    sendResponse({ success: false, error: "Forbidden from content script" });
    return true;
  }

  switch (message.type) {
    case "start-monitoring": {
      if (tabId) {
        notifyAllTabs("start-monitoring", {}, tabId);
      }
      websocketData.isMonitoring = true;
      forwardToDevTools({ type: "popup-monitoring-changed", isMonitoring: true, tabId }, tabId || null);
      sendResponse({ success: true, monitoring: true });
      break;
    }

    case "stop-monitoring": {
      if (tabId) {
        notifyAllTabs("stop-monitoring", {}, tabId);
      }
      websocketData.isMonitoring = false;
      forwardToDevTools({ type: "popup-monitoring-changed", isMonitoring: false, tabId }, tabId || null);
      sendResponse({ success: true, monitoring: false });
      break;
    }

    case "get-existing-data": {
      // Never leak other tabs' data to a content script; filter by tabId when specified
      const filterTabId = isFromContentScript
        ? sender.tab.id
        : (message.tabId ?? null);
      const data = filterTabId !== null
        ? websocketData.connections.filter((conn) => conn.tabId === filterTabId)
        : websocketData.connections;

      sendResponse({
        success: true,
        data,
        isMonitoring: websocketData.isMonitoring,
        blockOutgoing: websocketData.blockOutgoing,
        blockIncoming: websocketData.blockIncoming,
      });
      break;
    }

    case "block-outgoing": {
      websocketData.blockOutgoing = !!message.enabled;
      if (tabId) {
        notifyAllTabs("block-outgoing", { enabled: !!message.enabled }, tabId);
      }
      forwardToDevTools({ type: "popup-block-changed", blockOutgoing: websocketData.blockOutgoing, blockIncoming: websocketData.blockIncoming, tabId }, tabId || null);
      sendResponse({ success: true, blockOutgoing: websocketData.blockOutgoing });
      break;
    }

    case "block-incoming": {
      websocketData.blockIncoming = !!message.enabled;
      if (tabId) {
        notifyAllTabs("block-incoming", { enabled: !!message.enabled }, tabId);
      }
      forwardToDevTools({ type: "popup-block-changed", blockOutgoing: websocketData.blockOutgoing, blockIncoming: websocketData.blockIncoming, tabId }, tabId || null);
      sendResponse({ success: true, blockIncoming: websocketData.blockIncoming });
      break;
    }

    case "open-simulate-panel": {
      forwardToDevTools({ type: "open-simulate-panel", tabId }, tabId || null);
      sendResponse({ success: true });
      break;
    }

    case "websocket-event": {
      // Ensure tabId is present
      if (!sender.tab?.id) {
        sendResponse({ received: false, reason: "missing-tabId" });
        break;
      }

      // Add tabId to event data
      message.data.tabId = sender.tab.id;
      message.tabId = sender.tab.id;

      // Handle circuit breaker - update monitoring state
      if (message.data.type === "circuit-breaker-triggered") {
        console.warn(`[WebSocket Proxy Background] Circuit breaker triggered: ${message.data.messagesPerSecond} msg/s`);
        websocketData.isMonitoring = false;
      }

      // Store connection data (bounded)
      pushStoredEvent(message.data);

      // Forward only to the DevTools panel attached to this tab
      forwardToDevTools(message, sender.tab.id);
      sendResponse({ received: true });
      break;
    }

    case "websocket-event-batch": {
      // Handle batched WebSocket events
      if (!sender.tab?.id) {
        sendResponse({ received: false, reason: "missing-tabId" });
        break;
      }

      const batchData = message.data;
      if (!batchData || !Array.isArray(batchData)) {
        sendResponse({ received: false, reason: "invalid-batch-data" });
        break;
      }

      // Process each event in the batch
      batchData.forEach(eventData => {
        // Add tabId to each event
        eventData.tabId = sender.tab.id;
        
        // Store connection data (bounded)
        pushStoredEvent(eventData);
      });

      // Forward batch only to the DevTools panel attached to this tab
      const batchMessage = {
        type: "websocket-event-batch",
        data: batchData,
        tabId: sender.tab.id,
        timestamp: message.timestamp || Date.now(),
        source: message.source
      };
      
      forwardToDevTools(batchMessage, sender.tab.id);
      sendResponse({ received: true, batchSize: batchData.length });
      break;
    }

    case "proxy-state-change": {
      // Forward state change to DevTools Panel for this tab
      forwardToDevTools(message, sender.tab?.id || message.tabId || null);
      sendResponse({ received: true });
      break;
    }

    case "simulate-message": {
      // If a tabId is specified, notify only that tab; otherwise, notify all tabs
      const targetTabId = message.data.tabId || null;
      notifyAllTabs("simulate-message", message.data, targetTabId);
      sendResponse({ success: true, simulated: true });
      break;
    }

    case "simulate-system-event": {
      // Get current active tab ID (from devtools panel context)
      const systemEventTabId = message.data.tabId || null;
      notifyAllTabs("simulate-system-event", message.data, systemEventTabId);
      sendResponse({ success: true, simulated: true, eventType: message.data.eventType });
      break;
    }

    case "create-manual-websocket": {
      // Notify content script of specific tab to create WebSocket connection
      const tabId = message.data.tabId;
      if (tabId) {
        chrome.tabs.sendMessage(tabId, {
          type: "create-manual-websocket",
          url: message.data.url,
        }).then(() => {
          sendResponse({ success: true });
        }).catch((error) => {
          sendResponse({ success: false, error: error.message });
        });
      } else {
        sendResponse({ success: false, error: "No tabId specified" });
      }
      break;
    }

    case "resume-traffic-monitoring": {
      // Resume traffic monitoring after pause
      const resumeTabId = message.tabId;
      console.log("[WebSocket Proxy BG] Resume request received, tabId:", resumeTabId);
      if (resumeTabId) {
        chrome.tabs.sendMessage(resumeTabId, {
          type: "resume-traffic-monitoring",
        }).then((response) => {
          console.log("[WebSocket Proxy BG] Resume forwarded to content, response:", response);
          sendResponse({ success: true });
        }).catch((error) => {
          console.error("[WebSocket Proxy BG] Resume forward failed:", error);
          sendResponse({ success: false, error: error.message });
        });
      } else {
        console.error("[WebSocket Proxy BG] No tabId specified");
        sendResponse({ success: false, error: "No tabId specified" });
      }
      break;
    }

    case "set-intercept-rules": {
      if (tabId) {
        chrome.tabs.sendMessage(tabId, {
          type: "set-intercept-rules",
          rules: Array.isArray(message.rules) ? message.rules : [],
        }).catch(() => {});
      }
      sendResponse({ success: true });
      break;
    }

    case "resolve-breakpoint": {
      if (tabId) {
        chrome.tabs.sendMessage(tabId, {
          type: "resolve-breakpoint",
          pauseId: message.pauseId,
          action: message.action,
          newPayload: message.newPayload,
        }).catch(() => {});
      }
      sendResponse({ success: true });
      break;
    }

    case "release-all-breakpoints": {
      if (tabId) {
        chrome.tabs.sendMessage(tabId, {
          type: "release-all-breakpoints",
        }).catch(() => {});
      }
      sendResponse({ success: true });
      break;
    }

    case "set-chaos-config": {
      if (tabId) {
        chrome.tabs.sendMessage(tabId, {
          type: "set-chaos-config",
          config: message.config || { enabled: false },
        }).catch(() => {});
      }
      sendResponse({ success: true });
      break;
    }

    case "toggle-extension": {
      // Save state
      chrome.storage.local.set({
        "websocket-proxy-enabled": message.enabled,
      });

      sendResponse({ success: true, enabled: message.enabled });
      break;
    }

    case "show-devtools-hint": {
      // This message is sent by the popup, no special handling needed
      sendResponse({ success: true });
      break;
    }

    case "connection-check": {
      // Respond to connection check from DevTools panel
      sendResponse({ status: "ok", timestamp: Date.now() });
      break;
    }

    case "keep-alive-active": {
      // Forward active keep-alive to DevTools panels
      forwardToDevTools({
        type: "keep-alive-active",
        data: {
          source: message.source || "unknown",
          timestamp: message.timestamp || Date.now()
        }
      });
      sendResponse({ received: true });
      break;
    }

    case "page-loaded": {
      // A real document load happened in this tab. The content script is
      // re-injected on every full page load/reload but NOT on SPA route
      // changes (history.pushState/replaceState), so this is the
      // reliable signal that justifies dropping a tab's connections.
      const loadedTabId = sender.tab?.id;
      if (loadedTabId) {
        clearTabConnections(loadedTabId, sender.tab?.url || sender.url || null);
      }
      sendResponse({ received: true });
      break;
    }

    default: {
      sendResponse({ error: "Unknown message type" });
      break;
    }
  }

  return true; // Keep message channel open to support asynchronous response
});

// Notify all tabs or specific tab's content scripts
async function notifyAllTabs(type, data = {}, targetTabId = null) {
  try {
    if (targetTabId) {
      // A known tab may belong to another window; do not filter it by focus.
      await chrome.tabs.sendMessage(targetTabId, { type, ...data });
      return;
    }

    // Untargeted commands retain their current-window broadcast behavior.
    const tabs = await chrome.tabs.query({ currentWindow: true });
    const promises = tabs.map((tab) => {
      if (tab.id) {
        return chrome.tabs
          .sendMessage(tab.id, {
            type: type,
            ...data,
          })
          .catch(() => {
          });
      }
    });

    await Promise.all(promises);
  } catch (error) {
  }
}

// Forward message to DevTools Panel (scoped to targetTabId when specified)
function forwardToDevTools(message, targetTabId = null) {
  try {
    // Send to matching connected DevTools panels through their ports
    for (const [port, portTabId] of devtoolsPorts.entries()) {
      if (targetTabId !== null && portTabId !== targetTabId) {
        continue;
      }
      try {
        port.postMessage(message);
      } catch (error) {
        // Port may be disconnected, remove it
        devtoolsPorts.delete(port);
      }
    }
    
    // Note: Removed runtime message fallback to avoid sendResponse issues
    // Port communication is more reliable for DevTools messages
  } catch (error) {
  }
}

// Drop all stored connections for a tab and tell the DevTools panel to reset.
function clearTabConnections(tabId, navigationUrl = null) {
  const originalCount = websocketData.connections.length;
  websocketData.connections = websocketData.connections.filter(
    (conn) => conn.tabId !== tabId
  );

  forwardToDevTools({
    type: "page-refresh",
    data: {
      tabId: tabId,
      timestamp: Date.now(),
      removedConnections: originalCount - websocketData.connections.length,
      navigationUrl: navigationUrl,
    },
  }, tabId);
}

// Immediately purge a tab's captured traffic from RAM when the tab is closed
if (chrome.tabs?.onRemoved?.addListener) {
  chrome.tabs.onRemoved.addListener((tabId) => {
    clearTabConnections(tabId, null);
  });
}

// Page-navigation detection used to compare URL pathnames in a
// chrome.tabs.onUpdated listener. That heuristic was wrong for SPAs: a
// client-side route change (history.pushState) changes the pathname WITHOUT
// reloading the document, so the listener wiped still-alive connections from
// the panel (GitHub issue #25).
//
// Real document loads are now detected by the content script, which is
// re-injected on every full page load/reload but never on an SPA route change,
// and sends a "page-loaded" message (handled in the onMessage switch above).
//
// The listener below only covers the gap the content script cannot: a tab
// navigating to a URL where the content script never runs (chrome://, file://,
// extension pages, etc.). It is scoped strictly to non-http(s) destinations,
// so it can never fire for an SPA route change (those always stay on http/s).
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (!changeInfo.url) return;

  const isContentScriptUrl = /^https?:\/\//i.test(changeInfo.url);
  if (isContentScriptUrl) return; // handled by the content script's "page-loaded"

  // Navigated somewhere the content script can't reach — clear stale connections.
  clearTabConnections(tabId, changeInfo.url);
});

// When extension starts up
chrome.runtime.onStartup.addListener(() => {
  websocketData = {
    connections: [],
    isMonitoring: true,
    blockOutgoing: false,
    blockIncoming: false,
  };

  // Only start monitoring on startup when explicitly enabled
  chrome.storage.local.get(["websocket-proxy-enabled"], (result) => {
    if (result["websocket-proxy-enabled"] === true) {
      notifyAllTabs("start-monitoring", {}, null); // Notify all tabs
    }
  });
});

// When extension is installed or updated
chrome.runtime.onInstalled.addListener((details) => {
  // Default to OFF with an empty allowlist on first install (fail-closed)
  if (details.reason === "install") {
    chrome.storage.local.set({
      "websocket-proxy-enabled": false,
      "websocket-allowed-sites": [],
    });
  }
});

// Listen for DevTools connections
chrome.runtime.onConnect.addListener((port) => {
  if (port.name === "devtools") {
    
    let tabId = null;

    port.onMessage.addListener((msg) => {
      if (msg.type === "init" && msg.tabId) {
        tabId = msg.tabId;
        const wasEmpty = devtoolsPorts.size === 0;
        devtoolsPorts.set(port, tabId);
        
        // Start keep-alive when first DevTools connects
        if (wasEmpty) startKeepAlive();
        
        console.log(`[WebSocket Proxy] DevTools initialized for tab ${tabId}, total connections: ${devtoolsPorts.size}`);
        
        port.postMessage({
          type: "existing-data",
          data: websocketData.connections.filter(conn => conn.tabId === tabId),
          isMonitoring: websocketData.isMonitoring,
        });
      } else if (msg.type === "keep-alive-ack") {
        console.log(`[WebSocket Proxy] Keep-alive acknowledged from tab ${tabId}`);
      }
    });

    port.onDisconnect.addListener(() => {
      if (tabId) {
        chrome.tabs.sendMessage(tabId, {
          type: "reset-proxy-state",
        }).catch(() => {});
      }
      
      devtoolsPorts.delete(port);
      
      // Stop keep-alive when no DevTools connections remain
      if (devtoolsPorts.size === 0) stopKeepAlive();
    });
  }
});

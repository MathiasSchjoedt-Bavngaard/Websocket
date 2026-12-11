// Injected script - Injects into page context to listen for WebSocket
(function () {
  "use strict";

  // Immediately mark script as loaded

  // Prevent duplicate injection
  if (window.websocketProxyInjected) {
    return;
  }

  // Immediately set flag
  window.websocketProxyInjected = true;

  // Determine the page's exact origin so fallback postMessage never uses "*"
  const expectedOrigin = (() => {
    try {
      if (window.location && window.location.origin && window.location.origin !== "null") {
        return window.location.origin;
      }
      if (window.location && window.location.href) {
        const parsed = new URL(window.location.href);
        if (parsed.origin && parsed.origin !== "null") {
          return parsed.origin;
        }
      }
    } catch (e) {
      // Ignore invalid URL
    }
    return null;
  })();

  // Establish a private MessageChannel with content.js using a one-time token
  // passed on the injected <script> tag, then immediately strip the attribute.
  let privatePort = null;
  let pendingControlHandler = null;
  const queuedControlMessages = [];

  (() => {
    try {
      const currentScript = typeof document !== "undefined" ? document.currentScript : null;
      const channelToken = currentScript?.dataset?.wsChannelToken || null;
      if (currentScript) {
        delete currentScript.dataset.wsChannelToken;
        currentScript.removeAttribute("data-ws-channel-token");
      }

      if (channelToken && typeof MessageChannel === "function") {
        const channel = new MessageChannel();
        privatePort = channel.port1;
        privatePort.onmessage = (event) => {
          if (pendingControlHandler) {
            pendingControlHandler(event.data);
          } else {
            queuedControlMessages.push(event.data);
          }
        };
        window.postMessage(
          {
            source: "websocket-proxy-handshake",
            token: channelToken,
          },
          expectedOrigin || "*",
          [channel.port2]
        );
      }
    } catch (e) {
      privatePort = null;
    }
  })();

  function postToContent(message) {
    try {
      if (privatePort) {
        privatePort.postMessage(message);
      } else {
        window.postMessage(message, expectedOrigin || "*");
      }
    } catch (error) {
      // Silent error
    }
  }

  // Save original WebSocket constructor
  const OriginalWebSocket = window.WebSocket;

  let connectionIdCounter = 0;
  const connections = new Map();
  const CLIENT_CLOSE_FALLBACK_MS = 5000;

  // Match native event dispatch: surface callback errors without stopping later listeners.
  function reportUserCallbackError(error) {
    if (typeof window.reportError === "function") {
      window.reportError(error);
      return;
    }

    queueMicrotask(() => {
      throw error;
    });
  }

  // Binary Detection and Decoding Utilities
  function isBinaryData(data) {
    try {
      // Direct binary types - always consider as binary
      if (data instanceof ArrayBuffer || data instanceof Uint8Array || data instanceof Blob) {
        return true;
      }
      
      // String types - check if they represent binary data
      if (typeof data === 'string') {
        // Base64 encoded data
        if (isBase64String(data)) {
          return true;
        }
        
        // Hexadecimal data
        if (isHexString(data)) {
          return true;
        }
        
        // String containing binary characters
        if (containsBinaryData(data)) {
          return true;
        }
      }
      
      return false;
    } catch (error) {
      return false;
    }
  }

  // Note: Complex protobuf signature checking removed
  // Now using simple binary type detection instead
  // The decoding logic below will still attempt to parse as protobuf for display purposes

  function readVarint(bytes, position) {
    let value = 0;
    let shift = 0;
    
    while (position < bytes.length) {
      const byte = bytes[position++];
      value |= (byte & 0x7F) << shift;
      
      if ((byte & 0x80) === 0) {
        return { value, nextPosition: position };
      }
      
      shift += 7;
      if (shift >= 64) {
        return null;
      }
    }
    
    return null;
  }

  function skipFieldData(bytes, position, wireType) {
    switch (wireType) {
      case 0:
        const varint = readVarint(bytes, position);
        return varint ? { nextPosition: varint.nextPosition } : null;
        
      case 1:
        return position + 8 <= bytes.length ? { nextPosition: position + 8 } : null;
        
      case 2:
        const length = readVarint(bytes, position);
        if (!length) return null;
        const endPos = length.nextPosition + length.value;
        return endPos <= bytes.length ? { nextPosition: endPos } : null;
        
      case 5:
        return position + 4 <= bytes.length ? { nextPosition: position + 4 } : null;
        
      default:
        return null;
    }
  }

  function isBase64String(str) {
    if (!str || str.length < 4) return false;
    const base64Pattern = /^[A-Za-z0-9+/]*={0,2}$/;
    return base64Pattern.test(str) && str.length % 4 === 0;
  }

  function isHexString(str) {
    if (!str || str.length < 2) return false;
    const cleanStr = str.replace(/^(0x|\\x)/i, '');
    return cleanStr.length % 2 === 0 && /^[0-9a-fA-F]+$/.test(cleanStr);
  }

  function hexToBytes(hex) {
    const cleanHex = hex.replace(/^(0x|\\x)/i, '');
    const bytes = new Uint8Array(cleanHex.length / 2);
    
    for (let i = 0; i < cleanHex.length; i += 2) {
      bytes[i / 2] = parseInt(cleanHex.substr(i, 2), 16);
    }
    
    return bytes;
  }

  function containsBinaryData(str) {
    // Check only first 1000 chars to avoid performance issues with large strings
    const len = Math.min(str.length, 1000);
    let binaryCount = 0;
    for (let i = 0; i < len; i++) {
      const charCode = str.charCodeAt(i);
      if ((charCode < 32 && charCode !== 9 && charCode !== 10 && charCode !== 13) || charCode > 126) {
        binaryCount++;
      }
    }
    
    return binaryCount / len > 0.2;
  }



  // Schema-less decoding bounds.
  // Without a schema, arbitrary binary payloads (audio frames, images, video)
  // can look like deeply nested messages, and every level copies its slice.
  // Keep the automatic decode bounded in both depth and total work so capture
  // never stalls the page that owns the socket.
  const MAX_PROTOBUF_DEPTH = 5;
  const MAX_PROTOBUF_FIELD_BYTES = 64 * 1024;
  const MAX_PROTOBUF_NODES = 20000;
  const MAX_PROTOBUF_DECODE_MS = 20;

  function createDecodeBudget() {
    return {
      nodes: MAX_PROTOBUF_NODES,
      deadline: Date.now() + MAX_PROTOBUF_DECODE_MS,
    };
  }

  function isDecodeBudgetExhausted(budget) {
    return budget.nodes <= 0 || Date.now() > budget.deadline;
  }

  function bytesToBase64(bytes) {
    const chunkSize = 0x8000;
    let binary = '';

    for (let index = 0; index < bytes.length; index += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(index, index + chunkSize));
    }

    return btoa(binary);
  }

  function reflectiveDecodeProtobuf(bytes, budget, depth) {
    const result = {};
    let position = 0;
    
    while (position < bytes.length) {
      if (isDecodeBudgetExhausted(budget)) break;
      budget.nodes -= 1;

      const header = readVarint(bytes, position);
      if (!header) break;
      
      const tag = header.value >>> 3;
      const wireType = header.value & 0x07;
      position = header.nextPosition;
      
      const fieldName = `field_${tag}`;
      
      try {
        const fieldResult = decodeField(bytes, position, wireType, budget, depth);
        if (fieldResult) {
          result[fieldName] = fieldResult.value;
          position = fieldResult.nextPosition;
        } else {
          break;
        }
      } catch (error) {
        result[fieldName] = `<decode_error: ${error.message}>`;
        break;
      }
    }
    
    return result;
  }

  function decodeField(bytes, position, wireType, budget, depth) {
    switch (wireType) {
      case 0:
        const varint = readVarint(bytes, position);
        return varint ? { value: varint.value, nextPosition: varint.nextPosition } : null;
        
      case 1:
        if (position + 8 > bytes.length) return null;
        const fixed64 = new DataView(bytes.buffer, bytes.byteOffset + position, 8);
        return {
          value: fixed64.getBigUint64(0, true),
          nextPosition: position + 8
        };
        
      case 2:
        const length = readVarint(bytes, position);
        if (!length) return null;
        
        const start = length.nextPosition;
        const end = start + length.value;
        if (end > bytes.length) return null;
        
        const data = bytes.slice(start, end);
        
        // Only look for an embedded message while the nesting depth stays
        // plausible. Raw byte fields such as audio frames would otherwise be
        // parsed as messages at every level.
        if (depth < MAX_PROTOBUF_DEPTH && length.value <= MAX_PROTOBUF_FIELD_BYTES) {
          try {
            const nested = reflectiveDecodeProtobuf(data, budget, depth + 1);
            if (Object.keys(nested).length > 0) {
              return { value: nested, nextPosition: end };
            }
          } catch (e) {
            // Not a nested message
          }
        }
        
        try {
          const decoder = new TextDecoder('utf-8', { fatal: true });
          const str = decoder.decode(data);
          return { value: str, nextPosition: end };
        } catch (e) {
          const base64 = bytesToBase64(data);
          return { value: `<bytes: ${base64}>`, nextPosition: end };
        }
        
      case 5:
        if (position + 4 > bytes.length) return null;
        const fixed32 = new DataView(bytes.buffer, bytes.byteOffset + position, 4);
        return {
          value: fixed32.getUint32(0, true),
          nextPosition: position + 4
        };
        
      default:
        return null;
    }
  }



  const MAX_PREVIEW_SIZE = 100 * 1024; // 100KB limit for preview processing

  function processMessageWithBinary(data) {
    // Simple binary detection - if it's binary data, mark it as binary
    const isBinary = isBinaryData(data);
    
    if (isBinary) {
      // Check data size before attempting to decode
      let size = 0;
      if (data instanceof ArrayBuffer) size = data.byteLength;
      else if (data instanceof Uint8Array) size = data.length;
      else if (data instanceof Blob) size = data.size;
      else if (typeof data === 'string') size = data.length;

      if (size > MAX_PREVIEW_SIZE) {
        // Truncate data for preview instead of hiding it completely
        let truncatedData;

        // Create a truncated copy of the data
        if (data instanceof ArrayBuffer) {
          truncatedData = new Uint8Array(data, 0, MAX_PREVIEW_SIZE);
        } else if (data instanceof Uint8Array) {
          truncatedData = data.subarray(0, MAX_PREVIEW_SIZE);
        } else if (typeof data === 'string') {
          truncatedData = data.substring(0, MAX_PREVIEW_SIZE);
        } else if (data instanceof Blob) {
           // For Blob, we can't easily sync slice in this context without FileReader
           // So we keep the previous behavior for Blobs or just show size
            return {
              isProtobuf: true,
              protobufDecoded: { error: `Blob data too large to preview (${size} bytes)` },
              protobufRaw: `[Blob ${size} bytes - Preview hidden for performance]`,
              protobufError: null
            };
        } else {
           // Fallback for other types
           return {
              isProtobuf: true,
              protobufDecoded: { error: `Data too large to preview (${size} bytes)` },
              protobufRaw: `[Data ${size} bytes - Preview hidden for performance]`,
              protobufError: null
           };
        }

        // Try to decode the truncated data (might fail or show partial data, which is fine)
        const decodeResult = tryDecodeAsProtobuf(truncatedData);

        return {
          isProtobuf: true,
          protobufDecoded: {
            warning: `Data truncated for performance (Total: ${size} bytes). Showing first ${MAX_PREVIEW_SIZE} bytes.`,
            partialDecode: decodeResult.decoded
          },
          protobufRaw: decodeResult.raw + ` ... [Truncated, total ${size} bytes]`,
          protobufError: decodeResult.error
        };
      }

      // Always mark as binary, then try to decode for additional info
      const decodeResult = tryDecodeAsProtobuf(data);
      
      return {
        isProtobuf: true, // Keep the property name for compatibility with existing UI
        protobufDecoded: decodeResult.decoded,
        protobufRaw: decodeResult.raw,
        protobufError: decodeResult.error
      };
    }
    
    return {
      isProtobuf: false
    };
  }

  // Simple decode function
  function tryDecodeAsProtobuf(data) {
    let bytes;
    let raw;
    
    // Convert to bytes
    if (data instanceof ArrayBuffer) {
      bytes = new Uint8Array(data);
    } else if (data instanceof Uint8Array) {
      bytes = data;
    } else if (data instanceof Blob) {
      return {
        decoded: `[Blob ${data.size} bytes]`,
        raw: `[Blob ${data.size} bytes]`,
        error: null
      };
    } else if (typeof data === 'string') {
      if (isBase64String(data)) {
        const decoded = atob(data);
        bytes = new Uint8Array(decoded.length);
        for (let i = 0; i < decoded.length; i++) {
          bytes[i] = decoded.charCodeAt(i);
        }
      } else if (isHexString(data)) {
        bytes = hexToBytes(data);
      } else {
        bytes = new Uint8Array(data.length);
        for (let i = 0; i < data.length; i++) {
          bytes[i] = data.charCodeAt(i);
        }
      }
    } else {
      return { decoded: String(data), raw: String(data), error: null };
    }
    
    // Generate raw display
    raw = bytesToHexString(bytes);
    
    // Try decode
    const decoded = intelligentDecode(bytes);
    
    return { decoded, raw, error: null };
  }

  // Helper function to convert bytes to hex string
  function bytesToHexString(bytes) {
    const hexParts = new Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) {
      const b = bytes[i];
      hexParts[i] = (b < 16 ? '0' : '') + b.toString(16);
    }
    return hexParts.join(' ');
  }

  // Simple decode: try protobuf, fallback to hex
  function intelligentDecode(bytes) {
    if (bytes.length === 0) return null;
    
    try {
      const result = reflectiveDecodeProtobuf(bytes, createDecodeBudget(), 0);
      if (Object.keys(result).length > 0) {
        return JSON.stringify(result, null, 2);
      }
    } catch (e) {
      // Ignore errors
    }
    
    return bytesToHexString(bytes);
  }



  // Control state
  let proxyState = {
    isMonitoring: true, // Monitoring enabled by default, consistent with background.js
    blockOutgoing: false,
    blockIncoming: false,
  };
  // Deep copy of initial state
  const proxyStateInitial = JSON.parse(JSON.stringify(proxyState));

  // Private closure state for Live Breakpoints & Rewrite Rules (never exposed on window)
  let activeInterceptRules = [];
  const pausedFrames = new Map(); // pauseId -> { connectionId, timer, deliver, drop }
  const MAX_PAUSED_PER_SOCKET = 50;
  const BREAKPOINT_TTL_MS = 60_000;
  const FORBIDDEN_RULE_SEGMENTS = new Set(["__proto__", "constructor", "prototype"]);
  let pauseIdCounter = 0;

  // Private closure state for Chaos & Fault Injection (tab-scoped, auto-disabled on DevTools close)
  let chaosConfig = {
    enabled: false,
    urlFilter: "",
    outgoing: { delayMs: 0, jitterMs: 0, dropPercent: 0 },
    incoming: { delayMs: 0, jitterMs: 0, dropPercent: 0 },
    zombieMode: false,
    reconnectStormSec: 0,
  };
  const chaosTimers = new Set();
  const MAX_DELAYED_CHAOS = 200;
  let reconnectStormInterval = null;

  function clampChaosInt(val, min, max) {
    const n = Number(val);
    if (!Number.isFinite(n)) return min;
    return Math.max(min, Math.min(max, Math.round(n)));
  }

  function clearAllChaosTimers() {
    for (const id of chaosTimers) clearTimeout(id);
    chaosTimers.clear();
    if (reconnectStormInterval) {
      clearInterval(reconnectStormInterval);
      reconnectStormInterval = null;
    }
  }

  function applyChaosConfigUpdate(raw) {
    clearAllChaosTimers();
    if (!raw || typeof raw !== "object" || !raw.enabled) {
      chaosConfig = {
        enabled: false,
        urlFilter: "",
        outgoing: { delayMs: 0, jitterMs: 0, dropPercent: 0 },
        incoming: { delayMs: 0, jitterMs: 0, dropPercent: 0 },
        zombieMode: false,
        reconnectStormSec: 0,
      };
      return;
    }
    const rawStorm = Number(raw.reconnectStormSec || 0);
    const stormSec = !Number.isFinite(rawStorm) || rawStorm <= 0 ? 0 : clampChaosInt(rawStorm, 5, 300);
    chaosConfig = {
      enabled: true,
      urlFilter: typeof raw.urlFilter === "string" ? raw.urlFilter.trim().slice(0, 256) : "",
      outgoing: {
        delayMs: clampChaosInt(raw.outgoing?.delayMs ?? 0, 0, 30000),
        jitterMs: clampChaosInt(raw.outgoing?.jitterMs ?? 0, 0, 10000),
        dropPercent: clampChaosInt(raw.outgoing?.dropPercent ?? 0, 0, 100),
      },
      incoming: {
        delayMs: clampChaosInt(raw.incoming?.delayMs ?? 0, 0, 30000),
        jitterMs: clampChaosInt(raw.incoming?.jitterMs ?? 0, 0, 10000),
        dropPercent: clampChaosInt(raw.incoming?.dropPercent ?? 0, 0, 100),
      },
      zombieMode: Boolean(raw.zombieMode),
      reconnectStormSec: stormSec,
    };

    if (chaosConfig.reconnectStormSec > 0) {
      reconnectStormInterval = setInterval(() => {
        for (const [cid, info] of Array.from(connections.entries())) {
          if (chaosConfig.urlFilter && !String(info.url || "").includes(chaosConfig.urlFilter)) continue;
          handleSimulateSystemEvent(cid, {
            eventType: "server-close",
            code: 1006,
            reason: "Chaos Reconnect Storm",
          });
        }
      }, chaosConfig.reconnectStormSec * 1000);
    }
  }

  function chaosAppliesToUrl(wsUrl) {
    if (!chaosConfig.enabled) return false;
    if (!chaosConfig.urlFilter) return true;
    return String(wsUrl || "").includes(chaosConfig.urlFilter);
  }

  function getChaosDelay(dirCfg) {
    if (!dirCfg || (dirCfg.delayMs <= 0 && dirCfg.jitterMs <= 0)) return 0;
    const offset = dirCfg.jitterMs > 0 ? Math.round((Math.random() * 2 - 1) * dirCfg.jitterMs) : 0;
    return Math.max(0, Math.min(30000, dirCfg.delayMs + offset));
  }

  function isSafeRulePath(dotPath) {
    if (typeof dotPath !== "string" || !dotPath.trim()) return false;
    const parts = dotPath.trim().split(".");
    if (parts.length > 6) return false;
    return parts.every((seg) => seg.length > 0 && !FORBIDDEN_RULE_SEGMENTS.has(seg));
  }

  function ruleMatchesFrame(rule, direction, url, payload) {
    if (!rule || !rule.enabled) return false;
    if (rule.direction && rule.direction !== "both" && rule.direction !== direction) return false;
    if (rule.urlContains && typeof url === "string" && !url.includes(rule.urlContains)) return false;
    if (typeof payload !== "string") return false;
    const match = rule.match || {};
    if (match.kind === "contains") {
      return !match.value || payload.includes(String(match.value));
    }
    if (match.kind === "jsonPathEquals" && isSafeRulePath(match.path)) {
      try {
        let cur = JSON.parse(payload);
        for (const seg of match.path.trim().split(".")) {
          if (!cur || typeof cur !== "object" || !Object.prototype.hasOwnProperty.call(cur, seg)) return false;
          cur = cur[seg];
        }
        return String(cur) === String(match.value ?? "");
      } catch {
        return false;
      }
    }
    return false;
  }

  function applyRuleRewrite(payload, rewrite) {
    if (typeof payload !== "string" || !rewrite) return null;
    if (rewrite.kind === "replaceSubstring") {
      const search = String(rewrite.search ?? "");
      if (!search || !payload.includes(search)) return null;
      return payload.split(search).join(String(rewrite.value ?? ""));
    }
    if (rewrite.kind === "setJsonPath" && isSafeRulePath(rewrite.path)) {
      try {
        const clone = JSON.parse(payload);
        if (!clone || typeof clone !== "object" || Array.isArray(clone)) return null;
        let nextVal = rewrite.value;
        if (typeof rewrite.value === "string") {
          try { nextVal = JSON.parse(rewrite.value); } catch { nextVal = rewrite.value; }
        }
        const segs = rewrite.path.trim().split(".");
        let cur = clone;
        for (let i = 0; i < segs.length - 1; i += 1) {
          const s = segs[i];
          if (!Object.prototype.hasOwnProperty.call(cur, s) || typeof cur[s] !== "object" || cur[s] === null) {
            cur[s] = {};
          }
          cur = cur[s];
        }
        Object.defineProperty(cur, segs[segs.length - 1], {
          value: nextVal,
          enumerable: true,
          configurable: true,
          writable: true,
        });
        return JSON.stringify(clone);
      } catch {
        return null;
      }
    }
    return null;
  }

  function releaseAllPausedFrames(filterConnectionId = null) {
    for (const [pid, entry] of Array.from(pausedFrames.entries())) {
      if (filterConnectionId && entry.connectionId !== filterConnectionId) continue;
      pausedFrames.delete(pid);
      if (entry.timer) clearTimeout(entry.timer);
      try {
        entry.deliver(entry.originalPayload);
      } catch {
        // Ignore delivery errors on closing sockets
      }
    }
  }

  function pauseFrameForBreakpoint(connectionId, url, direction, payload, deliver, drop) {
    // Enforce per-socket queue cap (auto-resume oldest if exceeded)
    const socketPaused = [];
    for (const [pid, entry] of pausedFrames.entries()) {
      if (entry.connectionId === connectionId) socketPaused.push(pid);
    }
    while (socketPaused.length >= MAX_PAUSED_PER_SOCKET) {
      const oldestId = socketPaused.shift();
      const oldest = pausedFrames.get(oldestId);
      if (oldest) {
        pausedFrames.delete(oldestId);
        if (oldest.timer) clearTimeout(oldest.timer);
        try { oldest.deliver(oldest.originalPayload); } catch {}
      }
    }

    const pauseId = `pause_${Date.now()}_${++pauseIdCounter}`;
    const timer = setTimeout(() => {
      const entry = pausedFrames.get(pauseId);
      if (!entry) return;
      pausedFrames.delete(pauseId);
      try { entry.deliver(entry.originalPayload); } catch {}
    }, BREAKPOINT_TTL_MS);

    pausedFrames.set(pauseId, {
      connectionId,
      originalPayload: payload,
      timer,
      deliver,
      drop,
    });

    postToContent({
      source: "websocket-proxy-injected",
      type: "websocket-event",
      payload: {
        id: connectionId,
        url,
        type: "ws-breakpoint-hit",
        pauseId,
        direction,
        data: payload,
        timestamp: Date.now(),
        messageId: generateMessageId(),
      },
    });
  }

  // Generate unique connection ID with frame context
  function generateConnectionId() {
    const frameContext = window !== window.top ? 'iframe' : 'main';
    return `ws_${frameContext}_${Date.now()}_${++connectionIdCounter}`;
  }

  // Generate unique message ID (simple UUID v4)
  function generateMessageId() {
    return 'msg_' + 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  // Batch processing configuration - 30% performance improvement (moderate)
  const BATCH_SIZE_THRESHOLD = 65; // 30% larger batches (from original 50)
  const BATCH_TIME_THRESHOLD = 70; // ms - 30% faster processing (from original 100ms)
  let eventBatchQueue = [];
  let batchTimer = null;

  // Traffic monitoring configuration - optimized for high-traffic apps like Figma
  // Traffic monitoring - simple circuit breaker
  const TRAFFIC_WINDOW_MS = 1000; // 1 second window
  const TRAFFIC_PAUSE_THRESHOLD = 800; // Stop monitoring when exceeded

  // Connection traffic monitoring
  const connectionTraffic = new Map(); // connectionId -> { count, lastReset }

  function checkTrafficAndCircuitBreak(connectionId) {
    const now = Date.now();
    let traffic = connectionTraffic.get(connectionId);

    if (!traffic) {
      traffic = { count: 0, lastReset: now };
      connectionTraffic.set(connectionId, traffic);
    }

    // Reset counter if window expired
    if (now - traffic.lastReset > TRAFFIC_WINDOW_MS) {
      traffic.count = 0;
      traffic.lastReset = now;
    }

    traffic.count++;

    // Circuit breaker - when threshold exceeded, stop monitoring
    if (traffic.count > TRAFFIC_PAUSE_THRESHOLD && proxyState.isMonitoring) {
      console.warn(`[WebSocket Proxy] Circuit breaker triggered - High traffic (${traffic.count} msg/s). Stopping monitoring.`);

      // Stop monitoring
      proxyState.isMonitoring = false;

      // Notify (will be received by panel if open, or background will update state)
      setTimeout(() => {
        postToContent({
          source: "websocket-proxy-injected",
          type: "websocket-event",
          payload: {
            type: "circuit-breaker-triggered",
            connectionId: connectionId,
            messagesPerSecond: traffic.count,
            timestamp: Date.now()
          }
        });
      }, 0);

      return true; // Circuit breaker triggered
    }

    return false; // Normal
  }

  function flushBatchQueue() {
    if (eventBatchQueue.length === 0) return;

    const batchToSend = [...eventBatchQueue];
    eventBatchQueue = [];

    if (batchTimer) {
      clearTimeout(batchTimer);
      batchTimer = null;
    }

    postToContent({
      source: "websocket-proxy-injected",
      type: "websocket-event-batch",
      payload: batchToSend,
    });
  }

  // Send event to content script (buffered)
  function sendEvent(eventData, force = false) {
    if(!proxyState.isMonitoring && !force){
      return;
    }

    // Check traffic and trigger circuit breaker if needed
    if (eventData.id && eventData.type === "message") {
      if (checkTrafficAndCircuitBreak(eventData.id)) {
        return; // Circuit breaker triggered, stop processing
      }
    }

    try {
      // Add frame context to event data
      const getStableFrameId = () => {
        try {
          const url = new URL(window.location.href);
          return `${url.origin}${url.pathname}`;
        } catch (e) {
          return window.location.href;
        }
      };

      const eventWithFrameContext = {
        ...eventData,
        frameContext: {
          url: window.location.href,
          stableId: getStableFrameId(),
          isIframe: window !== window.top,
          frameId: window !== window.top ? getStableFrameId() : null
        }
      };

      // Push to queue
      eventBatchQueue.push(eventWithFrameContext);

      // Check threshold
      if (eventBatchQueue.length >= BATCH_SIZE_THRESHOLD) {
        flushBatchQueue();
      } else if (!batchTimer) {
        // Start timer if not running
        batchTimer = setTimeout(flushBatchQueue, BATCH_TIME_THRESHOLD);
      }

    } catch (error) {
      // Ignore
    }
  }

  // Handle simulated message
  function handleSimulateMessage(connectionId, message, direction) {
    const connectionInfo = connections.get(connectionId);
    if (!connectionInfo) {
      return;
    }

    const ws = connectionInfo.ws;
    if (!ws) {
      return;
    }

    try {
      if (direction === "outgoing") {
        // Simulate sending message - use original WebSocket to send, bypassing our interception

        try {
          // Use saved original send method, so it won't trigger our interception logic
          
          // Create original WebSocket instance, or directly use the saved original method
          // Using the original send method here should bypass our proxy
          const originalWebSocket = connectionInfo.ws.constructor;
          
          // Directly call the saved original send method
          // Note: This should not trigger our interception, as it's called on the original WebSocket
          connectionInfo.originalSend.call(ws, message);
          
        } catch (error) {
        }
      } else if (direction === "incoming") {
        // Simulate receiving message - directly call user listeners, not through WebSocket event system

        // Create simulated event but not through WebSocket's event system
        const simulatedEvent = new MessageEvent("message", {
          data: message,
          origin: connectionInfo.url,
          lastEventId: "",
          source: window,
          ports: [],
          bubbles: false,
          cancelable: false,
        });
        
        // Add simulation flag
        simulatedEvent._isSimulated = true;

        try {
          
          // Directly call user's listeners, not through WebSocket event system
          // This completely bypasses our interceptor
          
          if (connectionInfo.userOnMessage) {
            try {
              connectionInfo.userOnMessage.call(ws, simulatedEvent);
            } catch (error) {
              reportUserCallbackError(error);
            }
          }
          
          connectionInfo.userEventListeners.forEach(listener => {
            try {
              listener.call(ws, simulatedEvent);
            } catch (error) {
              reportUserCallbackError(error);
            }
          });
          
        } catch (error) {
        }
      }
    } catch (error) {
    }
  }

  function clearClientCloseFallback(connectionInfo) {
    if (!connectionInfo.closeFallbackTimer) return;
    clearTimeout(connectionInfo.closeFallbackTimer);
    connectionInfo.closeFallbackTimer = null;
  }

  // Handle simulated system event
  function handleSimulateSystemEvent(connectionId, eventData) {

    const connectionInfo = connections.get(connectionId);
    if (!connectionInfo) {
      return;
    }

    const ws = connectionInfo.ws;
    if (!ws) {
      return;
    }

    try {
      const { eventType } = eventData;

      switch (eventType) {
        case "client-close":
          
          const requestedCode = eventData.code || 1000;
          const requestedReason = eventData.reason || "Simulated client-initiated close";
          
          // WebSocket.close() only allows close codes in the range 1000 or 3000-4999
          // 1001-2999 are reserved for the protocol and cannot be called manually
          if (requestedCode !== 1000 && (requestedCode < 3000 || requestedCode > 4999)) {
            
            // For unsupported close codes, use server-close simulation instead
            
            // Create simulated CloseEvent
            const closeEvent = new CloseEvent("close", {
              code: requestedCode,
              reason: requestedReason,
              wasClean: requestedCode === 1000,
              bubbles: false,
              cancelable: false,
            });

            // Add simulation flag
            closeEvent._isSimulated = true;
            closeEvent._eventType = "server-close"; // Mark as server-closed

            // Update connection status
            connectionInfo.status = "closed";

            // Trigger close event
            if (ws.onclose) {
              try {
                ws.onclose.call(ws, closeEvent);
              } catch (error) {
                reportUserCallbackError(error);
              }
            }

            // Send system event to extension
            connectionInfo.closeEventReported = true;
            sendEvent({
              id: connectionId,
              url: connectionInfo.url,
              type: "close",
              data: `Simulated Client Close (as Server): Code: ${closeEvent.code}, Reason: ${closeEvent.reason}`,
              direction: "system",
              timestamp: Date.now(),
              status: "closed",
              simulated: true,
              systemEventType: "client-close", // Keep original intention
              messageId: generateMessageId(),
            }, true);

            // Clean up connection
            connections.delete(connectionId);
            return;
          }
          
          connectionInfo.isSimulatingClose = true; // Set flag
          try {
            // Call original WebSocket's close method
            // This will trigger the native WebSocket close handshake, and the browser will naturally emit a 'close' event,
            // which our proxy's 'close' event listener will capture and process.
            connectionInfo.originalClose.call(ws, requestedCode, requestedReason);
            connectionInfo.status = "closing";
            connectionInfo.closeFallbackTimer = setTimeout(() => {
              connectionInfo.closeFallbackTimer = null;
              if (connectionInfo.status !== "closing") return;

              connectionInfo.status = "closed";
              connectionInfo.isSimulatingClose = false;
              connectionInfo.closeEventReported = true;
              sendEvent({
                id: connectionId,
                url: connectionInfo.url,
                type: "close",
                data: `Client Close Timeout: Code: ${requestedCode}, Reason: ${requestedReason}`,
                direction: "system",
                timestamp: Date.now(),
                status: "closed",
                simulated: true,
                systemEventType: "client-close",
                messageId: generateMessageId(),
              }, true);
              connections.delete(connectionId);
            }, CLIENT_CLOSE_FALLBACK_MS);
          } catch (error) {
            connectionInfo.isSimulatingClose = false;
          }

          break;

        case "server-close":
          clearClientCloseFallback(connectionInfo);
          
          // Create simulated CloseEvent
          const closeEvent = new CloseEvent("close", {
            code: eventData.code || 1000,
            reason: eventData.reason || "Simulated server-initiated close",
            wasClean: eventData.code === 1000,
            bubbles: false,
            cancelable: false,
          });

          // Add simulation flag
          closeEvent._isSimulated = true;
          closeEvent._eventType = eventType;

          // Update connection status
          connectionInfo.status = "closed";

          // Trigger close event
          if (ws.onclose) {
            try {
              ws.onclose.call(ws, closeEvent);
            } catch (error) {
              reportUserCallbackError(error);
            }
          }

          // Send system event to extension (keep unchanged)
          sendEvent({
            id: connectionId,
            url: connectionInfo.url,
            type: "close",
            data: `Simulated Server Close: Code: ${closeEvent.code}, Reason: ${closeEvent.reason}`,
            direction: "system",
            timestamp: Date.now(),
            status: "closed",
            simulated: true,
            systemEventType: eventType,
            messageId: generateMessageId(),
          });

          break;

        case "client-error":
        case "server-error":
          clearClientCloseFallback(connectionInfo);
          
          // Create simulated ErrorEvent
          const errorEvent = new ErrorEvent("error", {
            message: eventData.message || "Simulated error",
            error: new Error(eventData.message || "Simulated error"),
            bubbles: false,
            cancelable: false,
          });

          // Add simulation flag and error info
          errorEvent._isSimulated = true;
          errorEvent._eventType = eventType;
          errorEvent._errorCode = eventData.code;

          // Update connection status
          connectionInfo.status = "error";

          // Trigger error event
          if (ws.onerror) {
            try {
              ws.onerror.call(ws, errorEvent);
            } catch (error) {
              reportUserCallbackError(error);
            }
          }

          // Send system event to extension
          sendEvent({
            id: connectionId,
            url: connectionInfo.url,
            type: "error",
            data: `Simulated ${eventType}: Code: ${errorEvent._errorCode || 'N/A'}, Message: ${errorEvent.message || 'No message'}`,
            direction: "system",
            timestamp: Date.now(),
            status: "error",
            simulated: true,
            systemEventType: eventType,
            messageId: generateMessageId(),
          });

          break;

        default:
          break;
      }

    } catch (error) {
    }
  }

  // Create proxy WebSocket constructor
  function ProxiedWebSocket(url, protocols) {

    const connectionId = generateConnectionId();
    let ws;

    try {
      ws = new OriginalWebSocket(url, protocols);
    } catch (error) {
      throw error;
    }

    // Store connection info
    const connectionInfo = {
      id: connectionId,
      url: url,
      ws: ws,
      status: "connecting",
      originalSend: ws.send.bind(ws),
      originalClose: ws.close.bind(ws),
      originalAddEventListener: ws.addEventListener.bind(ws),
      originalRemoveEventListener: ws.removeEventListener.bind(ws),
      userOnMessage: null, // User-set onmessage handler
      userEventListeners: [], // User-added event listeners
      messageQueue: [], // Message queue during pause
      blockedMessages: [], // Blocked messages
      isSimulatingClose: false, // New: for marking if client-initiated close is being simulated
      closeFallbackTimer: null,
      closeEventReported: false,
    };

    connections.set(connectionId, connectionInfo);

    // Send connection event
    sendEvent({
      id: connectionId,
      url: url,
      type: "connection",
      data: "WebSocket connection established",
      direction: "system",
      timestamp: Date.now(),
      status: "connecting",
      messageId: generateMessageId(),
    });
    
    // 🔥 Critical fix: Immediately add our message listener, regardless of whether the user registers
    // This ensures we always intercept all messages, achieving true man-in-the-middle attack
    const ourMessageListener = function(event) {
      
      // Skip simulated message handling (simulated messages are managed directly by Panel)
      if (event._isSimulated) {
        
        // Directly forward to user's listeners, ignoring any block settings
        if (connectionInfo.userOnMessage) {
          try {
            connectionInfo.userOnMessage.call(ws, event);
          } catch (error) {
            reportUserCallbackError(error);
          }
        }
        
        connectionInfo.userEventListeners.forEach(listener => {
          try {
            listener.call(ws, event);
          } catch (error) {
            reportUserCallbackError(error);
          }
        });
        
        return; // Early return, no other processing
      }

      // Process real message - first check if blocking, then decide how to log
      if (proxyState.blockIncoming && proxyState.isMonitoring) {

        // Store blocked messages
        connectionInfo.blockedMessages.push({
          data: event.data,
          timestamp: Date.now(),
          direction: "incoming",
        });

        // Send event only once, with blocked flag
        if (proxyState.isMonitoring) {
          const binaryInfo = processMessageWithBinary(event.data);
          sendEvent({
            id: connectionId,
            url: url,
            type: "message",
            data: event.data,
            direction: "incoming",
            timestamp: Date.now(),
            status: connectionInfo.status,
            blocked: true,
            reason: "Incoming messages blocked",
            messageId: generateMessageId(),
            ...binaryInfo,
          });
        }

        // Blocked messages are not forwarded to user listeners
        return;
      }

      // Chaos fault injection on incoming frames
      if (chaosAppliesToUrl(url)) {
        if (chaosConfig.zombieMode) {
          if (proxyState.isMonitoring) {
            sendEvent({
              id: connectionId,
              url,
              type: "message",
              data: event.data,
              direction: "incoming",
              timestamp: Date.now(),
              status: connectionInfo.status,
              blocked: true,
              reason: "Chaos: Silent Zombie Mode",
              chaosAction: "zombie_swallowed",
              messageId: generateMessageId(),
            });
          }
          return;
        }
        if (chaosConfig.incoming.dropPercent > 0 && Math.random() * 100 < chaosConfig.incoming.dropPercent) {
          if (proxyState.isMonitoring) {
            sendEvent({
              id: connectionId,
              url,
              type: "message",
              data: event.data,
              direction: "incoming",
              timestamp: Date.now(),
              status: connectionInfo.status,
              blocked: true,
              reason: "Chaos: Dropped Incoming Frame",
              chaosAction: "dropped",
              messageId: generateMessageId(),
            });
          }
          return;
        }
        const inDelay = getChaosDelay(chaosConfig.incoming);
        if (inDelay > 0 && chaosTimers.size < MAX_DELAYED_CHAOS) {
          const timerId = setTimeout(() => {
            chaosTimers.delete(timerId);
            if (connectionInfo.status === "closed") return;
            if (proxyState.isMonitoring) {
              const binInfo = processMessageWithBinary(event.data);
              sendEvent({
                id: connectionId,
                url,
                type: "message",
                data: event.data,
                direction: "incoming",
                timestamp: Date.now(),
                status: connectionInfo.status,
                chaosAction: "delayed",
                messageId: generateMessageId(),
                ...binInfo,
              });
            }
            if (connectionInfo.userOnMessage) {
              try { connectionInfo.userOnMessage.call(ws, event); } catch (error) { reportUserCallbackError(error); }
            }
            connectionInfo.userEventListeners.forEach(listener => {
              try { listener.call(ws, event); } catch (error) { reportUserCallbackError(error); }
            });
          }, inDelay);
          chaosTimers.add(timerId);
          return;
        }
      }

      // Message not blocked, apply active rewrite/breakpoint rules if configured
      let effectiveEvent = event;
      let effectiveData = event.data;
      let wasRewritten = false;

      if (activeInterceptRules.length > 0 && typeof event.data === "string") {
        for (const rule of activeInterceptRules) {
          if (rule.mode === "rewrite" && ruleMatchesFrame(rule, "incoming", url, effectiveData)) {
            const rewritten = applyRuleRewrite(effectiveData, rule.rewrite);
            if (rewritten !== null) {
              effectiveData = rewritten;
              wasRewritten = true;
            }
          }
        }

        const deliverIncoming = (finalPayload) => {
          let evToDispatch = event;
          if (finalPayload !== event.data) {
            evToDispatch = new MessageEvent("message", {
              data: finalPayload,
              origin: event.origin || url,
              lastEventId: event.lastEventId || "",
              source: event.source || null,
              ports: event.ports ? Array.from(event.ports) : [],
            });
          }
          if (proxyState.isMonitoring) {
            const binaryInfo = processMessageWithBinary(finalPayload);
            sendEvent({
              id: connectionId,
              url: url,
              type: "message",
              data: finalPayload,
              direction: "incoming",
              timestamp: Date.now(),
              status: connectionInfo.status,
              rewritten: finalPayload !== event.data,
              messageId: generateMessageId(),
              ...binaryInfo,
            });
          }
          if (connectionInfo.userOnMessage) {
            try { connectionInfo.userOnMessage.call(ws, evToDispatch); } catch (error) { reportUserCallbackError(error); }
          }
          connectionInfo.userEventListeners.forEach(listener => {
            try { listener.call(ws, evToDispatch); } catch (error) { reportUserCallbackError(error); }
          });
        };

        const bpRule = activeInterceptRules.find(
          (r) => r.mode === "breakpoint" && ruleMatchesFrame(r, "incoming", url, effectiveData)
        );
        if (bpRule) {
          pauseFrameForBreakpoint(connectionId, url, "incoming", effectiveData, deliverIncoming, () => {});
          return;
        }

        if (wasRewritten) {
          deliverIncoming(effectiveData);
          return;
        }
      }

      // Log to extension (only when monitoring is enabled)
      if (proxyState.isMonitoring) {
        const binaryInfo = processMessageWithBinary(effectiveData);
        sendEvent({
          id: connectionId,
          url: url,
          type: "message",
          data: effectiveData,
          direction: "incoming",
          timestamp: Date.now(),
          status: connectionInfo.status,
          // Do not add blocked flag, as message passed normally
          messageId: generateMessageId(),
          ...binaryInfo,
        });
      }

      // Forward to user's listeners
      if (connectionInfo.userOnMessage) {
        try {
          connectionInfo.userOnMessage.call(ws, effectiveEvent);
        } catch (error) {
          reportUserCallbackError(error);
        }
      }
      
      connectionInfo.userEventListeners.forEach(listener => {
        try {
          listener.call(ws, effectiveEvent);
        } catch (error) {
          reportUserCallbackError(error);
        }
      });
    };

    // Listen with capture-phase to ensure we receive events first
    connectionInfo.originalAddEventListener("message", ourMessageListener, true);

    // Intercept send method - add control logic
    const originalSend = ws.send.bind(ws);
    ws.send = function (data) {

      // Log send event
      const binaryInfo = processMessageWithBinary(data);
      const eventData = {
        id: connectionId,
        url: url,
        type: "message",
        data: data,
        direction: "outgoing",
        timestamp: Date.now(),
        status: connectionInfo.status,
        messageId: generateMessageId(),
        ...binaryInfo,
      };

      // Check if sending should be blocked
      if (proxyState.blockOutgoing && proxyState.isMonitoring) {

        // Add blocked flag
        eventData.blocked = true;
        eventData.reason = "Outgoing messages blocked";

        // Store blocked messages
        connectionInfo.blockedMessages.push({
          data: data,
          timestamp: Date.now(),
          direction: "outgoing",
        });

        // Always notify extension that message was blocked, even if monitoring is off
        sendEvent(eventData);

        // Do not call original send method, return directly
        return;
      }

      // Chaos fault injection on outgoing frames
      if (chaosAppliesToUrl(url)) {
        if (chaosConfig.zombieMode) {
          eventData.blocked = true;
          eventData.reason = "Chaos: Silent Zombie Mode";
          eventData.chaosAction = "zombie_swallowed";
          if (proxyState.isMonitoring) sendEvent(eventData);
          return;
        }
        if (chaosConfig.outgoing.dropPercent > 0 && Math.random() * 100 < chaosConfig.outgoing.dropPercent) {
          eventData.blocked = true;
          eventData.reason = "Chaos: Dropped Outgoing Frame";
          eventData.chaosAction = "dropped";
          if (proxyState.isMonitoring) sendEvent(eventData);
          return;
        }
        const outDelay = getChaosDelay(chaosConfig.outgoing);
        if (outDelay > 0 && chaosTimers.size < MAX_DELAYED_CHAOS) {
          const timerId = setTimeout(() => {
            chaosTimers.delete(timerId);
            if (ws.readyState !== OriginalWebSocket.OPEN) return;
            eventData.chaosAction = "delayed";
            if (proxyState.isMonitoring) sendEvent(eventData);
            try { originalSend(data); } catch {}
          }, outDelay);
          chaosTimers.add(timerId);
          return;
        }
      }

      // Apply active rewrite/breakpoint rules on outgoing frames (fast path when no rules)
      let payloadToSend = data;
      let wasRewritten = false;
      if (activeInterceptRules.length > 0 && typeof payloadToSend === "string") {
        for (const rule of activeInterceptRules) {
          if (rule.mode === "rewrite" && ruleMatchesFrame(rule, "outgoing", url, payloadToSend)) {
            const rewritten = applyRuleRewrite(payloadToSend, rule.rewrite);
            if (rewritten !== null) {
              payloadToSend = rewritten;
              wasRewritten = true;
            }
          }
        }

        const bpRule = activeInterceptRules.find(
          (r) => r.mode === "breakpoint" && ruleMatchesFrame(r, "outgoing", url, payloadToSend)
        );
        if (bpRule) {
          pauseFrameForBreakpoint(
            connectionId,
            url,
            "outgoing",
            payloadToSend,
            (finalPayload) => {
              if (proxyState.isMonitoring) {
                const binInfo = processMessageWithBinary(finalPayload);
                sendEvent({
                  id: connectionId,
                  url,
                  type: "message",
                  data: finalPayload,
                  direction: "outgoing",
                  timestamp: Date.now(),
                  status: connectionInfo.status,
                  rewritten: finalPayload !== data,
                  messageId: generateMessageId(),
                  ...binInfo,
                });
              }
              try { originalSend(finalPayload); } catch {}
            },
            () => {}
          );
          return;
        }
      }

      if (wasRewritten) {
        eventData.data = payloadToSend;
        eventData.rewritten = true;
      }

      // Normal send message
      if (proxyState.isMonitoring) {
        sendEvent(eventData);
      }

      try {
        return originalSend(payloadToSend);
      } catch (error) {
        throw error;
      }
    };

    // Intercept addEventListener - now only responsible for collecting user listeners
    const originalAddEventListener = ws.addEventListener.bind(ws);
    ws.addEventListener = function (type, listener, options) {
      if (type === "message" && listener) {
        // Store user's listeners, but do not register them directly to WebSocket
        connectionInfo.userEventListeners.push(listener);
        
        // Return success, but in fact we will forward messages through our interceptor
        return;
      } else {
        // Non-message events handled normally
        return originalAddEventListener(type, listener, options);
      }
    };

    // Intercept removeEventListener
    ws.removeEventListener = function (type, listener, options) {
      if (type === "message" && listener) {
        // Remove from our list
        const index = connectionInfo.userEventListeners.indexOf(listener);
        if (index > -1) {
          connectionInfo.userEventListeners.splice(index, 1);
        }
        return;
      } else {
        // Non-message events handled normally
        return connectionInfo.originalRemoveEventListener(type, listener, options);
      }
    };

    // Intercept onmessage property - now only responsible for storing user's handler
    Object.defineProperty(ws, "onmessage", {
      get: function () {
        return connectionInfo.userOnMessage;
      },
      set: function (handler) {
        connectionInfo.userOnMessage = handler;
        // No other actions needed here, our interceptor will forward messages
      },
    });

    // Listen for connection status changes
    ["open", "close", "error"].forEach((eventType) => {
      connectionInfo.originalAddEventListener(eventType, (event) => {

        if (eventType === "close") clearClientCloseFallback(connectionInfo);
        if (eventType === "close" && connectionInfo.closeEventReported) {
          return;
        }
        const forceEvent = eventType === "close" && connectionInfo.isSimulatingClose;

        // Update connection status
        if (eventType === "open") {
          connectionInfo.status = "open";
        } else if (eventType === "close") {
          connectionInfo.status = "closed";
        } else if (eventType === "error") {
          connectionInfo.status = "error";
        }

        const payload = {
          id: connectionId,
          url: url,
          type: eventType,
          // Default data, will be updated below if event type is close or error
          data: event.reason || event.message || `WebSocket ${eventType}`,
          direction: "system",
          timestamp: Date.now(),
          status: connectionInfo.status,
          messageId: generateMessageId(),
        };

        // For close event, determine if it's a simulated client-close
        if (eventType === "close") {
          // Prioritize event's own code and reason (bounded to 256 chars for safety)
          const code = typeof event.code === "number" ? event.code : undefined;
          const rawReason = typeof event.reason === "string" ? event.reason : "";
          const reason = rawReason.length > 256 ? rawReason.slice(0, 256) : rawReason;
          payload.closeCode = code;
          payload.closeReason = reason;
          payload.wasClean = Boolean(event.wasClean);

          if (connectionInfo.isSimulatingClose) {
            // If it's a simulated client-close, mark as simulated event
            payload.simulated = true;
            payload.systemEventType = "client-close";
            connectionInfo.isSimulatingClose = false; // Reset flag
            payload.data = `Simulated Client Close: Code: ${code || 'N/A'}, Reason: ${reason || 'No reason'}`;
          } else if (event._isSimulated) { // For server-close, which manually creates event and has _isSimulated
            payload.simulated = true;
            payload.systemEventType = event._eventType;
            payload.data = `Simulated ${event._eventType}: Code: ${code || 'N/A'}, Reason: ${reason || 'No reason'}`;
          } else {
            // Real close event
            payload.data = `Client/Server Close: Code: ${code || 'N/A'}, Reason: ${reason || 'No reason'}`;
          }
        } else if (eventType === "error") {
            // Error event, ensure error code and type are included
            payload.data = `Simulated ${eventType}: Code: ${event._errorCode || 'N/A'}, Message: ${event.message || 'No message'}`; // Use _errorCode and message
            if (event._isSimulated) {
                payload.simulated = true;
                payload.systemEventType = event._eventType;
            }
        }
        
        if (eventType === "close") {
          connectionInfo.closeEventReported = true;
        }
        sendEvent(payload, forceEvent);

        if (eventType === "close") {
          releaseAllPausedFrames(connectionId);
          connections.delete(connectionId);
        }
      });
    });

    // Add proxy flag
    ws._isProxied = true;
    ws._connectionId = connectionId;

    return ws;
  }

  // Copy original WebSocket's properties and methods
  try {
    Object.setPrototypeOf(ProxiedWebSocket, OriginalWebSocket);
    ProxiedWebSocket.prototype = OriginalWebSocket.prototype;

    // Copy static constants
    ProxiedWebSocket.CONNECTING = OriginalWebSocket.CONNECTING;
    ProxiedWebSocket.OPEN = OriginalWebSocket.OPEN;
    ProxiedWebSocket.CLOSING = OriginalWebSocket.CLOSING;
    ProxiedWebSocket.CLOSED = OriginalWebSocket.CLOSED;

  } catch (error) {
  }

  // Replace global WebSocket!
  try {
    Object.defineProperty(window, "WebSocket", {
      value: ProxiedWebSocket,
      writable: true,
      configurable: true,
    });

  } catch (error) {
    // Fallback
    try {
      window.WebSocket = ProxiedWebSocket;
    } catch (fallbackError) {
    }
  }

  // Listen for URL changes (SPA navigation)
  let lastUrl = window.location.href;
  const checkUrlChange = () => {
    const currentUrl = window.location.href;
    if (currentUrl !== lastUrl) {
      // Send URL change notification
      sendEvent({
        type: "url-changed",
        previousUrl: lastUrl,
        newUrl: currentUrl,
        timestamp: Date.now(),
        messageId: generateMessageId(),
      });
      
      lastUrl = currentUrl;
    }
  };

  // Monitor URL changes using multiple methods
  // Method 1: Override pushState and replaceState
  const originalPushState = history.pushState;
  const originalReplaceState = history.replaceState;
  
  history.pushState = function(...args) {
    originalPushState.apply(history, args);
    setTimeout(checkUrlChange, 0);
  };
  
  history.replaceState = function(...args) {
    originalReplaceState.apply(history, args);
    setTimeout(checkUrlChange, 0);
  };
  
  // Method 2: Listen for popstate events
  window.addEventListener('popstate', checkUrlChange);
  
  // Method 3: Periodic check as fallback
  setInterval(checkUrlChange, 1000);

  // Handle control messages from content script
  function handleControlMessage(data) {
    if (!data || data.source !== "websocket-proxy-content") {
      return;
    }

    switch (data.type) {
      case "start-monitoring":
        proxyState.isMonitoring = true;
        // Send state update
        sendEvent({
          type: "proxy-state-change",
          state: proxyState,
          timestamp: Date.now(),
          messageId: generateMessageId(),
        });
        break;

      case "stop-monitoring":
        proxyState.isMonitoring = false;
        break;

      case "block-outgoing":
        proxyState.blockOutgoing = data.enabled;
        break;

      case "block-incoming":
        proxyState.blockIncoming = data.enabled;
        sendEvent({
          type: "proxy-state-change",
          state: proxyState,
          timestamp: Date.now(),
          messageId: generateMessageId(),
        });
        break;

      case "ignore-connection":
        if (data.connectionId) {
          const traffic = connectionTraffic.get(data.connectionId);
          if (traffic) {
            traffic.userIgnored = true;
            sendEvent({
              type: "connection-ignored",
              id: data.connectionId,
              reason: "user-request",
              timestamp: Date.now(),
              messageId: generateMessageId(),
            });
          }
        }
        break;

      case "unignore-connection":
        if (data.connectionId) {
          const traffic = connectionTraffic.get(data.connectionId);
          if (traffic) {
            traffic.userIgnored = false;
            traffic.ignored = false;
            sendEvent({
              type: "connection-unignored",
              id: data.connectionId,
              timestamp: Date.now(),
              messageId: generateMessageId(),
            });
          }
        }
        break;

      case "get-proxy-state":
        sendEvent({
          type: "proxy-state-response",
          state: proxyState,
          connectionCount: connections.size,
          timestamp: Date.now(),
          messageId: generateMessageId(),
        });
        break;

      case "simulate-message":
        handleSimulateMessage(
          data.connectionId,
          data.message,
          data.direction
        );
        break;

      case "simulate-system-event":
        handleSimulateSystemEvent(
          data.connectionId,
          data
        );
        break;

      case "create-manual-websocket":
        // Only allow manual connections in main page, not in iframe
        if (window !== window.top) {
          // Silently ignore manual connection requests from iframe
          return;
        }

        try {
          // Create WebSocket connection directly in page context
          // This will be intercepted by our proxy, just like a connection created by the user's page
          const manualWs = new window.WebSocket(data.url);

          // Get new connection ID
          const newConnectionId = manualWs._connectionId;

          // Send success event back to content script, including connection ID
          sendEvent({
            type: "manual-connection-created",
            connectionId: newConnectionId,
            url: data.url,
            timestamp: Date.now(),
            messageId: generateMessageId(),
          });

          // Optional: Add some basic event listeners for manual connections
          manualWs.addEventListener('open', () => {
          });

          manualWs.addEventListener('error', () => {
          });

          manualWs.addEventListener('close', () => {
          });

        } catch (error) {
          // Send error event
          sendEvent({
            type: "manual-connection-error",
            error: error.message,
            url: data.url,
            timestamp: Date.now(),
            messageId: generateMessageId(),
          });
        }
        break;

      case "set-intercept-rules":
        activeInterceptRules = Array.isArray(data.rules) ? data.rules.slice(0, 100) : [];
        break;

      case "resolve-breakpoint": {
        const entry = pausedFrames.get(data.pauseId);
        if (entry) {
          pausedFrames.delete(data.pauseId);
          if (entry.timer) clearTimeout(entry.timer);
          if (data.action === "drop") {
            entry.drop();
          } else {
            const finalPayload =
              data.action === "modify" && typeof data.newPayload === "string"
                ? data.newPayload
                : entry.originalPayload;
            entry.deliver(finalPayload);
          }
        }
        break;
      }

      case "release-all-breakpoints":
        releaseAllPausedFrames();
        break;

      case "set-chaos-config":
        applyChaosConfigUpdate(data.config);
        break;

      case "reset-proxy-state":
        Object.assign(proxyState, JSON.parse(JSON.stringify(proxyStateInitial)));
        activeInterceptRules = [];
        releaseAllPausedFrames();
        applyChaosConfigUpdate(null);
        break;

      case "keep-alive":
        // Respond to keep-alive to maintain connection
        // No action needed, just receiving the message keeps the connection alive
        break;
    }
  }

  if (privatePort) {
    pendingControlHandler = handleControlMessage;
    while (queuedControlMessages.length > 0) {
      handleControlMessage(queuedControlMessages.shift());
    }
  } else {
    // Fallback when MessageChannel is unavailable: enforce strict same-window & same-origin checks
    window.addEventListener("message", (event) => {
      if (event.source !== window) return;
      if (expectedOrigin && event.origin !== expectedOrigin) return;
      handleControlMessage(event.data);
    });
  }
})();

// WebSocket Chaos & Network Fault Injection profiles and strict parameter clamping.

export const MAX_DELAY_MS = 30_000;
export const MAX_JITTER_MS = 10_000;
export const MIN_RECONNECT_STORM_SEC = 5;
export const MAX_RECONNECT_STORM_SEC = 300;
export const MAX_DELAYED_PER_SOCKET = 200;

export const DEFAULT_CHAOS_CONFIG = {
  enabled: false,
  urlFilter: "",
  outgoing: { delayMs: 0, jitterMs: 0, dropPercent: 0 },
  incoming: { delayMs: 0, jitterMs: 0, dropPercent: 0 },
  zombieMode: false,
  reconnectStormSec: 0,
};

export const CHAOS_PRESETS = [
  {
    id: "slow-3g",
    name: "Slow 3G WS (+400ms ± 150ms)",
    config: {
      enabled: true,
      urlFilter: "",
      outgoing: { delayMs: 400, jitterMs: 150, dropPercent: 0 },
      incoming: { delayMs: 400, jitterMs: 150, dropPercent: 0 },
      zombieMode: false,
      reconnectStormSec: 0,
    },
  },
  {
    id: "packet-loss",
    name: "Packet Loss (15%)",
    config: {
      enabled: true,
      urlFilter: "",
      outgoing: { delayMs: 50, jitterMs: 30, dropPercent: 15 },
      incoming: { delayMs: 50, jitterMs: 30, dropPercent: 15 },
      zombieMode: false,
      reconnectStormSec: 0,
    },
  },
  {
    id: "silent-zombie",
    name: "Silent Zombie (0 frames, no onclose)",
    config: {
      enabled: true,
      urlFilter: "",
      outgoing: { delayMs: 0, jitterMs: 0, dropPercent: 0 },
      incoming: { delayMs: 0, jitterMs: 0, dropPercent: 0 },
      zombieMode: true,
      reconnectStormSec: 0,
    },
  },
  {
    id: "reconnect-storm",
    name: "Reconnect Storm (1006 every 15s)",
    config: {
      enabled: true,
      urlFilter: "",
      outgoing: { delayMs: 0, jitterMs: 0, dropPercent: 0 },
      incoming: { delayMs: 0, jitterMs: 0, dropPercent: 0 },
      zombieMode: false,
      reconnectStormSec: 15,
    },
  },
];

function clampNum(val, min, max) {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.round(n)));
}

/**
 * Validate and clamp a Chaos config object to safe upper/lower bounds.
 */
export function clampChaosConfig(input = {}) {
  const src = input && typeof input === "object" ? input : {};
  const clampDir = (d = {}) => ({
    delayMs: clampNum(d?.delayMs ?? 0, 0, MAX_DELAY_MS),
    jitterMs: clampNum(d?.jitterMs ?? 0, 0, MAX_JITTER_MS),
    dropPercent: clampNum(d?.dropPercent ?? 0, 0, 100),
  });

  const rawStorm = Number(src.reconnectStormSec ?? 0);
  const reconnectStormSec =
    !Number.isFinite(rawStorm) || rawStorm <= 0
      ? 0
      : clampNum(rawStorm, MIN_RECONNECT_STORM_SEC, MAX_RECONNECT_STORM_SEC);

  return {
    enabled: Boolean(src.enabled),
    urlFilter: typeof src.urlFilter === "string" ? src.urlFilter.trim().slice(0, 256) : "",
    outgoing: clampDir(src.outgoing),
    incoming: clampDir(src.incoming),
    zombieMode: Boolean(src.zombieMode),
    reconnectStormSec,
  };
}

/**
 * Compute bounded delay (ms) with jitter for a single frame.
 */
export function computeChaosDelayMs(dirConfig, rng = Math.random) {
  const base = clampNum(dirConfig?.delayMs ?? 0, 0, MAX_DELAY_MS);
  const jitter = clampNum(dirConfig?.jitterMs ?? 0, 0, MAX_JITTER_MS);
  if (base === 0 && jitter === 0) return 0;
  const offset = jitter > 0 ? Math.round((rng() * 2 - 1) * jitter) : 0;
  return Math.max(0, Math.min(MAX_DELAY_MS, base + offset));
}

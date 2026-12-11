import React from "react";
import { Modal } from "@mantine/core";
import { CHAOS_PRESETS, clampChaosConfig, DEFAULT_CHAOS_CONFIG } from "../utils/chaosProfiles.js";

/**
 * Tab-scoped Chaos & Network Fault Injection control modal.
 * Ephemeral only — automatically disabled when DevTools closes.
 */
const ChaosPanel = ({ opened, onClose, config, onChangeConfig }) => {
  const apply = (next) => {
    onChangeConfig(clampChaosConfig(next));
  };

  return (
    <Modal opened={opened} onClose={onClose} title="⚡ WebSocket Chaos & Fault Injection (Tab-Scoped)" size="lg" centered zIndex={1600}>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "12.5px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "8px", background: config.enabled ? "rgba(234, 88, 12, 0.2)" : "rgba(30, 41, 59, 0.6)", border: "1px solid rgba(251, 146, 60, 0.4)" }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: 700, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={config.enabled}
              onChange={(e) => apply({ ...config, enabled: e.target.checked })}
            />
            Enable Chaos on this tab (auto-resets when DevTools closes)
          </label>
          <button
            type="button"
            onClick={() => apply(DEFAULT_CHAOS_CONFIG)}
            style={{ padding: "3px 10px", borderRadius: "6px", cursor: "pointer" }}
          >
            Reset
          </button>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
          {CHAOS_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => apply({ ...preset.config, urlFilter: config.urlFilter })}
              style={{
                padding: "5px 10px",
                borderRadius: "6px",
                border: "1px solid rgba(251, 146, 60, 0.4)",
                background: "rgba(30, 41, 59, 0.8)",
                color: "#fed7aa",
                cursor: "pointer",
                fontSize: "11.5px",
              }}
            >
              {preset.name}
            </button>
          ))}
        </div>

        <div>
          <label style={{ display: "block", marginBottom: "4px", fontWeight: 600 }}>Target URL Filter (optional)</label>
          <input
            type="text"
            value={config.urlFilter}
            onChange={(e) => apply({ ...config, urlFilter: e.target.value })}
            placeholder="Leave blank for all sockets on this tab, or e.g. /ws/live"
            style={{ width: "100%", padding: "6px 8px", borderRadius: "6px" }}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          {["outgoing", "incoming"].map((dir) => (
            <div key={dir} style={{ padding: "10px", borderRadius: "8px", background: "rgba(15, 23, 42, 0.65)", border: "1px solid rgba(148, 163, 184, 0.2)" }}>
              <div style={{ fontWeight: 700, marginBottom: "8px", textTransform: "capitalize" }}>
                {dir === "outgoing" ? "↑ Outgoing (Client → Server)" : "↓ Incoming (Server → Client)"}
              </div>
              <div style={{ display: "grid", gap: "6px" }}>
                <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span>Delay (ms, 0–30000)</span>
                  <input
                    type="number"
                    min={0}
                    max={30000}
                    value={config[dir].delayMs}
                    onChange={(e) => apply({ ...config, [dir]: { ...config[dir], delayMs: Number(e.target.value) } })}
                    style={{ width: "86px", padding: "3px 6px", borderRadius: "4px" }}
                  />
                </label>
                <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span>Jitter (±ms, 0–10000)</span>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={config[dir].jitterMs}
                    onChange={(e) => apply({ ...config, [dir]: { ...config[dir], jitterMs: Number(e.target.value) } })}
                    style={{ width: "86px", padding: "3px 6px", borderRadius: "4px" }}
                  />
                </label>
                <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span>Drop Rate (%, 0–100)</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={config[dir].dropPercent}
                    onChange={(e) => apply({ ...config, [dir]: { ...config[dir], dropPercent: Number(e.target.value) } })}
                    style={{ width: "86px", padding: "3px 6px", borderRadius: "4px" }}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "center", padding: "8px 10px", borderRadius: "8px", background: "rgba(15, 23, 42, 0.65)", border: "1px solid rgba(148, 163, 184, 0.2)" }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={config.zombieMode}
              onChange={(e) => apply({ ...config, zombieMode: e.target.checked })}
            />
            <strong>Silent Zombie Mode</strong> (swallow all frames, no close event)
          </label>
          <label style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
            <span>Reconnect Storm (sec, 0=off, 5–300):</span>
            <input
              type="number"
              min={0}
              max={300}
              value={config.reconnectStormSec}
              onChange={(e) => apply({ ...config, reconnectStormSec: Number(e.target.value) })}
              style={{ width: "74px", padding: "3px 6px", borderRadius: "4px" }}
            />
          </label>
        </div>
      </div>
    </Modal>
  );
};

export default ChaosPanel;

import React from "react";
import { describeCloseCode } from "../utils/wsCloseCodes.js";

/**
 * Compact per-connection health bar displaying heartbeat cadence, zombie-connection alerts,
 * fold toggle, and decoded RFC 6455 close-code diagnostics.
 */
const ConnectionHealthBar = ({
  heartbeatStats,
  foldHeartbeats,
  onToggleFoldHeartbeats,
  latestCloseEvent,
  reconnectCount = 0,
}) => {
  const hasHeartbeats = heartbeatStats && heartbeatStats.count > 0;
  const closeInfo =
    latestCloseEvent && Number.isInteger(Number(latestCloseEvent.closeCode))
      ? describeCloseCode(latestCloseEvent.closeCode)
      : null;

  if (!hasHeartbeats && !closeInfo && reconnectCount <= 1) {
    return null;
  }

  const intervalSec = heartbeatStats?.expectedIntervalMs
    ? Math.max(1, Math.round(heartbeatStats.expectedIntervalMs / 1000))
    : null;
  const silentSec =
    heartbeatStats?.silentMs != null ? Math.round(heartbeatStats.silentMs / 1000) : null;

  return (
    <div
      className="connection-health-bar"
      style={{
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "8px",
        padding: "5px 12px",
        background: "rgba(15, 23, 42, 0.72)",
        borderBottom: "1px solid rgba(148, 163, 184, 0.16)",
        fontSize: "11.5px",
        color: "#cbd5e1",
      }}
    >
      {hasHeartbeats && (
        <button
          type="button"
          onClick={onToggleFoldHeartbeats}
          title="Click to toggle folding heartbeat frames in the message table"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "2px 8px",
            borderRadius: "999px",
            cursor: "pointer",
            fontSize: "11px",
            fontWeight: 600,
            background: heartbeatStats.isOverdue
              ? "rgba(245, 158, 11, 0.2)"
              : "rgba(34, 197, 94, 0.14)",
            border: heartbeatStats.isOverdue
              ? "1px solid rgba(245, 158, 11, 0.5)"
              : "1px solid rgba(34, 197, 94, 0.35)",
            color: heartbeatStats.isOverdue ? "#fcd34d" : "#86efac",
          }}
        >
          <span>{heartbeatStats.isOverdue ? "⚠" : "♥"}</span>
          <span>
            {heartbeatStats.count} heartbeats
            {intervalSec ? ` · ~${intervalSec}s` : ""}
            {heartbeatStats.isOverdue && silentSec !== null
              ? ` · overdue (${silentSec}s silent)`
              : ""}
          </span>
          <span style={{ opacity: 0.85 }}>
            ({foldHeartbeats ? "folded" : "shown"})
          </span>
        </button>
      )}

      {reconnectCount > 1 && (
        <span
          style={{
            padding: "2px 8px",
            borderRadius: "999px",
            background: "rgba(56, 189, 248, 0.14)",
            border: "1px solid rgba(56, 189, 248, 0.35)",
            color: "#7dd3fc",
            fontSize: "11px",
            fontWeight: 600,
          }}
        >
          ↻ {reconnectCount} sessions to this URL
        </span>
      )}

      {closeInfo && (
        <span
          title={closeInfo.hint}
          style={{
            padding: "2px 8px",
            borderRadius: "999px",
            fontSize: "11px",
            fontWeight: 600,
            background:
              closeInfo.severity === "error"
                ? "rgba(239, 68, 68, 0.16)"
                : closeInfo.severity === "warn"
                ? "rgba(245, 158, 11, 0.16)"
                : "rgba(148, 163, 184, 0.14)",
            border:
              closeInfo.severity === "error"
                ? "1px solid rgba(239, 68, 68, 0.4)"
                : closeInfo.severity === "warn"
                ? "1px solid rgba(245, 158, 11, 0.4)"
                : "1px solid rgba(148, 163, 184, 0.3)",
            color:
              closeInfo.severity === "error"
                ? "#fca5a5"
                : closeInfo.severity === "warn"
                ? "#fcd34d"
                : "#cbd5e1",
          }}
        >
          Close {closeInfo.code}: {closeInfo.title}
          {latestCloseEvent.closeReason ? ` — ${latestCloseEvent.closeReason}` : ""}
          {" · "}
          <span style={{ fontWeight: 400 }}>{closeInfo.hint}</span>
        </span>
      )}
    </div>
  );
};

export default ConnectionHealthBar;

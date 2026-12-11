import React from "react";

/**
 * Compact inline RTT / correlation badge shown on paired, pending, or timed-out messages.
 * Renders strictly via React text nodes (no raw HTML).
 */
const CorrelationBadge = ({ info, onJumpToMessage }) => {
  if (!info) return null;

  let label = "";
  let toneStyle = {};
  let title = "";

  if (info.status === "matched") {
    const rtt = Math.round(info.rttMs || 0);
    label = `⇄ ${rtt}ms`;
    if (rtt < 100) {
      toneStyle = {
        background: "rgba(34, 197, 94, 0.16)",
        color: "#4ade80",
        border: "1px solid rgba(34, 197, 94, 0.38)",
      };
    } else if (rtt <= 500) {
      toneStyle = {
        background: "rgba(245, 158, 11, 0.16)",
        color: "#fbbf24",
        border: "1px solid rgba(245, 158, 11, 0.38)",
      };
    } else {
      toneStyle = {
        background: "rgba(239, 68, 68, 0.16)",
        color: "#f87171",
        border: "1px solid rgba(239, 68, 68, 0.38)",
      };
    }
    title =
      info.role === "request"
        ? `Matched response (${rtt}ms) · key: ${info.key} · Click to jump`
        : `Response to request (${rtt}ms) · key: ${info.key} · Click to jump`;
  } else if (info.status === "timeout") {
    const secs = Math.floor((info.elapsedMs || 10000) / 1000);
    label = `⚠ >${secs}s`;
    toneStyle = {
      background: "rgba(239, 68, 68, 0.16)",
      color: "#fca5a5",
      border: "1px solid rgba(239, 68, 68, 0.38)",
    };
    title = `No matching response received yet (${secs}s) · key: ${info.key}`;
  } else {
    label = "⏳ …";
    toneStyle = {
      background: "rgba(148, 163, 184, 0.14)",
      color: "#cbd5e1",
      border: "1px solid rgba(148, 163, 184, 0.3)",
    };
    title = `Waiting for matching response · key: ${info.key}`;
  }

  const clickable = info.status === "matched" && info.pairedMessageId && typeof onJumpToMessage === "function";

  return (
    <button
      type="button"
      className="correlation-badge"
      title={title}
      disabled={!clickable}
      onClick={(e) => {
        e.stopPropagation();
        if (clickable) {
          onJumpToMessage(info.pairedMessageId);
        }
      }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "1px 6px",
        marginLeft: "6px",
        borderRadius: "999px",
        fontSize: "10px",
        fontWeight: 600,
        lineHeight: 1.4,
        cursor: clickable ? "pointer" : "default",
        whiteSpace: "nowrap",
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        ...toneStyle,
      }}
    >
      {label}
    </button>
  );
};

export default CorrelationBadge;

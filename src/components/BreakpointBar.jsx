import React, { useState, useEffect } from "react";

/**
 * Banner shown when one or more WebSocket frames are paused on a live breakpoint.
 * Lets developers edit the payload inline and Resume, Drop, or Resume All.
 */
const BreakpointBar = ({ pausedQueue, onResolve, onReleaseAll }) => {
  const current = pausedQueue && pausedQueue.length > 0 ? pausedQueue[0] : null;
  const [draft, setDraft] = useState("");

  useEffect(() => {
    setDraft(current ? String(current.data ?? "") : "");
  }, [current?.pauseId]);

  if (!current) return null;

  return (
    <div
      style={{
        background: "linear-gradient(135deg, rgba(120, 53, 15, 0.92), rgba(30, 41, 59, 0.96))",
        borderBottom: "2px solid rgba(251, 191, 36, 0.65)",
        padding: "10px 14px",
        color: "#fef3c7",
        fontSize: "12px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", marginBottom: "8px", flexWrap: "wrap" }}>
        <div>
          <strong>⏸ Paused {current.direction} frame</strong>
          {" on "}
          <code>{current.url}</code>
          {pausedQueue.length > 1 && ` (+${pausedQueue.length - 1} queued)`}
          {" · auto-resumes in 60s or on DevTools close"}
        </div>
        <div style={{ display: "flex", gap: "6px" }}>
          <button
            type="button"
            onClick={() => onResolve(current.pauseId, "modify", draft)}
            style={{
              padding: "4px 10px",
              borderRadius: "6px",
              border: "1px solid rgba(34, 197, 94, 0.55)",
              background: "rgba(34, 197, 94, 0.22)",
              color: "#bbf7d0",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            ▶ Resume
          </button>
          <button
            type="button"
            onClick={() => onResolve(current.pauseId, "drop")}
            style={{
              padding: "4px 10px",
              borderRadius: "6px",
              border: "1px solid rgba(239, 68, 68, 0.55)",
              background: "rgba(239, 68, 68, 0.22)",
              color: "#fecaca",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            ✕ Drop
          </button>
          <button
            type="button"
            onClick={onReleaseAll}
            style={{
              padding: "4px 10px",
              borderRadius: "6px",
              border: "1px solid rgba(148, 163, 184, 0.45)",
              background: "rgba(30, 41, 59, 0.7)",
              color: "#e2e8f0",
              cursor: "pointer",
            }}
          >
            Resume All
          </button>
        </div>
      </div>
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        rows={3}
        style={{
          width: "100%",
          background: "rgba(15, 23, 42, 0.9)",
          color: "#f8fafc",
          border: "1px solid rgba(251, 191, 36, 0.4)",
          borderRadius: "6px",
          padding: "6px 8px",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: "12px",
          resize: "vertical",
        }}
      />
    </div>
  );
};

export default BreakpointBar;

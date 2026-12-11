import React, { useState } from "react";

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Compact live throughput strip with zero-dependency inline SVG sparkline & top event types drawer.
 */
const MetricsBar = ({ metrics }) => {
  const [showTopEvents, setShowTopEvents] = useState(false);

  if (!metrics) return null;

  const series = metrics.sparkline || [];
  const maxVal = Math.max(1, ...series);
  const width = 90;
  const height = 18;
  const points = series
    .map((v, i) => {
      const x = series.length > 1 ? (i / (series.length - 1)) * width : width;
      const y = height - (v / maxVal) * (height - 2) - 1;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div style={{ position: "relative" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          flexWrap: "wrap",
          padding: "4px 12px",
          background: "rgba(15, 23, 42, 0.85)",
          borderBottom: "1px solid rgba(148, 163, 184, 0.16)",
          fontSize: "11px",
          color: "#cbd5e1",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <span style={{ color: "#93c5fd" }}>↑ {metrics.outMsgsPerSec} msg/s</span>
          <span style={{ color: "#86efac" }}>↓ {metrics.inMsgsPerSec} msg/s</span>
          <span>{metrics.kbPerSec} KB/s</span>
          <span style={{ color: "#94a3b8" }}>Total: {formatBytes(metrics.totalBytes)}</span>
          <span style={{ color: "#94a3b8" }}>Sockets: {metrics.activeSocketCount}</span>
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-label="60s throughput sparkline">
            <polyline
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.5"
              points={points}
            />
          </svg>
        </div>

        {metrics.topEventTypes.length > 0 && (
          <button
            type="button"
            onClick={() => setShowTopEvents((v) => !v)}
            style={{
              padding: "2px 8px",
              borderRadius: "5px",
              border: "1px solid rgba(148, 163, 184, 0.3)",
              background: "rgba(30, 41, 59, 0.7)",
              color: "#e2e8f0",
              fontSize: "10.5px",
              cursor: "pointer",
            }}
          >
            Top Events ({metrics.topEventTypes.length}) {showTopEvents ? "▴" : "▾"}
          </button>
        )}
      </div>

      {showTopEvents && metrics.topEventTypes.length > 0 && (
        <div
          style={{
            padding: "8px 12px",
            background: "rgba(15, 23, 42, 0.96)",
            borderBottom: "1px solid rgba(148, 163, 184, 0.2)",
            display: "flex",
            flexWrap: "wrap",
            gap: "6px",
            fontSize: "11px",
          }}
        >
          {metrics.topEventTypes.map((ev) => (
            <span
              key={ev.name}
              style={{
                padding: "2px 8px",
                borderRadius: "999px",
                background: "rgba(30, 41, 59, 0.9)",
                border: "1px solid rgba(148, 163, 184, 0.25)",
                color: "#e2e8f0",
              }}
            >
              <strong>{ev.name}</strong>: {ev.count} ({formatBytes(ev.bytes)})
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default MetricsBar;

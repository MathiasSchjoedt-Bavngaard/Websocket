import React from "react";

/**
 * Non-intrusive leak warning banner flagging duplicate active WebSockets
 * (e.g. React useEffect cleanup bugs) and redundant outbound subscriptions.
 * Displays ONLY query-stripped safe URLs.
 */
const LeakWarningBanner = ({
  duplicateConnections = [],
  duplicateSubscriptions = [],
  onSelectConnection,
}) => {
  if (duplicateConnections.length === 0 && duplicateSubscriptions.length === 0) {
    return null;
  }

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "10px",
        padding: "5px 12px",
        background: "rgba(120, 53, 15, 0.35)",
        borderBottom: "1px solid rgba(251, 191, 36, 0.4)",
        fontSize: "11.5px",
        color: "#fde68a",
      }}
    >
      {duplicateConnections.map((dup) => (
        <span key={dup.url} style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
          <strong>⚠ {dup.count} duplicate sockets</strong>
          <span>to</span>
          <code>{dup.url}</code>
          {typeof onSelectConnection === "function" && dup.connectionIds[0] && (
            <button
              type="button"
              onClick={() => onSelectConnection(dup.connectionIds[0])}
              style={{
                padding: "1px 6px",
                borderRadius: "4px",
                border: "1px solid rgba(251, 191, 36, 0.5)",
                background: "rgba(245, 158, 11, 0.2)",
                color: "#fef3c7",
                fontSize: "10.5px",
                cursor: "pointer",
              }}
            >
              Inspect
            </button>
          )}
        </span>
      ))}

      {duplicateSubscriptions.length > 0 && (
        <span>
          <strong>⚠ {duplicateSubscriptions.length} duplicate outbound subscription(s)</strong>{" "}
          detected within 5s
        </span>
      )}
    </div>
  );
};

export default LeakWarningBanner;

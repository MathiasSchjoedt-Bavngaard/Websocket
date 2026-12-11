import React, { useState, useMemo } from "react";
import { diffRawMessages, toRfc6902Patch } from "../utils/jsonDiff.js";

const MAX_INLINE_VALUE_CHARS = 180;

function formatValuePreview(val) {
  if (val === undefined) return "undefined";
  let text;
  try {
    text = typeof val === "string" ? JSON.stringify(val) : JSON.stringify(val);
  } catch {
    text = String(val);
  }
  if (text && text.length > MAX_INLINE_VALUE_CHARS) {
    return `${text.slice(0, MAX_INLINE_VALUE_CHARS)}… (${text.length} chars)`;
  }
  return text;
}

const DiffNodeRow = ({ node, depth, showUnchanged }) => {
  const [collapsed, setCollapsed] = useState(false);

  if (!node) return null;
  if (!showUnchanged && node.type === "unchanged") return null;

  const indent = depth * 14;
  const hasChildren = Array.isArray(node.children) && node.children.length > 0;
  const label = node.key !== undefined ? node.key : "(root)";

  if (hasChildren) {
    const visibleChildren = showUnchanged
      ? node.children
      : node.children.filter((c) => c.type !== "unchanged");

    if (!showUnchanged && visibleChildren.length === 0) return null;

    return (
      <div>
        <div
          onClick={() => setCollapsed((v) => !v)}
          style={{
            paddingLeft: `${indent}px`,
            paddingTop: "2px",
            paddingBottom: "2px",
            cursor: "pointer",
            color: "#cbd5e1",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: "12px",
          }}
        >
          <span style={{ marginRight: "6px", color: "#94a3b8" }}>{collapsed ? "▸" : "▾"}</span>
          <span style={{ color: "#93c5fd", fontWeight: 600 }}>{label}</span>
          <span style={{ color: "#64748b", marginLeft: "6px" }}>
            {node.kind === "array" ? `[${visibleChildren.length}]` : `{${visibleChildren.length}}`}
          </span>
        </div>
        {!collapsed &&
          visibleChildren.map((child, idx) => (
            <DiffNodeRow
              key={`${child.path.join(".")}-${idx}`}
              node={child}
              depth={depth + 1}
              showUnchanged={showUnchanged}
            />
          ))}
      </div>
    );
  }

  const rowStyles = {
    added: { bg: "rgba(34, 197, 94, 0.14)", color: "#86efac", prefix: "+" },
    removed: { bg: "rgba(239, 68, 68, 0.14)", color: "#fca5a5", prefix: "-" },
    changed: { bg: "rgba(245, 158, 11, 0.14)", color: "#fcd34d", prefix: "~" },
    unchanged: { bg: "transparent", color: "#94a3b8", prefix: " " },
  }[node.type] || { bg: "transparent", color: "#cbd5e1", prefix: " " };

  return (
    <div
      style={{
        paddingLeft: `${indent + 6}px`,
        paddingRight: "8px",
        paddingTop: "3px",
        paddingBottom: "3px",
        marginBottom: "2px",
        borderRadius: "4px",
        background: rowStyles.bg,
        color: rowStyles.color,
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        fontSize: "12px",
        wordBreak: "break-word",
      }}
    >
      <span style={{ fontWeight: 700, marginRight: "6px" }}>{rowStyles.prefix}</span>
      <span style={{ color: "#e2e8f0" }}>{label}: </span>
      {node.type === "added" && <span>{formatValuePreview(node.after)}</span>}
      {node.type === "removed" && (
        <span style={{ textDecoration: "line-through" }}>{formatValuePreview(node.before)}</span>
      )}
      {node.type === "changed" && (
        <span>
          <span style={{ color: "#fca5a5", textDecoration: "line-through" }}>
            {formatValuePreview(node.before)}
          </span>
          <span style={{ color: "#94a3b8" }}> → </span>
          <span style={{ color: "#86efac" }}>{formatValuePreview(node.after)}</span>
        </span>
      )}
      {node.type === "unchanged" && <span>{formatValuePreview(node.after)}</span>}
    </div>
  );
};

const JsonDiffViewer = ({ baseMessage, targetMessage }) => {
  const [showUnchanged, setShowUnchanged] = useState(false);
  const [copiedPatch, setCopiedPatch] = useState(false);

  const diffResult = useMemo(() => {
    if (!baseMessage || !targetMessage) return null;
    return diffRawMessages(baseMessage.data, targetMessage.data);
  }, [baseMessage, targetMessage]);

  if (!baseMessage || !targetMessage) {
    return (
      <div style={{ padding: "14px", color: "#94a3b8", fontSize: "12px" }}>
        No comparable base message available yet. Send or select a second JSON frame, or pin a message as Base (A).
      </div>
    );
  }

  if (!diffResult?.ok) {
    return (
      <div style={{ padding: "14px", color: "#fca5a5", fontSize: "12px" }}>
        {diffResult?.error || "Unable to compute JSON diff."}
      </div>
    );
  }

  const deltaMs = (targetMessage.timestamp || 0) - (baseMessage.timestamp || 0);
  const deltaStr = `${deltaMs >= 0 ? "+" : ""}${(deltaMs / 1000).toFixed(2)}s`;

  const handleCopyPatch = () => {
    try {
      const patch = toRfc6902Patch(diffResult);
      navigator.clipboard?.writeText(JSON.stringify(patch, null, 2));
      setCopiedPatch(true);
      setTimeout(() => setCopiedPatch(false), 1500);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div style={{ padding: "10px 12px", overflow: "auto", height: "100%" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "8px",
          paddingBottom: "8px",
          marginBottom: "8px",
          borderBottom: "1px solid rgba(148, 163, 184, 0.2)",
          fontSize: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <span style={{ color: "#86efac", fontWeight: 700 }}>+{diffResult.stats.added} added</span>
          <span style={{ color: "#fcd34d", fontWeight: 700 }}>~{diffResult.stats.changed} changed</span>
          <span style={{ color: "#fca5a5", fontWeight: 700 }}>-{diffResult.stats.removed} removed</span>
          <span style={{ color: "#94a3b8" }}>Δ {deltaStr}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: "4px", color: "#cbd5e1", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={showUnchanged}
              onChange={(e) => setShowUnchanged(e.target.checked)}
            />
            Full object
          </label>
          <button
            type="button"
            onClick={handleCopyPatch}
            style={{
              padding: "3px 8px",
              borderRadius: "6px",
              border: "1px solid rgba(148, 163, 184, 0.35)",
              background: "rgba(30, 41, 59, 0.8)",
              color: "#e2e8f0",
              fontSize: "11px",
              cursor: "pointer",
            }}
          >
            {copiedPatch ? "✓ Patch Copied" : "Copy RFC 6902 Patch"}
          </button>
        </div>
      </div>

      {diffResult.truncated && (
        <div
          style={{
            padding: "6px 10px",
            marginBottom: "8px",
            borderRadius: "6px",
            background: "rgba(245, 158, 11, 0.16)",
            border: "1px solid rgba(245, 158, 11, 0.4)",
            color: "#fcd34d",
            fontSize: "11.5px",
          }}
        >
          Payload too large or deeply nested for full diff (safely truncated).
        </div>
      )}

      {!diffResult.hasChanges ? (
        <div style={{ color: "#86efac", fontSize: "12px", padding: "8px 0" }}>
          ✓ Identical JSON state — zero differences detected.
        </div>
      ) : (
        <DiffNodeRow node={diffResult.root} depth={0} showUnchanged={showUnchanged} />
      )}
    </div>
  );
};

export default JsonDiffViewer;

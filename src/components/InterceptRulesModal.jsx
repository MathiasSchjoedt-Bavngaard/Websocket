import React, { useState } from "react";
import { Modal } from "@mantine/core";
import { isSafeDotPath } from "../utils/interceptRules.js";

/**
 * Modal for configuring tab-scoped Live Breakpoints & Automated Rewrite Rules.
 * Rules reset automatically when DevTools disconnects.
 */
const InterceptRulesModal = ({ opened, onClose, rules, onUpdateRules }) => {
  const [mode, setMode] = useState("breakpoint");
  const [direction, setDirection] = useState("both");
  const [urlContains, setUrlContains] = useState("");
  const [matchKind, setMatchKind] = useState("contains");
  const [matchPath, setMatchPath] = useState("type");
  const [matchValue, setMatchValue] = useState("");
  const [rewriteKind, setRewriteKind] = useState("setJsonPath");
  const [rewritePath, setRewritePath] = useState("status");
  const [rewriteSearch, setRewriteSearch] = useState("");
  const [rewriteValue, setRewriteValue] = useState("");
  const [error, setError] = useState("");

  const handleAdd = (e) => {
    e.preventDefault();
    setError("");
    if (matchKind === "jsonPathEquals" && !isSafeDotPath(matchPath)) {
      setError("Invalid or forbidden match path (prototype keys blocked).");
      return;
    }
    if (mode === "rewrite" && rewriteKind === "setJsonPath" && !isSafeDotPath(rewritePath)) {
      setError("Invalid or forbidden rewrite path (prototype keys blocked).");
      return;
    }

    const newRule = {
      id: `rule_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      enabled: true,
      mode,
      direction,
      urlContains: urlContains.trim(),
      match: {
        kind: matchKind,
        path: matchPath.trim(),
        value: matchValue,
      },
      rewrite:
        mode === "rewrite"
          ? {
              kind: rewriteKind,
              path: rewritePath.trim(),
              search: rewriteSearch,
              value: rewriteValue,
            }
          : null,
    };

    onUpdateRules([...rules, newRule]);
    setMatchValue("");
    setRewriteValue("");
  };

  const toggleRule = (id) => {
    onUpdateRules(rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  const deleteRule = (id) => {
    onUpdateRules(rules.filter((r) => r.id !== id));
  };

  return (
    <Modal opened={opened} onClose={onClose} title="Live Breakpoints & Rewrite Rules (Tab-Scoped)" size="lg" centered zIndex={1600}>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "12.5px" }}>
        <form onSubmit={handleAdd} style={{ display: "grid", gap: "8px", padding: "10px", borderRadius: "8px", background: "rgba(30,41,59,0.5)", border: "1px solid rgba(148,163,184,0.2)" }}>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <select value={mode} onChange={(e) => setMode(e.target.value)} style={{ padding: "5px 8px", borderRadius: "6px" }}>
              <option value="breakpoint">⏸ Breakpoint (Pause &amp; Edit)</option>
              <option value="rewrite">✎ Auto-Rewrite Rule</option>
            </select>
            <select value={direction} onChange={(e) => setDirection(e.target.value)} style={{ padding: "5px 8px", borderRadius: "6px" }}>
              <option value="both">Both directions</option>
              <option value="outgoing">Outgoing (Client → Server)</option>
              <option value="incoming">Incoming (Server → Client)</option>
            </select>
            <input
              type="text"
              value={urlContains}
              onChange={(e) => setUrlContains(e.target.value)}
              placeholder="URL filter (optional, e.g. /ws/chat)"
              style={{ flex: 1, minWidth: "160px", padding: "5px 8px", borderRadius: "6px" }}
            />
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <select value={matchKind} onChange={(e) => setMatchKind(e.target.value)} style={{ padding: "5px 8px", borderRadius: "6px" }}>
              <option value="contains">Payload contains</option>
              <option value="jsonPathEquals">JSON path equals</option>
            </select>
            {matchKind === "jsonPathEquals" && (
              <input
                type="text"
                value={matchPath}
                onChange={(e) => setMatchPath(e.target.value)}
                placeholder="dot.path (e.g. type)"
                style={{ width: "140px", padding: "5px 8px", borderRadius: "6px" }}
              />
            )}
            <input
              type="text"
              value={matchValue}
              onChange={(e) => setMatchValue(e.target.value)}
              placeholder={matchKind === "contains" ? "Substring to match (blank = all)" : "Expected value"}
              style={{ flex: 1, minWidth: "160px", padding: "5px 8px", borderRadius: "6px" }}
            />
          </div>

          {mode === "rewrite" && (
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <select value={rewriteKind} onChange={(e) => setRewriteKind(e.target.value)} style={{ padding: "5px 8px", borderRadius: "6px" }}>
                <option value="setJsonPath">Set JSON Path</option>
                <option value="replaceSubstring">Replace Substring</option>
              </select>
              {rewriteKind === "setJsonPath" ? (
                <input
                  type="text"
                  value={rewritePath}
                  onChange={(e) => setRewritePath(e.target.value)}
                  placeholder="target.path"
                  style={{ width: "140px", padding: "5px 8px", borderRadius: "6px" }}
                />
              ) : (
                <input
                  type="text"
                  value={rewriteSearch}
                  onChange={(e) => setRewriteSearch(e.target.value)}
                  placeholder="Find text"
                  style={{ width: "140px", padding: "5px 8px", borderRadius: "6px" }}
                />
              )}
              <input
                type="text"
                value={rewriteValue}
                onChange={(e) => setRewriteValue(e.target.value)}
                placeholder="New value (JSON or string)"
                style={{ flex: 1, minWidth: "160px", padding: "5px 8px", borderRadius: "6px" }}
              />
            </div>
          )}

          {error && <div style={{ color: "#f87171", fontSize: "11.5px" }}>{error}</div>}

          <button
            type="submit"
            style={{
              alignSelf: "flex-start",
              padding: "6px 14px",
              borderRadius: "6px",
              border: "none",
              background: "#c8102e",
              color: "#fff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            + Add Rule
          </button>
        </form>

        <div style={{ display: "flex", flexDirection: "column", gap: "6px", maxHeight: "240px", overflowY: "auto" }}>
          {rules.length === 0 ? (
            <div style={{ color: "#94a3b8", padding: "8px 0" }}>
              No active rules. Traffic uses the zero-overhead synchronous fast path.
            </div>
          ) : (
            rules.map((rule) => (
              <div
                key={rule.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "8px",
                  padding: "8px 10px",
                  borderRadius: "6px",
                  background: "rgba(15, 23, 42, 0.75)",
                  border: "1px solid rgba(148, 163, 184, 0.2)",
                  color: "#e2e8f0",
                }}
              >
                <div>
                  <strong>{rule.mode === "breakpoint" ? "⏸ Breakpoint" : "✎ Rewrite"}</strong>
                  {" · "}
                  <span>{rule.direction}</span>
                  {rule.urlContains ? ` · url~"${rule.urlContains}"` : ""}
                  {" · "}
                  <code>
                    {rule.match.kind === "jsonPathEquals"
                      ? `${rule.match.path} === ${rule.match.value}`
                      : `contains "${rule.match.value || "*"}"`}
                  </code>
                  {rule.mode === "rewrite" && rule.rewrite && (
                    <span>
                      {" → "}
                      <code>
                        {rule.rewrite.kind === "setJsonPath"
                          ? `${rule.rewrite.path} = ${rule.rewrite.value}`
                          : `"${rule.rewrite.search}" → "${rule.rewrite.value}"`}
                      </code>
                    </span>
                  )}
                </div>
                <div style={{ display: "flex", gap: "6px" }}>
                  <button type="button" onClick={() => toggleRule(rule.id)} style={{ padding: "2px 8px", borderRadius: "4px", cursor: "pointer" }}>
                    {rule.enabled ? "On" : "Off"}
                  </button>
                  <button type="button" onClick={() => deleteRule(rule.id)} style={{ padding: "2px 8px", borderRadius: "4px", cursor: "pointer", color: "#f87171" }}>
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
};

export default InterceptRulesModal;

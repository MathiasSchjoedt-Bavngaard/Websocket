import React, { useState, useMemo } from "react";
import { Modal } from "@mantine/core";
import {
  emitJsonSchema,
  emitTypeScript,
  inferSchemasByEvent,
} from "../utils/schemaInference.js";
import { detectSchemaDrift } from "../utils/schemaDrift.js";
import { parseMessageToObject } from "../utils/jsonObjectUtils.js";

/**
 * Schema Inference (TypeScript Interface & JSON Schema Draft 2020-12) and Live Drift Alerts modal.
 * Emits structural types only (zero raw payload values).
 */
const SchemaPanel = ({ opened, onClose, messages = [] }) => {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [outputMode, setOutputMode] = useState("ts"); // 'ts' | 'jsonschema'
  const [lockedBaselines, setLockedBaselines] = useState(() => new Map());
  const [copied, setCopied] = useState(false);

  const buckets = useMemo(() => inferSchemasByEvent(messages), [messages]);
  const eventList = useMemo(() => Array.from(buckets.values()), [buckets]);

  const activeBucket =
    (selectedEvent && buckets.get(selectedEvent)) || eventList[0] || null;

  const isLocked = activeBucket ? lockedBaselines.has(activeBucket.name) : false;
  const displayAst = activeBucket
    ? lockedBaselines.get(activeBucket.name) || activeBucket.ast
    : null;

  const generatedText = useMemo(() => {
    if (!activeBucket || !displayAst) return "";
    if (outputMode === "jsonschema") {
      return JSON.stringify(emitJsonSchema(displayAst, activeBucket.name), null, 2);
    }
    return emitTypeScript(displayAst, activeBucket.name);
  }, [activeBucket, displayAst, outputMode]);

  // Evaluate live drift against any locked baseline on the latest message of that event type
  const driftWarnings = useMemo(() => {
    if (lockedBaselines.size === 0) return [];
    const warnings = [];
    for (const [eventName, baselineAst] of lockedBaselines.entries()) {
      for (let i = messages.length - 1; i >= 0; i -= 1) {
        const msg = messages[i];
        if (!msg || msg.type !== "message" || typeof msg.data !== "string") continue;
        const parsed = parseMessageToObject(msg.data);
        if (!parsed.isValidJson) continue;
        const obj = parsed.nestedParsedData ?? parsed.parsedData;
        const matchName =
          obj && typeof obj === "object" && !Array.isArray(obj)
            ? obj.type || obj.event || obj.action || obj.cmd || obj.op || obj.target || obj.method || "Message"
            : "Message";
        if (String(matchName).slice(0, 64) === eventName) {
          const drift = detectSchemaDrift(baselineAst, obj);
          if (drift.hasDrift) {
            warnings.push({ eventName, ...drift });
          }
          break;
        }
      }
    }
    return warnings;
  }, [lockedBaselines, messages]);

  const toggleLockBaseline = () => {
    if (!activeBucket) return;
    setLockedBaselines((prev) => {
      const next = new Map(prev);
      if (next.has(activeBucket.name)) {
        next.delete(activeBucket.name);
      } else {
        next.set(activeBucket.name, activeBucket.ast);
      }
      return next;
    });
  };

  const handleCopy = () => {
    try {
      navigator.clipboard?.writeText(generatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <Modal opened={opened} onClose={onClose} title="{ } TypeScript / JSON Schema Inference & Drift Alerts" size="xl" centered zIndex={1600}>
      <div style={{ display: "grid", gap: "12px", fontSize: "12.5px" }}>
        {driftWarnings.length > 0 && (
          <div style={{ padding: "8px 12px", borderRadius: "8px", background: "rgba(239, 68, 68, 0.16)", border: "1px solid rgba(239, 68, 68, 0.4)", color: "#fecaca" }}>
            <strong>⚡ Schema Drift Detected:</strong>
            {driftWarnings.map((w) => (
              <div key={w.eventName} style={{ marginTop: "4px", fontSize: "12px" }}>
                <strong>{w.eventName}</strong>:{" "}
                {[...w.breaking, ...w.additive].map((d) => d.message).join(" · ")}
              </div>
            ))}
          </div>
        )}

        {eventList.length === 0 ? (
          <div style={{ color: "#94a3b8", padding: "12px 0" }}>
            No JSON messages captured on the selected connection yet.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: "12px", minHeight: "300px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px", maxHeight: "360px", overflowY: "auto", borderRight: "1px solid rgba(148,163,184,0.2)", paddingRight: "8px" }}>
              {eventList.map((b) => {
                const selected = activeBucket?.name === b.name;
                const locked = lockedBaselines.has(b.name);
                return (
                  <button
                    key={b.name}
                    type="button"
                    onClick={() => setSelectedEvent(b.name)}
                    style={{
                      textAlign: "left",
                      padding: "6px 8px",
                      borderRadius: "6px",
                      border: selected ? "1px solid rgba(56,189,248,0.5)" : "1px solid transparent",
                      background: selected ? "rgba(56,189,248,0.18)" : "rgba(15,23,42,0.5)",
                      color: "#e2e8f0",
                      cursor: "pointer",
                      fontSize: "12px",
                    }}
                  >
                    <div style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {locked ? "🔒 " : ""}{b.name}
                    </div>
                    <div style={{ fontSize: "10.5px", color: "#94a3b8" }}>{b.sampleCount} sample(s)</div>
                  </button>
                );
              })}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
                <div style={{ display: "flex", gap: "6px" }}>
                  <button
                    type="button"
                    onClick={() => setOutputMode("ts")}
                    style={{
                      padding: "4px 10px",
                      borderRadius: "6px",
                      border: "none",
                      background: outputMode === "ts" ? "#c8102e" : "rgba(30,41,59,0.8)",
                      color: "#fff",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    TypeScript
                  </button>
                  <button
                    type="button"
                    onClick={() => setOutputMode("jsonschema")}
                    style={{
                      padding: "4px 10px",
                      borderRadius: "6px",
                      border: "none",
                      background: outputMode === "jsonschema" ? "#c8102e" : "rgba(30,41,59,0.8)",
                      color: "#fff",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    JSON Schema
                  </button>
                </div>

                <div style={{ display: "flex", gap: "6px" }}>
                  <button
                    type="button"
                    onClick={toggleLockBaseline}
                    style={{
                      padding: "4px 10px",
                      borderRadius: "6px",
                      border: "1px solid rgba(251, 191, 36, 0.45)",
                      background: isLocked ? "rgba(245, 158, 11, 0.25)" : "rgba(30,41,59,0.7)",
                      color: "#fde68a",
                      cursor: "pointer",
                    }}
                  >
                    {isLocked ? "🔓 Unlock Baseline" : "🔒 Lock Baseline for Drift"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    style={{
                      padding: "4px 10px",
                      borderRadius: "6px",
                      border: "1px solid rgba(56, 189, 248, 0.45)",
                      background: "rgba(56, 189, 248, 0.16)",
                      color: "#bae6fd",
                      cursor: "pointer",
                    }}
                  >
                    {copied ? "✓ Copied" : "Copy"}
                  </button>
                </div>
              </div>

              <pre
                style={{
                  flex: 1,
                  maxHeight: "310px",
                  overflow: "auto",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  background: "rgba(15, 23, 42, 0.92)",
                  color: "#e2e8f0",
                  fontSize: "12px",
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                }}
              >
                {generatedText}
              </pre>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default SchemaPanel;

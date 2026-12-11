import React, { useState, useMemo, useRef, useEffect } from "react";
import { Modal } from "@mantine/core";
import {
  buildSessionExport,
  exportSessionMarkdown,
  parseImportedSession,
} from "../utils/sessionSerializer.js";
import { createReplayController } from "../utils/replayEngine.js";

/**
 * Local Export (with Secret/PII Redaction ON by default) & Offline Replay modal.
 * Zero cloud uploads; Blob URLs are revoked immediately; replay defaults to inbound-only.
 */
const ExportImportModal = ({ opened, onClose, connection, onSimulateMessage }) => {
  const [tab, setTab] = useState("export");
  const [format, setFormat] = useState("json");
  const [redact, setRedact] = useState(true);
  const [redactEmailsAndIps, setRedactEmailsAndIps] = useState(false);

  // Import & Replay state
  const [importedSession, setImportedSession] = useState(null);
  const [importError, setImportError] = useState("");
  const [replaySpeed, setReplaySpeed] = useState(1);
  const [includeOutbound, setIncludeOutbound] = useState(false);
  const [replayProgress, setReplayProgress] = useState({ current: 0, total: 0, active: false });
  const controllerRef = useRef(null);

  useEffect(() => {
    return () => {
      controllerRef.current?.stop();
    };
  }, []);

  const previewData = useMemo(() => {
    if (!connection) return null;
    if (format === "markdown") {
      const { markdown, redactedCount } = exportSessionMarkdown(connection, connection.messages || [], {
        redact,
        redactEmailsAndIps,
      });
      return { text: markdown, redactedCount, ext: "md", mime: "text/markdown" };
    }
    const { session, redactedCount } = buildSessionExport(connection, connection.messages || [], {
      redact,
      redactEmailsAndIps,
    });
    return {
      text: JSON.stringify(session, null, 2),
      redactedCount,
      ext: "wsv.json",
      mime: "application/json",
    };
  }, [connection, format, redact, redactEmailsAndIps]);

  const handleDownload = () => {
    if (!previewData) return;
    const blob = new Blob([previewData.text], { type: previewData.mime });
    const url = URL.createObjectURL(blob);
    try {
      const a = document.createElement("a");
      a.href = url;
      a.download = `websocket-session-${Date.now()}.${previewData.ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } finally {
      // Immediately revoke object URL to avoid Blob memory leaks
      URL.revokeObjectURL(url);
    }
  };

  const handleFileImport = (e) => {
    setImportError("");
    controllerRef.current?.stop();
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = parseImportedSession(String(reader.result || ""));
      if (!res.ok) {
        setImportedSession(null);
        setImportError(res.error);
      } else {
        setImportedSession(res.session);
        setReplayProgress({ current: 0, total: res.session.frames.length, active: false });
      }
    };
    reader.readAsText(file);
  };

  const ensureController = () => {
    if (!importedSession || !connection) return null;
    if (!controllerRef.current) {
      controllerRef.current = createReplayController({
        frames: importedSession.frames,
        speed: replaySpeed,
        includeOutbound,
        onEmitFrame: (frame) => {
          onSimulateMessage?.(
            connection.id,
            frame.data,
            frame.direction === "send" ? "outgoing" : "incoming"
          );
        },
        onProgress: (current, total) => {
          setReplayProgress((prev) => ({ ...prev, current, total }));
        },
        onComplete: () => {
          setReplayProgress((prev) => ({ ...prev, active: false }));
        },
      });
    }
    return controllerRef.current;
  };

  const resetController = () => {
    controllerRef.current?.stop();
    controllerRef.current = null;
    setReplayProgress({ current: 0, total: importedSession?.frames?.length || 0, active: false });
  };

  return (
    <Modal opened={opened} onClose={() => { resetController(); onClose(); }} title="⬇ Record, Sanitize & Offline Replay" size="lg" centered zIndex={1600}>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "12.5px" }}>
        <div style={{ display: "flex", gap: "8px" }}>
          <button type="button" onClick={() => setTab("export")} style={{ padding: "5px 12px", borderRadius: "6px", fontWeight: 600, cursor: "pointer", background: tab === "export" ? "#c8102e" : "rgba(30,41,59,0.7)", color: "#fff", border: "none" }}>
            Export &amp; Sanitize
          </button>
          <button type="button" onClick={() => setTab("replay")} style={{ padding: "5px 12px", borderRadius: "6px", fontWeight: 600, cursor: "pointer", background: tab === "replay" ? "#c8102e" : "rgba(30,41,59,0.7)", color: "#fff", border: "none" }}>
            Import &amp; Offline Replay
          </button>
        </div>

        {tab === "export" ? (
          !connection ? (
            <div style={{ color: "#94a3b8" }}>Select a WebSocket connection first to export its session.</div>
          ) : (
            <div style={{ display: "grid", gap: "10px" }}>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
                <select value={format} onChange={(e) => setFormat(e.target.value)} style={{ padding: "5px 8px", borderRadius: "6px" }}>
                  <option value="json">Replayable JSON (.wsv.json)</option>
                  <option value="markdown">Markdown Bug Report (.md)</option>
                </select>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                  <input type="checkbox" checked={redact} onChange={(e) => setRedact(e.target.checked)} />
                  <strong>Auto-redact secrets &amp; tokens (Recommended)</strong>
                </label>
                {redact && (
                  <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                    <input type="checkbox" checked={redactEmailsAndIps} onChange={(e) => setRedactEmailsAndIps(e.target.checked)} />
                    Also redact Emails &amp; IPs
                  </label>
                )}
              </div>

              <div style={{ padding: "6px 10px", borderRadius: "6px", background: redact ? "rgba(34,197,94,0.14)" : "rgba(239,68,68,0.16)", color: redact ? "#86efac" : "#fca5a5", fontSize: "12px" }}>
                {redact
                  ? `✓ Redacted ${previewData?.redactedCount ?? 0} sensitive value(s) before export.`
                  : "⚠ Warning: Redaction is OFF — verify no secrets or tokens remain before sharing."}
              </div>

              <pre style={{ maxHeight: "200px", overflow: "auto", padding: "8px 10px", borderRadius: "6px", background: "rgba(15,23,42,0.9)", color: "#e2e8f0", fontSize: "11px" }}>
                {(previewData?.text || "").slice(0, 4000)}
              </pre>

              <button type="button" onClick={handleDownload} style={{ alignSelf: "flex-start", padding: "6px 14px", borderRadius: "6px", border: "none", background: "#c8102e", color: "#fff", fontWeight: 600, cursor: "pointer" }}>
                Download Local File (.{previewData?.ext})
              </button>
            </div>
          )
        ) : (
          <div style={{ display: "grid", gap: "10px" }}>
            <input type="file" accept=".json,.wsv.json" onChange={handleFileImport} />
            {importError && <div style={{ color: "#f87171" }}>Import rejected: {importError}</div>}
            {importedSession && (
              <div style={{ display: "grid", gap: "10px", padding: "10px", borderRadius: "8px", background: "rgba(15,23,42,0.7)", border: "1px solid rgba(148,163,184,0.2)" }}>
                <div>
                  Loaded <strong>{importedSession.frames.length}</strong> validated frames from{" "}
                  <code>{importedSession.connection.url || "session"}</code>
                </div>
                <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                  <select value={replaySpeed} onChange={(e) => { resetController(); setReplaySpeed(Number(e.target.value)); }} style={{ padding: "4px 8px", borderRadius: "6px" }}>
                    <option value={0.5}>0.5x speed</option>
                    <option value={1}>1x timing</option>
                    <option value={2}>2x speed</option>
                    <option value={0}>Instant</option>
                  </select>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer", fontSize: "11.5px" }}>
                    <input
                      type="checkbox"
                      checked={includeOutbound}
                      onChange={(e) => { resetController(); setIncludeOutbound(e.target.checked); }}
                    />
                    Also send outbound frames to live server (OFF by default)
                  </label>
                </div>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <button
                    type="button"
                    disabled={!connection}
                    onClick={() => {
                      const c = ensureController();
                      if (c) {
                        setReplayProgress((p) => ({ ...p, active: true }));
                        c.play();
                      }
                    }}
                    style={{ padding: "4px 12px", borderRadius: "6px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer" }}
                  >
                    ▶ Play
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      controllerRef.current?.pause();
                      setReplayProgress((p) => ({ ...p, active: false }));
                    }}
                    style={{ padding: "4px 12px", borderRadius: "6px", cursor: "pointer" }}
                  >
                    ⏸ Pause
                  </button>
                  <button
                    type="button"
                    disabled={!connection}
                    onClick={() => ensureController()?.step()}
                    style={{ padding: "4px 12px", borderRadius: "6px", cursor: "pointer" }}
                  >
                    ⏭ Step
                  </button>
                  <button type="button" onClick={resetController} style={{ padding: "4px 12px", borderRadius: "6px", cursor: "pointer" }}>
                    ⏹ Stop
                  </button>
                  <span style={{ color: "#94a3b8" }}>
                    Frame {replayProgress.current} / {replayProgress.total}
                  </span>
                </div>
                {!connection && (
                  <div style={{ color: "#fcd34d", fontSize: "11.5px" }}>
                    Select an active WebSocket connection in the left panel to replay inbound frames into it.
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ExportImportModal;

import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { json } from "@codemirror/lang-json";
import { oneDark } from "@codemirror/theme-one-dark";
import { EditorView } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { search, openSearchPanel } from "@codemirror/search";
import Protobuf from "../Icons/Protobuf";
import JsonTreeViewer from "./JsonTreeViewer";
import { parseMessageToObject, parseNestedJson } from "../utils/jsonObjectUtils.js";
import {
  WrapText,
  Minimize2,
  Hash,
  Copy,
  Edit,
  CheckCircle,
  SquareStack,
  Star,
  Send,
  Layers2,
  Check,
  Info,
  Search,
  Braces,
  FileCode2,
  ChevronsUpDown,
  ChevronsDownUp
} from "lucide-react";
import { t } from "../utils/i18n.js";
import "../styles/JsonViewer.css";


const JsonViewer = ({
  data,
  message = null, // Complete message object for protobuf handling
  className = "",
  showControls = true,
  onCopy = null,
  copyButtonText = t("jsonViewer.controls.copy"),
  copiedText = t("jsonViewer.controls.copied"),
  isCopied: isCopiedProp = false,
  readOnly = true,
  onChange = null,
  enableWrap = true,
  enableNestedParse = true,
  onAddToFavorites = null,
  showFavoritesButton = false,
  onSimulate = null,
  // New props
  showNestedParseButton = true, // Control existing nested parse button
  showSimulateNestedParseButton = false, // Control button specifically for Simulate Message
  onSimulateNestedParse = null, // Callback for Simulate Message specific nested parse
}) => {
  // Set initial wrap value based on content type: JSON defaults to no wrap, non-JSON defaults to wrap
  const [textWrap, setTextWrap] = useState(() => {
    // In read-only mode, auto wrap based on content type; in editable mode, default to no wrap
    if (!readOnly) return false;
    if (typeof data === 'string') {
      try {
        JSON.parse(data);
        return false; // Is JSON
      } catch {
        return true; // Is not JSON
      }
    }
    return true;
  });

  const [collapsed, setCollapsed] = useState(false);
  // Auto-parse stringified/nested JSON by default when inspecting messages
  const [nestedParse, setNestedParse] = useState(() => readOnly);
  const [viewMode, setViewMode] = useState(() => (readOnly ? "tree" : "raw"));
  const [treeExpandCommand, setTreeExpandCommand] = useState(null);
  const [forceUpdate, setForceUpdate] = useState(0);
  const [isCopied, setIsCopied] = useState(false);

  // Protobuf data toggle state
  const [showProtobufRaw, setShowProtobufRaw] = useState(false);

  // PartialJson data toggle state (default true so protocol-wrapped JSON shows as object)
  const [showPartialJson, setShowPartialJson] = useState(true);
  
  // Check if current message is protobuf
  const isProtobufMessage = message && message.isProtobuf;
  
  // Get effective data based on protobuf toggle state
  const getEffectiveData = useCallback(() => {
    // Handle protobuf messages
    if (isProtobufMessage) {
      if (showProtobufRaw) {
        // Show raw hex data
        const rawData = message.protobufRaw || message.data;
        if (rawData instanceof ArrayBuffer) {
          const bytes = new Uint8Array(rawData);
          return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(' ');
        } else if (rawData instanceof Uint8Array) {
          return Array.from(rawData).map(b => b.toString(16).padStart(2, '0')).join(' ');
        } else if (typeof rawData === 'string') {
          // Try to convert string to bytes for hex display
          try {
            if (rawData.length > 0) {
              const bytes = new Uint8Array(rawData.length);
              for (let i = 0; i < rawData.length; i++) {
                bytes[i] = rawData.charCodeAt(i);
              }
              return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(' ');
            }
          } catch (e) {
            // Fallback to original string
          }
          return rawData;
        } else {
          return String(rawData);
        }
      } else {
        // Show decoded data if available, otherwise fallback to hex
        if (message.protobufDecoded) {
          return message.protobufDecoded;
        } else {
          // No decoded data available, show binary representation in hex format
          const rawData = message.protobufRaw || message.data;
          if (rawData instanceof ArrayBuffer) {
            const bytes = new Uint8Array(rawData);
            return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(' ');
          } else if (rawData instanceof Uint8Array) {
            return Array.from(rawData).map(b => b.toString(16).padStart(2, '0')).join(' ');
          } else if (typeof rawData === 'string') {
            // Try to convert string to bytes for hex display
            try {
              if (rawData.length > 0) {
                const bytes = new Uint8Array(rawData.length);
                for (let i = 0; i < rawData.length; i++) {
                  bytes[i] = rawData.charCodeAt(i);
                }
                return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(' ');
              }
            } catch (e) {
              // Fallback to original string
            }
            return rawData;
          } else {
            return String(rawData);
          }
        }
      }
    }
    
    // For non-protobuf messages, use original data
    // Ensure data is always a string for consistent processing
    if (data === null || data === undefined) {
      return '';
    }
    if (typeof data === 'string') {
      return data;
    }
    if (typeof data === 'object') {
      try {
        return JSON.stringify(data, null, 2);
      } catch (e) {
        return String(data);
      }
    }
    return String(data);
  }, [isProtobufMessage, showProtobufRaw, message, data]);
  
  // Use effective data for all processing
  const effectiveData = getEffectiveData();

  // Listen for data changes, automatically switch textWrap initial value (only if user hasn't manually toggled, and in read-only mode)
  const [userToggledWrap, setUserToggledWrap] = useState(false);
  useEffect(() => {
    if (!readOnly) return; // Do not auto-toggle wrap in editable mode
    if (!userToggledWrap) {
      const dataToCheck = getEffectiveData();
      if (typeof dataToCheck === 'string') {
        try {
          JSON.parse(dataToCheck);
          setTextWrap(false);
        } catch {
          setTextWrap(true);
        }
      } else {
        setTextWrap(true);
      }
    }
  }, [getEffectiveData, userToggledWrap, readOnly]);

  // Detect and parse JSON (including double-encoded, nested, SignalR, and Socket.IO payloads)
  const {
    isValidJson,
    parsedData,
    displayData,
    nestedParsedData,
    hasNestedData,
    hasPartialJson,
  } = useMemo(() => {
    return parseMessageToObject(effectiveData);
  }, [effectiveData, forceUpdate]);

  const activeJsonObject = nestedParse ? nestedParsedData : parsedData;
  const canShowTreeView =
    readOnly &&
    isValidJson &&
    (!hasPartialJson || showPartialJson) &&
    !(isProtobufMessage && showProtobufRaw) &&
    activeJsonObject !== null &&
    typeof activeJsonObject === "object";
  const isTreeMode = canShowTreeView && viewMode === "tree";

  // Get display content
  const getDisplayContent = () => {
    if (!isValidJson) {
      return displayData;
    }

    // If we have partial JSON and showPartialJson is false, show original content
    if (hasPartialJson && !showPartialJson) {
      return displayData;
    }

    // Apply formatting and transformations
    const jsonData = nestedParse ? nestedParsedData : parsedData;
    return JSON.stringify(jsonData, null, collapsed ? 0 : 2);
  };

  const handleCopyClick = () => {
    const copyData = getDisplayContent();
    if (onCopy) {
      onCopy(copyData);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } else {
      // Default copy implementation
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard
          .writeText(copyData)
          .then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
          })
          .catch((err) => {
            fallbackCopyTextToClipboard(copyData);
          });
      } else {
        fallbackCopyTextToClipboard(copyData);
      }
    }
  };

  // Fallback copy method (for older browsers or non-secure contexts)
  const fallbackCopyTextToClipboard = (text) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    textArea.style.top = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      const successful = document.execCommand("copy");
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }

    document.body.removeChild(textArea);
  };

  const handleAddToFavorites = () => {
    if (onAddToFavorites) {
      const favoriteData = getDisplayContent();
      onAddToFavorites(favoriteData);
    }
  };

  const handleChange = useCallback(
    (value) => {
      if (onChange && !readOnly) {
        if (nestedParse) {
          try {
            // Try to parse and apply nested parsing
            const parsed = JSON.parse(value);
            const nestedParsed = parseNestedJson(parsed);
            const formattedContent = JSON.stringify(
              nestedParsed,
              null,
              collapsed ? 0 : 2
            );
            onChange(formattedContent);
            return;
          } catch (error) {
            // If parsing fails, use original value
          }
        }
        onChange(value);
      }
    },
    [onChange, readOnly, nestedParse, parseNestedJson, collapsed]
  );

  // Handle formatting changes in edit mode
  const handleFormatChange = useCallback(
    (newCollapsed, newNestedParse) => {
      if (!readOnly && onChange && isValidJson) {
        try {
          const jsonData = newNestedParse ? nestedParsedData : parsedData;
          const formattedContent = JSON.stringify(
            jsonData,
            null,
            newCollapsed ? 0 : 2
          );
          onChange(formattedContent);
        } catch (error) {
          console.error("Error formatting JSON:", error);
        }
      }
    },
    [readOnly, onChange, isValidJson, nestedParsedData, parsedData]
  );

  const handleCollapsedChange = useCallback(
    (e) => {
      const newCollapsed = e.target.checked;
      setCollapsed(newCollapsed);
      handleFormatChange(newCollapsed, nestedParse);
    },
    [handleFormatChange, nestedParse]
  );

  const handleNestedParseChange = useCallback(
    (newNestedParse) => {
      setNestedParse(newNestedParse);
      handleFormatChange(collapsed, newNestedParse);

      // Force a re-render to ensure UI updates
      setForceUpdate((prev) => prev + 1);
    },
    [handleFormatChange, collapsed, nestedParse, hasNestedData]
  );

  // No longer auto-switch nestedParse due to data changes, only user operation switches

  // Handler for Simulate Message specific nested parse button
  const [simulateNestedParsed, setSimulateNestedParsed] = useState(false);
  const handleSimulateNestedParse = useCallback(() => {
    if (hasNestedData && isValidJson && onSimulateNestedParse && !simulateNestedParsed) {
      try {
        // Only do nested parse once
        const parsed = JSON.parse(effectiveData);
        const nestedParsed = parseNestedJson(parsed);
        const formattedContent = JSON.stringify(nestedParsed, null, collapsed ? 0 : 2);
        onSimulateNestedParse(formattedContent);
        setSimulateNestedParsed(true);
      } catch {
        // ignore
      }
    }
  }, [hasNestedData, isValidJson, onSimulateNestedParse, effectiveData, parseNestedJson, collapsed, simulateNestedParsed]);

  // Reset button state when Simulate Message panel switches content
  useEffect(() => {
    setSimulateNestedParsed(false);
  }, [effectiveData]);

  const content = getDisplayContent();

  // References for programmatic actions (search) and focus-scoped shortcut handling
  const cmRef = useRef(null);
  const rootRef = useRef(null);

  // Open CodeMirror's native search panel (also reachable via Ctrl/Cmd+F)
  const handleOpenSearch = useCallback(() => {
    const view = cmRef.current?.view;
    if (view) {
      openSearchPanel(view);
      view.focus();
    }
  }, []);

  // Intercept Ctrl/Cmd+F when focus is inside this viewer so the CodeMirror
  // search panel opens instead of the browser's native find bar.
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isFindShortcut =
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        !e.shiftKey &&
        e.key.toLowerCase() === "f";
      if (!isFindShortcut) return;

      const root = rootRef.current;
      const view = cmRef.current?.view;
      if (!root || !view) return;

      if (root.contains(document.activeElement)) {
        e.preventDefault();
        e.stopPropagation();
        openSearchPanel(view);
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);
    return () => document.removeEventListener("keydown", handleKeyDown, true);
  }, []);

  // CodeMirror extensions configuration
  const extensions = [
    isValidJson ? json() : [],
    search({ top: true }),
    EditorView.theme({
      "&": {
        fontSize: "12px",
        height: "100%",
        backgroundColor: "#162032",
      },
      ".cm-editor": {
        height: "100%",
      },
      ".cm-scroller": {
        fontFamily:
          'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
        lineHeight: "1.3",
        overflow: "auto",
      },
      ".cm-focused": {
        outline: "none",
      },
      ".cm-editor.cm-focused": {
        outline: "none",
      },
      ".cm-content": {
        padding: "8px",
        minHeight: "100%",
      },
      ".cm-gutters": {
        backgroundColor: "#1e293b",
        borderRight: "1px solid #334155",
      },
      "&.cm-editor.cm-focused .cm-selectionBackground": {
        backgroundColor: "rgba(200, 16, 46, 0.3)",
      },
      ".cm-line": {
        lineHeight: "1.3",
      },
    }),
    textWrap ? EditorView.lineWrapping : [],
    // Keep the view focusable even when read-only so it can hold a cursor and
    // Ctrl/Cmd+F search + text selection work; EditorState.readOnly blocks edits.
    EditorState.readOnly.of(readOnly),
  ].filter(Boolean);

  return (
    <div className={`json-viewer ${className}`} ref={rootRef}>
      {showControls && (
        <div className="json-viewer-controls">
          <div className="json-viewer-controls-left">
            {/* Protobuf data toggle controls */}
            {isProtobufMessage && (
              <div className="protobuf-controls">
                <button
                  className={`json-viewer-btn toggle-button ${showProtobufRaw ? 'json-viewer-btn-active-blue' : 'json-viewer-btn-inactive'}`}
                  onClick={() => setShowProtobufRaw(!showProtobufRaw)}
                  title="Toggle between decoded JSON and raw hex data"
                >
                  <Hash size={14} />
                  <span>{t("common.rawData")}</span>
                </button>
              </div>
            )}

            {hasPartialJson && (
              <div className="protobuf-controls">
                <button
                  className={`json-viewer-btn btn-wrap ${showPartialJson ? "json-viewer-btn-active-green" : "json-viewer-btn-inactive"}`}
                  onClick={() => setShowPartialJson(!showPartialJson)}
                  title="Toggle between JSON and raw data"
                >
                  <Hash size={14} />
                  <span>{t("jsonViewer.status.json")}</span>
                </button>
              </div>
            )}      

            {/* Object Tree / Formatted Text view toggle */}
            {canShowTreeView && (
              <>
                <button
                  onClick={() => setViewMode(isTreeMode ? "raw" : "tree")}
                  className={`json-viewer-btn ${
                    isTreeMode ? "json-viewer-btn-active-blue" : "json-viewer-btn-inactive"
                  }`}
                  title={isTreeMode ? t("jsonViewer.tooltips.rawView") : t("jsonViewer.tooltips.treeView")}
                >
                  {isTreeMode ? <Braces size={14} /> : <FileCode2 size={14} />}
                  <span>
                    {isTreeMode
                      ? t("jsonViewer.controls.treeView")
                      : t("jsonViewer.controls.rawView")}
                  </span>
                </button>
                {isTreeMode && (
                  <>
                    <button
                      onClick={() => setTreeExpandCommand({ action: "expand", id: Date.now() })}
                      className="json-viewer-btn json-viewer-btn-inactive"
                      title={t("jsonViewer.tooltips.expandAll")}
                    >
                      <ChevronsUpDown size={14} />
                    </button>
                    <button
                      onClick={() => setTreeExpandCommand({ action: "collapse", id: Date.now() })}
                      className="json-viewer-btn json-viewer-btn-inactive"
                      title={t("jsonViewer.tooltips.collapseAll")}
                    >
                      <ChevronsDownUp size={14} />
                    </button>
                  </>
                )}
              </>
            )}

            {enableWrap && !isTreeMode && (
              <button
                onClick={() => {
                  setTextWrap(!textWrap);
                  setUserToggledWrap(true);
                }}
                className={`json-viewer-btn btn-wrap ${
                  textWrap ? "json-viewer-btn-active-green" : "json-viewer-btn-inactive"
                }`}
                title={t("jsonViewer.tooltips.wrapText")}
              >
                <WrapText size={14} color="currentColor" />
                <span>{t("jsonViewer.controls.wrap")}</span>
              </button>
            )}

            {/* Original nested parse button */}
            {enableNestedParse && showNestedParseButton && (
              <button
                onClick={() => {
                  const newNestedParse = !nestedParse;
                  handleNestedParseChange(newNestedParse);
                }}
                className={`json-viewer-btn btn-nested ${
                  nestedParse ? "json-viewer-btn-active-purple" : "json-viewer-btn-inactive"
                } ${!hasNestedData ? "json-viewer-btn-disabled" : ""}`}
                title={hasNestedData ? t("jsonViewer.tooltips.nestedParseJson") : t("jsonViewer.tooltips.noNestedData")}
                disabled={!hasNestedData}
              >
                <Layers2 size={14} />
                <span>{t("jsonViewer.controls.nestedParse")}</span>
              </button>
            )}

            {/* Simulate Message specific nested parse button */}
            {enableNestedParse && showSimulateNestedParseButton && (
              <button
                onClick={handleSimulateNestedParse}
                className={`json-viewer-btn btn-nested-simulate ${
                  simulateNestedParsed || !hasNestedData ? "json-viewer-btn-disabled" : "json-viewer-btn-inactive"
                }`}
                title={
                  hasNestedData
                    ? t("jsonViewer.tooltips.simulateNestedParseJson") || "Simulate Nested Parse"
                    : t("jsonViewer.tooltips.noNestedData")
                }
                disabled={simulateNestedParsed || !hasNestedData}
              >
                <Layers2 size={14} />
                                    <span>{t("jsonViewer.controls.simulateNestedParse") || "Simulate Nested Parse"}</span>
              </button>
            )}
          </div>

          <div className="json-viewer-controls-right">
            {/* Action buttons */}
            <div className="json-viewer-action-buttons">
              {/* Search button - opens CodeMirror native search panel */}
              <button
                onClick={handleOpenSearch}
                className="json-viewer-btn btn-search json-viewer-btn-inactive"
                title={t("jsonViewer.tooltips.search") || "Search (Ctrl+F)"}
              >
                <Search size={14} />
              </button>

              {/* Simulate button */}
              {onSimulate && (
                <button
                  onClick={() => onSimulate(getDisplayContent())}
                  className="json-viewer-btn btn-simulate json-viewer-btn-inactive"
                  title={t("jsonViewer.tooltips.simulate") || "Simulate this message"}
                >
                  <Send size={14} />
                </button>
              )}

              <button
                onClick={handleCopyClick}
                className={`json-viewer-btn btn-copy ${
                  isCopied ? "json-viewer-btn-active-green" : "json-viewer-btn-inactive"
                }`}
                title={
                  isCopied
                    ? t("jsonViewer.tooltips.copied") || t("jsonViewer.controls.copied")
                    : t("jsonViewer.tooltips.copy") || t("jsonViewer.controls.copy")
                }
              >
                {isCopied ? <Check size={14} /> : <Copy size={14} />}
              </button>

              {showFavoritesButton && onAddToFavorites && (
                <button
                  onClick={handleAddToFavorites}
                  className="json-viewer-btn btn-favorite json-viewer-btn-inactive"
                  title={t("jsonViewer.tooltips.addToFavorites")}
                >
                  <Star size={14} />
                </button>
              )}
            </div>

            {/* Divider if we have action buttons and status badges */}
            {(!readOnly || (readOnly && isValidJson) || hasNestedData) && <div className="json-viewer-divider" />}
            {readOnly && isValidJson && (
              <div className="json-viewer-badge json-viewer-badge-green">
                <CheckCircle size={12} />
                <span>{t("jsonViewer.status.json")}</span>
              </div>
            )}
            {/* Debug info */}
            {hasNestedData && (
              <div className="json-viewer-badge json-viewer-badge-purple">
                <Layers2 size={12} />
                <span>{t("jsonViewer.status.nested")}</span>
              </div>
            )}
            {/* Protobuf type badge */}
            {isProtobufMessage && (
              <div className="json-viewer-badge json-viewer-badge-blue">
                <Protobuf size={12} />
                <span>{t("common.binary")}</span>
              </div>
            )}
            {/* Status badges */}
            {!readOnly && (
              <div className="json-viewer-badge json-viewer-badge-yellow">
                <Edit size={12} />
                <span>{t("jsonViewer.status.edit")}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="json-viewer-container">
        {isTreeMode ? (
          <JsonTreeViewer
            data={activeJsonObject}
            expandCommand={treeExpandCommand}
          />
        ) : (
          <CodeMirror
            ref={cmRef}
            value={content}
            onChange={handleChange}
            extensions={extensions}
            theme={oneDark}
            basicSetup={{
              lineNumbers: true,
              foldGutter: true,
              dropCursor: false,
              allowMultipleSelections: false,
              indentOnInput: !readOnly,
              bracketMatching: true,
              closeBrackets: !readOnly,
              autocompletion: !readOnly,
              highlightSelectionMatches: false,
              searchKeymap: true,
            }}
            className="json-viewer-codemirror"
          />
        )}
      </div>
    </div>
  );
};

export default JsonViewer;

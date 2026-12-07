import React, { useState, useEffect, useCallback } from "react";
import { ChevronRight, ChevronDown, Copy, Check } from "lucide-react";
import { t } from "../utils/i18n.js";
import "../styles/JsonTreeViewer.css";

const MAX_PREVIEW_ITEMS = 4;
const MAX_STRING_PREVIEW = 48;

function formatInlinePreview(value) {
  if (value === null) return "null";
  if (typeof value === "string") {
    const truncated =
      value.length > MAX_STRING_PREVIEW
        ? `${value.slice(0, MAX_STRING_PREVIEW)}…`
        : value;
    return `"${truncated}"`;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (Array.isArray(value)) {
    return `[${value.length}]`;
  }
  if (typeof value === "object") {
    return `{…}`;
  }
  return String(value);
}

function buildCollapsedSummary(value) {
  if (Array.isArray(value)) {
    const preview = value
      .slice(0, MAX_PREVIEW_ITEMS)
      .map((item) => formatInlinePreview(item))
      .join(", ");
    const suffix = value.length > MAX_PREVIEW_ITEMS ? ", …" : "";
    return `[${preview}${suffix}]`;
  }

  const entries = Object.entries(value);
  const preview = entries
    .slice(0, MAX_PREVIEW_ITEMS)
    .map(([k, v]) => `${k}: ${formatInlinePreview(v)}`)
    .join(", ");
  const suffix = entries.length > MAX_PREVIEW_ITEMS ? ", …" : "";
  return `{${preview}${suffix}}`;
}

const JsonTreeNode = ({
  name,
  value,
  path,
  depth = 0,
  defaultExpandDepth = 2,
  expandCommand = null,
}) => {
  const isObject = value !== null && typeof value === "object";
  const isArray = Array.isArray(value);
  const [expanded, setExpanded] = useState(depth < defaultExpandDepth);
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    if (!expandCommand) return;
    if (expandCommand.action === "expand") {
      setExpanded(true);
    } else if (expandCommand.action === "collapse") {
      setExpanded(depth === 0);
    }
  }, [expandCommand, depth]);

  const handleCopy = useCallback((text, kind, e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(kind);
      setTimeout(() => setCopiedKey(null), 1200);
    });
  }, []);

  const serializeValue = () => {
    if (typeof value === "string") return value;
    try {
      return JSON.stringify(value, null, 2);
    } catch {
      return String(value);
    }
  };

  if (!isObject) {
    let valueClass = "json-tree-value-string";
    let renderedValue = `"${value}"`;

    if (value === null) {
      valueClass = "json-tree-value-null";
      renderedValue = "null";
    } else if (typeof value === "number") {
      valueClass = "json-tree-value-number";
      renderedValue = String(value);
    } else if (typeof value === "boolean") {
      valueClass = "json-tree-value-boolean";
      renderedValue = String(value);
    }

    return (
      <div className="json-tree-row json-tree-leaf" style={{ paddingLeft: `${depth * 16 + 18}px` }}>
        {name !== undefined && (
          <>
            <span className="json-tree-key">{name}</span>
            <span className="json-tree-colon">: </span>
          </>
        )}
        <span className={`json-tree-value ${valueClass}`}>{renderedValue}</span>
        <span className="json-tree-row-actions">
          <button
            className="json-tree-action-btn"
            onClick={(e) => handleCopy(serializeValue(), "val", e)}
            title={t("jsonViewer.tree.copyValue")}
          >
            {copiedKey === "val" ? <Check size={11} /> : <Copy size={11} />}
          </button>
          {path && (
            <button
              className="json-tree-action-btn json-tree-path-btn"
              onClick={(e) => handleCopy(path, "path", e)}
              title={`${t("jsonViewer.tree.copyPath")}: ${path}`}
            >
              {copiedKey === "path" ? <Check size={11} /> : "#"}
            </button>
          )}
        </span>
      </div>
    );
  }

  const entries = isArray
    ? value.map((item, idx) => [String(idx), item])
    : Object.entries(value);
  const count = entries.length;
  const openBracket = isArray ? "[" : "{";
  const closeBracket = isArray ? "]" : "}";
  const countLabel = isArray
    ? t("jsonViewer.tree.items", { count })
    : t("jsonViewer.tree.keys", { count });

  return (
    <div className="json-tree-branch">
      <div
        className="json-tree-row json-tree-toggle"
        style={{ paddingLeft: `${depth * 16 + 4}px` }}
        onClick={() => setExpanded((prev) => !prev)}
      >
        <span className="json-tree-chevron">
          {expanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
        </span>
        {name !== undefined && (
          <>
            <span className="json-tree-key">{name}</span>
            <span className="json-tree-colon">: </span>
          </>
        )}
        <span className="json-tree-meta">
          {isArray ? `Array(${count})` : `Object`}
        </span>
        {!expanded && (
          <span className="json-tree-preview">{buildCollapsedSummary(value)}</span>
        )}
        {expanded && (
          <span className="json-tree-bracket">
            {openBracket}
            <span className="json-tree-count-hint"> {countLabel}</span>
          </span>
        )}
        <span className="json-tree-row-actions">
          <button
            className="json-tree-action-btn"
            onClick={(e) => handleCopy(serializeValue(), "val", e)}
            title={t("jsonViewer.tree.copyValue")}
          >
            {copiedKey === "val" ? <Check size={11} /> : <Copy size={11} />}
          </button>
          {path && (
            <button
              className="json-tree-action-btn json-tree-path-btn"
              onClick={(e) => handleCopy(path, "path", e)}
              title={`${t("jsonViewer.tree.copyPath")}: ${path}`}
            >
              {copiedKey === "path" ? <Check size={11} /> : "#"}
            </button>
          )}
        </span>
      </div>

      {expanded && (
        <div className="json-tree-children">
          {entries.map(([childKey, childVal]) => {
            const childPath = path
              ? isArray
                ? `${path}[${childKey}]`
                : `${path}.${childKey}`
              : isArray
              ? `[${childKey}]`
              : childKey;

            return (
              <JsonTreeNode
                key={childKey}
                name={childKey}
                value={childVal}
                path={childPath}
                depth={depth + 1}
                defaultExpandDepth={defaultExpandDepth}
                expandCommand={expandCommand}
              />
            );
          })}
          <div
            className="json-tree-closing"
            style={{ paddingLeft: `${depth * 16 + 18}px` }}
          >
            {closeBracket}
          </div>
        </div>
      )}
    </div>
  );
};

const JsonTreeViewer = ({ data, expandCommand = null, defaultExpandDepth = 2 }) => {
  return (
    <div className="json-tree-viewer monospace">
      <JsonTreeNode
        value={data}
        path=""
        depth={0}
        defaultExpandDepth={defaultExpandDepth}
        expandCommand={expandCommand}
      />
    </div>
  );
};

export default JsonTreeViewer;

import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import i18n, { t, initForPopup } from "../utils/i18n.js";
import { normalizeSitePattern, getHostFromUrl, isUrlAllowed } from "../utils/allowedSites.js";
import { Power, MonitorSpeaker, Send, Ban, SquareActivity, Activity, Shield, Plus, Trash2 } from "lucide-react";

const extensionVersion = chrome.runtime.getManifest().version;

const Popup = () => {
  const [isEnabled, setIsEnabled] = useState(false);
  const [allowedSites, setAllowedSites] = useState([]);
  const [siteInput, setSiteInput] = useState("");
  const [currentTabUrl, setCurrentTabUrl] = useState(null);
  const [isMonitoring, setIsMonitoring] = useState(true);
  const [isBlocking, setIsBlocking] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [, forceUpdate] = useState({});

  const showFeedback = (msg) => {
    setStatusFeedback(msg);
    setTimeout(() => setStatusFeedback(""), 2200);
  };

  // Load saved state and initialize popup language settings
  useEffect(() => {
    const initializePopup = async () => {
      try {
        // Initialize popup language settings (prioritize browser language)
        await initForPopup();

        // Load extension state & allowed sites (OFF by default)
        chrome.storage.local.get(
          ["websocket-proxy-enabled", "websocket-allowed-sites"],
          (result) => {
            setIsEnabled(result["websocket-proxy-enabled"] === true);
            setAllowedSites(
              Array.isArray(result["websocket-allowed-sites"])
                ? result["websocket-allowed-sites"]
                : []
            );
            setIsLoading(false);
          }
        );

        // Detect active tab URL for quick 1-click allow/remove
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          const url = tabs?.[0]?.url || null;
          setCurrentTabUrl(url);
        });

        // Sync live monitoring & blocking state from background
        chrome.runtime.sendMessage({ type: "get-existing-data" }, (response) => {
          if (chrome.runtime.lastError || !response?.success) return;
          if (response.isMonitoring !== undefined) {
            setIsMonitoring(!!response.isMonitoring);
          }
          setIsBlocking(!!(response.blockOutgoing || response.blockIncoming));
        });
      } catch (error) {
        setIsLoading(false);
      }
    };

    initializePopup();
  }, []);

  // Listen for language changes and force UI update
  useEffect(() => {
    const unsubscribe = i18n.addLanguageChangeListener(() => {
      forceUpdate({});
    });
    return unsubscribe;
  }, []);

  // Handle switch toggle
  const handleToggle = () => {
    const newState = !isEnabled;
    setIsEnabled(newState);

    // Save state
    chrome.storage.local.set({
      "websocket-proxy-enabled": newState,
    });

    // Notify background script of state change
    chrome.runtime.sendMessage({
      type: "toggle-extension",
      enabled: newState,
    });
  };

  // Persist allowed sites list
  const saveAllowedSites = (nextSites) => {
    setAllowedSites(nextSites);
    chrome.storage.local.set({ "websocket-allowed-sites": nextSites });
  };

  const currentTabHost = getHostFromUrl(currentTabUrl);
  const isCurrentSiteAllowed = currentTabUrl ? isUrlAllowed(currentTabUrl, allowedSites) : false;

  const handleAddSite = (e) => {
    e.preventDefault();
    const normalized = normalizeSitePattern(siteInput);
    if (!normalized) {
      showFeedback(t("popup.allowedSites.invalid"));
      return;
    }
    if (!allowedSites.includes(normalized)) {
      saveAllowedSites([...allowedSites, normalized]);
    }
    setSiteInput("");
    showFeedback(t("popup.allowedSites.added"));
  };

  const handleRemoveSite = (site) => {
    const nextSites = allowedSites.filter((item) => item !== site);
    saveAllowedSites(nextSites);
    showFeedback(t("popup.allowedSites.removed"));
  };

  const handleToggleCurrentSite = () => {
    if (!currentTabHost) return;
    if (allowedSites.includes(currentTabHost)) {
      handleRemoveSite(currentTabHost);
    } else if (!isCurrentSiteAllowed) {
      saveAllowedSites([...allowedSites, currentTabHost]);
      showFeedback(t("popup.allowedSites.added"));
    }
  };

  // Helper to get current active tabId
  const withActiveTab = (callback) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tabId = tabs?.[0]?.id;
      callback(tabId);
    });
  };

  // Open DevTools hint
  const handleOpenDevTools = () => {
    withActiveTab((tabId) => {
      if (tabId) {
        chrome.tabs.sendMessage(tabId, { type: "show-devtools-hint" }, () => {
          void chrome.runtime.lastError;
        });
      }
    });
    showFeedback(t("popup.devToolsHint"));
  };

  // Toggle Proxy Monitoring
  const handleToggleProxy = () => {
    const nextMonitoring = !isMonitoring;
    setIsMonitoring(nextMonitoring);
    withActiveTab((tabId) => {
      chrome.runtime.sendMessage({
        type: nextMonitoring ? "start-monitoring" : "stop-monitoring",
        tabId,
      });
    });
    showFeedback(
      nextMonitoring
        ? t("monitor.status.active")
        : t("monitor.status.inactive")
    );
  };

  // Open Simulate Console (or show DevTools hint if DevTools is closed)
  const handleSimulateClick = () => {
    withActiveTab((tabId) => {
      chrome.runtime.sendMessage({ type: "open-simulate-panel", tabId });
      if (tabId) {
        chrome.tabs.sendMessage(tabId, { type: "show-devtools-hint" }, () => {
          void chrome.runtime.lastError;
        });
      }
    });
    showFeedback(`${t("simulate.title")} — ${t("popup.devToolsHint")}`);
  };

  // Toggle Block All Traffic (outgoing + incoming)
  const handleToggleBlock = () => {
    const nextBlocking = !isBlocking;
    setIsBlocking(nextBlocking);
    withActiveTab((tabId) => {
      chrome.runtime.sendMessage({
        type: "block-outgoing",
        enabled: nextBlocking,
        tabId,
      });
      chrome.runtime.sendMessage({
        type: "block-incoming",
        enabled: nextBlocking,
        tabId,
      });
    });
    showFeedback(
      nextBlocking
        ? t("panel.header.block_all")
        : `${t("popup.features.block.title")}: ${t("panel.controlPanel.status.inactive")}`
    );
  };

  if (isLoading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>{t("popup.loading")}</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Background decorative elements */}
      <div style={styles.backgroundPattern}>
        <div style={styles.floatingElement1}></div>
        <div style={styles.floatingElement2}></div>
        <div style={styles.floatingElement3}></div>
      </div>

      {/* Header with icon-inspired design */}
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.logoContainer}>
            <div style={styles.logoIcon}>
              <Activity size={24} strokeWidth={2.5} />
            </div>
            <div style={styles.dataChip}>
              <div style={styles.chipDot}></div>
              <div style={styles.chipDot}></div>
              <div style={styles.chipDot}></div>
            </div>
          </div>
          <div style={styles.titleSection}>
            <h3 style={styles.title}>{t("popup.title")}</h3>
            <div style={styles.statusBadge}>
              <div style={{
                ...styles.statusDot,
                backgroundColor: isEnabled ? "#22c55e" : "#c8102e",
                boxShadow: isEnabled ? "0 0 8px rgba(34, 197, 94, 0.6)" : "0 0 8px rgba(200, 16, 46, 0.6)"
              }} />
              <span style={styles.statusText}>
                {isEnabled ? t("popup.status.enabled") : t("popup.status.disabled")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main control card */}
      <div style={styles.controlCard}>
        <div style={styles.switchContainer}>
          <div style={styles.switchLabel}>
            <Power size={18} style={{ marginRight: "10px" }} />
            <div>
              <div style={styles.switchTitle}>{t("popup.enableExtension")}</div>
              <div style={styles.switchSubtitle}>
                {isEnabled ? t("popup.status.activeOnNewPages") : t("popup.status.disabledOnNewPages")}
              </div>
            </div>
          </div>
          <button
            style={{
              ...styles.switchButton,
              backgroundColor: isEnabled ? "#c8102e" : "rgba(255, 255, 255, 0.25)",
              boxShadow: isEnabled ? "0 0 18px rgba(200, 16, 46, 0.45)" : "none",
            }}
            onClick={handleToggle}
          >
            <div
              style={{
                ...styles.switchThumb,
                transform: isEnabled ? "translateX(24px)" : "translateX(-4px)",
                backgroundColor: isEnabled ? "#ffffff" : "#f3f4f6",
              }}
            />
          </button>
        </div>
      </div>

      {/* Allowed Sites card */}
      <div style={styles.allowedSitesCard}>
        <div style={styles.allowedSitesHeader}>
          <div style={styles.allowedSitesTitleRow}>
            <Shield size={15} style={{ color: "#38bdf8", flexShrink: 0 }} />
            <span style={styles.allowedSitesTitle}>{t("popup.allowedSites.title")}</span>
            <span style={styles.allowedSitesCount}>{allowedSites.length}</span>
          </div>
          {currentTabHost && (
            <button
              type="button"
              onClick={handleToggleCurrentSite}
              disabled={isCurrentSiteAllowed && !allowedSites.includes(currentTabHost)}
              style={{
                ...styles.currentSiteButton,
                ...(allowedSites.includes(currentTabHost)
                  ? styles.currentSiteButtonRemove
                  : styles.currentSiteButtonAdd),
              }}
              title={currentTabHost}
            >
              {allowedSites.includes(currentTabHost)
                ? t("popup.allowedSites.removeCurrent")
                : `+ ${currentTabHost}`}
            </button>
          )}
        </div>

        <form onSubmit={handleAddSite} style={styles.addSiteForm}>
          <input
            type="text"
            value={siteInput}
            onChange={(e) => setSiteInput(e.target.value)}
            placeholder={t("popup.allowedSites.placeholder")}
            style={styles.addSiteInput}
          />
          <button type="submit" style={styles.addSiteButton} title={t("popup.allowedSites.add")}>
            <Plus size={14} />
          </button>
        </form>

        {allowedSites.length > 0 ? (
          <div style={styles.allowedSitesList}>
            {allowedSites.map((site) => (
              <div key={site} style={styles.allowedSiteRow}>
                <span style={styles.allowedSiteText} title={site}>{site}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSite(site)}
                  style={styles.removeSiteButton}
                  aria-label={`Remove ${site}`}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div style={styles.allowedSitesEmpty}>{t("popup.allowedSites.empty")}</div>
        )}
      </div>

      {/* Action buttons */}
      <div style={styles.actionSection}>
        <button 
          className="primary-button" 
          style={styles.primaryButton} 
          onClick={handleOpenDevTools}
        >
          <div style={styles.buttonIcon}>
            <MonitorSpeaker size={20} />
          </div>
          <div style={styles.buttonContent}>
            <span style={styles.buttonTitle}>{t("popup.openDevTools")}</span>
            <span style={styles.buttonSubtitle}>{t("popup.devToolsHint")}</span>
          </div>
        </button>
      </div>

      {/* Interactive quick-control feature buttons */}
      <div style={styles.featuresGrid}>
        <button
          type="button"
          className="feature-card"
          data-testid="popup-btn-proxy"
          aria-pressed={isMonitoring}
          onClick={handleToggleProxy}
          style={{
            ...styles.featureCard,
            borderColor: isMonitoring ? "rgba(34, 197, 94, 0.55)" : "rgba(148, 163, 184, 0.2)",
            background: isMonitoring ? "rgba(34, 197, 94, 0.14)" : "rgba(71, 85, 105, 0.25)",
          }}
        >
          <div
            style={{
              ...styles.featureIcon,
              background: isMonitoring ? "rgba(34, 197, 94, 0.25)" : "rgba(148, 163, 184, 0.15)",
              color: isMonitoring ? "#4ade80" : "#94a3b8",
            }}
          >
            <SquareActivity size={16} />
          </div>
          <div style={styles.featureText}>
            <div style={styles.featureTitle}>{t("popup.features.proxy.title")}</div>
            <div style={styles.featureDesc}>
              {isMonitoring ? t("panel.controlPanel.status.active") : t("panel.controlPanel.status.inactive")}
            </div>
          </div>
        </button>

        <button
          type="button"
          className="feature-card"
          data-testid="popup-btn-simulate"
          onClick={handleSimulateClick}
          style={styles.featureCard}
        >
          <div style={styles.featureIcon}>
            <Send size={16} />
          </div>
          <div style={styles.featureText}>
            <div style={styles.featureTitle}>{t("popup.features.simulate.title")}</div>
            <div style={styles.featureDesc}>{t("popup.features.simulate.desc")}</div>
          </div>
        </button>

        <button
          type="button"
          className="feature-card feature-card-with-bg"
          data-testid="popup-btn-block"
          aria-pressed={isBlocking}
          onClick={handleToggleBlock}
          style={{
            ...styles.featureCard,
            borderColor: isBlocking ? "rgba(200, 16, 46, 0.75)" : "rgba(148, 163, 184, 0.2)",
            background: isBlocking ? "rgba(200, 16, 46, 0.26)" : "rgba(71, 85, 105, 0.25)",
          }}
        >
          <div
            style={{
              ...styles.featureIcon,
              background: isBlocking ? "rgba(200, 16, 46, 0.4)" : "rgba(148, 163, 184, 0.15)",
              color: isBlocking ? "#ffffff" : "#94a3b8",
            }}
          >
            <Ban size={16} />
          </div>
          <div style={styles.featureText}>
            <div style={styles.featureTitle}>{t("popup.features.block.title")}</div>
            <div style={styles.featureDesc}>
              {isBlocking ? t("panel.controlPanel.status.active") : t("popup.features.block.desc")}
            </div>
          </div>
        </button>
      </div>

      {/* Live status feedback toast inside popup */}
      {statusFeedback && (
        <div data-testid="popup-feedback" style={styles.feedbackBar}>
          {statusFeedback}
        </div>
      )}

      {/* Footer */}
      <div style={styles.footer}>
        <span style={styles.versionText}>WebSocket Værktøj v{extensionVersion}</span>
        <span style={styles.versionText}>DK · EU</span>
      </div>
    </div>
  );
};

const styles = {
  container: {
    position: "relative",
    padding: "24px",
    paddingBottom: "18px",
    minHeight: "420px",
    background: "linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #1c1018 100%)",
    color: "#f8fafc",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    animation: "slideIn 0.5s ease-out",
    overflow: "hidden",
    border: "none",
    boxShadow: "0 20px 60px rgba(0, 0, 0, 0.8), 0 10px 30px rgba(0, 0, 0, 0.6), 0 5px 15px rgba(0, 0, 0, 0.4)",
  },
  
  // Background decorative elements
  backgroundPattern: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: "none",
    zIndex: 0,
  },
  floatingElement1: {
    position: "absolute",
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    background: "rgba(200, 16, 46, 0.14)",
    top: "20px",
    right: "20px",
    animation: "float 6s ease-in-out infinite",
  },
  floatingElement2: {
    position: "absolute",
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    background: "rgba(248, 250, 252, 0.08)",
    bottom: "80px",
    left: "30px",
    animation: "float 4s ease-in-out infinite 2s",
  },
  floatingElement3: {
    position: "absolute",
    width: "20px",
    height: "20px",
    borderRadius: "50%",
    background: "rgba(200, 16, 46, 0.12)",
    top: "50%",
    right: "40px",
    animation: "float 5s ease-in-out infinite 1s",
  },
  
  // Header section
  header: {
    position: "relative",
    zIndex: 1,
    marginBottom: "24px",
  },
  headerContent: {
    display: "flex",
    alignItems: "flex-start",
    gap: "16px",
  },
  logoContainer: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    background: "rgba(200, 16, 46, 0.18)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(200, 16, 46, 0.45)",
  },
  logoIcon: {
    color: "#f8fafc",
    zIndex: 2,
  },
  dataChip: {
    position: "absolute",
    top: "-6px",
    right: "-6px",
    width: "20px",
    height: "14px",
    borderRadius: "6px",
    background: "#c8102e",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "2px",
    boxShadow: "0 2px 8px rgba(200, 16, 46, 0.45)",
  },
  chipDot: {
    width: "2px",
    height: "2px",
    borderRadius: "50%",
    backgroundColor: "#ffffff",
    opacity: 0.9,
  },
  titleSection: {
    flex: 1,
  },
  title: {
    margin: 0,
    fontSize: "18px",
    fontWeight: "700",
    color: "#f1f5f9",
    textShadow: "0 2px 4px rgba(0, 0, 0, 0.3)",
    marginBottom: "4px",
  },
  statusBadge: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "12px",
    fontWeight: "500",
  },
  statusDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    animation: "pulse 2s infinite",
  },
  statusText: {
    color: "rgba(241, 245, 249, 0.8)",
    fontWeight: "500",
  },
  
  // Control card
  controlCard: {
    position: "relative",
    zIndex: 1,
    marginBottom: "20px",
    padding: "20px",
    background: "rgba(71, 85, 105, 0.4)",
    backdropFilter: "blur(20px)",
    borderRadius: "16px",
    border: "1px solid rgba(148, 163, 184, 0.2)",
    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
  },
  switchContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "16px",
  },
  switchLabel: {
    display: "flex",
    alignItems: "flex-start",
    flex: 1,
    color: "#f1f5f9",
  },
  switchTitle: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#f1f5f9",
    marginBottom: "2px",
  },
  switchSubtitle: {
    fontSize: "12px",
    color: "rgba(203, 213, 225, 0.8)",
    lineHeight: "1.3",
  },
  switchButton: {
    width: "56px",
    height: "28px",
    borderRadius: "14px",
    border: "none",
    position: "relative",
    cursor: "pointer",
    transition: "all 0.3s ease",
    outline: "none",
    flexShrink: 0,
  },
  switchThumb: {
    width: "24px",
    height: "24px",
    borderRadius: "12px",
    position: "absolute",
    top: "2px",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
  },
  
  // Action section
  actionSection: {
    position: "relative",
    zIndex: 1,
    marginBottom: "20px",
  },
  primaryButton: {
    width: "100%",
    padding: "18px",
    background: "rgba(200, 16, 46, 0.2)",
    backdropFilter: "blur(10px)",
    color: "#f8fafc",
    border: "1px solid rgba(200, 16, 46, 0.45)",
    borderRadius: "14px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s ease",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.2)",
    ':hover': {
      background: "rgba(16, 185, 129, 0.25)",
      transform: "translateY(-2px)",
      boxShadow: "0 6px 20px rgba(0, 0, 0, 0.25)",
    },
  },
  buttonIcon: {
    display: "flex",
    alignItems: "center",
    opacity: 0.9,
  },
  buttonContent: {
    flex: 1,
    textAlign: "left",
  },
  buttonTitle: {
    display: "block",
    fontSize: "14px",
    fontWeight: "600",
    marginBottom: "2px",
  },
  buttonSubtitle: {
    display: "block",
    fontSize: "11px",
    opacity: 0.8,
    fontWeight: "400",
  },
  
  // Features grid
  featuresGrid: {
    position: "relative",
    zIndex: 1,
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "12px",
    marginBottom: "20px",
  },
  featureCard: {
    padding: "12px",
    background: "rgba(71, 85, 105, 0.3)",
    backdropFilter: "blur(10px)",
    borderRadius: "10px",
    border: "1px solid rgba(148, 163, 184, 0.2)",
    textAlign: "center",
    transition: "all 0.25s ease",
    cursor: "pointer",
    outline: "none",
    color: "inherit",
    fontFamily: "inherit",
    width: "100%",
  },
  feedbackBar: {
    position: "relative",
    zIndex: 1,
    marginBottom: "14px",
    padding: "8px 12px",
    borderRadius: "8px",
    background: "rgba(200, 16, 46, 0.18)",
    border: "1px solid rgba(200, 16, 46, 0.45)",
    color: "#f8fafc",
    fontSize: "11px",
    textAlign: "center",
    lineHeight: "1.35",
  },
  featureIcon: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    background: "rgba(200, 16, 46, 0.2)",
    margin: "0 auto 8px",
    color: "#f8fafc",
  },
  featureText: {
    textAlign: "center",
  },
  featureTitle: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#f1f5f9",
    marginBottom: "2px",
  },
  featureDesc: {
    fontSize: "10px",
    color: "rgba(203, 213, 225, 0.7)",
    fontWeight: "400",
  },
  
  // Footer
  footer: {
    position: "relative",
    zIndex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: "16px",
    borderTop: "1px solid rgba(148, 163, 184, 0.2)",
  },
  versionText: {
    fontSize: "11px",
    color: "rgba(203, 213, 225, 0.7)",
    fontWeight: "500",
  },
  footerIcons: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  footerLink: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    background: "rgba(71, 85, 105, 0.4)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(148, 163, 184, 0.3)",
    color: "#cbd5e1",
    textDecoration: "none",
    cursor: "pointer",
    transition: "all 0.3s ease",
  },
  tooltipContainer: {
    position: "relative",
  },
  
  // Allowed Sites section
  allowedSitesCard: {
    position: "relative",
    zIndex: 1,
    background: "rgba(30, 41, 59, 0.72)",
    backdropFilter: "blur(10px)",
    borderRadius: "14px",
    padding: "12px 14px",
    marginBottom: "14px",
    border: "1px solid rgba(148, 163, 184, 0.2)",
  },
  allowedSitesHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "8px",
    marginBottom: "8px",
  },
  allowedSitesTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    minWidth: 0,
  },
  allowedSitesTitle: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#f1f5f9",
  },
  allowedSitesCount: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#cbd5e1",
    background: "rgba(148, 163, 184, 0.2)",
    padding: "1px 6px",
    borderRadius: "10px",
  },
  currentSiteButton: {
    fontSize: "11px",
    fontWeight: "600",
    padding: "3px 8px",
    borderRadius: "8px",
    border: "1px solid transparent",
    cursor: "pointer",
    maxWidth: "155px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    transition: "all 0.2s ease",
  },
  currentSiteButtonAdd: {
    background: "rgba(56, 189, 248, 0.16)",
    color: "#7dd3fc",
    borderColor: "rgba(56, 189, 248, 0.35)",
  },
  currentSiteButtonRemove: {
    background: "rgba(200, 16, 46, 0.2)",
    color: "#fda4af",
    borderColor: "rgba(200, 16, 46, 0.45)",
  },
  addSiteForm: {
    display: "flex",
    gap: "6px",
    marginBottom: "8px",
  },
  addSiteInput: {
    flex: 1,
    minWidth: 0,
    background: "rgba(15, 23, 42, 0.75)",
    color: "#f8fafc",
    border: "1px solid rgba(148, 163, 184, 0.28)",
    borderRadius: "8px",
    padding: "6px 10px",
    fontSize: "12px",
    outline: "none",
  },
  addSiteButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "30px",
    height: "30px",
    borderRadius: "8px",
    border: "1px solid rgba(56, 189, 248, 0.4)",
    background: "rgba(56, 189, 248, 0.2)",
    color: "#e0f2fe",
    cursor: "pointer",
    flexShrink: 0,
  },
  allowedSitesList: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    maxHeight: "92px",
    overflowY: "auto",
  },
  allowedSiteRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "8px",
    padding: "5px 8px",
    borderRadius: "8px",
    background: "rgba(15, 23, 42, 0.55)",
    border: "1px solid rgba(148, 163, 184, 0.14)",
  },
  allowedSiteText: {
    fontSize: "12px",
    color: "#e2e8f0",
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  removeSiteButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "22px",
    height: "22px",
    borderRadius: "6px",
    border: "none",
    background: "rgba(200, 16, 46, 0.18)",
    color: "#fda4af",
    cursor: "pointer",
    flexShrink: 0,
  },
  allowedSitesEmpty: {
    fontSize: "11px",
    color: "rgba(203, 213, 225, 0.72)",
    lineHeight: "1.4",
    padding: "2px 2px",
  },

  // Loading state
  loading: {
    textAlign: "center",
    padding: "48px 24px",
    color: "rgba(203, 213, 225, 0.8)",
    fontSize: "14px",
    fontWeight: "500",
  },
};

const style = document.createElement('style');
style.textContent = `
  .primary-button:hover {
    background: rgba(200, 16, 46, 0.32) !important;
    transform: translateY(-2px) !important;
  }
  
  .feature-card:hover {
    transform: translateY(-2px) !important;
  }
  
  .feature-card-with-bg:hover {
    background: rgba(71, 85, 105, 0.4) !important;
  }
  
  .footer-link:hover {
    background-color: rgba(16, 185, 129, 0.2) !important;
    transform: scale(1.1) !important;
  }
  
  .tooltip-container {
    position: relative;
  }
  
  .tooltip {
    position: absolute;
    bottom: 100%;
    left: 50%;
    transform: translateX(-50%);
    margin-bottom: 8px;
    padding: 6px 10px;
    background: rgba(0, 0, 0, 0.9);
    color: white;
    font-size: 11px;
    font-weight: 500;
    border-radius: 6px;
    white-space: nowrap;
    opacity: 0;
    visibility: hidden;
    transition: all 0.2s ease;
    z-index: 1000;
    pointer-events: none;
    max-width: 180px;
    min-width: 100px;
    word-wrap: break-word;
    white-space: normal;
    text-align: center;
    line-height: 1.3;
    box-sizing: border-box;
  }
  
  .tooltip::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 4px solid transparent;
    border-top-color: rgba(0, 0, 0, 0.9);
  }
  
  .tooltip-container:hover .tooltip {
    opacity: 1;
    visibility: visible;
  }
  
  /* Ensure tooltip stays within popup bounds */
  .tooltip-container:first-child .tooltip {
    left: 0;
    transform: translateX(0);
  }
  
  .tooltip-container:last-child .tooltip {
    left: auto;
    right: 0;
    transform: translateX(0);
  }
  
  /* Center tooltip for middle icons with overflow protection */
  .tooltip-container:nth-child(2) .tooltip {
    left: 50%;
    transform: translateX(-50%);
    max-width: 160px;
  }
  
  /* Prevent right overflow for all tooltips */
  .tooltip {
    max-width: calc(100vw - 48px);
    box-sizing: border-box;
  }
  
  /* Specific positioning to prevent overflow */
  .footerIcons .tooltip-container:nth-child(2) .tooltip {
    right: 0;
    left: auto;
    transform: translateX(0);
    max-width: 160px;
  }
`;
document.head.appendChild(style);

const container = document.getElementById("popup-root");
const root = createRoot(container);
root.render(<Popup />);

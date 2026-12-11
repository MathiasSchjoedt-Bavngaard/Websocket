(function (global) {
  const SUPPORTED_LANGS = ["da", "en", "de", "fr"];
  const DEFAULT_LANG = "da";
  const STORAGE_KEY = "ws-site-lang";

  const COMMON_COPY = {
    da: {
      "nav.home": "Forside",
      "nav.features": "Funktioner",
      "nav.install": "Installation",
      "nav.security": "Sikkerhed",
      "nav.securityReport": "Sikkerhedsrapport",
      "nav.browserParity": "Browser-paritet",
      "nav.privacy": "Privatliv",
      "nav.privacyPolicy": "Privatlivspolitik",
      "nav.backHome": "← Tilbage til forsiden",
      "lang.ariaLabel": "Vælg sprog",
    },
    en: {
      "nav.home": "Home",
      "nav.features": "Features",
      "nav.install": "Install",
      "nav.security": "Security",
      "nav.securityReport": "Security Report",
      "nav.browserParity": "Browser Parity",
      "nav.privacy": "Privacy",
      "nav.privacyPolicy": "Privacy Policy",
      "nav.backHome": "← Back to home",
      "lang.ariaLabel": "Select language",
    },
    de: {
      "nav.home": "Startseite",
      "nav.features": "Funktionen",
      "nav.install": "Installation",
      "nav.security": "Sicherheit",
      "nav.securityReport": "Sicherheitsbericht",
      "nav.browserParity": "Browser-Parität",
      "nav.privacy": "Datenschutz",
      "nav.privacyPolicy": "Datenschutzerklärung",
      "nav.backHome": "← Zurück zur Startseite",
      "lang.ariaLabel": "Sprache wählen",
    },
    fr: {
      "nav.home": "Accueil",
      "nav.features": "Fonctionnalités",
      "nav.install": "Installation",
      "nav.security": "Sécurité",
      "nav.securityReport": "Rapport de sécurité",
      "nav.browserParity": "Parité navigateur",
      "nav.privacy": "Confidentialité",
      "nav.privacyPolicy": "Politique de confidentialité",
      "nav.backHome": "← Retour à l'accueil",
      "lang.ariaLabel": "Choisir la langue",
    },
  };

  function normalizeLang(raw) {
    if (!raw || typeof raw !== "string") return null;
    const cleaned = raw.trim().toLowerCase().replace("_", "-");
    if (SUPPORTED_LANGS.includes(cleaned)) return cleaned;
    const base = cleaned.split("-")[0];
    if (SUPPORTED_LANGS.includes(base)) return base;
    return null;
  }

  function getQueryLang(search) {
    try {
      const params = new URLSearchParams(search !== undefined ? search : window.location.search);
      return normalizeLang(params.get("lang"));
    } catch (_) {
      return null;
    }
  }

  function getStoredLang() {
    try {
      return normalizeLang(window.localStorage.getItem(STORAGE_KEY));
    } catch (_) {
      return null;
    }
  }

  function saveStoredLang(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {
      // Ignore storage errors in restricted browsing modes
    }
  }

  function getBrowserLang() {
    try {
      const candidates = Array.isArray(navigator.languages) && navigator.languages.length
        ? navigator.languages
        : [navigator.language];
      for (const candidate of candidates) {
        const match = normalizeLang(candidate);
        if (match) return match;
      }
    } catch (_) {
      // Ignore
    }
    return null;
  }

  function detectInitialLang() {
    return getQueryLang() || getStoredLang() || getBrowserLang() || DEFAULT_LANG;
  }

  function syncUrlLang(lang) {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get("lang") === lang) return;
      url.searchParams.set("lang", lang);
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (_) {
      // Ignore history API errors (e.g. file:// origins)
    }
  }

  function updateInternalLinks(lang) {
    const internalPaths = new Set([
      "/",
      "/index.html",
      "/features",
      "/features.html",
      "/privacy",
      "/privacy.html",
      "/security",
      "/security.html",
      "/browser-parity",
      "/browser-parity.html",
    ]);

    document.querySelectorAll("a[href]").forEach((anchor) => {
      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("javascript:")) {
        return;
      }

      try {
        const parsed = new URL(rawHref, window.location.origin);
        if (parsed.origin !== window.location.origin) return;
        const isFeatureSubpage = parsed.pathname.startsWith("/features/");
        if (!internalPaths.has(parsed.pathname) && !isFeatureSubpage) return;
        parsed.searchParams.set("lang", lang);
        anchor.setAttribute("href", parsed.pathname + parsed.search + parsed.hash);
      } catch (_) {
        // Leave non-standard hrefs untouched
      }
    });
  }

  let currentLang = DEFAULT_LANG;
  let pageCopy = null;
  let pageMeta = null;
  const listeners = new Set();

  function applyLanguage(lang, options) {
    const opts = options || {};
    const normalized = normalizeLang(lang) || DEFAULT_LANG;
    currentLang = normalized;

    document.documentElement.lang = normalized;
    document.documentElement.setAttribute("data-active-lang", normalized);

    if (opts.persist !== false) {
      saveStoredLang(normalized);
    }

    if (opts.updateUrl) {
      syncUrlLang(normalized);
    }

    const commonDict = COMMON_COPY[normalized] || COMMON_COPY[DEFAULT_LANG];
    const specificDict = (pageCopy && (pageCopy[normalized] || pageCopy[DEFAULT_LANG])) || {};
    const merged = Object.assign({}, commonDict, specificDict);

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (Object.prototype.hasOwnProperty.call(merged, key)) {
        el.textContent = merged[key];
      }
    });

    const toggle = document.querySelector(".lang-toggle");
    if (toggle && merged["lang.ariaLabel"]) {
      toggle.setAttribute("aria-label", merged["lang.ariaLabel"]);
    }

    document.querySelectorAll(".lang-btn[data-lang]").forEach((btn) => {
      const isActive = btn.getAttribute("data-lang") === normalized;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    if (pageMeta) {
      const meta = pageMeta[normalized] || pageMeta[DEFAULT_LANG];
      if (meta) {
        if (meta.title) document.title = meta.title;
        if (meta.description) {
          const descEl = document.querySelector('meta[name="description"]');
          if (descEl) descEl.setAttribute("content", meta.description);
        }
      }
    }

    updateInternalLinks(normalized);

    listeners.forEach((fn) => {
      try {
        fn(normalized);
      } catch (_) {
        // Ignore listener errors
      }
    });

    return normalized;
  }

  function init(options) {
    const opts = options || {};
    if (opts.copy) pageCopy = opts.copy;
    if (opts.meta) pageMeta = opts.meta;
    if (typeof opts.onChange === "function") listeners.add(opts.onChange);

    document.querySelectorAll(".lang-btn[data-lang]").forEach((btn) => {
      if (btn.dataset.i18nBound === "true") return;
      btn.dataset.i18nBound = "true";
      btn.addEventListener("click", () => {
        applyLanguage(btn.getAttribute("data-lang"), { updateUrl: true, persist: true });
      });
    });

    const queryLang = getQueryLang();
    const initialLang = detectInitialLang();
    applyLanguage(initialLang, {
      updateUrl: Boolean(queryLang),
      persist: Boolean(queryLang),
    });

    return initialLang;
  }

  const api = {
    SUPPORTED_LANGS,
    DEFAULT_LANG,
    COMMON_COPY,
    normalizeLang,
    getQueryLang,
    detectInitialLang,
    getLang: function () {
      return currentLang;
    },
    setLang: function (lang, options) {
      return applyLanguage(lang, Object.assign({ updateUrl: true, persist: true }, options));
    },
    init,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.SiteI18n = api;
})(typeof window !== "undefined" ? window : globalThis);

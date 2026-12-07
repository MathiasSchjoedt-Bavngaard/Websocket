// Utility for normalizing and matching allowed site entries (fail-closed by default)

/**
 * Normalize a user-provided site entry (URL, host:port, hostname, or *.domain.tld)
 * into a canonical lowercase pattern, or return null if invalid.
 * @param {string} input
 * @returns {string|null}
 */
export function normalizeSitePattern(input) {
  if (typeof input !== "string") return null;
  let value = input.trim().toLowerCase();
  if (!value) return null;

  // Handle wildcard prefix like *.example.com or *://*.example.com/*
  value = value.replace(/^\*:\/\//, "");

  if (value.startsWith("*.")) {
    const rest = value.slice(2).split("/")[0].trim();
    if (!rest || rest.includes("*") || rest.includes(" ")) return null;
    // Validate domain syntax via URL parser
    try {
      const parsed = new URL(`https://${rest}`);
      if (!parsed.hostname || parsed.hostname.includes("..")) return null;
      return `*.${parsed.hostname}${parsed.port ? `:${parsed.port}` : ""}`;
    } catch {
      return null;
    }
  }

  // Strip path/query/hash if user pasted a full URL or host/path
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    if (!parsed.hostname || parsed.hostname.includes("*") || parsed.hostname.includes("..")) {
      return null;
    }
    return parsed.port ? `${parsed.hostname}:${parsed.port}` : parsed.hostname;
  } catch {
    return null;
  }
}

/**
 * Extract the canonical host pattern (hostname or hostname:port) from an HTTP(S) tab URL.
 * Returns null for non-HTTP(S) URLs (chrome://, edge://, about:, file://, etc.).
 * @param {string} url
 * @returns {string|null}
 */
export function getHostFromUrl(url) {
  if (typeof url !== "string") return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    const hostname = parsed.hostname.toLowerCase();
    return parsed.port ? `${hostname}:${parsed.port}` : hostname;
  } catch {
    return null;
  }
}

/**
 * Check whether a page URL is permitted by the allowed-sites list.
 * Fail-closed: returns false when allowedSites is empty or not an array.
 * @param {string} url
 * @param {string[]} allowedSites
 * @returns {boolean}
 */
export function isUrlAllowed(url, allowedSites) {
  if (!Array.isArray(allowedSites) || allowedSites.length === 0) {
    return false;
  }

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return false;
  }

  const hostname = parsed.hostname.toLowerCase();
  const hostWithPort = parsed.port ? `${hostname}:${parsed.port}` : hostname;

  for (const rawEntry of allowedSites) {
    const pattern = normalizeSitePattern(rawEntry);
    if (!pattern) continue;

    if (pattern.startsWith("*.")) {
      const base = pattern.slice(2);
      const colonIdx = base.lastIndexOf(":");
      const baseHost = colonIdx !== -1 ? base.slice(0, colonIdx) : base;
      const basePort = colonIdx !== -1 ? base.slice(colonIdx + 1) : "";

      if (basePort && parsed.port !== basePort) continue;
      if (hostname.endsWith(`.${baseHost}`) && hostname.length > baseHost.length + 1) {
        return true;
      }
      continue;
    }

    // Exact match with explicit port (e.g. localhost:3000)
    if (pattern.includes(":")) {
      if (hostWithPort === pattern) return true;
    } else {
      // Hostname match (any port)
      if (hostname === pattern) return true;
    }
  }

  return false;
}

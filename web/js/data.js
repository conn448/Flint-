/* Kilbride Systems — shared data helpers used by both index and site pages. */

const Kilbride = (() => {

  /** Root-relative path to /data — both web pages live one level below repo root. */
  const DATA_ROOT = "../data";

  async function fetchJSON(path) {
    const res = await fetch(path, { cache: "no-store" });
    if (!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`);
    return res.json();
  }

  async function loadIndex() {
    return fetchJSON(`${DATA_ROOT}/index.json`);
  }

  async function loadSite(id) {
    return fetchJSON(`${DATA_ROOT}/sites/${id}.json`);
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * A status string may legitimately name more than one confidence category
   * at once (e.g. "VERIFIED (permission) / DEVELOPER CLAIM (investment and
   * jobs figures)"). Rather than force a single label, detect every category
   * named in the string and render one badge per category — the raw text is
   * always shown alongside, so nothing is ever lost to a simplification.
   */
  const CATEGORY_ORDER = [
    ["conflicting", /CONFLICTING/i],
    ["unknown", /UNKNOWN/i],
    ["derived", /DERIVED/i],
    ["developer_claim", /DEVELOPER CLAIM/i],
    ["secondary", /SECONDARY/i],
    ["verified", /VERIFIED/i],
  ];

  const CATEGORY_LABEL = {
    verified: "Verified",
    developer_claim: "Developer claim",
    secondary: "Secondary source",
    conflicting: "Conflicting sources",
    derived: "Derived by Kilbride",
    unknown: "Unknown",
    other: "Unclassified",
  };

  function detectCategories(status) {
    if (!status || !String(status).trim()) return ["unknown"];
    const found = [];
    for (const [key, re] of CATEGORY_ORDER) {
      if (re.test(status)) found.push(key);
    }
    return found.length ? found : ["other"];
  }

  function badgeRowHtml(status) {
    const cats = detectCategories(status);
    return `<div class="badge-row">${cats
      .map((c) => `<span class="badge badge-${c}">${CATEGORY_LABEL[c] || c}</span>`)
      .join("")}</div>`;
  }

  /** Renders a fact/status/source triple used throughout the schema. */
  function factItemHtml(fact, status, source) {
    const src = source ? `<div class="fact-source">Source: ${escapeHtml(source)}</div>` : "";
    return `<div class="fact-item">
      ${badgeRowHtml(status)}
      <div class="fact-text">${escapeHtml(fact)}</div>
      ${status ? `<div class="fact-source">Status: ${escapeHtml(status)}</div>` : ""}
      ${src}
    </div>`;
  }

  return {
    DATA_ROOT,
    fetchJSON,
    loadIndex,
    loadSite,
    escapeHtml,
    detectCategories,
    CATEGORY_LABEL,
    badgeRowHtml,
    factItemHtml,
  };
})();

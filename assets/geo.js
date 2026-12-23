/* MDHUB GEO / first-party attribution.
   - Captures campaign + AI-assistant attribution (UTM, referrer host, landing path) in sessionStorage.
   - Passes attribution to app.mdhub.md workspace links so signup and billing can attribute the source.
   - No cookies, no cross-site tracking. Optional GA4: set GA4_ID below to a G-XXXXXXXXXX measurement ID. */
(function () {
  var GA4_ID = ""; // Optional: paste your GA4 measurement ID (G-XXXXXXXXXX) to enable Google Analytics 4.
  var KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
  var STORE_KEY = "mdhub_geo_attr";

  function clean(v, max) {
    return String(v == null ? "" : v).trim().slice(0, max || 160);
  }
  function readStore() {
    try {
      return JSON.parse(sessionStorage.getItem(STORE_KEY) || "{}") || {};
    } catch (e) {
      return {};
    }
  }
  function writeStore(data) {
    try {
      if (data && Object.keys(data).length) sessionStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (e) {}
  }
  function hostOf(url) {
    try {
      return new URL(url, location.href).hostname.replace(/^www\./i, "").toLowerCase();
    } catch (e) {
      return "";
    }
  }
  function detectAi(source, refHost) {
    var s = String(source || "") + " " + String(refHost || "");
    if (/chatgpt\.com|chat\.openai\.com|openai\.com/i.test(s)) return "chatgpt";
    if (/perplexity\.ai/i.test(s)) return "perplexity";
    if (/copilot\.microsoft\.com/i.test(s)) return "copilot";
    if (/gemini\.google\.com|bard\.google\.com/i.test(s)) return "gemini";
    if (/claude\.ai|anthropic\.com/i.test(s)) return "claude";
    return "";
  }

  var params = {};
  var hasUrlAttribution = false;
  try {
    var sp = new URLSearchParams(location.search);
    KEYS.forEach(function (k) {
      var v = sp.get(k);
      if (v) {
        params[k] = clean(v);
        hasUrlAttribution = true;
      }
    });
    if (sp.get("ai_source")) {
      params.ai_source = clean(sp.get("ai_source"), 40);
      hasUrlAttribution = true;
    }
    if (sp.get("geo_landing")) params.landing_path = clean(sp.get("geo_landing"), 200);
  } catch (e) {}

  var ref = document.referrer || "";
  var refHost = ref ? hostOf(ref) : "";
  var selfHost = hostOf(location.href);
  var externalRef = refHost && refHost !== selfHost ? refHost : "";
  var stored = readStore();
  var attr = hasUrlAttribution ? params : stored;

  if (externalRef && !attr.utm_source) {
    attr.utm_source = externalRef;
    if (!attr.utm_medium) attr.utm_medium = detectAi("", externalRef) ? "ai" : "referral";
  }
  if (!attr.ai_source) {
    var ai = detectAi(attr.utm_source, externalRef);
    if (ai) attr.ai_source = ai;
  }
  if (!attr.landing_path && !stored.landing_path) attr.landing_path = clean(location.pathname, 200);
  if (externalRef && !attr.referrer) attr.referrer = clean(ref, 300);
  if (hasUrlAttribution || !stored.utm_source) writeStore(attr);

  function decorateWorkspaceLinks() {
    var current = readStore() || {};
    var siteLang = String(document.documentElement.lang || "").toLowerCase().indexOf("zh") === 0 || location.pathname.indexOf("/zh/") === 0 ? "zh" : "en";
    var links = document.querySelectorAll('a[href*="app.mdhub.md/workspace"]');
    for (var i = 0; i < links.length; i++) {
      try {
        var u = new URL(links[i].href, location.href);
        if (u.hostname !== "app.mdhub.md") continue;
        if (!u.searchParams.has("lang")) u.searchParams.set("lang", siteLang);
        KEYS.forEach(function (k) {
          if (current[k] && !u.searchParams.has(k)) u.searchParams.set(k, current[k]);
        });
        if (current.ai_source && !u.searchParams.has("ai_source")) u.searchParams.set("ai_source", current.ai_source);
        if (current.landing_path && !u.searchParams.has("geo_landing")) u.searchParams.set("geo_landing", current.landing_path);
        links[i].href = u.toString();
      } catch (e) {}
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", decorateWorkspaceLinks);
  else decorateWorkspaceLinks();

  if (GA4_ID && /^G-[A-Z0-9]{6,}$/i.test(GA4_ID)) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", GA4_ID, { anonymize_ip: true });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA4_ID);
    document.head.appendChild(s);
    document.addEventListener(
      "click",
      function (ev) {
        var a = ev.target && ev.target.closest ? ev.target.closest('a[href*="app.mdhub.md/workspace"]') : null;
        if (!a) return;
        var current = readStore();
        window.gtag("event", "start_trial_click", {
          link_url: a.href,
          utm_source: current.utm_source || "",
          ai_source: current.ai_source || "",
        });
      },
      true
    );
  }
})();

/* =======================================================================
   /nav.js — single source of truth for the site nav.

   Drops in as <script src="/nav.js"></script> after <body>.
   Injects the canonical header, lights up the active link, and wires
   the mobile hamburger. No external deps. Works at any URL depth
   because every nav link is an absolute path.
   ======================================================================= */
(function () {
  "use strict";

  var NAV_ITEMS = [
    { href: "/tools/",                 label: "Tools" },
    { href: "/apps/",                  label: "Apps" },
    { href: "/pricing.html",           label: "Pricing" },
    { href: "/learn/why-local.html",   label: "Why Local?" },
    { href: "/productivity-tips.html", label: "Blog" }
  ];

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function isActive(href) {
    var path = location.pathname;
    // Normalise trailing index.html and trailing slashes for comparison
    var normPath = path.replace(/\/index\.html$/, "/");
    var normHref = href.replace(/\/index\.html$/, "/");
    if (normPath === normHref) return true;
    // Treat /tools/* as Tools-active
    if (normHref === "/tools/" && normPath.indexOf("/tools/") === 0) return true;
    // Same for /apps/* now that the app pages are directory-style
    if (normHref === "/apps/" && normPath.indexOf("/apps/") === 0) return true;
    return false;
  }

  // Language switch. On a /zh-hk/ page it offers English; everywhere else it
  // offers the Traditional Chinese section. Kept out of NAV_ITEMS because the
  // target flips with the current path.
  function langLink() {
    var onZh = location.pathname.indexOf("/zh-hk/") === 0;
    var href = onZh ? "/apps/" : "/zh-hk/";
    var label = onZh ? "English" : "中文";
    var lang = onZh ? "en" : "zh-Hant-HK";
    return '<a href="' + href + '" hreflang="' + lang + '" lang="' + lang +
           '" rel="alternate">' + label + '</a>';
  }

  function buildNav() {
    var links = NAV_ITEMS.map(function (it) {
      var active = isActive(it.href);
      return '<a href="' + it.href + '"' +
             (active ? ' aria-current="page" class="active"' : '') +
             '>' + escapeHtml(it.label) + '</a>';
    }).join("") + langLink();

    return (
      '<header class="site-header" id="ttSiteHeader">' +
        '<div class="site-header-inner">' +
          '<a class="site-brand" href="/">Today\'s Tasks</a>' +
          '<button class="nav-toggle" type="button" aria-label="Toggle navigation" aria-expanded="false" aria-controls="primary-nav">' +
            '<span class="nav-toggle-bar"></span>' +
            '<span class="nav-toggle-bar"></span>' +
            '<span class="nav-toggle-bar"></span>' +
          '</button>' +
          '<nav class="site-nav" id="primary-nav" aria-label="Primary">' +
            links +
          '</nav>' +
          '<a class="site-cta" href="/tools/">Open Tools</a>' +
        '</div>' +
      '</header>'
    );
  }

  function buildFooter() {
    return (
      '<footer class="site-footer-v2" role="contentinfo">' +
        '<div class="site-footer-v2-grid">' +
          '<div>' +
            '<div class="site-footer-v2-col-title">Products</div>' +
            '<div class="site-footer-v2-links">' +
              '<a href="/tools/">Privacy Tools</a>' +
              '<a href="/apps/">44 App Profiles</a>' +
              '<a href="/zh-hk/" hreflang="zh-Hant-HK" lang="zh-Hant-HK">香港應用（中文）</a>' +
              '<a href="/pricing.html">Pricing</a>' +
              '<a href="/todo.html">Today\'s Tasks To-Do</a>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<div class="site-footer-v2-col-title">Learn</div>' +
            '<div class="site-footer-v2-links">' +
              '<a href="/learn/why-local.html">Why browser-only?</a>' +
              '<a href="/tools/us/">US salary guides</a>' +
              '<a href="/tools/eu/">EU VAT refund guides</a>' +
              '<a href="/compare/">Comparisons</a>' +
              '<a href="/productivity-tips.html">Blog</a>' +
              '<a href="/about.html">About</a>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<div class="site-footer-v2-col-title">Trust</div>' +
            '<div class="site-footer-v2-links">' +
              '<a href="/privacy.html">Privacy Policy</a>' +
              '<a href="/terms.html">Terms of Service</a>' +
              '<a href="/contact.html">Contact</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="site-footer-v2-bottom">' +
          '<div class="site-footer-v2-trustline">0 bytes uploaded · 0 accounts needed · 0 third parties on tool pages</div>' +
          '<div>© ' + (new Date()).getFullYear() + ' Today\'s Tasks · Built by one independent developer · Hong Kong</div>' +
        '</div>' +
      '</footer>'
    );
  }

  function mount() {
    // Avoid double-mount: if any existing .site-header is present, replace it.
    var existing = document.querySelector("header.site-header,header.site-nav");
    var wrap = document.createElement("div");
    wrap.innerHTML = buildNav();
    var header = wrap.firstElementChild;

    if (existing) {
      existing.parentNode.replaceChild(header, existing);
    } else {
      document.body.insertBefore(header, document.body.firstChild);
    }

    // Every page also ships a plain <nav id="static-footer-links"> in its HTML.
    // That block exists for the first crawl pass, which does not run this file:
    // without it, pages whose only inbound link is generated here (terms.html
    // was the clearest case, 0 static inbound links against privacy.html's 103)
    // look like orphans to a crawler reading raw HTML. Once the rich footer is
    // mounted the plain one is redundant on screen, so it is removed rather
    // than left to render as a second footer underneath the first.
    var staticLinks = document.getElementById("static-footer-links");

    // Inject the structured footer — replaces legacy .footer / .footer-secondary
    // blocks on every page automatically. Skip if already present (idempotent).
    if (!document.querySelector("footer.site-footer-v2")) {
      var fwrap = document.createElement("div");
      fwrap.innerHTML = buildFooter();
      var footer = fwrap.firstElementChild;
      // Hide any legacy single-line footer to avoid duplicate copyright lines
      document.querySelectorAll("footer.footer, footer.site-foot, .footer-secondary").forEach(function (el) {
        el.style.display = "none";
      });
      document.body.appendChild(footer);
    }

    // Remove the crawl-pass block only after a real footer is on the page, so a
    // failure above can never leave the page with no site links at all.
    if (staticLinks && document.querySelector("footer.site-footer-v2")) {
      staticLinks.parentNode.removeChild(staticLinks);
    }

    // No fallback styles — every page loads /style.css which already
    // styles .site-header / .site-nav / .site-brand / .site-cta / .nav-toggle.
    // Injecting our own would override the canonical look (background blur,
    // centred nav, accent CTA, etc.) and is the root cause of the visual
    // drift between /tools/ and the rest of the site.

    // Hamburger toggle
    var toggle = header.querySelector(".nav-toggle");
    toggle.addEventListener("click", function () {
      var open = header.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    // Close menu when an in-nav link is clicked (mobile UX)
    header.querySelectorAll(".site-nav a").forEach(function (a) {
      a.addEventListener("click", function () {
        header.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });

    // Close on outside-click (mobile)
    document.addEventListener("click", function (e) {
      if (!header.contains(e.target)) {
        header.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    // ESC closes mobile menu
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        header.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();

(function () {
  "use strict";

  var D = window.LR_DOCS;
  if (!D) return;

  var ICONS = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m20 6-11 11-5-5"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    tip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2Z"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/></svg>',
    danger: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/></svg>',
    arrowL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    arrowR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
    whale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 15c2-4 4-6 7-6 2 0 3 1 4 3"/><path d="M13 12c3 0 5 1 6 4"/><path d="M19 16c1 0 2-1 3-2"/><path d="M4 19c1.5 1 3 1.2 5 .8"/><circle cx="8" cy="11" r=".7" fill="currentColor" stroke="none"/></svg>'
  };

  var page = document.body.getAttribute("data-page");
  var idx = D.order.indexOf(page);

  /* ---------------------------------------------------------- theme */
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    var b = document.querySelector("[data-theme-btn]");
    if (b) b.innerHTML = t === "dark" ? ICONS.sun : ICONS.moon;
  }
  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem("lr-theme"); } catch (e) {}
    var pref = saved || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    applyTheme(pref);
  }
  initTheme();

  /* ---------------------------------------------------------- header */
  function buildHeader() {
    var header = document.querySelector(".topbar");
    if (!header) return;
    header.innerHTML =
      '<button class="icon-btn menu-btn" data-menu aria-label="Toggle navigation" aria-expanded="false">' + ICONS.menu + "</button>" +
      '<a class="brand" href="index.html">' +
        '<span class="brand-mark">' + ICONS.whale + "</span>" +
        '<span class="brand-text"><span>' + D.title + "</span>" +
        '<span class="brand-sub">' + D.subtitle + "</span></span>" +
        '<span class="version-pill">' + D.version + "</span>" +
      "</a>" +
      '<div class="topbar-spacer"></div>' +
      '<div class="search">' +
        '<div class="search-box">' + ICONS.search +
          '<input type="search" id="doc-search" placeholder="Search docs\u2026" autocomplete="off" spellcheck="false" aria-label="Search documentation">' +
          '<span class="search-kbd">Ctrl K</span>' +
        "</div>" +
        '<div class="search-results" id="search-results" role="listbox"></div>' +
      "</div>" +
      '<button class="icon-btn" data-theme-btn aria-label="Toggle theme"></button>';
    applyTheme(document.documentElement.getAttribute("data-theme") || "light");
  }

  /* ---------------------------------------------------------- sidebar */
  function buildSidebar() {
    var side = document.querySelector(".sidebar");
    if (!side) return;
    var groups = {};
    var order = [];
    D.order.forEach(function (key) {
      var p = D.pages[key];
      if (!groups[p.group]) { groups[p.group] = []; order.push(p.group); }
      groups[p.group].push(key);
    });

    var html = "";
    order.forEach(function (g) {
      html += '<div class="nav-group"><div class="nav-group-label">' + g + "</div><ul class=\"nav-list\">";
      groups[g].forEach(function (key) {
        var p = D.pages[key];
        var num = String(D.order.indexOf(key) + 1).padStart(2, "0");
        html += '<li><a class="nav-link' + (key === page ? " active" : "") + '" href="' + p.file + '"' +
          (key === page ? ' aria-current="page"' : "") + ">" +
          '<span class="nav-num">' + num + "</span><span>" + p.title + "</span></a></li>";
      });
      html += "</ul></div>";
    });
    side.innerHTML = html;
  }

  /* ---------------------------------------------------------- main content wrappers */
  function enhanceContent() {
    var content = document.querySelector(".content");
    if (!content) return;

    // Breadcrumbs
    if (!content.querySelector(".breadcrumbs")) {
      var p = D.pages[page];
      if (p) {
        var crumb = document.createElement("nav");
        crumb.className = "breadcrumbs";
        crumb.setAttribute("aria-label", "Breadcrumb");
        crumb.innerHTML = '<a href="index.html">Docs</a><span class="sep">/</span>' +
          "<span>" + p.group + "</span><span class=\"sep\">/</span>" +
          '<span class="current">' + p.title + "</span>";
        content.insertBefore(crumb, content.firstChild);
      }
    }

    var article = content.querySelector("article") || content;

    // Table wrappers
    article.querySelectorAll("table").forEach(function (t) {
      if (t.parentElement.classList.contains("table-wrap")) return;
      var w = document.createElement("div");
      w.className = "table-wrap";
      t.parentNode.insertBefore(w, t);
      w.appendChild(t);
    });

    // Code copy buttons
    article.querySelectorAll("pre").forEach(function (pre) {
      if (pre.parentElement.classList.contains("code-wrap")) return;
      var wrap = document.createElement("div");
      wrap.className = "code-wrap";
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);
      var btn = document.createElement("button");
      btn.className = "copy-btn";
      btn.type = "button";
      btn.innerHTML = ICONS.copy + "<span>Copy</span>";
      btn.addEventListener("click", function () {
        var text = pre.querySelector("code") ? pre.querySelector("code").innerText : pre.innerText;
        copyText(text.replace(/\u00a0/g, " ")).then(function () {
          btn.classList.add("copied");
          btn.innerHTML = ICONS.check + "<span>Copied</span>";
          setTimeout(function () {
            btn.classList.remove("copied");
            btn.innerHTML = ICONS.copy + "<span>Copy</span>";
          }, 1600);
        });
      });
      wrap.appendChild(btn);
    });

    // Callout icons
    var iconFor = { note: ICONS.info, tip: ICONS.tip, warning: ICONS.warn, danger: ICONS.danger };
    article.querySelectorAll(".callout").forEach(function (c) {
      var kind = ["note", "tip", "warning", "danger"].filter(function (k) { return c.classList.contains(k); })[0];
      if (!kind) return;
      // Only a *direct* child SVG counts as the callout icon. A copy button nested
      // inside a <pre> must not be mistaken for it, or the grid loses its first cell.
      var first = c.firstElementChild;
      if (first && first.tagName.toLowerCase() === "svg") return;
      var span = document.createElement("span");
      span.innerHTML = iconFor[kind];
      c.insertBefore(span.firstElementChild, c.firstChild);
    });

    // Heading anchors
    article.querySelectorAll("h2[id], h3[id]").forEach(function (h) {
      if (h.querySelector(".anchor")) return;
      var a = document.createElement("a");
      a.className = "anchor";
      a.href = "#" + h.id;
      a.setAttribute("aria-label", "Link to this section");
      a.textContent = "#";
      h.appendChild(a);
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext !== false) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ---------------------------------------------------------- toc */
  var tocLinks = [];
  function buildToc() {
    var toc = document.querySelector(".toc");
    var article = document.querySelector(".content article");
    if (!toc || !article) return;
    var heads = article.querySelectorAll("h2[id]");
    if (!heads.length) { toc.innerHTML = ""; return; }
    var html = '<div class="toc-label">On this page</div><ul>';
    heads.forEach(function (h) {
      html += '<li><a href="#' + h.id + '" class="toc-h2">' + escapeHtml(h.textContent.replace(/#$/, "").trim()) + "</a></li>";
      var next = h.nextElementSibling;
      while (next && next.tagName !== "H2") {
        if (next.tagName === "H3" && next.id) {
          html += '<li><a href="#' + next.id + '" class="toc-h3">' + escapeHtml(next.textContent.replace(/#$/, "").trim()) + "</a></li>";
        }
        next = next.nextElementSibling;
      }
    });
    html += "</ul>";
    toc.innerHTML = html;
    tocLinks = Array.prototype.slice.call(toc.querySelectorAll("a"));
  }

  function initScrollSpy() {
    var article = document.querySelector(".content article");
    if (!article) return;
    var heads = Array.prototype.slice.call(article.querySelectorAll("h2[id], h3[id]"));
    if (!heads.length || !tocLinks.length) return;
    var visible = new Set();

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) visible.add(e.target.id); else visible.delete(e.target.id);
      });
      var activeId = null;
      for (var i = 0; i < heads.length; i++) {
        if (visible.has(heads[i].id)) { activeId = heads[i].id; break; }
      }
      if (!activeId) {
        for (var j = heads.length - 1; j >= 0; j--) {
          if (heads[j].getBoundingClientRect().top < 140) { activeId = heads[j].id; break; }
        }
      }
      tocLinks.forEach(function (a) {
        a.classList.toggle("active", a.getAttribute("href") === "#" + activeId);
      });
    }, { rootMargin: "-64px 0px -68% 0px", threshold: 0 });

    heads.forEach(function (h) { obs.observe(h); });
  }

  /* ---------------------------------------------------------- pager */
  function buildPager() {
    var content = document.querySelector(".content");
    if (!content || idx < 0) return;
    var prev = idx > 0 ? D.order[idx - 1] : null;
    var next = idx < D.order.length - 1 ? D.order[idx + 1] : null;
    var html = '<nav class="pager" aria-label="Page navigation">';
    if (prev) {
      html += '<a class="prev" href="' + D.pages[prev].file + '"><span class="pager-dir">' + ICONS.arrowL + " Previous</span>" +
        '<span class="pager-title">' + D.pages[prev].title + "</span></a>";
    }
    if (next) {
      html += '<a class="next" href="' + D.pages[next].file + '"><span class="pager-dir">Next ' + ICONS.arrowR + "</span>" +
        '<span class="pager-title">' + D.pages[next].title + "</span></a>";
    }
    html += "</nav>";
    content.insertAdjacentHTML("beforeend", html);
  }

  /* ---------------------------------------------------------- search */
  function initSearch() {
    var input = document.getElementById("doc-search");
    var box = document.getElementById("search-results");
    if (!input || !box) return;

    var entries = D.order.map(function (key) {
      var p = D.pages[key];
      return {
        key: key, file: p.file, title: p.title, group: p.group, desc: p.desc,
        hay: (p.title + " " + p.group + " " + p.desc + " " + (p.keywords || "") + " " + (p.sections || []).join(" ")).toLowerCase(),
        sections: p.sections || []
      };
    });

    var active = -1;

    function render(q) {
      box.innerHTML = "";
      active = -1;
      var query = q.trim().toLowerCase();
      if (!query) { box.classList.remove("open"); return; }
      var terms = query.split(/\s+/);
      var hits = entries.filter(function (e) {
        return terms.every(function (t) { return e.hay.indexOf(t) !== -1; });
      }).slice(0, 8);

      if (!hits.length) {
        box.innerHTML = '<div class="search-empty">No results for &ldquo;' + escapeHtml(q) + "&rdquo;</div>";
        box.classList.add("open");
        return;
      }
      hits.forEach(function (h, i) {
        var a = document.createElement("a");
        a.className = "search-hit";
        a.href = h.file;
        a.dataset.i = i;
        var matchedSection = h.sections.filter(function (s) { return s.toLowerCase().indexOf(terms[0]) !== -1; })[0];
        a.innerHTML = '<div class="hit-title">' + highlight(h.title, terms) + "</div>" +
          '<div class="hit-crumb">' + h.group + (matchedSection ? " \u00b7 " + highlight(matchedSection, terms) : "") + "</div>";
        box.appendChild(a);
      });
      box.classList.add("open");
    }

    function highlight(text, terms) {
      var out = escapeHtml(text);
      terms.forEach(function (t) {
        if (!t) return;
        var re = new RegExp("(" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
        out = out.replace(re, "<mark>$1</mark>");
      });
      return out;
    }

    input.addEventListener("input", function () { render(input.value); });
    input.addEventListener("focus", function () { if (input.value.trim()) render(input.value); });

    input.addEventListener("keydown", function (e) {
      var items = box.querySelectorAll(".search-hit");
      if (e.key === "ArrowDown") {
        e.preventDefault(); active = Math.min(active + 1, items.length - 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault(); active = Math.max(active - 1, 0);
      } else if (e.key === "Enter") {
        if (active >= 0 && items[active]) { window.location.href = items[active].href; return; }
        if (items[0]) window.location.href = items[0].href;
        return;
      } else if (e.key === "Escape") {
        box.classList.remove("open"); input.blur(); return;
      } else { return; }
      items.forEach(function (it, i) { it.classList.toggle("active", i === active); });
      if (items[active]) items[active].scrollIntoView({ block: "nearest" });
    });

    document.addEventListener("click", function (e) {
      if (!e.target.closest(".search")) box.classList.remove("open");
    });

    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault(); input.focus(); input.select();
      }
      if (e.key === "/" && document.activeElement !== input && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
        e.preventDefault(); input.focus();
      }
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------------------------------------------------------- chrome events */
  function initChrome() {
    var themeBtn = document.querySelector("[data-theme-btn]");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(cur);
        try { localStorage.setItem("lr-theme", cur); } catch (e) {}
      });
    }
    var menuBtn = document.querySelector("[data-menu]");
    if (menuBtn) {
      menuBtn.addEventListener("click", function () {
        var open = document.body.classList.toggle("nav-open");
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }
    document.addEventListener("click", function (e) {
      if (document.body.classList.contains("nav-open")) {
        if (!e.target.closest(".sidebar") && !e.target.closest("[data-menu]")) {
          document.body.classList.remove("nav-open");
        }
      }
    });
    document.querySelectorAll(".sidebar a").forEach(function (a) {
      a.addEventListener("click", function () { document.body.classList.remove("nav-open"); });
    });
  }

  /* ---------------------------------------------------------- boot */
  document.addEventListener("DOMContentLoaded", function () {
    buildHeader();
    buildSidebar();
    enhanceContent();
    buildToc();
    buildPager();
    initSearch();
    initChrome();
    initScrollSpy();
  });
})();

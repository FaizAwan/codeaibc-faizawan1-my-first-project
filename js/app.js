/* ==========================================================================
   Shared UI helpers — theme, sidebar drawer, toasts, modals, tables
   Exposes window.SMS (UI utilities) used by every page.
   ========================================================================== */
(function () {
  "use strict";

  var SMS = {};

  /* ------------------------------------------------------------------ */
  /* Small DOM helpers                                                  */
  /* ------------------------------------------------------------------ */
  SMS.$ = function (sel, root) { return (root || document).querySelector(sel); };
  SMS.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  SMS.escape = function (str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  };

  SMS.initials = function (name) {
    return String(name || "?").trim().split(/\s+/).slice(0, 2)
      .map(function (p) { return p.charAt(0); }).join("").toUpperCase();
  };

  SMS.formatDate = function (iso) {
    if (!iso) return "—";
    var d = new Date(iso + (iso.length === 10 ? "T00:00:00" : ""));
    if (isNaN(d)) return iso;
    return d.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
  };

  SMS.formatMoney = function (n) {
    return "Rs " + Number(n || 0).toLocaleString();
  };

  SMS.debounce = function (fn, wait) {
    var t;
    return function () {
      var args = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, wait || 200);
    };
  };

  SMS.uid = function (prefix) {
    return (prefix || "ID") + "-" + Math.random().toString(36).slice(2, 7).toUpperCase();
  };

  /* ------------------------------------------------------------------ */
  /* Theme                                                              */
  /* ------------------------------------------------------------------ */
  SMS.applyTheme = function () {
    var theme = window.SMSData ? window.SMSData.theme.get() : "light";
    document.documentElement.setAttribute("data-theme", theme);
    SMS.$$("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      btn.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    });
  };

  SMS.toggleTheme = function () {
    var next = window.SMSData.theme.toggle();
    SMS.applyTheme();
    SMS.toast("Theme updated", "Switched to " + next + " mode.", "success");
  };

  /* ------------------------------------------------------------------ */
  /* Toasts                                                             */
  /* ------------------------------------------------------------------ */
  SMS.toast = function (title, message, type) {
    var region = SMS.$("#toast-region");
    if (!region) {
      region = document.createElement("div");
      region.id = "toast-region";
      region.className = "toast-region";
      region.setAttribute("role", "status");
      region.setAttribute("aria-live", "polite");
      document.body.appendChild(region);
    }
    var el = document.createElement("div");
    el.className = "toast toast--" + (type || "info");
    el.innerHTML = '<div><strong>' + SMS.escape(title) + '</strong>' +
      (message ? '<p>' + SMS.escape(message) + '</p>' : '') + '</div>';
    region.appendChild(el);
    setTimeout(function () {
      el.style.opacity = "0";
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
    }, 3600);
  };

  /* ------------------------------------------------------------------ */
  /* Sidebar drawer (mobile)                                            */
  /* ------------------------------------------------------------------ */
  SMS.initSidebar = function () {
    var sidebar = SMS.$("#sidebar");
    var overlay = SMS.$("#sidebar-overlay");
    var toggle = SMS.$("[data-sidebar-toggle]");
    if (!sidebar || !toggle) return;

    function open() {
      sidebar.classList.add("is-open");
      if (overlay) overlay.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      var first = sidebar.querySelector("a, button");
      if (first) first.focus();
    }
    function close() {
      sidebar.classList.remove("is-open");
      if (overlay) overlay.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", function () {
      sidebar.classList.contains("is-open") ? close() : open();
    });
    if (overlay) overlay.addEventListener("click", close);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && sidebar.classList.contains("is-open")) {
        close();
        toggle.focus();
      }
    });
    SMS.$$(".sidebar__link", sidebar).forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.innerWidth <= 1024) close();
      });
    });
  };

  /* ------------------------------------------------------------------ */
  /* Active nav highlighting                                            */
  /* ------------------------------------------------------------------ */
  SMS.highlightNav = function () {
    var path = location.pathname.split("/").pop() || "index.html";
    SMS.$$(".sidebar__link").forEach(function (link) {
      var href = link.getAttribute("href");
      if (!href) return;
      if (href === path || (path === "" && href === "index.html")) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  /* ------------------------------------------------------------------ */
  /* Modal helpers (with focus trap)                                    */
  /* ------------------------------------------------------------------ */
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  SMS.openModal = function (id) {
    var modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    var last = document.activeElement;
    modal._lastFocus = last;
    var focusable = SMS.$$(FOCUSABLE, modal);
    if (focusable.length) focusable[0].focus();

    function onKey(e) {
      if (e.key === "Escape") { SMS.closeModal(id); }
      if (e.key === "Tab") {
        var items = SMS.$$(FOCUSABLE, modal).filter(function (el) { return el.offsetParent !== null; });
        if (!items.length) return;
        var first = items[0], lastEl = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
        else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
      }
    }
    modal._keyHandler = onKey;
    document.addEventListener("keydown", onKey);
  };

  SMS.closeModal = function (id) {
    var modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    if (modal._keyHandler) document.removeEventListener("keydown", modal._keyHandler);
    if (modal._lastFocus && modal._lastFocus.focus) modal._lastFocus.focus();
  };

  SMS.initModals = function () {
    SMS.$$(".modal").forEach(function (modal) {
      modal.setAttribute("aria-hidden", modal.classList.contains("is-open") ? "false" : "true");
      modal.addEventListener("click", function (e) {
        if (e.target === modal) SMS.closeModal(modal.id);
      });
      SMS.$$("[data-close-modal]", modal).forEach(function (btn) {
        btn.addEventListener("click", function () { SMS.closeModal(modal.id); });
      });
    });
  };

  /* ------------------------------------------------------------------ */
  /* Confirmation dialog                                                */
  /* ------------------------------------------------------------------ */
  SMS.confirm = function (opts) {
    var modal = document.getElementById("confirm-modal");
    if (!modal) return Promise.resolve(window.confirm(opts.message || "Are you sure?"));
    SMS.$("#confirm-title", modal).textContent = opts.title || "Please confirm";
    SMS.$("#confirm-message", modal).textContent = opts.message || "Are you sure?";
    var okBtn = SMS.$("#confirm-ok", modal);
    okBtn.textContent = opts.confirmLabel || "Confirm";
    okBtn.className = "btn " + (opts.danger ? "btn--danger" : "");

    return new Promise(function (resolve) {
      function cleanup() {
        okBtn.removeEventListener("click", onOk);
        SMS.$("#confirm-cancel", modal).removeEventListener("click", onCancel);
        SMS.closeModal("confirm-modal");
      }
      function onOk() { cleanup(); resolve(true); }
      function onCancel() { cleanup(); resolve(false); }
      okBtn.addEventListener("click", onOk);
      SMS.$("#confirm-cancel", modal).addEventListener("click", onCancel);
      SMS.openModal("confirm-modal");
    });
  };

  /* ------------------------------------------------------------------ */
  /* Validation helpers                                                 */
  /* ------------------------------------------------------------------ */
  SMS.validators = {
    required: function (v) { return String(v || "").trim() ? "" : "This field is required."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim()) ? "" : "Enter a valid email address."; },
    number: function (min, max) {
      return function (v) {
        var n = Number(v);
        if (isNaN(n) || String(v).trim() === "") return "Enter a number.";
        if (min != null && n < min) return "Must be at least " + min + ".";
        if (max != null && n > max) return "Must be at most " + max + ".";
        return "";
      };
    },
    phone: function (v) { return /^[+0-9 ()-]{7,20}$/.test(String(v || "").trim()) ? "" : "Enter a valid phone number."; }
  };

  /* Validate a form given a rules map: { fieldName: [validator, ...] } */
  SMS.validateForm = function (form, rules) {
    var valid = true;
    Object.keys(rules).forEach(function (name) {
      var field = form.elements[name];
      if (!field) return;
      var errorEl = form.querySelector('[data-error-for="' + name + '"]');
      var msg = "";
      for (var i = 0; i < rules[name].length; i++) {
        msg = rules[name][i](field.value, form);
        if (msg) break;
      }
      if (msg) {
        valid = false;
        field.setAttribute("aria-invalid", "true");
        if (errorEl) errorEl.textContent = msg;
      } else {
        field.removeAttribute("aria-invalid");
        if (errorEl) errorEl.textContent = "";
      }
    });
    return valid;
  };

  SMS.clearFormErrors = function (form) {
    SMS.$$("[aria-invalid]", form).forEach(function (el) { el.removeAttribute("aria-invalid"); });
    SMS.$$("[data-error-for]", form).forEach(function (el) { el.textContent = ""; });
  };

  /* ------------------------------------------------------------------ */
  /* Table helpers — sorting, pagination                                */
  /* ------------------------------------------------------------------ */
  SMS.sortRows = function (rows, key, dir) {
    var factor = dir === "desc" ? -1 : 1;
    return rows.slice().sort(function (a, b) {
      var av = a[key], bv = b[key];
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * factor;
      return String(av).localeCompare(String(bv), undefined, { numeric: true }) * factor;
    });
  };

  SMS.paginate = function (rows, page, size) {
    var total = rows.length;
    var pages = Math.max(1, Math.ceil(total / size));
    var current = Math.min(Math.max(1, page), pages);
    var start = (current - 1) * size;
    return { rows: rows.slice(start, start + size), page: current, pages: pages, total: total, start: start };
  };

  SMS.renderPagination = function (container, info, onChange) {
    if (!container) return;
    container.innerHTML =
      '<span class="pagination__info">Showing ' +
      (info.total === 0 ? 0 : info.start + 1) + '–' + Math.min(info.start + info.rows.length, info.total) +
      ' of ' + info.total + '</span>' +
      '<div class="pagination__controls">' +
      '<label class="sr-only" for="page-size">Rows per page</label>' +
      '<select class="select" id="page-size" style="width:auto;min-height:34px">' +
      [10, 25, 50].map(function (n) { return '<option value="' + n + '"' + (n === info.size ? " selected" : "") + '>' + n + ' / page</option>'; }).join("") +
      '</select>' +
      '<button class="page-btn" data-page="prev"' + (info.page <= 1 ? " disabled" : "") + ' aria-label="Previous page">‹</button>' +
      '<span class="page-btn" aria-current="page" aria-label="Page ' + info.page + ' of ' + info.pages + '">' + info.page + ' / ' + info.pages + '</span>' +
      '<button class="page-btn" data-page="next"' + (info.page >= info.pages ? " disabled" : "") + ' aria-label="Next page">›</button>' +
      '</div>';

    container.querySelectorAll("[data-page]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        onChange(btn.getAttribute("data-page") === "next" ? info.page + 1 : info.page - 1, info.size);
      });
    });
    var sizeSel = container.querySelector("#page-size");
    if (sizeSel) sizeSel.addEventListener("change", function () { onChange(1, Number(sizeSel.value)); });
  };

  /* ------------------------------------------------------------------ */
  /* Skeleton loader                                                    */
  /* ------------------------------------------------------------------ */
  SMS.showSkeleton = function (container, rows) {
    if (!container) return;
    var html = "";
    for (var i = 0; i < (rows || 5); i++) {
      html += '<div class="skeleton-row" aria-hidden="true"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div>';
    }
    container.innerHTML = html;
  };

  /* Simulate async fetch so pages can show loading states */
  SMS.simulateLoad = function (fn, delay) {
    return new Promise(function (resolve) {
      setTimeout(function () { resolve(fn()); }, delay == null ? 350 : delay);
    });
  };

  /* ------------------------------------------------------------------ */
  /* Auth guard (demo)                                                  */
  /* ------------------------------------------------------------------ */
  SMS.requireAuth = function () {
    if (document.body.dataset.public === "true") return true;
    if (window.SMSData && !window.SMSData.session.isSignedIn()) {
      location.replace("login.html");
      return false;
    }
    return true;
  };

  SMS.signOut = function () {
    window.SMSData.session.clear();
    location.replace("login.html");
  };

  /* ------------------------------------------------------------------ */
  /* Boot                                                               */
  /* ------------------------------------------------------------------ */
  SMS.init = function () {
    SMS.applyTheme();
    SMS.initSidebar();
    SMS.initModals();
    SMS.highlightNav();

    SMS.$$("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", SMS.toggleTheme);
    });
    SMS.$$("[data-signout]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        SMS.signOut();
      });
    });

    /* Fill user name in header/profile chips */
    var user = window.SMSData.user();
    SMS.$$("[data-user-name]").forEach(function (el) { el.textContent = user.name; });
    SMS.$$("[data-user-role]").forEach(function (el) { el.textContent = user.role; });
    SMS.$$("[data-user-email]").forEach(function (el) { el.textContent = user.email; });
    SMS.$$("[data-user-initials]").forEach(function (el) { el.textContent = SMS.initials(user.name); });
    SMS.$$("[data-school-name]").forEach(function (el) { el.textContent = window.SMSData.settings().schoolName; });
  };

  window.SMS = SMS;
  document.addEventListener("DOMContentLoaded", SMS.init);
})();
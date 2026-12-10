/* ============================================================
   App shell — theme, sidebar drawer, toasts, modals, helpers
   Exposes window.SMS (UI utilities) used by page scripts.
   ============================================================ */
(function () {
  'use strict';

  var D = window.SMSData;

  /* ---------- Theme ---------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
  }

  function initTheme() {
    var saved = (D && D.settings && D.settings().theme) || 'light';
    applyTheme(saved);
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        if (D && D.toggle) { D.toggle(next); }
      });
    }
  }

  /* ---------- Sidebar drawer ---------- */
  function initSidebar() {
    var sidebar = document.getElementById('sidebar');
    var overlay = document.getElementById('sidebar-overlay');
    var toggleBtn = document.getElementById('menu-toggle');
    if (!sidebar || !toggleBtn) { return; }

    function open() {
      sidebar.classList.add('is-open');
      if (overlay) { overlay.classList.add('is-open'); }
      toggleBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      sidebar.classList.remove('is-open');
      if (overlay) { overlay.classList.remove('is-open'); }
      toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
    toggleBtn.addEventListener('click', function () {
      sidebar.classList.contains('is-open') ? close() : open();
    });
    if (overlay) { overlay.addEventListener('click', close); }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sidebar.classList.contains('is-open')) { close(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1024) { close(); }
    });
  }

  /* ---------- Active nav ---------- */
  function initActiveNav() {
    var page = document.body.getAttribute('data-page');
    if (!page) { return; }
    document.querySelectorAll('.sidebar__link').forEach(function (link) {
      var target = link.getAttribute('data-page');
      if (target === page) { link.setAttribute('aria-current', 'page'); }
    });
  }

  /* ---------- Toasts ---------- */
  function toast(message, type, timeout) {
    var region = document.getElementById('toast-region');
    if (!region) { return; }
    var el = document.createElement('div');
    el.className = 'toast toast--' + (type || 'info');
    el.setAttribute('role', 'status');
    el.textContent = message;
    region.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px)';
      setTimeout(function () { el.remove(); }, 200);
    }, timeout || 3000);
  }

  /* ---------- Confirm dialog ---------- */
  var confirmState = null;

  function confirmDialog(opts) {
    var modal = document.getElementById('confirm-modal');
    if (!modal) { return; }
    var title = document.getElementById('confirm-title');
    var body = document.getElementById('confirm-body');
    var ok = document.getElementById('confirm-ok');
    if (title) { title.textContent = opts.title || 'Are you sure?'; }
    if (body) { body.textContent = opts.message || ''; }
    if (ok) {
      ok.textContent = opts.confirmText || 'Confirm';
      ok.className = 'btn ' + (opts.danger ? 'btn--danger' : 'btn--primary');
    }
    confirmState = opts;
    openModal(modal);
    if (ok) { ok.focus(); }
  }

  function initConfirm() {
    var modal = document.getElementById('confirm-modal');
    if (!modal) { return; }
    var ok = document.getElementById('confirm-ok');
    var cancel = document.getElementById('confirm-cancel');
    if (ok) {
      ok.addEventListener('click', function () {
        var cb = confirmState && confirmState.onConfirm;
        closeModal(modal);
        if (typeof cb === 'function') { cb(); }
      });
    }
    if (cancel) { cancel.addEventListener('click', function () { closeModal(modal); }); }
  }

  /* ---------- Generic modal open/close with focus trap ---------- */
  var lastFocus = null;

  function openModal(modal) {
    if (!modal) { return; }
    lastFocus = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    var focusable = modal.querySelectorAll('input,select,textarea,button,[href]');
    if (focusable.length) { focusable[0].focus(); }
    modal.addEventListener('keydown', trapFocus);
    document.addEventListener('keydown', onEsc);
  }

  function closeModal(modal) {
    if (!modal) { return; }
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    modal.removeEventListener('keydown', trapFocus);
    document.removeEventListener('keydown', onEsc);
    if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
  }

  function trapFocus(e) {
    if (e.key !== 'Tab') { return; }
    var modal = e.currentTarget;
    var focusable = modal.querySelectorAll('input,select,textarea,button,[href]');
    if (!focusable.length) { return; }
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function onEsc(e) {
    if (e.key === 'Escape') {
      var open = document.querySelector('.modal.is-open');
      if (open) { closeModal(open); }
    }
  }

  function initModalDismiss() {
    document.querySelectorAll('.modal').forEach(function (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal) { closeModal(modal); }
      });
      modal.querySelectorAll('[data-close]').forEach(function (btn) {
        btn.addEventListener('click', function () { closeModal(modal); });
      });
    });
  }

  /* ---------- Validation helpers ---------- */
  var validators = {
    required: function (v) { return v && String(v).trim() ? '' : 'This field is required.'; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter a valid email address.'; },
    number: function (v, min, max) {
      var n = Number(v);
      if (isNaN(n)) { return 'Enter a number.'; }
      if (min != null && n < min) { return 'Must be at least ' + min + '.'; }
      if (max != null && n > max) { return 'Must be at most ' + max + '.'; }
      return '';
    },
    phone: function (v) { return /^[+\d][\d\s()-]{6,}$/.test(v) ? '' : 'Enter a valid phone number.'; }
  };

  function setFieldError(input, message) {
    if (!input) { return; }
    var field = input.closest('.field');
    var err = field && field.querySelector('.error-msg');
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      if (err) { err.textContent = message; }
    } else {
      input.removeAttribute('aria-invalid');
      if (err) { err.textContent = ''; }
    }
  }

  function validateForm(form, rules) {
    var valid = true;
    Object.keys(rules).forEach(function (name) {
      var input = form.elements[name];
      if (!input) { return; }
      var rule = rules[name];
      var msg = '';
      if (typeof rule === 'function') { msg = rule(input.value, input); }
      else if (typeof rule === 'string') { msg = validators[rule] ? validators[rule](input.value) : ''; }
      setFieldError(input, msg);
      if (msg) { valid = false; }
    });
    return valid;
  }

  /* ---------- Formatting ---------- */
  function formatDate(iso) {
    if (!iso) { return '—'; }
    var d = new Date(iso);
    if (isNaN(d.getTime())) { return iso; }
    return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function formatMoney(n) {
    var num = Number(n) || 0;
    return '$' + num.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }

  function initials(name) {
    if (!name) { return '?'; }
    return name.split(/\s+/).slice(0, 2).map(function (p) { return p.charAt(0); }).join('').toUpperCase();
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* ---------- Pagination renderer ---------- */
  function renderPagination(container, opts) {
    if (!container) { return; }
    var total = opts.total, page = opts.page, size = opts.size;
    var pages = Math.max(1, Math.ceil(total / size));
    var start = total === 0 ? 0 : (page - 1) * size + 1;
    var end = Math.min(total, page * size);
    var html = '<p class="pagination__info">Showing <strong>' + start + '–' + end + '</strong> of <strong>' + total + '</strong></p>';
    html += '<div class="pagination__controls">';
    html += '<button class="page-btn" data-page="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + ' aria-label="Previous page">‹</button>';
    for (var p = 1; p <= pages; p++) {
      if (pages > 7 && p > 2 && p < pages - 1 && Math.abs(p - page) > 1) {
        if (p === 3) { html += '<span class="muted" aria-hidden="true">…</span>'; }
        continue;
      }
      html += '<button class="page-btn" data-page="' + p + '"' + (p === page ? ' aria-current="page"' : '') + '>' + p + '</button>';
    }
    html += '<button class="page-btn" data-page="' + (page + 1) + '"' + (page >= pages ? ' disabled' : '') + ' aria-label="Next page">›</button>';
    html += '</div>';
    container.innerHTML = html;
    container.querySelectorAll('.page-btn[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = Number(btn.getAttribute('data-page'));
        if (p >= 1 && p <= pages && p !== page) { opts.onChange(p); }
      });
    });
  }

  /* ---------- Loading skeleton ---------- */
  function showSkeleton(tbody, cols, rows) {
    if (!tbody) { return; }
    var html = '';
    for (var r = 0; r < (rows || 5); r++) {
      html += '<tr>';
      for (var c = 0; c < cols; c++) {
        html += '<td><div class="skeleton skeleton-row" style="width:' + (60 + Math.random() * 40) + '%"></div></td>';
      }
      html += '</tr>';
    }
    tbody.innerHTML = html;
  }

  /* ---------- Empty state ---------- */
  function emptyRow(cols, title, message) {
    return '<tr><td colspan="' + cols + '"><div class="empty">' +
      '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18"/></svg>' +
      '<h3>' + escapeHtml(title || 'Nothing here yet') + '</h3>' +
      '<p>' + escapeHtml(message || 'Try adjusting your filters.') + '</p>' +
      '</div></td></tr>';
  }

  /* ---------- Auth guard ---------- */
  function requireAuth() {
    if (D && D.isSignedIn && !D.isSignedIn()) {
      window.location.href = 'login.html';
      return false;
    }
    return true;
  }

  /* ---------- Sign out ---------- */
  function initSignOut() {
    var btn = document.getElementById('sign-out');
    if (!btn) { return; }
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      if (D && D.signOut) { D.signOut(); }
      window.location.href = 'login.html';
    });
  }

  /* ---------- User chip ---------- */
  function initUserChip() {
    var chip = document.getElementById('user-chip');
    if (!chip || !D) { return; }
    var u = D.user();
    var av = chip.querySelector('.avatar');
    var nm = chip.querySelector('.user-chip__name');
    if (av) { av.textContent = initials(u.name); }
    if (nm) { nm.textContent = u.name; }
  }

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initSidebar();
    initActiveNav();
    initConfirm();
    initModalDismiss();
    initSignOut();
    initUserChip();
  });

  /* ---------- Public API ---------- */
  window.SMS = {
    toast: toast,
    confirm: confirmDialog,
    openModal: openModal,
    closeModal: closeModal,
    validateForm: validateForm,
    setFieldError: setFieldError,
    validators: validators,
    formatDate: formatDate,
    formatMoney: formatMoney,
    initials: initials,
    escapeHtml: escapeHtml,
    renderPagination: renderPagination,
    showSkeleton: showSkeleton,
    emptyRow: emptyRow,
    requireAuth: requireAuth,
    applyTheme: applyTheme
  };
})();
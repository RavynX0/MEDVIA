/* Shared app shell: mock auth (localStorage session), sidebar/bottom-nav rendering,
   and small UI helpers used by every page. Requires icons.js and store.js first. */

var App = (function () {
  var SESSION_KEY = 'medvia.session';

  /* ---------- Auth ---------- */

  function session() {
    try {
      var raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function signIn(email, remember) {
    var data = JSON.stringify({ email: email, since: new Date().toISOString() });
    if (remember) localStorage.setItem(SESSION_KEY, data);
    else sessionStorage.setItem(SESSION_KEY, data);
  }

  function signOut() {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    location.href = 'provider-sign-in.html';
  }

  function requireAuth() {
    if (!session()) location.replace('provider-sign-in.html');
  }

  /* ---------- Helpers ---------- */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function initials(name) {
    return String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2)
      .map(function (w) { return w[0].toUpperCase(); }).join('');
  }

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function fmtDate(iso) {
    if (!iso) return '—';
    var p = iso.split('-');
    return MONTHS[Number(p[1]) - 1] + ' ' + Number(p[2]) + ', ' + p[0];
  }

  function fmtTime(hhmm) {
    if (!hhmm) return '';
    var p = hhmm.split(':');
    var h = Number(p[0]);
    var ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return (h < 10 ? '0' : '') + h + ':' + p[1] + ' ' + ampm;
  }

  function todayISO() { return new Date().toISOString().slice(0, 10); }

  function age(dobISO) {
    if (!dobISO) return '';
    var dob = new Date(dobISO);
    var now = new Date();
    var a = now.getFullYear() - dob.getFullYear();
    if (now.getMonth() < dob.getMonth() || (now.getMonth() === dob.getMonth() && now.getDate() < dob.getDate())) a--;
    return a;
  }

  function param(name) {
    return new URLSearchParams(location.search).get(name);
  }

  function toast(msg) {
    var el = $('#toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  function openModal(id) {
    var d = document.getElementById(id);
    if (d) d.showModal();
    return d;
  }

  function closeModal(id) {
    var d = document.getElementById(id);
    if (d) d.close();
  }

  /* ---------- Status chips ---------- */

  var STATUS_STYLE = {
    'Active': 'chip-green', 'Confirmed': 'chip-green', 'Accepted': 'chip-teal',
    'Completed': 'chip-teal', 'Under Review': 'chip-green', 'Sent': 'chip-neutral',
    'Pending': 'chip-neutral', 'Inactive': 'chip-neutral', 'Cancelled': 'chip-neutral',
    'Follow-up': 'chip-red', 'Declined': 'chip-red', 'Urgent': 'chip-red', 'Routine': 'chip-green'
  };

  function chip(status) {
    var cls = STATUS_STYLE[status] || 'chip-neutral';
    return '<span class="chip ' + cls + '"><span class="dot"></span>' + esc(status) + '</span>';
  }

  /* ---------- Navigation shell ---------- */

  var NAV = [
    { id: 'dashboard', label: 'Dashboard', href: 'dashboard.html', icon: 'dashboard' },
    { id: 'patients', label: 'Patients', href: 'patients.html', icon: 'users' },
    { id: 'referrals', label: 'Referrals', href: 'referrals.html', icon: 'referral' },
    { id: 'specialists', label: 'Specialists', href: 'specialists.html', icon: 'stethoscope' },
    { id: 'appointments', label: 'Appointments', href: 'appointments.html', icon: 'calendar' }
  ];

  function renderShell() {
    var page = document.body.getAttribute('data-page') || '';
    var profile = Store.profile();

    var sidebar = $('#sidebar');
    if (sidebar) {
      sidebar.innerHTML =
        '<div class="brand"><div class="brand-name">MEDVIA</div><div class="brand-sub">Regional Network</div></div>' +
        '<nav class="nav-list">' +
        NAV.map(function (item) {
          var active = item.id === page ? ' active' : '';
          return '<a class="nav-link' + active + '" href="' + item.href + '">' + icon(item.icon) + '<span>' + item.label + '</span></a>';
        }).join('') +
        '</nav>' +
        '<div class="sidebar-footer">' +
        '<a class="nav-link' + (page === 'profile' ? ' active' : '') + '" href="profile.html">' + icon('user') + '<span>Profile</span></a>' +
        '<button class="nav-link" id="sidebar-signout" style="border:none;background:none;width:100%;text-align:left;">' + icon('logout') + '<span>Sign Out</span></button>' +
        '<div class="sidebar-user">' +
        '<span class="avatar avatar-sm">' + esc(initials(profile.name)) + '</span>' +
        '<div><div class="label-sm">' + esc(profile.name) + '</div><div class="label-sm muted" style="font-weight:400;">' + esc(profile.role) + '</div></div>' +
        '</div>' +
        '</div>';
      var so = $('#sidebar-signout');
      if (so) so.addEventListener('click', signOut);
    }

    var mobileHeader = $('#mobile-header');
    if (mobileHeader) {
      mobileHeader.className = 'mobile-header';
      mobileHeader.innerHTML =
        '<span class="brand-name" style="font-size:20px;">MEDVIA</span>' +
        '<a class="icon-btn" href="profile.html" title="Profile">' + icon('user') + '</a>';
    }

    var bottomNav = $('#bottom-nav');
    if (bottomNav) {
      bottomNav.className = 'bottom-nav';
      bottomNav.innerHTML = NAV.slice(0, 4).map(function (item) {
        var active = item.id === page ? ' class="active"' : '';
        return '<a href="' + item.href + '"' + active + '>' + icon(item.icon) + '<span>' + item.label + '</span></a>';
      }).join('');
    }

    hydrateIcons();
  }

  return {
    session: session, signIn: signIn, signOut: signOut, requireAuth: requireAuth,
    $: $, $$: $$, esc: esc, initials: initials,
    fmtDate: fmtDate, fmtTime: fmtTime, todayISO: todayISO, age: age, param: param,
    toast: toast, openModal: openModal, closeModal: closeModal, chip: chip,
    renderShell: renderShell
  };
})();

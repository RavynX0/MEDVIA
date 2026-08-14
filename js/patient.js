/* Patient portal shell: mock auth (separate session key from providers) and
   sidebar/bottom-nav rendering. Requires icons.js, store.js, app.js first
   (reuses App's generic helpers — $, esc, fmtDate, fmtTime, toast, chip, etc). */

var Patient = (function () {
  var SESSION_KEY = 'medvia.patient.session';

  function session() {
    try {
      var raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function signIn(patientId, remember) {
    var data = JSON.stringify({ patientId: patientId, since: new Date().toISOString() });
    if (remember) localStorage.setItem(SESSION_KEY, data);
    else sessionStorage.setItem(SESSION_KEY, data);
  }

  function signOut() {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    location.href = 'patient-sign-in.html';
  }

  function requireAuth() {
    if (!session()) { location.replace('patient-sign-in.html'); return null; }
    var s = session();
    var patient = Store.patient(s.patientId);
    if (!patient) { location.replace('patient-sign-in.html'); return null; }
    return patient;
  }

  var NAV = [
    { id: 'home', label: 'Home', href: 'patient-home.html', icon: 'home' },
    { id: 'find-care', label: 'Find Care', href: 'find-care.html', icon: 'search' },
    { id: 'appointments', label: 'Appointments', href: 'patient-appointments.html', icon: 'calendar' },
    { id: 'referrals', label: 'Referrals', href: 'patient-referrals.html', icon: 'referral' },
    { id: 'profile', label: 'Profile', href: 'my-profile.html', icon: 'user' }
  ];

  function renderShell(patient) {
    var page = document.body.getAttribute('data-page') || '';

    var sidebar = App.$('#sidebar');
    if (sidebar) {
      sidebar.innerHTML =
        '<div class="brand"><div class="brand-name">MEDVIA</div><div class="brand-sub">Patient Portal</div></div>' +
        '<nav class="nav-list">' +
        NAV.map(function (item) {
          var active = item.id === page ? ' active' : '';
          return '<a class="nav-link' + active + '" href="' + item.href + '">' + icon(item.icon) + '<span>' + item.label + '</span></a>';
        }).join('') +
        '</nav>' +
        '<div class="sidebar-footer">' +
        '<button class="nav-link" id="sidebar-signout" style="border:none;background:none;width:100%;text-align:left;">' + icon('logout') + '<span>Sign Out</span></button>' +
        '<div class="sidebar-user">' +
        '<span class="avatar avatar-sm">' + App.esc(App.initials(patient.name)) + '</span>' +
        '<div><div class="label-sm">' + App.esc(patient.name) + '</div><div class="label-sm muted" style="font-weight:400;">Patient</div></div>' +
        '</div>' +
        '</div>';
      var so = App.$('#sidebar-signout');
      if (so) so.addEventListener('click', signOut);
    }

    var mobileHeader = App.$('#mobile-header');
    if (mobileHeader) {
      mobileHeader.className = 'mobile-header';
      mobileHeader.innerHTML =
        '<span class="brand-name" style="font-size:20px;">MEDVIA</span>' +
        '<a class="icon-btn" href="my-profile.html" title="Profile">' + icon('user') + '</a>';
    }

    var bottomNav = App.$('#bottom-nav');
    if (bottomNav) {
      bottomNav.className = 'bottom-nav';
      bottomNav.innerHTML = NAV.map(function (item) {
        var active = item.id === page ? ' class="active"' : '';
        return '<a href="' + item.href + '"' + active + '>' + icon(item.icon) + '<span>' + item.label + '</span></a>';
      }).join('');
    }

    hydrateIcons();
  }

  return { session: session, signIn: signIn, signOut: signOut, requireAuth: requireAuth, renderShell: renderShell };
})();

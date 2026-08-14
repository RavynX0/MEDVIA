# MEDVIA — Patient + Provider Portal (HTML / CSS / JavaScript only)

A fully working, fully **offline** healthcare platform: a patient portal for finding care and
managing appointments/referrals, and a provider portal for managing patients, referrals, and
appointments — with a real credential-verification flow gating provider access. No frameworks,
no build step, no internet connection needed — just plain HTML, CSS, and JavaScript.

## How to run

Open `index.html` in any browser (double-click it). Choose "I'm a Patient" or "I'm a Healthcare
Provider" to enter the relevant portal.

**Demo patient sign-in:** any email/password works. Use `robert.chen@mail.com` to sign in as a
seeded patient with existing appointments and referrals; any other email creates a fresh account.

**Demo provider sign-in:** any email/password works, **except** that new applicants (see below)
are held on a "pending verification" screen instead of reaching the dashboard. To preview an
already-approved dashboard without going through the real seeded account, use an email starting
with `verified` (e.g. `verified@medvia.org`).

## Pages

### Entry
| Page | File |
| --- | --- |
| Role selector (patient vs. provider) | `index.html` |

### Patient portal
| Page | File |
| --- | --- |
| Sign in | `patient-sign-in.html` |
| Create account | `patient-sign-up.html` |
| Home | `patient-home.html` |
| Find a specialist | `find-care.html` |
| Specialist profile + booking | `specialist-profile.html?id=...` |
| Hospitals | `hospitals.html` |
| My appointments | `patient-appointments.html` |
| My referrals | `patient-referrals.html` |
| Referral details | `patient-referral-details.html?id=...` |
| My profile | `my-profile.html` |

### Provider portal
| Page | File |
| --- | --- |
| Sign in | `provider-sign-in.html` |
| Apply as a provider (credential verification) | `provider-sign-up.html` |
| Application submitted / pending | `provider-verification-pending.html` |
| Dashboard | `dashboard.html` |
| Patients list | `patients.html` |
| Patient profile | `patient-profile.html?id=...` |
| Referral management | `referrals.html` |
| Referral details | `referral-details.html?id=...` |
| Find a specialist (to refer patients) | `specialists.html` |
| Appointments | `appointments.html` |
| My professional profile | `profile.html` |

## What works

**Patient portal**
- Sign in / create account (mock auth, separate session from the provider portal so both
  can be "logged in" at once for demo purposes).
- **Find care** — search/filter verified specialists by name, specialty, or hospital, and
  browse accredited hospitals.
- **Book appointments** — request an appointment directly from a specialist's profile.
- **Manage appointments** — Upcoming / Past / Cancelled views, with cancel.
- **Referrals** — see referrals a provider has sent on your behalf, with a visual status timeline.
- **Profile** — edit personal details, sign out.

**Provider portal**
- Sign in / sign out — mock authentication with a session kept in the browser.
- **Credential verification** — new providers apply via `provider-sign-up.html` with real
  credentialing fields (license number, issuing medical board, specialty, hospital affiliation,
  license + ID document upload) and a clear checklist of what gets verified. Applicants land on
  a "pending verification" page and **cannot sign in to the dashboard** until their application
  status is `verified` — nothing here fakes instant approval.
- **Patients** — search, filter by status, add new patients, edit details, add clinical notes.
- **Referrals** — create, filter, search, and advance referrals through their journey (Sent →
  Under Review → Accepted → Completed, or Declined) with a visual timeline.
- **Specialists** — searchable directory; "Refer patient" pre-fills a referral form.
- **Appointments** — Today / Upcoming / Completed views, schedule, confirm / complete / cancel.
- **Profile** — edit your provider profile; verification badge reflects real `verified` status
  from your record rather than being hardcoded.

## Where the data lives

All data is stored in your browser's `localStorage`:
- `medvia.db.v1` — shared database (patients, specialists, hospitals, referrals, appointments,
  provider applications, provider profile). Patient bookings and provider referral updates read
  and write the *same* records, so actions in one portal show up in the other.
- `medvia.session` — provider sign-in session.
- `medvia.patient.session` — patient sign-in session (kept separate on purpose).

Everything survives a page refresh and browser restart on the same computer/browser. Use
**Profile → Reset demo data** (provider portal) to restore the original seed data.

## Project structure

```
medvia-full/
├── index.html                          role selector: patient vs. provider
├── patient-*.html, find-care.html,      patient portal pages
│   hospitals.html, my-profile.html,
│   specialist-profile.html
├── provider-sign-in.html,               provider portal pages
│   provider-sign-up.html,
│   provider-verification-pending.html,
│   dashboard.html, patients.html,
│   patient-profile.html, referrals.html,
│   referral-details.html, specialists.html,
│   appointments.html, profile.html
├── css/
│   └── styles.css                      the whole design system (plain CSS, no framework)
└── js/
    ├── icons.js                        offline inline SVG icon set
    ├── store.js                        data layer: seed data + localStorage CRUD
    ├── app.js                          shared shell: provider auth, sidebar/nav, helpers
    └── patient.js                      patient auth + sidebar/nav (reuses app.js helpers)
```

## Notes on the conversion

The original Stitch exports depended on the internet (Tailwind CDN, Google Fonts,
Material Symbols, remote photos). This app replaces those with:

- a hand-written `styles.css` implementing the design tokens from the original
  "Clinical Clarity" design system (colors, type scale, spacing, radii, shadows);
- system fonts (Segoe UI / Roboto) that closely match Inter;
- inline SVG icons instead of the Material Symbols web font;
- initials avatars and CSS-gradient visuals instead of remote images.

## Limits of "only HTML/CSS/JS" (things that would need more)

These would require a backend server and a database, which is beyond plain
HTML/CSS/JS — ask if you want to add them later:

- **Real, trustworthy provider verification.** The UI and data model are here (license
  number, issuing board, documents, pending/verified status), but actually checking a
  license against a national medical board registry, verifying an uploaded ID, and having
  a human reviewer sign off all require a real backend and, likely, integration with
  external medical-board databases. Right now "verified" is just a data flag.
- Real accounts and secure login (current sign-in is a demo that accepts anything).
- Sharing data between different computers or users (data is per-browser).
- Real file uploads/document storage, emails or SMS notifications.
- Real video consultations.

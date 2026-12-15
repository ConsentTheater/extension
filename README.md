# ConsentTheater

[![Version](https://img.shields.io/gitea/v/release/ConsentTheater/extension?gitea_url=https%3A%2F%2Fcodeberg.org&color=blue&label=version)](https://codeberg.org/ConsentTheater/extension/releases)
[![License](https://img.shields.io/badge/license-AGPL--3.0--or--later-green)](LICENSE)
[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/polanfackgaekglhmgdknmojihbngjkc?label=Chrome%20Web%20Store&logo=googlechrome&logoColor=white&color=brightgreen)](https://chromewebstore.google.com/detail/consenttheater/polanfackgaekglhmgdknmojihbngjkc)
[![Firefox Add-ons](https://img.shields.io/amo/v/consenttheater?label=Firefox%20Add-ons&logo=firefox&logoColor=white&color=brightgreen)](https://addons.mozilla.org/en-US/firefox/addon/consenttheater/)
[![Powered by Playbill](https://img.shields.io/npm/v/@consenttheater/playbill?label=Playbill&color=4B8BBE)](https://codeberg.org/ConsentTheater/playbill)

> [!IMPORTANT]
> **Active development lives on [Codeberg](https://codeberg.org/ConsentTheater/extension).**
> The GitHub copy is a public mirror and isn't monitored for contributions.
>
> Please open issues, pull requests, questions and proposals on
> [Codeberg](https://codeberg.org/ConsentTheater/extension/issues).
> Anything filed on the GitHub mirror is closed automatically.

**See what a website is really doing before you click Accept.**

Cookie banners are full of small print. ConsentTheater pulls back the curtain: open the sidebar,
press one button, and it tells you — in plain language — which trackers a site loads, which
cookies it drops, and whether any of that happens *before* you've agreed. No technical
background needed. If you can use a browser, you can use ConsentTheater.

> Built for regular people who want honest answers about the sites they visit. Developers,
> privacy researchers, and DPOs find it handy too — but you don't need to be one to get the
> full picture.

**[Learn more at consenttheater.org](https://consenttheater.org)**

## Features

- **Test** asks the browser to clear the site's cookies and stored data, then reloads the tab.
  This can sign you out. The report warns if the extension could not confirm cleanup.
- **Catches pre-consent tracking** — the most common GDPR problem is trackers that fire
  *before* you accept the banner. ConsentTheater watches the page from the moment it loads
  and flags every tracker that sneaks in early.
- **Understands the banner** — finds Accept / Reject / Manage buttons and times the scan
  around your click, so "before you agreed" really means before you agreed.
- **Live inspector** shows cookies, storage previews and contacted hosts for the selected tab
  while the sidebar's Live view is open. It doesn't require a Test.
- **Plain-language facts, not verdicts** — every tracker is tagged with the consent
  burden it carries (`required_strict`, `required`, `contested`, `minimal`) and whether
  it fired before or after the user resolved the banner. ConsentTheater does not pretend
  to be a regulator.
- **Reports** can be copied as JSON or printed. Review them before sharing.
- **Local inspection** uses the bundled tracker catalogue without uploading results.

## Screenshots

### Chrome

<p align="center">
  <img src="store-assets/screenshot-1.png" width="400" alt="Chrome — Light 1">
  <img src="store-assets/screenshot-3.png" width="400" alt="Chrome — Light 2">
</p>
<p align="center">
  <img src="store-assets/screenshot-2.png" width="400" alt="Chrome — Dark 1">
  <img src="store-assets/screenshot-4.png" width="400" alt="Chrome — Dark 2">
</p>

### Firefox

<p align="center">
  <img src="store-assets/ff-screenshot-1.png" width="400" alt="Firefox — Light 1">
  <img src="store-assets/ff-screenshot-3.png" width="400" alt="Firefox — Light 2">
</p>
<p align="center">
  <img src="store-assets/ff-screenshot-2.png" width="400" alt="Firefox — Dark 1">
  <img src="store-assets/ff-screenshot-4.png" width="400" alt="Firefox — Dark 2">
</p>

## Installation

### Install from Store (Recommended)

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/polanfackgaekglhmgdknmojihbngjkc?label=Chrome%20Web%20Store&style=for-the-badge&logo=googlechrome&logoColor=white&color=brightgreen)](https://chromewebstore.google.com/detail/consenttheater/polanfackgaekglhmgdknmojihbngjkc)
[![Firefox Add-ons](https://img.shields.io/amo/v/consenttheater?label=Firefox%20Add-ons&style=for-the-badge&logo=firefox&logoColor=white&color=brightgreen)](https://addons.mozilla.org/en-US/firefox/addon/consenttheater/)

- **Chrome / Edge / Brave / Arc / Opera / Vivaldi:** install from the [Chrome Web Store](https://chromewebstore.google.com/detail/consenttheater/polanfackgaekglhmgdknmojihbngjkc).
- **Firefox:** install from [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/consenttheater/).

Prefer to build it yourself? The manual install below works too.

<details>
<summary><strong>Manual Installation</strong></summary>

#### Chrome / Edge / Brave

```bash
npm install
npm run build:chrome
```

1. Open `chrome://extensions/` in your browser.
2. Turn on the **Developer mode** switch (top-right). This is just how browsers accept
   unpublished extensions — nothing on your end changes.
3. Click **Load unpacked** and pick the `dist/chrome/` folder this repo just built.
4. Pin the ConsentTheater icon to your toolbar for one-click access.

#### Firefox

```bash
npm install
npm run build:firefox
```

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on...** and pick `dist/firefox/manifest.json`.

Safari isn't supported — its WebExtensions runtime lacks the sidebar APIs ConsentTheater
relies on.

</details>

## How it works

1. Open a site and click the **ConsentTheater icon**. After you accept the welcome screen,
   **Live** inspects the selected tab without clearing site data.
2. To record a network trace, click **Test**. Monitoring continues after the first snapshot,
   even if you switch tabs or close the sidebar. Close the tested tab to stop it.
3. Use **Copy** for report JSON, **PDF** to open a printable report, or **HAR** to download
   the network trace from a Test.

## What you see

ConsentTheater shows the facts and lets you draw the conclusion. Every cookie set and
every third-party request observed during the scan is tagged with its **consent
burden** — what GDPR / ePrivacy says about whether it needs prior consent:

| Consent burden        | What it means                                                             |
| --------------------- | ------------------------------------------------------------------------- |
| **`required_strict`** | Cross-site profiling, ad-tech retargeting, fingerprinting, session replay. Always needs prior, informed, freely-given consent. |
| **`required`**        | Standard analytics / marketing tracking. Consent required in nearly all interpretations. |
| **`contested`**       | Tracking-adjacent or jurisdiction-dependent. Some authorities allow under legitimate interest, others require consent. Treat as consent-required by default. |
| **`minimal`**         | Functional, security, or strictly-necessary. Often exempt from consent requirements. |

The same labels are used in the [Playbill catalogue](https://codeberg.org/ConsentTheater/playbill).
ConsentTheater highlights everything that fired *before* you clicked Accept / Reject — that
is the real GDPR question, and it is the one you can answer with raw observation. Whether a
site is compliant overall is a legal call for a DPA, a court, or your DPO.

## Development

### Prerequisites

- Node.js 24+
- A Chromium-based browser for testing (Chrome, Edge, or Brave) and/or Firefox

### Setup

```bash
# Install dependencies
npm install

# Build for all browsers
npm run build:all

# Build for a specific browser
npm run build:chrome
npm run build:firefox

# Watch mode — rebuilds dist/<target>/ on every save
npm run dev:chrome

# Create store-ready zips
npm run release
```

### Testing & validation

```bash
# Unit tests (Vitest — covers src/lib/**)
npm run test

# Lint (ESLint with eslint-plugin-security)
npm run lint

# Typecheck (no emit)
npm run typecheck

# Chrome manifest + CSP validator
npm run validate:chrome

# Firefox validator (Mozilla's addons-linter)
npm run validate:firefox

# Everything: lint + test + chrome + firefox
npm run validate
```

### Project structure

```
src/
├── manifest/
│   ├── base.json            # shared manifest fields
│   ├── chrome.json          # MV3 service worker + side_panel + sidePanel permission
│   └── firefox.json         # MV3 + sidebar_action + scripts[] fallback
├── background/
│   └── background.ts        # webRequest + cookies observer, tabStates, sidebar wiring,
│                            # per-tab host counts, scan lifecycle, live-inspector queries
├── content/
│   └── content-script.ts    # banner detection, consent-click capture, page storage reader
├── ui/                      # Preact sidebar (Scan / Live / Settings views)
│   ├── components/          # shadcn-based primitives
│   ├── hooks/               # useCurrentTab, useLiveCookies, useSettings, useMessage
│   ├── state/               # ScanContext
│   ├── views/               # ConsentView, TestView, InspectView, LiveView, SettingsView
│   └── styles/              # Tailwind globals + EU-palette tokens
├── lib/
│   ├── browser-api.ts       # chrome/browser shim
│   ├── tracker-matcher.ts   # cookie + domain matching (pure, unit-tested)
│   ├── observations.ts      # observation types (cookies / requests / banner)
│   ├── pattern-detector.ts  # heuristic ID-pattern detection for unknown trackers
│   └── utils.ts             # cn() and friends
└── assets/icons/            # 16, 32, 48, 128
```

Tracker signatures come from **[@consenttheater/playbill](https://codeberg.org/ConsentTheater/playbill)**
as an npm dependency — bundled into `background.js` at build time. The DB isn't vendored into
this repo; to update tracker coverage, bump the Playbill version.

The extension keeps request counts by hostname for tabs open in Live or running a Test.
Live can also read resource hostnames already available on the selected page.

### Message protocol

Runtime messages between sidebar, content script and background. Single source of truth:
`src/ui/types/messages.ts`.

| Message             | Sender     | Effect                                                       |
| ------------------- | ---------- | ------------------------------------------------------------ |
| `runTest`           | sidebar    | Clear storage + cookies, reload tab, arm capture.            |
| `getState`          | sidebar    | Returns `{phase, hasReport, report}` for the tab.            |
| `getReport`         | sidebar    | Finalises scan if needed, returns `{report, phase}`.         |
| `getLiveCookies`    | sidebar    | Live inspector: cookies + third-party host counts + enrichment. |
| `getDbStats`        | sidebar    | Playbill stats (counts, version, tier, generated timestamp). |
| `clearAll`          | sidebar    | Wipe cookies + site storage for the current origin.          |
| `bannerDetected`    | content    | Records banner shape (accept / reject / manage buttons).     |
| `consentResolved`   | content    | Marks `consentResolvedAt` and which button was clicked.      |
| `storageData`       | content    | Returns localStorage and sessionStorage keys, lengths and value previews. |
| `getResourceDomains`| background | Requests resource hostnames from the top-level page. |
| `cookiesChanged`    | background | Push — sidebar refreshes its live view.                      |
| `reportReady`       | background | Push — scan window expired, report available.                |
| `reportUpdated`     | background | Push — monitoring phase appended new trackers / cookies.     |

## Contributing

### Reporting bugs

Found a bug? [Open an issue](https://codeberg.org/ConsentTheater/extension/issues/new) with:

- Browser + version
- Extension version (from Settings)
- Playbill version (from Settings → Playbill Database link)
- The URL you were scanning (or a public reproducer)
- Expected vs actual behaviour

### Suggesting features

[Submit a feature request](https://codeberg.org/ConsentTheater/extension/issues/new) describing
the problem you're trying to solve, your proposed solution, and any alternatives considered.

### Adding trackers to the Playbill

Tracker signatures live in the separate **[Playbill](https://codeberg.org/ConsentTheater/playbill)**
repo. If you find a tracker we miss, open a PR there — it's a JSON edit in the relevant actor
category. The extension picks up new entries on the next `npm install @consenttheater/playbill`
bump.

### Pull requests

1. Fork the repository.
2. Create a feature branch (`git checkout -b feat/your-feature`).
3. Make your changes. Keep the scope tight.
4. `npm run validate` passes (lint + test + Chrome validator + Mozilla's addons-linter).
5. Test both Chrome and Firefox builds manually.
6. Commit, push, open a PR.

## Privacy

Live requests cookies for the site and hosts it contacted, including supported partitioned
cookies. The browser can return cookies for other subdomains too. Live filters those out
before sending results to the sidebar. It reads each localStorage and sessionStorage value to get its length
and show up to 500 UTF-16 code units. It does not read IndexedDB records.

A Test can keep its raw HAR in browser session storage. The default sanitizer redacts selected
headers on download, but URLs and query values remain. See the [extension privacy policy](PRIVACY.md)
for what stays in memory, what the browser saves and what to check before sharing an export.

## Changelog

See [Codeberg Releases](https://codeberg.org/ConsentTheater/extension/releases) for version
history and what changed in each build.

## License

**[AGPL-3.0-or-later](LICENSE)** — the GNU Affero General Public License.

ConsentTheater is free software. You can redistribute it and/or modify it under the terms of
the AGPL, version 3 or any later version.

The AGPL's §13 ensures that if you modify ConsentTheater and host it as a network service
(a SaaS GDPR scanner, a hosted audit tool, etc.), the modified source must be made available
to users of that service. In plain terms: this project is always free and always open, even
when run on a server.

ConsentTheater is created and maintained by [Alex Zappa](https://alex.zappa.dev/).

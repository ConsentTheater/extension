# ConsentTheater extension privacy policy

_Last updated: 2026-12-14_

ConsentTheater inspects pages in your browser. The extension includes the Playbill tracker
catalogue and does not upload inspection results or send telemetry.

## What Live reads

After you accept the welcome screen, Live opens on the selected tab. You do not need to click
Test. Live asks the browser for cookie names, values and attributes for the site and hosts
it contacted. These can include login cookies and cookies the browser keeps separately for
this site (partitioned cookies). The browser can also return cookies for subdomains the page
never contacted. The extension filters those out before sending results to the sidebar.

For localStorage and sessionStorage, Live reads each key and its full string value from the
top-level page. It uses the string length for the displayed size and sends the sidebar a
preview of up to 500 UTF-16 code units. A short value can appear in full. Live does not read
IndexedDB records.

Live counts requests by hostname for the selected tab. When you switch tabs or leave Live, it
drops those counts unless a Test is running there. Live can also ask the page which hosts it
loaded resources from before you opened the sidebar. Those names come from the page, not from
a browsing history kept by the extension.

## What happens when you click Test or Clear

Test asks the browser to clear site data and reload the tab. Clear asks it to remove site data
without starting a Test. Both can sign you out or erase unsaved work on the site. Opening Live
alone does not clear anything. On Firefox, both actions target site cookies in the selected tab's
cookie store and clear local and session storage in its top-level page. They leave IndexedDB,
caches and service workers untouched.

During a Test, the extension looks for consent banners, reads their text and button labels,
and records a banner choice if it recognizes your click. It observes cookies and network
requests for the test report. Its network trace (HAR) can include full URLs and query values,
request and response headers, status codes, timings, the browser user agent and server IP
addresses. It does not record request or response bodies.

After the first snapshot, Test keeps monitoring the same tab, even if you close the sidebar or
switch tabs. Closing the tested tab or navigating it to a different origin ends that Test. The
browser can also stop the background worker and discard its in-memory report.

## What stays in the browser

Live holds cookie values and storage previews in sidebar memory until you switch tabs or leave
Live. The extension saves your welcome-screen choice and settings in local extension storage.
It does not save a history of Live inspections there.

Test can cache an unsanitized HAR in browser session storage so it remains available after the
background worker restarts. The cache is tied to the tested tab and origin. Closing that tab or
starting a new Test in it clears the cache. Restarting the browser clears session storage.
Caching a HAR does not download a file.

## Copying, printing and exporting

Copy puts report JSON on your clipboard. PDF opens a separate report tab. That tab holds the
report and its language choice in memory; it does not save them in local extension storage.
Use the browser's print dialog to print or save a PDF. HAR downloads the network trace from a
Test. Files and clipboard copies can outlast the browser session.

The HAR sanitizer is on by default and applies to the downloaded copy. It redacts cookie
values in Cookie and Set-Cookie headers, and the values of Authorization, Proxy-Authorization,
X-API-Key, X-Auth-Token and X-Access-Token headers. URLs, query values and other headers can
still contain personal data or credentials. Turning the sanitizer off leaves captured headers
intact. Review any report or HAR before sharing it.

## Browser permissions

| Permission | What it does |
| --- | --- |
| `cookies` | Read cookies and refresh Live when they change. Record cookie activity during a Test. Clear and Firefox Test use this permission to remove site cookies. |
| `storage` | Remember your welcome-screen choice and settings, and keep the Test HAR in session storage. |
| `tabs` | Identify the selected page, reload it for Test and open the print report. |
| `webRequest` | Count hosts for Live and record network traffic during a Test. |
| `webNavigation` | Reset host counts when the tab navigates. |
| `browsingData` | On Chrome, remove site data such as cookies, local storage, IndexedDB, caches and service workers when you choose Test or Clear. |
| `sidePanel` (Chrome), `sidebar_action` (Firefox) | Open the sidebar from the toolbar. |
| `<all_urls>` | Allow Live and Test to work on the sites you choose. The browser can deliver events from other tabs; the extension does not keep host counts for tabs without an open Live view or an active Test. |

## Source and policy changes

The [extension](https://codeberg.org/ConsentTheater/extension) and [Playbill
catalogue](https://codeberg.org/ConsentTheater/playbill) are open source under
AGPL-3.0-or-later. Policy changes appear in the [changelog](CHANGELOG.md).

## Children

ConsentTheater is a general-purpose tool and is not directed at children under 13.

## Contact

Email [developer@consenttheater.org](mailto:developer@consenttheater.org) or open an
[extension issue](https://codeberg.org/ConsentTheater/extension/issues).

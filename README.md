# Scroll Meter · A speedometer for the web

How far have you scrolled today? Scroll Meter turns vertical page movement into a mechanical odometer, a live speed needle and a 30-day history. Your totals stay in your browser.

**TypeScript · Manifest V3 · Canvas 2D · IndexedDB · Vitest · Playwright**

<p align="center">
  <img src="docs/scroll-meter.png" width="420" alt="Scroll Meter showing a split-drum odometer, amber speed dial and lifetime progress" />
  <br /><em>Actual extension popup with simulated readings.</em>
</p>

## How it works

| Engineering challenge | Design decision |
| --- | --- |
| Measure travel across input devices | Track changes in vertical scroll position. A wheel event at the end of a page earns no distance. |
| Keep the gauge responsive | Send short-lived speed samples only while the popup is connected. Save distance separately in batches. |
| Survive a stopped worker or lost reply | Commit the receipt, totals and awards together. A repeated sequence cannot earn the same distance twice. |
| Protect browsing privacy | Request site access on demand. Keep aggregate distances locally and exclude page addresses, titles and text from the ledger. |

The estimate uses 96 CSS pixels per inch. Display scaling and automatic page movement affect what that number means. [Measurement details](docs/architecture.md) · [Security and reporting](SECURITY.md)

**Local Chromium beta · 0.1.5** · [Browser validation and open release checks](docs/beta.md) · [Visual upgrade notes](docs/handoff.md)

Default lifetime milestones are 100 m, 1 km, 5 km, 10 km, 25 km, 50 km and 100 km. Each is earned once. Only one automatic celebration plays per local day. Milestone sparks include a brief text caption naming the highest threshold crossed. Settings previews use a labeled sample. No new permissions are required.

## Live needle

With the toolbar popup open, move the mouse over the permitted page without clicking and scroll. The amber needle indicates estimated travel speed in either direction, up to 2 m/s or 5 ft/s. The center shows lifetime distance. The drums follow the selected period. Totals still refresh about once a second. Reduced motion suppresses the live sweep. Clicking outside the popup may dismiss it, and wheel routing depends on the browser and operating system.

After updating, reload the extension and refresh existing tabs. The lifetime progress bar respects reduced motion.

## Try it

From a source checkout, run `npm ci` and `npm run build` first. The generated `dist` folder is intentionally excluded from Git.

Settings → Distance units switches between km and mi. The choice stays local. Short imperial distances use feet. One mile equals 1,609.344 meters. New mile targets retain exact thousandths of a mile. Previously rounded targets retain their original stored distances. Remove and re-add an unearned legacy target to use the new precision. The original kilometer award and earned history keep their physical thresholds. Clear all restores metric.

1. Open `chrome://extensions` in desktop Chrome 120 or newer. Enable Developer mode, click **Load unpacked** and select the **dist** directory. If using the zip, extract it first and select the folder containing `manifest.json`.
2. Pin Scroll Meter. Open a normal HTTP or HTTPS page, click the gauge icon and choose **This site** or **All web pages**. Approve the Chrome permission prompt and reload already open pages. Site access covers the current hostname and scheme across ports.
3. Open the popup to see the ignition sweep. Scrolling interrupts it to show speed. Click the instrument outside the history bars to replay it.
4. Open settings to preview the amber-neon horizon celebration without changing totals, add lifetime targets in meters or miles, or turn celebrations off. Use **Pause** to stop everywhere. **Clear all data** pauses and resets history and preferences. Use **Revoke all** separately to remove site grants.

## Build and test

From the project folder with Node and npm installed, run the following. Windows PowerShell users can use `npm.cmd` and `npx.cmd`.

```sh
npm ci
npx playwright install chromium
npm test
npm run build
npm run browser
```

After a rebuild click Reload on the extension card and refresh the pages being measured. Tests use disposable browser profiles and synthetic scrolling. No website data is required. The packaged extension has no analytics, remote assets, account or backend.

## Project guides

1. [**AI Handoff & Visual Architecture Changelog**](docs/handoff.md) explains what changed in the mechanical/Moto-Halo visual upgrade, why each change was made, and flexible extension hooks left open for the next AI collaborator.
2. [Product and visual direction](docs/product.md) covers the audience, competitive research and instrument experience.
3. [Engineering decisions](docs/architecture.md) defines the measurement contract, platform, data flow and privacy boundary.
4. [Milestone celebrations](docs/celebrations.md) specifies the amber-neon horizon sweep, custom thresholds, delivery and accessibility.
5. [Delivery plan](docs/roadmap.md) lists implementation tasks, independent tests and release gates.

# Scroll Meter

A Chrome extension that tracks how far you scroll in meters or miles. It has a rolling odometer, a live speed needle while the popup is open, and a 30-day bar chart.

Everything stays local in your browser. No account, no ads, and no analytics.

## Install

1. Download **[Scroll-Meter-0.1.8.zip](https://github.com/scriptkittybites/scroll-meter/releases/download/v0.1.8/Scroll-Meter-0.1.8.zip)** from Releases and unzip it into a folder you plan to keep (grab the release zip, not GitHub's source code zip).
2. Go to `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the unzipped folder (the one with `manifest.json`).
4. Open any normal webpage, click the Scroll Meter icon, and pick **This site** (or **All web pages**). Refresh the page once so tracking starts.
5. Scroll around and open the popup to check your distance. If you hover over the page while the popup is open and scroll, the needle shows your live scroll speed.

To update, replace the files in that same folder, click **Reload** on `chrome://extensions`, and refresh your tabs. Removing the extension will wipe your saved totals.

<p align="center">
  <img src="docs/scroll-meter.png" width="420" alt="Scroll Meter popup" />
</p>

## How it works

It starts with 7 milestones from 100 m up to 100 km, and plays at most one spark celebration per day so it doesn't interrupt your reading. You can add new targets or edit/delete the default ones under **Settings -> Lifetime milestones -> Edit**.

Distance is estimated from vertical scroll movement in both directions at 96 CSS pixels per inch. Actual physical distance on your screen depends on monitor DPI, scaling, and zoom, and automatic page jumps can count too.

No URLs, page titles, or page text are saved. You can pause tracking, revoke site permissions, or clear all data from Settings whenever you want.

Links: [Architecture](docs/architecture.md) · [Changelog](CHANGELOG.md) · [Security](SECURITY.md) · [Test notes](docs/beta.md) · [MIT License](LICENSE)

## Build from source

If you want to build it yourself with Node.js and npm:

```sh
npm ci
npx playwright install chromium
npm test
npm run build
npm run browser
```

The unpacked extension builds into `dist/`.

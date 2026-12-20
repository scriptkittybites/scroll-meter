# Scroll Meter · How far have you scrolled today?

Turn scrolling into miles or kilometers with a live speedometer, a rolling odometer and 30 days of history. Free to use. No account, ads or analytics.

## Install in Chrome

1. **[Download Scroll Meter 0.1.8](https://github.com/scriptkittybites/scroll-meter/releases/download/v0.1.8/Scroll-Meter-0.1.8.zip)** and extract the ZIP into a folder you’ll keep. Choose the extension ZIP, not GitHub’s source code archive.
2. Open `chrome://extensions` in desktop Chrome and turn on **Developer mode**.
3. Click **Load unpacked** and select the extracted folder containing `manifest.json`.
4. Open a webpage. Click the puzzle icon, pin **Scroll Meter**, then open it and choose **This site**. Approve access and refresh the page.
5. Scroll for a few seconds and open Scroll Meter to see your distance. To watch the needle, move your pointer over the page without clicking and scroll.

**Updating?** Replace the files in the same folder, click **Reload** on the extension card and refresh your tabs. Removing the extension can erase your totals.

<p align="center">
  <img src="docs/scroll-meter.png" width="420" alt="Scroll Meter with rolling number wheels and an amber speedometer" />
  <br /><em>Popup with sample readings</em>
</p>

## What does a kilometer of scrolling look like?

At 100 meters, a burst of amber sparks marks your first milestone. The next stop is one kilometer. Seven starter milestones go up to 100 km—and clicking **Edit** under **Settings → Lifetime milestones** lets you add, edit, remove or restore any milestone in place, with at most one celebration per day. Preview the effect, change units or disable celebrations anytime.

The estimate counts vertical movement in both directions at 96 CSS pixels per inch. Automatic scrolling can count. Physical screen distance varies. Totals stay in your browser. You can pause, revoke access or clear history at any time.

## Under the hood

TypeScript, Manifest V3 and Canvas power the instruments. The popup receives speed samples while it’s open. IndexedDB commits totals, receipts and achievements together so a retried message can’t double-count a scroll.

[Architecture](docs/architecture.md) · [Privacy and security](SECURITY.md) · [Test results and limitations](docs/beta.md)

### Build from source

With Node.js and npm installed, run these commands in the project folder, then load the generated `dist` directory.

```sh
npm ci
npx playwright install chromium
npm test
npm run build
npm run browser
```

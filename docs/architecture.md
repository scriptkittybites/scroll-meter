# Architecture

Scroll Meter is a Chrome Manifest V3 extension written in TypeScript and bundled with `esbuild` (no UI framework, external runtime packages, or backend).

## Why an extension?

A regular webpage can only track scrolling inside itself, and raw `wheel` listeners miss keyboard scrolling (`Space`, `Page Down`, arrow keys) while still firing when you're stuck at the bottom of a page. Using a passive `scroll` listener in a content script lets us measure real scroll position changes on sites you allow.

Site permissions are requested on click (`optional_host_permissions`), and `chrome.scripting` updates registered content scripts when permissions change. Open tabs need one refresh after you first allow a site. Iframes, PDFs, `chrome://` pages, the Chrome Web Store, and incognito tabs are skipped.

## Distance math

We sum vertical scroll offset changes (`Math.abs(y - lastY)`) in CSS pixels and convert at the standard 96 CSS pixels per inch:

`meters = px * 0.0254 / 96` (roughly 3.78M CSS pixels per km, and 1,609.344 m per mile).

We intentionally don't multiply by `devicePixelRatio` because DPR changes with browser zoom and doesn't tell you real monitor PPI anyway. Readouts are floored near milestones so the display doesn't round up to `1 km` before you actually cross 1,000 m.

## How pieces talk to each other

1. `src/collector.ts` listens passively for `scroll` on the page and nested scrollable containers (using a `WeakMap` for last offsets). It batches movement once a second while active and flushes on tab hide/blur. When the popup is open, a short-lived port sends ~80 ms speed samples straight to the dial without writing them to disk.
2. `src/worker.ts` and `src/protocol.ts` verify the message format (`protocol = 1`), sender, top frame, and site permissions before writing anything.
3. `src/ledger.ts` and `src/domain.ts` save totals, daily buckets (kept for 90 days), awards, and message sequence receipts together in one IndexedDB transaction so a retried message never gets counted twice. No URLs, titles, or page text are stored.
4. `src/popup.ts` draws the odometer drums, 30-day bars, and speed dial on `<canvas>` and stops the animation loop as soon as movement settles. `src/effects.ts` mounts the temporary milestone toast and sparks inside a closed Shadow DOM container with `pointer-events: none`.

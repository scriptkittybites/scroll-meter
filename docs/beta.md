# Testing & Known Limits

Tested on **0.1.8** with Vitest (`npm test`, 15 unit tests) and Playwright Chromium (`npm run browser`, 3 end-to-end browser tests).

## What the tests check

- `tests/domain.test.ts` covers scroll delta math, direction changes, negative/NaN offsets, meter/mile conversion, `0.001 mi` target precision, v1-to-v2 state upgrades, editing/removing/restoring default milestones, daily celebration limits, and 90-day history pruning.
- `tests/ledger.test.ts` runs against `fake-indexeddb` to check duplicate batch retries, sequence gaps, rolled-back transactions, pause/clear resets, and unit switching.
- `tests/browser.spec.ts` loads the unpacked build in headless Chromium to check zero default permissions, bad message rejection, `37.1 m` tenths formatting, editing/removing/restoring milestones in Settings, nested scrolling, closed-shadow celebration rendering and teardown, IndexedDB inspection (making sure no URLs or page text are saved), `prefers-reduced-motion`, and profile restarts.
- `tests/speed.spec.ts` opens the real toolbar popup and verifies that scrolling moves the speed needle and drops back to zero when you stop.

You can set `SCROLL_BROWSER` to test against local Edge or Brave binaries.

## Known limits

- Physical screen distance won't match a ruler 1:1 unless your display happens to sit at 96 effective CSS PPI.
- Scripted `scrollTo` jumps and layout shifts count if they move a real scroll offset. Custom virtualized lists that move content via CSS transforms without changing `scrollTop`, cross-origin iframes, and horizontal scrolling aren't tracked.
- Scrolling a background page while the popup stays open works on Windows Chromium, though wheel focus behavior can vary across OSes.

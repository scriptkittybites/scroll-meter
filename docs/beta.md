# Local beta 0.1.8

All 15 unit tests and 3 headless Chromium tests (18 total) passed. Default lifetime milestones (`100 m` through `100 km`) are no longer locked: Settings displays clean read-only milestone pills at rest, and toggling **Edit / Done** reveals in-place **Add**, inline value editing (`Save / Cancel`), **Remove** and **Restore defaults** controls without adding a separate page, while preserving earned journal awards and preventing duplicate re-triggers.

# Local beta 0.1.7

All 14 unit tests and 3 headless Chromium checks passed. The milestone test checks the heading, distance, extended visibility, cleanup and pointer passthrough. Settings previews honor reduced motion.

# Local beta 0.1.6

All 14 unit tests and 3 headless Chromium tests (17 total) passed. To prevent tenths of a meter from misreading as ten times the actual distance (for example, `37.1 m` looking like `371 m`), the fifth split-drum in tenths mode is now visibly narrower (`#ba4208`) behind a wider dark decimal gap and a prominent high-contrast decimal dot, resting wheels snap cleanly to centered digits, and the metric headline displays matching `0.1 m` precision from `10 m` up to `1 km`. Earlier `0.1.5` precision updates also preserved thousandths of a mile on custom imperial targets.

# Local beta 0.1.4

All 13 unit tests and three headless Chromium tests passed, including the seven thresholds, silent history upgrade, caption, pause, restart and speed needle. The dependency audit reported zero known vulnerabilities. Manual browser validation remains open.

# Local beta 0.1.3

The build passed TypeScript checks, 11 unit tests and 3 headless Chromium tests. The fixture verified the caption via browser debugging, checked that normal host access exposed neither the shadow root nor plain text, and confirmed pointer passthrough styling and cleanup. Other checks covered malformed messages, fresh-install grants, reset, pause, restart, retry deduplication, transaction rollback, live speed and reduced motion.

The dependency audit reported zero known vulnerabilities at build time. A targeted source and bundle scan found no dynamic HTML injection, dynamic code execution or direct network request APIs in the inspected patterns. Extension-page policy blocks network connections. Website permissions remain optional. These checks do not establish immunity to malicious pages. A site may remove the overlay or induce page movement that counts as scrolling. Browser profile loss or uninstall can erase local data, and abrupt closure can lose pending movement. Regular desktop permission prompts, physical input, performance profiling and additional browser validation remain open.

## Previous beta 0.1.2

The popup connects directly to the active top-frame collector while open. The visible page can continue tracking during popup focus. Hidden pages remain excluded. Speed samples are transient, sent only during travel at roughly 80 ms intervals, and never written to storage. A 160 ms quiet period releases the needle. Distance batches and award rules remain independent.

The Chromium native action test uses a disposable pre-granted fixture and observes the canvas rotation. The headless page retained focus during popup use. A synthetic blur exercises the event handler separately. Real desktop focus and pointer routing still need hardware verification.

# Previous beta 0.1.1

## Windows compatibility checks

The subsequent km/mi setting adds a ninth unit test and a Chromium restart and switch-back check. Older records lacking a preference default to metric. Brave and Edge were tested before this last preference change.

Eight unit tests cover the domain and ledger, including a forced transaction abort followed by retries. Browser tests in isolated headless profiles passed in bundled Chromium, Brave 159 and Edge 159. These check first-run access and rejection of unsupported commands, then run a synthetic journey with one fixture host pre-granted. Set SCROLL_BROWSER to an absolute executable path to repeat with a compatible Chromium browser. Chrome 159 timed out twice during automated loading. [Playwright documents limitations on sideloading](https://playwright.dev/docs/chrome-extensions). Native installation, permission prompts and revocation still need manual verification on each browser. No claims for Firefox, Safari, mobile or other untested browsers.

The worker validates protocol 1 before dispatch. Extension pages disallow network connections, embedded frames and object loads through manifest policy. Existing host-grant checks and receipt storage remain. This is not a security audit. The calmer layout uses short transitions and an amber beam. Chart values are derived on state refresh rather than every animation frame. The five-wheel display saturates above 99,999 km. The text total remains authoritative.

## Previous baseline · 0.1.0

## Verified on Windows

Node 26.14, npm 11.21, Playwright Chromium 161 in headless mode. The minimum Chrome version of 120 is a design target. Installed desktop Chrome was not driven.

| Phase | Working result | Evidence |
| --- | --- | --- |
| Feasibility | Extension loads with no site grants or registered collectors | Unmodified build in a clean profile |
| Measurement | Fractional offset traces, reversals, invalid samples, boundary conversion, date windows, retrospective targets and suppression | Four Vitest domain tests |
| Capture | Actual scroll events on a synthetic page, including a nested scroller | 10,000 down, 5,000 back and 500 nested after seeding produced 15,500 CSS px |
| Ledger | Idempotent writes, concurrent sequences, stale deliveries, generation rotation, disabled effects | Three fake-indexeddb tests plus real browser persistence after profile restart |
| Interface | Period controls, custom milestone, first burst, second silent award, pointer passthrough style, removal, reduced-motion cancellation, pause, resume and reset | Playwright journey in a separate fixture copy with one pre-granted test host |

The fixture title, address and private text were absent from inspected record keys and values. This is a targeted check, not a comprehensive privacy audit. Only the fixture copy has a required host. Native Chrome approval and revocation still need manual testing. Screenshots in test-results are synthetic and regenerated by the suite.

## Implementation map

- src/domain.ts contains pure measurement, date and award rules. The first sight of a nested element establishes a baseline. The first step is missed. Scripts, layout jumps and both scroll directions count. Horizontal travel, frames, background tabs and transform-only motion are excluded. Resize rebases offsets. Some zoom and restoration changes can be missed.
- src/collector.ts batches only while dirty, with lifecycle flushes and bounded retries. No continuous timers. The worker checks actual grants for each received batch. Unsent movement can be lost on abrupt closure. A stale retry older than a minute is dropped.
- src/worker.ts and src/access.ts reconcile optional grants. Only the popup can change settings. Registration changes and controls notify open tabs. Reload existing pages after granting access.
- src/ledger.ts uses idb over extension IndexedDB. One versioned state record contains settings, days, lifetime, generation and journal. Separate receipt keys combine opaque browser document IDs with random stream IDs. No page address, domain, title, text, inputs or tab ID is stored by the ledger. Browser-managed permissions and registered matches necessarily identify allowed hosts. Streams rotate after 12 active elapsed hours. Receipt expiry is 24 hours after the last write and cleanup runs on new streams. Old daily buckets are pruned on travel. Dormant records may remain until further activity or reset.
- src/popup.ts and static/ own the 420 px minimalist hybrid instrument cluster (brushed-aluminum 5-drum mechanical odometer with 0.1 m tenths carry-over, hoverable 30-day ledger pulse bars from `state.days`, real-world scale landmark badges, and recessed smoked-glass amber-orange Moto Halo kilometer pod with auto-gearing and a car-ignition startup sweep), journal, period controls and onboarding. src/effects.ts renders a procedural `<canvas>` amber-neon horizon sweep and spark cascade inside a temporary closed shadow host. Pages may notice the host. Preview does not change history. A single cue per local date limits interruptions even if several custom awards are earned. See [docs/handoff.md](handoff.md) for the full visual upgrade changelog and extension hooks.

## Before public distribution

1. In regular Chrome, decline access, grant only one hostname, reload and compare with an unrelated tab. Revoke, reload and verify no further writes. Repeat for all pages. Test incognito exclusion, internal pages, PDFs and extension updates.
2. Exercise hardware input, mixed displays, browser zoom, history restoration, focus changes and worker shutdown during retries. Test storage failures, offline restart and migration before changing the schema.
3. Profile real devices against the roadmap budgets. Review network traffic and accessibility, including large text, screen readers, full-screen pages and forced colors. Test the real toolbar popup, not only its document in a browser tab.
4. Run the reader study and cross-platform beta with consent. Review store permissions and disclosures before publishing. No store submission or external distribution has been made.

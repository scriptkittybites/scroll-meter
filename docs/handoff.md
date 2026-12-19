# AI Handoff: Visual & Motion Upgrade Notes

**Current build 0.1.6** includes the narrower tenths drum with centered resting digits and matching `0.1 m` headline readout (`10–999.9 m`), thousandth-mile target precision, local unit preferences, a live speed needle and milestone captions. Consult [beta results](beta.md) and [celebrations](celebrations.md) for current behavior. The original design handoff below describes 0.1.0.

This document summarizes the visual and animation upgrades applied to **Scroll Meter `0.1.0`**, why each decision was made, what core modules were intentionally left untouched, and which flexible extension seams are ready for the next AI collaborator to finish the project.

---

## 1. What Was Changed (File-by-File)

| File | Summary of Changes |
| --- | --- |
| `static/popup.html` | Widened the minimalist popup shell to house `<canvas id="instrument" width="420" height="214">`, added a `.readout-bar` pairing `#distance` with a real-world scale comparison badge (`#landmark`), updated the header icon to match the amber Moto Halo gauge, and kept every existing control/status/test selector (`#distance`, `#pause`, `#settings`, `#prefs`, `#effects`, `#preview`, `#target`, `#targets`, `#clear`, `#journal`, `#count`, `#entries`, `#status`, `#access`, `#site`, `#all`, `#revoke`, `#error`) intact. |
| `static/popup.css` | Updated popup width from `360px` to `420px`, tuned clean warm-stone/obsidian minimalist surfaces to complement the brushed-aluminum chassis, styled `.readout-bar` and `.badge`, and removed the old `#marker` SVG transform CSS transition. |
| `src/popup.ts` | Replaced the static SVG valley and corner-clumped `<use href="#flower">` loop with a HiDPI procedural `<canvas>` **Hybrid Instrument Cluster**:<br>• **Left panel:** Brushed anodized aluminum faceplate with procedural grain, 5 rolling cylindrical split-drums (`0.1 m` orange tenths barrel under `10 km`, shifting to whole meters at `10 km+`) with `9 → 0` mechanical carry-over, live status/calibration LED pill, and interactive **30-Day Ledger Pulse** bars bound to `state.days` (with per-day hover inspection).<br>• **Right panel:** Recessed CNC-beveled smoked-glass **Amber-Orange Moto Halo Bike Pod** (`240°` sweep) with comet-tail neon halo, 40 phosphor-illuminated ticks, 20 inner throttle/RPM LED segments, perimeter pointer, center digital `KM ODO` sub-hub, and auto-gearing scale (`1 km → 10 km → 100 km+`).<br>• **Car-Ignition Startup Ceremony:** Full-scale redline calibration sweep (`~1,180 ms`) on popup open (and on canvas click), auto-idling the `requestAnimationFrame` loop at `0%` CPU once spring physics settle, and snapping immediately when `prefers-reduced-motion: reduce` is active. |
| `src/effects.ts` | Replaced the 14 DOM-parsed SVG daisy shapes (`990 ms` 3-keyframe linear drop) with a single high-DPI `<canvas>` inside the same closed Shadow DOM host (`[inert][aria-hidden="true"]`, `pointer-events: none`). Renders a `1,320 ms` **Amber-Neon Horizon Tachometer Sweep & Luminous Spark Cascade** with air drag, sinusoidal breeze sway, additive radial glow, watchdog cleanup (`1,550 ms`), and immediate teardown on `prefers-reduced-motion`, `blur`, or `fullscreenchange`. |
| `tools/icons.mjs` & `static/icon*.png` | Updated the Playwright icon rasterizer and regenerated `16`, `32`, `48`, and `128` px PNG toolbar icons to match the dark-obsidian & amber Moto Halo gauge. |
| `static/manifest.json` | Updated the extension description to reflect the split-drum odometer and amber Moto Halo gauge while keeping permissions, MV3 worker, and CSP defaults unchanged. |
| `dist/*` & `Scroll-Meter-0.1.0.zip` | Rebuilt via `npm run build` and repackaged cleanly. |

### Intentionally Untouched Core Modules & Tests
- **`src/domain.ts`**, **`src/ledger.ts`**, **`src/collector.ts`**, **`src/worker.ts`**, and **`src/access.ts`** were **not modified**. All measurement math (`96` CSS px/in), stream sequence validation, IndexedDB transactional receipts, 90-day retention pruning, and zero-URL privacy guarantees remain 100% intact.
- **`tests/domain.test.ts`**, **`tests/ledger.test.ts`**, and **`tests/browser.spec.ts`** were **not weakened or altered**—all `7/7` Vitest unit tests and `2/2` Playwright Chromium end-to-end tests pass against the new UI and effects.

---

## 2. Why These Changes Were Made

1. **Eliminated Flat Stock-SVG Look & Rigid Linear Motion:** The previous flat polygon hills, triangle trees, and 3-keyframe 2D-spinning flower cutouts felt stiff and stock-like, and `#marker` had a startup bug where CSS `transition: transform` caused the red dot to fly diagonally from `(0, 0)` across the sky on open. Procedural `<canvas>` lighting, cylindrical barrel shadows, damped spring needle physics, and additive light sparks provide authentic tactile craft without external assets or UI frameworks.
2. **Authentic Car / Motorcycle Cold-Start Feel:** Per user direction, opening the popup now feels like turning the key on a modern car or superbike—waking the smoked-glass pod, sweeping the amber-orange arc and needle to redline `MAX` while spinning up the drums and 30-day equalizer bars, then spring-settling onto actual distance while preserving the dashboard's uncluttered minimalism.
3. **Removed the `1 km` Visual Ceiling & Added Human Scale:** Previously, all visual progress froze permanently once `meters(state.px) >= 1000`. Auto-gearing (`1 km`, `10 km`, `100 km` ranges) plus real-world landmark badges (*Statue of Liberty 93 m*, *Eiffel Tower 330 m*, *Burj Khalifa 828 m*, *Golden Gate 2.74 km*, *Mt. Everest 8.85 km*, *Marathon 42.2 km*) keep both early meters (`0.1 m` tenths wheel) and multi-kilometer totals expressive.
4. **Surfaced the Existing `state.days` Dataset:** `state.days` already stored 90 days of local totals in IndexedDB without any visual chart. The 30-day equalizer strip on the left faceplate makes daily history visible and hover-inspectable with zero schema changes.

---

## 3. Flexible Areas Left Open for Collaboration

The architecture keeps clear, modular seams where you can extend or polish the project next without fighting tight coupling:

1. **Selectable Instrument & Chassis Themes (`src/popup.ts` & `src/effects.ts`):**
   - `drawRightAmberPod`, `drawLeftOdometer`, and `amberPalette` in `src/effects.ts` isolate their color tokens cleanly. You can easily add a theme toggle in `#prefs` (e.g., *Amber-Orange*, *Electric Cyan Moto*, or *Full Dark-Mode Stealth Chassis*) persisted on `State` (remember to add a schema/migration test if bumping `State.version`).
2. **Interactive Period Views & Bar Click Scrubbing (`src/popup.ts`):**
   - `barHits` already tracks hitboxes, dates, and meter values for the past 30 days. Clicking a day bar (or switching between `Today`, `7 days`, and `30 days`) could lock/scrub the odometer drums to that specific day or expand a 7/30-day summary drawer.
3. **Local Keepsake Card / PNG Snapshot Export (`src/popup.ts`):**
   - Because `#instrument` is a self-contained `<canvas>`, exporting a privacy-safe local milestone card (`canvas.toBlob(...)`) from `#journal` requires no external libraries or permissions.
4. **Dynamic Toolbar Gauge Icon / Badge (`src/worker.ts` + `tools/icons.mjs`):**
   - `worker.ts` can optionally update `chrome.action.setIcon` or a subtle badge indicator as today's distance crosses gears (`100 m`, `1 km`, `5 km`).
5. **Remaining Release Gates (`docs/roadmap.md` & `docs/beta.md`):**
   - Independent message-protocol versioning, optional physical screen-DPI calibration (kept separate from standard `96` CSS px/in awards), 60-second performance trace sign-off on modest hardware, and manual desktop Chrome permission/revocation QA remain ready to execute.

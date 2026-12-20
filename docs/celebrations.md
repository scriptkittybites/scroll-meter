# Milestone horizon celebration

Version 0.1.8 unlocks the seven starter milestones (`100 m` through `100 km`) behind a clean single-page **Edit / Done** toggle in Settings (read-only milestone pills at rest; in-place add, inline value edit, remove and **Restore defaults** when editing) while keeping the five-second caption with a bold amber heading, highlighted distance and small app name in the closed shadow root. Only the winning delivery receives the highest new threshold and unit choice. The page can observe the host and anyone looking at the screen can see the caption. Disable milestone celebrations in Settings to hide both the sparks and caption.

> **Visual Upgrade Note:** The in-page celebration renderer in `src/effects.ts` was upgraded from 14 DOM-parsed SVG silhouettes to a single closed-Shadow-DOM `<canvas>` **Amber-Neon Horizon Tachometer Sweep & Luminous Spark Cascade** (`two waves from the corners over 3,000 ms`, additive glow, air drag, and sinusoidal drift) matching the popup's amber Moto Halo gauge while preserving every policy, privacy, and reduced-motion invariant below. See [docs/handoff.md](handoff.md) for details.

## Award policy

Ship seven starter lifetime markers at 100 m and 1, 5, 10, 25, 50 and 100 km. Every milestone—including starter defaults—can be edited, removed or restored via **Restore defaults**, up to 27 active unique positive targets bounded to 100,000,000 m. The congratulations caption names the highest new marker. Existing installations merge starter targets on v1-to-v2 upgrade, retain award dates and silently mark passed distances. Sort by distance. A threshold’s stable key is its lifetime meter value within the current history. Changing the artwork, deleting and re-adding a target, restarting Chrome or crossing midnight never rearms it. Only clearing history starts a new set. Adding or editing to a target already reached marks it passed without a burst. Preserve earned journal entries when editing or removing targets.

During the ledger transaction select every unearned target where previous distance < target ≤ new distance. Insert each unique award and its earned local date alongside the updated total. Serialize configuration edits through the same stores. If several targets fall in one batch, record all and send one cue. Save the last burst date transactionally. On the same local date further awards enter the journal silently. This favors quiet reading. An earlier custom target may suppress that day's kilometer burst. The journal still records each award. Midnight or a time-zone change can put two nearby crossings on different dates.

Emit only after commit, only for a new crossing, once to the originating document via its batch reply. The stream and sequence identify the cue. Never broadcast, enqueue for later or replay on retry. Check the source is still visible, focused, enabled and within two seconds of sending the batch. Drop stale cues and overlapping effects. If rendering fails, the award remains earned. Exact-once visible delivery cannot be guaranteed across crashes. Guarantee one recorded award and at most one live effect per threshold.

## Archived motion study and original effect proposal

Imagine a small gust through a window box. A loose fan of five-petal flowers, paired leaves, gold dots and curved paper slivers lifts from three pockets along the bottom edge. Leave the center of the reading area clear. No banner, audio, vibration, flash or screen shake.

| Time | Direction |
| --- | --- |
| 0–160 ms | Stagger small shapes from just below the viewport, mostly near the outer thirds. |
| 160–650 ms | Rise rapidly then ease toward an apex at 12–28% of viewport height, capped at 220 px. Drift sideways 12–50 px with gentle independent rotation. |
| 650–1,150 ms | Petals tip and settle about 16 px while fading. Remove the entire layer by 1,300 ms. |

Use 14 shapes at 1 km, 8 on narrow screens, hard cap 18. Mix 8–24 px silhouettes with two larger blossoms up to 32 px. Coral, apricot, marigold and jade echo the meadow. Use deterministic seeded variation for design reviews. Tune with small viewport and dark-background fixtures.

## Archived effect boundary

- **Policy** decides awards and suppression without DOM access. **Presenter** checks user preference, current motion setting, visibility, fullscreen and lifecycle. **Theme** supplies packaged SVG silhouettes, palette, trajectory presets and timing within presenter limits. **Renderer** owns mount, play and idempotent disposal. A theme cannot read the ledger or page. Test with a no-op renderer. A future firefly pack should only require assets and a preset.
- Default to system motion preference with a separate off switch. With [reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) or effects off, mount nothing. Keep the static meadow and accessible journal text in the popup. Cancel immediately on preference changes, blur, hidden, pagehide, fullscreen, pause or reset. Never steal focus or inject live announcements into a site.
- Mount one transient fixed, clipped, pointer-transparent, inert, aria-hidden host with isolated shadow styles. Use packaged inline vectors and Web Animations transform and opacity keyframes only. Never measure the page per frame. No global CSS, scroll locking, timers while idle or external requests. Remove nodes, animations, timeout and temporary listeners on completion, cancellation or error. Use a cleanup watchdog. Skip incompatible pages. Never compete with browser top-layer UI.
- A page can observe a transient host even with shadow isolation. Keep identifiers and totals out of the DOM, use generic artwork and explain that sites may infer a celebration. Offer the off switch during onboarding. A preview in settings uses sample data, never writes awards and obeys motion preferences.

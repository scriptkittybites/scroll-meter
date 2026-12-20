# Celebrations

Crossing a lifetime milestone triggers a short spark animation and toast card on the active page, limited to at most one celebration per local calendar day.

## Milestone behavior

- Fresh installs start with 7 targets: `100 m`, `1 km`, `5 km`, `10 km`, `25 km`, `50 km`, and `100 km`.
- Under **Settings -> Lifetime milestones -> Edit**, you can add, edit, or delete any target (up to 27 total, from 1 m to 100,000,000 m), or hit **Restore defaults** to bring the starter ones back.
- Earned awards stay recorded in the Milestone Journal by distance. Deleting and re-adding a distance you already passed marks it `"Already passed"` instead of playing the animation again.
- If you cross multiple targets in one batch or on the same day, all of them are logged in the journal, and only the first crossing of the day shows the overlay.

## Overlay details

- Mounted inside a temporary full-viewport host with `pointer-events: none`, `inert`, `aria-hidden="true"`, and a closed shadow root so clicks and scrolling aren't blocked.
- Shows two waves of corner sparks on `<canvas>` (3s) and a 5s toast naming the milestone in `m`/`km` or `ft`/`mi`.
- Skipped automatically if `prefers-reduced-motion: reduce` is enabled or if celebrations are unchecked in Settings, and cancelled right away on tab blur or fullscreen.

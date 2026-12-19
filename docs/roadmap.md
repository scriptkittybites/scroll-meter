# Delivery and validation

Each phase has a working local beta slice. See [beta results](beta.md) for completed checks and remaining work. Checkboxes below represent the full release gate for each task. Performance numbers are proposed budgets.

## 0 · Prove feasibility

- [ ] After implementation approval, build disposable fixtures for a long article, nested feed, restored tab and hostile page styles. Verify optional permissions, revocation, top-frame targeting and worker wake-up on stable Chrome. Record OS, versions and fixture results.
- [ ] Review the instrument cluster and milestone horizon cue with five readers using the [product study](product.md). Check that people understand estimated distance. Revise copy before adding extra art.

Gate — verify that permitted pages can be tracked and revoked, and that the unit explanation works. If nested scrolling proves unreliable, explicitly limit beta coverage and identify unsupported feeds.

## 1 · Pure domain

- [x] Build the accumulator, calendar windows, conversion, formatting and milestone policy without browser dependencies.
- [x] Version the message protocol independently of the stored state before incompatible changes.
- [ ] Test fractional reversals, equal offsets, invalid values, fresh baselines, exact threshold equality, overshoot, duplicate targets, retroactive edits, cooldown and reset. Verify 96,000 px gives 25.4 m. Test midnight, daylight saving and time-zone changes with a fake clock.

Gate — deterministic trace replays produce expected totals and awards. Property tests show nondecreasing lifetime between resets and independence from batch splits for identical travel within floating-point tolerance.

## 2 · Browser capture

- [ ] Build permission onboarding and collector against a fake sink. Exercise mouse, precision trackpad, touchscreen, arrows, space, Page Down, thumb drag, smooth links and scripted movement.
- [ ] Test zoom at 80%, 100%, 125% and 200%, mixed-DPI monitors, resize, background windows, back-forward cache, infinite lists, nested panels, iframes, frames with denied access and restricted pages. Automate repeatable traces, verify momentum and touch on hardware.

Gate — within 1 CSS px of known monotonic travel over 10,000 px after seeding. Zero credit for stationary wheel input, hidden fixtures or reactivation jumps. Document loss for rapid reversals and virtual list resets separately.

## 3 · Durable local ledger

- [ ] Implement transactional writes, migrations, pruning, settings and snapshot delivery. Exercise two racing tabs crossing 1 km, lost acknowledgements, worker termination before and after commit, blocked upgrades, quota failure, browser restart and stale writes after reset.
- [ ] Inspect stored records, extension logs and extension-origin network traffic on synthetic pages containing recognizable private strings. Verify no private strings or outbound requests. Test pause, permission removal and deletion with open tabs.

Gate — all accepted sequences counted once, one award at the threshold, no stale history restored. Report observed loss from forced tab closes.

## 4 · Experience and release

- [ ] Build the popup and journal first against fixed snapshots. Add the settings preview, live adapter and [milestone renderer](celebrations.md). Test empty, paused, denied, error, very large totals and every time scope.
- [ ] Capture seeded frames at start, apex and disposal. Test combined crossings, retries, navigation, missing renderer, preference changes mid-flight, fullscreen, keyboard focus, screen reader output, contrast, click-through and uninterrupted scrolling. Confirm no overlay under reduced motion.
- [ ] Compare three 60-second traces with and without the extension on a modest laptop. Use browser performance and memory tools. Target p95 collector work below 0.5 ms per event, no forced layout attributable to tracking, no idle polling, one regular message per active second, popup freshness within two seconds and no extension-caused task over 50 ms. Compare dropped frames during bursts against baseline. Inspect retained nodes after 100 previews. Reduce particle count or disable effects if budgets fail.
- [ ] Run a local beta on Windows and macOS. Document known limitations, actual browser support, permission rationale, deletion controls, privacy disclosure and reproducible build steps. Review store submission requirements before distribution.

Gate — release only after the accuracy, privacy, accessibility and performance checks pass. Save results alongside the relevant decision and update the README whenever scope changes.

## Later bets

1. Validate return interest with voluntary interviews. Try local postcard export and a second theme against the same snapshot. Add personal records only if users want them.
2. Prioritize missing coverage from beta reports. Investigate frame attribution and virtual lists with separate accuracy fixtures. Evaluate Firefox and mobile independently.
3. Explore calibrated display travel or illustrated city routes only if users understand the distinction from standardized units. Keep sync, accounts, leaderboards and per-site histories outside the current plan.

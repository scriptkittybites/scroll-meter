# Changelog

## 0.1.8
- Unlocked the default milestones (100 m to 100 km) and put milestone editing behind an **Edit / Done** button in Settings so the main settings view stays clean.
- Fixed `form { display: flex }` overriding the `hidden` attribute in CSS.
- Added tests for editing, removing, and restoring default milestones.

## 0.1.7
- Kept the milestone celebration toast on screen for 5 seconds with clearer text and two corner spark waves.
- Added simpler unpacked install steps to the README.

## 0.1.6
- Made the orange tenths wheel narrower with a wider decimal gap so `37.1 m` doesn't look like `371 m`.
- Centered resting wheel digits and matched the headline to `0.1 m` precision between 10 m and 1 km.

## 0.1.5
- Fixed rounding drift when adding custom mile targets to `0.001 mi`.

## 0.1.4
- Added starter milestones up to 100 km and migrated older totals silently without replaying past alerts.
- Added `SECURITY.md`.

## 0.1.3
- Added milestone distance text inside the celebration shadow root.
- Hooked the inner dial ring up to the 80 ms speed port and added a transaction rollback test.

## 0.1.2
- Added live scroll speed on the needle (`0-2 m/s` or `0-5 ft/s`) while the popup is open.

## 0.1.1
- Added `km` / `mi` unit switch in Settings.
- Added message protocol checks and stricter CSP rules in `manifest.json`.

## 0.1.0
- First working Manifest V3 build with passive scroll tracking, local IndexedDB storage, canvas odometer + speed gauge, and milestone sparks.

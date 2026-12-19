# Tactile odometer & amber Moto Halo

> **Visual Upgrade Note:** The original static cut-paper SVG meadow described in early studies below was upgraded in `0.1.0` to a procedural `<canvas>` **Hybrid Mechanical Split-Drum Odometer + Recessed Amber-Orange Moto Halo Bike Pod** with a car-ignition startup calibration sweep, auto-gearing kilometer scales, real-world landmark badges, and hoverable 30-day ledger bars. See [AI Handoff & Visual Upgrade Notes](handoff.md) for the rationale, file map, and open extension points.

The [local beta](beta.md) uses real totals from first launch. Only the explicitly labeled celebration preview simulates a milestone cue. The following design study includes product principles and future refinements.

## Audience and promise

For curious readers who finish a browsing session surprised by how much they saw. Give them a sense of scale without scoring their habits. A kilometer describes content travel. It says nothing about steps, calories, attention or time well spent. Avoid streaks, rankings and prompts to scroll farther.

## What is already available

| Public listing | Advertised experience | Consequence for us |
| --- | --- | --- |
| [Scroll Miles](https://chromewebstore.google.com/detail/scroll-miles/clembmegdbjahnkadhogeldgfdjjljme) | Lifetime pixels and metric or imperial distances | Conversion alone makes a useful utility but gives people little reason to revisit it. |
| [FeedMiles](https://chromewebstore.google.com/detail/feedmiles/cedlgcffnhhflhhedmefmokcmnjamkdl) | Selected feeds, screen-size conversion, period charts, comparisons and milestone alerts | Even a polished stats panel with celebrations overlaps. Invest in persistent illustration and explain the scale. |

These are listing claims. We have not tested their accuracy, privacy or adoption. The opportunity is a hypothesis about the experience, not a claim of market exclusivity.

## First session

1. Show a sample scene labeled Preview. Explain “We count how far pages move up and down. We save totals on this device without saving the pages you visit.” Explain why the browser asks for access. Offer this site, all web pages, or later. Show reload guidance for existing tabs.
2. The toolbar popup opens on Today. A large distance sits above a cut-paper valley. One thin path winds through it. Below, a caption reads “Lifetime trail · 742 m of 1 km”. Keep the two time scopes explicit. A small line reads “Estimated from page movement” and opens the measurement explanation.
3. Switch between Today, Last 7 days, Last 30 days and Lifetime. Only the headline and period caption change. The valley belongs to lifetime. At zero show a trailhead and a tracking status. Distinguish paused, permission needed, unsupported page and storage errors from a quiet day.
4. At one kilometer a brief spray of flowers rises from the page edge. The valley permanently gains a wildflower meadow. Users who disabled motion or missed the moment discover the same meadow and a text entry in the milestone journal.
5. A settings view holds site access, pause, celebration preferences, thresholds and clear all. Confirm destructive clearing with the scope and explain that achievements can be earned again.

## Art direction

Design for a compact 360 CSS px popup with a single column that reflows at larger text sizes. Warm paper sky, deep ink type, layered sage hills, coral blooms and saffron pollen. Use tabular numerals and a system sans. Keep labels on solid surfaces. The trail has ten bends, each representing 100 m, and a marker interpolates along its length. A caption like “Six 100 m straightaways” makes the scale concrete. After 1 km keep the meadow, show the full total and use a separate next-marker caption when configured. Never wrap progress silently.

Draw scenery as original layered SVG. On opening, reveal only the new stretch over 300 ms, or paint the final state immediately for reduced motion. No perpetual movement. Provide a keyboard-accessible journal with text equivalents, visible focus, 4.5:1 body contrast and labeled controls. Do not rely on color to signal progress.

## Experiments after launch

Try a night sky where earned blooms become constellations, or a vertical geological core with one stratum per day. Both consume the same aggregate snapshot. A future postcard could export local artwork, chosen period and rounded total after preview, without dates by default. Defer geographic routes until a curated route length, attribution and offline artwork are available. A route should never suggest knowledge of the reader’s location.

Test with five consenting readers using synthetic totals. Ask them to explain the number, distinguish today from lifetime, locate pause, and describe what changed after crossing. Aim for four of five to answer each unaided. Ask separately whether the burst interrupted reading and whether they would revisit the meadow. Compare with a plain counter before commissioning more themes. Record feedback with consent outside the extension.

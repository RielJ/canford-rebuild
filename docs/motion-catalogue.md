# Motion catalogue (Pinion DS frame 09, extracted)

Source: Pinion file 01MA2QFES66TN6EQK0K6BNFZQ0, node 1V9-0. Each section comment `Motion · <Section>` references these IDs.

| ID    | Recipe         | Where                                      | Trigger                                               | What moves                                                                                                                             | Timing            | Reduced          |
| ----- | -------------- | ------------------------------------------ | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ---------------- |
| MO-01 | header-state   | Every page                                 | Scroll past 80 px                                     | Transparent over the photo → limestone bar (bg 92% + blur 12 px), text to ink. Hides on scroll down past 600 px, returns on scroll up. | base · standard   | Instant swap     |
| MO-02 | hero-settle    | Every photo hero                           | Page load, fonts ready                                | Photo scale 1.08 → 1 and fades in; scrims fade in over the first 600 ms. Glass card rises y 24 → 0 at 800 ms.                          | tide · settle     | Fade, 160 ms     |
| MO-03 | line-rise      | H1, section headings                       | Load at 300 ms, or in view at 80%, once               | Split into lines, each masked: yPercent 110 → 0, stagger 90 ms. Supporting copy fades up 200 ms after.                                 | reveal · settle   | Fade only        |
| MO-04 | reveal         | Cards, facts, rows, forms                  | In view at 85%, once (batch)                          | y 16–40 → 0 and opacity 0 → 1. Stagger 60–100 ms, at most six items per batch.                                                         | reveal · settle   | Fade, 160 ms     |
| MO-05 | image-wipe     | Articles, case photos                      | In view at 80%, once                                  | clip-path inset(0 0 100% 0) → inset(0). The glass panel on it fades up 200 ms later.                                                   | tide · settle     | Fade             |
| MO-06 | rule-draw      | Service rows, ledger, steps                | In view at 80%, once                                  | Hairline or brass rule scaleX 0 → 1 from the left, stagger 100–140 ms. Row text follows, y 12 → 0.                                     | reveal · settle   | Drawn at rest    |
| MO-07 | path-draw      | Parcel boundary, routes                    | Load (hero) or in view at 75%                         | SVG stroke draws around the parcel or along the route, then labels fade in one by one, stagger 80 ms.                                  | tide · tide       | Drawn at rest    |
| MO-08 | count-up       | Prices, totals, facts                      | In view at 85%, or on value change                    | Number tweens from 0 (or the old value) to the new one in tabular figures, snapped to its unit ($m to one decimal, m² by 10).          | reveal · settle   | Final value      |
| MO-09 | drift          | Hero and photo bands                       | Scroll, scrubbed                                      | Photo yPercent −8 → 8 (hero 0 → 12). Image is at least 20% taller than its box. Text never drifts.                                     | scrub · none      | Static           |
| MO-10 | sticky-sync    | Agent card, filter bar, milestone stage    | CSS position: sticky                                  | Panel stays in view beside a scrolling column. One ScrollTrigger per row reports the active item. No JS pinning of the page.           | —                 | Same             |
| MO-11 | stage-swap     | Hero card, map card, milestones, carousels | Active item changes (sync, click, keys, 6 s autoplay) | Photo crossfades or wipes. Content out y −8, in y 8. Price counts (MO-08). Autoplay pauses on hover, focus and off-screen.             | slow · standard   | Instant swap     |
| MO-12 | lot-fill       | Case study lot grid                        | In view at 70%, once                                  | Lots fill limestone in the order they sold, stagger 8 ms (about 700 ms). Sold count and timeline run alongside.                        | reveal · standard | Filled at rest   |
| MO-13 | card-hover     | Photo cards, articles                      | Hover or focus, fine pointer                          | Photo scale 1 → 1.04. Glass panel lifts y −6. Arrow fills limestone. Transform only; one blurred layer per card.                       | slow · settle     | Arrow only       |
| MO-14 | pill-slide     | Chips, tabs, view toggle                   | Select                                                | Active background slides to the chosen option (Flip); label colour swaps under it.                                                     | base · standard   | Instant          |
| MO-15 | filter         | Opportunities, ledger, logo wall           | Filter change                                         | dim: non-matches fade to 0.14. flip: grid re-flows (Flip), leavers fade y 8. Totals count (MO-08).                                     | base · standard   | Instant          |
| MO-16 | hover-preview  | Service rows, ledger                       | Hover a row, fine pointer                             | A photo for the row scales 0.8 → 1 and follows the pointer (quickTo 300 ms), clamped to the section. The cursor stays native.          | quick · settle    | None             |
| MO-17 | drag-rail      | Card rails, carousels                      | Scroll, drag, arrows, keys                            | Native scroller with scroll-snap. Mouse drag with inertia on fine pointers; arrows step one card; a progress rule scrubs.              | slow · settle     | No inertia       |
| MO-18 | disclose       | Accordion, ledger row, filters             | Open or close                                         | Height via grid rows 0fr → 1fr; content fades up 8 px; plus rotates 45°.                                                               | base · standard   | Instant          |
| MO-19 | form-states    | Appraisal, register, enquiry               | Focus, validate, submit                               | Underline 1 → 2 px brass on focus. Step label crossfades. Button → progress → tick. Errors fade in; nothing shakes.                    | quick · standard  | No movement      |
| MO-20 | live-status    | Countdown, open-now dot, active marker     | Every second, or on status change                     | Changed digits roll (yPercent 0 → −100, new 100 → 0). Status dot pulse ring, 2.4 s: the only loop, paused off-screen.                  | base · settle     | Static, no pulse |
| MO-21 | map            | Opportunities, track record, location      | Map load, marker hover or select                      | Markers drop in, stagger 40 ms. Hover: scale 1.12 + glass tooltip. Select: brass pill, one pulse, panTo, card swaps (MO-11).           | base · settle     | Jump, no pan     |
| MO-22 | shared-element | Gallery, card → site detail                | Open                                                  | The photo morphs into its next position (Flip or View Transitions); everything else crossfades.                                        | slow · tide       | Crossfade        |

## Signature moment: "The coast settles" (DS 09, frame 1XH-0)

Home hero only. Other photo heroes run MO-02 alone. It plays once per session, and the nav and both
buttons work from 0 ms.

| Start (ms) | Element           | Motion                                                 | Timing                    |
| ---------- | ----------------- | ------------------------------------------------------ | ------------------------- |
| 0          | Photo             | scale 1.08 → 1 (MO-02)                                 | tide (1200) · ease settle |
| 150        | Headline          | rises 24 px and fades, as one block (not masked lines) | reveal (900) · settle     |
| 400        | Sale pins 01 → 06 | drop in, 80 ms apart (MO-21)                           | base (240) each           |
| 900        | Sale card         | rises                                                  | slow (480)                |
| 1380       | Pin 03            | activates; the 6 s autoplay starts                     | quick (160)               |

There is no survey boundary line and no lot tag. With reduced motion, the hero loads at rest and
autoplay stays off until the visitor navigates.

In code: `data-settle-card-at="900"` on the hero (`heroSettle`),
`data-line-rise="lift"` and `data-motion-delay="150"` on the copy (`lineRise`), `data-motion-delay="400"`
and `data-motion-stagger="80"` on the pins (`markerDrop`), and `data-stage-arm="1380"` (`stage`).

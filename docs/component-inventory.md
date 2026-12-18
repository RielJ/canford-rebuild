# Component inventory (Pinion "· Final" frames, threads of the current session)

Source file: Pinion 01MA2QFES66TN6EQK0K6BNFZQ0. Each site page has its own Pinion page (desktop frames on
the left, mobile on the right). The design system (DS) is page p-1-0 and has no open threads. Page p-d-0 is
empty and is ignored, and so are its old threads (`/tmp/cf/frames/_orphans.md`).

Precedence, highest first:

1. The open comment threads on each page (`/tmp/cf/threads/<page>.txt`): these set motion IDs and placeholder data.
2. The DS frames on p-1-0: DS 09 for motion (`docs/motion-catalogue.md`), DS 07/08 for parts (`src/components/ui/variants.ts`).
3. The frame trees (`/tmp/cf/frames/<frame>.md`).
4. Older digest comments. Where they disagree with item 1, item 1 wins.

All 33 frames are "· Final". Node ids did not change in the move.

## 1. Page map

| #   | Page              | Pinion page | Route (proposed unless built) | Desktop frame(s)                                                            | Mobile frame(s)                                                             |
| --- | ----------------- | ----------- | ----------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| P1  | Home              | p-g-0       | `/` (built, partly)           | 2I5-0                                                                       | K8O-0 · Menu KQA-0                                                          |
| P2  | Opportunities     | p-h-0       | `/opportunities`              | 4GZ-0                                                                       | I40-0 · Map view RB2-0                                                      |
| P3  | Site detail       | p-i-0       | `/opportunities/[slug]`       | 4ZA-0                                                                       | RDT-0 (new)                                                                 |
| P4  | Track record      | p-j-0       | `/track-record`               | 6J6-0                                                                       | RO5-0 (new)                                                                 |
| P5  | Sell with us      | p-k-0       | `/sell-with-us`               | FM4-0                                                                       | LPE-0                                                                       |
| P6  | Book an appraisal | p-l-0       | `/appraisal`                  | Step 1 IV9-0 · Step 2 IYZ-0 · Step 3 J2R-0 · Address search SFO-0 (560×626) | Step 1 OG0-0 · Step 2 OIX-0 · Step 3 OLT-0 · Address search SN3-0 (350×614) |
| P7  | Insights          | p-m-0       | `/insights`                   | GGX-0                                                                       | GOI-0                                                                       |
| P8  | Insight article   | p-n-0       | `/insights/[slug]`            | JSD-0                                                                       | JYI-0                                                                       |
| P9  | About             | p-o-0       | `/about`                      | M6E-0                                                                       | MP9-0                                                                       |
| P10 | Register (NDA)    | p-p-0       | `/register/[slug]`            | F7K-0 · Unlocked FIZ-0                                                      | GBX-0 (no unlocked frame)                                                   |
| P11 | Contact           | p-q-0       | `/contact`                    | IJM-0                                                                       | JNJ-0                                                                       |
| P12 | Not found         | p-r-0       | `404.astro`                   | LGM-0                                                                       | LJ2-0                                                                       |

The nav routes come from `src/lib/site.ts` `NAV`.

## 2. Motion: how the threads map to code

The catalogue is `docs/motion-catalogue.md` (DS 09, MO-01…MO-22). Recipes attach with `data-motion="…"`; the
registry is in `src/motion/index.ts`.

| ID    | Recipe         | In code                                                                              |
| ----- | -------------- | ------------------------------------------------------------------------------------ |
| MO-01 | header-state   | `src/motion/headerState.ts`                                                          |
| MO-02 | hero-settle    | `src/motion/heroSettle.ts`                                                           |
| MO-03 | line-rise      | `src/motion/lineRise.ts`                                                             |
| MO-04 | reveal         | `src/motion/reveal.ts`                                                               |
| MO-05 | image-wipe     | `src/motion/imageWipe.ts`                                                            |
| MO-06 | rule-draw      | `src/motion/ruleDraw.ts`                                                             |
| MO-07 | path-draw      | **missing** (P3 boundary and route, P10 success tick)                                |
| MO-08 | count-up       | `src/motion/countUp.ts`                                                              |
| MO-09 | drift          | `src/motion/drift.ts`                                                                |
| MO-10 | sticky-sync    | **missing** (CSS sticky plus one ScrollTrigger per row)                              |
| MO-11 | stage-swap     | `src/motion/stage.ts`                                                                |
| MO-12 | lot-fill       | `src/motion/lotFill.ts`                                                              |
| MO-13 | card-hover     | **missing** (CSS on fine pointers)                                                   |
| MO-14 | pill-slide     | **missing** (Flip)                                                                   |
| MO-15 | filter         | **missing** (dim or flip)                                                            |
| MO-16 | hover-preview  | **missing** (quickTo 300 ms)                                                         |
| MO-17 | drag-rail      | **missing**                                                                          |
| MO-18 | disclose       | **missing** (grid rows 0fr → 1fr)                                                    |
| MO-19 | form-states    | **missing**                                                                          |
| MO-20 | live-status    | `src/motion/livePulse.ts` plus `.pulse` in `src/styles/global.css` (2.4 s ring)      |
| MO-21 | map            | `src/motion/markerDrop.ts` covers the drop only; hover, select and panTo are missing |
| MO-22 | shared-element | **missing** (View Transitions)                                                       |
| —     | sheet          | `src/motion/sheet.ts` (mobile bottom sheet)                                          |

Hero rule (design-session update):

- Only the home hero (`src/components/home/HomeHero.astro`) runs the full signature sequence, "The coast settles"
  (DS 09, 1XH-0). It has no survey boundary line and no lot tag.
- Every other photo hero runs MO-02 hero-settle alone, plus whatever its own thread lists (MO-01, MO-03, MO-09, …).
- A hero's glass card or mobile bottom sheet rises 24 px → 0 at the ms its thread gives (800 or 900). This uses
  `data-settle-card-at` on `heroSettle`.

The P7, P8 and P9 threads describe motion in prose, with no MO ids. Map them to the catalogue like this:

| Prose in the thread                                                  | Use                                                                                                        |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| "photo settles 1.06 → 1 over 1.2 s / 1.4 s"                          | MO-02 (1.08 → 1, tide 1200)                                                                                |
| "headline lines rise 16 / 24 px, 80 / 90 ms apart"                   | MO-03                                                                                                      |
| "parallax 0.6x", "drifts 40 px", "map pans 12 px slower"             | MO-09                                                                                                      |
| "header fades to solid nav after 120 px"                             | MO-01 (80 px)                                                                                              |
| "cards fade up 24 px, 100 ms apart"                                  | MO-04                                                                                                      |
| "photo zooms to 1.04 over 600 ms", "arrow fills white / nudges 4 px" | MO-13                                                                                                      |
| "active chip fills ink in 200 ms", "brass marker slides"             | MO-14                                                                                                      |
| "grid cross-fades to filtered set"                                   | MO-15 (flip)                                                                                               |
| "numbers count up over 900 ms / 1.2 s"                               | MO-08                                                                                                      |
| "underline draws on focus", "button progress → confirmation"         | MO-19                                                                                                      |
| "contents box collapses / expands 240 ms"                            | MO-18                                                                                                      |
| "timeline rule draws, dots pop as it arrives"                        | MO-06 (plus an "Only here" dot pop)                                                                        |
| "pin ring pulses 2.4 s"                                              | MO-20                                                                                                      |
| "lime button"                                                        | `buttonClass({ variant: "inverse" })` (limestone). There is no lime token, so "lime" is read as limestone. |

## 3. Shared components

The status column says whether the component exists, needs extending, or is new. Node ids are desktop / mobile.

### 3.1 Layout and chrome

| Component                                 | Status | Where                                                                                                                                                  | Notes                                                                                                                                                                                                                                                                                                                                     |
| ----------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `layout/Header.astro`                     | exists | Every page. "Site header · over photo" 1440×80, e.g. 8MA-0, 9YM-0, R0G-0. Mobile 56 high (REV-0, RPA-0, I4X-0, HYS-0) or 64 high (OFV-0, P9R-0, GTY-0) | MO-01. Nav from `NAV`, phone 07 5538 8835, "Book an appraisal" button. On P2 the header hides on scroll down once the sticky filter bar docks.                                                                                                                                                                                            |
| `islands/MobileMenu.tsx`                  | exists | KQA-0 (Menu KQB-0)                                                                                                                                     | Opened from the mobile header (thread ODR-0).                                                                                                                                                                                                                                                                                             |
| `layout/Footer.astro`                     | exists | Desktop 1440×573 on every page: 2QB-0, 4NZ-0, 56G-0, 6SA-0, HXV-0, SB4-0/P54-0/SEW-0, IIU-0, L08-0, O5T-0, FI7-0, R5F-0, LMO-0. FIZ-0 has no footer.   | MO-04 reveal, stagger 70 ms (P10, P11, P12 threads). The newsletter subscribe uses MO-19 (thread KP5-0). Mobile link columns stay two across, every link a 44 px row (IAY-0). Mobile heights differ: 775 (K8O-0), 797 (LPE-0, GBX-0, JNJ-0, LJ2-0, P6), 817 (GOI-0, JYI-0, MP9-0), 915 (I40-0, RDT-0, RO5-0). Build one footer, not four. |
| `islands/DemoToaster.tsx` + `lib/demo.ts` | exists | Every demo action                                                                                                                                      | `add-to-calendar`, `directions`, `call`, `newsletter`, `report-email`, `download-report`, `ca-sign`, `data-room-doc`, … are already defined.                                                                                                                                                                                              |
| `ui/Breadcrumb.astro`                     | new    | Hero copy on P3, P4, P5, P7, P8, P9, P11 (e.g. R18-0)                                                                                                  | "Home / Contact" on photo.                                                                                                                                                                                                                                                                                                                |
| `ui/StickyCtaBar.astro`                   | new    | P3 mobile RNW-0 · P5 mobile PQG-0                                                                                                                      | Glass bar, 72 px plus the home indicator. Hides (y 0 → 100%, 240 ms) while the form it points at is on screen. P5: slides up at 1.2 s after the hero settles; with reduced motion it is present at rest.                                                                                                                                  |

### 3.2 Heroes and bands

| Component                     | Status           | Where                                                                                                                                                                 | Notes                                                                                                                                                                                                                                                                                             |
| ----------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `home/HomeHero.astro`         | exists           | P1 8M8-0 / ODR-0                                                                                                                                                      | The only hero with the full signature sequence. See P1 below.                                                                                                                                                                                                                                     |
| `layout/PhotoHero.astro`      | new              | P2 9YK/I41 · P3 AHT/RDU · P4 EMA/RO6 · P5 HGR/P9O · P6 S8K, P25, SBW / SHA, OS7, SJP · P7 IC2/HYN · P8 KUT/L10 · P9 NY3/O6L · P10 FDA/GTV · P11 R0E/R67 · P12 LL1/LNG | Photo plus scrims (`scrim-top`, `scrim-bottom`, `scrim-left`, and "Scrim · copy" where present), a header slot, a copy slot (breadcrumb, eyebrow, H1, lede, actions) and a glass card slot. On mobile the card slot becomes a glass bottom sheet (`sheet`). Motion: MO-02 plus the thread's list. |
| `ui/GlassPanel.astro`         | new (CSS exists) | Every glass card or sheet                                                                                                                                             | Wraps the `@utility glass` / `glass-chip` in `global.css`. One blurred layer per card (MO-13 rule).                                                                                                                                                                                               |
| `ui/SectionHead.astro`        | new              | e.g. 8WM-0, 9IZ-0, 9M4-0, 94C-0                                                                                                                                       | Eyebrow (`eyebrow` utility), H2 (MO-03), intro and an optional text link.                                                                                                                                                                                                                         |
| `sections/AppraisalCta.astro` | new              | Full form: P1 95D/KO5, P4 F6M/S6J, P5 HWT/POM. Slim band (520 high, button only): P8 KZX/L5E, P9 O5I/OCQ                                                              | Photo band plus a glass form: "I am" pills (MO-14), m² / ha toggle (MO-14) and MO-19. MO-09 drift on the photo. Mobile: the form sits under the copy, the keyboard pushes the card up, and Continue stays above the keyboard. The slim variant has MO-09 and a limestone button only.             |

### 3.3 Maps (shared; design-session update)

| Component                     | Status                   | Where                                                                                                 | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ----------------------------- | ------------------------ | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `map/MapCredit.astro`         | new                      | Every map                                                                                             | The text is always "Esri, HERE, Garmin, © OpenStreetMap contributors" with a **2 km** scale bar. Desktop layout follows 4GZ-0 "Scale + attribution" AZ2-0: 308×20, "2 km" AZ4-0, credit AZ6-0. Mobile: 10 px, limestone-50 at about 45%, right-aligned, just above the sheet or card. Build it once and use it everywhere; do not copy each frame (see §7).                                                                                                                                                                           |
| `map/MapStage.astro` + island | new                      | P2 AVH-0 / RB3-0 · P3 Mini map AM5-0 / Location RKU-0 · P4 EO3-0 / RPF-0                              | Static basemap image (`src/assets/canford/map-goldcoast.jpg`) with absolutely placed markers. MO-21: markers drop with a 40 ms stagger, hover scales 1.12 with a glass tooltip, select gives a brass pill, one pulse, panTo and an MO-11 card swap. Glass zoom control (ER5-0, RBM-0). Off-market sites show a 1.5 km circle, never a point (RB7-0).                                                                                                                                                                                  |
| `map/OfficeMap.astro`         | new, **shared P9 + P11** | P11 "Map band · dark" R2B-0 1440×600 / R7K-0 390×380 · P9 "Map snippet" O4R-0 760×560 / OC6-0 350×260 | One Chevron Island pin at -27.9995, 153.4235 with a MapCredit line. Variants: `band` (P11: full bleed, copy left, glass label "Canford Estate Agents · Thomas Drive, Chevron Island" R2O-0, ±zoom R2R-0) and `snippet` (P9: pin only, O4T-0). Motion: MO-21 plus MO-04 reveal and an MO-20 pin pulse at 2.4 s. The two threads disagree on ring size (P9 1.4, P11 1.5), so use the `.pulse` keyframes. P11: pan and zoom stay off until the map is clicked. Mobile: one finger scrolls the page, two fingers pan. P9: MO-09 slow pan. |

### 3.4 People and office (shared; design-session update)

| Component                       | Status                   | Where                                                                                                                    | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `team/TeamGrid.astro`           | new, **shared P9 + P11** | P9 "Team grid" O1N-0 (8 × 312×194, monogram 120) / O93-0 · P11 "Contact · team" R4A-0 (4 × 318×311, monogram 64) / R8Z-0 | One data source. Variant `about` shows all 8, monogram, name and role. Variant `contact` shows the first 4 with "Direct line" and email. P9 motion: monograms scale 0.9 → 1 with a 60 ms stagger (MO-04), and on hover a brass ring draws (200 ms), shown on Mia Thompson. P11: MO-04 (80 ms stagger, rows 60 ms on mobile) and MO-13; the border goes to ink and the monogram lifts 2 px. On touch the number is a tel: link; mobile rows are single 44 px tap-to-call targets. |
| `lib/team.ts` (or a collection) | new                      | —                                                                                                                        | See §6 for the data.                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `lib/site.ts` `OFFICE.hours`    | extend                   | P9 O5C-0 · P11 R22-0/R23-0, R1K-0                                                                                        | "Mon to Fri 8:30am to 5:30pm · Sat 9am to 1pm · Sun by appointment". "Open today · 8:30 to 5:30" uses `ui/StatusDot.astro` (MO-20).                                                                                                                                                                                                                                                                                                                                              |
| `team/OfficeDetails.astro`      | new, shared              | P9 "Contact" O4W-0 · P11 "Office card · glass" R1F-0                                                                     | Address, phone, email and hours, plus "Get directions" (`demo: directions`) and "Call" (`demo: call`, tel: on mobile).                                                                                                                                                                                                                                                                                                                                                           |

### 3.5 Cards, rails and lists

| Component                                          | Status              | Where                                                                                                              | Motion                                                                                                                                                                                                                                                                                                                              |
| -------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sales/SalePin.astro`, `sales/SaleStageCard.astro` | exist               | P1 hero; P4 map, milestones                                                                                        | MO-11, MO-08                                                                                                                                                                                                                                                                                                                        |
| `cards/SiteCard.astro` (photo + glass panel)       | new                 | P1 Open now 8X1-0…; P2 results I5T-0; P3 similar APJ-0; P5 proof HUE-0                                             | MO-13. On mobile, hover becomes a press state (scale 0.98, 100 ms; P2 I5T-0).                                                                                                                                                                                                                                                       |
| `cards/ArticleCard.astro`                          | new                 | P1 Insights 94K-0, 94X-0; P7 library I00-0…; P8 related KYA-0                                                      | MO-05, MO-13                                                                                                                                                                                                                                                                                                                        |
| `ui/SnapRail` (+ island for drag)                  | new                 | P1 8X0-0 / KBS-0, KNF-0; P3 gallery RF4-0, similar; P4 case studies F16-0, RRG-0, S05-0; P5 PJ7-0, PMF-0; P8 L3U-0 | MO-17. Mobile: one card plus a 24 px peek (P8 uses 40 px), with a progress rule. P1 desktop only: a 104 px glass "Drag" disc follows the pointer (8Z6-0, quickTo 300 ms; plain grab cursor with reduced motion).                                                                                                                    |
| `ui/FilterChips` (island)                          | new                 | P1 partners 9MQ-0; P2 filter bar A03-0 / I52-0; P4 ledger ETC-0 / RWO-0; P7 HZO-0                                  | MO-14, MO-15. Uses `chipClass`.                                                                                                                                                                                                                                                                                                     |
| `sales/Ledger`                                     | new                 | P1 9K9-0 / KDZ-0; P4 ET5-0 / RWJ-0                                                                                 | MO-06, MO-10, MO-11, MO-16, MO-18, MO-08 (per page)                                                                                                                                                                                                                                                                                 |
| `sales/LotGrid.astro`                              | new (recipe exists) | P1 909-0 / KGO-0; P4 F1I-0 / S1C-0; P5 HLE-0 / PDM-0                                                               | MO-12, MO-08                                                                                                                                                                                                                                                                                                                        |
| `sections/StepRail.astro`                          | new                 | P1 93M-0 / KKL-0; P5 HJI-0 / PBP-0; P6 step indicator                                                              | MO-06 (plus scrub on P1 desktop)                                                                                                                                                                                                                                                                                                    |
| `ui/Accordion`                                     | new                 | P3 planning (in AKC-0) / RHJ-0; P5 HTI-0 / PLC-0; P10 FDA-0                                                        | MO-18, one open at a time                                                                                                                                                                                                                                                                                                           |
| `sections/PartnersWall.astro`                      | new                 | P1 9M3-0 / KLD-0 (17 logos + join tile 9P3-0); P5 logo row in HUE-0; P9 O3I-0 / OAY-0                              | Logos in `src/assets/canford/partners-clean/`. P1 desktop: MO-04, MO-14, MO-15 dim, with a pointer highlight inside the hovered cell. P1 mobile: 10 of 17 logos plus a "+7" tile (KN4-0) that opens the full grid, with MO-15 flip. P9: logos at 62% opacity; hover shows 100% plus a 6% tint over 200 ms; cells reveal row by row. |
| `ui/Countdown.astro`                               | new                 | P3 hero (desktop) / RGR-0                                                                                          | MO-20 digit roll, MO-08                                                                                                                                                                                                                                                                                                             |
| `sections/DataRoom.astro`                          | new                 | P3 ANY-0 / RJA-0; P10 FJ0-0 unlocked rows                                                                          | MO-04. After signing, the locks lift one row at a time (shackle −25°, 80 ms stagger). On mobile a locked row opens the confidentiality sheet.                                                                                                                                                                                       |

### 3.6 Forms (MO-19 everywhere)

| Form                    | Where                            | Notes                                                                                                                                                                                                                                                                                                                                                       |
| ----------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Appraisal (3 steps)     | P6                               | See P6 below.                                                                                                                                                                                                                                                                                                                                               |
| Address search dropdown | P6 SFO-0 (SP2-0) / SN3-0 (SQN-0) | A state frame: the glass panel only, with the list floating over the fields with a shadow. On focus the underline goes 1 → 2 px brass and rows fade in y 8 → 0 with a 60 ms stagger (MO-11 on the rows). The typed match is bold, and the highlight follows the arrow keys and hover. Picking a row crossfades to the full address and draws a brass check. |
| Register / NDA          | P10 FDZ-0 / GVH-0                | Buyer-type pills (MO-14), a scrollable agreement whose foot fade clears at the end (MO-18), and "Sign and unlock" disabled until both boxes are ticked.                                                                                                                                                                                                     |
| Enquiry                 | P11 R34-0 / R7X-0                | "I'm a" Buyer / Seller / Partner (MO-14). On send: spinner, then "Thanks, an agent will reply within one business day".                                                                                                                                                                                                                                     |
| Report download         | P7 IH5-0 / I25-0                 | Button shows 400 ms of progress, then "Check your inbox".                                                                                                                                                                                                                                                                                                   |
| Newsletter              | P7 IID-0 / I2X-0, footer         | Underline draws on focus (240 ms); on success the form collapses to one line.                                                                                                                                                                                                                                                                               |
| Off-market register     | P2 A6M-0 / I9P-0                 | MO-14, MO-19                                                                                                                                                                                                                                                                                                                                                |

Field and button classes are in `src/components/ui/variants.ts` (`fieldClass`, `buttonClass`, `chipClass`, `roundButtonClass`).
Every submit is a demo toast through `data-demo` (`src/lib/demo.ts`, `src/lib/demoForm.ts`).

## 4. Pages

Each table cell reads desktop node / mobile node. "Only here" notes come from the threads.

### P1 Home (p-g-0) · 2I5-0 / K8O-0

| Section                  | Nodes         | Motion, desktop                                                                                                                                                                                 | Motion, mobile                                                                                                                                                    | Notes                                                                                                                                                              |
| ------------------------ | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hero                     | 8M8-0 / ODR-0 | MO-01, 02, 03, 09 (photo 0 → 12), 11 (6 s autoplay). Only here: six pins drop with MO-21 timing from 400 ms, 80 ms apart (01 → 06), and a brass rail (8P9-0) under the card fills over the 6 s. | MO-01, 02, 03, 09, 11 (sheet), 08 ($0 → $161.05m, 1200 ms tide). Tap a pin chip (44 px) to swap the sheet. The sheet rises 24 px and swipes down to a 72 px peek. | **No survey boundary and no lot tag** (DS 09 1XH-0). Already built: `HomeHero.astro`.                                                                              |
| What we sell             | 8VO-0 / KAT-0 | MO-03, 06, 16                                                                                                                                                                                   | MO-03, 04 (rows, 80 ms), 06. No row hover; the dark arrow marks the last-tapped row.                                                                              | Desktop row 02 is shown in the hover state (8W3-0).                                                                                                                |
| Open now                 | 8WL-0 / KBN-0 | MO-03, 17, 13. Drag disc 8Z6-0.                                                                                                                                                                 | MO-03, 17, 14 (progress line). Swipe with a 24 px peek; no Drag cursor, no arrows.                                                                                | Site cards 8X1-0, 8XU-0, 8YI-0.                                                                                                                                    |
| Milestone sales          | 9IY-0 / KDZ-0 | MO-03, 10 (stage beside ledger), 11, 06, 08. Hovering a ledger row previews it after a 120 ms intent delay; leaving returns to the row the scroll picked.                                       | MO-03, 05, 11 (glass sheet), 08, 18. No pinned stage; tap a row to expand it and swap the photo. Undisclosed rows show land area in the price slot.               | Stage 9J9-0, ledger 9K9-0                                                                                                                                          |
| Case study · Equinox Sun | 8ZG-0 / KGO-0 | MO-09, 03, 12, 08                                                                                                                                                                               | MO-09, 04, 12 (89 of 102), 08 (89). Fills row by row, once per visit.                                                                                             | Lot grid 909-0                                                                                                                                                     |
| How a sale runs          | 93E-0 / KKL-0 | MO-03, 06. The step rail fills with scroll (scrub) and the active label turns brass.                                                                                                            | MO-03, 06, 04 (80 ms). Steps stack; rules draw as each step reaches the viewport centre.                                                                          | 93M-0                                                                                                                                                              |
| Partners                 | 9M3-0 / KLD-0 | MO-03, 06 (region rules), 04 (cells), 14, 15 (dim). Pointer highlight in the hovered cell.                                                                                                      | MO-03, 14, 15 (flip). Pills scroll sideways; no glow; 10 of 17 logos plus a +7 tile.                                                                              | **Conflict:** the desktop thread also says "mobile = two opposing marquee rows". The mobile thread and the frame (KN4-0) say grid plus +7 tile, so build the grid. |
| Insights                 | 94B-0 / KNB-0 | MO-03, 05, 13, 04                                                                                                                                                                               | MO-03, 17, 04. One note plus a 24 px peek; no glass on the lead note.                                                                                             |                                                                                                                                                                    |
| CTA · appraisal          | 95D-0 / KO5-0 | MO-09, 04, 14, 19                                                                                                                                                                               | MO-09, 04, 14 ("I am"), 19                                                                                                                                        | `AppraisalCta` (full)                                                                                                                                              |
| Footer                   | 2QB-0 / KP5-0 | MO-04                                                                                                                                                                                           | MO-04, 19 (subscribe)                                                                                                                                             |                                                                                                                                                                    |

### P2 Opportunities (p-h-0) · 4GZ-0 / I40-0 · Map view RB2-0

| Section             | Nodes         | Motion, desktop                                                                                                                                                 | Motion, mobile                                                                                                                             | Notes                                                                                     |
| ------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| Hero                | 9YK-0 / I41-0 | MO-01, 02, 03, 08 (site count), 14                                                                                                                              | MO-01, 02, 03, 09, 08 ("12" counts 0 → 12 in 900 ms after the title)                                                                       | The count is `aria-live="polite"`.                                                        |
| Filter bar · sticky | A03-0 / I52-0 | Sticks under the header (CSS), after which the header hides on scroll down.                                                                                     | MO-10, 15 (flip), 17 (chips), 14 (List / Map). "Filters" opens a bottom sheet; List/Map swaps to RB2-0 (MO-11, 240 ms).                    |                                                                                           |
| Results · map       | AVH-0 / —     | MO-21, 11, 20, 08, 15 (flip). Off-market sites show a 1.5 km circle. "Search as I move" refetches 400 ms after the map goes idle. Edge chips pan to their site. | —                                                                                                                                          | Credit and 2 km scale AZ2-0 (matches the spec). Off-map chip AWE-0 "Willow Vale · 22 km". |
| Results list        | — / I5T-0     | —                                                                                                                                                               | MO-04, 13 (as a press state), 15, 20. "Load more" adds 5 cards with the reveal stagger.                                                    |                                                                                           |
| Map view (mobile)   | — / RB3-0     | —                                                                                                                                                               | MO-21, 22, 17 (sheet), 11. The sheet snaps to peek, half and full; dragging past half goes to the list; prev / next flies to the next pin. | Credit SSH-0 has **no scale bar**; add it with MapCredit.                                 |
| Off-market register | A6M-0 / I9P-0 | MO-09, 04, 14, 19                                                                                                                                               | MO-09, 03, 04, 14, 19. The keyboard pushes the glass panel up.                                                                             |                                                                                           |
| Footer              | 4NZ-0 / IAY-0 | MO-04                                                                                                                                                           | MO-04                                                                                                                                      |                                                                                           |

### P3 Site detail (p-i-0) · 4ZA-0 / RDT-0 (new mobile frame)

| Section            | Nodes                               | Motion, desktop                                                                                                                                              | Motion, mobile                                                                                                      | Notes                                                                            |
| ------------------ | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Hero               | AHT-0 / RDU-0                       | MO-01, 02, **07 (parcel boundary)**, 03, 20 (countdown), 22 (gallery → lightbox)                                                                             | MO-01, 02, 03, 09. The facts sit in a glass sheet (top radius 16) that rises 24 → 0 at 600 ms and drags up (MO-17). | The boundary stays here (the P3 thread lists it); only the home hero dropped it. |
| Facts band / Facts | AJT-0 / RG8-0                       | MO-06, 08                                                                                                                                                    | MO-04, 06, 08. 2 × 3 grid; the centre hairline draws top to bottom.                                                 |                                                                                  |
| Gallery            | (in hero) / RF0-0                   | —                                                                                                                                                            | MO-17, 04, 05. Snap rail with a 24 px peek and a progress bar.                                                      |                                                                                  |
| Countdown          | (in hero) / RGR-0                   | —                                                                                                                                                            | MO-20, 08. Has its own section on mobile; the sticky bar carries the close date.                                    |                                                                                  |
| Body               | AKC-0 / RHJ-0 (Survey and planning) | MO-10 (agent card, top 104 px), 07 (site plan, route), 18 (one open), 14, 19. Hovering a distance row draws a dashed route and counts its time and distance. | MO-07, 18, 04. Plan scaled to 350 px; one item open at a time; 44 px targets.                                       | Site plan AKM-0, Location AM4-0 / Mini map AM5-0, agent card AMV-0               |
| Location           | (AM4-0) / RKU-0                     | (in Body)                                                                                                                                                    | MO-21, 04. Full-width mini map with distance rows under it.                                                         | **No credit or scale in either frame**; add MapCredit.                           |
| Agent              | AMV-0 / RLO-0                       | (MO-10 sticky)                                                                                                                                               | MO-04, 14, 19. Not sticky on mobile; the CTA bar takes over.                                                        |                                                                                  |
| Data room          | ANY-0 / RJA-0                       | MO-09, 04, plus the lock-lift sequence                                                                                                                       | MO-09, 04, 19. Rows stack; a locked row opens the confidentiality sheet.                                            |                                                                                  |
| Similar sites      | APJ-0 / —                           | MO-03, 17, 13                                                                                                                                                | —                                                                                                                   |                                                                                  |
| CTA bar · sticky   | — / RNW-0                           | —                                                                                                                                                            | MO-10, 04. Hides while the agent form is on screen.                                                                 | `StickyCtaBar`                                                                   |
| Footer             | 56G-0 / RMS-0                       | MO-04                                                                                                                                                        | MO-04                                                                                                               |                                                                                  |

### P4 Track record (p-j-0) · 6J6-0 / RO5-0 (new mobile frame)

| Section         | Nodes                            | Motion, desktop                                                                                                                                      | Motion, mobile                                                                                                              | Notes                                                                                                                                                      |
| --------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero            | EMA-0 / RO6-0                    | MO-01, 02, 03, 08 ($0 → $161.05m, 1200 ms tide, once per visit), 09, 04 (stats rows, 80 ms)                                                          | MO-01, 02, 03, 09, 08. The stats glass stacks under the buttons.                                                            |                                                                                                                                                            |
| Sales map       | EO3-0 / RPF-0                    | MO-03, 21 (drop by year, oldest first), 11, 15 (dim by legend year, others to 24%). The off-map "06 Ruffles Lodge" pill (EQ7-0) pans to Willow Vale. | MO-21, 22, 04. No price pills; only the selected marker shows a price. The sale card overlays the bottom; prev / next pans. | **Stale credit:** ERA-0 says "Map data ©2026 Google · Terms" (ERE-0) with "1 km" (ERC-0). Replace with MapCredit (Esri credit, 2 km). RPF-0 has no credit. |
| Milestones      | ERF-0 (pinned 6 × 100vh) / RRB-0 | MO-10, 05, 11, 08, 14 (rail marker)                                                                                                                  | MO-17, 08, 04. Swipe rail with a 24 px peek; the price counts when a card snaps in.                                         | Frames 02–06 repeat the layout (see §6).                                                                                                                   |
| Sales ledger    | ET5-0 / RWJ-0                    | MO-03, 14, 15 (flip rows), 16 (photo follows the cursor, −3° tilt), 18, 08 (running total recounts to the disclosed sum of the visible rows)         | MO-18, 15 (dim), 08. Stacked rows, no hover preview; one row open at a time.                                                | Row 03 is shown expanded (EVU-0); hover preview EZ2-0                                                                                                      |
| Proof           | EZ4-0 / RZF-0                    | MO-09 (skyline 0 → 12), 06, 08, 04 (quotes, 80 ms), 13                                                                                               | MO-08, 04, 17 (quotes). Figures sit 2 × 2.                                                                                  |                                                                                                                                                            |
| Case studies    | F16-0 / S1C-0                    | MO-03, 17, 12 (fills week by week with the bars), 04 (bars grow from the baseline, 60 ms), 09                                                        | MO-12, 17, 04. One full-width card; arrows below.                                                                           | F1I-0, peek F6F-0                                                                                                                                          |
| CTA · appraisal | F6M-0 / S6J-0                    | MO-09, 04, 14 (m² / ha), 19                                                                                                                          | MO-09, 03, 19. 44 px unit toggle.                                                                                           |                                                                                                                                                            |
| Footer          | 6SA-0 / S7G-0                    | MO-04                                                                                                                                                | MO-04                                                                                                                       |                                                                                                                                                            |

### P5 Sell with us (p-k-0) · FM4-0 / LPE-0

| Section               | Nodes         | Motion, desktop                                                                                                                   | Motion, mobile                                                                                             | Notes                       |
| --------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------- |
| Hero                  | HGR-0 / P9O-0 | MO-01, 02, 03, 09, 08 ($0 → $161.05m). The glass card rises at 800 ms, and its two small figures count after the large one lands. | MO-02, 03, 08, 04 (proof sheet PA7-0 rises 24 → 0 at 800 ms). The sticky CTA bar PQG-0 slides up at 1.2 s. |                             |
| Why sell with Canford | HIF-0 / PAO-0 | MO-03, 06 (hairline, then row text y 12 → 0, 120 ms), 08                                                                          | _no mobile thread_: use the desktop list                                                                   |                             |
| Campaign process      | HJI-0 / PBP-0 | MO-03, 06 (rule draws left to right), 04 (five cards, 80 ms). Nodes fill brass as the rule reaches them; durations fade in last.  | MO-03, 06 (vertical rail, top to bottom), 04                                                               |                             |
| Collective sales      | HLE-0 / PDM-0 | MO-03, 12 (stage by stage, 8 ms stagger), 08 (8 → 19 → 31 → 36 of 36), 06. Static with reduced motion.                            | MO-12, 08, 04. Each stage fills at 70% in view.                                                            |                             |
| What you receive      | HQY-0 / PJ1-0 | MO-09, 03, 04 (three cards, then fees), 06. Buyer-depth dots fill 60 ms apart.                                                    | MO-17 (three cards), 04 (fees)                                                                             |                             |
| FAQ                   | HTI-0 / PLC-0 | MO-03, 06, 18 (one open)                                                                                                          | MO-18, 06                                                                                                  | 6 items                     |
| Proof band            | HUE-0 / PM9-0 | MO-09, 04 (sale cards, 80 ms), 13, 04 (logo row)                                                                                  | MO-17 (sale cards), 04 (logo grid, 60 ms)                                                                  | Reuses the P1 partner logos |
| CTA · appraisal       | HWT-0 / POM-0 | MO-09, 04, 14 (m² / ha), 19                                                                                                       | _no mobile thread_: use the desktop list                                                                   |                             |
| Footer                | HXV-0 / PPN-0 | MO-04                                                                                                                             | MO-04                                                                                                      |                             |

### P6 Book an appraisal (p-l-0)

All three steps share one layout: a photo hero 1440×1080 with a glass panel (step indicator with three segments) and an agent card.

| State                     | Desktop / mobile (hero node)  | Motion                                                                                                                            | Notes                                                                                                                                                                                                                                                                                                                     |
| ------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Site (**filled state**) | IV9-0 (S8K-0) / OG0-0 (SHA-0) | MO-02, 03 (H1), 04 (glass panel at 800 ms), 19; site-type chips and m² / ha use MO-14                                             | The address has resolved with a small brass check. Segment 1 of 3 is filled. The open dropdown has its own frame (below).                                                                                                                                                                                                 |
| 1 Address search          | SFO-0 (SP2-0) / SN3-0 (SQN-0) | MO-19, 11 (suggestion rows)                                                                                                       | See §3.6. Panel-only state frame.                                                                                                                                                                                                                                                                                         |
| 2 Details                 | IYZ-0 (P25-0) / OIX-0 (OS7-0) | MO-02, 04, 14 (owner type, timing, contact), 19                                                                                   | The step label crossfades "Step 1 of 3" → "Step 2 of 3". The email error fades in on blur (no shake) and clears on the next valid keystroke. The threads say "coral underline"; use `--color-danger` (flag-600), since there is no coral token.                                                                           |
| 3 Booked                  | J2R-0 (SBW-0) / OLT-0 (SJP-0) | MO-02, 04 (slot, buttons, agent card, 80 ms), 06 (what happens next), 19 (button → progress → tick, drawn once, then a crossfade) | All three segments filled. **Add to calendar** (SE7-0 / SKD-0): a label row above three buttons (Google SEA-0, Apple SEC-0, Outlook SEE-0). Each raises a demo toast: `data-demo="add-to-calendar"` with `data-demo-detail="Google"` / `"Apple"` / `"Outlook"`. Timeline: Wed 20 Jan, Thu 21 Jan 10:30 am, By Thu 28 Jan. |

Footers: SB4-0, P54-0, SEW-0.

### P7 Insights (p-m-0) · GGX-0 / GOI-0

The threads are prose; MO ids below come from the mapping in §2.

| Section              | Nodes         | Motion                                                                                                                                          |
| -------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero                 | IC2-0 / HYN-0 | MO-02, 03; the featured glass card rises at 400 ms. Desktop: MO-13 on the card arrow. Mobile: "Featured report · bottom sheet" HZ3-0 slides up. |
| Library              | IDM-0 / HZK-0 | MO-14 (chips), 15 (flip), 04 (cards, 100 ms), 13. Mobile chips scroll sideways (HZO-0).                                                         |
| Report download band | IH5-0 / I20-0 | MO-09, 04, 19 (400 ms progress → "Check your inbox")                                                                                            |
| Newsletter           | IID-0 / I2X-0 | MO-19 (collapses to one-line confirmation)                                                                                                      |
| Footer               | IIU-0 / I3A-0 | MO-04                                                                                                                                           |

### P8 Insight article (p-n-0) · JSD-0 / JYI-0

| Section                 | Nodes         | Motion                                                                                                                                                                                                                                                                                                                                                                                          |
| ----------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero (article header)   | KUT-0 / L10-0 | MO-01, 02, 03 (topic chip, title, byline KVY-0), 09                                                                                                                                                                                                                                                                                                                                             |
| Article body            | KW4-0 / L1O-0 | Desktop: side rail sticky at 96 px (KW5-0, MO-10); a contents marker slides to the section in view (MO-14); headings and the pull quote (KX1-0) use MO-04; the figure (KX7-0) fades in with a 1.03 → 1 zoom (MO-05); callout numbers count at 40% in view (MO-08). Mobile: the contents box collapses (MO-18) and the share bar stays pinned to the bottom. Share links: KWH-0 (`demo: share`). |
| Related articles        | KYA-0 / L3U-0 | MO-04 (100 ms), 13. Mobile: snap rail with a 40 px peek (MO-17).                                                                                                                                                                                                                                                                                                                                |
| CTA · book an appraisal | KZX-0 / L5E-0 | MO-09; limestone button (`AppraisalCta` slim)                                                                                                                                                                                                                                                                                                                                                   |
| Footer                  | L08-0         | MO-04                                                                                                                                                                                                                                                                                                                                                                                           |

### P9 About (p-o-0) · M6E-0 / MP9-0

| Section                 | Nodes         | Motion                                                                                                                                                                                            |
| ----------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero                    | NY3-0 / O6L-0 | MO-01, 02, 03 ("Since 1985." line by line), 09; the facts card follows at 500 ms                                                                                                                  |
| Story timeline          | NZJ-0 / O7B-0 | MO-06: the rule draws (desktop horizontal, mobile vertical), and each dot pops with its milestone fading up 16 px when the rule reaches it. Desktop only: the 2020s dot is brass and pulses once. |
| Principles              | O0Q-0 / O8G-0 | MO-04 (four glass cards, 100 ms), MO-13 (lift 6 px, border brightens over 240 ms), MO-09 on the photo                                                                                             |
| Team                    | O1H-0 / O93-0 | **`TeamGrid` variant `about`** (see §3.4)                                                                                                                                                         |
| Track record summary    | O30-0 / OAL-0 | MO-08 (0 → 6, $0 → $161.05m, at 40% in view); the button arrow nudges on hover. Links to `/track-record`.                                                                                         |
| Partners                | O3I-0 / OAY-0 | `PartnersWall` P9 variant                                                                                                                                                                         |
| Office and contact      | O4Q-0 / OC3-0 | **`OfficeMap` variant `snippet`** (O4R-0 / OC6-0, credit RDR-0 / RDS-0) plus **`OfficeDetails`** (O4W-0)                                                                                          |
| CTA · book an appraisal | O5I-0 / OCQ-0 | `AppraisalCta` slim                                                                                                                                                                               |
| Footer                  | O5T-0         | MO-04                                                                                                                                                                                             |

### P10 Register (p-p-0) · F7K-0 / GBX-0 · Unlocked FIZ-0

| Section                        | Nodes         | Motion                                                                                                                                                                                                              |
| ------------------------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Register · split, photo column | FDA-0 / GTV-0 | MO-01, 02, 03, 09 (no drift with reduced motion). The photo is blurred 22 px while locked. The glass summary (FGY-0 / GUA-0 sheet) rises 24 → 0 at 900 ms.                                                          |
| Register · split, form         | FDZ-0 / GVH-0 | MO-04, 14 (buyer type), 18 (agreement), 19. Mobile: the active field scrolls to the middle, and Sign stays above the keyboard. On submit the panel crossfades to the unlocked state (`demo: ca-sign`).              |
| Register · unlocked            | FJ0-0 / —     | MO-05 (blur 22 → 0, 900 ms tide), MO-20 (row icons flip lock → tick, 80 ms stagger), MO-04, and MO-07 for the success tick (FJQ-0, 500 ms). "Open" links fade in as each row unlocks. Reduced motion: instant swap. |
| Footer                         | FI7-0 / GY2-0 | MO-04 (70 ms)                                                                                                                                                                                                       |

### P11 Contact (p-q-0) · IJM-0 / JNJ-0

| Section           | Nodes                 | Motion                                                                                                                                                                                                                            |
| ----------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Contact · hero    | R0E-0 / R67-0         | MO-01, 02, 03, 09. The office card (R1F-0, **`OfficeDetails`**) rises 24 → 0 at 900 ms; it is a bottom sheet on mobile. "Call the office" is a tel: link on mobile. The "Open today" dot uses MO-20 (see §7 on its pulse timing). |
| Map band · dark   | R2B-0 / R7F-0 (R7K-0) | **`OfficeMap` variant `band`**; credit R2W-0 / R7W-0                                                                                                                                                                              |
| Contact · enquiry | R2X-0 / R7X-0         | MO-09, 14, 19, 04. The glass form (R34-0) fades up 24 → 0 at 300 ms.                                                                                                                                                              |
| Contact · team    | R43-0 / R8Z-0         | **`TeamGrid` variant `contact`**                                                                                                                                                                                                  |
| Footer            | R5F-0                 | MO-04 (70 ms)                                                                                                                                                                                                                     |

### P12 Not found (p-r-0) · LGM-0 / LJ2-0

| Section    | Nodes         | Motion                                                                                                                                                                                                                  |
| ---------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 404 · hero | LL1-0 / LNG-0 | MO-01, 02, 03, 09. The glass card (LLV-0) rises 24 → 0 at 900 ms; it is a bottom sheet on mobile. The search field (LM0-0) autofocuses on desktop only. Link rows (LM6-0, LMC-0, LMI-0) nudge their arrow 2 px (MO-13). |
| Footer     | LMO-0         | MO-04 (70 ms)                                                                                                                                                                                                           |

## 5. Data sources

| Data                                                                                      | Where now                                                                                             | Needed for                          |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Six milestone sales                                                                       | `src/content/sales.json`, collection `sales` (`src/content.config.ts`), helpers in `src/lib/sales.ts` | P1, P4, P5, P9 summary              |
| Office (phone, email, street, locality)                                                   | `src/lib/site.ts` `OFFICE`                                                                            | Header, footer, P9, P11. Add hours. |
| Team (8 people)                                                                           | —                                                                                                     | P9, P11                             |
| Opportunities (12 sites, e.g. "Lot 7, Kirkwood Road", 6,120 m², MD1, 92 m, closes 28 Mar) | —                                                                                                     | P1 Open now, P2, P3, P10            |
| Articles                                                                                  | —                                                                                                     | P1, P7, P8                          |
| Partners (17)                                                                             | `src/assets/canford/partners-clean/*.png`                                                             | P1, P5, P9                          |

## 6. Placeholder data (from the threads; replace before launch)

**Real, from canford.au:**

- The six milestone sales: names, addresses and types.
- Prices $45m / $48.75m / $67.3m; three are undisclosed.
- Land 2,251 m² (01), 1,710 m² (04) and 74.21 ha (06).
- Surfers Royale: 38 levels, 108 residences.
- Equinox Sun: 89 of 102 lots, 4,044 m², 87%, and the Roland Evans quote.
- Hero total $161.05m = 45 + 48.75 + 67.3 (disclosed prices only).
- "Since 1985"; office Thomas Drive, Chevron Island QLD 4217; 07 5538 8835; info@canford.au.

**P1, P2:** no placeholder threads.

**P3:**

- Agent Angus Cottrell, 0400 000 000.
- Location distances and drive times.
- Height limit 13.6 m; freehold single lot.
- Plan bearings and lot / DP numbers.
- EOI closes 28 March, 4 pm, with the live clock.
- Document page counts and sizes.
- The mobile frame says "same as desktop".

**P4:**

- Sale dates: 02 Nov 2018, 05 Apr 2019, 01 Jun 2021, 03 Mar 2022, 04 Aug 2023, 06 Feb 2024. The years drive the map legend and the ledger.
- Campaign days 42 / 63 / 48 / 35 / 56 / 77; median 52.
- "83% sold inside the campaign".
- "3 sales at $45m or more" is true of disclosed prices only.
- Land 02 3,120 m², 03 3,844 m², 05 5,900 m², which gives $/m² of $15,625 (02) and $17,508 (03). 01 ($19,991) uses the real 2,251 m².
- Buyer types: Offshore developer, Domestic fund, National developer, Local developer, Private developer, Private buyer.
- Map points are street-level estimates. 06 Willow Vale is off-map at "24 km".
- Outcomes: 6/6 sold, 104% of appraisal, 9 qualified bidders.
- Vendor quotes and their attributions; "Two parcels · assembled".
- Equinox Sun weekly sales 31/18/12/9/7/5/4/3; "31 lots in week one".
- Carousel count "01 / 03".
- Milestone frames 02–06: 50 Cavill Avenue $48.75m; Shore, Dolphins & Pitstop $67.3m; 107 Stanhill Drive (1,710 m², undisclosed); Jewel (undisclosed); Ruffles Lodge (74.21 ha, undisclosed).

**P5:**

- 52-day median and 9 bidders.
- "30+ owners", "5 days to a written appraisal", and all reason copy.
- Durations 5 working days / 1 week / 3–4 weeks / 2 weeks / 60–90 days.
- 36-lot collective example (8, 19, 31, 36) and the stage names; the threshold note is not legal advice.
- Comparables 3,120 / 3,844 m²; buyer mix 5 developers / 2 funds / 2 private groups.
- Fees: pay on result, 90-day exclusive term with a day-45 review.
- All six FAQ answers.
- Check that each partner has agreed to be shown.
- Mobile sticky bar: "Written, in 5 working days".

**P6:**

- Slot **Thu 21 Jan 2027, 10:30 am**, 45 min.
- Reference CF-2026-0417.
- 14 Hamilton Avenue, 2,480 m².
- Owner Maria Kovacs and her contact details.
- Roland Evans is real; his direct line and "Principal" title are placeholders.
- 5 working days to a written appraisal; a call the day before.
- The email validation message.

**P7:** article titles, author, dates, read times; the 28-page / 3.4 MB report; the 24-article count.

**P8:** headline, author, date, read time, the whole body, the figure caption, the three callout statistics.

**P9:**

- Real team members (as on P11): Roland Evans (Principal · Sales and appraisals), Mia Thompson (Sales director · Off-market), James Okafor (Sales · Beachfront and riverside), Sophie Lindqvist (Appraisals and listings).
- Placeholders: Priya Nair (Planning analyst), Tom Ashby (Sales agent), Elena Rossi (Campaign manager), Grace Liu (Client services), and the last four monograms.
- Timeline years and wording; the four principles; the at-a-glance facts.
- Hours now match P11.

**P10:**

- Palm Beach beachfront, about 3,900 m², OM-0412.
- 14 MB / 6 MB / 3 MB files, "28 files", "twelve recent beachfront sales".
- Clauses "1 to 6 of 9", two-year term, Queensland law (illustrative wording).
- Buyer: Harbourline Developments, Daniel Wright, daniel@harbourline.com.au, 0412 345 678.
- Electronic Transactions Act 2001 (Qld) wording, to be confirmed.
- Signed 17 Dec 2026 10:42 AEST.
- "Roland Evans will ring within one business day".

**P11:**

- Hours Mon–Fri 8:30am–5:30pm, Sat 9am–1pm, Sun by appointment, and the "Open today" status.
- No street number on Thomas Drive.
- Team titles are invented, and so is Roland's title.
- Direct lines 07 5538 8801–8804 and the @canford.au addresses.
- "Five minutes from Surfers Paradise", parking and light-rail copy.
- Sample enquiry from Daniel Wright.
- The marker sits at -27.9995, 153.4235, not at a surveyed address.

**P12:**

- Search placeholder "Search sites, suburbs, sales".
- Link captions.
- The "sold, withdrawn, or never existed" line.

## 7. Conflicts and gaps (decided here unless marked open)

1. **Map credit and scale.** The spec is the Esri credit plus a 2 km bar on every map. Current state:
   - 4GZ-0 AZ2-0 matches the spec.
   - 6J6-0 ERA-0 shows the Google credit and "1 km": stale.
   - IJM-0 R2W-0, M6E-0 RDR-0, JNJ-0 R7W-0, MP9-0 RDS-0 and RB2-0 SSH-0 have the credit but no scale.
   - 4ZA-0 AM5-0, RDT-0 RKU-0 and RO5-0 RPF-0 have neither.

   Resolved by the design session: the credit appears on every map (P4 ERE-0 is now the Esri credit). The scale bar appears only on the browsable maps (P2, P4) and is computed from zoom as a round 1, 2 or 5 km at about 60–100 px (P2 about 2 km, P4 1 km). The location maps (P3, P9, P11) have no bar.
2. **P1 Partners on mobile.** The desktop thread says marquee rows; the mobile thread and the frame (KN4-0) say 10 of 17 plus a "+7" tile. Decision: grid plus tile.
3. **P6 slot date.** The Step 2 threads say "Thu 22 Jan"; Steps 1 and 3 and the Step 3 frame (SDI-0) say Thu 21 Jan 2027. Decision: 21 Jan 2027 everywhere.
4. **Prose motion on P7, P8 and P9.** It gives settle 1.06 (1.2 s / 1.4 s), parallax 0.6x / 40 px, and a header change at 120 px. Decision: use the catalogue recipes (§2).
5. **"Lime" and "coral".** Neither is a token. Decision: lime means the limestone `inverse` button; coral means `--color-danger`.
6. **Loops.** MO-20 says the 2.4 s pulse is the only loop. The P11 "Open today" dot asks for 1.6 scale every 1.8 s; P9 and P11 pin rings ask for 1.4 and 1.5 scale. Resolved by the design session: one MO-20 pulse everywhere, a ring scaling 1 → 1.5 with opacity 0.5 → 0 on a 2.4 s loop, paused off-screen. The threads were fixed. The P9 2020s dot "pulses once" is a one-shot, not a loop.
7. **P3 hero MO-07 boundary.** Confirmed by the design session: MO-07 stays on the P3 hero photo and site plan.
8. **P10 has no mobile Unlocked frame.** Decision: reuse the desktop unlocked panel in the mobile sheet.
9. **P5 mobile PAO-0 (Why sell) and POM-0 (CTA) have no motion threads.** Decision: use their desktop lists.
10. **Mobile header and footer heights differ** across frames (header 56 vs 64; footer 775–915). Decision: one header and one footer, not separate builds.
11. **Mia Chen → Mia Thompson.** Corrected in the P9 threads.
## 8. Work packages

Work runs in two phases. Each package runs in its own git worktree, and the packages in a phase own
disjoint files. A file not listed under your package is read-only for you. If you need a change in a
file you don't own, write it under "Blocked on me" in your report instead of making it.

### Always read-only (owned by the orchestrator)

- `src/styles/global.css`, `src/styles/tokens.css`, `src/styles/fonts.css`
- `src/motion/index.ts`, `src/motion/tokens.ts`, `src/motion/types.ts`, and every existing recipe file
  in `src/motion/` unless your package lists it
- `src/layouts/**`, `src/components/layout/**`, `src/components/home/HomeHero.astro`
- `src/pages/kit.astro`, `justfile`, `biome.json`, `tsconfig.json`, `astro.config.*`
- `docs/**`

`package.json` and `pnpm-lock.yaml` are owned by kit-data in Phase B. Every other package reports
any dependency it needs instead of adding it.

### Phase B: shared kit (3 packages in parallel)

| Package          | Owns                                                                                                                                                                                                                                                                                                                    | Builds                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **kit-controls** | `src/components/ui/**` (`variants.ts` may gain exports but keeps the existing ones unchanged), `src/motion/{pillSlide,filter,hoverPreview,dragRail,disclose,formStates}.ts`, `src/motion/registry/controls.ts`, `src/styles/kit/controls.css`, `src/kit/Controls.astro`                                                 | Fills in the §9 contract components against DS 07/08: GlassPanel, SectionHead, Breadcrumb, Field, ChipGroup, Accordion, SnapRail. Adds StickyCtaBar, a Select and a textarea field, and a round prev/next button component. Motion: MO-13 card hover (CSS on fine pointers, in `controls.css`), MO-14, MO-15, MO-16, MO-17, MO-18, MO-19.                                                                                                                                                                       |
| **kit-sections** | `src/components/{cards,sections,sales}/**` (`SalePin` and `SaleStageCard` may be extended, but the home hero must keep rendering), `src/motion/{pathDraw,stickySync}.ts`, `src/motion/registry/sections.ts`, `src/styles/kit/sections.css`, `src/kit/Sections.astro`                                                    | `sections/PhotoHero.astro` (every non-home photo hero, mobile glass sheet slot, MO-02), `cards/SiteCard.astro` and `cards/ArticleCard.astro` (plain props, not collection entries), `sections/AppraisalCta.astro` (`full` and `slim`), `sections/PartnersWall.astro` (P1, P5 row and P9 variants), `sections/StepRail.astro`, `sales/LotGrid.astro`, `sales/Ledger.astro` (P1 and P4 variants), `sections/DataRoom.astro` (P3 locked, P10 unlocked). Motion: MO-07, MO-10.                                      |
| **kit-data**     | `src/content/**`, `src/content.config.ts`, `src/lib/**` except `demo.ts`, `demoForm.ts` and `cx.ts`, `src/components/{map,team}/**`, `src/components/islands/MapView.tsx`, `src/motion/mapMarkers.ts`, `src/motion/registry/data.ts`, `src/styles/kit/data.css`, `src/kit/Data.astro`, `package.json`, `pnpm-lock.yaml` | Collections: `opportunities` (12, rules in the prompt), `insights` (MDX, from P7/P8), `team` (8), `partners` (17 logos). `lib/site.ts` `OFFICE.hours`. `lib/map.ts` (the prompt's `toPx` projection), `lib/urlState.ts` (filter and view state in the URL). Map: `MapCredit`, the static `MapStage` plus the `MapView` island (Google behind the env flag), `OfficeMap` (`band` and `snippet`). Team: `TeamGrid` (`about` and `contact`) and `OfficeDetails`. Motion: the rest of MO-21 (hover, select, panTo). |

`src/lib/demo.ts` is shared: any package may add entries to `COPY`, and the orchestrator resolves the
merge.

### Phase C: pages (3 packages in parallel, after the kit is merged)

| Package     | Routes                                                                                                | Owns                                                                                                                                                              |
| ----------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **pages-a** | P1 `/` (rest of the page), P2 `/opportunities`, P3 `/opportunities/[slug]`                            | `src/pages/index.astro`, `src/pages/opportunities/**`, `src/components/{home,opportunities,site}/**` (not `HomeHero.astro` unless asked), the P3 countdown, MO-22 |
| **pages-b** | P4 `/track-record`, P5 `/sell-with-us`, P6 `/appraisal`                                               | `src/pages/{track-record,sell-with-us,appraisal}.astro`, `src/components/{track-record,sell,appraisal}/**`, `src/components/islands/AppraisalFlow.tsx`            |
| **pages-c** | P7 `/insights`, P8 `/insights/[slug]`, P9 `/about`, P10 `/register/[slug]`, P11 `/contact`, P12 `404` | `src/pages/{insights/**,about.astro,register/**,contact.astro,404.astro}`, `src/components/{insights,about,register,contact,notfound}/**`                         |

Page-only motion (the "Only here" lines) registers from the page with `registerRecipe()`
(`src/motion/index.ts`), not in a registry file. Page packages don't edit kit components; they report
what a kit component is missing.

## 9. Contract

Props of these components are fixed. kit-controls may add optional props and change the markup and
styling, but must not rename or remove a prop: `ui/GlassPanel`, `ui/SectionHead`, `ui/Breadcrumb`,
`ui/Field`, `ui/ChipGroup`, `ui/Accordion` and `ui/SnapRail`. Read each file's header for its props.

Motion hooks used by the contract components (kit-controls implements them):

- `data-motion="pill-slide"` on a `[data-chip-group]`: MO-14
- `data-motion="disclose"` on the Accordion root, `[data-disclose-body]`: MO-18
- `data-motion="drag-rail"` on `.snap-rail` with `[data-rail-track]`, `[data-rail-progress]`,
  `[data-rail-prev]`, `[data-rail-next]` and `[data-rail-cursor]`: MO-17
- `data-field` on the Field wrapper: MO-19

Every recipe follows `src/motion/types.ts` (`Recipe`): it takes `{ reduced, atRest }`, returns a
cleanup, calls `unhide()` on anything it prehides, and reads timing through `dur()` / `ease()` /
`distance()` from `src/motion/tokens.ts`. Never hard-code ms or easing values.

## 10. Definition of done (every package)

- `just check` passes (astro check reports 0 errors; Biome is clean) and `pnpm build` passes.
- Every component in the package renders on `/kit` (kit packages) or on its route (page packages)
  with no console errors.
- Screenshots at 1440 and 390, each compared with its Pinion frame
  (`pinion get-screenshot --file-id 01MA2QFES66TN6EQK0K6BNFZQ0 --node-id <id> --out <file>`: run it
  twice and read the second). Spacing, type, crop and colour visibly match.
- Reduced motion checked: content is at rest and nothing is hidden.
- Keyboard: every control is reachable, and the focus ring follows DS 11.
- No tests. This is a demo: never write or run tests (no Playwright, no `tests/`). Verify in the
  browser against Pinion.
- Commit on your worktree branch only. Never push, never merge.

# Theme backlog

One theme idea per line, in rough build order. Every theme must be a real redesign (layout feel, type,
shapes, texture, a distinct `logo.svg`), use no third-party brands, logos, characters or trademarks, respect
`prefers-reduced-motion`, stay readable at phone width, and keep forms and tables fully usable.

Workflow: `tools/new-theme.sh <slug> <Name>` -> edit CSS -> `tools/check-theme.sh <slug> --qa` ->
`tools/screenshots.sh <slug>` -> `tools/test-install.sh <slug>`.

**Rule:** when fewer than 8 ideas remain under "Proposed", add 8 more ideas (distinct looks, no brands) in the same PR as the batch.

## Queue (not built yet)

Empty. The next batch comes from the Proposed ideas below once approved.

## Proposed (waiting for a go-ahead; build in this order, 4 per Friday)

| # | Slug | Idea |
|---|------|------|
| 17 | arcade | Cabinet marquee: dark purple, neon tube outlines, chunky pixel-style headings (original art only) |
| 18 | letterpress | Deep-debossed ivory card, single-colour ink, ornamental rules, wide-tracked caps |
| 19 | tidepool | Soft aqua gradients, rounded pebble cards, wave-edge dividers, calm low contrast-safe palette |
| 20 | brutalist | Raw concrete greys, oversized mono type, hard offsets, hazard-stripe accents |
| 21 | origami | Folded paper: creased facets, pastel washi tones, diagonal fold shadows, crisp paper-edge cards |
| 22 | woodshop | Workbench pegboard: pine grain, tool-outline hooks, pencil-mark labels, tape-measure meters |
| 23 | kiln | Glazed ceramic tiles: speckled stoneware, drip-glaze edges, cobalt and celadon, fired-clay footers |
| 24 | ferrous | Foundry iron: dark cast plates, raised rivets, molten-orange status lines, stencilled numerals |
| 25 | postal | Airmail parcels: kraft paper, twine, perforated stamp edges, red-and-blue chevron borders (original marks only) |
| 26 | moss | Forest floor: deep mossy greens, bark-brown rails, soft lichen texture, rounded stone cards |
| 27 | sundial | Sun-bleached stone: pale limestone, gnomon-line dividers, etched Roman-style numerals, warm shadows |
| 28 | lantern | Paper lantern night market: ink-black sky, glowing rice-paper panels, bamboo-frame borders, warm amber glow |

## Parked (revisit around end of Nov 2026, after a month of traffic)

**Minimal series:** CSS-only themes that try to do nothing extra. Stock bootstrap templates, no theme JS of their own
(reuse LuCI's menu script), no clock, no animation. `audit-theme.sh` would fail any minimal theme that ships a `.js`
file or inline `<script>`. Needs a `--minimal` option in `new-theme.sh`. Suggested by a r/openwrt commenter.
Possible first four: calm light, calm dark, high contrast, large text. Decide after seeing which themes get used.

## Built

Batch 1 (Fri 30 Oct 2026, tag `v2026.10.30`): handheld, nixie, subway, chalkboard.
Batch 2 (Fri 6 Nov 2026, tag `v2026.11.06`): ledger, bauhaus, cockpit, cassette.
Batch 3 (Fri 20 Nov 2026, tag `v2026.11.20`): radar (first sidebar layout), newsprint, typewriter, pcb.
Batch 4 (Fri 27 Nov 2026): seismograph, apothecary, atomic, observatory.
Batch 5 (Fri 4 Dec 2026): greenhouse, terrazzo, lighthouse, botanical.
Launch (Tue 27 Oct): the original 16.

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
| 33 | saltflat | Salt-flat horizon: cracked hexagon crust, pale sky gradients, mirror-flat cards, low-sun long shadows |
| 34 | tarot | Hand-printed card deck: ornate frames, flat jewel tones, numbered arcana headers, star-field backs |
| 35 | skiff | Wooden boat: lapstrake planks, rope trim, brass fittings, navy canvas and rope-coil meters |
| 36 | mosaic | Roman tile mosaic: tessera grid, terracotta and teal stones, border meanders, grouted cards |
| 37 | lamplighter | Gaslit Victorian street: wrought-iron scrollwork, frosted glass globes, soot-black and brass, warm flicker haze |
| 38 | dunes | Desert dunes: wind-rippled sand gradients, long soft shadows, bleached sky, sandstone cards, a single pale sun |
| 39 | inkwell | Fountain-pen blue-black: wet ink pooling, blotting-paper cards, copperplate headings, nib-scratch dividers |
| 40 | trellis | Climbing garden trellis: lattice diamonds, vine tendril dividers, painted wood slats, pale leaf-green and cream |
| 41 | pagoda | Tiered timber temple: layered curved eaves, lacquer red and charcoal, paper screen panels, gold ridge trim |
| 42 | harbour | Container-port logistics: stacked corrugated panels, stencil lettering, crane-yard yellow, lashing-bar dividers |
| 43 | mercury | Liquid-metal chrome: brushed steel plates, silver reflections, beaded droplet meters, cool blue-grey light |
| 44 | almanac | Farmer almanac: two-column woodcut pages, moon-phase markers, planting-chart tables, sepia ink and sage |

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
Batch 6 (Fri 11 Dec 2026): arcade, letterpress, tidepool, brutalist.
Batch 7 (Fri 18 Dec 2026): origami, woodshop, kiln, ferrous.
Batch 8 (Fri 25 Dec 2026): postal, moss, sundial, lantern.
Batch 9 (Fri 1 Jan 2027): aqueduct, vellum, sodium, quilt.
Launch (Tue 27 Oct): the original 16.

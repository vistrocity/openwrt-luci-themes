<div align="center">

# openwrt-luci-themes

**Custom themes for the OpenWrt LuCI web interface, with new ones every Friday.**
Install any of them on a router with one line.

<img src="docs/cover.jpg" alt="LuCI themes for OpenWrt: new ones every Friday" width="100%">

![OpenWrt](https://img.shields.io/badge/OpenWrt-25.12-00B5E2?style=flat-square)
![New themes weekly](https://img.shields.io/badge/new%20themes-every%20Friday-6f42c1?style=flat-square)
![License](https://img.shields.io/badge/license-Apache--2.0-blue?style=flat-square)

</div>

**[Try every theme live in your browser →](https://vistrocity.github.io/openwrt-luci-themes/)**

> Every screenshot below is rendered from a mock page filled with made-up data, so nothing here comes from a real router.

## Quick start

On the router (SSH in as root):

```sh
wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s aquarium
```

Swap `aquarium` for any theme name: <!-- NAMES:START -->`rack`, `blueprint`, `teletext`, `aquarium`, `obsidian`, `glass`, `mission`, `terminal`, `synthwave`, `pixel`, `circadian`, `neobrutalism`, `paper`, `retro`, `sumie`, `topo`, `handheld`, `nixie`, `subway`, `chalkboard`, `ledger`, `bauhaus`, `cockpit`, `cassette`, `radar`, `newsprint`, `typewriter`, `pcb`, `seismograph`, `apothecary`, `atomic`, `observatory`, `greenhouse`, `terrazzo`, `lighthouse`, `botanical`, `arcade`, `letterpress`, `tidepool`, `brutalist`, `origami`, `woodshop`, `kiln`, `ferrous`, `radarlive`, `seismographlive`, `cockpitlive`, `nixielive`<!-- NAMES:END -->. Then hard-refresh the browser (Ctrl+Shift+R). The theme also shows up under **System > System > Language and Style**.

## Check, preview and remove

The same script can look before it changes anything, and undo what it did. Run it on the router:

```sh
wget -O /tmp/install.sh https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh
sh /tmp/install.sh --list                   # all themes, with JavaScript tags
sh /tmp/install.sh aquarium --dry-run       # what would be copied and set; changes nothing
sh /tmp/install.sh --check                  # health check of the theme in use
sh /tmp/install.sh aquarium --uninstall     # remove it; switches back to bootstrap if it was in use
```

`--list` and `--dry-run` download the repository to `/tmp`; `--check` and `--uninstall` work offline.

Before installing, the script compares the theme's files with `tools/checksums.sha256` and stops if they differ. The list comes in the same download as the files, so this catches damaged or half-changed downloads; it does not protect against someone who can change the repository itself. To pin exactly what you reviewed, use `REF=<full commit id>`.

## Compatibility

[COMPATIBILITY.md](COMPATIBILITY.md) lists the routers these themes have been tried on. Yours not there, or something broken? [Send a router report](https://github.com/vistrocity/openwrt-luci-themes/issues/new?template=router-report.yml).

## Redacted screenshots

Sharing a picture of your router's page? The [redact bookmark](https://vistrocity.github.io/openwrt-luci-themes/redact/) hides addresses, names and Wi-Fi names in your browser first.

## Latest drop

<!-- GALLERY:START -->
<table>
<tr>
<td width="25%" valign="top" align="center">
<a href="themes/luci-theme-radarlive"><img src="docs/screenshots/radarlive-overview.jpg" alt="RadarLive theme" width="100%"></a><br>
<b>RadarLive</b><br><sub>Dark</sub><br><sub><code>sh -s radarlive --js</code></sub>
</td>
<td width="25%" valign="top" align="center">
<a href="themes/luci-theme-seismographlive"><img src="docs/screenshots/seismographlive-overview.jpg" alt="SeismographLive theme" width="100%"></a><br>
<b>SeismographLive</b><br><sub>Light</sub><br><sub><code>sh -s seismographlive --js</code></sub>
</td>
<td width="25%" valign="top" align="center">
<a href="themes/luci-theme-cockpitlive"><img src="docs/screenshots/cockpitlive-overview.jpg" alt="CockpitLive theme" width="100%"></a><br>
<b>CockpitLive</b><br><sub>Dark</sub><br><sub><code>sh -s cockpitlive --js</code></sub>
</td>
<td width="25%" valign="top" align="center">
<a href="themes/luci-theme-nixielive"><img src="docs/screenshots/nixielive-overview.jpg" alt="NixieLive theme" width="100%"></a><br>
<b>NixieLive</b><br><sub>Dark</sub><br><sub><code>sh -s nixielive --js</code></sub>
</td>
</tr>
</table>
<sub>Released 2026-12-22.</sub>
<!-- GALLERY:END -->

A new batch ships every Friday.

## All themes

<!-- LIST:START -->
| Theme | Mode | Look | Install name | Preview |
|---|---|---|---|---|
| [RadarLive](themes/luci-theme-radarlive) | Dark | Radar with a live Wi-Fi scope on the overview: devices placed by signal, grouped by band. Reads router data, read-only. | `radarlive` | [overview](docs/screenshots/radarlive-overview.jpg) &middot; [settings](docs/screenshots/radarlive-settings.jpg) |
| [SeismographLive](themes/luci-theme-seismographlive) | Light | Seismograph with a live traffic chart on the overview: download and upload over the last three minutes. Reads router data, read-only. | `seismographlive` | [overview](docs/screenshots/seismographlive-overview.jpg) &middot; [settings](docs/screenshots/seismographlive-settings.jpg) |
| [CockpitLive](themes/luci-theme-cockpitlive) | Dark | Cockpit with live dials on the overview: download, upload, memory and load. Reads router data, read-only. | `cockpitlive` | [overview](docs/screenshots/cockpitlive-overview.jpg) &middot; [settings](docs/screenshots/cockpitlive-settings.jpg) |
| [NixieLive](themes/luci-theme-nixielive) | Dark | Nixie with live tube readouts on the overview: traffic, memory, Wi-Fi devices and uptime. Reads router data, read-only. | `nixielive` | [overview](docs/screenshots/nixielive-overview.jpg) &middot; [settings](docs/screenshots/nixielive-settings.jpg) |
| [Origami](themes/luci-theme-origami) | Light | Folded paper: creased facets, pastel washi tones, dog-eared cards | `origami` | [overview](docs/screenshots/origami-overview.jpg) &middot; [settings](docs/screenshots/origami-settings.jpg) |
| [Woodshop](themes/luci-theme-woodshop) | Light | Workbench pegboard: pine grain, pencil-mark labels, tape-measure meters | `woodshop` | [overview](docs/screenshots/woodshop-overview.jpg) &middot; [settings](docs/screenshots/woodshop-settings.jpg) |
| [Kiln](themes/luci-theme-kiln) | Light | Glazed ceramic tiles: speckled stoneware, cobalt drips, celadon, fired-clay footer | `kiln` | [overview](docs/screenshots/kiln-overview.jpg) &middot; [settings](docs/screenshots/kiln-settings.jpg) |
| [Ferrous](themes/luci-theme-ferrous) | Dark | Foundry iron: dark cast plates, raised rivets, molten-orange lines, stencilled plate numbers | `ferrous` | [overview](docs/screenshots/ferrous-overview.jpg) &middot; [settings](docs/screenshots/ferrous-settings.jpg) |

<details>
<summary><b>Show older themes</b></summary>

| Theme | Mode | Look | Install name | Preview |
|---|---|---|---|---|
| [Arcade](themes/luci-theme-arcade) | Dark | Cabinet marquee: dark purple, neon tube outlines, a row of marquee bulbs and chunky pixel-style caps | `arcade` | [overview](docs/screenshots/arcade-overview.jpg) &middot; [settings](docs/screenshots/arcade-settings.jpg) |
| [Letterpress](themes/luci-theme-letterpress) | Light | Deep-debossed ivory card stock: one colour of ink, ornamental double rules and wide-tracked capitals | `letterpress` | [overview](docs/screenshots/letterpress-overview.jpg) &middot; [settings](docs/screenshots/letterpress-settings.jpg) |
| [Tidepool](themes/luci-theme-tidepool) | Light | Rock-pool calm: soft aqua gradients, pebble-shaped cards, wavy dividers and a wave-edge header | `tidepool` | [overview](docs/screenshots/tidepool-overview.jpg) &middot; [settings](docs/screenshots/tidepool-settings.jpg) |
| [Brutalist](themes/luci-theme-brutalist) | Light | Raw poured concrete: formwork lines and tie holes, oversized mono type, hard offsets and hazard stripes | `brutalist` | [overview](docs/screenshots/brutalist-overview.jpg) &middot; [settings](docs/screenshots/brutalist-settings.jpg) |
| [Greenhouse](themes/luci-theme-greenhouse) | Light | Victorian glasshouse: white iron mullions, condensation-green panes, terracotta pot accents and fern line art | `greenhouse` | [overview](docs/screenshots/greenhouse-overview.jpg) &middot; [settings](docs/screenshots/greenhouse-settings.jpg) |
| [Terrazzo](themes/luci-theme-terrazzo) | Light | Speckled terrazzo floor: pastel marble chips, rounded poured slabs and chunky soft shadows | `terrazzo` | [overview](docs/screenshots/terrazzo-overview.jpg) &middot; [settings](docs/screenshots/terrazzo-settings.jpg) |
| [Lighthouse](themes/luci-theme-lighthouse) | Dark | Night watch on the coast: navy and white stripes, rope borders, a brass lamp and lifebuoy badges | `lighthouse` | [overview](docs/screenshots/lighthouse-overview.jpg) &middot; [settings](docs/screenshots/lighthouse-settings.jpg) |
| [Botanical](themes/luci-theme-botanical) | Light | Herbarium plates: pressed-leaf line art, sage on ivory, taped specimen sheets and italic Latin-style labels | `botanical` | [overview](docs/screenshots/botanical-overview.jpg) &middot; [settings](docs/screenshots/botanical-settings.jpg) |
| [Seismograph](themes/luci-theme-seismograph) | Light | Paper chart recorder: ruled chart paper, a time scale down the edge, pen-arm headings and ink-trace meters | `seismograph` | [overview](docs/screenshots/seismograph-overview.jpg) &middot; [settings](docs/screenshots/seismograph-settings.jpg) |
| [Apothecary](themes/luci-theme-apothecary) | Light | Pharmacy drawer labels: cream cartridge labels with double rules, small caps, amber glass vial meters on cork | `apothecary` | [overview](docs/screenshots/apothecary-overview.jpg) &middot; [settings](docs/screenshots/apothecary-settings.jpg) |
| [Atomic](themes/luci-theme-atomic) | Light | Mid-century modern: boomerang-cut cards, starburst bullets, teal, mustard and walnut on warm cream | `atomic` | [overview](docs/screenshots/atomic-overview.jpg) &middot; [settings](docs/screenshots/atomic-settings.jpg) |
| [Observatory](themes/luci-theme-observatory) | Dark | Star chart under the dome: deep indigo sky, brass dial rings, constellation line work and serif italics | `observatory` | [overview](docs/screenshots/observatory-overview.jpg) &middot; [settings](docs/screenshots/observatory-settings.jpg) |
| [Radar](themes/luci-theme-radar) | Dark | A phosphor scope with a left range rail: green on black, range rings, corner brackets, blip labels and a sweep that stops for reduced motion. | `radar` | [overview](docs/screenshots/radar-overview.jpg) &middot; [settings](docs/screenshots/radar-settings.jpg) |
| [Newsprint](themes/luci-theme-newsprint) | Light | A broadsheet front page: masthead with double rules, section tabs, headline serif, drop caps, column rules and halftone shading. | `newsprint` | [overview](docs/screenshots/newsprint-overview.jpg) &middot; [settings](docs/screenshots/newsprint-settings.jpg) |
| [Typewriter](themes/luci-theme-typewriter) | Light | Cream stock in the carriage: monospace throughout, ink-ribbon black and red, bracketed keys, underscore fields and a blinking caret. | `typewriter` | [overview](docs/screenshots/typewriter-overview.jpg) &middot; [settings](docs/screenshots/typewriter-settings.jpg) |
| [PCB](themes/luci-theme-pcb) | Dark | A solder-green board: copper-edged panels with corner vias, silkscreen reference labels, gold pad meters and a connector strip. | `pcb` | [overview](docs/screenshots/pcb-overview.jpg) &middot; [settings](docs/screenshots/pcb-settings.jpg) |
| [Ledger](themes/luci-theme-ledger) | Light | Green-bar accounting paper: tractor-feed edges, ruled columns, typewriter type and rubber-stamp labels. | `ledger` | [overview](docs/screenshots/ledger-overview.jpg) &middot; [settings](docs/screenshots/ledger-settings.jpg) |
| [Bauhaus](themes/luci-theme-bauhaus) | Light | Flat primaries on warm paper: heavy geometric type, a hard grid, black frames and circle, square and triangle markers. | `bauhaus` | [overview](docs/screenshots/bauhaus-overview.jpg) &middot; [settings](docs/screenshots/bauhaus-settings.jpg) |
| [Cockpit](themes/luci-theme-cockpit) | Dark | Night-flight instrument panel: black glass, amber and green glow, bezel frames with screws, annunciator labels and round dial meters. | `cockpit` | [overview](docs/screenshots/cockpit-overview.jpg) &middot; [settings](docs/screenshots/cockpit-settings.jpg) |
| [Cassette](themes/luci-theme-cassette) | Dark | A hi-fi tape deck: brushed metal, a tape window on every panel, VU-scale meters with a needle and rocker-switch buttons. | `cassette` | [overview](docs/screenshots/cassette-overview.jpg) &middot; [settings](docs/screenshots/cassette-settings.jpg) |
| [Handheld](themes/luci-theme-handheld) | Light | Four-shade green LCD in a dark casing: chunky pixel-style text, dithered title bars, keycap buttons that sink. | `handheld` | [overview](docs/screenshots/handheld-overview.jpg) &middot; [settings](docs/screenshots/handheld-settings.jpg) |
| [Nixie](themes/luci-theme-nixie) | Dark | Glowing orange digits on dark brass: engraved plates with rivets, glass-tube meters, a flickering tube clock. | `nixie` | [overview](docs/screenshots/nixie-overview.jpg) &middot; [settings](docs/screenshots/nixie-settings.jpg) |
| [Subway](themes/luci-theme-subway) | Light | A transit map: the menu is a set of coloured lines with station dots, sections hang off a route line, meters end in a station. | `subway` | [overview](docs/screenshots/subway-overview.jpg) &middot; [settings](docs/screenshots/subway-settings.jpg) |
| [Chalkboard](themes/luci-theme-chalkboard) | Dark | Matte slate with chalk lettering: hand-drawn wobbly boxes, chalk-stroke meters, a wooden rail and ledge. | `chalkboard` | [overview](docs/screenshots/chalkboard-overview.jpg) &middot; [settings](docs/screenshots/chalkboard-settings.jpg) |
| [Rack](themes/luci-theme-rack) | Dark | Server-rack faceplates with mounting ears, 1U/2U labels and status LEDs. | `rack` | [overview](docs/screenshots/rack-overview.jpg) &middot; [settings](docs/screenshots/rack-settings.jpg) |
| [Blueprint](themes/luci-theme-blueprint) | Dark | White linework on blueprint blue: drafting grid, hatched meters, FIG. numbering. | `blueprint` | [overview](docs/screenshots/blueprint-overview.jpg) &middot; [settings](docs/screenshots/blueprint-settings.jpg) |
| [Teletext](themes/luci-theme-teletext) | Dark | 80s TV text: pure black, the eight TV colours, block-graphic bars. | `teletext` | [overview](docs/screenshots/teletext-overview.jpg) &middot; [settings](docs/screenshots/teletext-settings.jpg) |
| [Aquarium](themes/luci-theme-aquarium) | Dark | Deep-sea gradient, glass panels and slowly rising bubbles. | `aquarium` | [overview](docs/screenshots/aquarium-overview.jpg) &middot; [settings](docs/screenshots/aquarium-settings.jpg) |
| [Obsidian](themes/luci-theme-obsidian) | Dark | Slate and teal, rounded cards. The calm all-rounder. | `obsidian` | [overview](docs/screenshots/obsidian-overview.jpg) &middot; [settings](docs/screenshots/obsidian-settings.jpg) |
| [Glass](themes/luci-theme-glass) | Dark | Glassmorphism: frosted cards over a violet and cyan gradient. | `glass` | [overview](docs/screenshots/glass-overview.jpg) &middot; [settings](docs/screenshots/glass-settings.jpg) |
| [Mission Control](themes/luci-theme-mission) | Dark | Sci-fi HUD in amber and cyan with corner brackets, segmented meters and a live clock. | `mission` | [overview](docs/screenshots/mission-overview.jpg) &middot; [settings](docs/screenshots/mission-settings.jpg) |
| [Terminal](themes/luci-theme-terminal) | Dark | Green-phosphor CRT with scanlines, a root@host prompt and [ bracketed ] buttons. | `terminal` | [overview](docs/screenshots/terminal-overview.jpg) &middot; [settings](docs/screenshots/terminal-settings.jpg) |
| [Synthwave](themes/luci-theme-synthwave) | Dark | Neon outrun: striped sun, perspective grid floor, glowing panels. | `synthwave` | [overview](docs/screenshots/synthwave-overview.jpg) &middot; [settings](docs/screenshots/synthwave-settings.jpg) |
| [8-bit](themes/luci-theme-pixel) | Dark | Pixel-RPG game menus with notched borders and health-bar meters. | `pixel` | [overview](docs/screenshots/pixel-overview.jpg) &middot; [settings](docs/screenshots/pixel-settings.jpg) |
| [Circadian](themes/luci-theme-circadian) | Auto | Changes palette with the local time: dawn, day, dusk, night. | `circadian` | [overview](docs/screenshots/circadian-overview.jpg) &middot; [settings](docs/screenshots/circadian-settings.jpg) |
| [Neobrutalism](themes/luci-theme-neobrutalism) | Light | Cream paper, thick black outlines, hard shadows, buttons that press down. | `neobrutalism` | [overview](docs/screenshots/neobrutalism-overview.jpg) &middot; [settings](docs/screenshots/neobrutalism-settings.jpg) |
| [Paper](themes/luci-theme-paper) | Light | E-ink / printed page: book serif, hairline rules, one red accent. | `paper` | [overview](docs/screenshots/paper-overview.jpg) &middot; [settings](docs/screenshots/paper-settings.jpg) |
| [Retro](themes/luci-theme-retro) | Light | 90s desktop: bevelled windows, navy title bars, blue-block meters. | `retro` | [overview](docs/screenshots/retro-overview.jpg) &middot; [settings](docs/screenshots/retro-settings.jpg) |
| [Sumi-e](themes/luci-theme-sumie) | Light | Washi paper, brush-stroke rules, a red seal, lots of whitespace. | `sumie` | [overview](docs/screenshots/sumie-overview.jpg) &middot; [settings](docs/screenshots/sumie-settings.jpg) |
| [Topo](themes/luci-theme-topo) | Light | Sepia sea-chart with contour rings and a compass rose. | `topo` | [overview](docs/screenshots/topo-overview.jpg) &middot; [settings](docs/screenshots/topo-settings.jpg) |

</details>
<!-- LIST:END -->

### Circadian through the day

<table><tr><td width="25%"><img src="docs/screenshots/circadian-dawn-overview.jpg" alt="Circadian dawn" width="100%"><br><sub>dawn</sub></td><td width="25%"><img src="docs/screenshots/circadian-day-overview.jpg" alt="Circadian day" width="100%"><br><sub>day</sub></td><td width="25%"><img src="docs/screenshots/circadian-overview.jpg" alt="Circadian dusk" width="100%"><br><sub>dusk</sub></td><td width="25%"><img src="docs/screenshots/circadian-night-overview.jpg" alt="Circadian night" width="100%"><br><sub>night</sub></td></tr></table>

### Forms, tabs and buttons

<table><tr><td width="25%"><img src="docs/screenshots/obsidian-settings.jpg" alt="obsidian settings" width="100%"><br><sub>Obsidian</sub></td><td width="25%"><img src="docs/screenshots/neobrutalism-settings.jpg" alt="neobrutalism settings" width="100%"><br><sub>Neobrutalism</sub></td><td width="25%"><img src="docs/screenshots/aquarium-settings.jpg" alt="aquarium settings" width="100%"><br><sub>Aquarium</sub></td><td width="25%"><img src="docs/screenshots/retro-settings.jpg" alt="retro settings" width="100%"><br><sub>Retro</sub></td></tr></table>

## Going back

Pick the stock theme again under **System > System > Language and Style**, or from SSH:

```sh
uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci
```

## Install without internet on the router

Each theme folder is a complete, self-contained package source and has its own `install.sh`:

```sh
scp -O -r themes/luci-theme-rack root@192.168.1.1:/tmp/
ssh root@192.168.1.1 sh /tmp/luci-theme-rack/install.sh
```

To update only the stylesheet of an installed theme:

```sh
scp -O themes/luci-theme-rack/htdocs/luci-static/rack/cascade.css root@192.168.1.1:/www/luci-static/rack/cascade.css
```

## Build as an OpenWrt package

Every theme has a standard `luci.mk` Makefile. Drop a folder from `themes/` into your `feeds/luci/themes/` (or a custom feed) and enable `luci-theme-<name>` in `make menuconfig`.

## Customise

Each stylesheet ends with a clearly marked override block after the stock Bootstrap rules. The colours are CSS variables at the top of that block (the newer themes use `--t-accent`, `--t-bg`, `--t-card` and friends), so re-colouring a theme is usually a few edits.

## Regenerate the screenshots

```sh
npm i playwright
node tools/previews/make-previews.js            # all themes
node tools/previews/make-previews.js rack topo  # just these
```

## How they're made

The themes are forks of [`luci-theme-bootstrap`](https://github.com/openwrt/luci/tree/master/themes/luci-theme-bootstrap), with the stock rules kept intact and a theme-specific layer added on top. They were developed against OpenWrt 25.12 with ucode templates. Older LuCI releases that still use Lua templates are not supported.

## What the code does

A theme is more than CSS: each one ships a small menu script, a login-page script and three ucode templates (header, footer, login), all adapted from luci-theme-bootstrap. A few add one short inline script of their own: a header clock in some themes, and in Cockpit a script that copies each meter's value into a CSS variable so the dials can be drawn. They run in your browser with the rights of the logged-in admin, so they are kept deliberately boring. Every theme is checked by `tools/audit-theme.sh`, which fails on:

- network calls (`fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`), `eval` / `new Function`, `document.write`, cookies and browser storage
- any external URL, `@import`, `<iframe>`, or `<script src>` other than LuCI's own scripts
- downloads, pipes to a shell or package installs in the per-theme shell scripts
- unexpected file types inside a theme folder

The only thing that touches the network is the top-level `install.sh`, which downloads this repository from GitHub; read it before running it. The audit is a pattern scan, not a formal review, and the code is small enough to read yourself.

## JavaScript in themes

Most themes are pure CSS. Three tiers, shown as a badge on the [site](https://vistrocity.github.io/openwrt-luci-themes/) and recorded in `tools/js-tiers.txt`:

| Tier | Meaning |
|------|---------|
| *(none)* | CSS and templates only |
| `JS` | A small cosmetic script (dial gauges, time-of-day palette). Audited: no network calls, no storage, no `eval`, no external URLs |
| `JS · live` | Reads live router data through LuCI's own logged-in session, read-only. The installer asks for `--js`: `sh install.sh <theme> --js` |

Theme scripts run with your admin rights, so read a script before you install it. They live in each theme's `ucode/template/themes/<theme>/*.ut` and `htdocs/luci-static/`.

## Older LuCI (21.02)

These themes need the ucode LuCI of recent OpenWrt. For routers still on LuCI 21.02 (for example GL.iNet 4.x firmware), the 16 launch themes have been ported by [DrorDvash](https://github.com/DrorDvash/openwrt-21.02-themes), with a [browser playground](https://drordvash.github.io/openwrt-21.02-themes/). It is a separate project: report problems on 21.02 there.

## Third-party LuCI apps

The themes are forks of luci-theme-bootstrap and keep its class names and CSS variables, so apps built from the standard LuCI pieces (sections, tables, buttons, tabs, dropdowns, progress bars) pick the theme up automatically.

Apps that ship their own CSS with hard-coded colours, or draw custom widgets or canvases, can look out of place, mostly on the dark themes. If one does, open a ["Something looks wrong"](../../issues/new/choose) issue with the theme, the app and a screenshot (blank out anything private). Colours that belong to the app can usually be fixed with a short override in the app's CSS; problems in the theme itself get fixed here.

## Theme requests

New themes ship every Friday. Have a look you'd like on your router? Open a ["Theme request"](../../issues/new/choose) issue.

## Licence

Apache-2.0, the same as the LuCI project they derive from. See [`LICENSE`](LICENSE).

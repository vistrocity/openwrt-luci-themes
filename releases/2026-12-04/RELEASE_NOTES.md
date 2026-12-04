# Batch 5 (four new themes)

Batch 5 of the weekly Friday releases. Nothing existing was changed.

| Theme | Look | Mode |
|-------|------|------|
| **Greenhouse** | A Victorian glasshouse. White cast-iron mullions across condensation-green panes, each section a glass pane in an iron frame, terracotta pot-shaped headings, fern line art and seed-tray meters. | Light |
| **Terrazzo** | A speckled poured floor. Pastel marble chips scattered over a warm base, big rounded slabs with chunky soft shadows, a floating pill header and pressable pill buttons. | Light |
| **Lighthouse** | Night watch on the coast. Navy panels in rope borders, a striped tower band under a slow sweeping beam, brass lamp accents, lifebuoy-ringed badges and tide-gauge meters. | Dark |
| **Botanical** | Herbarium plates. Ivory specimen sheets held by tape strips, numbered "Pl. I, II..." headings, sage pressed-leaf line art, italic serif labels and pencil-hatched meters. | Light |

## Install

    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s greenhouse
    # or: terrazzo | lighthouse | botanical

Then hard-refresh the browser (Ctrl+Shift+R). Back to the default: System > System > Language and Style.

## Notes

- All four respect `prefers-reduced-motion`, have visible keyboard focus styles, and were checked at 390px width for horizontal overflow and text contrast.
- Greenhouse, Botanical and Lighthouse rely on system fonts (Georgia / Palatino, Gill Sans / Trebuchet), so lettering varies slightly by device. Terrazzo uses the system rounded UI font where available.
- Textures are pure CSS gradients (Botanical's header sprig is a tiny inline SVG); no external images or scripts are added.
- Lighthouse's beam is the only animation and stops under reduced-motion.
- Each theme ships its own `logo.svg`, with no third-party brands or characters.
- Screenshots use mock data only.

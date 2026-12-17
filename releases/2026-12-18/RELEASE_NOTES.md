# Batch 7 (four new themes)

Batch 7 of the weekly Friday releases. Nothing existing was changed.

| Theme | Look | Mode |
|-------|------|------|
| **Origami** | Folded paper. Creased facets, pastel washi tints that rotate between cards, dog-eared corners, a zig-zag header edge and pleated meters. | Light |
| **Woodshop** | A workbench pegboard. Pine grain, walnut header rail, peg-hole panels in a pine frame, pencil-mark section labels and yellow tape-measure meters. | Light |
| **Kiln** | Glazed ceramic tiles. Speckled stoneware, cobalt and celadon glaze drips over the header and cards, tiled meters with grout lines and a fired-clay footer. | Light |
| **Ferrous** | Foundry iron. Dark cast plates with raised rivets, stencilled plate numbers, a black beam header with a molten-orange line and poured-metal meters. | Dark |

## Install

    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s origami
    # or: woodshop | kiln | ferrous

Then hard-refresh the browser (Ctrl+Shift+R). Back to the default: System > System > Language and Style.

## Notes

- All four respect `prefers-reduced-motion`, have visible keyboard focus styles, and were checked at 390px width for horizontal overflow and text contrast.
- Only Ferrous has a transition (meter width), and it stops under reduced-motion.
- Woodshop uses a handwriting system font for labels and Ferrous a condensed system font, so lettering varies slightly by device.
- Textures are pure CSS gradients and tiny inline SVG; no external images or scripts are added.
- Each theme ships its own `logo.svg`, with no third-party brands or characters.
- Screenshots use mock data only.

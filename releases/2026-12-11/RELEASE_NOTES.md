# Batch 6 (four new themes)

Batch 6 of the weekly Friday releases. Nothing existing was changed.

| Theme | Look | Mode |
|-------|------|------|
| **Arcade** | A cabinet marquee. Deep purple panels in neon tube outlines, a running row of marquee bulbs under the header, chunky pixel-style capitals with offset shadows and segmented power-bar meters. | Dark |
| **Letterpress** | Deep-debossed ivory card stock. One colour of ink, text pressed into the paper, double-rule ornaments with a fleuron, wide-tracked capitals and routed ink-filled meters. | Light |
| **Tidepool** | A calm rock pool. Soft aqua gradients, lopsided pebble cards, wavy title underlines, a wave-edge header and capsule meters with rising bubbles. | Light |
| **Brutalist** | Raw poured concrete. Formwork lines and tie holes on every slab, oversized mono type, black label bars with hazard-stripe ends, a numbered menu and hazard-striped meters. | Light |

## Install

    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s arcade
    # or: letterpress | tidepool | brutalist

Then hard-refresh the browser (Ctrl+Shift+R). Back to the default: System > System > Language and Style.

## Notes

- All four respect `prefers-reduced-motion`, have visible keyboard focus styles, and were checked at 390px width for horizontal overflow and text contrast.
- Arcade's blinking bulbs and Tidepool's drifting bubbles are the only animations and both stop under reduced-motion.
- Arcade and Brutalist use system monospace fonts, Letterpress uses system serif fonts, so lettering varies slightly by device.
- Textures are pure CSS gradients and tiny inline SVG; no external images or scripts are added.
- Brutalist is a concrete-and-hazard look, distinct from Neobrutalism (cream paper, thick outlines).
- Each theme ships its own `logo.svg`, with no third-party brands or characters.
- Screenshots use mock data only.

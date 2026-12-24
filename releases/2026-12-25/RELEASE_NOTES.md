# Batch 8 (four new themes)

Batch 8 of the weekly Friday releases. Nothing existing was changed.

| Theme | Look | Mode |
|-------|------|------|
| **Postal** | Airmail parcels. Kraft paper, red-and-blue chevron borders, perforated stamp labels, a postmark header badge and parcel-tape meters. | Light |
| **Moss** | Forest floor. Deep mossy greens, bark-grain header rail with hanging moss, lichen speckle, rounded pebble buttons and stone cards. | Dark |
| **Sundial** | Sun-bleached limestone. Long warm shadows, gnomon-line dividers, etched Roman numerals on menus and sections, ruler-tick meters. | Light |
| **Lantern** | Night-market paper lanterns. Ink-black sky, glowing rice-paper panels in bamboo frames, a string of lights under the header and amber glowing meters. | Dark |

## Install

    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s postal
    # or: moss | sundial | lantern

Then hard-refresh the browser (Ctrl+Shift+R). Back to the default: System > System > Language and Style.

## Notes

- All four respect `prefers-reduced-motion`, have visible keyboard focus styles, and were checked at 390px width for horizontal overflow and text contrast.
- Only Lantern has an animation (a slow glow on the router name), and it stops under reduced-motion.
- Postal uses a typewriter system font for headings and Sundial a serif one, so lettering varies slightly by device.
- Textures are pure CSS gradients; no external images or scripts are added.
- Each theme ships its own `logo.svg`, with no third-party brands or characters.
- Screenshots use mock data only.

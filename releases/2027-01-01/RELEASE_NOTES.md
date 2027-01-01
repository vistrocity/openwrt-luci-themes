# Batch 9 (four new themes)

Batch 9 of the weekly Friday releases. Nothing existing was changed.

| Theme | Look | Mode |
|-------|------|------|
| **Aqueduct** | Roman waterworks. Travertine blocks, a header cut into hanging arches, arch-topped panels with a water channel along the top, double-rule dividers and flowing-water meters. | Light |
| **Vellum** | Illuminated manuscript. Ruled parchment with a red double margin, red-ink initial letters, gilded rules, italic labels and a ribbon bookmark on every panel. | Light |
| **Sodium** | Sodium street-lamp night. Amber on black, a glowing lamp beside the router name, wet-asphalt cards, dashed road-marking dividers and lane-stripe meters. | Dark |
| **Quilt** | Patchwork quilt. A strip of coloured patches under the header, gingham, polka-dot and stripe fabric panels with running-stitch borders, stitched labels and button-style checkboxes. | Light |

## Install

    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s aqueduct
    # or: vellum | sodium | quilt

Then hard-refresh the browser (Ctrl+Shift+R). Back to the default: System > System > Language and Style.

## Notes

- All four respect `prefers-reduced-motion`, have visible keyboard focus styles, and were checked at 390px width for horizontal overflow and text contrast.
- None of the four uses animation or adds scripts of its own.
- Aqueduct and Vellum use serif system fonts, Sodium a condensed sans and Quilt a rounded sans, so lettering varies slightly by device.
- Textures are pure CSS gradients; no external images or scripts are added.
- Each theme ships its own `logo.svg`, with no third-party brands or characters.
- Screenshots use mock data only.

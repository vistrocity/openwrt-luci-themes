# luci-theme-quilt

![Quilt overview](../../docs/screenshots/quilt-overview.jpg)

![Quilt settings page](../../docs/screenshots/quilt-settings.jpg)

Quilt: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Light theme.

Patchwork quilt: stitched seams, fabric-print panels, running-stitch meters and button-style toggles

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s quilt

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

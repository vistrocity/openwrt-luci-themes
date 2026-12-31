# luci-theme-aqueduct

![Aqueduct overview](../../docs/screenshots/aqueduct-overview.jpg)

![Aqueduct settings page](../../docs/screenshots/aqueduct-settings.jpg)

Aqueduct: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Light theme.

Roman waterworks: travertine blocks, an arch-cut header, water-channel dividers and flowing-water meters

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s aqueduct

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

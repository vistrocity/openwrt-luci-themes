# luci-theme-kiln

![Kiln overview](../../docs/screenshots/kiln-overview.jpg)

![Kiln settings page](../../docs/screenshots/kiln-settings.jpg)

Kiln: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Light theme.

Glazed ceramic tiles: speckled stoneware, cobalt drips, celadon, fired-clay footer

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s kiln

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

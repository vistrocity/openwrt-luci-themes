# luci-theme-terrazzo

![Terrazzo overview](../../docs/screenshots/terrazzo-overview.jpg)

![Terrazzo settings page](../../docs/screenshots/terrazzo-settings.jpg)

Terrazzo: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Light theme.

Speckled terrazzo floor: pastel marble chips, rounded poured slabs and chunky soft shadows

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s terrazzo

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

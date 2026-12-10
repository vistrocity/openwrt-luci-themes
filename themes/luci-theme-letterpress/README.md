# luci-theme-letterpress

![Letterpress overview](../../docs/screenshots/letterpress-overview.jpg)

![Letterpress settings page](../../docs/screenshots/letterpress-settings.jpg)

Letterpress: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Light theme.

Deep-debossed ivory card stock: one colour of ink, ornamental double rules and wide-tracked capitals

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s letterpress

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

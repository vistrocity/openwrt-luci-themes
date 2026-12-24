# luci-theme-moss

![Moss overview](../../docs/screenshots/moss-overview.jpg)

![Moss settings page](../../docs/screenshots/moss-settings.jpg)

Moss: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Dark theme.

Forest floor: deep mossy greens, bark-brown rails, lichen speckle, rounded stone cards

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s moss

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

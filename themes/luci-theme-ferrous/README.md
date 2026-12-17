# luci-theme-ferrous

![Ferrous overview](../../docs/screenshots/ferrous-overview.jpg)

![Ferrous settings page](../../docs/screenshots/ferrous-settings.jpg)

Ferrous: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Dark theme.

Foundry iron: dark cast plates, raised rivets, molten-orange lines, stencilled plate numbers

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s ferrous

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

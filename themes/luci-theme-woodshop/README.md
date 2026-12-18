# luci-theme-woodshop

![Woodshop overview](../../docs/screenshots/woodshop-overview.jpg)

![Woodshop settings page](../../docs/screenshots/woodshop-settings.jpg)

Woodshop: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Light theme.

Workbench pegboard: pine grain, pencil-mark labels, tape-measure meters

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s woodshop

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

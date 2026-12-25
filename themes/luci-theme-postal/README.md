# luci-theme-postal

![Postal overview](../../docs/screenshots/postal-overview.jpg)

![Postal settings page](../../docs/screenshots/postal-settings.jpg)

Postal: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Light theme.

Airmail parcels: kraft paper, perforated stamp labels, red-and-blue chevron borders, postmark logo

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s postal

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

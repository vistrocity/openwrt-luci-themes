# luci-theme-greenhouse

![Greenhouse overview](../../docs/screenshots/greenhouse-overview.jpg)

![Greenhouse settings page](../../docs/screenshots/greenhouse-settings.jpg)

Greenhouse: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Light theme.

Victorian glasshouse: white iron mullions, condensation-green panes, terracotta pot accents and fern line art

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s greenhouse

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

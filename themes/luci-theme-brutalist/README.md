# luci-theme-brutalist

![Brutalist overview](../../docs/screenshots/brutalist-overview.jpg)

![Brutalist settings page](../../docs/screenshots/brutalist-settings.jpg)

Brutalist: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Light theme.

Raw poured concrete: formwork lines and tie holes, oversized mono type, hard offsets and hazard stripes

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s brutalist

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

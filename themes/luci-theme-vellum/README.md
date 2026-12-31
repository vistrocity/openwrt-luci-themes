# luci-theme-vellum

![Vellum overview](../../docs/screenshots/vellum-overview.jpg)

![Vellum settings page](../../docs/screenshots/vellum-settings.jpg)

Vellum: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Light theme.

Illuminated manuscript: ruled parchment with a red margin, red-ink initials, gilded rules and ribbon bookmarks

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s vellum

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

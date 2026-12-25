# luci-theme-sundial

![Sundial overview](../../docs/screenshots/sundial-overview.jpg)

![Sundial settings page](../../docs/screenshots/sundial-settings.jpg)

Sundial: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Light theme.

Sun-bleached limestone: long warm shadows, gnomon-line dividers, etched Roman numerals, ruler meters

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s sundial

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

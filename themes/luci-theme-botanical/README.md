# luci-theme-botanical

![Botanical overview](../../docs/screenshots/botanical-overview.jpg)

![Botanical settings page](../../docs/screenshots/botanical-settings.jpg)

Botanical: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Light theme.

Herbarium plates: pressed-leaf line art, sage on ivory, taped specimen sheets and italic Latin-style labels

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s botanical

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

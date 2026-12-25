# luci-theme-lantern

![Lantern overview](../../docs/screenshots/lantern-overview.jpg)

![Lantern settings page](../../docs/screenshots/lantern-settings.jpg)

Lantern: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Dark theme.

Night-market paper lanterns: ink-black sky, glowing rice-paper panels, bamboo frames, warm amber glow

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s lantern

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

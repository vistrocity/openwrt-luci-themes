# luci-theme-arcade

![Arcade overview](../../docs/screenshots/arcade-overview.jpg)

![Arcade settings page](../../docs/screenshots/arcade-settings.jpg)

Arcade: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Dark theme.

Cabinet marquee: dark purple, neon tube outlines, a row of marquee bulbs and chunky pixel-style caps

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s arcade

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

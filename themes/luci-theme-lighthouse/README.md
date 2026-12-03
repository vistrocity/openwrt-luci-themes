# luci-theme-lighthouse

![Lighthouse overview](../../docs/screenshots/lighthouse-overview.jpg)

![Lighthouse settings page](../../docs/screenshots/lighthouse-settings.jpg)

Lighthouse: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Dark theme.

Night watch on the coast: navy and white stripes, rope borders, a brass lamp and lifebuoy badges

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s lighthouse

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

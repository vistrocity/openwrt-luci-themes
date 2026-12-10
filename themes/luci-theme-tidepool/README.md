# luci-theme-tidepool

![Tidepool overview](../../docs/screenshots/tidepool-overview.jpg)

![Tidepool settings page](../../docs/screenshots/tidepool-settings.jpg)

Tidepool: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Light theme.

Rock-pool calm: soft aqua gradients, pebble-shaped cards, wavy dividers and a wave-edge header

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s tidepool

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

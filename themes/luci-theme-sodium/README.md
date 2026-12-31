# luci-theme-sodium

![Sodium overview](../../docs/screenshots/sodium-overview.jpg)

![Sodium settings page](../../docs/screenshots/sodium-settings.jpg)

Sodium: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Dark theme.

Sodium street-lamp night: amber on black, lamp-glow halos, wet-asphalt cards and road-marking dividers

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s sodium

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

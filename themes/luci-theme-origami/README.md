# luci-theme-origami

![Origami overview](../../docs/screenshots/origami-overview.jpg)

![Origami settings page](../../docs/screenshots/origami-settings.jpg)

Origami: a custom theme for LuCI, forked from luci-theme-bootstrap (Apache-2.0). Light theme.

Folded paper: creased facets, pastel washi tones, dog-eared cards

## Install on a router
    wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s origami

Then hard-refresh the browser (Ctrl+Shift+R). Revert: System > System > Language and Style, or
`uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci`.

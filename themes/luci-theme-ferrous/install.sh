#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-ferrous root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-ferrous/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/ferrous" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-ferrous.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/ferrous
cp "$D/htdocs/luci-static/resources/view/ferrous/sysauth.js" /www/luci-static/resources/view/ferrous/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/ferrous" /usr/share/ucode/luci/template/themes/
uci set luci.themes.Ferrous=/luci-static/ferrous
uci set luci.main.mediaurlbase=/luci-static/ferrous
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Ferrous installed. Hard-refresh the browser (Ctrl+Shift+R)."

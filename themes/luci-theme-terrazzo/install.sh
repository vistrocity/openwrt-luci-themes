#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-terrazzo root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-terrazzo/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/terrazzo" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-terrazzo.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/terrazzo
cp "$D/htdocs/luci-static/resources/view/terrazzo/sysauth.js" /www/luci-static/resources/view/terrazzo/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/terrazzo" /usr/share/ucode/luci/template/themes/
uci set luci.themes.Terrazzo=/luci-static/terrazzo
uci set luci.main.mediaurlbase=/luci-static/terrazzo
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Terrazzo installed. Hard-refresh the browser (Ctrl+Shift+R)."

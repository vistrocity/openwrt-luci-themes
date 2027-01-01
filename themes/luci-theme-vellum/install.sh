#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-vellum root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-vellum/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/vellum" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-vellum.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/vellum
cp "$D/htdocs/luci-static/resources/view/vellum/sysauth.js" /www/luci-static/resources/view/vellum/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/vellum" /usr/share/ucode/luci/template/themes/
uci set luci.themes.Vellum=/luci-static/vellum
uci set luci.main.mediaurlbase=/luci-static/vellum
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Vellum installed. Hard-refresh the browser (Ctrl+Shift+R)."

#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-kiln root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-kiln/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/kiln" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-kiln.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/kiln
cp "$D/htdocs/luci-static/resources/view/kiln/sysauth.js" /www/luci-static/resources/view/kiln/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/kiln" /usr/share/ucode/luci/template/themes/
uci set luci.themes.Kiln=/luci-static/kiln
uci set luci.main.mediaurlbase=/luci-static/kiln
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Kiln installed. Hard-refresh the browser (Ctrl+Shift+R)."

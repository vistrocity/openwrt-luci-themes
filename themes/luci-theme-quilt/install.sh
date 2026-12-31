#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-quilt root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-quilt/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/quilt" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-quilt.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/quilt
cp "$D/htdocs/luci-static/resources/view/quilt/sysauth.js" /www/luci-static/resources/view/quilt/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/quilt" /usr/share/ucode/luci/template/themes/
uci set luci.themes.Quilt=/luci-static/quilt
uci set luci.main.mediaurlbase=/luci-static/quilt
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Quilt installed. Hard-refresh the browser (Ctrl+Shift+R)."

#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-arcade root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-arcade/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/arcade" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-arcade.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/arcade
cp "$D/htdocs/luci-static/resources/view/arcade/sysauth.js" /www/luci-static/resources/view/arcade/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/arcade" /usr/share/ucode/luci/template/themes/
uci set luci.themes.Arcade=/luci-static/arcade
uci set luci.main.mediaurlbase=/luci-static/arcade
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Arcade installed. Hard-refresh the browser (Ctrl+Shift+R)."

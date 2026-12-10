#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-letterpress root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-letterpress/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/letterpress" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-letterpress.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/letterpress
cp "$D/htdocs/luci-static/resources/view/letterpress/sysauth.js" /www/luci-static/resources/view/letterpress/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/letterpress" /usr/share/ucode/luci/template/themes/
uci set luci.themes.Letterpress=/luci-static/letterpress
uci set luci.main.mediaurlbase=/luci-static/letterpress
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Letterpress installed. Hard-refresh the browser (Ctrl+Shift+R)."

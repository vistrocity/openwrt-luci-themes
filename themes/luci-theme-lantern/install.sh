#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-lantern root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-lantern/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/lantern" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-lantern.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/lantern
cp "$D/htdocs/luci-static/resources/view/lantern/sysauth.js" /www/luci-static/resources/view/lantern/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/lantern" /usr/share/ucode/luci/template/themes/
uci set luci.themes.Lantern=/luci-static/lantern
uci set luci.main.mediaurlbase=/luci-static/lantern
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Lantern installed. Hard-refresh the browser (Ctrl+Shift+R)."

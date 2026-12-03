#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-greenhouse root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-greenhouse/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/greenhouse" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-greenhouse.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/greenhouse
cp "$D/htdocs/luci-static/resources/view/greenhouse/sysauth.js" /www/luci-static/resources/view/greenhouse/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/greenhouse" /usr/share/ucode/luci/template/themes/
uci set luci.themes.Greenhouse=/luci-static/greenhouse
uci set luci.main.mediaurlbase=/luci-static/greenhouse
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Greenhouse installed. Hard-refresh the browser (Ctrl+Shift+R)."

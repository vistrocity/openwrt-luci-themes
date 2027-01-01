#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-sodium root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-sodium/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/sodium" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-sodium.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/sodium
cp "$D/htdocs/luci-static/resources/view/sodium/sysauth.js" /www/luci-static/resources/view/sodium/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/sodium" /usr/share/ucode/luci/template/themes/
uci set luci.themes.Sodium=/luci-static/sodium
uci set luci.main.mediaurlbase=/luci-static/sodium
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Sodium installed. Hard-refresh the browser (Ctrl+Shift+R)."

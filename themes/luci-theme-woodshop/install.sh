#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-woodshop root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-woodshop/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/woodshop" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-woodshop.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/woodshop
cp "$D/htdocs/luci-static/resources/view/woodshop/sysauth.js" /www/luci-static/resources/view/woodshop/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/woodshop" /usr/share/ucode/luci/template/themes/
uci set luci.themes.Woodshop=/luci-static/woodshop
uci set luci.main.mediaurlbase=/luci-static/woodshop
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Woodshop installed. Hard-refresh the browser (Ctrl+Shift+R)."

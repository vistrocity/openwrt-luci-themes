#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-postal root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-postal/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/postal" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-postal.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/postal
cp "$D/htdocs/luci-static/resources/view/postal/sysauth.js" /www/luci-static/resources/view/postal/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/postal" /usr/share/ucode/luci/template/themes/
uci set luci.themes.Postal=/luci-static/postal
uci set luci.main.mediaurlbase=/luci-static/postal
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Postal installed. Hard-refresh the browser (Ctrl+Shift+R)."

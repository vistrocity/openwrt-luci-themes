#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-sundial root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-sundial/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/sundial" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-sundial.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/sundial
cp "$D/htdocs/luci-static/resources/view/sundial/sysauth.js" /www/luci-static/resources/view/sundial/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/sundial" /usr/share/ucode/luci/template/themes/
uci set luci.themes.Sundial=/luci-static/sundial
uci set luci.main.mediaurlbase=/luci-static/sundial
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Sundial installed. Hard-refresh the browser (Ctrl+Shift+R)."

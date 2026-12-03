#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-botanical root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-botanical/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/botanical" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-botanical.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/botanical
cp "$D/htdocs/luci-static/resources/view/botanical/sysauth.js" /www/luci-static/resources/view/botanical/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/botanical" /usr/share/ucode/luci/template/themes/
uci set luci.themes.Botanical=/luci-static/botanical
uci set luci.main.mediaurlbase=/luci-static/botanical
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Botanical installed. Hard-refresh the browser (Ctrl+Shift+R)."

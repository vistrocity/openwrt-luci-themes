#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-origami root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-origami/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/origami" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-origami.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/origami
cp "$D/htdocs/luci-static/resources/view/origami/sysauth.js" /www/luci-static/resources/view/origami/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/origami" /usr/share/ucode/luci/template/themes/
uci set luci.themes.Origami=/luci-static/origami
uci set luci.main.mediaurlbase=/luci-static/origami
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Origami installed. Hard-refresh the browser (Ctrl+Shift+R)."

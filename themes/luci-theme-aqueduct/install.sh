#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-aqueduct root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-aqueduct/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/aqueduct" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-aqueduct.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/aqueduct
cp "$D/htdocs/luci-static/resources/view/aqueduct/sysauth.js" /www/luci-static/resources/view/aqueduct/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/aqueduct" /usr/share/ucode/luci/template/themes/
uci set luci.themes.Aqueduct=/luci-static/aqueduct
uci set luci.main.mediaurlbase=/luci-static/aqueduct
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Aqueduct installed. Hard-refresh the browser (Ctrl+Shift+R)."

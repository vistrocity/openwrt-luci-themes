#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-lighthouse root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-lighthouse/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/lighthouse" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-lighthouse.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/lighthouse
cp "$D/htdocs/luci-static/resources/view/lighthouse/sysauth.js" /www/luci-static/resources/view/lighthouse/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/lighthouse" /usr/share/ucode/luci/template/themes/
uci set luci.themes.Lighthouse=/luci-static/lighthouse
uci set luci.main.mediaurlbase=/luci-static/lighthouse
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Lighthouse installed. Hard-refresh the browser (Ctrl+Shift+R)."

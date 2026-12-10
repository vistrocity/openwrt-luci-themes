#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-tidepool root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-tidepool/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/tidepool" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-tidepool.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/tidepool
cp "$D/htdocs/luci-static/resources/view/tidepool/sysauth.js" /www/luci-static/resources/view/tidepool/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/tidepool" /usr/share/ucode/luci/template/themes/
uci set luci.themes.Tidepool=/luci-static/tidepool
uci set luci.main.mediaurlbase=/luci-static/tidepool
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Tidepool installed. Hard-refresh the browser (Ctrl+Shift+R)."

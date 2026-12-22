#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-radarlive root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-radarlive/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/radarlive" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-radarlive.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/radarlive
# live theme: the read-only data helper (owt-live.js) and the widget that uses it
cp "$D/htdocs/luci-static/resources/radarlive/owt-live.js" "$D/htdocs/luci-static/resources/radarlive/widgets.js" /www/luci-static/resources/radarlive/
mkdir -p /www/luci-static/resources/view/radarlive
cp "$D/htdocs/luci-static/resources/view/radarlive/sysauth.js" /www/luci-static/resources/view/radarlive/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/radarlive" /usr/share/ucode/luci/template/themes/
uci set luci.themes.RadarLive=/luci-static/radarlive
uci set luci.main.mediaurlbase=/luci-static/radarlive
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "RadarLive installed. Hard-refresh the browser (Ctrl+Shift+R)."

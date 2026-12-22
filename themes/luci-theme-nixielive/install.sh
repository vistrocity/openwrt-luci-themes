#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-nixielive root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-nixielive/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/nixielive" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-nixielive.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/nixielive
# live theme: the read-only data helper (owt-live.js) and the widget that uses it
cp "$D/htdocs/luci-static/resources/nixielive/owt-live.js" "$D/htdocs/luci-static/resources/nixielive/widgets.js" /www/luci-static/resources/nixielive/
mkdir -p /www/luci-static/resources/view/nixielive
cp "$D/htdocs/luci-static/resources/view/nixielive/sysauth.js" /www/luci-static/resources/view/nixielive/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/nixielive" /usr/share/ucode/luci/template/themes/
uci set luci.themes.NixieLive=/luci-static/nixielive
uci set luci.main.mediaurlbase=/luci-static/nixielive
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "NixieLive installed. Hard-refresh the browser (Ctrl+Shift+R)."

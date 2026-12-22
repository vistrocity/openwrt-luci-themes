#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-cockpitlive root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-cockpitlive/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/cockpitlive" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-cockpitlive.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/cockpitlive
# live theme: the read-only data helper (owt-live.js) and the widget that uses it
cp "$D/htdocs/luci-static/resources/cockpitlive/owt-live.js" "$D/htdocs/luci-static/resources/cockpitlive/widgets.js" /www/luci-static/resources/cockpitlive/
mkdir -p /www/luci-static/resources/view/cockpitlive
cp "$D/htdocs/luci-static/resources/view/cockpitlive/sysauth.js" /www/luci-static/resources/view/cockpitlive/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/cockpitlive" /usr/share/ucode/luci/template/themes/
uci set luci.themes.CockpitLive=/luci-static/cockpitlive
uci set luci.main.mediaurlbase=/luci-static/cockpitlive
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "CockpitLive installed. Hard-refresh the browser (Ctrl+Shift+R)."

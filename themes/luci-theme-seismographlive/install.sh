#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-seismographlive root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-seismographlive/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/seismographlive" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-seismographlive.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/seismographlive
# live theme: the read-only data helper (owt-live.js) and the widget that uses it
cp "$D/htdocs/luci-static/resources/seismographlive/owt-live.js" "$D/htdocs/luci-static/resources/seismographlive/widgets.js" /www/luci-static/resources/seismographlive/
mkdir -p /www/luci-static/resources/view/seismographlive
cp "$D/htdocs/luci-static/resources/view/seismographlive/sysauth.js" /www/luci-static/resources/view/seismographlive/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/seismographlive" /usr/share/ucode/luci/template/themes/
uci set luci.themes.SeismographLive=/luci-static/seismographlive
uci set luci.main.mediaurlbase=/luci-static/seismographlive
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "SeismographLive installed. Hard-refresh the browser (Ctrl+Shift+R)."

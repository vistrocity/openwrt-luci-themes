#!/bin/sh
# Quick install on a running OpenWrt router (no build needed).
# Usage: copy this folder to the router (scp -O -r luci-theme-neobrutalism root@192.168.1.1:/tmp/)
#        then:  sh /tmp/luci-theme-neobrutalism/install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp -r "$D/htdocs/luci-static/neobrutalism" /www/luci-static/
cp "$D/htdocs/luci-static/resources/menu-neobrutalism.js" /www/luci-static/resources/
mkdir -p /www/luci-static/resources/view/neobrutalism
cp "$D/htdocs/luci-static/resources/view/neobrutalism/sysauth.js" /www/luci-static/resources/view/neobrutalism/
mkdir -p /usr/share/ucode/luci/template/themes
cp -r "$D/ucode/template/themes/neobrutalism" /usr/share/ucode/luci/template/themes/
# renamed from "brutal": remove the old copy if present
rm -rf /www/luci-static/brutal /www/luci-static/resources/menu-brutal.js /www/luci-static/resources/view/brutal /usr/share/ucode/luci/template/themes/brutal 2>/dev/null || true
uci set luci.themes.Neobrutalism=/luci-static/neobrutalism
uci set luci.main.mediaurlbase=/luci-static/neobrutalism
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
echo "Neobrutalism installed. Hard-refresh the browser (Ctrl+Shift+R)."

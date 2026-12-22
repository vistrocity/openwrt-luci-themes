#!/bin/sh
# Install a theme from GitHub straight onto an OpenWrt router.
#
#   sh install.sh <theme> [--js]
#   themes: rack blueprint teletext aquarium obsidian glass mission terminal synthwave pixel circadian neobrutalism paper retro sumie topo handheld nixie subway chalkboard ledger bauhaus cockpit cassette radar newsprint typewriter pcb seismograph apothecary atomic observatory greenhouse terrazzo lighthouse botanical arcade letterpress tidepool brutalist origami woodshop kiln ferrous radarlive seismographlive cockpitlive nixielive
#
# Public repo:
#   wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s aquarium
# Environment (all optional):
#   REF=<branch|tag>        install from another ref (default: main), e.g. a release branch for testing
#   GITHUB_TOKEN=<token>    read-only token, needed only while the repo is private
#   OWT_TARBALL=<file>      use a local repo tarball instead of downloading (offline installs, testing)
set -e
THEMES="rack blueprint teletext aquarium obsidian glass mission terminal synthwave pixel circadian neobrutalism paper retro sumie topo handheld nixie subway chalkboard ledger bauhaus cockpit cassette radar newsprint typewriter pcb seismograph apothecary atomic observatory greenhouse terrazzo lighthouse botanical arcade letterpress tidepool brutalist origami woodshop kiln ferrous radarlive seismographlive cockpitlive nixielive"
THEME=""; ALLOW_JS="${OWT_ALLOW_JS:-}"
for a in "$@"; do
	case "$a" in
		--js) ALLOW_JS=1 ;;
		-*) echo "unknown option: $a"; exit 1 ;;
		*) THEME="$a" ;;
	esac
done
[ "$THEME" = "brutal" ] && THEME=neobrutalism  # old name
REPO="vistrocity/openwrt-luci-themes"
REF="${REF:-main}"
case " $THEMES " in
	*" $THEME "*) [ -n "$THEME" ] || { echo "usage: sh install.sh <theme>   ($THEMES)"; exit 1; } ;;
	*) echo "usage: sh install.sh <theme>   ($THEMES)"; exit 1 ;;
esac

TMP=/tmp/owt-install.$$
mkdir -p "$TMP" && cd "$TMP"
trap 'cd /; rm -rf "$TMP"' EXIT

if [ -n "$OWT_TARBALL" ]; then
	cp "$OWT_TARBALL" repo.tgz
elif [ -n "$GITHUB_TOKEN" ]; then
	wget -q --header="Authorization: Bearer $GITHUB_TOKEN" -O repo.tgz "https://api.github.com/repos/$REPO/tarball/$REF"
else
	wget -q -O repo.tgz "https://codeload.github.com/$REPO/tar.gz/refs/heads/$REF" ||
		wget -q -O repo.tgz "https://codeload.github.com/$REPO/tar.gz/refs/tags/$REF"
fi

tar -xzf repo.tgz
# JavaScript tier of this theme (none / light / live), from tools/js-tiers.txt in the download
TIERLINE="$(cat ./*/tools/js-tiers.txt 2>/dev/null | grep "^$THEME	" | head -n1)"
TIER="$(echo "$TIERLINE" | cut -f2)"; NOTE="$(echo "$TIERLINE" | cut -f3)"
case "$TIER" in
	light) echo "Note: $THEME includes a small audited script. $NOTE" ;;
	live)
		if [ -z "$ALLOW_JS" ]; then
			echo "$THEME is a JavaScript theme: it reads live router data through your logged-in LuCI session."
			echo "$NOTE"
			echo "Theme scripts run with your admin rights. Read them first (themes/luci-theme-$THEME/ in the repo)."
			echo "To install anyway:  sh install.sh $THEME --js"
			exit 1
		fi
		echo "Installing JavaScript theme $THEME (--js given). $NOTE" ;;
esac
SRC="$(ls -d */themes/luci-theme-$THEME */luci-theme-$THEME 2>/dev/null | head -n1)"
[ -n "$SRC" ] || { echo "luci-theme-$THEME not found in download"; exit 1; }
sh "$SRC/install.sh"

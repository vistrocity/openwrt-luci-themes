# Radar Live

The Radar theme with a live Wi-Fi radar on the Status overview.

**This theme reads router data** (read-only, through your logged-in LuCI session):
`system info`, `network.device status`, `luci-rpc getDHCPLeases`, `iwinfo assoclist`, `iwinfo info`.
It cannot change settings and stores nothing in your browser. Its code is in
`htdocs/luci-static/resources/radarlive/`.

Install: `sh install.sh radarlive --js`

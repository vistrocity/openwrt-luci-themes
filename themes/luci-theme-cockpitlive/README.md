# Cockpit Live

The Cockpit theme with live dials on the Status overview: download, upload, memory and load, with uptime and the Wi-Fi device count.

**This theme reads router data** (read-only, through your logged-in LuCI session):
`system info`, `network.device status`, `luci-rpc getDHCPLeases`, `iwinfo assoclist`, `iwinfo info`.
It cannot change settings and stores nothing in your browser. Its code is in
`htdocs/luci-static/resources/cockpitlive/`.

Install: `sh install.sh cockpitlive --js`

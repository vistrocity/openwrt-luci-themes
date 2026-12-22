# Nixie Live

The Nixie theme with live tube readouts on the Status overview: download, upload, memory, Wi-Fi devices and uptime.

**This theme reads router data** (read-only, through your logged-in LuCI session):
`system info`, `network.device status`, `luci-rpc getDHCPLeases`, `iwinfo assoclist`, `iwinfo info`.
It cannot change settings and stores nothing in your browser. Its code is in
`htdocs/luci-static/resources/nixielive/`.

Install: `sh install.sh nixielive --js`

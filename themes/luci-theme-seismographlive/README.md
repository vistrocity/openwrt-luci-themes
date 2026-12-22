# Seismograph Live

The Seismograph theme with a live traffic chart on the Status overview: download and upload over
the last three minutes.

**This theme reads router data** (read-only, through your logged-in LuCI session):
`system info`, `network.device status`, `luci-rpc getDHCPLeases`, `iwinfo assoclist`, `iwinfo info`.
The calls come from the helper shared by all live themes; the chart uses only the interface counters.
It cannot change settings and stores nothing in your browser. Its code is in
`htdocs/luci-static/resources/seismographlive/`.

The chart starts empty and fills from the right while the page is open. It reads the WAN interface
if there is one, so on an extender or access point it can read near zero.

Install: `sh install.sh seismographlive --js`

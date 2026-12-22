# Compatibility

The themes are made for **OpenWrt 25.12** (ucode LuCI). Older releases with Lua templates are not supported.

Only results from a real router are listed. A theme or router missing here has not been tried, which does not mean it is broken.

| Router | OpenWrt | Used as | What was tried | Result | Date |
|---|---|---|---|---|---|
| Not stated | 25.12.7 | Main router (PPPoE) | Radar Live, Seismograph Live, Cockpit Live, Nixie Live | Live readings appear. Traffic figures not compared with a speed test. | 2026-12-22 |
| Not stated | 25.12.7 | Main router (PPPoE) | Installer: check, dry run, install and uninstall (Aquarium; check on Nixie Live) | Worked | 2026-12-22 |
| Not stated | 25.12.7 | Wi-Fi extender | Radar Live | Works. No DHCP leases on an extender, so devices have no names there. | 2026-12-22 |

The `Live` themes read the `wan` port for traffic, so on an extender or access point traffic may read near zero.

## Add your router

[Send a router report](https://github.com/vistrocity/openwrt-luci-themes/issues/new?template=router-report.yml). "Works fine" reports are as useful as problems.

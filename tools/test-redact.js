// Runs the redact script on pages shaped like LuCI's, with made-up private data, and looks for leaks.
//   NODE_PATH=$(npm root -g) node tools/test-redact.js
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const SRC = fs.readFileSync(path.join(__dirname, 'redact/redact.js'), 'utf8');
const PAGE = `<title>Zebra-Router - LuCI</title><header><a class="brand" href="#">Zebra-Router</a></header>
<table class="table"><tr class="tr"><td class="td">Hostname</td><td class="td">Zebra-Router</td></tr><tr class="tr"><td class="td">Model</td><td class="td">Acme Box 9000</td></tr>
<tr class="tr"><td class="td">Local Time</td><td class="td">2026-12-22 12:34:56</td></tr><tr class="tr"><td class="td">Firmware</td><td class="td">OpenWrt 25.12.7</td></tr></table>
<div class="table"><div class="tr table-titles"><div class="th">Hostname</div><div class="th">IPv4 address</div><div class="th">MAC address</div><div class="th">DUID</div></div>
<div class="tr"><div class="td">priyas-phone</div><div class="td">192.168.7.23</div><div class="td">AA:BB:CC:11:22:33</div><div class="td">000100012ab3c4d5aabbccddeeff</div></div></div>
<div class="cbi-value"><label class="cbi-value-title">Model</label><div class="cbi-value-field">Kestrel X1</div></div><div class="cbi-value"><label class="cbi-value-title">Architecture</label><div class="cbi-value-field">Kestrel SoC</div></div>
<span><strong>SSID: </strong>HomeNest_5G</span><p>SSID: HomeNest_IoT | Mode: Master</p><select id="s"><option>Master "HomeNest_5G"</option></select>
<p title="lease of priyas-phone">IPv6 fe80::1c2d:3eff:fe4f:5a6b/64 and 2401:4900:1cb0:aa::1, WAN 100.72.14.9/32</p>
<ul><li><span class="rl-name">private address FD:12</span></li></ul><pre>ping 10.0.0.1 from HomeNest_5G</pre>
<input type="text" id="widget.cbid.system.cfg.hostname" value="Zebra-Router"><textarea>secret key line</textarea>`;
const SECRETS = ['Zebra', 'Acme Box', 'Kestrel', 'priyas', '192.168', 'AA:BB', '000100012ab3', 'HomeNest', 'fe80', '2401:', '100.72', 'FD:12', '10.0.0.1'];
let fail = 0;
const ok = (cond, what) => { console.log((cond ? '  ok   ' : '  FAIL ') + what); if (!cond) fail = 1; };
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const requests = []; p.on('request', r => requests.push(r.url()));
  await p.setContent(PAGE); await p.evaluate(SRC);
  const seen = () => p.evaluate(() => document.title + ' ' + document.body.innerText + ' ' + [...document.querySelectorAll('[title]')].map(e => e.title).join(' '));
  let text = await seen();
  SECRETS.forEach(s => ok(!text.includes(s), 'hides ' + s));
  ['12:34:56', '2026-12-22', '25.12.7', 'Mode: Master'].forEach(s => ok(text.includes(s), 'keeps ' + s));
  ok(await p.inputValue('input') === 'Zebra-Router' && await p.inputValue('textarea') === 'secret key line', 'field values unchanged');
  ok(await p.$eval('input', e => getComputedStyle(e).webkitTextFillColor) === 'rgba(0, 0, 0, 0)', 'field text painted over');
  await p.evaluate(() => { document.body.insertAdjacentHTML('beforeend', '<p id="late">priyas-phone at 192.168.7.23</p>'); });
  await p.waitForTimeout(100); text = await seen();
  ok(!text.includes('priyas') && !text.includes('192.168'), 'covers content added later');
  await p.evaluate(SRC); ok(true, 'running twice is harmless');
  ok(requests.length === 0, 'no network requests');
  // the built bookmark is the same script, and works
  await p.setContent(fs.readFileSync(path.join(__dirname, '../docs/redact/index.html'), 'utf8'));
  const href = await p.getAttribute('#bm', 'href');
  await p.setContent(PAGE); await p.evaluate(decodeURIComponent(href.slice('javascript:'.length))); text = await seen();
  ok(SECRETS.every(s => !text.includes(s)), 'bookmark from the site page works');
  console.log(fail ? 'REDACT TEST FAILED' : 'REDACT TEST OK'); await b.close(); process.exit(fail);
})();

// Fake routers for live themes (made-up data only). The previews and QA run the theme's real
// owt-live.js and widgets.js against these. Pick one with the URL hash: #busy, #nowifi, #error, #slow,
// #guest (two networks on 5 GHz, no local DHCP leases) or #triband.
const fs = require('fs'), path = require('path');

function fakeRouter(scenario) {
  const names = ['laptop', 'phone', 'smart-tv', 'tablet', 'printer', 'speaker', '', 'console', 'e-reader', 'desk-pc', 'camera', 'watch', 'phone-2', 'laptop-2'];
  const count = scenario === 'busy' ? names.length : 7;
  const mac = i => '02:00:5E:10:00:' + (16 + i * 11).toString(16).toUpperCase();
  const stations = band => names.slice(0, count).map((n, i) => ({ mac: mac(i), signal: -38 - (i * 17) % 46, rx: { rate: 60000 + (i * 97000) % 600000 }, tx: { rate: 120000 + (i * 53000) % 500000 } }))
    .filter((_, i) => (i % 3 === 0 ? 0 : 1) === band);
  let down = 0, up = 0, n = 0;
  const reply = {
    'system info': () => ({ uptime: 1054291, load: [7208, 5243, 1966], memory: { total: 507510784, free: 180000000, available: 340000000, buffered: 0 } }),
    'network.device status': () => {
      n++;
      down += 5000000 + 3000000 * Math.sin(n / 4) + 900000 * Math.sin(n * 1.7) + (n % 23 < 4 ? 6000000 : 0);
      up += 900000 + 500000 * Math.sin(n / 6 + 2) + 200000 * Math.sin(n * 2.3);
      const d = { wan: { statistics: { rx_bytes: down, tx_bytes: up } } };
      if (scenario !== 'nowifi') { d['phy0-ap0'] = { devtype: 'wlan' }; d['phy1-ap0'] = { devtype: 'wlan' }; }
      if (scenario === 'guest') d['phy1-ap1'] = { devtype: 'wlan' };
      if (scenario === 'triband') d['phy2-ap0'] = { devtype: 'wlan' };
      return d;
    },
    'luci-rpc getDHCPLeases': () => ({ dhcp_leases: names.slice(0, scenario === 'guest' ? 0 : count).map((n, i) => ({ macaddr: mac(i), hostname: n, ipaddr: '192.168.1.' + (101 + i) })) }),
    'iwinfo assoclist': dev => dev === 'phy1-ap1' || dev === 'phy2-ap0' ? [] : stations(dev === 'phy0-ap0' ? 0 : 1),
    'iwinfo info': dev => (dev === 'phy0-ap0' ? { frequency: 2437, channel: 6 } : dev === 'phy2-ap0' ? { frequency: 5955, channel: 1 } : { frequency: 5180, channel: 36 })
  };
  return { declare: d => dev => {
    if (scenario === 'error') return Promise.reject(new Error('fixture'));
    if (scenario === 'slow') return new Promise(() => {});
    return Promise.resolve(reply[d.object + ' ' + d.method](dev));
  } };
}

// The helper's own clock: its first polls run back to back, each moving the time on by one
// interval, so a preview shows a filled chart without waiting three minutes.
function fakeClock(warmup) {
  let offset = -warmup * 3000;
  return {
    Date: { now: () => window.Date.now() + offset },
    window: {
      setTimeout: (fn, ms) => {
        if (warmup > 0) { warmup--; offset += ms; return window.setTimeout(fn, 0); }
        return window.setTimeout(fn, ms);
      },
      clearTimeout: id => window.clearTimeout(id)
    }
  };
}

// A <script> that stands in for LuCI's module loader on a mock page.
function liveScript(themeDir, slug) {
  const res = path.join(themeDir, 'htdocs', 'luci-static', 'resources', slug);
  if (!fs.existsSync(path.join(res, 'owt-live.js'))) return '';
  const src = f => fs.readFileSync(path.join(res, f), 'utf8');
  return `<script>(function(){
var baseclass={extend:function(o){return o}};
var rpc=(${fakeRouter.toString()})(location.hash.slice(1));
var clock=(${fakeClock.toString()})(55);
var live=(function(baseclass,rpc,Date,window){${src('owt-live.js')}})(baseclass,rpc,clock.Date,clock.window);
var widgets=(function(baseclass,live){${src('widgets.js')}})(baseclass,live);
widgets.__init__();
})();</script>`;
}

module.exports = { liveScript };

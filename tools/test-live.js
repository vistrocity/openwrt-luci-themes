#!/usr/bin/env node
// Runs tools/lib/owt-live.js against a fake router (made-up data, fake clock). node tools/test-live.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const source = fs.readFileSync(path.join(__dirname, 'lib', 'owt-live.js'), 'utf8');
const allow = fs.readFileSync(path.join(__dirname, 'lib', 'live-allowlist.txt'), 'utf8')
  .split('\n').filter(l => l && !l.startsWith('#')).sort();

function router(o = {}) {
  let now = 1e6, timers = [], id = 0, listener = null, bytes = 0;
  const calls = [], opt = Object.assign({ wifi: true, fail: {}, hang: false, hostname: 'laptop' }, o);
  const document = { hidden: false, addEventListener: (_, f) => { listener = f; } };
  const window = {
    setTimeout: (fn, ms) => { timers.push({ id: ++id, at: now + ms, fn }); return id; },
    clearTimeout: i => { timers = timers.filter(t => t.id !== i); }
  };
  const reply = {
    'system info': () => ({ uptime: 100, load: [65536, 32768, 0], memory: { total: 1000, free: 100, available: 600, buffered: 0 } }),
    'network.device status': () => { bytes += 1000000; return Object.assign({ wan: { statistics: { rx_bytes: bytes, tx_bytes: bytes / 10 } } },
      opt.wifi ? { 'phy0-ap0': { devtype: 'wlan' }, 'phy1-ap0': { devtype: 'wlan' } } : {}); },
    'luci-rpc getDHCPLeases': () => ({ dhcp_leases: [{ macaddr: '02:00:5e:10:00:01', hostname: opt.hostname, ipaddr: '192.168.1.10' }] }),
    'iwinfo info': dev => ({ ssid: 'home', bssid: '02:00:5e:00:00:01', frequency: dev === 'phy0-ap0' ? 2437 : 5180, channel: dev === 'phy0-ap0' ? 6 : 36 }),
    'iwinfo assoclist': dev => dev === 'phy0-ap0' ? [{ mac: '02:00:5E:10:00:01', signal: -50, rx: { rate: 1000 }, tx: { rate: 2000 } }] : []
  };
  const rpc = { declare: d => (...args) => {
    const key = d.object + ' ' + d.method; calls.push(key);
    if (opt.hang) return new Promise(() => {});
    return opt.fail[key] ? Promise.reject(new Error('no')) : Promise.resolve(reply[key](...args));
  } };
  const DateFake = { now: () => now };
  const mod = new Function('baseclass', 'rpc', 'window', 'document', 'Date', 'console', source)(
    { extend: x => x }, rpc, window, document, DateFake, console);
  const flush = () => new Promise(r => setImmediate(r));
  async function advance(ms) {
    const end = now + ms;
    for (;;) {
      await flush();
      const next = timers.filter(t => t.at <= end).sort((a, b) => a.at - b.at)[0];
      if (!next) break;
      timers = timers.filter(t => t !== next); now = next.at; next.fn();
    }
    now = end; await flush();
  }
  const hide = v => { document.hidden = v; listener(); };
  return { mod, calls, opt, advance, hide };
}

const tests = {
  async 'only allowlisted calls are made'() {
    const r = router(); r.mod.subscribe(() => {}); await r.advance(10000);
    assert.deepStrictEqual([...new Set(r.calls)].sort(), allow);
  },
  async 'parses system, traffic and clients'() {
    const r = router(); let d; r.mod.subscribe(x => { d = x; }, { interval: 2000 }); await r.advance(2100);
    assert.strictEqual(d.system.memory.percent, 40); assert.strictEqual(d.system.load[0], 1);
    assert.strictEqual(d.traffic.device, 'wan'); assert.strictEqual(d.traffic.down, 4e6);
    assert.strictEqual(d.clients[0].name, 'laptop'); assert.strictEqual(d.clients[0].radio, 'phy0-ap0');
  },
  async 'bands are labelled and nothing else about the radio is kept'() {
    const r = router(); let d; r.mod.subscribe(x => { d = x; }); await r.advance(100);
    assert.deepStrictEqual(d.radios, [{ radio: 'phy0-ap0', band: '2.4', channel: 6 }, { radio: 'phy1-ap0', band: '5', channel: 36 }]);
  },
  async 'three widgets share one round'() {
    const r = router(); for (let i = 0; i < 3; i++) r.mod.subscribe(() => {}, { interval: 5000 }); await r.advance(100);
    assert.strictEqual(r.calls.filter(c => c === 'system info').length, 1);
  },
  async 'never polls faster than 2 s'() {
    const r = router(); r.mod.subscribe(() => {}, { interval: 10 }); await r.advance(10100);
    assert.strictEqual(r.calls.filter(c => c === 'system info').length, 6);
  },
  async 'no radio: clients is null, so the widget can hide'() {
    const r = router({ wifi: false }); let d; r.mod.subscribe(x => { d = x; }); await r.advance(100);
    assert.strictEqual(d.clients, null); assert.ok(!r.calls.includes('iwinfo assoclist'));
  },
  async 'a refused call only removes its own part'() {
    const r = router({ fail: { 'iwinfo assoclist': true } }); let d; r.mod.subscribe(x => { d = x; }); await r.advance(100);
    assert.strictEqual(d.clients, null); assert.ok(d.system && d.traffic);
  },
  async 'failures keep the last data and mark it stale'() {
    const r = router(); let d, s; r.mod.subscribe((x, y) => { d = x; s = y; }, { interval: 2000 }); await r.advance(100);
    r.opt.fail = { 'system info': true, 'network.device status': true }; await r.advance(4000);
    assert.strictEqual(s, 'stale'); assert.ok(d.system);
  },
  async 'a hung router is not piled up on'() {
    const r = router({ hang: true }); r.mod.subscribe(() => {}, { interval: 2000 }); await r.advance(60000);
    assert.strictEqual(r.calls.length, 3);
  },
  async 'hidden tab pauses, visible resumes'() {
    const r = router(); let s; r.mod.subscribe((_, y) => { s = y; }, { interval: 2000 }); await r.advance(100);
    r.hide(true); const n = r.calls.length; await r.advance(30000);
    assert.strictEqual(r.calls.length, n); assert.strictEqual(s, 'paused');
    r.hide(false); await r.advance(100); assert.ok(r.calls.length > n); assert.strictEqual(s, 'live');
  },
  async 'hostile hostname loses its markup'() {
    const r = router({ hostname: '<img src=x onerror=alert(1)>' }); let d; r.mod.subscribe(x => { d = x; }); await r.advance(100);
    assert.ok(!/[<>"'&]/.test(d.clients[0].name), d.clients[0].name);
  },
  async 'stops polling when nobody listens'() {
    const r = router(); const stop = r.mod.subscribe(() => {}); await r.advance(100); stop();
    const n = r.calls.length; await r.advance(30000); assert.strictEqual(r.calls.length, n);
  }
};

(async () => {
  let failed = 0;
  for (const [name, fn] of Object.entries(tests)) {
    try { await fn(); console.log('  ok   ' + name); }
    catch (e) { failed++; console.log('  FAIL ' + name + ': ' + e.message); }
  }
  console.log(failed ? 'LIVE HELPER TEST FAILED' : 'LIVE HELPER TEST OK (' + Object.keys(tests).length + ' cases)');
  process.exit(failed ? 1 : 0);
})();

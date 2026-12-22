'use strict';
'require baseclass';
'require rpc';

/*
 * owt-live: the one place a live theme gets router data from. Read-only.
 *
 * Canonical copy: tools/lib/owt-live.js. A live theme ships a byte-identical copy as
 * htdocs/luci-static/resources/<slug>/owt-live.js (tools/audit-theme.sh enforces this).
 *
 *   'require <slug>.owt-live as live';
 *   var stop = live.subscribe(function(data, state) { ... }, { interval: 3000 });
 *
 * state: 'loading' | 'live' | 'stale' (showing the last good data) | 'paused' (tab hidden)
 * data:  { system, traffic, radios, clients, at } - a part is null when the router cannot supply it,
 *        so hide that widget.
 *
 * Text from the network (hostnames) is untrusted. Put it on the page with textContent or an
 * SVG text node only. Never innerHTML, and never E(tag, attrs, string): LuCI treats that
 * string as HTML.
 *
 * Nothing is stored in the browser; the cache lives as long as the page does.
 */

var MIN_INTERVAL = 2000, STALE_AFTER = 3, HISTORY = 60;

var callSystemInfo = rpc.declare({ object: 'system', method: 'info', reject: true });
var callDevices = rpc.declare({ object: 'network.device', method: 'status', reject: true });
var callLeases = rpc.declare({ object: 'luci-rpc', method: 'getDHCPLeases', reject: true });
var callAssoc = rpc.declare({ object: 'iwinfo', method: 'assoclist', params: [ 'device' ], expect: { results: [] }, reject: true });

var callRadio = rpc.declare({ object: 'iwinfo', method: 'info', params: [ 'device' ], reject: true });

var subscribers = [], data = null, lastGood = 0, timer = null, busy = false, listening = false;
var previous = {}, history = [];

/* Defence in depth; consumers must still use textContent. */
function clean(value) {
	return String(value == null ? '' : value).replace(/[\x00-\x1f\x7f<>&"'`]/g, '').slice(0, 64);
}

function settle(promise) {
	return promise.then(function(v) { return { ok: true, value: v }; }, function() { return { ok: false }; });
}

function wirelessNames(devices) {
	return Object.keys(devices).filter(function(name) {
		var d = devices[name] || {};
		return d.devtype === 'wlan' || /^(wlan\d|phy\d+-ap\d)/.test(name);
	}).sort();
}

function parseSystem(info) {
	if (!info || !info.memory) return null;
	var m = info.memory, free = (m.available != null) ? m.available : m.free + (m.buffered || 0);
	return {
		uptime: info.uptime,
		load: (info.load || []).map(function(v) { return v / 65536; }),
		memory: { total: m.total, used: m.total - free, percent: m.total ? Math.round(100 * (m.total - free) / m.total) : 0 }
	};
}

/* The WAN port if there is one by name; otherwise the LAN bridge seen from the other side. */
function parseTraffic(devices, now) {
	var name = [ 'pppoe-wan', 'wan', 'br-lan' ].filter(function(n) {
		return devices[n] && devices[n].statistics;
	})[0];
	if (!name) return null;
	var s = devices[name].statistics, inverted = (name === 'br-lan');
	var rx = inverted ? s.tx_bytes : s.rx_bytes, tx = inverted ? s.rx_bytes : s.tx_bytes;
	var last = previous[name], seconds = last ? (now - last.at) / 1000 : 0;
	previous[name] = { rx: rx, tx: tx, at: now };
	/* no rate on the first sample, or when a counter has reset or wrapped */
	if (!(seconds > 0) || rx < last.rx || tx < last.tx) return { device: name, down: null, up: null, history: history.slice() };
	var down = (rx - last.rx) * 8 / seconds, up = (tx - last.tx) * 8 / seconds;
	history.push({ at: now, down: down, up: up });
	if (history.length > HISTORY) history.shift();
	return { device: name, down: down, up: up, history: history.slice() };
}

/* Only channel and band are kept; SSID, BSSID and the rest of the reply are dropped. */
function parseRadio(name, reply) {
	var info = (reply.ok && reply.value) || {}, mhz = Number(info.frequency) || 0;
	var band = mhz >= 5925 ? '6' : mhz >= 4900 ? '5' : mhz >= 2400 ? '2.4' : null;
	return { radio: clean(name), band: band, channel: Number(info.channel) || null };
}

function parseClients(radios, lists, leases) {
	var byMac = {};
	((leases && leases.dhcp_leases) || []).forEach(function(l) {
		if (l.macaddr) byMac[l.macaddr.toUpperCase()] = l;
	});
	var out = [];
	radios.forEach(function(radio, i) {
		if (!lists[i].ok) return;
		(lists[i].value || []).forEach(function(sta) {
			var mac = String(sta.mac || '').toUpperCase(), lease = byMac[mac] || {};
			out.push({
				radio: clean(radio),
				mac: clean(mac),
				name: clean(lease.hostname),
				ip: clean(lease.ipaddr),
				signal: Number(sta.signal) || 0,
				rxRate: Number(sta.rx && sta.rx.rate) || 0,
				txRate: Number(sta.tx && sta.tx.rate) || 0
			});
		});
	});
	return out;
}

/* One round of requests, however many widgets are listening. */
function collect() {
	return Promise.all([ settle(callSystemInfo()), settle(callDevices()), settle(callLeases()) ]).then(function(res) {
		var system = res[0], devices = res[1], leases = res[2];
		if (!system.ok && !devices.ok) throw new Error('router did not answer');
		var devs = devices.ok ? (devices.value || {}) : {};
		var radios = wirelessNames(devs);
		var assoc = Promise.all(radios.map(function(r) { return settle(callAssoc(r)); }));
		var infos = Promise.all(radios.map(function(r) { return settle(callRadio(r)); }));
		return Promise.all([ assoc, infos ]).then(function(both) {
			var lists = both[0];
			var now = Date.now();
			var wifi = radios.length && lists.some(function(l) { return l.ok; });
			return {
				system: system.ok ? parseSystem(system.value) : null,
				traffic: devices.ok ? parseTraffic(devs, now) : null,
				radios: radios.map(function(r, i) { return parseRadio(r, both[1][i]); }),
				clients: wifi ? parseClients(radios, lists, leases.ok ? leases.value : null) : null,
				at: now
			};
		});
	});
}

function interval() {
	var wanted = subscribers.map(function(s) { return s.interval; });
	return Math.max(MIN_INTERVAL, Math.min.apply(Math, wanted));
}

function state() {
	if (document.hidden) return 'paused';
	if (!data) return 'loading';
	return (Date.now() - lastGood > STALE_AFTER * interval()) ? 'stale' : 'live';
}

function notify(override) {
	var s = override || state();
	subscribers.slice().forEach(function(sub) {
		try { sub.fn(data, s); }
		catch (e) { console.error('owt-live subscriber', e); }
	});
}

function schedule(delay) {
	window.clearTimeout(timer);
	timer = null;
	if (subscribers.length && !document.hidden) timer = window.setTimeout(tick, delay);
}

/* The next request is only scheduled once this one has finished, so a slow router is never piled up on. */
function tick() {
	if (busy || document.hidden || !subscribers.length) return;
	busy = true;
	collect().then(function(fresh) {
		data = fresh;
		lastGood = fresh.at;
		notify('live');
	}, function() {
		notify(data ? 'stale' : 'loading');
	}).then(function() {
		busy = false;
		schedule(interval());
	});
}

function onVisibility() {
	if (document.hidden) {
		window.clearTimeout(timer);
		timer = null;
		previous = {}; /* a rate across the gap would be an average, not "now" */
		notify('paused');
	}
	else {
		tick();
	}
}

return baseclass.extend({
	subscribe: function(fn, options) {
		var sub = { fn: fn, interval: (options && options.interval) || 3000 };
		subscribers.push(sub);
		if (!listening) {
			document.addEventListener('visibilitychange', onVisibility);
			listening = true;
		}
		if (data) fn(data, state());
		if (!timer) tick();
		return function() {
			subscribers = subscribers.filter(function(s) { return s !== sub; });
			if (!subscribers.length) schedule(0);
		};
	}
});

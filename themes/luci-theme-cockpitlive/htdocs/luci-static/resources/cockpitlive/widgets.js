'use strict';
'require baseclass';
'require cockpitlive.owt-live as live';

/*
 * Live flight instruments for the Status overview: download, upload, memory and load dials.
 * Everything on the page is set with textContent or DOM attributes.
 */

var NS = 'http://www.w3.org/2000/svg';
var STATE = { loading: 'Waiting for the router', live: 'Live', stale: 'Stale: showing the last reading', paused: 'Paused' };

function make(tag, cls, text) {
	var el = document.createElement(tag);
	if (cls) el.className = cls;
	if (text != null) el.textContent = text;
	return el;
}

/* Value and unit apart, to three figures. */
function rate(bits) {
	var units = [ 'bit/s', 'kbit/s', 'Mbit/s', 'Gbit/s' ], i = 0;
	while (bits >= 999.5 && i < 3) { bits /= 1000; i++; }
	return { value: String(i && bits < 9.95 ? bits.toFixed(1) : Math.round(bits)), unit: units[i] };
}

/* One sample can have no rate (tab just shown again, counter reset): use the last recent one. */
function current(data, key) {
	var t = data.traffic, newest = t.history[t.history.length - 1];
	if (t[key] != null) return t[key];
	return newest && data.at - newest.at <= 10000 ? newest[key] : null;
}

function svg(parent, tag, attrs, text) {
	var el = document.createElementNS(NS, tag);
	Object.keys(attrs).forEach(function(k) { el.setAttribute(k, attrs[k]); });
	if (text != null) el.textContent = text;
	parent.appendChild(el);
	return el;
}

/* -135 degrees is zero, +135 is full scale. */
function point(deg, r) {
	var a = (deg - 90) * Math.PI / 180;
	return [ (60 + r * Math.cos(a)).toFixed(1), (58 + r * Math.sin(a)).toFixed(1) ];
}

/* The top of a traffic dial is a round 1, 2 or 5 step, so it does not twitch with every reading. */
function ceiling(peak) {
	var base = Math.pow(10, Math.floor(Math.log(Math.max(peak, 1000000)) / Math.LN10));
	return [ 1, 2, 5, 10 ].map(function(m) { return m * base; }).filter(function(v) { return v >= peak && v >= 1000000; })[0];
}

function dial(parent, name) {
	var box = make('div', 'cl-gauge');
	var face = document.createElementNS(NS, 'svg');
	face.setAttribute('viewBox', '0 0 120 104');
	face.setAttribute('aria-hidden', 'true');
	svg(face, 'path', { d: 'M ' + point(-135, 46) + ' A 46 46 0 1 1 ' + point(135, 46), 'class': 'cl-arc' });
	for (var i = 0; i <= 10; i++) {
		var deg = -135 + i * 27, a = point(deg, 46), b = point(deg, i % 5 ? 41 : 37);
		svg(face, 'line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'class': i > 8 ? 'cl-tick cl-high' : 'cl-tick' });
	}
	var full = svg(face, 'text', { x: 60, y: 100, 'class': 'cl-full' }, '');
	var needle = svg(face, 'line', { x1: 60, y1: 58, x2: 60, y2: 20, 'class': 'cl-needle' });
	svg(face, 'circle', { cx: 60, cy: 58, r: 5, 'class': 'cl-hub' });
	var value = make('strong', null, '--'), unit = make('span', 'cl-unit');
	var read = make('div', 'cl-read');
	read.appendChild(value);
	read.appendChild(unit);
	box.appendChild(make('span', 'cl-name', name));
	box.appendChild(face);
	box.appendChild(read);
	parent.appendChild(box);
	return {
		box: box,
		set: function(fraction, text, units, scale) {
			needle.style.transform = 'rotate(' + (-135 + 270 * Math.min(1, Math.max(0, fraction))).toFixed(1) + 'deg)';
			value.textContent = text;
			unit.textContent = units;
			full.textContent = scale;
		}
	};
}

function uptime(seconds) {
	var d = Math.floor(seconds / 86400), h = Math.floor(seconds % 86400 / 3600), m = Math.floor(seconds % 3600 / 60);
	return d ? d + 'd ' + h + 'h' : h + 'h ' + m + 'm';
}

function mount(host) {
	var box = make('div', 'cbi-section cl-box');
	var head = make('h3', null, 'Flight instruments');
	var status = make('span', 'cl-state', STATE.loading);
	var panel = make('div', 'cl-panel');
	var down = dial(panel, 'Download'), up = dial(panel, 'Upload'), mem = dial(panel, 'Memory'), load = dial(panel, 'Load');
	var strip = make('div', 'cl-strip');
	var wifi = make('span'), time = make('span'), port = make('span', 'cl-port');
	strip.appendChild(wifi);
	strip.appendChild(time);
	strip.appendChild(port);
	head.appendChild(status);
	box.appendChild(head);
	box.appendChild(panel);
	box.appendChild(strip);
	host.insertBefore(box, host.firstChild);

	live.subscribe(function(data, state) {
		status.textContent = STATE[state];
		box.setAttribute('data-state', state);
		if (!data) return;
		var t = data.traffic, s = data.system;
		down.box.hidden = up.box.hidden = !t;
		mem.box.hidden = load.box.hidden = !s;
		if (t) {
			var peak = 0;
			t.history.forEach(function(p) { peak = Math.max(peak, p.down, p.up); });
			var top = ceiling(peak), scale = rate(top);
			[ [ down, 'down' ], [ up, 'up' ] ].forEach(function(g) {
				var bits = current(data, g[1]), r = bits == null ? { value: '--', unit: 'measuring' } : rate(bits);
				g[0].set((bits || 0) / top, r.value, r.unit, 'full ' + Math.round(parseFloat(scale.value)) + ' ' + scale.unit);
			});
			port.textContent = 'Traffic from ' + t.device;
		}
		if (s) {
			mem.set(s.memory.percent / 100, String(s.memory.percent), '% used', 'full 100 %');
			var one = s.load[0] || 0, max = Math.max(4, Math.ceil(one));
			load.set(one / max, one.toFixed(2), '1 min', 'full ' + max);
			time.textContent = 'Up ' + uptime(s.uptime);
		}
		wifi.textContent = data.clients ? 'Wi-Fi devices ' + data.clients.length : '';
		wifi.hidden = !data.clients;
	}, { interval: 3000 });
}

return baseclass.extend({
	__init__: function() {
		var host = document.getElementById('maincontent');
		if (host && document.body.getAttribute('data-page') === 'admin-status-overview') mount(host);
	}
});

'use strict';
'require baseclass';
'require radarlive.owt-live as live';

/*
 * Live Wi-Fi radar for the Status overview. Text that comes from the network is only ever set
 * with textContent; nothing here builds HTML from a string.
 */

var NS = 'http://www.w3.org/2000/svg';
var STATE = { loading: 'Waiting for the router', live: 'Live', stale: 'Stale: showing the last reading', paused: 'Paused' };

function make(tag, cls, text) {
	var el = document.createElement(tag);
	if (cls) el.className = cls;
	if (text != null) el.textContent = text;
	return el;
}

function svg(parent, tag, attrs, text) {
	var el = document.createElementNS(NS, tag);
	Object.keys(attrs).forEach(function(k) { el.setAttribute(k, attrs[k]); });
	if (text != null) el.textContent = text;
	parent.appendChild(el);
	return el;
}

/* A stable 0..1 position per device, so a blip does not jump between readings. */
function spread(mac) {
	var h = 2166136261;
	for (var i = 0; i < mac.length; i++) h = Math.imul(h ^ mac.charCodeAt(i), 16777619);
	return (Math.imul(h ^ (h >>> 15), 2246822519) >>> 0) / 4294967296;
}

/* A locally administered address is one the device made up (the privacy setting on phones). */
function fallbackName(mac) {
	return ('26AE'.indexOf(mac.charAt(1)) >= 0 && mac.length > 1 ? 'private address ' : 'unnamed ') + mac.slice(-5);
}

/* Strong signal sits near the centre. */
function distance(signal) {
	var weak = Math.min(1, Math.max(0, (-signal - 35) / 50));
	return 18 + weak * 74;
}

function point(angle, r) {
	var rad = (angle - 90) * Math.PI / 180;
	return [ (r * Math.cos(rad)).toFixed(1), (r * Math.sin(rad)).toFixed(1) ];
}

function radioLabel(radio) {
	return (radio.band ? radio.band + ' GHz' : radio.radio) + (radio.channel ? ' · ch ' + radio.channel : '');
}

/* One sector per band and channel: several networks (main, guest, mesh) can share a radio. */
function sectorsOf(radios) {
	var sectors = [], byKey = {}, ofRadio = {};
	radios.forEach(function(radio) {
		var key = radio.band ? radio.band + '/' + radio.channel : radio.radio;
		if (byKey[key] == null) {
			byKey[key] = sectors.length;
			sectors.push(radio);
		}
		ofRadio[radio.radio] = byKey[key];
	});
	return { list: sectors, ofRadio: ofRadio };
}

function draw(plot, list, data) {
	var sectors = sectorsOf(data.radios), count = sectors.list.length || 1, width = 360 / count;
	plot.textContent = '';
	/* labels sit above and below with one or two sectors; only three or more need room at the sides */
	plot.setAttribute('viewBox', count > 2 ? '-185 -115 370 230' : '-118 -115 236 230');
	list.textContent = '';
	[ 32, 62, 92 ].forEach(function(r) { svg(plot, 'circle', { cx: 0, cy: 0, r: r, 'class': 'rl-ring' }); });
	sectors.list.forEach(function(radio, i) {
		var edge = point(i * width - 90, 92), mid = point(i * width - 90 + width / 2, 104), x = Number(mid[0]);
		if (count > 1) svg(plot, 'line', { x1: 0, y1: 0, x2: edge[0], y2: edge[1], 'class': 'rl-ring' });
		/* side labels grow outwards, so they never run back over the scope */
		svg(plot, 'text', { x: mid[0], y: Number(mid[1]) + 3, 'class': 'rl-band', 'text-anchor': x > 30 ? 'start' : x < -30 ? 'end' : 'middle' }, radioLabel(radio));
	});
	svg(plot, 'circle', { cx: 0, cy: 0, r: 4.5, 'class': 'rl-hub' });

	data.clients.slice().sort(function(a, b) { return b.signal - a.signal; }).forEach(function(c) {
		var i = sectors.ofRadio[c.radio] || 0;
		var name = c.name || fallbackName(c.mac);
		var p = point(i * width - 90 + width * (0.12 + 0.76 * spread(c.mac)), distance(c.signal));
		var mbit = Math.max(c.rxRate, c.txRate) / 1000;
		var dot = svg(plot, 'circle', { cx: p[0], cy: p[1], r: (3.8 + Math.min(1, mbit / 600) * 3.2).toFixed(1), 'class': 'rl-blip rl-r' + (i % 3) });
		svg(dot, 'title', {}, name + ', ' + c.signal + ' dBm');

		var row = make('li');
		row.appendChild(make('span', 'rl-dot rl-r' + (i % 3)));
		row.appendChild(make('span', 'rl-name', name));
		row.appendChild(make('span', 'rl-ip', c.ip));
		row.appendChild(make('span', 'rl-sig', c.signal + ' dBm'));
		list.appendChild(row);
	});
	if (!data.clients.length) list.appendChild(make('li', 'rl-none', 'No Wi-Fi devices connected.'));
}

function mount(host) {
	var box = make('div', 'cbi-section rl-box');
	var head = make('h3', null, 'Live radar');
	var status = make('span', 'rl-state', STATE.loading);
	var body = make('div', 'rl-body');
	var plot = document.createElementNS(NS, 'svg');
	var list = make('ul', 'rl-list');
	plot.setAttribute('viewBox', '-118 -115 236 230');
	plot.setAttribute('class', 'rl-plot');
	plot.setAttribute('role', 'img');
	plot.setAttribute('aria-label', 'Radar of connected Wi-Fi devices; the same devices are listed beside it');
	head.appendChild(status);
	body.appendChild(plot);
	body.appendChild(list);
	box.appendChild(head);
	box.appendChild(body);
	box.appendChild(make('p', 'rl-key', 'Nearer the centre is a stronger signal. A bigger blip is a faster link.'));
	host.insertBefore(box, host.firstChild);

	live.subscribe(function(data, state) {
		status.textContent = STATE[state];
		box.setAttribute('data-state', state);
		if (!data) return;
		/* no radio, or this login may not read it: show nothing rather than an empty scope */
		box.hidden = !data.clients;
		if (data.clients) draw(plot, list, data);
	}, { interval: 3000 });
}

return baseclass.extend({
	__init__: function() {
		var host = document.getElementById('maincontent');
		if (host && document.body.getAttribute('data-page') === 'admin-status-overview') mount(host);
	}
});

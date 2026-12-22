'use strict';
'require baseclass';
'require seismographlive.owt-live as live';

/*
 * Live traffic chart for the Status overview: a paper recorder with a fixed time axis that
 * fills from the right. Everything on the page is set with textContent or DOM attributes.
 */

var NS = 'http://www.w3.org/2000/svg';
var STATE = { loading: 'Waiting for the router', live: 'Live', stale: 'Stale: showing the last reading', paused: 'Paused' };
var SPAN = 180000, GAP = 10000, W = 600, H = 180;

function make(tag, cls, text) {
	var el = document.createElement(tag);
	if (cls) el.className = cls;
	if (text != null) el.textContent = text;
	return el;
}

function svg(parent, tag, attrs) {
	var el = document.createElementNS(NS, tag);
	Object.keys(attrs).forEach(function(k) { el.setAttribute(k, attrs[k]); });
	parent.appendChild(el);
	return el;
}

function rate(bits) {
	if (bits == null) return 'measuring';
	var units = [ 'bit/s', 'kbit/s', 'Mbit/s', 'Gbit/s' ], i = 0;
	while (bits >= 999.5 && i < 3) { bits /= 1000; i++; }
	return (i && bits < 9.95 ? bits.toFixed(1) : Math.round(bits)) + ' ' + units[i];
}

/* The top of the chart is a round 1, 2 or 5 step, so it does not twitch with every reading. */
function ceiling(peak) {
	var base = Math.pow(10, Math.floor(Math.log(Math.max(peak, 100000)) / Math.LN10));
	return [ 1, 2, 5, 10 ].map(function(m) { return m * base; }).filter(function(v) { return v >= peak && v >= 100000; })[0];
}

/* A break in the readings (hidden tab, router busy) lifts the pen instead of drawing across it. */
function trace(points, key, now, top) {
	var d = '', last = 0;
	points.forEach(function(p) {
		var x = (W - (now - p.at) / SPAN * W).toFixed(1), y = (H - 4 - p[key] / top * (H - 14)).toFixed(1);
		d += (last && p.at - last <= GAP ? ' L' : ' M') + x + ' ' + y;
		last = p.at;
	});
	return d.trim();
}

function mount(host) {
	var box = make('div', 'cbi-section sl-box');
	var head = make('h3', null, 'Live traffic');
	var status = make('span', 'sl-state', STATE.loading);
	var readings = make('div', 'sl-readings');
	var values = {}, peaks = {}, lines = {}, pens = {};
	var chart = make('div', 'sl-chart');
	var plot = document.createElementNS(NS, 'svg');
	var scale = make('span', 'sl-scale'), half = make('span', 'sl-half');
	var axis = make('div', 'sl-axis');
	var key = make('p', 'sl-key');

	[ [ 'down', 'Download' ], [ 'up', 'Upload' ] ].forEach(function(k) {
		var cell = make('div', 'sl-reading sl-' + k[0]);
		cell.appendChild(make('span', 'sl-label', k[1]));
		cell.appendChild(values[k[0]] = make('strong', null, 'measuring'));
		cell.appendChild(peaks[k[0]] = make('span', 'sl-peak'));
		readings.appendChild(cell);
	});

	plot.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
	plot.setAttribute('preserveAspectRatio', 'none');
	plot.setAttribute('class', 'sl-plot');
	plot.setAttribute('role', 'img');
	plot.setAttribute('aria-label', 'Download and upload over the last three minutes; current figures are written above');
	for (var i = 0; i <= 18; i++)
		svg(plot, 'line', { x1: i * W / 18, x2: i * W / 18, y1: 0, y2: H, 'class': i % 6 ? 'sl-rule' : 'sl-minute' });
	[ 10, (H + 6) / 2, H - 4 ].forEach(function(y) { svg(plot, 'line', { x1: 0, x2: W, y1: y, y2: y, 'class': 'sl-minute' }); });
	[ 'up', 'down' ].forEach(function(k) {
		lines[k] = svg(plot, 'path', { d: '', 'class': 'sl-trace sl-t-' + k });
		pens[k] = svg(plot, 'path', { d: '', 'class': 'sl-pen sl-t-' + k });
	});

	[ '3 min ago', '2 min', '1 min', 'now' ].forEach(function(t) { axis.appendChild(make('span', null, t)); });

	head.appendChild(status);
	chart.appendChild(plot);
	chart.appendChild(scale);
	chart.appendChild(half);
	box.appendChild(head);
	box.appendChild(readings);
	box.appendChild(chart);
	box.appendChild(axis);
	box.appendChild(key);
	host.insertBefore(box, host.firstChild);

	live.subscribe(function(data, state) {
		status.textContent = STATE[state];
		box.setAttribute('data-state', state);
		if (!data) return;
		var t = data.traffic;
		box.hidden = !t;
		if (!t) return;

		var points = t.history.filter(function(p) { return data.at - p.at <= SPAN; });
		var high = { down: 0, up: 0 };
		points.forEach(function(p) {
			high.down = Math.max(high.down, p.down);
			high.up = Math.max(high.up, p.up);
		});
		var top = ceiling(Math.max(high.down, high.up));
		scale.textContent = rate(top);
		half.textContent = rate(top / 2);
		[ 'down', 'up' ].forEach(function(k) {
			/* one sample can have no rate (tab just shown again, counter reset): keep the last recent one */
			var newest = points[points.length - 1];
			values[k].textContent = rate(t[k] == null && newest && data.at - newest.at <= GAP ? newest[k] : t[k]);
			peaks[k].textContent = points.length ? 'peak ' + rate(high[k]) : '';
			lines[k].setAttribute('d', trace(points, k, data.at, top));
			/* the pen rests on the newest reading; a zero-length stroke with round caps stays round */
			pens[k].setAttribute('d', points.length ? trace(points.slice(-1), k, data.at, top) + ' h0' : '');
		});
		key.textContent = 'Read from the ' + t.device + ' interface. On an extender or access point this can read near zero.';
	}, { interval: 3000 });
}

return baseclass.extend({
	__init__: function() {
		var host = document.getElementById('maincontent');
		if (host && document.body.getAttribute('data-page') === 'admin-status-overview') mount(host);
	}
});

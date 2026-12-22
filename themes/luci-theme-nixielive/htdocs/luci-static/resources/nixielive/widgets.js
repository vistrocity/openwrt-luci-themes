'use strict';
'require baseclass';
'require nixielive.owt-live as live';

/*
 * Live tube readouts for the Status overview. Everything on the page is set with textContent
 * or DOM attributes.
 */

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

function group(parent, name) {
	var box = make('div', 'nl-group');
	var row = make('div', 'nl-row');
	var unit = make('span', 'nl-unit');
	var shown = null;
	row.setAttribute('aria-hidden', 'true');
	var spoken = make('span', 'nl-spoken');
	box.appendChild(make('span', 'nl-name', name));
	box.appendChild(row);
	box.appendChild(unit);
	box.appendChild(spoken);
	parent.appendChild(box);
	return {
		box: box,
		/* one tube per character; only tubes whose digit changed flicker */
		set: function(text, units) {
			while (row.children.length > text.length) row.removeChild(row.lastChild);
			while (row.children.length < text.length) row.appendChild(make('span', 'nl-tube'));
			for (var i = 0; i < text.length; i++) {
				var tube = row.children[i], c = text.charAt(i);
				if (tube.textContent === c) continue;
				tube.textContent = c;
				tube.className = 'nl-tube' + (c === '.' ? ' nl-dot' : '') + (shown !== null ? ' nl-new' : '');
			}
			shown = text;
			unit.textContent = units;
			spoken.textContent = text.trim() + ' ' + units;
		}
	};
}

function pad(value, width, fill) {
	var s = String(value);
	while (s.length < width) s = (fill || ' ') + s;
	return s;
}

function mount(host) {
	var box = make('div', 'cbi-section nl-box');
	var head = make('h3', null, 'Tube readouts');
	var status = make('span', 'nl-state', STATE.loading);
	var bank = make('div', 'nl-bank');
	var down = group(bank, 'Download'), up = group(bank, 'Upload'), mem = group(bank, 'Memory'),
	    wifi = group(bank, 'Wi-Fi devices'), time = group(bank, 'Uptime');
	var port = make('p', 'nl-key');
	head.appendChild(status);
	box.appendChild(head);
	box.appendChild(bank);
	box.appendChild(port);
	host.insertBefore(box, host.firstChild);

	live.subscribe(function(data, state) {
		status.textContent = STATE[state];
		box.setAttribute('data-state', state);
		if (!data) return;
		var t = data.traffic, s = data.system;
		down.box.hidden = up.box.hidden = !t;
		mem.box.hidden = time.box.hidden = !s;
		wifi.box.hidden = !data.clients;
		if (t) {
			[ [ down, 'down' ], [ up, 'up' ] ].forEach(function(g) {
				var bits = current(data, g[1]), r = bits == null ? { value: '', unit: 'measuring' } : rate(bits);
				g[0].set(pad(r.value, 3), r.unit);
			});
			port.textContent = 'Traffic is read from the ' + t.device + ' interface.';
		}
		if (s) {
			mem.set(pad(s.memory.percent, 3), '% used');
			var d = Math.floor(s.uptime / 86400), h = Math.floor(s.uptime % 86400 / 3600), m = Math.floor(s.uptime % 3600 / 60);
			time.set(d ? pad(d, 2) + ' ' + pad(h, 2, '0') : pad(h, 2) + ' ' + pad(m, 2, '0'), d ? 'days, hours' : 'hours, minutes');
		}
		if (data.clients) wifi.set(pad(data.clients.length, 2), 'connected');
	}, { interval: 3000 });
}

return baseclass.extend({
	__init__: function() {
		var host = document.getElementById('maincontent');
		if (host && document.body.getAttribute('data-page') === 'admin-status-overview') mount(host);
	}
});

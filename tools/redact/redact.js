/* Redact a LuCI page before taking a screenshot. Run from a bookmark (see docs/redact/).
 * It only changes what this browser tab shows: no network calls, nothing stored, nothing sent to
 * the router, form values untouched. Reload the page to undo. */
(function () {
	'use strict';
	if (window.__owtRedact) { window.__owtRedact(); return; }
	var MASK = '•••••';
	var LABEL = /^\s*(host ?name|model|architecture|target platform|ssid|bssid|user ?name|device name)\s*:?\s*$/i;
	var COLUMN = /^\s*(host|host ?name|client|ssid|network|duid|iaid|public key)/i;
	var IPV4 = /\b(?:\d{1,3}\.){3}\d{1,3}(?:\/\d{1,2})?\b/g;
	var MAC = /\b[0-9a-f]{2}(?:[:-][0-9a-f]{2}){5}\b/gi;
	var IPV6 = /[0-9a-f]{0,4}(?::[0-9a-f]{0,4}){2,7}(?:\/\d{1,3})?/gi;
	var names = [];

	function learn(s) {
		s = (s || '').trim();
		if (s.length > 2 && s.length < 64 && s.indexOf('•') < 0 && !/^(unknown|none|n\/a|-|\?)$/i.test(s) && names.indexOf(s) < 0) names.push(s);
	}
	function scrub(s) {
		var out = s.replace(MAC, '••:••:••:••:••:••').replace(IPV4, '•••.•••.•••.•••')
			.replace(IPV6, function (m) {
				/* leave clock times such as 12:34:56 alone */
				return (m.indexOf('::') >= 0 && m.length > 3) || m.split(':').length > 5 || (/[a-f]/i.test(m) && m.split(':').length > 3) ? '••••:••••' : m;
			})
			.replace(/(private address )[0-9a-f:]+/gi, '$1••:••')
			.replace(/((?:SSID|BSSID):\s*)([^|\n•]+)/g, function (m, a, v) { learn(v); return a + MASK; })
			.replace(/((?:Master|Client|Mesh Point|Mesh)\s+["“])([^"”•]+)(["”])/g, function (m, a, v, z) { learn(v); return a + MASK + z; });
		names.forEach(function (n) { out = out.split(n).join(MASK); });
		return out;
	}
	function setText(node, value) { if (node.nodeValue !== value) node.nodeValue = value; }
	function hide(el) {
		if (!el || el.querySelector('input,select,textarea,button')) return;  /* fields are covered by CSS */
		var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
		while ((n = w.nextNode())) if (n.nodeValue.trim() && n.nodeValue.indexOf('•') < 0) { learn(n.nodeValue); setText(n, MASK); }
	}
	/* first find the names, by where LuCI puts them */
	function collect() {
		document.querySelectorAll('tr, .tr').forEach(function (row) {
			var c = row.children;
			if (c.length === 2 && LABEL.test(c[0].textContent)) hide(c[1]);
		});
		document.querySelectorAll('table, .table').forEach(function (table) {
			var head = table.querySelector('tr, .tr'), cols = [];
			if (head) Array.prototype.forEach.call(head.children, function (th, i) { if (COLUMN.test(th.textContent)) cols.push(i); });
			Array.prototype.forEach.call(table.querySelectorAll('tr, .tr'), function (row) {
				if (row === head) return;
				Array.prototype.forEach.call(row.children, function (cell, i) {
					if (cols.indexOf(i) >= 0 || COLUMN.test(cell.getAttribute('data-title') || '')) hide(cell);
				});
			});
		});
		document.querySelectorAll('strong, b, .cbi-value-title').forEach(function (label) {
			var v = label.nextSibling;
			if (!v || !LABEL.test(label.textContent)) return;
			if (v.nodeType === 1) hide(v);
			else if (v.nodeType === 3 && v.nodeValue.trim()) { learn(v.nodeValue); setText(v, ' ' + MASK); }
		});
		document.querySelectorAll('header .brand, .rl-name, .cl-name, .nl-name').forEach(hide);
		document.querySelectorAll('input[type=text], input:not([type])').forEach(function (i) {
			if (/hostname|ssid|username/i.test((i.name || '') + ' ' + (i.id || ''))) learn(i.value);
		});
	}
	function run() {
		collect();
		var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
		while ((n = w.nextNode())) {
			var p = n.parentNode.nodeName;
			if (p !== 'SCRIPT' && p !== 'STYLE' && p !== 'TEXTAREA') setText(n, scrub(n.nodeValue));
		}
		document.querySelectorAll('[title], [data-tooltip], [placeholder]').forEach(function (el) {
			['title', 'data-tooltip', 'placeholder'].forEach(function (a) {
				var v = el.getAttribute(a), s = v && scrub(v);
				if (v && s !== v) el.setAttribute(a, s);
			});
		});
		var t = scrub(document.title); if (t !== document.title) document.title = t;
	}
	/* fields keep their values (so nothing wrong can be saved) and are painted over instead */
	var css = document.createElement('style');
	css.textContent = 'input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=reset]),textarea,select,.cbi-dynlist .item,.cbi-dropdown>ul>li[display]' +
		'{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important;' +
		'background-image:repeating-linear-gradient(90deg,rgba(128,128,128,.55) 0 7px,transparent 7px 9px)!important;background-size:70% 40%!important;background-position:8px center!important;background-repeat:no-repeat!important}';
	document.head.appendChild(css);
	var queued = false, watch = new MutationObserver(function () {
		if (queued) return;
		queued = true;
		Promise.resolve().then(function () { queued = false; run(); });
	});
	window.__owtRedact = run;
	run();
	watch.observe(document.body, { childList: true, subtree: true, characterData: true });
	var note = document.createElement('div');
	note.textContent = 'Redacted. Check the picture before sharing. Reload to undo.';
	note.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:99999;background:#111;color:#fff;border:1px solid #888;border-radius:8px;padding:8px 14px;font:14px system-ui,sans-serif';
	document.body.appendChild(note);
	setTimeout(function () { note.remove(); }, 3500);
})();

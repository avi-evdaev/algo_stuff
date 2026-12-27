/* Algo Stuff: shared behavior for every page.
   1. Injects the top navigation bar.
   2. On document pages (<body class="doc-page">): numbers sections / theorem-like blocks / figures,
      builds the table of contents with links, resolves cross references, renders math.

   Page contract (see css/site.css for the look):
     <body data-root="../" data-page="background" class="doc-page">     data-root = path back to the site root
     <article class="doc"> ... </article>
       h2 / h3 / h4            numbered 1, 1.1, 1.1.1 ; give each an id="..." to be linkable
       <div class="env thm|lem|def|claim|rule|ex|rem" id="x" data-title="Chernoff bound"> ... </div>
                               numbered "Theorem 1.3 (Chernoff bound)." ; counter restarts in every h2 section
       <div class="proof"> ... </div>    gets "Proof." and an end-of-proof mark
       <figure class="fig" id="f"><img ...><figcaption>text</figcaption></figure>   numbered "Figure 1:"
       <a class="ref" href="#x"></a>     text is filled in: "Theorem 1.3", "Section 2.1", "Figure 2"
     <nav class="toc" id="toc"></nav>    filled with links to every h2/h3
     <div class="split"> A B </div>      A and B side by side on wide screens (an .env directly followed by its
                                         .proof is wrapped automatically)
*/
(function () {
  'use strict';

  var body = document.body;
  var root = body.getAttribute('data-root') || '';

  // ---------- 1. navigation ----------
  // `short` is shown instead of `label` on a phone.
  var ITEMS = [
    { id: 'home',       label: 'Home',                    short: 'Home',       href: 'index.html' },
    { id: 'tables',     label: 'Algorithm Tables',        short: 'Tables',     href: 'tables.html' },
    { id: 'background', label: 'Algorithms & Background', short: 'Background', href: 'background.html' }
  ];
  var current = body.getAttribute('data-page');
  var nav = document.createElement('nav');
  nav.className = 'site-nav';
  nav.setAttribute('aria-label', 'Site');
  function navLink(className, href) {
    var a = document.createElement('a');
    a.className = className;
    a.href = root + href;
    nav.appendChild(a);
    return a;
  }
  navLink('brand', 'index.html').textContent = 'Algo Stuff';
  ITEMS.forEach(function (it) {
    var a = navLink(it.id + '-item' + (it.id === current ? ' current' : ''), it.href);
    ['full', 'short'].forEach(function (size) {
      var span = document.createElement('span');
      span.className = size;
      span.textContent = size === 'full' ? it.label : it.short;
      a.appendChild(span);
    });
  });
  body.insertBefore(nav, body.firstChild);

  // ---------- 2. document features ----------
  if (!body.classList.contains('doc-page')) return;

  var KIND = { thm: 'Theorem', lem: 'Lemma', def: 'Definition', claim: 'Claim', rule: 'Rule', ex: 'Example', rem: 'Remark' };
  var doc = document.querySelector('article.doc');
  if (!doc) return;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }

  var labels = {};   // id -> "Theorem 1.3" / "Section 2.1" / "Figure 2"
  var tocItems = []; // { level, num, text, id }
  var c = [0, 0, 0]; // h2, h3, h4 counters
  var envCount = 0;  // restarts at every h2
  var figCount = 0;

  Array.prototype.forEach.call(doc.querySelectorAll('h2, h3, h4, .env, figure.fig, .proof'), function (n) {
    var tag = n.tagName;
    if (tag === 'H2' || tag === 'H3' || tag === 'H4') {
      var lvl = tag === 'H2' ? 0 : tag === 'H3' ? 1 : 2;
      c[lvl]++;
      for (var i = lvl + 1; i < 3; i++) c[i] = 0;
      if (lvl === 0) envCount = 0;
      var num = c.slice(0, lvl + 1).join('.');
      var text = n.textContent;
      n.insertBefore(el('span', 'secnum', num), n.firstChild);
      if (n.id) labels[n.id] = 'Section ' + num;
      if (lvl < 2) tocItems.push({ level: lvl, num: num, text: text, id: n.id });
    } else if (n.classList.contains('env')) {
      var kind = Object.keys(KIND).filter(function (k) { return n.classList.contains(k); })[0];
      if (!kind) return;
      envCount++;
      var label = KIND[kind] + ' ' + (c[0] || 0) + '.' + envCount;
      var title = n.getAttribute('data-title');
      n.insertBefore(el('div', 'env-head', label + (title ? ' <span class="env-title">(' + title + ')</span>' : '') + '.'), n.firstChild);
      if (n.id) labels[n.id] = label;
    } else if (n.classList.contains('proof')) {
      if (!n.querySelector('.proof-head')) n.insertBefore(el('div', 'proof-head', 'Proof' + (n.getAttribute('data-of') ? ' of ' + n.getAttribute('data-of') : '') + '.'), n.firstChild);
    } else if (tag === 'FIGURE') {
      figCount++;
      var cap = n.querySelector('figcaption');
      if (cap) cap.insertBefore(el('span', 'fignum', 'Figure ' + figCount + ': '), cap.firstChild);
      if (n.id) labels[n.id] = 'Figure ' + figCount;
    }
  });

  // cross references: <a class="ref" href="#id"></a>
  Array.prototype.forEach.call(doc.querySelectorAll('a.ref'), function (a) {
    var id = (a.getAttribute('href') || '').replace('#', '');
    if (labels[id]) { if (!a.textContent.trim()) a.textContent = labels[id]; }
    else { a.textContent = a.textContent || '??'; console.warn('Unresolved reference: ' + id); }
  });

  // table of contents with links
  var toc = document.getElementById('toc');
  if (toc) {
    toc.className = 'toc';
    var details = el('details');
    // Collapsed on a phone, where the contents would otherwise fill the first screens.
    details.open = window.innerWidth > 1000;
    details.appendChild(el('summary', null, 'Contents'));
    var top = el('ol');
    var lastTop = null, sub = null;
    tocItems.forEach(function (it) {
      var li = el('li');
      var a = el('a', null, '<span class="num">' + it.num + '</span>');
      a.appendChild(document.createTextNode(it.text));
      a.href = '#' + it.id;
      li.appendChild(a);
      if (it.level === 0) { top.appendChild(li); lastTop = li; sub = null; }
      else if (lastTop) {
        if (!sub) { sub = el('ol'); lastTop.appendChild(sub); }
        sub.appendChild(li);
      }
    });
    details.appendChild(top);
    toc.appendChild(details);

    // highlight the section being read
    var links = Array.prototype.slice.call(toc.querySelectorAll('a'));
    var heads = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var activeIdx = null;
    var onScroll = function () {
      var idx = -1;
      heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < 120) idx = i; });
      if (idx === activeIdx) return;
      activeIdx = idx;
      links.forEach(function (a, i) { a.classList.toggle('active', i === idx); });
      // Keep the active link visible when the contents are longer than the window.
      var a = links[idx];
      if (!a || toc.scrollHeight <= toc.clientHeight) return;
      var offset = a.getBoundingClientRect().top - toc.getBoundingClientRect().top;
      if (offset < 40 || offset > toc.clientHeight - 40) toc.scrollTop += offset - toc.clientHeight / 2;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // a statement and its proof go side by side on wide screens (see .split in css/site.css)
  Array.prototype.forEach.call(doc.querySelectorAll('.env + .proof'), function (proof) {
    var env = proof.previousElementSibling;
    var pair = el('div', 'split wide-right');
    env.parentNode.insertBefore(pair, env);
    env.classList.add('pin');
    pair.appendChild(env);
    pair.appendChild(proof);
  });

  // a wide table scrolls inside its own box instead of widening the page
  Array.prototype.forEach.call(doc.querySelectorAll('table.data'), function (t) {
    var box = el('div', 'table-scroll');
    t.parentNode.insertBefore(box, t);
    box.appendChild(t);
  });

  // math
  function renderMath() {
    if (!window.renderMathInElement) return;
    window.renderMathInElement(document.body, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '\\[', right: '\\]', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\(', right: '\\)', display: false }
      ],
      fleqn: true, // displayed formulas start at the left, under their text
      throwOnError: false
    });
  }
  if (window.renderMathInElement) renderMath();
  else window.addEventListener('load', renderMath);
})();

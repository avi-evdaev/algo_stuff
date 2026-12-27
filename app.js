(function () {
  'use strict';
  var C = window.CATALOG;
  var errors = [];

  // Places a problem can have in the diagram (its `complexityClass`). Their position is in style.css.
  var ZONES = ['P', 'NP-intermediate', 'NP-complete', 'NP-hard'];

  // Tabs. Items without a `view` belong to the first tab ('classic').
  var DEFAULT_VIEW = 'classic';
  var activeViewId = DEFAULT_VIEW;
  var openItemId = null;   // id of the problem / algorithm / model / class shown in the detail panel
  var opener = null;       // element that opened the panel; it gets the keyboard focus back on close

  function viewOf(item) { return item.view || DEFAULT_VIEW; }
  function inView(list, viewId) { return list.filter(function (x) { return viewOf(x) === viewId; }); }
  function byId(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function currentView() { return byId(C.views, activeViewId); }

  function validate() {
    var rowIds = {}, problemIds = {}, algoIds = {};
    var viewIds = {};
    C.views.forEach(function (v) { viewIds[v.id] = true; });
    C.rows.forEach(function (r) {
      if (rowIds[r.id]) errors.push('Duplicate row id: ' + r.id);
      if (!viewIds[viewOf(r)]) errors.push('Row "' + r.id + '": unknown view "' + r.view + '"');
      rowIds[r.id] = r;
    });
    C.problems.forEach(function (p) {
      if (problemIds[p.id]) errors.push('Duplicate problem id: ' + p.id);
      if (!viewIds[viewOf(p)]) errors.push('Problem "' + p.id + '": unknown view "' + p.view + '"');
      problemIds[p.id] = p;
      // Not fatal: the column still renders, it just is not drawn in the diagram.
      // Only the classic tab has the diagram. A problem of another tab is drawn in it if it has a complexityClass.
      // complexityClass 'none' = deliberately not drawn (e.g. a randomized problem not known to be in P or NP).
      if ((viewOf(p) === 'classic' || p.complexityClass) && p.complexityClass !== 'none' && ZONES.indexOf(p.complexityClass) < 0) {
        errors.push('Problem "' + p.id + '": complexityClass must be one of ' + ZONES.join(', ') +
                    ' (got "' + p.complexityClass + '"); it is missing from the diagram');
      }
    });
    // Invalid algorithms are dropped so one typo does not hide the whole table.
    C.algorithms = C.algorithms.filter(function (a) {
      var ok = true;
      if (algoIds[a.id]) { errors.push('Duplicate algorithm id: ' + a.id); ok = false; }
      algoIds[a.id] = true;
      if (!problemIds[a.problem]) { errors.push('Algorithm "' + a.id + '": unknown problem "' + a.problem + '"'); ok = false; }
      if (!rowIds[a.row]) { errors.push('Algorithm "' + a.id + '": unknown row "' + a.row + '"'); ok = false; }
      if (a.course && !C.courses.some(function (c) { return c.id === a.course; })) {
        errors.push('Algorithm "' + a.id + '": unknown course "' + a.course + '"');
        ok = false;
      }
      if (a.source && !byId(C.sources, a.source)) {
        errors.push('Algorithm "' + a.id + '": unknown source "' + a.source + '"');
        ok = false;
      }
      // A cell exists only inside one tab: problem, row and algorithm must agree on it.
      if (ok && (viewOf(problemIds[a.problem]) !== viewOf(rowIds[a.row]) || viewOf(a) !== viewOf(rowIds[a.row]))) {
        errors.push('Algorithm "' + a.id + '": its view, its problem\'s view and its row\'s view must be the same');
        ok = false;
      }
      return ok;
    });
  }

  function showErrors() {
    var box = document.getElementById('errors');
    box.innerHTML = '';
    errors.forEach(function (msg) {
      var d = document.createElement('div');
      d.textContent = msg;
      box.appendChild(d);
    });
    box.hidden = errors.length === 0;
  }

  function renderMath(el) {
    if (!window.renderMathInElement) return;
    window.renderMathInElement(el, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false }
      ],
      fleqn: true,        // displayed formulas start at the left, as on the topic pages
      throwOnError: false // a bad formula shows in red instead of breaking the page
    });
  }

  function el(tag, className, text) {
    var e = document.createElement(tag);
    if (className) e.className = className;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  // The shown algorithms of one cell (models layout).
  function algosIn(problemId, rowId) {
    return C.algorithms.filter(function (a) { return a.problem === problemId && a.row === rowId && isShown(a); });
  }

  // Splits a pseudocode line before its "\triangleright" comment, so that a comment which does not fit
  // can move to the next line. Each part must be valid TeX alone: no split inside braces.
  function codeAndComment(text) {
    var at = text.indexOf('\\triangleright');
    var code = text.slice(0, at).replace(/(\\quad|\\ |\s)+$/, '');
    var balanced = code.split('{').length === code.split('}').length;
    return at > 0 && code && balanced ? [code, text.slice(at)] : [text];
  }

  // KaTeX never breaks a line inside \text{...}. Cutting it into one \text per word, with \allowbreak
  // between them, lets a long line wrap like normal text.
  function breakable(tex) {
    return tex.replace(/\\text\{([^{}$]*)\}/g, function (whole, words) {
      return words.replace(/\S*\s+|\S+/g, function (word) { return '\\text{' + word + '}\\allowbreak '; });
    });
  }

  // Each pseudocode line is a TeX math-mode string typeset by KaTeX on its own.
  // Indentation = leading spaces in the data file (4 spaces per level); an empty string is a blank line.
  // Separate lines (not one big formula) so the algorithm keeps its line structure; a line that is too long wraps with an extra indent.
  var SPACES_PER_LEVEL = 4;
  function renderPseudocode(lines) {
    var box = el('div', 'pseudocode');
    lines.forEach(function (raw) {
      var text = raw.trim();
      var row = el('div', text ? 'pline' : 'pline blank');
      if (text) {
        var level = Math.floor((raw.length - raw.replace(/^ +/, '').length) / SPACES_PER_LEVEL);
        row.style.paddingLeft = (level * 1.6) + 'em';
        if (window.katex) {
          try {
            codeAndComment(text).forEach(function (tex) {
              var part = el('span', 'ppart');
              window.katex.render(breakable(tex), part, { displayMode: false, throwOnError: true });
              row.appendChild(part);
            });
          } catch (err) {
            // Show the broken line as plain text and report it, instead of hiding the algorithm.
            row.textContent = text;
            row.classList.add('perror');
            errors.push('Pseudocode TeX error: ' + err.message);
            showErrors();
          }
        } else {
          row.textContent = text;
        }
      }
      box.appendChild(row);
    });
    return box;
  }

  // Shrinks each pseudocode box's font until its widest line fits the panel width.
  // Long lines wrap (see breakable), so this is only needed for a formula that cannot be broken.
  var MIN_PSEUDOCODE_SCALE = 0.75; // below this the text is hard to read; the box scrolls sideways instead
  function fitPseudocode(root) {
    root.querySelectorAll('.pseudocode').forEach(function (box) {
      var scale = 1;
      box.style.fontSize = '';
      // Two passes: padding does not scale with the font, so one pass slightly overshoots.
      for (var pass = 0; pass < 2; pass++) {
        if (box.scrollWidth <= box.clientWidth) break;
        scale = Math.max(MIN_PSEUDOCODE_SCALE, scale * (box.clientWidth / box.scrollWidth) * 0.98);
        box.style.fontSize = scale + 'em';
      }
    });
  }

  window.addEventListener('resize', function () { fitPseudocode(document.getElementById('detail')); });
  // KaTeX web fonts load late and change text widths, so measure again once they are ready.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { fitPseudocode(document.getElementById('detail')); });
  }

  function button(className, text, onClick) {
    var b = el('button', className, text);
    b.type = 'button';
    b.addEventListener('click', function () { onClick(b); });
    return b;
  }

  // A button that opens a problem / model / class in the detail panel.
  function openButton(className, item, text) {
    return button(className, text || item.name, function (b) { toggleItem(item.id, b); });
  }

  // ---------- what to show (the "Choose what to show" panel) ----------

  // Hidden ids are stored, not shown ones, so an algorithm added later appears without touching the settings.
  var STORAGE_KEY = 'algo-tables-display';
  var display = { hidden: [], diagram: true, conditions: true };

  function loadDisplay() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
      if (Array.isArray(saved.hidden)) display.hidden = saved.hidden;
      if (saved.diagram === false) display.diagram = false;
      if (saved.conditions === false) display.conditions = false;
    } catch (err) { /* storage blocked or damaged: start with everything shown */ }
  }
  function saveDisplay() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(display)); } catch (err) { /* lasts until reload */ }
  }

  function isShown(a) { return display.hidden.indexOf(a.id) < 0; }
  function setShown(algos, shown) {
    var ids = algos.map(function (a) { return a.id; });
    display.hidden = display.hidden.filter(function (id) { return ids.indexOf(id) < 0; });
    if (!shown) display.hidden = display.hidden.concat(ids);
  }

  // A labeled checkbox. `sync` lists functions that set every checkbox from `display`.
  function checkbox(className, text, sync, read, write) {
    var label = el('label', className);
    var input = el('input');
    input.type = 'checkbox';
    input.addEventListener('change', function () { write(input.checked); applyDisplay(sync); });
    sync.push(function () { read(input); });
    label.appendChild(input);
    label.appendChild(el('span', null, text));
    return label;
  }

  function applyDisplay(sync) {
    saveDisplay();
    sync.forEach(function (f) { f(); });
    renderCurrentView();
  }

  function openChooser() {
    closeDetail();
    var view = currentView();
    var sync = [];
    var all = inView(C.algorithms, view.id);
    var panel = document.getElementById('chooser');
    panel.innerHTML = '';

    var head = el('div', 'detail-head');
    head.appendChild(el('h2', null, 'Choose what to show'));
    head.appendChild(button('detail-close', 'Close', closeChooser));
    panel.appendChild(head);

    var body = el('div', 'detail-body');
    if (view.showDiagram) {
      body.appendChild(checkbox('choice', 'Complexity classes diagram', sync,
        function (input) { input.checked = display.diagram; },
        function (on) { display.diagram = on; }));
    }
    body.appendChild(checkbox('choice', 'Conditions under each algorithm', sync,
      function (input) { input.checked = display.conditions; },
      function (on) { display.conditions = on; }));

    var actions = el('div', 'choice-actions');
    actions.appendChild(button('detail-close', 'Select all', function () { setShown(all, true); applyDisplay(sync); }));
    actions.appendChild(button('detail-close', 'Clear all', function () { setShown(all, false); applyDisplay(sync); }));
    body.appendChild(actions);

    inView(C.problems, view.id).forEach(function (p) {
      var algos = sortedAlgos(p.id);
      if (!algos.length) return;
      var group = el('div', 'choice-group');
      group.appendChild(checkbox('choice choice-problem', p.name, sync,
        function (input) {
          var shown = algos.filter(isShown).length;
          input.checked = shown === algos.length;
          input.indeterminate = shown > 0 && shown < algos.length;
        },
        function (on) { setShown(algos, on); }));
      algos.forEach(function (a) {
        group.appendChild(checkbox('choice', a.name, sync,
          function (input) { input.checked = isShown(a); },
          function (on) { setShown([a], on); }));
      });
      body.appendChild(group);
    });
    panel.appendChild(body);
    sync.forEach(function (f) { f(); });
    panel.hidden = false;
    document.body.classList.add('choosing'); // the page makes room, so the table stays visible while choosing
    fitColumns();
    panel.focus({ preventScroll: true });
  }

  function closeChooser() {
    var panel = document.getElementById('chooser');
    if (panel.hidden) return;
    panel.hidden = true;
    document.body.classList.remove('choosing');
    fitColumns();
    var source = document.getElementById('choose');
    if (source) source.focus({ preventScroll: true });
  }

  // ---------- detail panel ----------

  // The data files write several titled remarks as one long string: "<b>Time.</b> ... <b>Probability.</b> ...".
  // Each titled remark becomes its own paragraph. Only bold text that ends with a period is a title.
  function appendRemarks(parent, html) {
    html.split(/(?=<b>[^<]*\.<\/b>)/).forEach(function (part) {
      if (!part.trim()) return;
      var p = el('p');
      p.innerHTML = part; // author-controlled content
      parent.appendChild(p);
    });
  }

  function isLowerBound(constraint) { return constraint.indexOf('lower bound') === 0; }

  function conditionsLine(a) {
    var line = el('span', 'conditions');
    (a.constraints || []).forEach(function (c, i) {
      if (i) line.appendChild(document.createTextNode('\u00a0\u00b7 '));
      line.appendChild(el('span', isLowerBound(c) ? 'lb' : null, c));
    });
    return line;
  }

  function courseOf(a) { return byId(C.courses, a.course || 1); } // no `course` field: course 1
  // What the colored dot of an algorithm stands for: its course, or where it was taught. Undefined = no dot.
  function tagOf(a) { return byId(C.views, viewOf(a)).showCourse ? courseOf(a) : byId(C.sources, a.source); }
  function courseDot(course) {
    var dot = el('span', 'course-dot');
    dot.style.background = course.color;
    dot.title = course.name;
    return dot;
  }

  function algorithmBody(a) {
    var body = el('div');
    var facts = el('dl', 'facts');
    function fact(name, node) {
      facts.appendChild(el('dt', null, name));
      var dd = el('dd');
      dd.appendChild(node);
      facts.appendChild(dd);
    }
    var complexity = el('span');
    complexity.innerHTML = a.complexity;
    fact('Complexity', complexity);
    fact('Problem', openButton('linkbtn', byId(C.problems, a.problem)));
    var row = byId(C.rows, a.row);
    if (row.definition) fact('Model', openButton('linkbtn', row, row.label));
    if (a.constraints && a.constraints.length) fact('Conditions', el('span', null, a.constraints.join(' \u00b7 ')));
    var tag = tagOf(a);
    if (tag) fact(a.source ? 'Source' : 'Course', legendItem(tag));
    body.appendChild(facts);

    if (a.summary) appendRemarks(body, a.summary);
    if (a.pseudocode && a.pseudocode.length) {
      body.appendChild(el('h3', null, 'Pseudocode'));
      // Usually one list of lines. An algorithm that calls other algorithms has several titled parts.
      if (typeof a.pseudocode[0] === 'string') body.appendChild(renderPseudocode(a.pseudocode));
      else a.pseudocode.forEach(function (part) {
        body.appendChild(el('h4', null, part.title)); // the TeX in title and about is typeset by openItem
        body.appendChild(el('p', 'pseudocode-about', part.about));
        body.appendChild(renderPseudocode(part.lines));
      });
    }
    if (a.notes) {
      body.appendChild(el('h3', 'notes', 'Notes'));
      appendRemarks(body, a.notes);
    }
    return body;
  }

  // A problem, a model or a complexity class: its definition, and for a problem also its algorithms.
  function definitionBody(item) {
    var body = el('div');
    body.innerHTML = item.definition; // author-controlled content
    // The data files write the label as bold text; notes are red everywhere on the site.
    body.querySelectorAll('b').forEach(function (b) { if (/^Notes?\.$/.test(b.textContent)) b.className = 'notes'; });
    var algos = sortedAlgos(item.id);
    if (algos.length) {
      body.appendChild(el('h3', null, 'Algorithms'));
      var list = el('div', 'algo-list');
      algos.forEach(function (a) { list.appendChild(buildChip(a)); });
      body.appendChild(list);
    }
    return body;
  }

  function findItem(id) {
    return byId(C.algorithms, id) || byId(C.problems, id) ||
           byId(C.rows.filter(function (r) { return r.definition; }), id) || byId(C.classes, id);
  }

  // Remember the tab and the open item in the URL, so a reload or a link opens the same thing.
  // Some browsers refuse history changes on file:// pages; then it just is not remembered.
  function rememberInUrl() {
    var hash = '#' + activeViewId + (openItemId ? '/' + openItemId : '');
    try { history.replaceState(null, '', hash); } catch (err) { /* not remembered, harmless */ }
  }

  function markSelected() {
    document.querySelectorAll('[data-item]').forEach(function (n) {
      n.classList.toggle('selected', n.getAttribute('data-item') === openItemId);
    });
  }

  // Opening or closing the panel changes the page width, so the table rearranges. This keeps `element`
  // (the thing the user clicked) at the same height on the screen, so they do not lose their place.
  function keepInPlace(element, change) {
    if (!element) { change(); return; }
    var before = element.getBoundingClientRect().top;
    change();
    window.scrollBy({ top: element.getBoundingClientRect().top - before, behavior: 'instant' });
    element.scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'nearest' });
  }

  function openItem(id) {
    var item = findItem(id);
    if (!item) return;
    closeChooser();
    openItemId = id;
    var panel = document.getElementById('detail');
    panel.innerHTML = '';
    var head = el('div', 'detail-head');
    head.appendChild(el('h2', null, item.name));
    head.appendChild(button('detail-close', 'Close', function () { keepInPlace(opener, closeDetail); }));
    panel.appendChild(head);
    var body = byId(C.algorithms, id) ? algorithmBody(item) : definitionBody(item);
    body.className = 'detail-body';
    panel.appendChild(body);
    panel.hidden = false;
    document.body.classList.add('detail-open'); // the page makes room beside the panel
    fitColumns();
    panel.scrollTop = 0;
    renderMath(body);
    fitPseudocode(body); // after renderMath, and while visible: it measures the final text
    markSelected();
    rememberInUrl();
    panel.focus({ preventScroll: true });
  }

  function closeDetail() {
    if (!openItemId) return;
    openItemId = null;
    document.getElementById('detail').hidden = true;
    document.body.classList.remove('detail-open');
    fitColumns();
    markSelected();
    rememberInUrl();
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
    opener = null;
  }

  // Clicking the item that is already open closes it.
  function toggleItem(id, source) {
    if (openItemId === id) { keepInPlace(source, closeDetail); return; }
    // A link inside the panel disappears with the panel's content, so it cannot get the focus back.
    if (!document.getElementById('detail').contains(source)) opener = source;
    keepInPlace(opener, function () { openItem(id); });
  }

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { keepInPlace(opener, closeDetail); closeChooser(); } });

  // ---------- diagram ----------
  function renderDiagram() {
    var box = document.getElementById('diagram');
    box.innerHTML = '';
    function problemsOf(classId) { return C.problems.filter(function (p) { return p.complexityClass === classId; }); }

    function label(classId, className) {
      var cls = byId(C.classes, classId);
      if (cls) return openButton('zone-label ' + className, cls);
      return el('span', 'zone-label ' + className, classId); // no definition in data/classes.js: plain text
    }
    function fill(zone, classId, className) {
      zone.appendChild(label(classId, className));
      var list = el('div', 'zone-problems');
      problemsOf(classId).forEach(function (p) { list.appendChild(openButton('dprob', p)); });
      zone.appendChild(list);
      box.appendChild(zone);
    }

    // The two outlines first, so that everything else is drawn on top of them.
    box.appendChild(el('div', 'zone zone-np'));
    box.appendChild(el('div', 'zone zone-nph'));
    var np = el('div', 'zone-text at-np');
    np.appendChild(label('NP', 'label-np'));
    box.appendChild(np);
    fill(el('div', 'zone zone-p'), 'P', 'label-p');
    var hasIntermediate = problemsOf('NP-intermediate').length > 0;
    box.classList.toggle('has-intermediate', hasIntermediate);
    if (hasIntermediate) fill(el('div', 'zone-text at-npi'), 'NP-intermediate', '');
    fill(el('div', 'zone-text at-npc'), 'NP-complete', 'label-npc');
    fill(el('div', 'zone-text at-nph'), 'NP-hard', 'label-nph');

    // Problems that are deliberately not drawn are named under the diagram, so they do not seem forgotten.
    var note = document.getElementById('diagram-note');
    problemsOf('none').forEach(function (p) {
      note.appendChild(document.createTextNode(' Not placed: '));
      note.appendChild(openButton('dprob', p));
      note.appendChild(document.createTextNode('.'));
    });
  }

  // ---------- table ----------

  // The algorithms of a problem, best complexity first. The order is the order of the rows in the data
  // (data/rows.js), one hand-chosen order for all complexities (bounds in n and m are not always comparable);
  // equal rows keep the data-file order.
  function sortedAlgos(problemId) {
    var rank = {};
    C.rows.forEach(function (r, i) { rank[r.id] = i; });
    return C.algorithms
      .filter(function (a) { return a.problem === problemId; })
      .map(function (a, position) { return { a: a, position: position }; })
      .sort(function (x, y) { return (rank[x.a.row] - rank[y.a.row]) || (x.position - y.position); })
      .map(function (item) { return item.a; });
  }

  // One clickable block for one algorithm.
  function buildChip(a) {
    var view = byId(C.views, viewOf(a));
    var chip = button('chip', undefined, function (b) { toggleItem(a.id, b); });
    chip.setAttribute('data-item', a.id);
    if (tagOf(a)) chip.appendChild(courseDot(tagOf(a)));
    var cx = el('span', 'cx');
    // Columns layout: the short row label. Models layout: the row is a model, so the algorithm's own bound.
    cx.innerHTML = view.layout === 'columns' ? byId(C.rows, a.row).label : a.complexity;
    chip.appendChild(cx);
    chip.appendChild(el('span', 'name', a.name));
    chip.appendChild(conditionsLine(a));
    return chip;
  }

  // Number of columns for the boxes: as many rows as needed, then filled evenly (11 boxes with room for 8
  // become 6 + 5, not 8 + 3).
  var MIN_COLUMN_REM = 14, COLUMN_GAP_REM = 1.25; // the gap is also in style.css
  function fitColumns() {
    var box = document.getElementById('columns');
    var count = box.children.length;
    if (box.hidden || !count) return;
    var rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    var room = Math.floor((box.clientWidth / rem + COLUMN_GAP_REM) / (MIN_COLUMN_REM + COLUMN_GAP_REM));
    var rows = Math.ceil(count / Math.max(1, room));
    box.style.setProperty('--cols', Math.ceil(count / rows));
  }
  window.addEventListener('resize', fitColumns);

  // "columns" layout: every problem is its own box with its own number of cells (no shared rows, no empty cells).
  function renderColumns(view) {
    var box = document.getElementById('columns');
    box.innerHTML = '';
    inView(C.problems, view.id).forEach(function (p) {
      var algos = sortedAlgos(p.id).filter(isShown);
      if (!algos.length) return; // everything in it was hidden by the user
      var col = el('section', 'column');
      var head = el('div', 'column-head');
      head.setAttribute('data-item', p.id);
      head.appendChild(openButton(null, p));
      col.appendChild(head);
      algos.forEach(function (a) { col.appendChild(buildChip(a)); });
      box.appendChild(col);
    });
    fitColumns();
    renderMath(box);
  }

  // True if the model that this one includes has an algorithm for the problem.
  // A lower bound does not count: it holds only in the weaker model.
  function includedHas(problem, row) {
    return !!row.includes && algosIn(problem.id, row.includes).some(function (a) {
      return !(a.constraints || []).some(isLowerBound);
    });
  }

  // True if, in addition, this model has no algorithm of its own for the problem.
  function comesFromIncluded(problem, row) {
    var hasOwn = C.algorithms.some(function (a) { return a.problem === problem.id && a.row === row.id; });
    return !hasOwn && includedHas(problem, row);
  }

  function renderTable() {
    var view = currentView();
    var isColumns = view.layout === 'columns';
    var all = inView(C.algorithms, view.id);
    var shown = all.filter(isShown);
    document.getElementById('table').hidden = isColumns || !shown.length;
    document.getElementById('columns').hidden = !isColumns || !shown.length;
    var nothing = document.getElementById('nothing');
    nothing.hidden = shown.length > 0;
    nothing.textContent = all.length ? 'No algorithms are selected. Use \u201cChoose what to show\u201d above the table.' : 'Nothing here yet.';
    document.getElementById('table-wrap').classList.toggle('no-conditions', !display.conditions);
    if (isColumns) { renderColumns(view); return; }

    var problems = inView(C.problems, view.id).filter(function (p) { return sortedAlgos(p.id).some(isShown); });
    var table = document.getElementById('table');
    table.innerHTML = '';
    table.style.setProperty('--problems', problems.length); // the stylesheet derives the minimum width from it

    var head = el('tr');
    head.appendChild(el('th', 'corner', view.rowsTitle));
    problems.forEach(function (p) {
      var th = el('th', 'problem');
      th.scope = 'col';
      th.setAttribute('data-item', p.id);
      th.appendChild(openButton(null, p));
      head.appendChild(th);
    });
    var thead = el('thead');
    thead.appendChild(head);
    table.appendChild(thead);

    var tbody = el('tbody');
    inView(C.rows, view.id).forEach(function (row) {
      var hasAny = problems.some(function (p) { return algosIn(p.id, row.id).length > 0; });
      // alwaysShow keeps a model without entries, but not while the user is choosing what to see.
      if (!hasAny && (!row.alwaysShow || shown.length < all.length)) return;

      var tr = el('tr');
      var rh = el('th');
      rh.scope = 'row';
      if (row.definition) { // e.g. a distributed model: clicking its name shows its definition
        rh.setAttribute('data-item', row.id);
        rh.appendChild(openButton(null, row, row.label));
      } else {
        rh.innerHTML = row.label;
      }
      tr.appendChild(rh);

      problems.forEach(function (p) {
        var algos = algosIn(p.id, row.id);
        var td = el('td', algos.length ? 'filled' : 'empty');
        algos.forEach(function (a) { td.appendChild(buildChip(a)); });
        if (comesFromIncluded(p, row)) {
          td.className = 'filled same-as';
          td.textContent = 'same as ' + byId(C.rows, row.includes).label;
        } else if (p.alsoIncluded && includedHas(p, row)) {
          td.className = 'filled';
          td.appendChild(el('div', 'also-included', 'and everything in ' + byId(C.rows, row.includes).label));
        }
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    renderMath(table);
  }

  // The line above the table: how to read this tab, and what the course dots mean, and the chooser button.
  function renderLegend(view) {
    var legend = document.getElementById('legend');
    legend.innerHTML = '';
    var all = inView(C.algorithms, view.id);
    if (!all.length) return; // an empty tab: nothing to explain or to choose
    legend.appendChild(el('span', null, view.hint));
    var side = el('span', 'legend-side');
    legend.appendChild(side);
    // Only the sources that are used in this tab: a dot that appears nowhere needs no explanation.
    var tags = view.showCourse ? C.courses : C.sources.filter(function (s) {
      return all.some(function (a) { return a.source === s.id; });
    });
    if (tags.length) side.appendChild(dotLegend(tags));
    var choose = button('detail-close', 'Choose what to show (' + all.filter(isShown).length + ' of ' + all.length + ')', openChooser);
    choose.id = 'choose';
    side.appendChild(choose);
  }

  function legendItem(tag) {
    var item = el('span', 'legend-item');
    item.appendChild(courseDot(tag));
    item.appendChild(document.createTextNode(tag.name));
    return item;
  }

  function dotLegend(tags) {
    var box = el('span', 'legend-courses');
    tags.forEach(function (tag) { box.appendChild(legendItem(tag)); });
    return box;
  }

  function renderCurrentView() {
    var view = currentView();
    document.getElementById('diagram-wrap').hidden = !view.showDiagram || !display.diagram;
    renderLegend(view);
    renderTable();
    markSelected();
  }

  function setView(viewId) {
    closeDetail();
    closeChooser();
    activeViewId = viewId;
    document.querySelectorAll('#tabs .tab').forEach(function (b) {
      var isActive = b.getAttribute('data-view') === viewId;
      b.classList.toggle('active', isActive);
      b.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    renderCurrentView();
    rememberInUrl();
  }

  function renderTabs() {
    var nav = document.getElementById('tabs');
    nav.innerHTML = '';
    C.views.forEach(function (v) {
      var b = button('tab', v.name, function () { setView(v.id); });
      b.setAttribute('role', 'tab');
      b.setAttribute('data-view', v.id);
      nav.appendChild(b);
    });
  }

  // The URL hash is '#<tab>' or '#<tab>/<item>'.
  function openFromUrl() {
    var parts = location.hash.replace('#', '').split('/');
    setView(byId(C.views, parts[0]) ? parts[0] : DEFAULT_VIEW);
    if (!parts[1]) return;
    openItem(decodeURIComponent(parts[1]));
    var source = document.querySelector('main .selected');
    if (source) source.scrollIntoView({ behavior: 'instant', block: 'center' });
  }

  C.load(C.files).then(function () {
    validate();
    showErrors();
    loadDisplay();
    renderDiagram();
    renderTabs();
    openFromUrl();
    window.addEventListener('hashchange', openFromUrl);
  }).catch(function (err) {
    errors.push(err.message);
    showErrors();
  });
})();

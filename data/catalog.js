// Global registry. Every data file pushes its entries here.
// Data lives in .js files (not .json/.md) because browsers block fetch() on file://,
// and this way the page works by double-clicking index.html.
window.CATALOG = {
  // Tabs at the top of the page. Rows, problems and algorithms carry `view: '<id>'`
  // (default 'classic') and appear only on that tab.
  views: [
    // hint: the line above the table.
    // showCourse: every algorithm gets a colored dot for the course it comes from, and a legend is shown.
    // layout 'columns': each problem is a column with its own cells, sorted by complexity (best first, worst last).
    { id: 'classic',     name: 'Classic model',     rowsTitle: 'Complexity', showDiagram: true,  showCourse: true, layout: 'columns',
      hint: 'Within each problem, algorithms are ordered by running time, best first. Click a problem or an algorithm for details.' },
    // Distributed: rows are models, so each cell shows the algorithm's own complexity.
    { id: 'distributed', name: 'Distributed model', rowsTitle: 'Model',      showDiagram: false, showCourse: false,
      hint: 'Every algorithm in CONGEST also works in LOCAL, in the same number of rounds. A lower bound does not carry over. A gray cell has nothing to show.' },
    // No entries yet: the tab says so.
    { id: 'stochastic', name: 'Stochastic model', rowsTitle: 'Model', showDiagram: false, showCourse: false, hint: '' },
    { id: 'stochastic-distributed', name: 'Stochastic distributed model', rowsTitle: 'Model', showDiagram: false, showCourse: false,
      hint: 'The graph is random: every edge exists with a known probability. Click the model for its definition, or an algorithm for details.' }
  ],
  // An algorithm's `course` field is one of these ids (default 1).
  courses: [
    { id: 1, name: 'Algorithms 1', color: '#c0341d' },   // red
    { id: 2, name: 'Algorithms 2', color: '#1558a8' }    // blue
  ],
  // Where an algorithm was taught: its optional `source` field is one of these ids. No field = no dot.
  sources: [
    { id: 'lecture',  name: 'Lecture',  color: '#7d3cb5' },   // purple
    { id: 'tutorial', name: 'Tutorial', color: '#e8730c' }    // orange
  ],
  files: [],      // set by manifest.js: data files to load, in order
  classes: [],    // { id, name, definition }   complexity-class definitions (P, NP, NP-hard, NP-complete)
  rows: [],       // { id, view, label, name?, definition?, alwaysShow?, includes? }   order here = row order in the table
  problems: [],   // { id, view, name, definition, alsoIncluded? }   order here = column order in the table
  // pseudocode: a list of TeX lines, or a list of parts { title, about, lines } when one algorithm uses others.
  algorithms: []  // { id, view, problem, row, source?, name, constraints, complexity, summary, pseudocode, notes }
};

// Loads data files one after the other: this keeps the order of the files (= row / column order) deterministic.
CATALOG.load = function (files) {
  return files.reduce(function (chain, src) {
    return chain.then(function () {
      return new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = src;
        s.onload = resolve;
        s.onerror = function () { reject(new Error('Failed to load ' + src)); };
        document.head.appendChild(s);
      });
    });
  }, Promise.resolve());
};

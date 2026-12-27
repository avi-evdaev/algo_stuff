/* Home page: lists the problems of each tab of the tables page, read from the data files,
   so a new problem file appears here without editing index.html. */
(function () {
  'use strict';
  var C = window.CATALOG;
  var files = C.files.filter(function (f) { return /problems/.test(f); });

  C.load(files).then(function () {
    C.views.forEach(function (view) {
      var list = document.getElementById('problems-' + view.id);
      if (!list) return;
      C.problems.forEach(function (p) {
        if ((p.view || 'classic') !== view.id) return;
        var a = document.createElement('a');
        a.href = 'tables.html#' + view.id + '/' + p.id;
        a.textContent = p.name;
        var li = document.createElement('li');
        li.appendChild(a);
        list.appendChild(li);
      });
    });
  }).catch(function (err) { console.error(err); }); // the section titles still link to the tables
})();

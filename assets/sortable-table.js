// Makes every <table class="sortable"> sortable by clicking a column header.
// Click once for ascending, again for descending. Columns whose cells are all
// numbers sort numerically; other columns sort alphabetically.
// The table is expected to be generated sorted ascending by its first column;
// without JavaScript it simply stays in that order.
(function () {
  var collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

  function cellValue(row, index) {
    return row.cells[index].textContent.trim();
  }

  function isNumeric(rows, index) {
    return rows.every(function (row) {
      var v = cellValue(row, index);
      return v !== "" && !isNaN(Number(v));
    });
  }

  function makeSortable(table) {
    var thead = table.tHead;
    var tbody = table.tBodies[0];
    if (!thead || !tbody) return;
    var headers = Array.prototype.slice.call(thead.rows[0].cells);

    headers.forEach(function (th, index) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "sort-button";
      while (th.firstChild) button.appendChild(th.firstChild);
      th.appendChild(button);

      button.addEventListener("click", function () {
        var ascending = th.getAttribute("aria-sort") !== "ascending";
        var rows = Array.prototype.slice.call(tbody.rows);
        var numeric = isNumeric(rows, index);
        rows.sort(function (a, b) {
          var x = cellValue(a, index), y = cellValue(b, index);
          var c = numeric ? Number(x) - Number(y) : collator.compare(x, y);
          return ascending ? c : -c;
        });
        rows.forEach(function (row) { tbody.appendChild(row); });
        headers.forEach(function (h) { h.removeAttribute("aria-sort"); });
        th.setAttribute("aria-sort", ascending ? "ascending" : "descending");
      });
    });
    headers[0].setAttribute("aria-sort", "ascending");
  }

  document.querySelectorAll("table.sortable").forEach(makeSortable);
})();

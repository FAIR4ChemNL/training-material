// Makes every <table class="sortable"> sortable by clicking a column header.
// Click once for ascending, again for descending. Columns whose cells are all
// numbers sort numerically; other columns sort alphabetically (ISO dates
// sort correctly this way). Empty cells always go last.
// The table is expected to be generated sorted by its first column: ascending,
// or descending if the table has data-sort-order="descending". Without
// JavaScript it simply stays in that order.
(function () {
  var collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

  function cellValue(row, index) {
    return row.cells[index].textContent.trim();
  }

  function isNumeric(rows, index) {
    var values = rows.map(function (row) { return cellValue(row, index); })
      .filter(function (v) { return v !== ""; });
    return values.length > 0 && values.every(function (v) { return !isNaN(Number(v)); });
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
          if (x === "" || y === "") return (x === "") - (y === ""); // empty cells always last
          var c = numeric ? Number(x) - Number(y) : collator.compare(x, y);
          return ascending ? c : -c;
        });
        rows.forEach(function (row) { tbody.appendChild(row); });
        headers.forEach(function (h) { h.removeAttribute("aria-sort"); });
        th.setAttribute("aria-sort", ascending ? "ascending" : "descending");
      });
    });
    var initial = table.getAttribute("data-sort-order") === "descending" ? "descending" : "ascending";
    headers[0].setAttribute("aria-sort", initial);
  }

  document.querySelectorAll("table.sortable").forEach(makeSortable);
})();

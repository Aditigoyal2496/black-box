// Small helpers around Chart.js so every page draws charts the same way.
(function () {
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const crore = (v) => "₹" + Number(v).toLocaleString("en-IN", { maximumFractionDigits: 0 }) + " cr";

  function base() {
    Chart.defaults.font.family = css("--sans") || "sans-serif";
    Chart.defaults.color = css("--muted");
    Chart.defaults.borderColor = css("--line");
  }

  // Horizontal bar: one value per label. opts.highlight = label to colour as accent, others muted.
  window.hbar = function (id, labels, values, opts = {}) {
    base();
    const el = document.getElementById(id);
    el.parentElement.style.height = Math.max(160, labels.length * (opts.rowHeight || 30) + 40) + "px";
    const accent = css("--accent"), neutral = css("--neutral");
    const colors = labels.map((l, i) => (opts.colors ? opts.colors[i] : (opts.highlight && !opts.highlight.includes(l) ? neutral : accent)));
    new Chart(el, {
      type: "bar",
      data: { labels, datasets: [{ data: values, backgroundColor: colors, borderRadius: 3, barPercentage: 0.8 }] },
      options: {
        indexAxis: "y", maintainAspectRatio: false, animation: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => (opts.pct ? c.raw + "%" : crore(c.raw)) } } },
        scales: {
          x: { grid: { color: css("--line") }, ticks: { callback: (v) => (opts.pct ? v + "%" : "₹" + Number(v).toLocaleString("en-IN")) }, max: opts.max },
          y: { grid: { display: false }, ticks: { color: css("--ink") } },
        },
      },
    });
  };

  // Stacked horizontal bar: paid vs unpaid per label.
  window.stacked = function (id, labels, paid, unpaid) {
    base();
    const el = document.getElementById(id);
    el.parentElement.style.height = Math.max(160, labels.length * 30 + 60) + "px";
    new Chart(el, {
      type: "bar",
      data: { labels, datasets: [
        { label: "Paid", data: paid, backgroundColor: css("--ok"), borderRadius: 2 },
        { label: "Not paid", data: unpaid, backgroundColor: css("--accent"), borderRadius: 2 },
      ] },
      options: {
        indexAxis: "y", maintainAspectRatio: false, animation: false,
        plugins: { legend: { position: "top", align: "start" }, tooltip: { callbacks: { label: (c) => c.dataset.label + ": " + crore(c.raw) } } },
        scales: { x: { stacked: true, ticks: { callback: (v) => "₹" + Number(v).toLocaleString("en-IN") } }, y: { stacked: true, grid: { display: false }, ticks: { color: css("--ink") } } },
      },
    });
  };

  // Vertical bars over years.
  window.vbar = function (id, labels, values, opts = {}) {
    base();
    const el = document.getElementById(id);
    el.parentElement.style.height = (opts.height || 300) + "px";
    const accent = css("--ok"), faded = css("--neutral");
    new Chart(el, {
      type: "bar",
      data: { labels, datasets: [{ data: values, backgroundColor: labels.map((l) => (opts.faded && opts.faded.includes(l) ? faded : accent)), borderRadius: 3 }] },
      options: {
        maintainAspectRatio: false, animation: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => crore(c.raw) } } },
        scales: { y: { ticks: { callback: (v) => "₹" + Number(v).toLocaleString("en-IN") } }, x: { grid: { display: false } } },
      },
    });
  };

  // Client-side filter for any table with data-search on rows.
  window.tableSearch = function (inputId, tableId) {
    const input = document.getElementById(inputId), rows = document.querySelectorAll("#" + tableId + " tbody tr");
    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      rows.forEach((r) => (r.style.display = r.dataset.search.includes(q) ? "" : "none"));
    });
  };
})();

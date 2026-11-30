// Tile map: one square per state, coloured by the party that formed government after the latest election.
(function () {
  window.tileMap = function (el, tiles, root) {
    const grid = el.querySelector(".tiles"), panel = el.querySelector(".tile-panel");
    const cols = Math.max(...tiles.map((t) => t.col)) + 1;
    grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    let selected = null;
    const show = (t) => {
      panel.innerHTML = `<p class="eyebrow" style="margin:0">Latest election · ${t.year || "–"}</p>
        <h3 style="margin:4px 0 6px">${t.name}</h3>
        <p class="small" style="margin:0 0 12px">${t.note}</p>
        ${t.slug ? `<a class="btn" href="${root}states/${t.slug}.html">Open ${t.name} →</a>` : ""}`;
    };
    tiles.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "tile" + (t.slug ? "" : " nolink");
      b.style.gridColumn = t.col + 1; b.style.gridRow = t.row + 1;
      b.style.background = t.colour; b.setAttribute("aria-label", t.name);
      b.innerHTML = `<span class="ab">${t.abbr}</span><span class="v">${t.party || ""}</span>`;
      b.addEventListener("mouseenter", () => { if (!selected) show(t); });
      b.addEventListener("focus", () => show(t));
      b.addEventListener("click", () => {
        if (selected === t && t.slug) { location.href = `${root}states/${t.slug}.html`; return; }
        selected = t; show(t);
        grid.querySelectorAll(".tile").forEach((x) => x.classList.remove("sel")); b.classList.add("sel");
      });
      grid.appendChild(b);
    });
    grid.addEventListener("mouseleave", () => { if (selected) show(selected); });
    const start = tiles.find((t) => t.slug); if (start) show(start);
  };
})();

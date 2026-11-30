// Wikipedia-style word cards: the first use of each glossary term on a page gets a dotted
// underline; tap or hover it for a two-line plain explanation.
(function () {
  const data = JSON.parse(document.getElementById("gloss-data").textContent);
  const root = document.body.dataset.root || "";
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const byTrigger = new Map();
  data.forEach((g) => [g.term, ...g.aliases].forEach((w) => byTrigger.set(w.toLowerCase(), g)));
  const triggers = [...byTrigger.keys()].sort((a, b) => b.length - a.length)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const re = new RegExp("(^|[^A-Za-z0-9])(" + triggers.join("|") + ")(?![A-Za-z0-9])", "gi");
  const SKIP = "a,button,h1,h2,h3,th,script,style,code,label,.no-gloss,.term,.tile-map,nav,.eyebrow,.hook,.big,.value,.label,.facts3,.caption";

  const used = new Set();
  const scope = document.querySelector("main");
  if (!scope || document.body.dataset.noGloss !== undefined) return;
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement.closest(SKIP) || !n.nodeValue.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);

  nodes.forEach((node) => {
    const text = node.nodeValue; let m, last = 0, frag = null; re.lastIndex = 0;
    while ((m = re.exec(text))) {
      const word = m[2], g = byTrigger.get(word.toLowerCase());
      if (!g || used.has(g.term)) continue;
      // keep all-caps short forms (CCE, cr) case-exact so we don't tag ordinary words
      if (word.length <= 3 && word !== [g.term, ...g.aliases].find((a) => a.toLowerCase() === word.toLowerCase())) continue;
      used.add(g.term);
      frag = frag || document.createDocumentFragment();
      const start = m.index + m[1].length;
      frag.appendChild(document.createTextNode(text.slice(last, start)));
      const b = document.createElement("button");
      b.type = "button"; b.className = "term"; b.textContent = word; b.dataset.term = g.term;
      b.setAttribute("aria-haspopup", "dialog");
      frag.appendChild(b);
      last = start + word.length;
    }
    if (frag) { frag.appendChild(document.createTextNode(text.slice(last))); node.parentNode.replaceChild(frag, node); }
  });

  // one shared card
  const card = document.createElement("div");
  card.className = "gloss-card"; card.setAttribute("role", "dialog"); card.hidden = true;
  document.body.appendChild(card);
  let openFor = null, hoverTimer = null;
  const find = (term) => data.find((g) => g.term === term);
  function open(btn) {
    const g = find(btn.dataset.term);
    card.innerHTML = `<p class="gc-term">${g.term}</p><p class="gc-text">${g.text}</p>
      <a class="gc-more" href="${root}glossary.html#${slug(g.term)}">All terms in the glossary →</a>`;
    card.hidden = false;
    const r = btn.getBoundingClientRect(), w = Math.min(320, window.innerWidth - 24);
    card.style.width = w + "px";
    card.style.left = Math.max(12, Math.min(window.scrollX + r.left, window.scrollX + window.innerWidth - w - 12)) + "px";
    card.style.top = window.scrollY + r.bottom + 8 + "px";
    openFor = btn;
  }
  function close() { card.hidden = true; openFor = null; }
  document.addEventListener("click", (e) => {
    const t = e.target.closest(".term");
    if (t) { e.preventDefault(); openFor === t ? close() : open(t); }
    else if (!e.target.closest(".gloss-card")) close();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  if (window.matchMedia("(hover: hover)").matches) {
    document.addEventListener("mouseover", (e) => {
      const t = e.target.closest(".term");
      if (t) { clearTimeout(hoverTimer); hoverTimer = setTimeout(() => open(t), 250); }
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest(".term")) { clearTimeout(hoverTimer); hoverTimer = setTimeout(() => { if (!card.matches(":hover")) close(); }, 300); }
    });
    card.addEventListener("mouseleave", close);
  }
})();

(() => {
  "use strict";

  // spriteInk in sprite.go, in the Graphite theme's colors.
  const INK = {
    "#": "#e6e8ec", "+": "#a0a6b1", ".": "#6c7380", a: "#5b8cff",
    w: "#5b8cff", n: "#f5a524", r: "#3ecf8e", f: "#f0525c",
  };
  const GRID_W = 48;
  const GRID_H = 10;
  const SCALE = 4;
  const FRAME_MS = 125;

  const TILES = [
    { dot: "stWork", strip: ["phRead", "phThink", "phEdit", "phEdit", "phRun", "phTest", "phNone", "phNone"] },
    { dot: "stNeed", strip: ["phThink", "phRead", "phRead", "phEdit", "phNone", "phNone", "phNone", "phNone"] },
    { dot: "stReady", strip: ["phRead", "phEdit", "phRun", "phTest", "phEdit", "phTest", "phTest", "phNone"] },
  ];

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function byline(entry, file) {
    const row = el("div", "byline");
    const words = el("div");
    words.append(el("div", "name", entry.name), el("div", "author", "by " + entry.author));
    const link = el("a", "download", "Download");
    link.href = file;
    link.download = entry.id + ".json";
    link.setAttribute("aria-label", "Download " + entry.name);
    row.append(words, link);
    return row;
  }

  function themeCard(t) {
    const c = t.colors || {};
    const frame = el("div", "theme-frame");
    for (const [k, v] of Object.entries(c)) frame.style.setProperty("--t-" + k, v);
    const wall = el("div", "wall");
    wall.setAttribute("role", "img");
    wall.setAttribute("aria-label", "A preview of the " + t.name + " theme");
    const tiles = el("div", "tiles");
    for (const spec of TILES) {
      const tile = el("div", "tile");
      const dot = el("span", "dot");
      dot.style.background = c[spec.dot];
      const strip = el("span", "strip");
      for (const ph of spec.strip) {
        const seg = el("i");
        seg.style.background = c[ph];
        strip.append(seg);
      }
      tile.append(dot, el("span", "title"), el("span", "line a"), el("span", "line b"), strip);
      tiles.append(tile);
    }
    wall.append(el("div", "bar"), el("div", "pill"), tiles);
    frame.append(wall);
    const card = el("article", "card");
    card.append(frame, byline(t, "themes/" + t.id + ".json"));
    return card;
  }

  function animCard(a) {
    const frames = Array.isArray(a.frames) ? a.frames : [];
    const still = Math.min(Math.max(a.still | 0, 0), Math.max(frames.length - 1, 0));
    const canvas = el("canvas");
    canvas.width = GRID_W * SCALE;
    canvas.height = GRID_H * SCALE;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "The " + a.name + " animation");
    const ctx = canvas.getContext("2d");

    const draw = (i) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const rows = frames[i] || [];
      for (let y = 0; y < Math.min(rows.length, GRID_H); y++) {
        const row = rows[y];
        for (let x = 0; x < Math.min(row.length, GRID_W); x++) {
          const col = INK[row[x]];
          if (!col) continue;
          ctx.fillStyle = col;
          ctx.fillRect(x * SCALE, y * SCALE, SCALE, SCALE);
        }
      }
    };

    let frame = 0;
    let timer = 0;
    let visible = false;
    const tick = () => {
      frame = (frame + 1) % frames.length;
      draw(frame);
      timer = setTimeout(tick, FRAME_MS);
    };
    const update = () => {
      clearTimeout(timer);
      if (reduced.matches || frames.length < 2) {
        frame = still;
        draw(frame);
        return;
      }
      draw(frame);
      if (visible && !document.hidden) timer = setTimeout(tick, FRAME_MS);
    };
    new IntersectionObserver((es) => {
      visible = es[es.length - 1].isIntersecting;
      update();
    }).observe(canvas);
    document.addEventListener("visibilitychange", update);
    reduced.addEventListener("change", update);
    frame = still;
    draw(frame);

    const box = el("div", "anim-frame");
    box.append(canvas);
    const card = el("article", "card");
    card.append(box, byline(a, "animations/" + a.id + ".json"));
    return card;
  }

  function fill(kind, entries, make) {
    const list = document.querySelector(`[data-list="${kind}"]`);
    document.querySelector(`[data-count="${kind}"]`).textContent = entries.length || "";
    list.replaceChildren();
    if (!entries.length) {
      list.append(el("p", "status", "There aren't any yet."));
      return;
    }
    for (const e of entries) list.append(make(e));
  }

  fetch("index.json", { cache: "no-cache" })
    .then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    })
    .then((idx) => {
      fill("themes", idx.themes || [], themeCard);
      fill("animations", idx.animations || [], animCard);
    })
    .catch(() => {
      for (const kind of ["themes", "animations"]) {
        const list = document.querySelector(`[data-list="${kind}"]`);
        list.replaceChildren(el("p", "status", "The gallery didn't load. Try reloading the page."));
      }
    });
})();

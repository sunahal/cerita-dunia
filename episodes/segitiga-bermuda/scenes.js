// "Segitiga Bermuda: misteri atau mitos?": paper cut-out (engine/styles/paper.js, window.Paper).
//   hook    (L0-L1)   the map triangle pulses; ships and planes spiral into it
//   name    (L2)      a 1964 magazine cover pops onto the desk
//   flight  (L3-L4)   five planes in formation; then the cockpit dials: compass spinning, fuel running out
//   insure  (L5-L6)   two equal bars (ships lost), then two identical insurance tags
//   nature  (L7)      storm, waterspout, current arrows, a reef
//   kusche  (L8)      pins on the map; a magnifier; most pins turn out to sit OUTSIDE the triangle
//   analogy (L9)      a road full of cars and crash bursts: one cause for all of them?
//   verdict (L10)     a balance tips toward MITOS
//   end     (L11)     ships and planes cross the triangle safely; question to the audience
// Moving things are redrawn per frame inside live(); two-shot scenes switch on a line time. Everything is original paper art.
window.buildEpisode = (world, S) => {
  const P = window.Paper, { E, f, clamp, rng } = P, { T, eout, eio } = S;
  const back = x => { x = clamp(x); return 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); };
  const win = id => [S.sceneById[id].start, S.sceneById[id].end];
  const live = (id, parent, fn) => {
    const g = E('g', {}, parent), [a, b] = win(id);
    S.ups.push(t => { if (t < a || t >= b) return; while (g.firstChild) g.firstChild.remove(); fn(g, t); });
    return g;
  };
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const CREAM = [[0, '#f7eedb'], [1, '#e3d2ae']], INK = '#1a1626', WARM = '#ffd97a', EMBER = '#ff7a3c', BLOOD = '#8a2a2a', RUST = '#6e2a33';
  const op = x => f(clamp(x) * 100) / 100;

  function card(g, k, x0, y0, x1, y1, text, size, o = {}) {
    if (k <= 0) return;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, s = back(k);
    const grp = E('g', { transform: `translate(${cx} ${cy}) rotate(${o.rot ?? -2}) scale(${s.toFixed(3)}) translate(${-cx} ${-cy})` }, g);
    P.layer(grp, rect(x0, y0, x1, y1), '#efe2c6', { amp: 3.5, seed: o.seed ?? 9, grad: CREAM });
    P.word(grp, cx, cy + size * .36, text, size, o.fill || INK, { shadow: false, italic: o.italic, font: o.font, weight: o.weight, ls: o.ls });
  }
  const anton = (fill, rot = 2, ls = 3) => ({ font: 'Anton', weight: 400, ls, fill, rot });
  // a red rubber stamp that slams in (k 0..1)
  function stamp(g, k, x, y, rot, text, size, w, col) {
    if (k <= 0) return;
    const s = 2.4 - 1.4 * eout(clamp(k * 1.6));
    const grp = E('g', { transform: `translate(${x} ${y}) rotate(${rot}) scale(${s.toFixed(3)})`, opacity: op(k * 3) }, g);
    E('rect', { x: -w / 2, y: -size * .85, width: w, height: size * 1.7, rx: 12, fill: 'rgba(26,10,10,.45)', stroke: col, 'stroke-width': 14 }, grp);
    P.word(grp, 0, size * .36, text, size, col, { shadow: false, font: 'Anton', weight: 400, ls: 4 });
  }
  const band = g => E('rect', { y: 1220, width: 1080, height: 700, fill: P.grad(g, 'lin', [[0, '#05070f', 0], [.35, '#05070f', .7], [1, '#05070f', .92]]) }, g);
  function sea(g, t, y0, rows, gap, cols, seed) {
    for (let i = 0; i < rows; i++) {
      const y = y0 + i * gap, ph = i * 1.3;
      P.layer(g, P.ridge(-80, 1160, 1960, x => y + 7 * Math.sin(x / 80 + t * 1.3 + ph) + 4 * Math.sin(x / 31 - t * .8), 40),
        cols[i % cols.length], { amp: 2.5, seed: seed + i, small: true, edge: 'rgba(200,220,255,.18)' });
    }
  }
  // soft translucent wavy bands (fog)
  function bands(g, t, y0, n, gap, th, amp, col, seed, sp) {
    for (let i = 0; i < n; i++) {
      const y = y0 + i * gap, ph = i * 1.7, top = [], bot = [];
      for (let x = -80; x <= 1160; x += 40) { const yy = y + amp * Math.sin(x / 190 + t * sp + ph); top.push([x, yy]); bot.push([x, yy + th]); }
      P.layer(g, top.concat(bot.reverse()), col, { amp: 2, seed: seed + i, shadow: false, edge: false });
    }
  }
  const skyRect = (g, stops) => E('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: P.grad(g, 'lin', stops) }, g);
  const stars = (g, seed, n, h) => { const R = rng(seed); for (let i = 0; i < n; i++) E('circle', { cx: f(R() * 1080), cy: f(R() * h), r: f(.8 + R() * 2.2), fill: '#f6efd8', opacity: f(.2 + R() * .6) }, g); };
  const shot = (g, t, a, b, cx, cy, amt) => E('g', { transform: `translate(${cx} ${cy}) scale(${(1 + amt * eio(S.prog(t, a, b))).toFixed(4)}) translate(${-cx} ${-cy})` }, g);

  // a brigantine in silhouette, origin on the waterline, bow to the right
  function brig(g, x, y, s, o = {}) {
    const grp = E('g', { transform: `translate(${f(x)} ${f(y)}) rotate(${o.tilt || 0}) scale(${s})` }, g);
    const sail = o.sail || '#e8dcc0', sg = [[0, sail], [1, o.shade || '#bfae8a']], hull = o.hull || '#1a1210', so = { amp: 1.5, small: true, grad: sg };
    E('rect', { x: 66, y: -330, width: 8, height: 300, fill: hull }, grp);
    E('rect', { x: -44, y: -300, width: 8, height: 270, fill: hull }, grp);
    E('line', { x1: 230, y1: -45, x2: 70, y2: -325, stroke: hull, 'stroke-width': 3 }, grp);
    if (o.torn) {                                        // found adrift: most sail furled or ripped
      E('rect', { x: 14, y: -300, width: 104, height: 9, fill: hull }, grp);
      P.layer(grp, [[20, -205], [118, -192], [130, -112], [8, -112]], sail, { ...so, seed: 402 });
      P.layer(grp, [[76, -310], [230, -45], [88, -90]], sail, { ...so, seed: 403 });
    } else {
      P.layer(grp, [[24, -300], [116, -300], [124, -218], [16, -218]], sail, { ...so, seed: 401 });
      P.layer(grp, [[20, -205], [120, -205], [130, -112], [10, -112]], sail, { ...so, seed: 402 });
      P.layer(grp, [[-44, -290], [-46, -60], [-150, -60], [-104, -170]], sail, { ...so, seed: 404 });
      P.layer(grp, [[76, -310], [230, -45], [80, -80]], sail, { ...so, seed: 403 });
    }
    P.layer(grp, [[-150, -12], [188, -34], [152, 30], [-120, 36]], hull, { amp: 1.6, seed: 405, small: true, edge: 'rgba(255,217,122,.25)' });
    P.layer(grp, rect(-130, -44, -10, -10), hull, { amp: 1, seed: 406, small: true });
    if (o.lit) P.glow(grp, -70, -28, 46, WARM, o.lit);
  }
  // a person silhouette, origin at the feet (about 166 tall at s=1)
  function person(g, x, y, s, kind, col, edge) {
    const grp = E('g', { transform: `translate(${f(x)} ${f(y)}) scale(${f(s)})` }, g), o = { amp: 1, seed: 420, small: true, edge };
    if (kind === 'woman' || kind === 'child') {
      P.layer(grp, [[-34, 0], [-14, -84], [14, -84], [34, 0]], col, o);
      P.layer(grp, [[-14, -82], [-12, -114], [12, -114], [14, -82]], col, o);
      E('circle', { cx: 0, cy: -132, r: 17, fill: col }, grp); E('circle', { cx: 0, cy: -152, r: 9, fill: col }, grp);
    } else {
      P.layer(grp, [[-20, 0], [-22, -92], [-13, -114], [13, -114], [22, -92], [20, 0]], col, o);
      E('circle', { cx: 0, cy: -132, r: 17, fill: col }, grp);
      if (kind === 'captain') P.layer(grp, [[-24, -144], [24, -144], [18, -166], [-18, -166]], col, o);
    }
  }
  const BOAT = [[-130, -30], [130, -30], [96, 24], [-96, 24]];
  function lifeboat(g, x, y, s, col) {
    const grp = E('g', { transform: `translate(${f(x)} ${f(y)}) scale(${f(s)})` }, g);
    P.layer(grp, BOAT, col, { amp: 1.2, seed: 430, small: true, edge: 'rgba(255,217,122,.25)' });
  }
  function barrel(g, cx, top, w, h, col, seed) {
    const l = cx - w / 2, r = cx + w / 2;
    P.layer(g, [[l + 8, top], [l, top + h * .25], [l - 5, top + h * .5], [l, top + h * .75], [l + 8, top + h], [r - 8, top + h], [r, top + h * .75], [r + 5, top + h * .5], [r, top + h * .25], [r - 8, top]],
      col, { amp: 1.4, seed, small: true, grad: [[0, col], [1, '#3a2312']] });
    for (const u of [.2, .8]) E('line', { x1: l - 2, y1: top + h * u, x2: r + 2, y2: top + h * u, stroke: '#2a1a10', 'stroke-width': 7 }, g);
  }
  function ghost(g, pts, k) {                                     // dashed "where it used to be"
    if (k <= 0) return;
    E('path', { d: 'M ' + pts.map(p => f(p[0]) + ' ' + f(p[1])).join(' L ') + ' Z', fill: 'rgba(216,201,164,.08)', stroke: '#d8c9a4', 'stroke-width': 5, 'stroke-dasharray': '14 10', 'stroke-linejoin': 'round', opacity: op(k) }, g);
  }

  // ---------------------------------------------------------------- extra helpers for this episode
  const MI = [215, 880], BE = [850, 620], PR = [790, 1100], CEN = [(215 + 850 + 790) / 3, (880 + 620 + 1100) / 3];
  const inTri = (x, y) => {
    const s = (p, q, r) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]), p = [x, y];
    const d1 = s(p, MI, BE), d2 = s(p, BE, PR), d3 = s(p, PR, MI);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  };
  // the Atlantic map: Florida on the left, a dashed triangle Miami - Bermuda - Puerto Rico
  function mapBg(g, t, glow = 1) {
    skyRect(g, [[0, '#0c2236'], [1, '#07121f']]);
    bands(g, t, 200, 12, 120, 30, 16, 'rgba(60,110,160,.16)', 600, .2);
    P.layer(g, [[-80, 640], [110, 700], [150, 800], [190, 930], [250, 1080], [215, 1180], [150, 1100], [90, 980], [30, 900], [-80, 860]],
      '#6b5a3a', { amp: 3, seed: 610, small: true, grad: [[0, '#8a7650'], [1, '#4a3c26']] });
    E('path', { d: `M ${MI[0]} ${MI[1]} L ${BE[0]} ${BE[1]} L ${PR[0]} ${PR[1]} Z`, fill: `rgba(255,90,60,${f((.10 + .05 * Math.sin(t * 2)) * glow)})`, stroke: WARM, 'stroke-width': 6, 'stroke-dasharray': '16 12', 'stroke-dashoffset': f(-t * 24), 'stroke-linejoin': 'round', opacity: op(glow) }, g);
    [[MI, 'MIAMI', 70, 50], [BE, 'BERMUDA', 0, -34], [PR, 'PUERTO RICO', 0, 48]].forEach(([p, txt, dx, dy]) => {
      E('circle', { cx: p[0], cy: p[1], r: 12, fill: '#fff6dc', stroke: RUST, 'stroke-width': 5 }, g);
      P.word(g, p[0] + dx, p[1] + dy, txt, 32, '#e8dcc0', { shadow: false, font: 'Anton', weight: 400, ls: 3 });
    });
  }
  // a propeller plane in silhouette (facing right), origin at the middle
  function plane(g, x, y, s, col, rot) {
    const grp = E('g', { transform: `translate(${f(x)} ${f(y)}) rotate(${f(rot || 0)}) scale(${f(s)})` }, g), o = { amp: 1, seed: 640, small: true, shadow: false };
    P.layer(grp, [[-100, -2], [-70, -14], [60, -16], [104, 0], [60, 16], [-70, 10]], col, o);
    P.layer(grp, [[-20, -8], [8, -84], [36, -84], [30, -8]], col, { ...o, seed: 641 });
    P.layer(grp, [[-20, 8], [8, 84], [36, 84], [30, 8]], col, { ...o, seed: 642 });
    P.layer(grp, [[-86, -8], [-112, -44], [-70, -12]], col, { ...o, seed: 643 });
    E('line', { x1: 108, y1: -22, x2: 108, y2: 22, stroke: col, 'stroke-width': 4 }, grp);
  }
  // an instrument dial; full=true draws a whole circle of ticks, otherwise a 120-degree arc (fuel)
  function dial(g, cx, cy, r, full) {
    E('circle', { cx, cy, r: r + 16, fill: '#6a4a2a' }, g);
    E('circle', { cx, cy, r, fill: '#efe2c6' }, g);
    const a0 = full ? 0 : 210, a1 = full ? 345 : 330, st = full ? 15 : 10;
    for (let a = a0; a <= a1; a += st) {
      const rad = a * Math.PI / 180, big = a % 30 === 0;
      E('line', { x1: f(cx + (r - (big ? 34 : 20)) * Math.cos(rad)), y1: f(cy + (r - (big ? 34 : 20)) * Math.sin(rad)), x2: f(cx + (r - 8) * Math.cos(rad)), y2: f(cy + (r - 8) * Math.sin(rad)), stroke: INK, 'stroke-width': big ? 6 : 3 }, g);
    }
  }
  const needle = (g, cx, cy, len, deg) => {
    const rad = deg * Math.PI / 180;
    E('line', { x1: cx, y1: cy, x2: f(cx + len * Math.cos(rad)), y2: f(cy + len * Math.sin(rad)), stroke: '#b0302a', 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
    E('circle', { cx, cy, r: 16, fill: '#2a1c14' }, g);
  };
  function car(g, x, y, s, col) {
    const grp = E('g', { transform: `translate(${f(x)} ${f(y)}) scale(${f(s)})` }, g);
    P.layer(grp, [[-90, 0], [-90, -40], [-50, -46], [-30, -80], [40, -80], [66, -46], [92, -40], [92, 0]], col, { amp: 1, seed: 650, small: true });
    E('circle', { cx: -50, cy: 4, r: 20, fill: '#15131a' }, grp);
    E('circle', { cx: 52, cy: 4, r: 20, fill: '#15131a' }, grp);
    E('rect', { x: -26, y: -72, width: 28, height: 24, fill: '#cfe3f0' }, grp);
    E('rect', { x: 8, y: -72, width: 28, height: 24, fill: '#cfe3f0' }, grp);
  }
  function burst(g, x, y, r, k, col) {                                // crash marker, pops in (k 0..1)
    if (k <= 0) return;
    const pts = [], s = back(k);
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = (i % 2 ? .55 : 1) * r * s; pts.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); }
    P.layer(g, pts, col, { amp: 1.5, seed: 660, small: true });
  }

  // ================================================================ hook: ships and planes spiral into the triangle
  {
    const sc = S.scene(world, 'hook', 'cut'), [a, b] = win('hook');
    live('hook', sc.cam, (g, t) => {
      const w = shot(g, t, a, b, 540, 800, .06);
      mapBg(w, t);
      for (let k = 0; k < 3; k++) {                                   // the swirl
        let d = '';
        for (let r = 14; r <= 250; r += 12) { const an = k * 2.094 + r * .022 + t * 1.2; d += (d ? ' L ' : 'M ') + f(CEN[0] + r * Math.cos(an)) + ' ' + f(CEN[1] + r * .8 * Math.sin(an)); }
        E('path', { d, fill: 'none', stroke: 'rgba(255,217,122,.3)', 'stroke-width': 5, 'stroke-linecap': 'round' }, w);
      }
      for (let i = 0; i < 5; i++) {                                   // things being swallowed
        const ph = ((t - a) * .2 + i / 5) % 1, r = 430 * (1 - ph), an = i * 2.3 + ph * 5;
        const x = CEN[0] + r * Math.cos(an), y = CEN[1] + r * .8 * Math.sin(an), s2 = 1 - .8 * ph;
        const grp = E('g', { opacity: op(1 - Math.pow(ph, 3)) }, w);
        if (i % 2) plane(grp, x, y, .45 * s2, '#e8dcc0', an * 57.3 + 90);
        else brig(grp, x, y, .24 * s2, { sail: '#e8dcc0', shade: '#bfae8a', hull: '#b9ad90', tilt: an * 30 });
      }
      band(w);
    });
    live('hook', sc.svg, (g, t) => {
      card(g, clamp(.7 + (t - a) / .35), 110, 215, 970, 400, 'SEGITIGA BERMUDA', 80, { seed: 11 });
      card(g, clamp((t - T('L1%55')) / .35), 150, 430, 930, 520, 'MISTERI, ATAU MITOS?', 48, anton(RUST, 2, 3));
    });
  }

  // ================================================================ name: a 1964 magazine cover
  {
    const sc = S.scene(world, 'name', 'whip'), [a, b] = win('name');
    live('name', sc.cam, (g, t) => {
      const w = shot(g, t, a, b, 540, 780, .07), k = clamp((t - a) / .45), s = back(k), rot = -4 + 4 * eout(k);
      skyRect(w, [[0, '#3a2214'], [1, '#170d08']]);
      for (let x = -40; x < 1120; x += 110) E('rect', { x, y: -200, width: 5, height: 2320, fill: 'rgba(0,0,0,.25)' }, w);
      const cover = E('g', { transform: `translate(540 760) rotate(${f(rot)}) scale(${s.toFixed(3)}) translate(-540 -760)` }, w);
      P.layer(cover, rect(230, 330, 850, 1130), '#efe2c6', { amp: 4, seed: 700, grad: CREAM });
      P.word(cover, 540, 440, 'ARGOSY', 84, BLOOD, { shadow: false });
      P.word(cover, 540, 520, 'THE DEADLY', 54, INK, { shadow: false });
      P.word(cover, 540, 590, 'BERMUDA TRIANGLE', 52, INK, { shadow: false });
      E('line', { x1: 270, y1: 640, x2: 810, y2: 640, stroke: INK, 'stroke-width': 4 }, cover);
      E('path', { d: 'M 330 960 L 760 700 L 700 1040 Z', fill: 'rgba(138,42,42,.18)', stroke: BLOOD, 'stroke-width': 5, 'stroke-dasharray': '14 10' }, cover);
      brig(cover, 470, 900, .3, { sail: '#e8dcc0', shade: '#bfae8a', hull: '#2a2030' });
      plane(cover, 650, 840, .3, '#1a1626', -20);
      band(w);
    });
    live('name', sc.svg, (g, t) => card(g, clamp((t - T('L2%30')) / .4), 330, 215, 750, 400, '1964', 150, { seed: 71, fill: BLOOD }));
  }

  // ================================================================ flight: five planes, then the cockpit
  {
    const sc = S.scene(world, 'flight', 'zoom'), [a, b] = win('flight'), T4 = T('L4');
    live('flight', sc.cam, (g, t) => {
      const w = shot(g, t, a, b, 540, 800, .06);
      if (t < T4) {
        skyRect(w, [[0, '#1a2236'], [.45, '#5a5a78'], [.62, '#c88a78'], [1, '#1a2236']]);
        P.glow(w, 200, 940, 480, '#ffb890', .55);
        sea(w, t, 1020, 6, 52, ['#34445e', '#2c3b54', '#24324a', '#1c2840'], 320);
        const lead = 520 + 240 * eio(S.prog(t, a, T4));
        [[0, 0], [-170, -70], [-170, 70], [-340, -140], [-340, 140]].forEach(([dx, dy], i) => plane(w, lead + dx, 640 + dy + 8 * Math.sin(t * 1.3 + i), .9, '#120e18', -2 + 2 * Math.sin(t + i)));
      } else {
        skyRect(w, [[0, '#14101a'], [1, '#07060a']]);
        P.layer(w, rect(60, 520, 1020, 1210), '#2a2430', { amp: 3, seed: 710, grad: [[0, '#3a3240'], [1, '#1a1620']] });
        for (const [rx, ry] of [[100, 560], [980, 560], [100, 1170], [980, 1170]]) E('circle', { cx: rx, cy: ry, r: 9, fill: '#6a6070' }, w);
        dial(w, 300, 840, 190, true);
        P.word(w, 300, 700, 'N', 44, INK, { shadow: false });
        needle(w, 300, 840, 150, 270 + 80 * Math.sin(t * 3.1) + 50 * Math.sin(t * 7.3));
        dial(w, 780, 840, 190, false);
        const pr = S.prog(t, T4, b);
        let d = '';
        for (let an = 300; an <= 330; an += 3) { const rad = an * Math.PI / 180; d += (d ? ' L ' : 'M ') + f(780 + 168 * Math.cos(rad)) + ' ' + f(840 + 168 * Math.sin(rad)); }
        E('path', { d, fill: 'none', stroke: '#b0302a', 'stroke-width': 14 }, w);
        needle(w, 780, 840, 150, 210 + 120 * pr + (pr > .8 ? 2.5 * Math.sin(t * 30) : 0));
      }
      band(w);
    });
    live('flight', sc.svg, (g, t) => {
      if (t < T4) {
        card(g, clamp((t - T('L3%8')) / .4), 110, 215, 970, 380, 'LIMA PESAWAT', 96, { seed: 81 });
        card(g, clamp((t - T('L3%35')) / .4), 250, 410, 830, 495, 'DESEMBER 1945', 54, anton(RUST, 2, 4));
      } else {
        card(g, clamp((t - T('L4%8')) / .4), 110, 215, 970, 390, 'TERSESAT', 110, { seed: 82, fill: BLOOD });
        card(g, clamp((t - T('L4%70')) / .4), 110, 415, 970, 500, 'BAHAN BAKAR HABIS', 56, anton(RUST, -2, 4));
        card(g, clamp((t - T4 - .3) / .3), 110, 1090, 490, 1160, 'KOMPAS', 48, anton(RUST, -1, 4));
        card(g, clamp((t - T4 - .5) / .3), 590, 1090, 970, 1160, 'BAHAN BAKAR', 48, anton(RUST, 1, 4));
      }
    });
  }

  // ================================================================ insure: equal bars, equal tags
  {
    const sc = S.scene(world, 'insure', 'whip'), [a, b] = win('insure'), T6 = T('L6');
    live('insure', sc.cam, (g, t) => {
      const w = shot(g, t, a, b, 540, 800, .05);
      skyRect(w, [[0, '#0f1f2a'], [1, '#07121a']]);
      if (t < T6) {
        P.layer(w, rect(100, 300, 980, 1210), '#efe2c6', { amp: 4, seed: 720, grad: CREAM });
        E('line', { x1: 170, y1: 1100, x2: 910, y2: 1100, stroke: INK, 'stroke-width': 5 }, w);
        E('line', { x1: 170, y1: 1100, x2: 170, y2: 520, stroke: INK, 'stroke-width': 5 }, w);
        const gk = eout(clamp((t - T('L5%30')) / .8)), h = 380 * gk;
        P.layer(w, rect(250, 1100 - h, 450, 1100), '#b0302a', { amp: 2, seed: 721, small: true });
        P.layer(w, rect(630, 1100 - h, 830, 1100), '#3a6a98', { amp: 2, seed: 722, small: true });
        if (gk > .95) P.word(w, 540, 960, '=', 200, BLOOD, { shadow: false });
      } else {
        const sway = 3 * Math.sin(t * 2.2);
        [[320, 'BERMUDA', 0], [760, 'LAUT LAIN', 1]].forEach(([x, name, j]) => {
          const grp = E('g', { transform: `translate(${x} 480) rotate(${f(sway * (j ? -1 : 1))}) translate(${-x} -480)` }, w);
          E('line', { x1: x, y1: 380, x2: x, y2: 560, stroke: '#c9b88e', 'stroke-width': 5 }, grp);
          P.layer(grp, [[x - 150, 620], [x - 150, 1000], [x + 150, 1000], [x + 150, 620], [x + 80, 560], [x - 80, 560]], '#efe2c6', { amp: 3, seed: 730 + j, grad: CREAM });
          E('circle', { cx: x, cy: 600, r: 16, fill: '#0f1f2a' }, grp);
          P.word(grp, x, 740, name, 46, INK, { shadow: false, font: 'Anton', weight: 400, ls: 3 });
          P.word(grp, x, 880, 'TARIF', 70, BLOOD, { shadow: false });
        });
        P.word(w, 540, 880, '=', 180, WARM, { shadow: false });
      }
      band(w);
    });
    live('insure', sc.svg, (g, t) => {
      if (t < T6) {
        card(g, clamp((t - T('L5%5')) / .4), 110, 215, 970, 380, 'KAPAL TENGGELAM', 80, { seed: 91 });
        card(g, clamp((t - T('L5%45')) / .3), 210, 1120, 490, 1190, 'BERMUDA', 44, anton(RUST, -1, 4));
        card(g, clamp((t - T('L5%55')) / .3), 590, 1120, 870, 1190, 'LAUT LAIN', 44, anton(RUST, 1, 4));
      } else {
        card(g, clamp((t - T('L6%5')) / .4), 110, 215, 970, 350, 'TARIF ASURANSI', 84, { seed: 92 });
        stamp(g, clamp((t - T('L6%55')) / .18), 540, 1090, -6, 'SAMA', 100, 420, BLOOD);
      }
    });
    S.shake('L6%55', .35, 12);
  }

  // ================================================================ nature: the real hazards
  {
    const sc = S.scene(world, 'nature', 'cut'), [a, b] = win('nature');
    live('nature', sc.cam, (g, t) => {
      const w = shot(g, t, a, b, 540, 800, .06);
      skyRect(w, [[0, '#0a0e18'], [.5, '#242a40'], [1, '#3a3f58']]);
      bands(w, t, 90, 5, 95, 90, 22, 'rgba(26,32,52,.85)', 740, .3);
      const left = [], right = [];                                          // waterspout
      for (let y = 380; y <= 1000; y += 40) { const wd = 150 - 130 * (y - 380) / 620, off = 40 * Math.sin(y / 60 + t * 3) * (1 - (y - 380) / 900); left.push([700 + off - wd, y]); right.unshift([700 + off + wd, y]); }
      P.layer(w, left.concat(right), 'rgba(130,140,170,.6)', { amp: 2, seed: 741, shadow: false, edge: false });
      for (let i = 0; i < 60; i++) { const x = (i * 97 + t * 300) % 1300 - 100, y = (i * 53 + t * 900) % 1400; E('line', { x1: f(x), y1: f(y), x2: f(x - 30), y2: f(y + 80), stroke: 'rgba(180,200,230,.3)', 'stroke-width': 3 }, w); }
      sea(w, t, 960, 6, 56, ['#2a3a56', '#24324c', '#1e2a42', '#18233a'], 750);
      brig(w, 280, 985, .55, { sail: '#cfc8b8', shade: '#9a9484', tilt: 4 * Math.sin(t * 1.5) });
      P.layer(w, [[820, 1090], [870, 1010], [930, 1040], [980, 990], [1060, 1060], [1100, 1100]], '#1a1620', { amp: 2, seed: 742, small: true });
      for (let i = 0; i < 4; i++) E('ellipse', { cx: 840 + i * 70, cy: 1075, rx: f(40 + 8 * Math.sin(t * 3 + i)), ry: 8, fill: '#e8f0f8', opacity: .8 }, w);
      for (let i = 0; i < 5; i++) { const x = (t * 160 + i * 260) % 1300 - 100; P.layer(w, [[x, 1170 - 18], [x + 40, 1170], [x, 1170 + 18], [x + 12, 1170]], 'rgba(200,230,255,.55)', { amp: .6, seed: 743 + i, small: true, shadow: false, edge: false }); }
      const tl = t % 2.4;
      if (tl < .12) {                                                          // lightning
        E('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: '#fff', opacity: .3 }, w);
        const lx = 260 + (Math.floor(t / 2.4) * 170) % 440;
        E('path', { d: `M ${lx} 300 L ${lx - 40} 520 L ${lx + 10} 540 L ${lx - 60} 820 L ${lx + 20} 600 L ${lx - 20} 580 Z`, fill: '#fff6c8' }, w);
      }
      band(w);
    });
    live('nature', sc.svg, (g, t) => {
      card(g, clamp((t - T('L7%12')) / .35), 190, 215, 890, 300, 'BADAI MENDADAK', 54, { seed: 101, rot: -1 });
      card(g, clamp((t - T('L7%40')) / .35), 190, 320, 890, 405, 'ARUS KUAT', 54, { seed: 102, rot: 1 });
      card(g, clamp((t - T('L7%65')) / .35), 190, 425, 890, 510, 'TERUMBU DANGKAL', 54, { seed: 103, rot: -1 });
    });
  }

  // ================================================================ kusche: where do the incidents really sit?
  {
    const sc = S.scene(world, 'kusche', 'zoom'), [a, b] = win('kusche'), T1 = T('L8%70');
    const pins = [[520, 830], [640, 860], [700, 720], [600, 980], [470, 900], [120, 560], [380, 420], [560, 360], [980, 880], [950, 1150], [430, 1160], [940, 500]];
    live('kusche', sc.cam, (g, t) => {
      const w = shot(g, t, a, b, 540, 800, .06);
      mapBg(w, t, .9);
      pins.forEach(([x, y], i) => {
        const k = clamp((t - a - .2 - i * .18) / .25);
        if (k <= 0) return;
        const out = !inTri(x, y), hot = out && t >= T1, r = 12 * back(k);
        if (hot) E('circle', { cx: x, cy: y, r: f(26 + 8 * Math.sin(t * 6)), fill: 'none', stroke: '#ff5a4a', 'stroke-width': 5, opacity: .9 }, w);
        E('circle', { cx: x, cy: y, r: f(r), fill: hot ? '#ff5a4a' : '#fff6dc', stroke: RUST, 'stroke-width': 4 }, w);
      });
      const mk = eio(S.prog(t, T('L8%10'), T('L8%65'))), mx = 300 + 450 * mk, my = 800 + 40 * Math.sin(mk * 6);      // the magnifier
      E('circle', { cx: f(mx), cy: f(my), r: 110, fill: 'rgba(255,255,255,.08)', stroke: '#c9a050', 'stroke-width': 14 }, w);
      E('line', { x1: f(mx + 78), y1: f(my + 78), x2: f(mx + 160), y2: f(my + 160), stroke: '#c9a050', 'stroke-width': 22, 'stroke-linecap': 'round' }, w);
      band(w);
    });
    live('kusche', sc.svg, (g, t) => {
      card(g, clamp((t - T('L8%5')) / .4), 180, 215, 900, 390, 'LARRY KUSCHE', 84, { seed: 111 });
      stamp(g, clamp((t - T('L8%38')) / .18), 540, 1040, -6, 'DILEBIH-LEBIHKAN', 78, 760, BLOOD);
      card(g, clamp((t - T1) / .4), 170, 425, 910, 515, 'DI LUAR SEGITIGA', 56, anton(RUST, 2, 4));
    });
  }

  // ================================================================ analogy: one cause for every car crash?
  {
    const sc = S.scene(world, 'analogy', 'cut'), [a, b] = win('analogy');
    const cars = [[150, 1010, '#b0302a'], [430, 1010, '#3a6a98'], [720, 1010, '#c9a050'], [980, 1010, '#5a8a5a'], [270, 1150, '#8a5a98'], [570, 1150, '#b0302a'], [860, 1150, '#3a6a98'], [90, 1150, '#c9a050']];
    live('analogy', sc.cam, (g, t) => {
      const w = shot(g, t, a, b, 540, 900, .05);
      skyRect(w, [[0, '#1c2434'], [.5, '#4a4658'], [1, '#a07a72']]);
      const R = rng(12);
      for (let x = -20; x < 1100; x += 70) { const h = 80 + R() * 200; P.layer(w, rect(x, 900 - h, x + 62, 930), '#241c2c', { amp: 1, seed: 760 + Math.round(x / 70), small: true }); }
      P.layer(w, rect(-80, 930, 1160, 1230), '#2a2a34', { amp: 2, seed: 761, grad: [[0, '#3a3a46'], [1, '#22222a']] });
      for (let x = -40; x < 1100; x += 120) E('rect', { x, y: 1078, width: 60, height: 8, fill: '#e8dcc0' }, w);
      cars.forEach(([x, y, c], i) => {
        const jit = t - a > .4 + i * .28 ? 3 * Math.sin(t * 40 + i) : 0;
        car(w, x + jit, y, 1, c);
        burst(w, x, y - 70, 64, clamp((t - a - .4 - i * .28) / .25), i % 2 ? '#ffd97a' : '#ff7a3c');
      });
      band(w);
    });
    live('analogy', sc.svg, (g, t) => card(g, clamp((t - T('L9%8')) / .4), 130, 215, 950, 400, 'SATU PENYEBAB?', 90, { seed: 121 }));
  }

  // ================================================================ verdict: the balance tips toward MITOS
  {
    const sc = S.scene(world, 'verdict', 'cut'), [a, b] = win('verdict'), T0 = T('L10%25'), T1 = T('L10%60');
    const geom = t => {
      const th = 14 * eio(S.prog(t, T0, T1)) * Math.PI / 180, L = [540 - 330 * Math.cos(th), 700 + 330 * Math.sin(th)], R = [540 + 330 * Math.cos(th), 700 - 330 * Math.sin(th)];
      return { th, L, R, lp: [L[0], L[1] + 260], rp: [R[0], R[1] + 260] };
    };
    live('verdict', sc.cam, (g, t) => {
      const w = shot(g, t, a, b, 540, 800, .05), G = geom(t);
      skyRect(w, [[0, '#2a1c34'], [1, '#0e0a14']]);
      P.glow(w, 540, 760, 560, '#a070c0', .25);
      P.layer(w, rect(525, 720, 555, 1130), '#8a6a3a', { amp: 1.5, seed: 770, small: true });
      P.layer(w, [[420, 1130], [660, 1130], [620, 1090], [460, 1090]], '#8a6a3a', { amp: 1.5, seed: 771, small: true });
      E('line', { x1: f(G.L[0]), y1: f(G.L[1]), x2: f(G.R[0]), y2: f(G.R[1]), stroke: '#c9a050', 'stroke-width': 18, 'stroke-linecap': 'round' }, w);
      E('circle', { cx: 540, cy: 700, r: 22, fill: '#e0b860' }, w);
      for (const [e, p] of [[G.L, G.lp], [G.R, G.rp]]) {
        E('line', { x1: f(e[0]), y1: f(e[1]), x2: f(p[0] - 110), y2: f(p[1]), stroke: '#c9a050', 'stroke-width': 4 }, w);
        E('line', { x1: f(e[0]), y1: f(e[1]), x2: f(p[0] + 110), y2: f(p[1]), stroke: '#c9a050', 'stroke-width': 4 }, w);
        P.layer(w, [[p[0] - 130, p[1]], [p[0] + 130, p[1]], [p[0] + 100, p[1] + 50], [p[0] - 100, p[1] + 50]], '#c9a050', { amp: 1.5, seed: 772, small: true });
      }
      for (let i = 0; i < 6; i++) P.layer(w, rect(G.lp[0] - 75 + (i % 2) * 6, G.lp[1] - 16 - i * 16, G.lp[0] + 75 + (i % 2) * 6, G.lp[1] - 2 - i * 16), '#efe2c6', { amp: 1, seed: 773 + i, small: true });   // the stack of data
      P.glow(w, G.rp[0], G.rp[1] - 40, 110, '#c8a0ff', .7);
      E('circle', { cx: f(G.rp[0]), cy: f(G.rp[1] - 40), r: 26, fill: '#f4e8ff' }, w);
      P.word(w, G.rp[0], G.rp[1] - 28, '?', 40, '#5a3a78', { shadow: false });
      band(w);
    });
    live('verdict', sc.svg, (g, t) => {
      const G = geom(t);
      card(g, clamp((t - T('L10%3')) / .4), 130, 215, 950, 360, 'MENURUT DATA', 84, { seed: 131 });
      card(g, clamp((t - T0 - .3) / .3), G.lp[0] - 130, G.lp[1] + 70, G.lp[0] + 130, G.lp[1] + 140, 'MITOS', 50, anton(BLOOD, -1, 4));
      card(g, clamp((t - T0 - .5) / .3), G.rp[0] - 130, G.rp[1] + 70, G.rp[0] + 130, G.rp[1] + 140, 'MISTERI', 50, anton(RUST, 1, 4));
    });
  }

  // ================================================================ end: they cross it safely; the question
  {
    const sc = S.scene(world, 'end', 'zoom'), [a, b] = win('end');
    live('end', sc.cam, (g, t) => {
      const w = shot(g, t, a, b, 540, 800, .06);
      mapBg(w, t, .6);
      brig(w, 300 + ((t - a) * 90) % 800, 1000 + 4 * Math.sin(t * 1.3), .35, { sail: '#e8dcc0', shade: '#bfae8a', hull: '#b9ad90' });
      plane(w, 100 + ((t - a) * 160) % 1000, 740, .4, '#e8dcc0', 0);
      band(w);
    });
    live('end', sc.svg, (g, t) => {
      card(g, clamp((t - a) / .4), 130, 215, 950, 390, 'MITOS', 120, { seed: 141, fill: BLOOD });
      card(g, clamp((t - T('L11%30')) / .4), 130, 415, 950, 540, 'ATAU MISTERI?', 76, { seed: 142, rot: 1 });
      card(g, clamp((t - T('L11%62')) / .4), 220, 570, 860, 660, 'TULIS DI KOMENTAR', 44, anton(RUST, 2, 4));
    });
  }
};

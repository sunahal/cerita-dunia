// "Mary Celeste": paper cut-out (engine/styles/paper.js, window.Paper).
//   hook    (L0-L1)   a cabin table, tea steaming under a lamp: then a red stamp slams "TIDAK ADA"
//   voyage  (L2-L3)   New York at dawn, the brigantine sails out; then the ten people line up against the sun
//   found   (L4-L5)   dusk Atlantic, the ghost ship adrift, another ship approaches; then the empty wheel turning
//   missing (L6-L7)   dashed ghosts of what vanished (lifeboat, sextant, papers); then the full barrels (6 bulan)
//   court   (L8)      Rock of Gibraltar; three theories on paper tags get struck out
//   theory  (L9)      alcohol barrels and vapour (a guess); then a lifeboat pulls away
//   vanish  (L10)     fog; the lifeboat and its ten heads fade out one by one
//   myth    (L11)     a magazine page, 1884; the steaming cup is stamped FIKSI
//   end     (L12-L13) the quiet ship in the fog, then the question to the audience
// Each scene is redrawn per frame inside live(); two-shot scenes switch on a line time. Everything is original paper art.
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

  // ================================================================ hook: the warm breakfast that never was
  {
    const sc = S.scene(world, 'hook', 'cut'), [a, b] = win('hook'), tS = T('L1%35');
    live('hook', sc.cam, (g, t) => {
      const w = shot(g, t, a, b, 540, 800, .08), lamp = .55 + .05 * Math.sin(t * 7) - .25 * clamp((t - tS) / .5), sk = 1 - clamp((t - tS) / .5);
      skyRect(w, [[0, '#2b1a14'], [1, '#120a0a']]);
      for (let x = -40; x < 1120; x += 120) E('rect', { x, y: -200, width: 5, height: 2320, fill: 'rgba(0,0,0,.28)' }, w);
      E('circle', { cx: 540, cy: 560, r: 208, fill: '#8a6a3a' }, w);                       // the porthole
      E('circle', { cx: 540, cy: 560, r: 182, fill: P.grad(w, 'rad', [[0, '#1d3560'], [1, '#08122a']]) }, w);
      E('circle', { cx: 610, cy: 500, r: 38, fill: '#f3efe0' }, w);
      const R = rng(3);
      for (let i = 0; i < 9; i++) { const rr = 40 + R() * 120, th = R() * 6.28; E('circle', { cx: f(540 + rr * Math.cos(th)), cy: f(560 + rr * Math.sin(th)), r: f(1 + R() * 1.6), fill: '#f6efd8', opacity: .8 }, w); }
      E('line', { x1: 850, y1: -200, x2: 850, y2: 400, stroke: '#3a2a1c', 'stroke-width': 5 }, w);   // the lamp
      P.glow(w, 850, 470, 520, WARM, lamp);
      P.layer(w, [[820, 430], [880, 430], [900, 490], [800, 490]], '#c9a050', { amp: 1, seed: 301, small: true });
      E('circle', { cx: 850, cy: 480, r: 20, fill: '#fff4c8' }, w);
      P.layer(w, rect(60, 1010, 1020, 1070), '#6a4326', { amp: 2, seed: 302, small: true, grad: [[0, '#7a5232'], [1, '#4a2e1a']] });
      P.layer(w, rect(100, 1070, 980, 1200), '#3a2214', { amp: 2, seed: 303, small: true });
      E('ellipse', { cx: 330, cy: 1006, rx: 120, ry: 20, fill: '#e8dcc0' }, w);
      E('ellipse', { cx: 330, cy: 990, rx: 56, ry: 26, fill: '#c98a4a' }, w);
      [[600, 0], [760, 1]].forEach(([cx, j]) => {
        P.layer(w, [[cx - 40, 930], [cx + 40, 930], [cx + 32, 1008], [cx - 32, 1008]], '#e8dcc0', { amp: 1, seed: 310 + j, small: true });
        E('path', { d: `M ${cx + 40} 950 q 36 6 30 34 q -4 14 -34 14`, fill: 'none', stroke: '#e8dcc0', 'stroke-width': 9 }, w);
        if (sk > 0) for (let m = 0; m < 3; m++) {
          let d = '';
          for (let s2 = 0; s2 <= 14; s2++) d += (s2 ? ' L ' : 'M ') + f(cx - 18 + m * 18 + 10 * Math.sin(s2 * .7 + t * 3 + m + j)) + ' ' + f(915 - s2 * 13);
          E('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: op(.5 * sk * (1 - m * .15)) }, w);
        }
      });
      band(w);
    });
    live('hook', sc.svg, (g, t) => {
      card(g, clamp(.7 + (t - a) / .35), 110, 215, 970, 400, 'MASIH HANGAT?', 96, { seed: 11 });
      stamp(g, clamp((t - tS) / .18), 540, 760, -8, 'TIDAK ADA', 118, 640, BLOOD);
    });
    S.impact(tS, 2);
    S.shake(tS, .4, 14);
  }

  // ================================================================ voyage: out of New York, ten people
  {
    const sc = S.scene(world, 'voyage', 'whip'), [a, b] = win('voyage'), T3 = T('L3');
    live('voyage', sc.cam, (g, t) => {
      const w = shot(g, t, a, b, 540, 800, .06);
      skyRect(w, [[0, '#f6d6a0'], [.45, '#e8956a'], [.7, '#8a5a78'], [1, '#2a1c34']]);
      if (t < T3) {
        P.glow(w, 780, 930, 520, '#ffd9a0', .85);
        E('circle', { cx: 780, cy: 930, r: 90, fill: '#fff0c8' }, w);
        const R = rng(8);
        for (let x = -20; x < 600; x += 56) {                                             // the skyline
          const h = 200 + R() * 380;
          P.layer(w, rect(x, 1090 - h, x + 52, 1110), '#2a1c34', { amp: 1, seed: 330 + Math.round(x / 56), small: true });
          for (let wy = 1090 - h + 24; wy < 1070; wy += 46) if (R() > .55) E('rect', { x: x + 12 + (R() > .5 ? 22 : 0), y: f(wy), width: 12, height: 16, fill: WARM, opacity: .8 }, w);
        }
        sea(w, t, 1090, 6, 50, ['#7a4a6a', '#5a3a62', '#44305a', '#2e2248'], 310);
        for (let i = 0; i < 7; i++) E('ellipse', { cx: f(780 + 6 * Math.sin(t * 2 + i)), cy: 1110 + i * 36, rx: f(110 - i * 10), ry: 6, fill: '#ffe2b0', opacity: op(.5 - .06 * i) }, w);
        brig(w, 520 + 240 * eio(S.prog(t, a, T3)), 1090 + 3 * Math.sin(t * 1.3), 1.15, { sail: '#f4e6c8', shade: '#d8bf92' });
      } else {                                                                            // the lineup against the sun
        P.glow(w, 540, 950, 760, '#ffd9a0', .8);
        E('circle', { cx: 540, cy: 920, r: 230, fill: '#fff0c8' }, w);
        P.layer(w, rect(-80, 1170, 1160, 1960), '#2a1c14', { amp: 3, seed: 340, grad: [[0, '#4a2e1a'], [1, '#1a0f0a']] });
        for (let x = 0; x < 1100; x += 130) E('line', { x1: x, y1: 1170, x2: x - 40, y2: 1960, stroke: '#12090a', 'stroke-width': 4 }, w);
        const edge = 'rgba(255,200,120,.55)', col = '#150f14';
        const crew = [['captain', 100, 2.5], ['woman', 215, 2.35], ['child', 300, 1.5]];
        for (let i = 0; i < 7; i++) crew.push(['man', 405 + i * 85, 2.4 - (i % 2) * .12]);
        crew.forEach(([kind, x, s], i) => {
          const k = clamp((t - T3 - .15 - i * .2) / .25);
          if (k > 0) person(w, x, 1195, s * back(k), kind, col, edge);
        });
      }
      band(w);
    });
    live('voyage', sc.svg, (g, t) => {
      if (t < T3) {
        card(g, clamp((t - T('L2%12')) / .4), 110, 215, 970, 400, 'NEW YORK', 110, { seed: 51 });
        card(g, clamp((t - T('L2%40')) / .4), 190, 430, 890, 520, '7 NOVEMBER 1872', 50, anton(RUST, 2, 3));
      } else card(g, clamp((t - T('L3%45')) / .4), 230, 215, 850, 400, '10 ORANG', 120, { seed: 52, fill: BLOOD });
    });
  }

  // ================================================================ found: adrift, and nobody at the wheel
  {
    const sc = S.scene(world, 'found', 'zoom'), [a, b] = win('found'), T5 = T('L5');
    live('found', sc.cam, (g, t) => {
      const w = shot(g, t, a, b, 540, 850, .08);
      if (t < T5) {
        skyRect(w, [[0, '#1a2236'], [.45, '#5a5a78'], [.62, '#c88a78'], [1, '#1a2236']]);
        P.glow(w, 300, 960, 460, '#ffb890', .5);
        sea(w, t, 1000, 7, 50, ['#34445e', '#2c3b54', '#24324a', '#1c2840'], 320);
        brig(w, 160 + 120 * eio(S.prog(t, a, T5)), 975, .5, { sail: '#e8dcc0', shade: '#bfae8a' });     // the other ship, approaching
        brig(w, 640, 1010 + 3 * Math.sin(t * 1.1), 1.4, { sail: '#b9b3a4', shade: '#8a8678', torn: true, tilt: -3 });
        bands(w, t, 940, 3, 70, 40, 14, 'rgba(210,215,230,.16)', 350, .25);
      } else {
        skyRect(w, [[0, '#141018'], [1, '#07060a']]);
        P.glow(w, 540, 860, 640, '#9ab0d0', .22);
        E('rect', { x: 70, y: -200, width: 34, height: 2000, fill: '#1a1210' }, w);
        E('rect', { x: 980, y: -200, width: 28, height: 2000, fill: '#1a1210' }, w);
        E('circle', { cx: 540, cy: 860, r: 220, fill: 'none', stroke: '#4a2e1a', 'stroke-width': 28 }, w);
        E('circle', { cx: 540, cy: 860, r: 196, fill: 'none', stroke: '#2a1a10', 'stroke-width': 6 }, w);
        for (let i = 0; i < 8; i++) {
          const th = i * Math.PI / 4 + t * .12, x2 = 540 + 290 * Math.cos(th), y2 = 860 + 290 * Math.sin(th);
          E('line', { x1: 540, y1: 860, x2: f(x2), y2: f(y2), stroke: '#4a2e1a', 'stroke-width': 20, 'stroke-linecap': 'round' }, w);
          E('circle', { cx: f(x2), cy: f(y2), r: 14, fill: '#6a4a2a' }, w);
        }
        E('circle', { cx: 540, cy: 860, r: 46, fill: '#6a4a2a' }, w);
        bands(w, t, 700, 4, 150, 60, 20, 'rgba(190,200,220,.12)', 360, .3);
      }
      band(w);
    });
    live('found', sc.svg, (g, t) => {
      if (t < T5) {
        card(g, clamp((t - T('L4%25')) / .4), 110, 215, 970, 400, 'DESEMBER 1872', 84, { seed: 61 });
        card(g, clamp((t - T('L4%60')) / .4), 250, 430, 830, 515, 'SAMUDRA ATLANTIK', 44, anton(RUST, 2, 4));
      } else card(g, clamp((t - T('L5%15')) / .4), 110, 215, 970, 345, 'TAK ADA SIAPA PUN', 72, { seed: 62 });
    });
  }

  // ================================================================ missing: what vanished, and what was still there
  {
    const sc = S.scene(world, 'missing', 'whip'), [a, b] = win('missing'), T7 = T('L7');
    live('missing', sc.cam, (g, t) => {
      const w = shot(g, t, a, b, 540, 800, .06);
      if (t < T7) {
        skyRect(w, [[0, '#101a24'], [1, '#080d14']]);
        for (let y = 560; y < 1200; y += 90) E('line', { x1: 0, y1: y, x2: 1080, y2: y, stroke: '#1a2634', 'stroke-width': 3 }, w);
        const k1 = clamp((t - T('L6%12')) / .3), k2 = clamp((t - T('L6%45')) / .3), k3 = clamp((t - T('L6%75')) / .3);
        ghost(w, BOAT.map(([x, y]) => [195 + x * 1.05, 790 + y * 2.2]), k1);
        const fan = [[540, 920]];
        for (let d = 215; d <= 325; d += 10) fan.push([540 + 190 * Math.cos(d * Math.PI / 180), 920 + 190 * Math.sin(d * Math.PI / 180)]);
        ghost(w, fan, k2);
        ghost(w, [[805, 690], [935, 690], [965, 720], [965, 900], [805, 900]], k3);
        if (k3 > 0) for (let y = 740; y < 880; y += 30) E('line', { x1: 825, y1: y, x2: 940, y2: y, stroke: '#d8c9a4', 'stroke-width': 3, opacity: op(k3 * .6) }, w);
      } else {
        skyRect(w, [[0, '#2a1a10'], [1, '#100905']]);
        P.glow(w, 540, 700, 760, WARM, .35 + .04 * Math.sin(t * 6));
        const cols = ['#7a4a2a', '#6a4326', '#8a5a34'];
        for (let i = 0; i < 5; i++) barrel(w, 190 + i * 175, 980, 160, 200, cols[i % 3], 440 + i);
        for (let i = 0; i < 4; i++) barrel(w, 275 + i * 175, 780, 160, 200, cols[(i + 1) % 3], 450 + i);
        for (let i = 0; i < 3; i++) barrel(w, 365 + i * 175, 580, 160, 200, cols[(i + 2) % 3], 460 + i);
      }
      band(w);
    });
    live('missing', sc.svg, (g, t) => {
      if (t < T7) {
        card(g, clamp((t - T('L6%5')) / .4), 130, 215, 950, 390, 'YANG HILANG', 100, { seed: 71, fill: BLOOD });
        card(g, clamp((t - T('L6%12')) / .3), 50, 960, 340, 1040, 'SEKOCI', 44, anton(RUST, -1, 4));
        card(g, clamp((t - T('L6%45')) / .3), 395, 960, 685, 1040, 'ALAT NAVIGASI', 40, anton(RUST, 1, 3));
        card(g, clamp((t - T('L6%75')) / .3), 740, 960, 1030, 1040, 'DOKUMEN', 44, anton(RUST, -1, 4));
      } else {
        card(g, clamp((t - T('L7%12')) / .4), 190, 215, 890, 440, '6 BULAN', 170, { seed: 72 });
        card(g, clamp((t - T('L7%45')) / .4), 300, 470, 780, 555, 'BEKAL MASIH UTUH', 44, anton(RUST, 2, 4));
      }
    });
  }

  // ================================================================ court: three theories, struck out
  {
    const sc = S.scene(world, 'court', 'cut'), [a] = win('court');
    live('court', sc.cam, (g, t) => {
      const w = shot(g, t, a, a + 6, 540, 900, .05);
      skyRect(w, [[0, '#1a2236'], [.5, '#6a5a78'], [.75, '#c88a78'], [1, '#1a2236']]);
      stars(w, 21, 40, 500);
      P.layer(w, [[-100, 1300], [-100, 1080], [100, 1010], [260, 900], [420, 780], [520, 760], [600, 800], [760, 930], [940, 1010], [1180, 1080], [1180, 1300]], '#1a1420', { amp: 3, seed: 370, grad: [[0, '#3a2a3a'], [1, '#12090f']] });
      sea(w, t, 1180, 3, 60, ['#2a2c48', '#20233c', '#181b30'], 380);
      band(w);
    });
    live('court', sc.svg, (g, t) => {
      card(g, clamp((t - T('L8')) / .4), 110, 215, 970, 390, 'GIBRALTAR', 110, { seed: 81 });
      const rows = [['PEMBERONTAKAN', 430, 'L8%12', 'L8%55'], ['PEMBAJAKAN', 545, 'L8%27', 'L8%68'], ['PENIPUAN ASURANSI', 660, 'L8%42', 'L8%80']];
      rows.forEach(([txt, y, tin, tstrike], i) => {
        card(g, clamp((t - T(tin)) / .35), 140, y, 940, y + 90, txt, 58, { seed: 82 + i, rot: 0 });
        const ks = clamp((t - T(tstrike)) / .25);
        if (ks > 0) E('line', { x1: 170, y1: y + 46, x2: f(170 + 740 * eout(ks)), y2: y + 42, stroke: BLOOD, 'stroke-width': 13, 'stroke-linecap': 'round' }, g);
      });
    });
  }

  // ================================================================ theory: alcohol vapour (a guess), then the lifeboat
  {
    const sc = S.scene(world, 'theory', 'cut'), [a, b] = win('theory'), TB = T('L9%52');
    live('theory', sc.cam, (g, t) => {
      const w = shot(g, t, a, b, 540, 800, .06);
      if (t < TB) {
        skyRect(w, [[0, '#0e1a1a'], [1, '#07100f']]);
        P.glow(w, 930, 700, 260, EMBER, .5 + .1 * Math.sin(t * 9));
        E('circle', { cx: 930, cy: 700, r: 16, fill: '#ffe0a0' }, w);
        const cols = ['#7a4a2a', '#6a4326', '#8a5a34'];
        for (let i = 0; i < 3; i++) barrel(w, 330 + i * 210, 870, 220, 280, cols[i], 470 + i);
        for (let i = 0; i < 2; i++) barrel(w, 435 + i * 210, 590, 220, 280, cols[(i + 1) % 3], 480 + i);
        for (let i = 0; i < 5; i++) {                                             // the vapour
          const bx = 330 + (i % 3) * 210 + (i > 2 ? 105 : 0), by = i > 2 ? 590 : 870;
          let d = '';
          for (let s2 = 0; s2 <= 16; s2++) d += (s2 ? ' L ' : 'M ') + f(bx + 22 * Math.sin(s2 * .55 + t * 2 + i)) + ' ' + f(by - 6 - s2 * 17);
          E('path', { d, fill: 'none', stroke: 'rgba(200,235,170,.5)', 'stroke-width': 14, 'stroke-linecap': 'round', opacity: .8 }, w);
        }
      } else {
        skyRect(w, [[0, '#1a2236'], [.45, '#6a4a6a'], [.62, '#c88a78'], [1, '#1a2236']]);
        P.glow(w, 700, 980, 460, '#ffb890', .5);
        sea(w, t, 1000, 7, 50, ['#34445e', '#2c3b54', '#24324a', '#1c2840'], 390);
        brig(w, 300, 1010 + 3 * Math.sin(t * 1.1), 1.3, { sail: '#b9b3a4', shade: '#8a8678', torn: true, lit: .8 });
        const bx = 660 + 140 * eio(S.prog(t, TB, b)), by = 1050 + 4 * Math.sin(t * 1.7);
        lifeboat(w, bx, by, .9, '#120c12');
        for (let i = 0; i < 5; i++) E('circle', { cx: f(bx - 80 + i * 40), cy: f(by - 46), r: 13, fill: '#120c12' }, w);
      }
      band(w);
    });
    live('theory', sc.svg, (g, t) => {
      card(g, clamp((t - T('L9%5')) / .35), 380, 215, 700, 290, 'DUGAAN', 44, anton(RUST, 2, 6));
      card(g, clamp((t - T('L9%14')) / .4), 110, 320, 970, 420, '1.700 TONG ALKOHOL', 62, { seed: 91, rot: -1 });
    });
  }

  // ================================================================ vanish: the lifeboat that was never found
  {
    const sc = S.scene(world, 'vanish', 'cut'), [a, b] = win('vanish'), T0 = T('L10%48');
    live('vanish', sc.cam, (g, t) => {
      const w = shot(g, t, a, b, 540, 900, .1);
      skyRect(w, [[0, '#2a3448'], [.5, '#6a7a90'], [1, '#aab4c0']]);
      sea(w, t, 1020, 6, 50, ['#4a5a74', '#44546e', '#3c4b64', '#34425a'], 400);
      const fadeBoat = 1 - clamp((t - T('L10%82')) / .8), bx = 540 + 30 * Math.sin(t * .4), by = 1030 + 4 * Math.sin(t * 1.3);
      const grp = E('g', { opacity: op(fadeBoat) }, w);
      lifeboat(grp, bx, by, 1.5, '#161018');
      for (let i = 0; i < 10; i++) {
        const k = 1 - clamp((t - T0 - i * .22) / .5);
        if (k > 0) { const hx = bx - 150 + i * 33; E('circle', { cx: f(hx), cy: f(by - 62), r: 14, fill: '#161018', opacity: op(k) }, grp); P.layer(grp, [[hx - 14, by - 40], [hx - 12, by - 52], [hx + 12, by - 52], [hx + 14, by - 40]], '#161018', { amp: .6, seed: 490 + i, small: true, shadow: false }); }
      }
      bands(w, t, 760, 5, 120, 70, 24, 'rgba(225,230,238,.22)', 410, .22);
      band(w);
    });
    live('vanish', sc.svg, (g, t) => card(g, clamp((t - T('L10%5')) / .4), 110, 215, 970, 330, 'TAK PERNAH DITEMUKAN', 62, { seed: 101 }));
  }

  // ================================================================ myth: the breakfast belongs to a story
  {
    const sc = S.scene(world, 'myth', 'zoom'), [a, b] = win('myth'), tS = T('L11%48');
    live('myth', sc.cam, (g, t) => {
      const w = shot(g, t, a, b, 540, 760, .06), sk = 1 - clamp((t - tS) / .5);
      skyRect(w, [[0, '#3a2214'], [1, '#170d08']]);
      for (let x = -40; x < 1120; x += 110) E('rect', { x, y: -200, width: 5, height: 2320, fill: 'rgba(0,0,0,.25)' }, w);
      P.layer(w, rect(150, 260, 930, 1160), '#efe2c6', { amp: 4, seed: 500, grad: CREAM });
      P.word(w, 540, 380, 'THE CORNHILL MAGAZINE', 50, INK, { shadow: false });
      P.word(w, 540, 450, 'JANUARI 1884', 44, RUST, { shadow: false, font: 'Anton', weight: 400, ls: 5 });
      E('line', { x1: 220, y1: 485, x2: 860, y2: 485, stroke: INK, 'stroke-width': 4 }, w);
      E('ellipse', { cx: 540, cy: 840, rx: 130, ry: 20, fill: '#d8c9a4' }, w);                  // the cup from the legend
      P.layer(w, [[498, 740], [582, 740], [574, 828], [506, 828]], '#fffaf0', { amp: 1, seed: 501, small: true, edge: 'rgba(0,0,0,.2)' });
      E('path', { d: 'M 582 758 q 36 6 30 36 q -4 14 -34 14', fill: 'none', stroke: '#fffaf0', 'stroke-width': 9 }, w);
      if (sk > 0) for (let m = 0; m < 3; m++) {
        let d = '';
        for (let s2 = 0; s2 <= 12; s2++) d += (s2 ? ' L ' : 'M ') + f(522 + m * 18 + 9 * Math.sin(s2 * .7 + t * 3 + m)) + ' ' + f(725 - s2 * 13);
        E('path', { d, fill: 'none', stroke: '#b9ad90', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: op(.7 * sk) }, w);
      }
      for (let i = 0; i < 6; i++) E('rect', { x: 230, y: 940 + i * 32, width: i % 3 === 2 ? 380 : 620, height: 10, rx: 5, fill: '#cbbd9a' }, w);
      band(w);
    });
    live('myth', sc.svg, (g, t) => {
      stamp(g, clamp((t - tS) / .18), 540, 730, -12, 'FIKSI', 150, 480, BLOOD);
      card(g, clamp((t - T('L11%72')) / .4), 130, 215, 950, 310, 'ARTHUR CONAN DOYLE', 52, { seed: 111, rot: 2 });
    });
    S.impact(tS, 2);
    S.shake(tS, .4, 14);
  }

  // ================================================================ end: the quiet ship, then the question
  {
    const sc = S.scene(world, 'end', 'zoom'), [a, b] = win('end'), A13 = T('L13');
    live('end', sc.cam, (g, t) => {
      const w = shot(g, t, a, b, 540, 900, .08);
      skyRect(w, [[0, '#040813'], [.4, '#0e2144'], [.56, '#2a5278'], [1, '#07101f']]);
      stars(w, 4, 110, 880);
      P.glow(w, 230, 340, 230, '#cfe2ff', .4);
      E('circle', { cx: 230, cy: 340, r: 48, fill: '#f3efe0' }, w);
      sea(w, t, 1030, 6, 52, ['#1d3560', '#18305a', '#132850', '#0f2044'], 40);
      brig(w, 600, 1040 + 4 * Math.sin(t * 1.2), 1.1, { sail: '#9aa0ae', shade: '#6a7080', torn: true, tilt: -2, lit: .55 + .15 * Math.sin(t * 6) });
      bands(w, t, 900, 4, 90, 50, 18, 'rgba(180,195,220,.12)', 420, .25);
      band(w);
    });
    live('end', sc.svg, (g, t) => {
      if (t < A13) {
        card(g, clamp((t - a - .1) / .35), 130, 215, 950, 340, 'FAKTA ASLINYA', 84, { seed: 121 });
        card(g, clamp((t - a - .5) / .4), 170, 365, 910, 555, 'MISTERIUS', 120, { seed: 122, fill: BLOOD, rot: -1 });
      } else {
        card(g, clamp((t - A13) / .4), 130, 250, 950, 430, 'MENURUTMU?', 120, { seed: 123 });
        card(g, clamp((t - T('L13%55')) / .4), 220, 460, 860, 550, 'TULIS DI KOMENTAR', 42, anton(RUST, 2, 4));
      }
    });
  }
};

// "Krakatau 1883": paper cut-out style (engine/styles/paper.js, window.Paper).
//   hook    (L0-L1)   night sea, "4.800 KM", sound rings arrive, a ship fires a flash (they thought: cannon)
//   warning (L2-L3)   the volcano smoulders, the smoke column grows, the sky darkens (Mei 1883)
//   blast   (L4)      date and time cards, then the explosion, plume and shock ring
//   reach   (L5-L6)   a paper ruler: the sound ring reaches Batavia, then Perth
//   tsunami (L7)      a paper wave rises over a small village; lanterns for 36.000+ lives
//   wave    (L8-L10)  the globe: audible rings fade, the pressure wave circles the planet, a barograph trace
//   sky     (L11)     ash bands and a blood-red sunset
//   scream  (L12)     a lone silhouette on a pier under a wavy red sky ("dugaan": a guess by some researchers)
//   end     (L13-L14) the rings return to the quiet sea of the opening; question to the audience
// Every scene is a stack of paper layers; moving things are redrawn each frame by live(). All times are keyed to lines.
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
  const dots = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  // a paper card with a word on it, popping in with a small overshoot (k 0..1)
  function card(g, k, x0, y0, x1, y1, text, size, o = {}) {
    if (k <= 0) return;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, s = back(k);
    const grp = E('g', { transform: `translate(${cx} ${cy}) rotate(${o.rot ?? -2}) scale(${s.toFixed(3)}) translate(${-cx} ${-cy})` }, g);
    P.layer(grp, rect(x0, y0, x1, y1), '#efe2c6', { amp: 3.5, seed: o.seed ?? 9, grad: CREAM });
    P.word(grp, cx, cy + size * .36, text, size, o.fill || INK, { shadow: false, italic: o.italic, font: o.font, weight: o.weight, ls: o.ls });
  }
  const anton = (fill, rot = 2, ls = 3) => ({ font: 'Anton', weight: 400, ls, fill, rot });
  // the caption zone: a soft dark band so the words always read
  const band = g => E('rect', { y: 1220, width: 1080, height: 700, fill: P.grad(g, 'lin', [[0, '#05070f', 0], [.35, '#05070f', .7], [1, '#05070f', .92]]) }, g);
  // sea: wavy paper strips from y0 down, rocking with t
  function sea(g, t, y0, rows, gap, cols, seed) {
    for (let i = 0; i < rows; i++) {
      const y = y0 + i * gap, ph = i * 1.3;
      P.layer(g, P.ridge(-80, 1160, 1960, x => y + 7 * Math.sin(x / 80 + t * 1.3 + ph) + 4 * Math.sin(x / 31 - t * .8), 40),
        cols[i % cols.length], { amp: 2.5, seed: seed + i, small: true, edge: 'rgba(200,220,255,.18)' });
    }
  }
  const skyRect = (g, stops) => E('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: P.grad(g, 'lin', stops) }, g);
  const stars = (g, seed, n, h) => { const R = rng(seed); for (let i = 0; i < n; i++) E('circle', { cx: f(R() * 1080), cy: f(R() * h), r: f(.8 + R() * 2.2), fill: '#f6efd8', opacity: f(.2 + R() * .6) }, g); };
  const cam = (L, depths, id, cx, cy, amt, pan) => { const [a, b] = win(id); S.ups.push(t => { if (t >= a && t < b) P.camera(L.map((g, i) => [g, depths[i]]), eio(S.prog(t, a, b)), cx, cy, amt, pan); }); };
  // a small sailing ship in silhouette, origin on the waterline
  function ship(g, x, y, s) {
    const grp = E('g', { transform: `translate(${f(x)} ${f(y)}) scale(${s})` }, g);
    P.layer(grp, [[-70, -4], [70, -4], [48, 30], [-48, 30]], '#05080f', { amp: 1.2, seed: 77, small: true, edge: 'rgba(255,217,122,.25)' });
    E('rect', { x: -3, y: -120, width: 6, height: 118, fill: '#05080f' }, grp);
    P.layer(grp, [[6, -112], [58, -26], [6, -26]], '#0b1325', { amp: 1, seed: 78, small: true });
    P.layer(grp, [[-6, -96], [-44, -30], [-6, -30]], '#0b1325', { amp: 1, seed: 79, small: true });
  }
  // the volcano cone (static paper), crater at (540, 640)
  const CONE = [[100, 1130], [300, 930], [420, 780], [470, 672], [505, 640], [575, 640], [610, 672], [660, 780], [780, 930], [980, 1130]];

  // ================================================================ hook: 4.800 KM
  {
    const sc = S.scene(world, 'hook', 'cut'), [a] = win('hook'), tf = T('L1%45');
    const L = ['sky', 'far', 'seaB', 'ship', 'near'].map(() => E('g', {}, sc.cam));
    const [skyL, far, seaB, shipL, near] = L;
    skyRect(skyL, [[0, '#040813'], [.4, '#0e2144'], [.56, '#2a5278'], [1, '#07101f']]);
    stars(skyL, 4, 110, 880);
    P.glow(skyL, 230, 340, 230, '#cfe2ff', .4);
    E('circle', { cx: 230, cy: 340, r: 48, fill: '#f3efe0' }, skyL);
    P.layer(far, P.ridge(-120, 1200, 1120, x => 990 - 130 * Math.exp(-(((x - 860) / 150) ** 2)) - 45 * Math.exp(-(((x - 990) / 90) ** 2)), 24),
      '#0c1a30', { amp: 3, seed: 31, grad: [[0, '#1a2f52'], [1, '#07101f']] });
    live('hook', seaB, (g, t) => {
      sea(g, t, 1030, 6, 52, ['#1d3560', '#18305a', '#132850', '#0f2044'], 40);
      // the sound arrives from the left, ring after ring
      for (let i = 0; i < 4; i++) {
        const ph = ((t - a) * .42 + i / 4) % 1, r = 260 + 1100 * ph;
        E('circle', { cx: -160, cy: 1010, r: f(r), fill: 'none', stroke: '#bfe0ff', 'stroke-width': f(7 * (1 - ph) + 1), opacity: op(.5 * (1 - ph)) }, g);
      }
    });
    live('hook', shipL, (g, t) => {
      const x = 330, y = 1048 + 4 * Math.sin(t * 1.3), k = clamp((t - tf) / .7);
      ship(g, x, y, 1);
      if (t >= tf) {                                   // the "cannon" flash and its smoke
        P.glow(g, x + 66, y - 10, 260 * (1 - .4 * k), WARM, .95 * (1 - k));
        for (let i = 0; i < 5; i++) E('circle', { cx: f(x + 70 + i * 22 * k), cy: f(y - 12 - i * 10 * k), r: f(10 + 26 * k + i * 4), fill: '#8a8fa3', opacity: op(.55 * (1 - k)) }, g);
      }
    });
    live('hook', near, (g, t) => sea(g, t, 1300, 3, 70, ['#0e1a38', '#0b1530', '#081026'], 60));
    P.layer(near, [[-80, 1960], [-80, 1420], [120, 1390], [300, 1460], [420, 1960]], '#070b16', { amp: 6, seed: 71 });
    band(near);
    cam(L, [6, 4, 2.6, 1.8, 1], 'hook', 700, 800, .1, [-20, 10]);
    live('hook', sc.svg, (g, t) => {
      card(g, clamp(.7 + (t - a) / .35), 110, 215, 970, 430, '4.800 KM', 128, { seed: 11 });
      card(g, clamp((t - T('L1')) / .35), 250, 465, 830, 555, 'PULAU RODRIGUES', 46, anton(RUST, 2, 3));
    });
    S.shake('L1%45', .35, 8);
  }

  // ================================================================ warning: the volcano wakes
  {
    const sc = S.scene(world, 'warning', 'zoom'), [a, b] = win('warning');
    const L = ['sky', 'vol', 'seaB', 'near'].map(() => E('g', {}, sc.cam));
    const [skyL, vol, seaB, near] = L;
    skyRect(skyL, [[0, '#070a16'], [.5, '#3b2340'], [.72, '#8a4a44'], [1, '#12091a']]);
    stars(skyL, 6, 50, 560);
    P.layer(vol, CONE, '#2a1a24', { amp: 3, seed: 41, grad: [[0, '#5a3236'], [1, '#150c14']] });
    live('warning', vol, (g, t) => {
      const k = S.prog(t, a, b), fl = .9 + .1 * Math.sin(t * 11);
      P.glow(g, 540, 650, 260 + 160 * k, EMBER, (.5 + .4 * k) * fl);
      P.glow(g, 540, 650, 90, '#ffe0a0', .9 * fl);
      for (const d of ['M 520 650 L 500 760 L 470 850', 'M 560 650 L 585 770 L 620 880'])
        E('path', { d, stroke: EMBER, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', opacity: op(.6 * fl) }, g);
      const N = 16, R = rng(5);                         // the smoke column rises and widens
      for (let i = 0; i < N; i++) {
        const age = ((t - a) * (.28 + .2 * k) + i / N) % 1, dr = R() - .5;
        const y = 640 - age * (500 + 300 * k), x = 540 + dr * 140 * age + 60 * Math.sin(age * 4 + i), r = 40 + age * (110 + 90 * k);
        E('circle', { cx: f(x), cy: f(y), r: f(r), fill: '#2b2531', opacity: op((1 - age) * .8), filter: P.blurFilter(g, 7) }, g);
      }
    });
    live('warning', seaB, (g, t) => {
      E('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: '#05060c', opacity: op(.08 + .5 * S.prog(t, a, b)) }, g);   // the sky darkens
      sea(g, t, 1120, 5, 56, ['#2a2540', '#231f38', '#1c1830', '#151128'], 80);
    });
    P.layer(near, [[-80, 1960], [-80, 1480], [200, 1440], [420, 1960]], '#070a14', { amp: 6, seed: 81 });
    P.layer(near, [[700, 1960], [900, 1450], [1160, 1420], [1160, 1960]], '#070a14', { amp: 6, seed: 82 });
    band(near);
    cam(L, [5, 3, 1.6, 1], 'warning', 540, 800, .1, [0, 20]);
    live('warning', sc.svg, (g, t) => {
      card(g, clamp((t - T('L2%30')) / .45), 130, 215, 950, 410, 'KRAKATAU', 112, { seed: 13 });
      card(g, clamp((t - T('L3')) / .4), 200, 445, 880, 575, 'MEI 1883', 84, { seed: 14, rot: 2, fill: RUST });
    });
  }

  // ================================================================ blast: 27 Agustus, 10.02
  {
    const sc = S.scene(world, 'blast', 'cut'), [a] = win('blast'), E0 = T('L4%72'), CX = 540, CY = 650;
    const L = ['sky', 'vol', 'plume', 'seaB', 'near'].map(() => E('g', {}, sc.cam));
    const [skyL, vol, plume, seaB, near] = L;
    skyRect(skyL, [[0, '#070a16'], [.5, '#3b2340'], [.72, '#8a4a44'], [1, '#12091a']]);
    stars(skyL, 12, 40, 500);
    P.layer(vol, CONE, '#2a1a24', { amp: 3, seed: 41, grad: [[0, '#5a3236'], [1, '#150c14']] });
    live('blast', plume, (g, t) => {
      const pre = clamp((t - a) / (E0 - a)), ex = clamp((t - E0) / 1.8), e = eout(ex), fl = .9 + .1 * Math.sin(t * 13);
      P.glow(g, CX, CY, 260 + 260 * pre + 700 * e, EMBER, (.45 + .4 * pre) * fl);
      P.glow(g, CX, CY, 110 + 240 * e, '#ffe9b0', .8 * fl);
      if (t >= E0) {
        const blur = P.blurFilter(g, 9);
        for (let i = 0; i < 14; i++) {                 // the stem of the plume
          const u = i / 13, y = CY - 90 - u * 1000 * e, x = CX + 28 * Math.sin(i * 1.7 + t * 2), r = (70 + 40 * u) * (.3 + .7 * e);
          E('circle', { cx: f(x), cy: f(y), r: f(r), fill: '#2b2531', opacity: op(.92), filter: blur }, g);
          E('circle', { cx: f(x - 10), cy: f(y + 12), r: f(r * .6), fill: EMBER, opacity: op((1 - u) * .45), filter: blur }, g);
        }
        const yc = CY - 1000 * e - 40;                 // the canopy spreads at the top
        for (let j = 0; j < 10; j++) {
          const d = Math.abs(j - 4.5) / 4.5;
          E('circle', { cx: f(CX + (j - 4.5) * 74 * e), cy: f(yc + 90 * d * d), r: f((120 - 30 * d) * (.3 + .7 * e)), fill: '#332b38', opacity: op(.95), filter: blur }, g);
        }
        const p = clamp((t - E0) / 1.3);               // the shock ring
        E('circle', { cx: CX, cy: CY, r: f(1500 * eout(p)), fill: 'none', stroke: '#fff3d0', 'stroke-width': f(16 * (1 - p) + 2), opacity: op(.8 * (1 - p)) }, g);
      }
    });
    live('blast', seaB, (g, t) => sea(g, t, 1120, 5, 56, ['#3a2540', '#2e1f38', '#241830', '#1a1128'], 90));
    P.layer(near, [[-80, 1960], [-80, 1480], [200, 1440], [420, 1960]], '#070a14', { amp: 6, seed: 81 });
    P.layer(near, [[700, 1960], [900, 1450], [1160, 1420], [1160, 1960]], '#070a14', { amp: 6, seed: 82 });
    band(near);
    cam(L, [5, 3, 2, 1.6, 1], 'blast', 540, 700, .08, [0, 10]);
    live('blast', sc.svg, (g, t) => {
      const out = 1 - clamp((t - (E0 + 1.2)) / .3);
      card(g, Math.min(clamp((t - T('L4%8')) / .4), out), 120, 215, 960, 330, '27 AGUSTUS 1883', 64, { seed: 15 });
      card(g, Math.min(clamp((t - T('L4%36')) / .4), out), 230, 360, 850, 580, '10.02', 190, { seed: 16, rot: -2, fill: BLOOD });
    });
    S.impact(E0, 3);
    S.shake(E0, .9, 26);
    S.flashAt(E0 + .14, .8, .45);
  }

  // ================================================================ reach: Batavia, then Perth
  {
    const sc = S.scene(world, 'reach', 'whip'), T5 = T('L5'), T6 = T('L6'), X0 = 170, Y = 900;
    const L = ['bg', 'map'].map(() => E('g', {}, sc.cam));
    skyRect(L[0], [[0, '#08121f'], [1, '#0c2236']]);
    for (let x = 0; x <= 1080; x += 90) E('line', { x1: x, y1: -100, x2: x, y2: 2000, stroke: '#16324a', 'stroke-width': 2, opacity: .6 }, L[0]);
    for (let y = 0; y <= 1920; y += 90) E('line', { x1: -100, y1: y, x2: 1200, y2: y, stroke: '#16324a', 'stroke-width': 2, opacity: .6 }, L[0]);
    const pin = (g, t, x, at) => {                      // a paper pin that lights up (and rattles) when the sound arrives
      const k = clamp((t - at) / .3);
      if (k <= 0) { E('circle', { cx: x, cy: Y, r: 10, fill: '#3b4a60' }, g); return; }
      const jx = t - at < .9 ? 4 * Math.sin(t * 50) : 0;
      P.glow(g, x, Y, 90 * k, WARM, .7);
      E('circle', { cx: f(x + jx), cy: Y, r: f(16 * back(k)), fill: '#fff6dc', stroke: RUST, 'stroke-width': 5 }, g);
    };
    live('reach', L[1], (g, t) => {
      P.layer(g, rect(90, Y - 12, 990, Y + 12), '#d8c9a4', { amp: 1.5, seed: 61, small: true });
      for (let x = 140; x <= 980; x += 60) E('rect', { x: x - 1.5, y: Y - 24, width: 3, height: 12, fill: '#d8c9a4' }, g);
      const r = t < T6 ? 130 * eout(clamp((t - T5) / 1.4)) : 130 + 400 * eout(clamp((t - T6) / 1.7));
      for (let i = 0; i < 3; i++) {
        const rr = r - i * 30;
        if (rr > 4) E('circle', { cx: X0, cy: Y, r: f(rr), fill: 'none', stroke: WARM, 'stroke-width': f(7 - i * 2), opacity: op(.8 - i * .22) }, g);
      }
      P.glow(g, X0, Y, 120, EMBER, .8);
      P.layer(g, [[X0 - 50, Y + 2], [X0 - 14, Y - 60], [X0 + 14, Y - 60], [X0 + 50, Y + 2]], '#3a2228', { amp: 1.5, seed: 62, small: true, edge: 'rgba(255,140,80,.5)' });
      pin(g, t, 300, T5 + .8);
      pin(g, t, 700, T6 + 1.0);
    });
    cam(L, [3, 1], 'reach', 540, 900, .06, [0, 0]);
    live('reach', sc.svg, (g, t) => {
      const k5 = clamp((t - T5 - .2) / .4), k6 = clamp((t - T6 - .2) / .4);
      card(g, k5, 130, 690, 480, 770, 'BATAVIA', 54, { seed: 63, rot: -2 });
      card(g, k5, 150, 560, 460, 670, '160 KM', 84, anton(RUST, 2, 2));
      card(g, k6, 520, 1010, 900, 1090, 'PERTH', 54, { seed: 65, rot: 2 });
      card(g, k6, 500, 1110, 900, 1220, '3.110 KM', 84, anton(RUST, -2, 2));
    });
  }

  // ================================================================ tsunami: a wave, a village, 36.000+
  {
    const sc = S.scene(world, 'tsunami', 'cut'), [a] = win('tsunami'), W0 = a + .15, T2 = T('L7%48');
    const L = ['sky', 'land', 'wave'].map(() => E('g', {}, sc.cam));
    skyRect(L[0], [[0, '#070a14'], [.5, '#262c42'], [.7, '#4a4a5c'], [1, '#0a0d18']]);
    const hill = x => 1020 + .05 * x - 60 * Math.exp(-(((x - 200) / 260) ** 2));
    P.layer(L[1], P.ridge(-120, 1200, 1500, hill, 24), '#1c2238', { amp: 3, seed: 111, grad: [[0, '#2a3050'], [1, '#0d1220']] });
    const houses = [];
    for (let i = 0; i < 9; i++) {
      const x = 50 + i * 105, w = 66, h = 44 + (i * 11) % 22, y = hill(x) + 6;
      P.layer(L[1], [[x, y], [x, y - h], [x + w / 2, y - h - 30], [x + w, y - h], [x + w, y]], '#34395a', { amp: 1.4, seed: 120 + i, small: true, grad: [[0, '#3f466c'], [1, '#262b48']] });
      houses.push([x + w / 2 - 7, y - h + 12]);
    }
    live('tsunami', L[1], (g, t) => {
      const lit = 1 - clamp((t - W0 - .5) / .6);
      if (lit > 0) houses.forEach(([x, y]) => { E('rect', { x, y, width: 14, height: 18, fill: '#ffd98a', opacity: op(lit) }, g); P.glow(g, x + 7, y + 9, 34, WARM, .5 * lit); });
    });
    live('tsunami', L[2], (g, t) => {
      const rise = eout(clamp((t - W0) / 1.7)), base = 1350 - 460 * rise;
      const cols = ['#2f4a6e', '#27405f', '#1f344f', '#16263c'];
      for (let i = 3; i >= 0; i--) {
        const y0 = base + i * 70, ph = i * 1.1;
        P.layer(g, P.ridge(-80, 1160, 1960, x => y0 - 70 * rise * Math.sin(x / 210 + t * 1.2 + ph) * (i === 0 ? 1.4 : 1) - 18 * Math.sin(x / 47 - t * 1.6), 36),
          cols[i], { amp: 2.5, seed: 150 + i, small: true, edge: i === 0 ? 'rgba(235,242,252,.8)' : 'rgba(200,220,255,.2)', ew: i === 0 ? 5 : 2.5 });
      }
      const n = Math.round(46 * clamp((t - T2) / 1.2));     // lanterns rise for the lost
      if (n > 0) { P.glow(g, 540, 700, 520, WARM, .12 * clamp((t - T2) / 1.2)); P.dust(g, t, n, [80, 450, 920, 750], WARM, 9, { up: 34, op: .8, size: 3.2 }); }
      band(g);
    });
    cam(L, [4, 2, 1], 'tsunami', 540, 900, .07, [0, 0]);
    live('tsunami', sc.svg, (g, t) => {
      const k = clamp((t - T('L7%45')) / .4);
      card(g, k, 150, 225, 930, 420, `${dots(36000 * eio(clamp((t - T2) / 1.3)))}+`, 120, { seed: 17, fill: '#3a2f48' });
      card(g, k, 380, 445, 700, 525, 'JIWA', 50, anton(RUST, 2, 6));
    });
  }

  // ================================================================ wave: the sound you cannot hear goes round the Earth
  {
    const sc = S.scene(world, 'wave', 'zoom'), [a] = win('wave');
    const A8e = T('L8e'), A9 = T('L9'), A10 = T('L10'), A10e = T('L10e');
    const L = ['bg', 'globe', 'fx'].map(() => E('g', {}, sc.cam));
    skyRect(L[0], [[0, '#04060f'], [1, '#0b1330']]);
    stars(L[0], 9, 130, 1900);
    const CX = 540, CY = 700, R = 230, SX = CX + 112, SY = CY + 58;
    const disc = [];
    for (let i = 0; i < 56; i++) { const th = i / 56 * Math.PI * 2; disc.push([CX + R * Math.cos(th), CY + R * Math.sin(th)]); }
    P.layer(L[1], disc, '#1d4a80', { amp: 2, seed: 91, step: 18, grad: [[0, '#4a8ac8'], [.6, '#1d4a80'], [1, '#0b2347']] });
    const land = [
      [[-110, -80], [-40, -100], [10, -60], [0, 0], [-30, 80], [-70, 60], [-100, -10]],
      [[40, -120], [130, -100], [170, -30], [110, -10], [60, -50]],
      [[100, 60], [170, 50], [180, 100], [120, 110]]];
    land.forEach((pts, i) => P.layer(L[1], pts.map(([x, y]) => [CX + x, CY + y]), '#5f8a5c', { amp: 2, seed: 92 + i, small: true, grad: [[0, '#6f9a68'], [1, '#4a7450']] }));
    live('wave', L[2], (g, t) => {
      const fl = .9 + .1 * Math.sin(t * 9);
      P.glow(g, SX, SY, 70, EMBER, .9 * fl);
      E('circle', { cx: SX, cy: SY, r: 7, fill: '#fff0c0' }, g);
      if (t < A9) {                                           // the audible sound fades out
        const p8 = clamp((t - a) / (A8e - a));
        for (let i = 0; i < 3; i++) {
          const ph = ((t - a) * .55 + i / 3) % 1;
          E('circle', { cx: SX, cy: SY, r: f(20 + 330 * ph), fill: 'none', stroke: WARM, 'stroke-width': f(5 * (1 - ph) + 1), opacity: op((1 - ph) * .8 * (1 - p8)) }, g);
        }
      } else {                                                // the pressure wave circles the planet, again and again
        const p = S.prog(t, A9, A10e), laps = 3.5, RO = R + 72, a0 = Math.atan2(SY - CY, SX - CX), ang = a0 + Math.PI * 2 * laps * p;
        E('circle', { cx: CX, cy: CY, r: RO, fill: 'none', stroke: '#3a5a8a', 'stroke-width': 3, 'stroke-dasharray': '10 12', opacity: .7 }, g);
        for (let j = 30; j >= 0; j--) {
          const aj = ang - j * .06;
          E('circle', { cx: f(CX + RO * Math.cos(aj)), cy: f(CY + RO * Math.sin(aj)), r: f(Math.max(2, 12 - j * .33)), fill: WARM, opacity: op((1 - j / 30) * .7) }, g);
        }
        P.glow(g, CX + RO * Math.cos(ang), CY + RO * Math.sin(ang), 60, WARM, .9);
      }
      const kk = clamp((t - (A10 - .2)) / .3);                // the barograph strip: spikes come back for days
      if (kk > 0) {
        P.layer(g, rect(80, 1030, 1000, 1240), '#e9dcc0', { amp: 2, seed: 95, small: true, grad: [[0, '#efe3c8'], [1, '#d8c9a4']] });
        for (let x = 120; x <= 960; x += 60) E('line', { x1: x, y1: 1050, x2: x, y2: 1220, stroke: '#c9b88e', 'stroke-width': 2 }, g);
        const p10 = S.prog(t, A10, A10e), xe = 120 + 840 * p10, SP = [.12, .34, .56, .78], AM = [110, 80, 56, 38];
        let d = '';
        for (let x = 120; x <= xe; x += 4) {
          const u = (x - 120) / 840;
          let y = 1150;
          SP.forEach((s, j) => { y -= AM[j] * Math.exp(-(((u - s) / .02) ** 2)); });
          y += 3 * Math.sin(x / 9);
          d += (d ? ' L ' : 'M ') + f(x) + ' ' + f(y);
        }
        if (d) E('path', { d, fill: 'none', stroke: '#2a2030', 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: op(kk) }, g);
      }
    });
    cam(L, [3, 1.6, 1], 'wave', 540, 700, .06, [0, 0]);
    live('wave', sc.svg, (g, t) => {
      card(g, Math.min(clamp((t - T('L8%12')) / .4), 1 - clamp((t - A9) / .2)), 110, 215, 970, 340, 'TAK TERDENGAR', 78, { seed: 31 });
      card(g, Math.min(clamp((t - A9 - .1) / .4), 1 - clamp((t - A10) / .2)), 110, 215, 970, 340, 'BERKALI-KALI', 78, { seed: 32, rot: 2 });
      if (t >= A9 && t < A10) {
        const n = Math.min(4, Math.floor(3.5 * S.prog(t, A9, A10e)) + 1);
        card(g, clamp((t - A9 - .4) / .3), 380, 345, 700, 395, `PUTARAN ${n}`, 38, anton(RUST, -2, 4));
      }
      card(g, clamp((t - A10) / .4), 260, 215, 820, 360, '5 HARI', 110, { seed: 33, fill: BLOOD });
    });
  }

  // ================================================================ sky: the sunsets of the world turn red
  {
    const sc = S.scene(world, 'sky', 'zoom');
    const L = ['sky', 'bands', 'sun', 'hills', 'seaB', 'near'].map(() => E('g', {}, sc.cam));
    skyRect(L[0], [[0, '#2a0f2e'], [.3, '#7a2a3a'], [.55, '#e0693a'], [.72, '#ffc066'], [1, '#401a28']]);
    live('sky', L[1], (g, t) => {
      for (let i = 0; i < 6; i++) {
        const y0 = 300 + i * 120, th = 30 + i * 10, ph = i * 1.4, top = [], bot = [];
        for (let x = -80; x <= 1160; x += 40) { const y = y0 + 26 * Math.sin(x / 170 + t * .5 + ph); top.push([x, y]); bot.push([x, y + th]); }
        P.layer(g, top.concat(bot.reverse()), i % 2 ? 'rgba(120,30,50,.55)' : 'rgba(255,150,80,.4)', { amp: 2, seed: 200 + i, shadow: false, edge: false });
      }
    });
    P.glow(L[2], 540, 1000, 520, '#ff8a40', .7);
    E('circle', { cx: 540, cy: 1000, r: 150, fill: P.grad(L[2], 'rad', [[0, '#fff0b0'], [1, '#ff7a3c']]) }, L[2]);
    P.layer(L[3], P.ridge(-120, 1200, 1300, x => 1040 - 40 * Math.sin(x / 220 + 1) - 18 * Math.sin(x / 60), 24), '#1a0c1c', { amp: 3, seed: 210 });
    live('sky', L[4], (g, t) => {
      sea(g, t, 1080, 6, 48, ['#7a2a3a', '#5a2040', '#401a38', '#2a1230'], 220);
      for (let i = 0; i < 8; i++) E('ellipse', { cx: f(540 + 8 * Math.sin(t * 2 + i)), cy: 1090 + i * 34, rx: f(120 - i * 8), ry: 7, fill: '#ffd58a', opacity: op(.55 - .05 * i) }, g);
    });
    live('sky', L[5], (g, t) => {
      P.dust(g, t, 40, [0, 200, 1080, 800], '#2a1520', 5, { up: -10, op: .5, size: 3 });
      band(g);
    });
    cam(L, [5, 4, 3, 2, 1.4, 1], 'sky', 540, 900, .08, [0, -10]);
    live('sky', sc.svg, (g, t) => card(g, clamp((t - T('L11%40')) / .45), 100, 215, 980, 390, 'BERBULAN-BULAN', 80, { seed: 41 }));
  }

  // ================================================================ scream: a lone figure under a wavy red sky (a guess, labelled as one)
  {
    const sc = S.scene(world, 'scream', 'zoom');
    const L = ['sky', 'bands', 'fjord', 'pier'].map(() => E('g', {}, sc.cam));
    skyRect(L[0], [[0, '#3a0f22'], [.35, '#a8283a'], [.6, '#ff7a3c'], [.8, '#ffc062'], [1, '#3a1228']]);
    live('scream', L[1], (g, t) => {
      const cols = ['rgba(255,106,58,.55)', 'rgba(122,28,54,.55)', 'rgba(255,208,112,.35)'];
      for (let i = 0; i < 8; i++) {
        const y0 = 240 + i * 95, th = 44, ph = i * 1.1, top = [], bot = [];
        for (let x = -80; x <= 1160; x += 40) { const y = y0 + 46 * Math.sin(x / 130 + t * .9 + ph); top.push([x, y]); bot.push([x, y + th]); }
        P.layer(g, top.concat(bot.reverse()), cols[i % 3], { amp: 2, seed: 230 + i, shadow: false, edge: false });
      }
    });
    P.layer(L[2], P.ridge(-120, 1200, 1050, x => 980 - 60 * Math.sin(x / 260 + 2) - 14 * Math.sin(x / 70), 24), '#3a1838', { amp: 3, seed: 240 });
    P.layer(L[2], P.ridge(-120, 1200, 1960, x => 1130 - 25 * Math.sin(x / 200), 24), '#2a1230', { amp: 3, seed: 241, grad: [[0, '#5a2040'], [1, '#1a0a1e']] });
    const deck = x => 1290 - .1613 * (x + 80);
    P.layer(L[3], [[-80, 1960], [-80, 1290], [1160, 1090], [1160, 1960]], '#150a14', { amp: 3, seed: 242 });
    E('path', { d: 'M -80 1250 L 1160 1050', stroke: '#150a14', 'stroke-width': 10, 'stroke-linecap': 'round' }, L[3]);
    for (let x = 0; x <= 1080; x += 70) E('rect', { x, y: f(deck(x) - 40), width: 6, height: 40, fill: '#150a14' }, L[3]);
    live('scream', L[3], (g, t) => {
      const pose = Object.assign({}, window.Toon.P.stand, { tor: 0, hd: 4, nua: 126, nfa: 34 + 10 * Math.sin(t * 3), fua: 18, ffa: 28, turn: .2, hand: 'open' });
      P.figure(g, pose, 720, deck(720) + 6, { s: .5, dir: -1, filter: P.silFilter(g, '#150a14', '#ff9a4a', -3, -3, 1) });
    });
    cam(L, [4, 3, 2, 1], 'scream', 720, 950, .1, [-40, 0]);
    live('scream', sc.svg, (g, t) => {
      card(g, clamp((t - T('L12%10')) / .4), 380, 215, 700, 290, 'DUGAAN', 44, anton(RUST, 2, 6));
      card(g, clamp((t - T('L12%35')) / .45), 110, 310, 970, 480, 'THE SCREAM', 100, { seed: 43, rot: -2 });
    });
  }

  // ================================================================ end: the quiet sea again, then the question
  {
    const sc = S.scene(world, 'end', 'zoom'), [a] = win('end'), A14 = T('L14');
    const L = ['sky', 'far', 'seaB', 'near'].map(() => E('g', {}, sc.cam));
    const [skyL, far, seaB, near] = L;
    skyRect(skyL, [[0, '#040813'], [.4, '#0e2144'], [.56, '#2a5278'], [1, '#07101f']]);
    stars(skyL, 4, 110, 880);
    P.glow(skyL, 230, 340, 230, '#cfe2ff', .4);
    E('circle', { cx: 230, cy: 340, r: 48, fill: '#f3efe0' }, skyL);
    P.layer(far, P.ridge(-120, 1200, 1120, x => 1040 - 60 * Math.exp(-(((x - 110) / 110) ** 2)) - 130 * Math.exp(-(((x - 860) / 150) ** 2)), 24),
      '#0c1a30', { amp: 3, seed: 31, grad: [[0, '#1a2f52'], [1, '#07101f']] });
    P.glow(far, 110, 1000, 130, EMBER, .3);
    live('end', seaB, (g, t) => {
      sea(g, t, 1030, 6, 52, ['#1d3560', '#18305a', '#132850', '#0f2044'], 40);
      ship(g, 520, 1048 + 4 * Math.sin(t * 1.3), .8);
      for (let i = 0; i < 4; i++) {                      // the rings cross the whole sea, slowly
        const ph = ((t - a) * .3 + i / 4) % 1, r = 100 + 1100 * ph;
        E('circle', { cx: 110, cy: 1030, r: f(r), fill: 'none', stroke: '#bfe0ff', 'stroke-width': f(6 * (1 - ph) + 1), opacity: op(.5 * (1 - ph)) }, g);
      }
    });
    live('end', near, (g, t) => sea(g, t, 1300, 3, 70, ['#0e1a38', '#0b1530', '#081026'], 60));
    band(near);
    cam(L, [5, 3.5, 2, 1], 'end', 540, 800, .08, [0, 0]);
    live('end', sc.svg, (g, t) => {
      const out = 1 - clamp((t - A14) / .25);
      card(g, Math.min(clamp((t - T('L13')) / .35), out), 160, 215, 920, 335, 'SATU LETUSAN', 84, { seed: 21 });
      card(g, Math.min(clamp((t - T('L13%33')) / .35), out), 160, 360, 920, 480, 'SATU SUARA', 84, { seed: 22, rot: 2 });
      card(g, Math.min(clamp((t - T('L13%62')) / .35), out), 120, 505, 960, 625, 'SELURUH DUNIA', 84, { seed: 23, fill: BLOOD, rot: -1 });
      card(g, clamp((t - A14) / .4), 130, 250, 950, 420, 'BERIKUTNYA?', 100, { seed: 24 });
      card(g, clamp((t - T('L14%55')) / .4), 220, 450, 860, 540, 'TULIS DI KOMENTAR', 42, anton(RUST, 2, 4));
    });
  }
};

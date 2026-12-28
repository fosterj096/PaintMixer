// Restoration commissions: original paintings drawn as flat SVG regions.
// Each region is authored as a recipe, so its colour is always mixable.
// Regions are drawn in list order, and restored in that order too.
(function (G) {
  const PM = (G.PM = G.PM || {});

  // ---- Path helpers for painting detail ----
  const n1 = (v) => Math.round(v * 10) / 10;
  const E = (x, y, rx, ry) => `M${n1(x - rx)} ${n1(y)}a${rx} ${ry} 0 1 0 ${n1(2 * rx)} 0a${rx} ${ry} 0 1 0 ${n1(-2 * rx)} 0Z`;
  const C = (x, y, r) => E(x, y, r, r);
  // n marks at seeded random spots in a box; f(x, y) returns path text.
  const scatter = (seed, n, x0, y0, x1, y1, f) => {
    const r = rng(seed); let s = '';
    for (let i = 0; i < n; i++) s += f(n1(x0 + r() * (x1 - x0)), n1(y0 + r() * (y1 - y0)));
    return s;
  };
  const grid = (x0, y0, dx, dy, nx, ny, f) => {
    let s = '';
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) s += f(x0 + i * dx + (j % 2 ? dx / 2 : 0), y0 + j * dy);
    return s;
  };
  // A leafy crown made of overlapping circles.
  const crown = (x, y, r) => C(x - 0.45 * r, y + 0.15 * r, 0.68 * r) + C(x + 0.45 * r, y + 0.15 * r, 0.68 * r) + C(x, y - 0.3 * r, 0.72 * r) + C(x, y + 0.2 * r, 0.7 * r);
  // A windmill sail's spar with n cross-laths of half-width w.
  const latt = (x0, y0, x1, y1, n, w) => {
    const L = Math.hypot(x1 - x0, y1 - y0), px = -(y1 - y0) / L * w, py = (x1 - x0) / L * w;
    let s = `M${x0} ${y0}L${x1} ${y1}`;
    for (let i = 0; i < n; i++) {
      const t = 0.3 + 0.7 * i / (n - 1), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      s += `M${n1(x + px)} ${n1(y + py)}L${n1(x - px)} ${n1(y - py)}`;
    }
    return s;
  };

  // Region fields: name, d (SVG path, 300x240), r (recipe), and x: extra
  // decoration drawn right after the region, so later regions cover it:
  // shade / lite (dark or light glaze), ink / crease / line (strokes),
  // dark / spark (small solid accents like pupils and glints).
  // ---- Helpers for the newer paintings ----
  // Shapes in these paintings all wind clockwise, so where two shapes of one
  // region overlap they add up instead of punching a hole.
  // A polygon from points (turned clockwise if need be), and clockwise ellipses.
  const P = (pts) => {
    let a = 0;
    pts.forEach(([x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; a += x * v - u * y; });
    return 'M' + (a < 0 ? pts.slice().reverse() : pts).map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L') + 'Z';
  };
  const Ec = (x, y, rx, ry) => `M${n1(x - rx)} ${n1(y)}a${rx} ${ry} 0 1 1 ${n1(2 * rx)} 0a${rx} ${ry} 0 1 1 ${n1(-2 * rx)} 0Z`;
  const Cc = (x, y, r) => Ec(x, y, r, r);
  // A puffy cloud of width w sitting on (x, y).
  const cloud = (x, y, w) => `M${x} ${y}q${n1(w * 0.06)} ${n1(-w * 0.2)} ${n1(w * 0.26)} ${n1(-w * 0.16)}q${n1(w * 0.12)} ${n1(-w * 0.26)} ${n1(w * 0.38)} ${n1(-w * 0.08)}q${n1(w * 0.24)} ${n1(-w * 0.02)} ${n1(w * 0.36)} ${n1(w * 0.24)}z`;
  // A spruce: four jagged tiers and a stub of trunk, base at (x, y), height h.
  const spruce = (x, y, h) => {
    const R = [];
    for (let i = 1; i <= 4; i++) { const t = i / 4, yy = y - h + h * 0.9 * t, w = h * 0.3 * t; R.push([x + w, yy]); if (i < 4) R.push([x + w * 0.4, yy]); }
    const L = R.slice().reverse().map(([px, py]) => [2 * x - px, py]);
    return P([[x, y - h], ...R, ...L]) + P([[x - h * 0.03, y - h * 0.1], [x + h * 0.03, y - h * 0.1], [x + h * 0.03, y], [x - h * 0.03, y]]);
  };
  // A figure's drawing kit: coordinates relative to its feet at (cx, fy), scaled by u.
  // D() maps every x,y pair of an absolute M/L/C/Q path.
  const fig = (cx, fy, u) => {
    const X = (x) => n1(cx + x * u), Y = (y) => n1(fy + y * u);
    return {
      P: (pts) => P(pts.map(([x, y]) => [cx + x * u, fy + y * u])),
      C: (x, y, r) => Cc(cx + x * u, fy + y * u, n1(r * u)),
      E: (x, y, rx, ry) => Ec(cx + x * u, fy + y * u, n1(rx * u), n1(ry * u)),
      D: (path) => path.replace(/(-?\d*\.?\d+)[ ,]+(-?\d*\.?\d+)/g, (_, x, y) => `${X(+x)} ${Y(+y)}`),
    };
  };
  // Cape North: Julia and Justin walking away up the trail, holding hands.
  const cJ = fig(108, 216, 1.45), cN = fig(148, 213, 1.55);
  // Summer pickleball: Justin on the left, Julia on the right.
  const pJu = fig(74, 228, 1.55), pJa = fig(226, 226, 1.5);
  // The net's mesh, seen at an angle: far post (174, 108-126), near post (126, 198-236).
  const netMesh = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((t) => `M${n1(174 - 48 * t)} ${n1(110 + 90 * t)}V${n1(126 + 110 * t)}`).join('')
    + [0.3, 0.55, 0.8].map((f) => `M174 ${n1(110 + 16 * f)}L126 ${n1(200 + 36 * f)}`).join('');
  // A front-facing cat head with ears, centred on (x, y), radius r.
  const catHead = (x, y, r) => Ec(x, y, n1(r * 1.12), n1(r * 0.92)) + P([[x - r * 1, y - r * 0.3], [x - r * 0.8, y - r * 1.28], [x - r * 0.18, y - r * 0.8]]) + P([[x + r * 1, y - r * 0.3], [x + r * 0.8, y - r * 1.28], [x + r * 0.18, y - r * 0.8]]);
  const catEars = (x, y, r) => P([[x - r * 0.84, y - r * 0.42], [x - r * 0.74, y - r * 1.06], [x - r * 0.36, y - r * 0.74]]) + P([[x + r * 0.84, y - r * 0.42], [x + r * 0.74, y - r * 1.06], [x + r * 0.36, y - r * 0.74]]);
  const catNose = (x, y, r) => P([[x - r * 0.13, y + r * 0.12], [x + r * 0.13, y + r * 0.12], [x, y + r * 0.27]]);
  // Sleepy face: closed happy eyes, mouth and whiskers.
  const catSleep = (x, y, r) => `M${n1(x - r * 0.62)} ${n1(y - r * 0.08)}q${n1(r * 0.22)} ${n1(r * 0.2)} ${n1(r * 0.44)} 0M${n1(x + r * 0.18)} ${n1(y - r * 0.08)}q${n1(r * 0.22)} ${n1(r * 0.2)} ${n1(r * 0.44)} 0`
    + `M${x} ${n1(y + r * 0.27)}v${n1(r * 0.1)}q${n1(-r * 0.12)} ${n1(r * 0.14)} ${n1(-r * 0.24)} ${n1(r * 0.02)}M${x} ${n1(y + r * 0.37)}q${n1(r * 0.12)} ${n1(r * 0.14)} ${n1(r * 0.24)} ${n1(r * 0.02)}`
    + `M${n1(x - r * 0.4)} ${n1(y + r * 0.3)}l${n1(-r * 0.7)} ${n1(-r * 0.1)}M${n1(x - r * 0.4)} ${n1(y + r * 0.4)}l${n1(-r * 0.7)} ${n1(r * 0.08)}M${n1(x + r * 0.4)} ${n1(y + r * 0.3)}l${n1(r * 0.7)} ${n1(-r * 0.1)}M${n1(x + r * 0.4)} ${n1(y + r * 0.4)}l${n1(r * 0.7)} ${n1(r * 0.08)}`;
  // A five-petal flower.
  const flower = (x, y, r) => [0, 72, 144, 216, 288].map((a) => Cc(x + Math.cos(a * Math.PI / 180) * r, y + Math.sin(a * Math.PI / 180) * r, n1(r * 0.72))).join('');
  const dressFlowers = [[118, 160], [140, 150], [168, 156], [186, 148], [112, 214], [134, 196], [160, 204], [190, 200], [122, 232], [150, 228], [180, 232], [200, 222], [104, 186]];
  // Jagged fur: points round part of an ellipse (degrees a0 to a1), alternating long and short.
  const fur = (x, y, rx, ry, a0, a1, n, k) => {
    const pts = [];
    for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180, f = i % 2 ? k : 1; pts.push([x + Math.cos(a) * rx * f, y + Math.sin(a) * ry * f]); }
    return P(pts);
  };
  // Open eyes for a cat head at (x, y) with radius r: two ellipses.
  const catEyes = (x, y, r) => Ec(x - r * 0.38, y - r * 0.06, n1(r * 0.17), n1(r * 0.15)) + Ec(x + r * 0.38, y - r * 0.06, n1(r * 0.17), n1(r * 0.15));
  const catPupils = (x, y, r) => Ec(x - r * 0.38, y - r * 0.04, n1(r * 0.05), n1(r * 0.12)) + Ec(x + r * 0.38, y - r * 0.04, n1(r * 0.05), n1(r * 0.12));
  // Mouth and whiskers (no eyes) for a cat head.
  const catMouth = (x, y, r) => `M${x} ${n1(y + r * 0.27)}v${n1(r * 0.1)}q${n1(-r * 0.12)} ${n1(r * 0.14)} ${n1(-r * 0.24)} ${n1(r * 0.02)}M${x} ${n1(y + r * 0.37)}q${n1(r * 0.12)} ${n1(r * 0.14)} ${n1(r * 0.24)} ${n1(r * 0.02)}`
    + `M${n1(x - r * 0.4)} ${n1(y + r * 0.3)}l${n1(-r * 0.7)} ${n1(-r * 0.1)}M${n1(x - r * 0.4)} ${n1(y + r * 0.4)}l${n1(-r * 0.7)} ${n1(r * 0.08)}M${n1(x + r * 0.4)} ${n1(y + r * 0.3)}l${n1(r * 0.7)} ${n1(-r * 0.1)}M${n1(x + r * 0.4)} ${n1(y + r * 0.4)}l${n1(r * 0.7)} ${n1(r * 0.08)}`;
  // Long Hank's stripes, all the way along.
  const longStripes = Array.from({ length: 12 }, (_, i) => { const x = 84 + i * 13; return `M${x} 123q6 8 1 17q-3-8-5-17z`; }).join('');

  const CHAPTERS = [
    {
      id: 'harbor', title: 'Harbor at Dusk', by: 'justin', ask: 'Justin wants something calm for the hallway', decoys: 2,
      regions: [
        { name: 'Evening sky', d: 'M0 0H300V130H0Z', r: { ultramarine: 1, alizarin: 0.5, white: 4 }, x: [
          ['lite', 'M0 64Q150 54 300 64V130H0Z'], ['lite', 'M0 96Q150 88 300 96V130H0Z'], ['lite', C(210, 108, 46)],
          ['lite', 'M18 44h64q5 2 0 4h-64q-4-2 0-4zM40 54h40q4 2 0 3h-40q-3-1 0-3zM120 28h50q4 2 0 3.5h-50q-4-1.5 0-3.5zM236 52h46q4 2 0 3.5h-46q-4-1.5 0-3.5zM250 62h30q3 1.5 0 3h-30q-3-1.5 0-3z'],
          ['ink', 'M58 32q4-4 8 0q4-4 8 0M84 44q3-3 6 0q3-3 6 0M150 58q3-3 6 0q3-3 6 0'],
        ] },
        { name: 'Setting sun', d: C(210, 105, 28), r: { cadYellow: 2, cadRed: 0.5, white: 1 }, x: [['lite', C(203, 98, 15)]] },
        { name: 'Far hills', d: 'M0 122Q60 92 120 112T240 104T300 114V135H0Z', r: { dioxazine: 1, burntUmber: 1, white: 1.5 }, x: [
          ['lite', 'M0 122Q60 92 120 112Q64 102 0 127Z'], ['shade', 'M0 127Q150 116 300 124V135H0Z'],
          ['shade', scatter(11, 16, 6, 123, 294, 129, (x, y) => E(x, y, 2.6, 2))],
        ] },
        { name: 'Harbor water', d: 'M0 130H300V240H0Z', r: { phthalo: 1, ultramarine: 0.5, white: 1, black: 0.5 }, x: [
          ['lite', 'M0 130H300V139H0Z'], ['shade', 'M0 194H300V240H0Z'], ['shade', 'M0 220H300V240H0Z'],
          ['line', 'M14 146h34M60 158h22M24 172h40M150 184h30M100 212h36M248 146h22M18 206h28M170 228h40M262 196h24M120 150h22M40 228h20M84 186h18'],
          ['shade', 'M62 199h84l-10 7h-62z'],
        ] },
        { name: 'Sun on the water', d: 'M190 136h40l-6 8h-28zM196 151h28l-5 7h-18zM202 165h16l-3 5h-10zM205 178h10l-2 3h-6z', r: { cadYellow: 1, cadRed: 0.5, white: 2 } },
        { name: 'Old pier', d: 'M215 168h85v12h-85zM228 180h6v44h-6zM258 180h6v44h-6zM288 180h6v44h-6z', r: { rawUmber: 1, white: 1 }, x: [
          ['lite', 'M215 168h85v2.5h-85z'], ['shade', 'M215 176h85v4h-85zM231 180h3v44h-3zM261 180h3v44h-3zM291 180h3v44h-3z'],
          ['ink', 'M236 168v12M258 168v12M280 168v12M231 196h3M261 204h3M291 192h3'],
          ['shade', 'M228 224h6v10h-6zM258 224h6v10h-6zM288 224h6v10h-6z'],
        ] },
        { name: 'Boat hull', d: 'M55 176L152 176L136 197L72 197Z', r: { burntSienna: 2, black: 0.5 }, x: [
          ['lite', 'M55 176h97l-2.5 3.5h-92z'], ['ink', 'M64 187h80'], ['shade', 'M66 189h76l-6 8h-64z'], ['dark', C(80, 182, 1.6) + C(92, 182, 1.6)],
        ] },
        { name: 'Mast', d: 'M102 118h4v58h-4z', r: { burntUmber: 1, white: 0.5 }, x: [
          ['ink', 'M104 120L58 176M106 120L150 176'], ['dark', 'M104 114l11 3l-11 3z'],
        ] },
        { name: 'Sail', d: 'M108 124L146 170L108 170Z', r: { white: 3, ochre: 0.5 }, x: [
          ['crease', 'M108 138h11M108 152h22M108 164h32'], ['shade', 'M108 126h5v44h-5z'],
        ] },
      ],
    },
    {
      id: 'pears', title: 'Be Pearful', by: 'sully', ask: 'Sully wants something to stare at while lying around looking long', decoys: 3,
      regions: [
        { name: 'Back wall', d: 'M0 0H300V150H0Z', r: { sapGreen: 1, white: 2, rawUmber: 0.5 }, x: [
          ['shade', 'M0 0H300V12H0Z'], ['shade', 'M0 124H300V150H0Z'], ['lite', 'M204 110L274 110L240 150L150 150Z'],
          ['crease', 'M0 124H300'],
        ] },
        { name: 'Window light', d: 'M204 18h70v92h-70z', r: { white: 3, cadYellow: 0.5 }, x: [
          ['shade', 'M206 110q4-34 26-26q8-20 26-6q14-4 16 10v22z'],
          ['ink', 'M204 18h70v92h-70zM239 18v92M204 64h70'], ['lite', 'M200 110h78v4h-78z'],
        ] },
        { name: 'Oak table', d: 'M0 150H300V240H0Z', r: { burntUmber: 2, burntSienna: 1 }, x: [
          ['lite', 'M0 150H300v2.5H0z'], ['crease', 'M0 170q8-1 30 2M0 196q10-2 24 1M0 222q6 0 22 2M270 176q12-2 30 0M276 204q12-1 24 1M280 228h20'],
          ['shade', 'M0 220H300V240H0Z'],
        ] },
        { name: 'Linen cloth', d: 'M40 160L260 160L282 240L18 240Z', r: { white: 4, rawUmber: 0.5 }, x: [
          ['crease', 'M92 162L74 240M150 164V240M208 162L228 240M118 200l-4 40M184 200l4 40'], ['lite', 'M40 160h220l0.6 2.5h-221.2z'],
          ['shade', 'M22 226h256l4 14H18z'],
        ] },
        { name: 'Cast shadow', d: 'M178 162Q228 176 252 162Q228 150 178 162Z', r: { ultramarine: 1, burntUmber: 1, white: 2 } },
        { name: 'Green pear', d: 'M120 150C99 150 99 121 114 110C117 95 128 92 130 105C141 115 143 150 120 150Z', r: { lemon: 2, sapGreen: 1 }, x: [
          ['shade', 'M120 150C134 150 140 130 131 114C135 132 131 146 114 149.5Z'], ['lite', E(113, 128, 3, 7)],
          ['shade', C(122, 124, 0.9) + C(118, 138, 0.8) + C(126, 140, 0.9)],
        ] },
        { name: 'Ripe pear', d: 'M166 152C145 152 145 123 160 112C163 97 174 94 176 107C187 117 188 152 166 152Z', r: { cadYellow: 2, ochre: 1, cadRed: 0.5 }, x: [
          ['shade', 'M166 152C180 152 186 132 177 116C181 134 177 148 160 151.5Z'], ['lite', E(159, 130, 3, 7)],
          ['shade', C(170, 136, 1) + C(174, 126, 0.8) + C(168, 144, 0.9) + C(162, 140, 0.8)],
        ] },
        { name: 'Blue bowl', d: 'M88 148Q150 212 212 148Z', r: { cerulean: 1, white: 1, ultramarine: 0.5 }, x: [
          ['shade', 'M98 158Q150 206 202 158Q150 190 98 158Z'], ['line', 'M100 160Q150 180 200 160'],
          ['lite', 'M88 148h124l-2 3h-120z'], ['lite', E(112, 160, 4, 2)],
        ] },
        { name: 'Stems', d: 'M128 104l4-12l3 1l-4 12zM174 107l2-13l3 0l-2 13z', r: { burntUmber: 1, black: 0.5 } },
      ],
    },
    {
      id: 'gingercat', title: 'Hank at the Window', by: 'hank', ask: 'Hank says it’s a self-portrait. He’s way more ripped irl', decoys: 3,
      regions: [
        { name: 'Parlour wall', d: 'M0 0H300V240H0Z', r: { rawUmber: 1, white: 3 }, x: [
          ['lite', grid(14, 14, 32, 28, 10, 6, (x, y) => `M${x} ${y - 4}l3 4-3 4-3-4z`)],
          ['shade', 'M0 176H300V240H0Z'], ['lite', 'M0 172H300v4H0z'],
          ['crease', 'M14 190h56v38h-56zM88 190h56v38h-56zM162 190h56v38h-56zM236 190h56v38h-56z'],
        ] },
        { name: 'Window sky', d: 'M60 20h180v130h-180z', r: { cerulean: 1, white: 3 }, x: [
          ['lite', 'M76 56q8-8 18-2q8-6 16 2q6 4-2 6h-30q-8-2-2-6zM178 40q6-6 14-2q6-5 12 1q5 3-1 5h-24q-6-1-1-4z'],
          ['shade', 'M60 150V128l16-10 16 10v-8h8v8l18-12 18 12v20zM154 150v-18l22-12 22 12v-6h8v6l30-10v28z'],
          ['lite', 'M72 26h9L68 78h-9zM164 92h8L160 140h-8zM212 30h5l-12 46h-5z'],
        ] },
        { name: 'Window frame', d: 'M56 16h188v8h-188zM56 20h8v130h-8zM236 20h8v130h-8zM146 20h8v130h-8zM60 82h180v6h-180z', r: { white: 4, ochre: 0.5 }, x: [
          ['shade', 'M64 24h82v3h-82zM154 24h82v3h-82zM64 88h82v3h-82zM154 88h82v3h-82z'], ['crease', 'M56 16h188v134H56z'],
        ] },
        { name: 'Windowsill', d: 'M40 150h220v14h-220zM50 164h200v6h-200z', r: { burntSienna: 1, white: 1 }, x: [
          ['lite', 'M40 150h220v2.5h-220z'], ['shade', 'M50 164h200v6h-200z'], ['crease', 'M70 157h30M150 158h40'],
        ] },
        { name: 'Flower pot', d: 'M216 128h28l-4 22h-20z', r: { ultramarine: 1, white: 1 }, x: [
          ['shade', 'M234 128h10l-4 22h-8z'], ['crease', 'M216.6 133h26.8'],
        ] },
        { name: 'Pot plant', d: 'M230 128c-14-6-20-20-12-28c6 8 12 16 12 28zM230 128c14-6 20-22 10-30c-6 8-10 18-10 30zM230 128c0-12 2-26 0-36c-4 10-4 24 0 36z', r: { sapGreen: 2, white: 0.5 }, x: [
          ['crease', 'M230 128c-6-8-10-16-12-26M230 128c4-10 8-20 10-28M230 126v-30'],
        ] },
        { name: 'Ginger fur', d: 'M120 150C108 150 107 120 117 106C123 97 177 97 183 106C193 120 192 150 180 150ZM128 86a22 20 0 1 0 44 0a22 20 0 1 0-44 0ZM131 78L133 56L149 70ZM169 78L167 56L151 70ZM180 148C202 152 216 140 211 122C209 114 202 116 204 124C207 136 196 142 181 140Z', r: { ochre: 2, cadRed: 0.5, white: 1 }, x: [
          ['shade', 'M150 150C176 150 190 140 186 116C183 136 172 146 150 150Z'], ['shade', 'M128 104q22 14 44 0q-4 8-22 10q-18-2-22-10z'],
          ['lite', 'M138 106q12 6 24 0q2 24-12 34q-14-10-12-34z'], ['lite', 'M141 91q9 11 18 0q-1 9-9 11q-8-2-9-11z'],
          ['ink', 'M140 150v-9M160 150v-9M150 97v2.5M150 99.5q-3 3-6 1M150 99.5q3 3 6 1'],
          ['ink', 'M141 94l-19-3M141 96l-19 2M159 94l19-3M159 96l19 2'],
        ] },
        { name: 'Tabby stripes', d: 'M141 67l4 10l3-10zM152 67l2 10l3-10zM122 120q9 5 15 0q-6 7-15 5zM163 120q9 5 15 0q-6 7-15 5zM124 134q8 4 13 0q-5 6-13 4zM163 134q8 4 13 0q-5 6-13 4zM205 128l7-2l0 3l-7 2zM129 90l-6 1l6 2zM171 90l6 1l-6 2z', r: { burntSienna: 2, cadRed: 0.5 } },
        { name: 'Pink nose and ears', d: 'M146 93l8 0l-4 4zM134 74l1.5-12l9 9zM166 74l-1.5-12l-9 9z', r: { alizarin: 0.5, white: 3 } },
        { name: 'Green eyes', d: 'M136 85a5 3.5 0 1 0 10 0a5 3.5 0 1 0-10 0ZM154 85a5 3.5 0 1 0 10 0a5 3.5 0 1 0-10 0Z', r: { sapGreen: 1, lemon: 1 }, x: [
          ['dark', E(141, 85, 1.2, 3) + E(159, 85, 1.2, 3)], ['spark', C(142.6, 83.8, 0.8) + C(160.6, 83.8, 0.8)],
        ] },
      ],
    },
    {
      id: 'orchard', title: 'Orchard Hill', by: 'justin', ask: 'For Justin’s “someday we’ll have a garden” wall', decoys: 3,
      regions: [
        { name: 'Spring sky', d: 'M0 0H300V112H0Z', r: { cerulean: 1, white: 2.5, ultramarine: 0.5 }, x: [
          ['lite', 'M0 70H300V112H0Z'], ['lite', 'M0 92H300V112H0Z'], ['ink', 'M128 26q4-4 8 0q4-4 8 0M150 40q3-3 6 0q3-3 6 0'],
        ] },
        { name: 'Clouds', d: 'M30 42q15-18 35-5q20-10 30 8q10 8-5 12h-55q-15-5-5-15ZM190 32q12-14 28-4q16-8 24 6q8 6-4 10h-44q-12-4-4-12Z', r: { white: 6, ochre: 0.5 }, x: [
          ['shade', 'M28 50q30 4 70 0q4 5-8 7h-55q-8-2-7-7zM188 38q26 3 58 0q2 4-8 6h-44q-6-2-6-6z'],
        ] },
        { name: 'Distant hill', d: 'M0 110Q80 70 160 100Q230 80 300 95V140H0Z', r: { viridian: 1, white: 2, ultramarine: 0.5 }, x: [
          ['lite', 'M0 110Q80 70 160 100Q80 82 0 116Z'], ['crease', 'M0 126Q80 104 160 118Q230 104 300 114'],
          ['shade', scatter(12, 14, 8, 113, 292, 121, (x, y) => E(x, y, 3, 2.2))],
        ] },
        { name: 'Meadow', d: 'M0 140Q120 104 300 130V240H0Z', r: { sapGreen: 2, lemon: 1, white: 1 }, x: [
          ['lite', 'M0 140Q120 104 300 130V142Q120 118 0 152Z'], ['shade', 'M0 198Q100 172 200 198T300 192V240H0Z'],
          ['crease', scatter(21, 46, 4, 152, 296, 236, (x, y) => `M${x - 3} ${y}l2-5M${x} ${y}v-6M${x + 3} ${y}l-2-5`)],
          ['spark', scatter(22, 26, 4, 150, 296, 236, (x, y) => C(x, y, 1.1))],
        ] },
        { name: 'Cart path', d: 'M138 240Q160 190 200 160Q210 155 216 158Q186 190 176 240Z', r: { ochre: 2, white: 1, burntSienna: 0.5 }, x: [
          ['crease', 'M149 240Q167 196 203 163M167 240Q178 200 211 160'], ['shade', scatter(23, 10, 150, 190, 186, 236, (x, y) => E(x, y, 1.6, 1))],
        ] },
        { name: 'Tree shadows', d: E(61, 190, 18, 4) + E(110, 201, 16, 4) + E(241, 175, 18, 4), r: { sapGreen: 1, ultramarine: 1, burntUmber: 0.5 } },
        { name: 'Trunks', d: 'M58 150h6v40h-6zM238 140h6v35h-6zM108 165h5v36h-5z', r: { burntUmber: 2, ultramarine: 0.5, white: 0.5 }, x: [
          ['shade', 'M61 150h3v40h-3zM241 140h3v35h-3zM110.5 165h2.5v36h-2.5z'],
        ] },
        { name: 'Leaves', d: crown(61, 150, 21) + crown(241, 140, 20) + crown(110, 165, 19), r: { sapGreen: 2, viridian: 0.5, white: 0.5 }, x: [
          ['shade', E(61, 162, 14, 6) + E(241, 151, 13, 6) + E(110, 176, 12, 5)],
          ['lite', E(54, 141, 6, 5) + E(235, 131, 6, 5) + E(104, 157, 5, 4)],
          ['shade', scatter(24, 8, 48, 144, 74, 166, (x, y) => C(x, y, 1.2)) + scatter(25, 8, 228, 134, 254, 154, (x, y) => C(x, y, 1.2)) + scatter(26, 7, 98, 160, 122, 178, (x, y) => C(x, y, 1.1))],
                  ] },
        { name: 'Apples', d: C(54, 145, 4) + C(70, 156, 4) + C(74, 138, 4) + C(234, 136, 4) + C(250, 147, 4) + C(104, 161, 4) + C(119, 172, 4) + C(246, 128, 4), r: { cadRed: 2, alizarin: 1, white: 0.5 }, x: [
          ['spark', [[54, 145], [70, 156], [74, 138], [234, 136], [250, 147], [104, 161], [119, 172], [246, 128]].map(([x, y]) => C(x - 1.4, y - 1.4, 1)).join('')],
        ] },
      ],
    },
    {
      id: 'yarncat', title: 'Clem in the Yarn Basket', by: 'clementine', ask: 'This would be utter chaos if she did this', decoys: 3,
      regions: [
        { name: 'Wallpaper', d: 'M0 0H300V150H0Z', r: { sapGreen: 1, white: 3, ochre: 0.5 }, x: [
          ['lite', grid(51, 18, 50, 30, 5, 5, (x, y) => C(x - 3, y, 2) + C(x + 3, y, 2) + C(x, y - 3, 2) + C(x, y + 3, 2))],
          ['shade', 'M0 0H300V8H0Z'], ['shade', 'M0 138H300V150H0Z'],
        ] },
        { name: 'Wallpaper stripes', d: 'M20 0h12v150h-12zM70 0h12v150h-12zM120 0h12v150h-12zM170 0h12v150h-12zM220 0h12v150h-12zM270 0h12v150h-12z', r: { sapGreen: 1, white: 1.5, rawUmber: 0.5 }, x: [
          ['line', 'M26 0v138M76 0v138M126 0v138M176 0v138M226 0v138M276 0v138'],
        ] },
        { name: 'Floorboards', d: 'M0 150H300V240H0Z', r: { burntUmber: 1, burntSienna: 1, black: 0.5 }, x: [
          ['lite', 'M0 150H300v2.5H0z'],
          ['crease', 'M0 166H300M0 186H300M0 212H300M40 150v16M140 150v16M250 150v16M90 166v20M200 166v20M20 186v26M160 186v26M270 186v26M110 212v28M230 212v28'],
          ['line', 'M60 176q20-2 40 0M180 198q24-2 50 0M30 226q20-2 40 0'],
        ] },
        { name: 'Round rug', d: E(150, 206, 114, 28), r: { alizarin: 1, white: 2, ultramarine: 0.5 }, x: [
          ['line', E(150, 206, 96, 22)], ['crease', E(150, 206, 78, 17)], ['line', E(150, 206, 58, 12)], ['shade', 'M36 206a114 28 0 0 0 228 0a114 22 0 0 1-228 0Z'],
        ] },
        { name: 'Grey fur', d: E(150, 132, 28, 25) + 'M125 120L128 92L147 110ZM175 120L172 92L153 110Z', r: { black: 1, white: 4, ultramarine: 0.5 }, x: [
          ['lite', 'M130 114l1.5-16 10 10zM170 114l-1.5-16-10 10z'], ['crease', 'M145 110l2 8M150 108v9M155 110l-2 8M124 132l8 1M124 138l8-1M176 132l-8 1M176 138l-8-1'],
          ['lite', 'M141 137q9 9 18 0q-2 9-9 10q-7-1-9-10z'], ['dark', 'M147.5 136.5h5l-2.5 3z'],
          ['ink', 'M150 139.5v2M150 141.5q-2.5 2.5-5 1M150 141.5q2.5 2.5 5 1M141 140l-18-2M141 142l-17 3M159 140l18-2M159 142l17 3'],
        ] },
        { name: 'Amber eyes', d: E(140, 129, 6, 4.5) + E(160, 129, 6, 4.5), r: { lemon: 1, ochre: 1 }, x: [
          ['dark', E(140, 129, 1.4, 3.6) + E(160, 129, 1.4, 3.6)], ['spark', C(141.8, 127.4, 0.9) + C(161.8, 127.4, 0.9)],
        ] },
        { name: 'Wicker basket', d: 'M78 150h144l-14 58h-116z', r: { ochre: 2, burntUmber: 1, white: 0.5 }, x: [
          ['crease', 'M96 150l4 58M114 150l2 58M132 150l1 58M150 150v58M168 150l-1 58M186 150l-2 58M204 150l-4 58'],
          ['shade', 'M200 150h22l-14 58h-12z'], ['lite', 'M78 150h144v4h-144z'],
        ] },
        { name: 'Basket weave', d: 'M82 165h136v4h-136zM86 180h128v4h-128zM90 195h120v4h-120z', r: { burntUmber: 2, ochre: 0.5 } },
        { name: 'White paws', d: E(136, 151, 10, 6) + E(164, 151, 10, 6), r: { white: 4, rawUmber: 0.5 }, x: [
          ['crease', 'M133 149v5M139 149v5M161 149v5M167 149v5'],
        ] },
        { name: 'Red yarn', d: C(55, 184, 17) + 'M70 190q30 22 60 12q30-10 52 6q22 14 52-6l1.5 2.5q-31 22-55 7q-21-15-48-5q-34 11-64-14z', r: { cadRed: 1, alizarin: 1, white: 1 }, x: [
          ['crease', 'M41 176q14-6 28 4M39 186q16-4 32 6M47 170q10 6 12 30M60 168q-8 10-6 32M44 196q10 2 22-2'], ['lite', C(48, 177, 5)],
          ['ink', 'M30 162l44 36M36 158l44 36'], ['dark', C(30, 162, 1.8) + C(36, 158, 1.8)],
        ] },
        { name: 'Blue yarn', d: C(249, 194, 15), r: { ultramarine: 1, cerulean: 1, white: 1 }, x: [
          ['crease', 'M237 188q12-6 24 4M235 197q14-3 28 5M244 180q8 6 9 28M256 181q-8 8-6 26'], ['lite', C(243, 188, 4)],
        ] },
      ],
    },
    {
      id: 'lighthouse', title: 'Lighthouse Storm', by: 'sully', ask: 'Sully likes watching storms from the window', decoys: 4,
      regions: [
        { name: 'Storm sky', d: 'M0 0H300V170H0Z', r: { ultramarine: 1, black: 0.5, white: 2, rawUmber: 0.5 }, x: [
          ['lite', 'M0 120Q150 110 300 120V170H0Z'], ['crease', scatter(31, 46, 0, 56, 300, 168, (x, y) => `M${x} ${y}l-4 12`)],
        ] },
        { name: 'Thunderhead', d: 'M0 0H300V40Q250 70 200 50Q150 80 100 55Q50 75 0 50Z', r: { black: 1, white: 2, dioxazine: 0.5 }, x: [
          ['shade', 'M0 50Q50 75 100 55Q150 80 200 50Q250 70 300 40V28Q250 56 200 38Q150 66 100 42Q50 62 0 38Z'],
          ['spark', 'M74 60l-10 18h7l-7 18l16-22h-7l7-14z'],
        ] },
        { name: 'Lamp beam', d: 'M199 68L300 42L300 100Z', r: { white: 3, lemon: 1, ochre: 0.5 }, x: [['lite', 'M199 68L300 56L300 84Z']] },
        { name: 'Rough sea', d: 'M0 160Q75 140 150 160T300 160V240H0Z', r: { phthalo: 1, viridian: 1, black: 0.5, white: 1 }, x: [
          ['shade', 'M0 200Q75 186 150 200T300 196V240H0Z'],
          ['line', 'M10 176q15-6 30 0M90 170q20-8 40 0M170 178q18-6 36 0M250 170q16-6 32 0M30 206q18-6 36 0M200 214q20-6 40 0M120 230q16-5 32 0M260 232q12-5 24 0'],
        ] },
        { name: 'Wave crests', d: 'M20 185q20-12 40 0q-20-5-40 0ZM110 205q25-14 50 0q-25-6-50 0ZM228 182q20-12 40 0q-20-5-40 0ZM60 222q22-12 44 0q-22-5-44 0ZM250 218q18-10 36 0q-18-4-36 0Z', r: { white: 4, cerulean: 0.5, rawUmber: 0.5 } },
        { name: 'Cliff', d: 'M120 240L140 150L190 130L250 150L272 240Z', r: { burntUmber: 1, black: 0.5, rawUmber: 1, white: 0.5 }, x: [
          ['shade', 'M120 240L140 150L168 139L176 240Z'], ['line', 'M140 150L190 130L250 150'],
          ['crease', 'M198 140l-8 30l6 20M232 152l6 40l-4 30M156 172l10 30M210 200l12 16M182 214l-4 20'],
          ['spark', scatter(33, 16, 116, 226, 278, 238, (x, y) => C(x, y, 1.3))],
        ] },
        { name: 'Tower', d: 'M178 135L184 75L198 75L204 135Z', r: { white: 3, rawUmber: 0.5, ochre: 0.5 }, x: [
          ['shade', 'M193 75L198 75L204 135L195 135Z'], ['dark', 'M188 124h6v11h-6zM189.5 105h3v5h-3zM190 80h2.5v5h-2.5z'],
        ] },
        { name: 'Red bands', d: 'M182.5 93h17l1 10h-19zM180.8 113h20.4l1 10h-22.4z', r: { cadRed: 1.5, alizarin: 1, burntUmber: 0.5 }, x: [
          ['shade', 'M195 93h4.5l1 10h-5.5zM195 113h6.2l1 10h-7.2z'],
        ] },
        { name: 'Roof', d: 'M180 62L191 50L202 62Z', r: { black: 1, ultramarine: 0.5, burntSienna: 0.5 }, x: [['dark', C(191, 49, 1.6)]] },
        { name: 'Lamp', d: 'M183 62h16v13h-16z', r: { cadYellow: 2, lemon: 1, white: 1 }, x: [
          ['lite', C(191, 68, 15)], ['crease', 'M188 62v13M194 62v13'], ['ink', 'M180 75h22M181 75v-4h20v4'],
        ] },
      ],
    },
    {
      id: 'mill', title: 'Autumn Windmill', by: 'justin', ask: 'Justin found it at a yard sale and needs it fixed', decoys: 4,
      regions: [
        { name: 'Autumn sky', d: 'M0 0H300V150H0Z', r: { white: 3, cadYellow: 1, cadRed: 0.5 }, x: [
          ['lite', C(62, 58, 32)], ['lite', C(62, 58, 16)], ['lite', 'M0 96Q150 88 300 96V150H0Z'],
          ['lite', 'M190 70h60q4 2 0 3.5h-60q-4-1.5 0-3.5zM214 80h50q4 2 0 3h-50q-3-1.5 0-3zM10 100h50q4 2 0 3h-50q-3-1.5 0-3z'],
          ['ink', 'M200 36q4-4 8 0q4-4 8 0M222 26q3-3 6 0q3-3 6 0M240 42q3-3 6 0q3-3 6 0'],
        ] },
        { name: 'Copper woods', d: 'M0 140Q20 110 40 130Q60 100 85 128Q110 105 130 135Q150 112 175 132Q200 100 225 130Q250 110 270 132Q290 118 300 125V155H0Z', r: { cadRed: 1, ochre: 1, burntSienna: 1 }, x: [
          ['shade', 'M0 142H300V155H0Z'], ['lite', 'M0 140Q20 110 40 130Q60 100 85 128Q110 105 130 135Q150 112 175 132Q200 100 225 130Q250 110 270 132Q290 118 300 125V134Q290 128 270 140Q250 120 225 138Q200 110 175 140Q150 122 130 142Q110 115 85 136Q60 110 40 138Q20 120 0 146Z'],
          ['ink', 'M30 142v12M72 138v16M118 142v12M162 140v14M210 138v16M258 142v12'],
        ] },
        { name: 'Stubble field', d: 'M0 150H300V240H0Z', r: { ochre: 2, sapGreen: 0.5, white: 1 }, x: [
          ['lite', 'M0 150H300V157H0Z'], ['crease', 'M0 168Q150 158 300 166M0 186Q150 174 300 184M0 208Q150 194 300 206M0 234Q150 218 300 232'],
          ['crease', scatter(43, 40, 4, 160, 296, 236, (x, y) => `M${x} ${y}l1-4M${x + 3} ${y}l-1-4`)],
        ] },
        { name: 'Haystacks', d: 'M196 178q22-40 44 0zM236 188q19-32 38 0z', r: { cadYellow: 1, ochre: 2, burntSienna: 0.5 }, x: [
          ['shade', 'M218 158q10 6 22 20h-12q0-12-10-20zM255 172q10 6 19 16h-10q0-10-9-16z'],
          ['crease', 'M206 176q10-22 24 0M218 168v-6M246 186q8-16 18 0M210 170h16M246 180h18'],
          ['shade', E(222, 179, 24, 2.4) + E(258, 189, 20, 2.4)],
        ] },
        { name: 'Mill tower', d: 'M110 165L122 72H158L170 165Z', r: { white: 3, rawUmber: 1, ochre: 0.5 }, x: [
          ['shade', 'M150 72H158L170 165H156Z'], ['crease', 'M119.5 92h41M117 118h46M114 142h52'],
          ['dark', 'M136 96h8v11h-8zM137 120h6v9h-6z'], ['lite', 'M136 96h8v2h-8z'],
        ] },
        { name: 'Mill cap', d: 'M116 74L140 48L164 74Z', r: { burntUmber: 1, black: 0.5, alizarin: 0.5 }, x: [
          ['lite', 'M116 74L140 48L132 74Z'], ['crease', 'M120 68h40M126 61h28'],
        ] },
        { name: 'Mill door', d: 'M131 165v-22a9 9 0 0 1 18 0v22z', r: { burntUmber: 2, black: 0.5 }, x: [
          ['crease', 'M140 134v31M131 150h18'], ['spark', C(144, 156, 1)],
        ] },
        { name: 'Sails', d: 'M137 63L95 21L103 13L145 55ZM145 63L187 21L195 29L153 71ZM143 69L185 111L177 119L135 77ZM137 71L95 113L87 105L129 63Z', r: { white: 3, burntUmber: 0.5, ultramarine: 0.5 }, x: [
          ['ink', latt(141, 59, 99, 17, 6, 5.2) + latt(149, 67, 191, 25, 6, 5.2) + latt(139, 73, 181, 115, 6, 5.2) + latt(133, 67, 91, 109, 6, 5.2)],
          ['dark', C(141, 66, 4)],
        ] },
        { name: 'Mill stream', d: 'M0 214Q80 196 150 212T300 206V222Q220 230 150 228T0 234Z', r: { ultramarine: 1, white: 3, cadRed: 0.5 }, x: [
          ['lite', 'M0 214Q80 196 150 212T300 206V209Q220 214 150 216T0 218Z'], ['line', 'M20 224h20M80 216h26M160 222h18M220 216h24M262 220h16'],
        ] },
        { name: 'Bramble bushes', d: E(29, 172, 15, 10) + E(49, 180, 13, 9) + E(74, 174, 12, 8), r: { alizarin: 1, cadRed: 1, burntUmber: 0.5 }, x: [
          ['shade', E(42, 184, 26, 5)], ['dark', scatter(41, 26, 18, 166, 84, 184, (x, y) => C(x, y, 1) + C(x + 1.6, y + 0.8, 1) + C(x + 0.4, y + 1.8, 1))],
          ['spark', scatter(44, 6, 18, 166, 84, 180, (x, y) => C(x, y, 0.7))],
        ] },
      ],
    },
    {
      id: 'roofcats', title: 'Rooftop Cats by Moonlight', by: 'cats', ask: 'Commissioned by all three cats. Payment: hairballs', decoys: 4,
      regions: [
        { name: 'Night sky', d: 'M0 0H300V240H0Z', r: { ultramarine: 1.5, black: 0.5, white: 2, dioxazine: 0.5 }, x: [
          ['shade', 'M0 0H300V40H0Z'], ['lite', C(215, 100, 56)], ['lite', C(215, 100, 42)],
          ['lite', 'M10 70h80q6 2 0 4h-80q-4-2 0-4zM30 80h50q4 2 0 3h-50q-3-1.5 0-3zM130 112h50q4 2 0 3h-50q-3-1.5 0-3z'],
          ['spark', scatter(51, 34, 2, 2, 298, 128, (x, y) => C(x, y, 0.7))],
        ] },
        { name: 'Full moon', d: C(215, 100, 30), r: { white: 4, lemon: 0.5, ochre: 0.5 }, x: [
          ['shade', C(205, 92, 5) + C(224, 108, 4) + C(213, 114, 3) + C(228, 90, 3) + C(200, 108, 2)], ['shade', 'M215 70a30 30 0 0 1 0 60a24 30 0 0 0 0-60z'],
        ] },
        { name: 'Stars', d: 'M40 28l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM92 58l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5zM140 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM166 76l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5zM272 104l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5zM20 92l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5zM262 30l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z', r: { white: 4, cerulean: 0.5 } },
        { name: 'Far rooftops', d: 'M0 172V140L30 120L60 140V125H90V140L120 115L150 140V172ZM150 172V150L180 130L210 150V135H230V150L260 128L300 150V172Z', r: { dioxazine: 1, black: 1, white: 1 }, x: [
          ['line', 'M0 140L30 120L60 140M90 140L120 115L150 140M150 150L180 130L210 150M230 150L260 128L300 150'],
          ['ink', 'M30 120v-14M25 110h10M120 115v-12M115 106h10M260 128v-16M254 116h12'], ['shade', 'M0 160H300V172H0Z'],
        ] },
        { name: 'Lit windows', d: 'M20 145h8v10h-8zM100 142h8v10h-8zM126 148h8v10h-8zM190 152h8v10h-8zM270 154h8v10h-8zM22 130h6v8h-6zM248 140h6v8h-6z', r: { cadYellow: 2, cadRed: 0.5, white: 1 }, x: [
          ['ink', [[20, 145], [100, 142], [126, 148], [190, 152], [270, 154]].map(([x, y]) => `M${x + 4} ${y}v10M${x} ${y + 5}h8`).join('')],
        ] },
        { name: 'Chimney', d: 'M40 150h30v38h-30zM36 144h38v8h-38z', r: { burntSienna: 2, rawUmber: 1, white: 0.5 }, x: [
          ['crease', 'M40 159h30M40 167h30M40 175h30M40 183h30M50 152v7M62 152v7M45 159v8M57 159v8M50 167v8M62 167v8M45 175v8M57 175v8'],
          ['shade', 'M62 152h8v36h-8z'], ['lite', 'M36 144h38v2h-38z'], ['dark', 'M44 144h8v-4h-8zM58 144h8v-3h-8z'],
        ] },
        { name: 'Near roof', d: 'M0 240V186L300 176V240Z', r: { burntSienna: 1, black: 1, alizarin: 0.5 }, x: [['line', 'M0 186L300 176']] },
        { name: 'Roof tiles', d: 'M0 202L300 194v3L0 205zM0 220L300 214v3L0 223z', r: { burntSienna: 1, black: 2.5 }, x: [
          ['crease', grid(10, 0, 24, 0, 13, 1, (x) => `M${x} ${n1(188 - x / 30)}v13`) + grid(22, 0, 24, 0, 12, 1, (x) => `M${x} ${n1(206 - x * 0.027)}v13`) + grid(10, 0, 24, 0, 13, 1, (x) => `M${x} ${n1(224 - x * 0.02)}v16`)],
        ] },
        { name: 'Black cat', d: 'M182 182C178 162 184 146 196 141C204 139 210 142 212 148C214 156 214 168 218 181ZM199 140a12 11 0 1 0 24 0a12 11 0 1 0-24 0ZM203 133l2-12 8 7zM214 131l5-11 3 12zM183 180q-24 4-26-17q0-6 4-4q2 15 22 14z', r: { black: 2, ultramarine: 0.5 }, x: [
          ['line', 'M209 144C212 152 213 166 217 180M219 120l3 12M222 136q3 6-1 10'], ['line', 'M222 144l12-2M222 146l12 2'],
        ] },
        { name: 'Pale cat', d: E(116, 180, 22, 9) + C(136, 172, 9) + 'M129 167l1-9 7 6zM140 165l4-8 2 10zM95 182q-15 2-19-9l3-1q4 7 16 6z', r: { white: 3, rawUmber: 0.5, ultramarine: 0.5 }, x: [
          ['crease', 'M104 172v8M112 171.5v9M120 172v8M134 164l1 4M138 164l-0.5 4'], ['shade', 'M96 184q20 7 40 0q-20 3-40 0z'],
          ['ink', 'M144 174l9-1M144 176l9 1'],
        ] },
        { name: 'Glowing eyes', d: E(215.4, 140, 2.4, 1.8) + E(140, 171, 2, 1.5), r: { lemon: 2, sapGreen: 0.5 }, x: [
          ['dark', E(215.4, 140, 0.6, 1.6) + E(140, 171, 0.5, 1.3)],
        ] },
      ],
    },
    {
      id: 'capenorth', title: 'Hiking Cape North', by: 'justin', ask: 'Our beautiful hike of Cape North', decoys: 4,
      regions: [
        { name: 'Summer sky', d: 'M0 0H300V100H0Z', r: { cerulean: 1, white: 3 }, x: [
          ['lite', cloud(28, 40, 70) + cloud(180, 26, 54) + cloud(236, 54, 40)],
          ['lite', 'M0 70H300V100H0Z'], ['ink', 'M118 46q4-4 8 0q4-4 8 0M140 58q3-3 6 0q3-3 6 0M96 30q3-3 6 0q3-3 6 0'],
        ] },
        { name: 'Atlantic', d: 'M0 92H300V240H0Z', r: { phthalo: 1, ultramarine: 0.5, white: 2 }, x: [
          ['lite', 'M0 92H300V96H0Z'],
          ['line', 'M160 110h18M196 116h26M240 108h20M270 120h18M180 126h14M220 132h22M262 140h16M150 120h10'],
          ['line', 'M266 210q6-4 12 0q6-4 12 0M276 222q6-4 12 0M262 232q6-4 12 0q6-4 12 0'],
        ] },
        { name: 'Far highlands', d: 'M144 101C156 97 166 80 182 73C198 66 248 64 274 66C287 68 295 73 300 76V103H144Z', r: { ultramarine: 1, sapGreen: 0.5, white: 3 }, x: [
          ['lite', 'M182 73C198 66 248 64 274 66C287 68 295 73 300 76V79C280 72 230 70 182 76Z'],
          ['shade', 'M144 101C200 95 260 96 300 98V103H144Z'],
          ['shade', 'M170 84l6 16M196 78l4 20M230 76l2 22M262 74l-2 24M286 76l-4 22'],
        ] },
        { name: 'Highland grass', d: 'M0 64C30 66 60 76 90 92C120 108 150 126 180 140C196 147 206 150 214 152C222 178 232 210 246 240H0Z', r: { sapGreen: 1.5, ochre: 1, white: 1 }, x: [
          ['lite', 'M0 64C30 66 60 76 90 92C60 84 30 77 0 75Z'],
          ['shade', 'M0 196C70 186 150 196 246 240H0Z'], ['shade', 'M0 222C80 214 160 220 230 240H0Z'],
          ['crease', scatter(41, 34, 6, 120, 220, 236, (x, y) => `M${x} ${y}l-2-6M${n1(x + 3)} ${y}v-7M${n1(x + 6)} ${y}l2-6`)],
          ['lite', scatter(42, 16, 150, 140, 210, 170, (x, y) => `M${x} ${y}l-1-4M${n1(x + 2)} ${y}v-5`)],
        ] },
        { name: 'Sea cliffs', d: 'M214 152C240 160 270 168 300 172V198C290 196 280 202 268 200C262 214 258 226 262 240H246C232 210 222 178 214 152Z', r: { rawUmber: 1, ultramarine: 0.5, white: 2 }, x: [
          ['lite', 'M214 152C240 160 270 168 300 172V176C270 172 240 165 216 158Z'],
          ['shade', 'M232 170l6 30M252 174l4 22M274 178l-2 18M244 200l6 34M228 190l8 30'],
          ['shade', 'M268 200C262 214 258 226 262 240H246C240 226 236 214 234 204C246 206 258 204 268 200Z'],
        ] },
        { name: 'Spruce trees', d: spruce(14, 84, 46) + spruce(34, 86, 36) + spruce(52, 92, 28) + spruce(4, 110, 40) + spruce(70, 100, 22) + spruce(196, 150, 26) + spruce(212, 156, 20) + spruce(186, 146, 18), r: { viridian: 1, black: 0.5, sapGreen: 0.5 }, x: [
          ['lite', 'M14 38l5 12M34 50l4 9M52 64l3 7M196 124l3 7'],
        ] },
        { name: 'Dirt trail', d: 'M46 240C72 214 94 204 102 188C108 172 112 158 132 146C142 140 150 136 162 132L167 134C158 140 150 148 150 160C152 174 162 188 158 202C152 218 136 228 148 240Z', r: { rawUmber: 1, ochre: 1, white: 1.5 }, x: [
          ['shade', 'M46 240C72 214 94 204 102 188C98 206 82 224 66 240Z'],
          ['dark', scatter(43, 7, 80, 222, 140, 238, (x, y) => Ec(x, y, 1.2, 0.7))],
          ['lite', 'M124 230q6-3 10 0M118 214q5-2 9 0M132 168q3-2 6 0'],
        ] },
        { name: 'Sun-kissed skin', d: cJ.P([[-1.8, -49], [1.8, -49], [1.8, -45], [-1.8, -45]]) + cJ.P([[-7, -46], [7, -46], [6, -42], [-6, -42]])
            + cJ.P([[-7.5, -46], [-5, -45], [-6.5, -29], [-9, -29.5]]) + cJ.C(-8, -28.5, 1.6)
            + cJ.P([[5, -45], [7.5, -46], [14.5, -31], [12.5, -29.5]]) + cJ.C(14, -30, 1.7)
            
            + cN.E(-5.2, -53, 1.2, 2) + cN.E(5.2, -53, 1.2, 2) + cN.P([[-2.2, -50], [2.2, -50], [2.2, -46], [-2.2, -46]]) + cN.C(-12.7, -26, 1.7) + cN.C(10.4, -28, 1.8),
          r: { white: 4, ochre: 1, burntSienna: 0.5 }, x: [
        ] },
        { name: 'Julia’s grey-green jacket', d: cJ.P([[-6.5, -46], [6.5, -46], [7.4, -27], [-7.4, -27]]) + cJ.P([[-7.5, -46], [-5, -45], [-6.4, -30.4], [-8.9, -30.9]]) + cJ.P([[5, -45], [7.5, -46], [13.6, -32.2], [11.7, -30.9]]),
          r: { sapGreen: 0.5, black: 0.5, white: 3.5 }, x: [
          ['crease', cJ.D('M0 -45L0 -28M-7 -30L7 -30M-4 -38L-6.2 -31M4 -38L6.2 -31')],
          ['shade', cJ.D('M-4.5 -46C-3 -43 3 -43 4.5 -46Z')], ['shade', cJ.P([[2.4, -46], [6.5, -46], [7.4, -27], [3.4, -27]])],
        ] },
        { name: 'Grey hiking pants', d: cJ.P([[-7, -27.5], [7, -27.5], [6.2, -4], [2.6, -4], [0.4, -19], [-1.8, -3.2], [-5.4, -3.2]]), r: { black: 1, white: 2 }, x: [
          ['crease', cJ.D('M0.4 -27L0.4 -19M-3.6 -18L-3.6 -4M4.4 -18L4.4 -5')],
          ['dark', cJ.E(-3.6, -2.2, 2.9, 1.7) + cJ.E(4.4, -3.2, 2.9, 1.7)],
        ] },
        { name: 'Blonde ponytail', d: cJ.C(0, -53, 5.6) + cJ.D('M5.5 -54C6 -49 5 -46 4 -45L-4 -45C-5 -46 -6 -49 -5.5 -54Z') + cJ.D('M-1 -54C6 -52 8 -44 4 -37C3 -42 1 -46 -2 -50Z'), r: { white: 2, ochre: 1, cadYellow: 0.5 }, x: [
          ['crease', cJ.D('M-2 -57C-1 -52 -2 -48 -3 -46M2 -57C2 -52 2 -48 2 -46M1 -52C5 -48 5 -43 4 -39')],
        ] },
        { name: 'Justin’s green sweater', d: cN.P([[-8.5, -48], [8.5, -48], [9.5, -44], [8.5, -27], [-8.5, -27], [-9.5, -44]]) + cN.P([[-9.5, -47], [-6.5, -44], [-11.2, -26.5], [-14.2, -27.8]]) + cN.P([[6.5, -44], [9.5, -47], [11.8, -29.5], [9, -29]]),
          r: { sapGreen: 1, viridian: 1, white: 1, black: 0.5 }, x: [
          ['shade', cN.P([[-6, -46], [6, -46], [6.5, -33], [-6.5, -33]])], ['crease', cN.P([[-6, -46], [6, -46], [6.5, -33], [-6.5, -33]]) + cN.D('M-4 -42L4 -42M-8.5 -29.5L8.5 -29.5')],
          ['lite', cN.P([[-8.5, -48], [8.5, -48], [8.7, -47], [-8.7, -47]])],
        ] },
        { name: 'Dark jeans', d: cN.P([[-8.3, -27.5], [8.3, -27.5], [7.8, -3], [2, -3], [0.3, -18], [-1.5, -3], [-7.3, -3]]), r: { ultramarine: 1, black: 1, white: 0.5 }, x: [
          ['crease', cN.D('M0.3 -27L0.3 -18M-4.5 -20L-4.4 -4M5 -20L5 -4')],
          ['dark', cN.E(-4.5, -2.2, 3.4, 1.8) + cN.E(5, -2.2, 3.4, 1.8)],
        ] },
        { name: 'Justin’s brown hair', d: cN.C(0, -54.5, 5.3) + cN.D('M5 -52C4 -48 -4 -48 -5 -52Z'), r: { burntUmber: 2, white: 0.5 }, x: [
          ['crease', cN.D('M-3 -58C-2 -55 -3 -52 -3 -50M1 -59C1 -55 1 -52 1 -50M4 -57C4 -54 3.5 -52 3.5 -50')],
        ] },
      ],
    },
    {
      id: 'pickleball', title: 'Pickleball Pwnage', by: 'justin', ask: 'You know I aint letting you win', decoys: 4,
      regions: [
        { name: 'Bright sky', d: 'M0 0H300V90H0Z', r: { cerulean: 1, white: 2 }, x: [
          ['lite', Cc(252, 30, 26)], ['spark', Cc(252, 30, 13)],
          ['lite', cloud(30, 36, 60) + cloud(120, 22, 44)],
          ['shade', crown(14, 80, 16) + crown(44, 76, 20) + crown(80, 82, 14) + crown(112, 78, 18) + crown(150, 82, 15) + crown(186, 76, 19) + crown(222, 82, 14) + crown(256, 78, 18) + crown(290, 80, 16)],
        ] },
        { name: 'Windscreen fence', d: 'M0 84H300V118H0Z', r: { viridian: 1, sapGreen: 1, black: 0.5 }, x: [
          ['lite', 'M0 84H300V86.5H0Z'], ['crease', 'M2 84v34M62 84v34M122 84v34M182 84v34M242 84v34M298 84v34'],
          ['shade', 'M0 112H300V118H0Z'],
        ] },
        { name: 'Blue court', d: 'M0 118H300V240H0Z', r: { ultramarine: 1, cerulean: 1, white: 1.5 }, x: [
          ['line', 'M22 126H278M-6 232H306M22 126L-6 232M278 126L306 232M120 126L96 232M212 126L188 232M22 179H120M188 179H292'],
          ['shade', Ec(76, 230, 22, 4) + Ec(226, 228, 20, 4)],
          ['lite', 'M0 118H300V121H0Z'],
        ] },
        { name: 'The net', d: P([[174, 108], [174, 126], [126, 236], [126, 198]]) + P([[172.5, 104], [175.5, 104], [175.5, 127], [172.5, 127]]) + P([[124.2, 192], [127.8, 192], [127.8, 238], [124.2, 238]]), r: { black: 2, white: 0.5 }, x: [
          ['line', netMesh],
          ['spark', P([[174, 108], [174, 111], [126, 201.5], [126, 198]])],
        ] },
        { name: 'Justin’s skin', d: pJu.E(0, -56, 5.2, 6.2) + pJu.P([[-2, -51], [2, -51], [2, -46], [-2, -46]])
            + pJu.P([[7.5, -45], [10, -46.5], [16.5, -57], [14.5, -59]]) + pJu.C(15.8, -58.6, 1.8)
            + pJu.P([[-8.5, -44], [-6.5, -42], [-12, -29], [-14, -30.5]]) + pJu.C(-13.4, -29.4, 1.8)
            + pJu.P([[-7.5, -16], [-3.5, -16], [-4.5, -3], [-7.5, -3]]) + pJu.P([[2, -16], [6, -16], [8.2, -3], [5.2, -3]])
            + pJu.E(-5.3, -56, 1.1, 1.9) + pJu.E(5.3, -56, 1.1, 1.9),
          r: { white: 4, cadRed: 0.5, rawUmber: 0.5 }, x: [
          ['dark', pJu.C(-2, -57.3, 0.75) + pJu.C(2.2, -57.3, 0.75)],
          ['ink', pJu.D('M-3.4 -59.6L-0.9 -59.9M1 -59.9L3.6 -59.6')],
          ['spark', pJu.E(-6, -1.6, 3.4, 1.8) + pJu.E(6.8, -1.6, 3.4, 1.8)],
        ] },
        { name: 'Green tee', d: pJu.P([[-8, -47], [8, -47], [9.5, -42], [8.5, -26], [-8.5, -26], [-9.5, -42]]) + pJu.P([[8, -47], [11.5, -44], [9.5, -40.5], [7.5, -42]]) + pJu.P([[-8, -47], [-11, -42], [-8.6, -40], [-7, -43]]),
          r: { sapGreen: 1, viridian: 1, white: 1 }, x: [
          ['shade', pJu.P([[2, -47], [8, -47], [9.5, -42], [8.5, -26], [3, -26]])],
          ['crease', pJu.D('M-2.5 -47Q0 -44.6 2.5 -47M-6 -36L-4 -33')],
        ] },
        { name: 'Dark shorts', d: pJu.P([[-8.5, -26.5], [8.5, -26.5], [9, -15.5], [1.2, -15.5], [0, -21], [-1.2, -15.5], [-9, -15.5]]), r: { ultramarine: 1, black: 1, white: 0.5 }, x: [
          ['crease', pJu.D('M0 -26L0 -21M-8.8 -18L-1.4 -18')],
        ] },
        { name: 'Brown hair and beard', d: pJu.D('M-5.6 -57C-6.2 -64 -2 -66.6 1 -66.2C5 -66 6.4 -62 5.6 -57C4.6 -60.5 2 -62 0 -62C-2.6 -62 -4.6 -60.5 -5.6 -57Z')
            + pJu.D('M-5.3 -57C-5.6 -51 -3 -48.2 0 -48.2C3 -48.2 5.6 -51 5.3 -57C4.4 -54.6 3 -53.6 1.8 -54.2C0.6 -54.8 -0.6 -54.8 -1.8 -54.2C-3 -53.6 -4.4 -54.6 -5.3 -57Z'),
          r: { burntUmber: 2, white: 0.5 }, x: [
          ['spark', pJu.D('M-2.2 -52.6Q0 -50.8 2.2 -52.6Q0 -51.8 -2.2 -52.6Z')],
          ['crease', pJu.D('M-3 -64C-1 -63 1 -63.4 3 -64.6')],
        ] },
        { name: 'Julia’s olive skin', d: pJa.E(0, -52.5, 4.8, 5.8) + pJa.P([[-1.8, -47.5], [1.8, -47.5], [1.8, -43], [-1.8, -43]]) + pJa.P([[-6, -44.5], [6, -44.5], [5.5, -41], [-5.5, -41]])
            + pJa.P([[-6.5, -44], [-4.6, -42], [-12, -37.5], [-13.2, -39.8]]) + pJa.C(-13.4, -38.6, 1.6)
            + pJa.P([[4.6, -42], [6.5, -44], [9.6, -36], [7.6, -35]]) + pJa.P([[7.6, -35], [9.6, -36], [6.4, -31], [5, -32]])
            + pJa.P([[-6, -25], [-2.5, -25], [-3.6, -3], [-6.6, -3]]) + pJa.P([[2.5, -25], [6, -25], [7.4, -3], [4.4, -3]]),
          r: { white: 3, ochre: 1, burntSienna: 0.5 }, x: [
          ['dark', pJa.C(-1.9, -53.6, 0.7) + pJa.C(1.9, -53.6, 0.7)],
          ['spark', pJa.D('M-2 -50.2Q0 -48.2 2 -50.2Z') + pJa.E(-5.4, -1.6, 3, 1.7) + pJa.E(6.2, -1.6, 3, 1.7)],
        ] },
        { name: 'Pink athletic dress', d: pJa.P([[-5.2, -44.6], [-3.4, -44.6], [0, -41.6], [3.4, -44.6], [5.2, -44.6], [5.4, -33], [9.6, -23], [-9.6, -23], [-5.4, -33]]),
          r: { alizarin: 0.5, cadRed: 0.5, white: 3 }, x: [
          ['spark', pJa.P([[-5.3, -42], [-4.5, -42], [-4.6, -33], [-5.5, -33]]) + pJa.P([[5.3, -42], [4.5, -42], [4.6, -33], [5.5, -33]])],
          ['crease', pJa.D('M-5.4 -33L5.4 -33M-3 -32L-5 -23.5M0 -32L0 -23.5M3 -32L5 -23.5')],
          ['shade', pJa.P([[1.6, -33], [5.4, -33], [9.6, -23], [5, -23]])],
        ] },
        { name: 'Long blonde hair', d: pJa.D('M-5.4 -52C-6 -60 -2 -62.6 0.6 -62.4C4 -62.2 6 -59 5.4 -52C4.2 -56 1.4 -58 -1 -57.6C-3 -57.2 -4.6 -55.4 -5.4 -52Z')
            + pJa.D('M-4.7 -53C-5 -51 -4.8 -49 -4.6 -46C-4.6 -42 -5.4 -39.4 -6.8 -38C-7.6 -42 -7 -48 -5.4 -53Z') + pJa.D('M5.4 -53C7 -48 7.6 -42 6.8 -38C5.4 -39.4 4.6 -42 4.6 -46C4.8 -49 5 -51 4.7 -53Z'),
          r: { white: 2, ochre: 1, cadYellow: 0.5 }, x: [
          ['crease', pJa.D('M-5.6 -50C-6.2 -46 -6.2 -42 -6 -40M5.6 -50C6.2 -46 6.2 -42 6 -40M-2 -60C0 -58.6 2.4 -58.6 4 -59.6')],
        ] },
        { name: 'Paddles', d: pJu.E(19.5, -65, 4.4, 5.4) + pJu.P([[15, -59.6], [16.6, -58.2], [18.6, -61.4], [17.2, -62.2]]) + pJa.E(-19, -41, 4.2, 5.2) + pJa.P([[-13.8, -39.6], [-14.4, -37.6], [-16.4, -39.2], [-15.8, -40.6]]),
          r: { cadRed: 1, burntSienna: 0.5 }, x: [
          ['lite', pJu.E(18.2, -66.4, 2, 2.6) + pJa.E(-20, -42.4, 2, 2.4)], ['crease', pJu.E(19.5, -65, 3.4, 4.4) + pJa.E(-19, -41, 3.2, 4.2)],
        ] },
        { name: 'Pickleball', d: Cc(146, 100, 4.2), r: { lemon: 1, sapGreen: 0.5, white: 1 }, x: [
          ['dark', Cc(144.6, 98.8, 0.8) + Cc(147.6, 99.6, 0.8) + Cc(145.6, 102, 0.8)],
          ['line', 'M126 106h12M122 112h14M130 100h8'],
        ] },
      ],
    },
    {
      id: 'bowlbros', title: 'Imminent Disaster', by: 'hank', ask: 'What came first: the Sully or the Hank?', decoys: 4,
      regions: [
        { name: 'Mint wall', d: 'M0 0H300V170H0Z', r: { white: 3, cerulean: 0.5, sapGreen: 0.5 }, x: [
          ['lite', 'M30 0h44l-40 170h-44zM96 0h20l-40 170h-20z'], ['shade', 'M0 158H300V170H0Z'],
        ] },
        { name: 'Wood floor', d: 'M0 166H300V240H0Z', r: { burntUmber: 1, black: 0.5, white: 1 }, x: [
          ['crease', 'M0 186H300M0 210H300M40 166v20M150 166v20M250 166v20M90 186v24M200 186v24M20 210v30M130 210v30M240 210v30'],
          ['shade', Ec(150, 218, 66, 8)], ['lite', 'M0 166H300V169H0Z'],
        ] },
        { name: 'A bowl far too small', d: 'M96 176C98 200 116 214 150 214C184 214 202 200 204 176Z' + Ec(150, 176, 54, 8) + P([[128, 212], [172, 212], [170, 220], [130, 220]]), r: { cerulean: 1, white: 3 }, x: [
          ['lite', 'M104 186C110 202 124 208 140 210C124 204 112 196 108 184Z'], ['shade', 'M180 210C194 204 200 194 202 180C204 200 194 210 180 214Z'],
          ['ink', 'M58 196l-8 2M60 204l-7 5M244 196l8 2M242 204l7 5'],
        ] },
        { name: 'Blue bowl stripe', d: 'M100 188C130 194 170 194 200 188L198 196C170 202 130 202 102 196Z', r: { ultramarine: 1, white: 1 }, x: [
          ['spark', Cc(126, 195, 1.6) + Cc(150, 197, 1.6) + Cc(174, 195, 1.6)],
        ] },
        { name: 'Hank’s orange fur', d: 'M64 184C56 150 72 112 108 108C140 108 160 140 158 186C140 192 120 194 100 190C84 192 70 190 64 184Z' + catHead(104, 84, 28) + 'M70 190C54 194 50 206 56 218C58 224 50 226 46 220C36 202 44 184 66 180Z',
          r: { ochre: 2, cadRed: 0.5, white: 1 }, x: [
          ['lite', Ec(104, 96, 12, 8) + Ec(110, 146, 16, 26)],
          ['ink', catMouth(104, 84, 28)],
          ['shade', 'M64 186C60 170 62 150 70 136C70 156 74 172 80 186Z'],
        ] },
        { name: 'Hank’s stripes', d: P([[97, 62], [100, 74], [102, 62]]) + P([[103, 60], [104, 74], [107, 60]]) + P([[109, 62], [108, 74], [112, 62]])
            + 'M66 140q10-6 18 2q-10-2-18 4zM62 160q10-4 18 4q-10-2-18 2zM140 136q8-6 14 0q-8 0-14 4zM146 156q6-4 12 2q-6-1-12 2zM50 204q6-4 10 2q-6-1-10 2z'
            + P([[74, 82], [82, 84], [74, 86]]) + P([[134, 82], [126, 84], [134, 86]]), r: { burntSienna: 2, cadRed: 0.5 } },
        { name: 'Sully’s brown fur', d: 'M142 186C140 140 160 108 194 106C230 108 246 150 238 186C222 192 200 194 182 190C164 194 150 192 142 186Z' + catHead(196, 82, 27) + fur(196, 88, 32, 26, 20, 160, 14, 0.82)
            + 'M236 170C262 172 276 190 270 214C266 228 252 232 246 224C256 214 258 196 238 186Z' + fur(262, 206, 14, 22, -70, 110, 12, 0.78),
          r: { burntUmber: 1, ochre: 1, white: 1 }, x: [
          ['crease', 'M146 150l-5 3M144 166l-5 2M238 140l5 2M242 158l5 1M254 182l6 1M268 196l5-1'],
          ['lite', Ec(196, 94, 11.5, 7.5)],
          ['ink', catMouth(196, 82, 27)],
        ] },
        { name: 'Sully’s dark streaks', d: P([[189, 60], [192, 72], [194, 60]]) + P([[195, 58], [196, 72], [199, 58]]) + P([[201, 60], [200, 72], [204, 60]])
            + 'M226 128q10 4 16 0q-6 10-16 0zM232 150q8 2 12-2q-2 10-12 2zM154 132q8 4 14 0q-6 8-14 0zM148 152q8 2 12-2q-4 8-12 2zM250 186q10 0 18 6q-10 2-18-6zM256 208q10 0 14 6q-8 2-14-6z'
            + P([[166, 80], [174, 82], [166, 84]]) + P([[226, 80], [218, 82], [226, 84]]), r: { burntUmber: 1, black: 1 } },
        { name: 'Sully’s white chest', d: fur(196, 122, 14, 20, 0, 360, 30, 0.93), r: { white: 5, ochre: 0.5 }, x: [
          ['crease', 'M190 124l3 4M200 132l3 4M192 140l2 4'],
        ] },
        { name: 'Hank’s grumpy eyes', d: catEyes(104, 84, 28), r: { cadYellow: 1, lemon: 1 }, x: [
          ['dark', catPupils(104, 84, 28)], ['ink', 'M88 78.6h11M109 78.6h11'],
          ['shade', 'M88 77.6h11v3h-11zM109 77.6h11v3h-11z'],
        ] },
        { name: 'Sully’s happy eyes', d: catEyes(196, 82, 27), r: { sapGreen: 1, lemon: 1 }, x: [
          ['dark', catPupils(196, 82, 27)], ['spark', Cc(187, 78, 1.2) + Cc(207.5, 78, 1.2)],
        ] },
        { name: 'Pink noses and ears', d: catEars(104, 84, 28) + catNose(104, 84, 28) + catEars(196, 82, 27) + catNose(196, 82, 27), r: { alizarin: 0.5, white: 3 } },
      ],
    },
    {
      id: 'longhank', title: 'Da Long Way', by: 'hank', ask: 'Biiiiiiiiiiiig stretch!', decoys: 4,
      regions: [
        { name: 'Sage wall', d: 'M0 0H300V240H0Z', r: { white: 4, sapGreen: 0.5, ochre: 0.5 }, x: [
          ['lite', 'M110 90h80l50 110h-180z'],
        ] },
        { name: 'Sunny window', d: 'M104 12H196V88H104Z', r: { cerulean: 1, white: 3 }, x: [
          ['lite', cloud(116, 40, 34) + cloud(156, 64, 28)],
          ['crease', 'M104 12H196V88H104ZM150 12V88M104 50H196'], ['lite', 'M100 88H200V93H100Z'],
        ] },
        { name: 'Wooden floor', d: 'M0 196H300V240H0Z', r: { burntSienna: 1, rawUmber: 1, white: 1 }, x: [
          ['crease', 'M0 214H300M60 196v18M170 196v18M270 196v18M20 214v26M120 214v26M220 214v26'],
          ['shade', 'M30 196H270V204H30Z'],
        ] },
        { name: 'Tape measure', d: 'M14 222H286V232H14Z' + Cc(14, 227, 9), r: { cadYellow: 1, white: 1 }, x: [
          ['ink', Array.from({ length: 27 }, (_, i) => `M${24 + i * 10} 222v${i % 5 ? 3 : 6}`).join('')],
          ['dark', Cc(14, 227, 3)], ['shade', 'M14 230H286V232H14Z'],
        ] },
        { name: 'Navy couch', d: 'M50 92Q50 80 64 80H236Q250 80 250 92V160H50ZM30 122Q30 108 44 108H64V200H30ZM236 108H256Q270 108 270 122V200H236ZM30 150H270V200H30Z', r: { ultramarine: 1, black: 0.5, white: 1 }, x: [
          ['lite', 'M64 80H236Q250 80 250 92V96Q248 86 236 86H64Q52 86 50 96V92Q50 80 64 80Z'],
          ['crease', 'M150 84V150M64 112V198M236 112V198M64 176H236'],
          ['dark', 'M36 200h8v6h-8zM256 200h8v6h-8z'],
        ] },
        { name: 'Plum pillow', d: 'M196 104Q194 96 202 96H234Q242 96 240 104L238 140Q238 148 230 148H204Q196 148 196 140Z', r: { alizarin: 0.5, dioxazine: 0.5, white: 2 }, x: [
          ['crease', 'M202 104L232 140M232 104L202 140'], ['shade', 'M196 132H240V148H196Z'],
        ] },
        { name: 'Hank’s orange fur', d: 'M70 126C110 118 190 118 234 126C248 130 248 150 234 154C190 160 110 160 70 154C58 150 58 130 70 126Z' + catHead(48, 120, 20)
            + P([[62, 130], [64, 141], [10, 148], [8, 141]]) + P([[64, 143], [67, 152], [12, 162], [10, 155]]) + Ec(8, 144.5, 5, 4.4) + Ec(10, 158.5, 5, 4.4)
            + P([[236, 132], [238, 142], [290, 147], [290, 139]]) + P([[234, 145], [236, 154], [287, 164], [289, 156]]) + Ec(291, 143, 5, 4.4) + Ec(289, 160, 5, 4.4)
            + 'M240 150C258 162 262 186 256 214C254 220 248 220 248 214C252 188 248 168 234 156Z',
          r: { ochre: 2, cadRed: 0.5, white: 1 }, x: [
          ['lite', Ec(48, 130, 9, 6)],
          ['ink', catSleep(48, 120, 20)],
          ['shade', 'M70 154C110 160 190 160 234 154C200 164 110 164 70 154Z'],
        ] },
        { name: 'Hank’s cream belly', d: 'M78 146C120 154 190 154 228 146C214 158 110 158 78 146Z', r: { white: 5, ochre: 0.5 }, x: [
          ['crease', 'M100 151q5 3 10 0M140 153q5 3 10 0M180 152q5 3 10 0'],
        ] },
        { name: 'Hank’s many stripes', d: longStripes + P([[42, 100], [45, 110], [47, 100]]) + P([[48, 99], [49, 110], [52, 99]]) + P([[53, 100], [52, 110], [56, 100]])
            + 'M30 144l4-6l3 1l-4 6zM42 146l4-6l3 1l-4 6zM272 140l4 6l-3 1l-4-6zM262 152l4 6l-3 1l-4-6zM250 176q6 2 8 8q-6-2-8-8zM252 196q5 2 6 8q-5-2-6-8z', r: { burntSienna: 2, cadRed: 0.5 } },
        { name: 'Pink nose, beans and a blep', d: catEars(48, 120, 20) + catNose(48, 120, 20) + 'M46 128.6h4v3q-2 2.4-4 0z' + Cc(5, 144.5, 1.5) + Cc(7, 158.5, 1.5) + Cc(294, 143, 1.5) + Cc(292, 160, 1.5), r: { alizarin: 0.5, white: 3 } },
      ],
    },
  ];

  // Small seeded random generator (mulberry32).
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const hashStr = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const shuffle = (arr, rand) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };

  // Pick decoy tubes. Later chapters choose decoys whose daylight colour sits
  // close to the real tubes, so they're more tempting.
  function pickDecoys(recipe, count, closeness, rand) {
    const used = Object.keys(recipe);
    const others = PM.TUBES.filter((t) => !used.includes(t.id));
    const lab = (id) => PM.colorOf({ [id]: 1 }).day.lab;
    const scored = others.map((t) => {
      const dist = Math.min(...used.map((u) => PM.deltaE(lab(u), lab(t.id))));
      return { id: t.id, key: closeness * dist + (1 - closeness) * rand() * 60 };
    });
    scored.sort((a, b) => a.key - b.key);
    return scored.slice(0, count).map((s) => s.id);
  }

  // The tubes offered on a restoration level, in palette order.
  function levelTubes(ci, ri) {
    const ch = CHAPTERS[ci], reg = ch.regions[ri];
    const rand = rng(hashStr(ch.id + ':' + ri));
    const decoys = pickDecoys(reg.r, ch.decoys, ci / (CHAPTERS.length - 1), rand);
    return shuffle([...Object.keys(reg.r), ...decoys], rand);
  }

  // Shifting Light commissions: random recipes from a seed. Each comes with a
  // look-alike tube on the palette that matches in daylight but not in others.
  const labUnder = (recipe, light) => PM.spectrumToLab(PM.mix(recipe), light);

  // Best daylight fake of a target using two tubes from `rest` (+ white if
  // allowed). Returns {d, recipe}.
  function bestFake(targetDay, rest, withWhite) {
    let best = null;
    const parts = [0.5, 1, 1.5, 2, 3];
    const whites = withWhite ? [0, 1, 2, 3, 4] : [0];
    for (let i = 0; i < rest.length; i++) for (let j = i + 1; j < rest.length; j++)
      for (const a of parts) for (const b of parts) for (const w of whites) {
        const r = { [rest[i]]: a, [rest[j]]: b };
        if (w) r.white = w;
        const d = PM.deltaE(targetDay, labUnder(r, 'day'));
        if (!best || d < best.d) best = { d, recipe: r };
      }
    return best;
  }

  // Shifting Light commissions, from a seed. Tries recipes until one has a
  // look-alike: two other tubes on the palette that match it in daylight but
  // drift apart under candle or moon. Those two tubes are the trap.
  function lightCommission(seed) {
    const rand = rng(seed);
    const colored = PM.TUBES.filter((t) => t.id !== 'white' && t.id !== 'black').map((t) => t.id);
    let pick = null;
    for (let attempt = 0; attempt < 40; attempt++) {
      const n = rand() < 0.55 ? 2 : 3;
      const recipe = {};
      shuffle(colored.slice(), rand).slice(0, n).forEach((id) => (recipe[id] = 0.5 + Math.floor(rand() * 4) * 0.5));
      if (rand() < 0.8) recipe.white = 1 + Math.floor(rand() * 5) * 0.5;
      const rest = colored.filter((id) => !(id in recipe));
      const fake = bestFake(labUnder(recipe, 'day'), rest, 'white' in recipe);
      const off = Math.max(PM.deltaE(labUnder(recipe, 'candle'), labUnder(fake.recipe, 'candle')),
        PM.deltaE(labUnder(recipe, 'moon'), labUnder(fake.recipe, 'moon')));
      const score = off - 3 * fake.d;
      if (!pick || score > pick.score) pick = { recipe, fake, off, score };
      if (fake.d < 3.5 && off > 9) break;
    }
    const { recipe, fake } = pick;
    const trap = Object.keys(fake.recipe).filter((id) => id !== 'white');
    const tubes = new Set([...Object.keys(recipe), ...trap]);
    if (!tubes.has('white')) tubes.add('white');
    for (const id of pickDecoys(recipe, 6, 0.5, rand)) { if (tubes.size >= 8) break; tubes.add(id); }
    return { recipe, tubes: shuffle([...tubes], rand), trap, fake: fake.recipe };
  }

  Object.assign(PM, { CHAPTERS, levelTubes, lightCommission, rng, hashStr });
  if (typeof module !== 'undefined') module.exports = PM;
})(typeof globalThis !== 'undefined' ? globalThis : window);

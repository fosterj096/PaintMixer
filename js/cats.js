// Justin and the cats: the critics' lines, cartoon drawings of Hank, Sully and
// Clementine, their random cameos around the screen, and the two excited guys
// who show up for a perfect match.
(function (G) {
  const PM = (G.PM = G.PM || {});
  const OL = '#2b1a10';
  const r1 = (v) => Math.round(v * 10) / 10;
  const E = (x, y, rx, ry) => `M${r1(x - rx)} ${y}a${rx} ${ry} 0 1 0 ${r1(2 * rx)} 0a${rx} ${ry} 0 1 0 ${r1(-2 * rx)} 0Z`;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // ---------- The cats ----------
  const CATS = {
    hank: { name: 'Hank', fur: '#ec9447', dark: '#b65f25', light: '#fde7cb', eye: '#f2c12e', nose: '#e8877c', inner: '#f4b5a4', long: false, stripes: true, chunky: true },
    sully: { name: 'Sully', fur: '#a87f57', dark: '#5a3d25', light: '#f2e3ca', eye: '#c4d14a', nose: '#c98275', inner: '#e6b6a1', long: true, stripes: true, bigTail: true },
    clementine: { name: 'Clementine', fur: '#8e98a7', dark: '#6c7584', light: '#d6dce5', eye: '#95d84f', nose: '#6e7280', inner: '#c6abb4', long: true, stripes: false },
  };
  const CAT_IDS = Object.keys(CATS);

  // Jagged fur ring: points around an ellipse, alternating long and short.
  function fluff(cx, cy, rx, ry, a0, a1, n, k = 0.84) {
    let s = '';
    for (let i = 0; i <= n; i++) {
      const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180, f = i % 2 ? k : 1;
      s += `${i ? 'L' : 'M'}${r1(cx + Math.cos(a) * rx * f)} ${r1(cy + Math.sin(a) * ry * f)}`;
    }
    return s + 'Z';
  }

  // A cat's head, drawn around (50, 38) and about 60 wide. Ears, eyes and the
  // whole head are separate groups so CSS can twitch, blink and tilt them.
  // mood: 'soy' (wide eyes, mouth hanging open) or 'meh' (half-lidded, ears flat).
  function head(c, mood) {
    const st = `stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"`;
    const ear = (side, outer, inner, tuft) => {
      const flat = mood === 'meh' ? ` transform="rotate(${side === 'l' ? -38 : 38} ${side === 'l' ? 34 : 66} 28)"` : '';
      return `<g${flat}><g class="ear e${side}"><path d="${outer}" fill="${c.fur}" ${st}/><path d="${inner}" fill="${c.inner}"/>${c.long ? `<path d="${tuft}" stroke="${c.light}" stroke-width="1.4" stroke-linecap="round"/>` : ''}</g></g>`;
    };
    let s = '<g class="hd">';
    s += ear('l', 'M23 32L27 5L46 19Z', 'M28 26L30 12L40 20Z', 'M30 13l-4-7M31 16l-6-3');
    s += ear('r', 'M77 32L73 5L54 19Z', 'M72 26L70 12L60 20Z', 'M70 13l4-7M69 16l6-3');
    if (c.long) s += `<path d="${fluff(50, 42, 35, 29, 160, 380, 22)}" fill="${c.fur}" ${st}/>`;
    s += `<ellipse cx="50" cy="38" rx="28" ry="24" fill="${c.fur}" stroke="${c.long ? c.dark : OL}" stroke-width="${c.long ? 1 : 1.6}"/>`;
    if (c.long && !c.stripes) s += `<path d="M38 20q12-7 24 0q-12 4-24 0z" fill="${c.light}" opacity=".5"/>`;
    if (c.stripes) s += `<path d="M44 17l2 8M50 15v10M56 17l-2 8M23 35l8 1.5M23 41l8-1M77 35l-8 1.5M77 41l-8-1" stroke="${c.dark}" stroke-width="2.2" stroke-linecap="round"/>`;
    s += `<ellipse cx="50" cy="48" rx="10.5" ry="7.5" fill="${c.light}"/>`;
    s += `<ellipse cx="31" cy="47" rx="5" ry="3" fill="#ff8fa3" opacity=".45"/><ellipse cx="69" cy="47" rx="5" ry="3" fill="#ff8fa3" opacity=".45"/>`;
    if (mood === 'soy') {
      for (const x of [38, 62]) s += `<circle cx="${x}" cy="35" r="8" fill="#fff" stroke="${OL}" stroke-width="1.3"/><circle cx="${x + 1}" cy="35" r="2.6" fill="#1a1008"/>`;
      s += `<path d="M30 23q8-6 15-1M55 22q7-5 15 1" fill="none" stroke="${OL}" stroke-width="1.8" stroke-linecap="round"/>`;
    } else {
      const d = rand(3.6, 6.5).toFixed(2), off = rand(0, 6).toFixed(2);
      s += `<g class="eyes" style="animation-duration:${d}s;animation-delay:-${off}s">`;
      for (const x of [39, 61]) {
        s += `<ellipse cx="${x}" cy="37" rx="5.8" ry="6.4" fill="${c.eye}" stroke="${OL}" stroke-width="1.2"/>`;
        s += `<ellipse cx="${x}" cy="37.6" rx="2.4" ry="4.6" fill="#1a1008"/><circle cx="${x + 1.8}" cy="34.6" r="1.7" fill="#fff"/><circle cx="${x - 1.9}" cy="40" r=".8" fill="#fff"/>`;
      }
      s += '</g>';
      if (mood === 'meh') s += `<path d="M32.5 37.5a6.5 6.5 0 0 1 13 0ZM54.5 37.5a6.5 6.5 0 0 1 13 0Z" fill="${c.fur}" stroke="${OL}" stroke-width="1.2"/>`;
    }
    s += `<path d="M46.5 44h7l-3.5 4z" fill="${c.nose}" stroke="${OL}" stroke-width="1"/>`;
    if (mood === 'soy') s += `<path d="${E(50, 55, 7.5, 8)}" fill="#4a1616" stroke="${OL}" stroke-width="1.3"/><path d="M44.5 59q5.5-5 11 0q-2.5 3.5-5.5 3.5t-5.5-3.5z" fill="#e46c7c"/><path d="M45.5 48.5h9v2.6h-9z" fill="#fff"/>`;
    else if (mood === 'meh') s += `<path d="M50 48v2.5M45 52h10" fill="none" stroke="${OL}" stroke-width="1.2" stroke-linecap="round"/>`;
    else s += `<path d="M50 48v2.5M50 50.5q-3 3-6 1M50 50.5q3 3 6 1" fill="none" stroke="${OL}" stroke-width="1.2" stroke-linecap="round"/>`;
    s += `<path d="M38 47l-17-2M38 50l-17 2M62 47l17-2M62 50l17 2" stroke="${c.long ? '#fff' : OL}" stroke-opacity=".75" stroke-width=".9" stroke-linecap="round"/>`;
    return s + '</g>';
  }

  const paw = (c, x, y) => `<path d="${E(x, y, 10, 7)}" fill="${c.long ? c.light : c.fur}" stroke="${OL}" stroke-width="1.6"/><path d="M${x - 4} ${y - 4}v4M${x} ${y - 5}v5M${x + 4} ${y - 4}v4" stroke="${OL}" stroke-width=".9" stroke-linecap="round"/>`;

  // A thick tail stroke with an outline, and a fluffy tip for the long-haired cats.
  function tail(c, d, tw, tip) {
    let s = `<path d="${d}" fill="none" stroke="${OL}" stroke-width="${tw + 3.5}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c.fur}" stroke-width="${tw}" stroke-linecap="round"/>`;
    if (c.long && tip) s += `<path d="${fluff(tip[0], tip[1], tw * 0.62, tw * 0.5, 0, 360, 14, 0.62)}" fill="${c.fur}" stroke="${OL}" stroke-width="1.3"/>`;
    return s;
  }
  const tw = (c, n) => (c.bigTail ? n + 9 : c.long ? n + 4 : n);
  const wrap = (vb, body) => `<svg viewBox="${vb}" aria-hidden="true"><g class="all">${body}</g></svg>`;

  // The sitting body (feet at the bottom of a 112-high box), shared by sit, perch and soy.
  function sitBody(c) {
    const st = `stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"`;
    let s = `<path d="M28 108C22 84 30 62 50 60C70 62 78 84 72 108Z" fill="${c.fur}" ${st}/>`;
    s += c.long ? `<path d="${fluff(50, 72, 13, 18, 10, 170, 18, 0.9)}" fill="${c.light}"/>` : `<ellipse cx="50" cy="80" rx="10" ry="15" fill="${c.light}"/>`;
    if (c.stripes) s += `<path d="M30 82q6 2 8 8M70 82q-6 2-8 8M29 96q6 1 8 6M71 96q-6 1-8 6" stroke="${c.dark}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    return s + `<path d="M42 90v15M58 90v15" stroke="${OL}" stroke-width="1.2" stroke-linecap="round"/>`;
  }

  // Poses: head (avatar), peek (head and paws over an edge), sit (whole cat),
  // perch (sitting with the tail hanging down), climb (clinging on, one arm
  // swatting), paw (a long arm reaching in), walk (side view, facing right),
  // soy (sitting up, pointing at something with its mouth hanging open).
  function catSVG(id, pose, mood) {
    const c = CATS[id];
    const st = `stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"`;
    if (pose === 'head') return `<svg viewBox="12 0 76 ${c.long ? 74 : 64}" aria-hidden="true">${head(c, mood)}</svg>`;
    if (pose === 'peek') {
      return wrap('0 0 100 78', `<path d="M27 78C27 60 36 54 50 54C64 54 73 60 73 78Z" fill="${c.fur}" ${st}/>${head(c, mood)}<g class="kn">${paw(c, 33, 70)}</g><g class="kn k2">${paw(c, 67, 70)}</g>`);
    }
    if (pose === 'sit') {
      let s = `<g class="tail" style="transform-origin:68px 104px">${tail(c, 'M66 104C96 108 104 86 96 68', tw(c, 10), [96, 68])}`;
      if (c.stripes && !c.bigTail) s += `<path d="M84 104l4-6M94 94l5-3M98 82l5 0" stroke="${c.dark}" stroke-width="2.4" stroke-linecap="round"/>`;
      s += '</g>';
      s += `<g class="breathe">${sitBody(c)}<g class="kn">${paw(c, 42, 106)}</g><g class="kn k2">${paw(c, 58, 106)}</g><g transform="translate(0 2)">${head(c, mood)}</g></g>`;
      return wrap('0 0 112 112', s);
    }
    if (pose === 'perch') {
      let s = `<g class="tail" style="transform-origin:64px 104px">${tail(c, 'M64 104C84 114 86 150 80 196', tw(c, 10), [80, 194])}</g>`;
      s += `<g class="breathe">${sitBody(c)}${paw(c, 42, 106)}${paw(c, 58, 106)}<g transform="translate(0 2)">${head(c, mood)}</g></g>`;
      return wrap('0 0 112 200', s);
    }
    if (pose === 'soy') {
      const leg = (d) => `<path d="${d}" stroke="${OL}" stroke-width="12" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${c.fur}" stroke-width="8.5" stroke-linecap="round" fill="none"/>`;
      let s = `<g transform="translate(-2 33) scale(1.12)"><g class="tail" style="transform-origin:34px 104px">${tail(c, 'M36 104C6 108 0 84 10 64', tw(c, 10), [10, 64])}</g>`;
      s += sitBody(c) + paw(c, 42, 106) + paw(c, 58, 106);
      s += `<g transform="translate(0 2)">${head(c, mood || 'soy')}</g>`;
      s += `<g class="point">${leg('M66 78L100 44')}<path d="${E(103, 40, 7.5, 6.5)}" fill="${c.long ? c.light : c.fur}" ${st}/><path d="M106 34l5-6" stroke="${OL}" stroke-width="6.5" stroke-linecap="round"/><path d="M106 34l5-6" stroke="${c.long ? c.light : c.fur}" stroke-width="3.5" stroke-linecap="round"/></g></g>`;
      return wrap('0 0 132 160', s);
    }
    if (pose === 'climb') {
      const leg = (d) => `<path d="${d}" stroke="${OL}" stroke-width="11" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${c.fur}" stroke-width="8" stroke-linecap="round" fill="none"/>`;
      const pad = (x, y) => `<path d="${E(x, y, 6, 5)}" fill="${c.fur}" ${st}/>`;
      let s = `<g class="tail" style="transform-origin:50px 130px">`;
      s += `<path d="M50 130C64 146 56 160 68 168" fill="none" stroke="${OL}" stroke-width="13" stroke-linecap="round"/><path d="M50 130C64 146 56 160 68 168" fill="none" stroke="${c.fur}" stroke-width="9.5" stroke-linecap="round"/></g>`;
      s += `<g class="kick">${leg('M40 126L14 132') + leg('M44 140L16 152') + pad(11, 132) + pad(13, 152)}</g>`;
      s += `<g class="wiggle"><path d="${E(50, 104, c.chunky ? 25 : 21, 36)}" fill="${c.fur}" ${st}/>`;
      if (c.stripes) s += `<path d="M30 92q20 6 40 0M27 106q23 6 46 0M30 120q20 6 40 0" stroke="${c.dark}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
      s += leg('M36 82L12 90') + pad(9, 90);
      s += `<g class="swat" style="transform-origin:36px 68px">${leg('M36 68L16 10')}<path d="${E(15, 7, 7, 6)}" fill="${c.fur}" ${st}/><path d="${E(15, 8, 2.5, 2.5)}${E(10, 3, 1.4, 1.4)}${E(15, 1.5, 1.4, 1.4)}${E(20, 3, 1.4, 1.4)}" fill="${c.inner}"/></g>`;
      return wrap('0 0 90 170', s + `<g transform="translate(20 20) scale(.7)">${head(c, mood)}</g></g>`);
    }
    if (pose === 'paw') {
      let s = `<svg viewBox="0 0 400 44" aria-hidden="true" preserveAspectRatio="xMaxYMid meet">`;
      s += `<path d="M0 8H368a14 14 0 0 1 0 28H0Z" fill="${c.fur}" ${st}/>`;
      if (c.long) s += `<path d="M300 8l6-6 6 6 6-6 6 6 6-6 6 6M300 36l6 6 6-6 6 6 6-6 6 6 6-6" fill="${c.fur}" ${st}/>`;
      if (c.stripes) s += `<path d="M334 9l-6 26M306 9l-6 26M278 9l-6 26M250 9l-6 26" stroke="${c.dark}" stroke-width="3" stroke-linecap="round"/>`;
      s += `<g class="toes"><path d="${E(380, 22, 17, 15)}" fill="${c.long ? c.light : c.fur}" ${st}/>`;
      s += `<path d="${E(376, 22, 5, 6)}${E(389, 12, 3, 3)}${E(393, 22, 3, 3)}${E(389, 32, 3, 3)}" fill="${c.inner}"/></g>`;
      return s + '</svg>';
    }
    if (pose === 'lie') {
      // Lying stretched out on its side, front paws reaching forward, very long.
      let s = `<g class="tail" style="transform-origin:40px 56px">${tail(c, 'M42 56C20 62 8 52 6 40', c.bigTail ? 22 : 12, [6, 40])}</g><g class="breathe">`;
      s += `<path d="M36 50C38 34 60 28 110 28C150 28 168 34 170 50C168 64 150 70 104 70C60 70 36 66 36 50Z" fill="${c.fur}" ${st}/>`;
      s += `<path d="M60 66C80 70 140 70 160 62C140 60 80 60 60 66Z" fill="${c.light}"/>`;
      if (c.stripes) s += `<path d="M70 30q4 8 0 16M86 29q4 9 0 18M102 28q4 9 0 18M118 28q4 9 0 18M134 30q4 8 0 16" stroke="${c.dark}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      if (c.long) s += `<path d="${fluff(104, 50, 70, 22, 20, 160, 22, 0.9)}" fill="none" stroke="${OL}" stroke-width="1" opacity=".5"/>`;
      s += `<path d="M150 62h48a6 6 0 0 1 0 10h-48z" fill="${c.long ? c.light : c.fur}" ${st}/><path d="M146 55h56a6 6 0 0 1 0 10h-56z" fill="${c.long ? c.light : c.fur}" ${st}/></g>`;
      s += `<g transform="translate(138 6) scale(.74)">${head(c, mood)}</g>`;
      return wrap('0 0 230 76', s);
    }
    if (pose === 'walk') {
      const leg = (x, cls) => `<g class="lg ${cls}" style="transform-origin:${x}px 60px"><path d="M${x} 58v32" stroke="${OL}" stroke-width="11" stroke-linecap="round"/><path d="M${x} 58v32" stroke="${c.fur}" stroke-width="7.5" stroke-linecap="round"/></g>`;
      let s = `<g class="tail" style="transform-origin:34px 50px">${tail(c, 'M36 50C16 46 10 26 18 10', tw(c, 9), [18, 10])}</g>`;
      s += leg(44, 'l1') + leg(100, 'l2');
      s += `<g class="bounce"><path d="${E(72, 56, 38, 18)}" fill="${c.fur}" ${st}/>`;
      if (c.long) s += `<path d="M40 64l5 8 5-6 5 8 5-6 5 8 5-6 5 8 5-6 5 8 5-6 5 6" fill="${c.fur}" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>`;
      if (c.stripes) s += `<path d="M58 40q4 10 0 20M72 38q4 11 0 22M86 40q4 10 0 20" stroke="${c.dark}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
      s += `</g>` + leg(54, 'l2') + leg(92, 'l1');
      s += `<g class="bounce"><g class="hd"><path d="M104 30l1-16 10 9zM118 24l9-11 2 15z" fill="${c.fur}" ${st}/><path d="M106 26l1-8 5 5z" fill="${c.inner}"/>`;
      s += `<circle cx="114" cy="40" r="16" fill="${c.fur}" ${st}/>`;
      if (c.stripes) s += `<path d="M110 26l1 6M116 25v6" stroke="${c.dark}" stroke-width="2" stroke-linecap="round"/>`;
      s += `<ellipse cx="124" cy="46" rx="7" ry="5" fill="${c.light}"/><ellipse cx="117" cy="46" rx="3.5" ry="2" fill="#ff8fa3" opacity=".45"/>`;
      s += `<g class="eyes" style="animation-duration:${rand(3.5, 5).toFixed(2)}s"><ellipse cx="119" cy="38" rx="3" ry="3.8" fill="${c.eye}" stroke="${OL}" stroke-width="1"/><ellipse cx="119.8" cy="38.3" rx="1.1" ry="2.8" fill="#1a1008"/><circle cx="120.6" cy="36.6" r=".9" fill="#fff"/></g>`;
      s += `<path d="M128 43l3 0-1.5 2.4z" fill="${c.nose}"/><path d="M126 47l14-1M126 49l13 2" stroke="${OL}" stroke-opacity=".6" stroke-width=".8"/></g></g>`;
      return wrap('0 0 150 100', s);
    }
    return '';
  }

  // ---------- The critics ----------
  const WHO = { justin: 'Justin', hank: 'Hank', sully: 'Sully', clementine: 'Clementine' };
  const LINES = {
    3: {
      justin: ['“That’s going on the fridge. No. The Art Museum.”', '“Babe. BABE. It’s perfect.”', '“People are saying it might be the best color ever.”', '“Okay, now you’re just showing off.”', '“Yeah, yeah, yeah.. you’re better than me.”'],
      hank: ['Hank sat directly on the painting. This is his highest honour.', 'Hank yelled at it approvingly for four straight minutes.', 'Hank tried to eat the canvas. ', 'Hank won’t stop staring at it..?'],
      sully: ['Sully sat weirdly against the painting. He likes it!', 'Sully kneaded the canvas and purred like a motorboat.', 'Sully fell asleep in front of it.'],
      clementine: ['Clementine is actually really really proud', 'Clementine let you pet her. Once. Don’t push it.', 'Clementine slow blinked at it.. but she has airplane ears.'],
    },
    2: {
      justin: ['“Honestly? Perfect. I can’t see a difference.” (I can, a little.)', '“I could do better. *yawn*”', '“So close. I’d still hang it up.”'],
      hank: ['Hank sniffed it and walked away. Respectfully.', 'Hank sat next to it, not on it. Close.', 'Hank meowed once. Approval pending.'],
      sully: ['Sully blinked twice. Two out of three blinks.', 'Sully laid down beside it. Almost on it.'],
      clementine: ['Clementine flicked her tail. That means “fine”.', 'Clementine looked at it for one whole second. Progress.'],
    },
    1: {
      justin: ['“It’s… very you. I love it. Let’s keep going.”', '“Did Hank walk across this?”', '“It’s… a color. Definitely a color.”'],
      hank: ['Hank wants to play with this one.', 'Hank yawned at it. Rude, but fair.'],
      sully: ['Sully fell asleep halfway through looking at it.', 'Sully is too busy being in the way to rate this one.'],
      clementine: ['Clementine turned her back on it. Classic Clementine.', 'Clementine left the room. Quickly.'],
    },
    0: {
      justin: ['Justin: “Hmm. Maybe a little more… paint?”', 'Justin: “Is that the right colour? Asking for Hank.”'],
      hank: ['Hank looks.. concerned.', 'Hank texted me LMAO when he saw this one.'],
      sully: ['Sully scampered away when he saw this one.', 'Sully has no thoughts on this. How surprising.'],
      clementine: ['Clementine is pretending it doesn’t exist.', 'Clementine says no.. and she means it this time.'],
    },
    done: {
      justin: ['“My artist!!!”', '“This is the best one yet. Even better than the last one!”'],
      hank: ['Hank has claimed it. It is now Hank’s painting.', 'Hank is rubbing his face on the frame. I think he loves it.'],
      sully: ['Sully curled up underneath it and purred.', 'Sully slow-blinked at it for ten minutes straight.'],
      clementine: ['Clementine approves. She will never say so out loud.', 'Clementine sat on top of it for 3 hours straight.'],
    },
  };

  // The critic: often whoever asked for the painting, otherwise anyone.
  function critic(kind, prefer) {
    let who = prefer === 'cats' ? pick(CAT_IDS) : prefer && Math.random() < 0.5 ? prefer : pick(Object.keys(WHO));
    return { who, name: WHO[who], text: pick(LINES[kind][who]) };
  }
  const avatar = (who) => who === 'justin' ? '<span class="av justin" aria-hidden="true">J</span>' : `<span class="av">${catSVG(who, 'head')}</span>`;
  const criticHTML = (c) => `<div class="critic">${avatar(c.who)}<div><b>${c.name}</b><p>${c.text}</p></div></div>`;

  // ---------- The excited guys (a perfect match) ----------
  // Four of them: 0 glasses and stubble, 1 big hair and beard, 2 beanie, 3 bald with a huge beard.
  function guy(v) {
    const k = `stroke="#1b1b1b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const skin = ['#f4d3b6', '#f4d3b6', '#e9bf98', '#f6dcc4'][v], shirt = ['#6d90c9', '#79b97c', '#e8b23a', '#9a6fc4'][v];
    let s = `<svg viewBox="0 0 132 160" aria-hidden="true">`;
    s += `<path d="M14 160C14 124 30 108 58 106C86 108 100 124 102 160Z" fill="${shirt}" ${k}/>`;
    s += `<path d="M46 92h22v18h-22z" fill="${skin}" ${k}/>`;
    s += `<path d="M82 126L114 88" stroke="#1b1b1b" stroke-width="18" stroke-linecap="round"/><path d="M82 126L114 88" stroke="${shirt}" stroke-width="13" stroke-linecap="round"/>`;
    s += `<path d="M120 80l9-10" stroke="#1b1b1b" stroke-width="8" stroke-linecap="round"/><path d="M120 80l9-10" stroke="${skin}" stroke-width="4.5" stroke-linecap="round"/>`;
    s += `<circle cx="116" cy="85" r="8.5" fill="${skin}" ${k}/>`;
    s += `<path d="${E(29, 58, 6, 9)}" fill="${skin}" ${k}/>`;
    s += `<path d="M26 52C24 22 44 6 64 8C86 10 98 28 96 54C95 76 84 96 62 98C40 98 28 80 26 52Z" fill="${skin}" ${k}/>`;
    if (v === 1) {
      s += `<path d="M24 48C16 20 40 -2 66 4C92 6 104 26 98 48C94 34 86 28 78 31C72 19 56 19 48 28C40 25 30 34 24 48Z" fill="#3d2a1c" ${k}/>`;
      s += `<path d="M34 72C38 92 50 100 62 100C78 100 90 88 93 70C88 80 82 84 76 84L50 84C44 84 38 80 34 72Z" fill="#5a3e28" ${k}/>`;
    } else if (v === 3) {
      s += `<path d="M44 16q10-6 22-2" stroke="#fff" stroke-opacity=".8" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      s += `<path d="M28 62C30 100 44 122 62 124C82 122 96 98 96 60C90 74 84 80 76 80C70 92 54 92 46 80C38 80 32 74 28 62Z" fill="#a8562a" ${k}/>`;
    } else {
      if (v === 2) s += `<path d="M24 44C22 14 42 0 62 2C84 2 100 18 98 44Z" fill="#d9534f" ${k}/><path d="M22 46h78v-10H22z" fill="#b33c39" ${k}/><circle cx="62" cy="0" r="7" fill="#fff" ${k}/>`;
      else s += `<path d="M48 16q10-5 20 0" stroke="#fff" stroke-opacity=".7" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M58 8q2-7 7-7M66 9q5-5 9-3M52 10q-1-6 2-9" ${k} fill="none" stroke-width="2"/>`;
      s += `<path d="M30 64C33 90 46 104 62 104C80 104 93 88 95 62C89 74 83 79 76 79C70 92 54 92 46 79C40 79 34 74 30 64Z" fill="${v === 2 ? '#2e2018' : '#6b4a2e'}" ${k}/>`;
      if (!v) s += `<path d="M50 24q12-4 24 0" stroke="#1b1b1b" stroke-opacity=".35" stroke-width="2" fill="none"/>`;
    }
    const mo = v === 1 ? [64, 74, 12, 17] : v === 3 ? [63, 77, 12, 15] : [63, 76, 11, 14];
    s += `<path d="${E(mo[0], mo[1], mo[2], mo[3])}" fill="#4a1616" ${k}/>`;
    s += `<path d="M${mo[0] - 8} ${mo[1] + mo[3] - 7}q8-7 16 0q-3 6-8 6t-8-6z" fill="#e46c7c"/>`;
    s += `<path d="M${mo[0] - 8} ${mo[1] - mo[3] + 3}h16v4.5h-16z" fill="#fff"/>`;
    s += `<path d="M68 50q7 8 1 13" ${k} fill="none" stroke-width="2.4"/>`;
    const g = v === 1 ? 11 : v === 3 ? 12.5 : 9.5;
    s += `<circle cx="52" cy="44" r="${g}" fill="#fff" fill-opacity=".25" ${k} stroke-width="2.6"/><circle cx="79" cy="42" r="${g}" fill="#fff" fill-opacity=".25" ${k} stroke-width="2.6"/>`;
    s += `<path d="M${52 + g} 43h${27 - 2 * g}M${52 - g} 45l-10 5" ${k} fill="none" stroke-width="2.4"/>`;
    s += `<circle cx="54" cy="45" r="2.2" fill="#1b1b1b"/><circle cx="81" cy="43" r="2.2" fill="#1b1b1b"/>`;
    s += `<path d="${v === 2 ? 'M42 32q9-6 18-2M70 30q9-6 16 0' : 'M42 27q9-7 18-2M70 24q9-6 16 0'}" ${k} fill="none"/>`;
    return s + '</svg>';
  }

  // ---------- 3-star celebrations ----------
  // Each perfect match gets the next one in this list: who points in from the
  // left and right, what they yell, and sometimes something silly across the
  // whole screen as well.
  const GY = (v) => guy(v), K = (id, mood) => catSVG(id, 'soy', mood);
  const PARTIES = [
    { l: GY(0), r: GY(1), yl: 'WOAH', yr: 'NO WAY' },
    { l: K('hank'), r: K('sully'), yl: 'MRROW?!', yr: 'NO WAY', fx: 'disco' },
    { l: GY(2), r: GY(3), yl: 'BROOO', yr: 'IT’S REAL', fx: 'rain' },
    { l: K('hank'), r: K('clementine', 'meh'), yl: 'WOAH', yr: 'acceptable.', fx: 'zoomies' },
    { l: GY(1), r: K('sully'), yl: 'BABE!!', yr: 'prrrr?!', fx: 'conga' },
    { l: K('sully'), r: K('clementine'), yl: '*CHIRP*', yr: '…wow.', fx: 'disco' },
    { l: GY(3), r: K('hank'), yl: 'LOOK AT IT', yr: 'AAAAAH', fx: 'rain' },
    { l: GY(0), r: GY(2), yl: 'OMG', yr: 'MUSEUM', fx: 'conga' },
  ];
  let partyAt = 0;
  try { partyAt = +localStorage.getItem('paintmix.party') || 0; } catch (e) { /* no storage */ }

  // Two figures pointing in from both sides at whatever goes in the middle.
  function soyjaks(middle) {
    const p = PARTIES[partyAt % PARTIES.length];
    partyAt = (partyAt + 1) % PARTIES.length;
    try { localStorage.setItem('paintmix.party', String(partyAt)); } catch (e) { /* ignore */ }
    if (p.fx) setTimeout(() => FX[p.fx](), 450);
    return `<div class="soy" aria-label="Two fans pointing at it, amazed">
    <div class="guy g1">${p.l}<span class="yell">${p.yl}</span></div>
    <div class="soy-mid">${middle}</div>
    <div class="guy g2">${p.r}<span class="yell">${p.yr}</span></div></div>`;
  }

  // Full-screen silliness on the cats layer. Nothing here can be tapped, and
  // everything removes itself when its animation ends.
  function prop(html, cls, w) {
    const el = document.createElement('div');
    el.className = `cat party ${cls || ''}`;
    el.innerHTML = html;
    el.style.width = w + 'px';
    layer().append(el);
    return el;
  }
  const run = (el, frames, opts) => { const a = el.animate(frames, Object.assign({ fill: 'both', easing: 'linear' }, opts)); a.onfinish = () => el.remove(); return a; };
  const FX = {
    // All three cats bounce across the bottom in a line.
    conga() {
      const W = 104, y = innerHeight * 0.8 - 40, n = 14;
      CAT_IDS.forEach((id, i) => {
        const el = prop(catSVG(id, 'walk'), 'walk fast', W);
        el.style.top = y + 'px';
        const frames = [];
        for (let k = 0; k <= n; k++) {
          const x = -W - 10 + (innerWidth + W + 20) * k / n;
          frames.push({ transform: `translate(${x}px, ${k % 2 ? -26 : 0}px) rotate(${k % 2 ? -8 : 6}deg)` });
        }
        run(el, frames, { duration: 3400, delay: i * 420 });
      });
    },
    // Cats hop and spin along the bottom while confetti falls.
    disco() {
      confetti(48);
      const W = Math.min(96, innerWidth / 4.2), top = innerHeight - W - 16;
      CAT_IDS.forEach((id, i) => {
        const el = prop(catSVG(id, 'sit'), 'dance', W);
        el.style.top = top + 'px';
        el.style.left = innerWidth * (0.2 + 0.3 * i) - W / 2 + 'px';
        const b = `translateY(${W + 30}px)`, f = [];
        f.push({ transform: b });
        for (let k = 0; k < 8; k++) {
          const up = k % 2 === 0;
          f.push({ transform: `translateY(${up ? -70 - rand(0, 40) : 0}px) rotate(${up ? (k === 4 ? 360 : rand(-25, 25)) : 0}deg) scale(${up ? '.92,1.1' : '1.1,.9'})` });
        }
        f.push({ transform: 'none' }, { transform: b });
        run(el, f, { duration: 4200, delay: i * 160, easing: 'ease-in-out' });
      });
    },
    // It's raining cats.
    rain() {
      for (let i = 0; i < 14; i++) {
        const id = pick(CAT_IDS), w = rand(46, 84);
        const el = prop(catSVG(id, Math.random() < 0.5 ? 'sit' : 'head'), '', w);
        el.style.left = rand(-10, innerWidth - w + 10) + 'px';
        el.style.top = -w - 10 + 'px';
        const spin = rand(-540, 540);
        run(el, [{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(${innerHeight + w * 2 + 20}px) rotate(${spin}deg)` }],
          { duration: rand(1700, 2900), delay: i * 140, easing: 'cubic-bezier(.4,0,.9,.6)' });
      }
    },
    // Hank gets the zoomies: three laps of the screen, flat out.
    zoomies() {
      const W = 112, el = prop(catSVG('hank', 'walk'), 'walk fast', W);
      el.style.transformOrigin = '50% 50%';
      const L = -W - 20, R = innerWidth + 20, ys = [0.22, 0.5, 0.76].map((f) => innerHeight * f);
      const at = (x, y, flip) => ({ transform: `translate(${x}px, ${y}px) scaleX(${flip ? -1 : 1})` });
      run(el, [at(L, ys[0]), at(R, ys[0]), at(R, ys[1], 1), at(L, ys[1], 1), at(L, ys[2]), at(R, ys[2])],
        { duration: 2900, easing: 'ease-in-out' });
    },
  };
  function confetti(n) {
    const cols = ['#e14b4b', '#f2c12e', '#5fbf7f', '#6d90c9', '#e46c7c', '#fbf6ec', '#ec9447'];
    for (let i = 0; i < n; i++) {
      const el = prop('', 'confetti', rand(6, 11));
      el.style.background = pick(cols);
      el.style.height = rand(8, 15) + 'px';
      el.style.left = rand(0, innerWidth) + 'px';
      el.style.top = '-20px';
      run(el, [{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${rand(-60, 60)}px, ${innerHeight + 40}px) rotate(${rand(-720, 720)}deg)` }],
        { duration: rand(2000, 3600), delay: rand(0, 900), easing: 'ease-in' });
    }
  }

  // ---------- Cameos ----------
  // The cats wander in now and then: peeking round an edge, batting at
  // something, strolling past, or sitting on the painting's frame.
  const SOUNDS = ['... wat', 'meow!', 'prrrrrr', 'stop', '*chirp*', ':3', 'feed me', '*slow blink*', 'AAAAAAAAAAAAH!', 'die', 'ily', 'c:', 'ok?', 'no', 'enough', 'dink', 'play with me'];
  let timer = null, active = null, screen = 'title', first = true, perched = null;
  const layer = () => document.getElementById('cats');
  const overlayOn = () => document.getElementById('overlay')?.classList.contains('on');

  function make(id, pose, cls) {
    const el = document.createElement('div');
    el.className = `cat ${cls}`;
    el.innerHTML = catSVG(id, pose);
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', CATS[id].name);
    el.addEventListener('click', (e) => { e.stopPropagation(); meow(el, id); });
    layer().append(el);
    return el;
  }

  function meow(el, id) {
    const r = el.getBoundingClientRect();
    const b = document.createElement('div');
    b.className = 'meow';
    b.textContent = `${CATS[id].name}: ${pick(Array.isArray(SOUNDS) ? SOUNDS : SOUNDS[id] || Object.values(SOUNDS).flat())} ♥`;
    b.style.left = Math.min(Math.max(8, r.left + r.width / 2 - 70), innerWidth - 150) + 'px';
    b.style.top = Math.min(Math.max(8, r.top - 6), innerHeight - 60) + 'px';
    layer().append(b);
    setTimeout(() => b.remove(), 1700);
    // A little hop and a few hearts.
    el.classList.remove('boop'); void el.getBoundingClientRect(); el.classList.add('boop');
    setTimeout(() => el.classList.remove('boop'), 600);
    for (let i = 0; i < 3; i++) {
      const h = document.createElement('div');
      h.className = 'heart';
      h.textContent = '♥';
      h.style.left = r.left + r.width / 2 + rand(-24, 18) + 'px';
      h.style.top = r.top + r.height * 0.3 + 'px';
      h.style.animationDelay = i * 0.12 + 's';
      h.style.setProperty('--dx', rand(-20, 20) + 'px');
      layer().append(h);
      setTimeout(() => h.remove(), 1400);
    }
    if (el._leave) setTimeout(() => el._leave && el._leave(), 450);
  }

  // Run a keyframe animation; resolves when it ends or the cat is shooed away.
  function play(el, frames, ms, leaveFrames) {
    return new Promise((done) => {
      let a = el.animate(frames, { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
      const end = () => { el.remove(); done(); };
      a.onfinish = end;
      el._leave = () => {
        el._leave = null;
        const now = getComputedStyle(el).transform;
        a.cancel();
        a = el.animate([{ transform: now }, { transform: leaveFrames }], { duration: 260, easing: 'ease-in', fill: 'forwards' });
        a.onfinish = end;
      };
    });
  }

  function peek(id, side) {
    const W = 104, H = 81, vw = innerWidth, vh = innerHeight;
    const el = make(id, 'peek', 'peek');
    el.style.width = W + 'px';
    let base, show;
    if (side === 'bottom') { el.style.left = rand(8, vw - W - 8) + 'px'; el.style.top = vh + 'px'; base = 'translate(0,0)'; show = `translate(0,${-0.93 * H}px)`; }
    if (side === 'top') { el.style.left = rand(8, vw - W - 8) + W + 'px'; el.style.top = '0px'; base = 'rotate(180deg)'; show = `translate(0,${0.93 * H}px) rotate(180deg)`; }
    if (side === 'left') { el.style.left = '0px'; el.style.top = rand(vh * 0.15, vh * 0.7) + 'px'; base = 'rotate(90deg)'; show = `translate(${0.93 * H}px,0) rotate(90deg)`; }
    if (side === 'right') { el.style.left = vw + 'px'; el.style.top = rand(vh * 0.15, vh * 0.7) + W + 'px'; base = 'rotate(-90deg)'; show = `translate(${-0.93 * H}px,0) rotate(-90deg)`; }
    return play(el, [{ transform: base }, { transform: show, offset: 0.14 }, { transform: show, offset: 0.86 }, { transform: base }], rand(4200, 6500), base);
  }

  // Bat at an element: an arm reaches in from the nearest side and taps it twice.
  function swat(id, target) {
    const r = target.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > innerHeight) return Promise.resolve();
    const tx = r.left + r.width / 2, ty = r.top + r.height / 2, fromLeft = tx < innerWidth / 2;
    const h = 44, w = h * 400 / 44;
    const el = make(id, 'paw', 'paw' + (fromLeft ? '' : ' flip'));
    el.style.width = w + 'px';
    el.style.top = ty - h / 2 + 'px';
    el.style.left = (fromLeft ? tx - w + 6 : tx - 6) + 'px';
    const out = fromLeft ? `translateX(${-tx - 20}px)` : `translateX(${innerWidth - tx + 20}px)`;
    const back = fromLeft ? 'translateX(-22px)' : 'translateX(22px)';
    const bonk = () => { target.classList.remove('bonk'); void target.offsetWidth; target.classList.add('bonk'); };
    setTimeout(bonk, 1800); setTimeout(bonk, 2400);
    setTimeout(() => target.classList.remove('bonk'), 3200);
    return play(el, [{ transform: out }, { transform: 'translateX(0)', offset: 0.3 }, { transform: back, offset: 0.42 }, { transform: 'translateX(0)', offset: 0.52 }, { transform: 'translateX(0)', offset: 0.7 }, { transform: out }], 2700, out);
  }

  // Stroll along the bottom of the screen.
  function walk(id) {
    const W = 124, left = Math.random() < 0.5;
    const el = make(id, 'walk', 'walk' + (left ? ' flip' : ''));
    el.style.width = W + 'px';
    el.style.top = innerHeight - W * 100 / 150 + 6 + 'px';
    el.style.left = '0px';
    const a = `translateX(${left ? innerWidth + 10 : -W - 10}px)`, b = `translateX(${left ? -W - 10 : innerWidth + 10}px)`;
    return play(el, [{ transform: a }, { transform: b }], (innerWidth + W) * 22, b);
  }

  // Lie down along the bottom of the screen and get longer (Sully's favourite).
  function lie(id) {
    const W = 200, left = Math.random() < 0.5;
    const el = make(id, 'lie', 'walk' + (left ? ' flip' : ''));
    el.style.width = W + 'px';
    el.style.top = innerHeight - W * 76 / 230 + 4 + 'px';
    el.style.left = (left ? innerWidth - W * 0.86 : W * -0.14) + 'px';
    el.style.transformOrigin = left ? '100% 100%' : '0 100%';
    const out = `translateX(${left ? W : -W}px)`;
    return play(el, [{ transform: out }, { transform: 'none', offset: 0.12 }, { transform: 'scaleX(1.14)', offset: 0.45 }, { transform: 'scaleX(1.02)', offset: 0.6 }, { transform: 'scaleX(1.18)', offset: 0.85 }, { transform: out }], rand(7000, 9000), out);
  }

  // Hank chases Clementine across the screen.
  function chase() {
    const W = 112, left = Math.random() < 0.5, y = innerHeight - W * 100 / 150 + 6, ms = (innerWidth + W * 3) * 7;
    const a = `translateX(${left ? innerWidth + 10 : -W - 10}px)`, b = `translateX(${left ? -W * 2.6 : innerWidth + W * 1.6}px)`;
    const go = (id, delay) => {
      const el = make(id, 'walk', 'walk fast' + (left ? ' flip' : ''));
      el.style.width = W + 'px'; el.style.top = y + 'px'; el.style.left = '0px';
      el.style.transform = a;
      return new Promise((done) => setTimeout(() => play(el, [{ transform: a }, { transform: b }], ms, b).then(done), delay));
    };
    return Promise.all([go('clementine', 0), go('hank', 420)]);
  }

  // The brothers peek in together, leaning on each other.
  function brothers() {
    const W = 98, H = W * 0.78, x = rand(8, innerWidth - W * 1.7 - 8);
    const one = (id, dx, tilt) => {
      const el = make(id, 'peek', 'peek pair');
      el.style.width = W + 'px'; el.style.left = x + dx + 'px'; el.style.top = innerHeight + 'px';
      return play(el, [{ transform: `rotate(${tilt}deg)` }, { transform: `translate(0,${-0.92 * H}px) rotate(${tilt}deg)`, offset: 0.14 }, { transform: `translate(0,${-0.92 * H}px) rotate(${tilt}deg)`, offset: 0.86 }, { transform: `rotate(${tilt}deg)` }], 6000, `rotate(${tilt}deg)`);
    };
    const heart = setTimeout(() => {
      const b = document.createElement('div'); b.className = 'meow'; b.textContent = 'Gay Boys ♥';
      b.style.left = x + W * 0.35 + 'px'; b.style.top = innerHeight - H - 40 + 'px'; layer().append(b); setTimeout(() => b.remove(), 1700);
    }, 1200);
    return Promise.all([one('hank', 0, 8), one('sully', W * 0.7, -8)]).then(() => clearTimeout(heart));
  }

  // Sit on top of an element (the painting's frame, or a dialog), tail swishing.
  function sitOn(id, rect, opts = {}) {
    const W = opts.size || 76;
    const el = make(id, 'sit', 'sit');
    el.style.width = W + 'px';
    el.style.left = Math.min(innerWidth - W - 4, Math.max(4, rect.left + (opts.left ? 14 : rect.width - W - 14))) + 'px';
    el.style.top = rect.top - W * 0.94 + 'px';
    const up = 'translateY(-40px) scale(.9)', sit = 'translateY(0) scale(1)';
    if (opts.stay) {
      el.animate([{ transform: up, opacity: 0 }, { transform: 'translateY(4px) scale(1.04,.94)', opacity: 1, offset: 0.7 }, { transform: sit, opacity: 1 }], { duration: 450, easing: 'ease-out', fill: 'forwards' });
      el._leave = () => { el._leave = null; el.animate([{ transform: sit, opacity: 1 }, { transform: 'translateY(-60px)', opacity: 0 }], { duration: 280, fill: 'forwards' }).onfinish = () => el.remove(); };
      return el;
    }
    return play(el, [{ transform: up, opacity: 0 }, { transform: sit, opacity: 1, offset: 0.08 }, { transform: sit, opacity: 1, offset: 0.9 }, { transform: 'translateY(-60px)', opacity: 0 }], rand(6000, 9000), 'translateY(-60px)');
  }

  // Somewhere to sit: the top of the painting's frame if there's room above it,
  // otherwise the top edge of the palette.
  function perchSpot() {
    const fr = document.querySelector('#easel:not([hidden]):not(.mini) .frame');
    if (fr) { const r = fr.getBoundingClientRect(); if (r.top > 60) return r; }
    const p = document.querySelector('#s-play.on .palette');
    return p ? p.getBoundingClientRect() : null;
  }

  // Pick something to do for the screen that's showing.
  function act() {
    const id = pick(CAT_IDS);
    const sides = ['bottom', 'bottom', 'left', 'right', 'top'];
    const opts = [() => peek(id, pick(sides)), () => peek(id, pick(sides)), () => walk(id), () => lie('sully'), () => chase(), () => brothers()];
    if (id === 'hank') opts.push(() => { FX.zoomies(); return new Promise((r) => setTimeout(r, 3000)); });
    if (screen === 'play') {
      const spot = perchSpot();
      if (spot) opts.push(() => sitOn(id, spot));
      const targets = [...document.querySelectorAll('#blobs .dab, #sw-target, #sw-mix, #hint-btn, #parts, #big-t')].filter((t) => t.offsetParent);
      if (targets.length) opts.push(() => swat(id, pick(targets)), () => swat(id, pick(targets)));
    }
    if (screen === 'title') {
      const b = document.getElementById('go-commissions');
      opts.push(() => swat(id, b));
    }
    return pick(opts)();
  }

  function schedule(ms) {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      if (active || document.hidden || overlayOn() || !layer()) return schedule(6000);
      first = false;
      active = act();
      await active;
      active = null;
      schedule(rand(16000, 38000));
    }, ms);
  }

  const cameo = {
    // A new screen is showing: the next visit comes a little later.
    screen(name) { screen = name; if (!active) schedule(first ? rand(3500, 6000) : rand(8000, 20000)); },
    // A cat climbs onto a result card. With no cat named, one might peek in.
    dialog(id) {
      cameo.dialogEnd();
      const d = document.getElementById('dialog');
      if (!d || !layer()) return;
      requestAnimationFrame(() => {
        if (!overlayOn()) return;
        const who = id || (Math.random() < 0.5 ? pick(CAT_IDS) : null);
        if (who) perched = sitOn(who, d.getBoundingClientRect(), { stay: true, left: Math.random() < 0.4, size: 70 });
      });
    },
    dialogEnd() { if (perched) { perched._leave?.(); perched = null; } },
    // Make a cat appear right away (handy for trying them out): peek-bottom, peek-left, walk, swat, sit, lie, chase, brothers, disco, conga, rain, zoomies.
    now(kind, id = pick(CAT_IDS)) {
      const [k, side] = kind.split('-');
      if (k === 'peek') return peek(id, side || 'bottom');
      if (k === 'walk') return walk(id);
      if (k === 'lie') return lie(id);
      if (k === 'chase') return chase();
      if (k === 'brothers') return brothers();
      if (FX[k]) { FX[k](); return new Promise((r) => setTimeout(r, 3500)); }
      if (k === 'swat') return swat(id, document.querySelector('#blobs .dab') || document.getElementById('go-commissions'));
      if (k === 'sit') { const r = perchSpot(); if (r) return sitOn(id, r); }
      return Promise.resolve();
    },
  };

  // The title screen: Clementine perched on top of the easel, Sully on its shelf,
  // and Hank clinging to the side of the frame swatting at Clementine's tail.
  function titleScene(svg) {
    if (!svg || svg.querySelector('.tcat')) return;
    const nest = (id, pose, x, y, w, h) => catSVG(id, pose).replace('<svg ', `<svg class="tcat" data-cat="${id}" x="${x}" y="${y}" width="${w}" height="${h}" `);
    svg.insertAdjacentHTML('beforeend',
      nest('sully', 'sit', 34, 230, 74, 74) +
      `<g transform="rotate(-8 272 40)">${nest('clementine', 'perch', 232, -46, 84, 150)}</g>` +
      nest('hank', 'climb', 306, 92, 72, 136));
    svg.querySelectorAll('.tcat').forEach((el) => el.addEventListener('click', (e) => { e.stopPropagation(); meow(el, el.dataset.cat); }));
  }

  Object.assign(PM, { CATS, catSVG, titleScene, critic, criticHTML, soyjaks, cameo });
})(typeof globalThis !== 'undefined' ? globalThis : window);

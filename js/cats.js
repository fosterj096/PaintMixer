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
    // Hank: chunky, muscly orange menace. Sully: very fluffy tabby, black and brown
    // streaks, white belly, huge tail. Clementine: long-haired blue princess.
    hank: { name: 'Hank', fur: '#ec9447', dark: '#b65f25', light: '#fde7cb', eye: '#f2c12e', nose: '#e8877c', inner: '#f4b5a4', long: false, stripes: true, chunky: true },
    sully: { name: 'Sully', fur: '#a5774c', dark: '#2c1d12', light: '#fbf6ec', eye: '#c4d14a', nose: '#c98275', inner: '#e6b6a1', long: true, stripes: true, bigTail: true },
    clementine: { name: 'Clementine', fur: '#8e98a7', dark: '#6c7584', light: '#d6dce5', eye: '#95d84f', nose: '#6e7280', inner: '#c6abb4', long: true, stripes: false, crown: true, lids: true },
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

  // A cat's head, drawn around (50, 38) and about 60 wide.
  function head(c) {
    const st = `stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"`;
    let s = '';
    s += `<path d="M23 32L27 5L46 19ZM77 32L73 5L54 19Z" fill="${c.fur}" ${st}/>`;
    s += `<path d="M28 26L30 12L40 20ZM72 26L70 12L60 20Z" fill="${c.inner}"/>`;
    if (c.long) {
      s += `<path d="M30 13l-4-7M31 16l-6-3M70 13l4-7M69 16l6-3" stroke="${c.light}" stroke-width="1.4" stroke-linecap="round"/>`;
      s += `<path d="${fluff(50, 42, 35, 29, 160, 380, 22)}" fill="${c.fur}" ${st}/>`;
    }
    s += `<ellipse cx="50" cy="38" rx="28" ry="24" fill="${c.fur}" stroke="${c.long ? c.dark : OL}" stroke-width="${c.long ? 1 : 1.6}"/>`;
    if (c.long && !c.stripes) s += `<path d="M38 20q12-7 24 0q-12 4-24 0z" fill="${c.light}" opacity=".5"/>`;
    if (c.stripes) s += `<path d="M44 17l2 8M50 15v10M56 17l-2 8M23 35l8 1.5M23 41l8-1M77 35l-8 1.5M77 41l-8-1" stroke="${c.dark}" stroke-width="2.2" stroke-linecap="round"/>`;
    s += `<ellipse cx="50" cy="48" rx="10.5" ry="7.5" fill="${c.light}"/>`;
    for (const x of [39, 61]) {
      s += `<ellipse cx="${x}" cy="37" rx="5.4" ry="6" fill="${c.eye}" stroke="${OL}" stroke-width="1.2"/>`;
      s += `<ellipse cx="${x}" cy="37.4" rx="1.8" ry="4.4" fill="#1a1008"/><circle cx="${x + 1.7}" cy="34.8" r="1.4" fill="#fff"/>`;
      if (c.lids) s += `<path d="M${x - 6.2} 36.4a6.2 6.6 0 0 1 12.4 0Z" fill="${c.fur}" stroke="${OL}" stroke-width="1.2"/>`;
    }
    if (c.crown) s += `<path d="M40 16l-2-10 6 5 6-8 6 8 6-5-2 10z" fill="#f4c64f" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="50" cy="12" r="1.8" fill="#e4577a"/><circle cx="41" cy="9" r="1.1" fill="#7fc8f0"/><circle cx="59" cy="9" r="1.1" fill="#7fc8f0"/>`;
    if (c.chunky) s += `<path d="M43 25q-3-4 0-7M57 25q3-4 0-7" stroke="${c.dark}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M46.5 44h7l-3.5 4z" fill="${c.nose}" stroke="${OL}" stroke-width="1"/>`;
    s += c.chunky ? `<path d="M50 48v2.5M50 50.5q-3 2.4-6 1M50 50.5q4 3 8-1" fill="none" stroke="${OL}" stroke-width="1.3" stroke-linecap="round"/>`
      : `<path d="M50 48v2.5M50 50.5q-3 3-6 1M50 50.5q3 3 6 1" fill="none" stroke="${OL}" stroke-width="1.2" stroke-linecap="round"/>`;
    s += `<path d="M38 47l-17-2M38 50l-17 2M62 47l17-2M62 50l17 2" stroke="${c.long ? '#fff' : OL}" stroke-opacity=".75" stroke-width=".9" stroke-linecap="round"/>`;
    return s;
  }

  const paw = (c, x, y) => `<path d="${E(x, y, 10, 7)}" fill="${c.long ? c.light : c.fur}" stroke="${OL}" stroke-width="1.6"/><path d="M${x - 4} ${y - 4}v4M${x} ${y - 5}v5M${x + 4} ${y - 4}v4" stroke="${OL}" stroke-width=".9" stroke-linecap="round"/>`;

  // Poses: head (avatar), peek (head and paws over an edge), sit (whole cat),
  // paw (a long arm reaching in from the left), walk (side view, facing right).
  function catSVG(id, pose) {
    const c = CATS[id];
    const st = `stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"`;
    if (pose === 'head') return `<svg viewBox="12 0 76 ${c.long ? 74 : 64}" aria-hidden="true">${head(c)}</svg>`;
    if (pose === 'peek') {
      return `<svg viewBox="0 0 100 78" aria-hidden="true"><path d="M27 78C27 60 36 54 50 54C64 54 73 60 73 78Z" fill="${c.fur}" ${st}/>${head(c)}${paw(c, 33, 70)}${paw(c, 67, 70)}</svg>`;
    }
    if (pose === 'sit') {
      const tw = c.bigTail ? 22 : c.long ? 14 : 10;
      let s = `<svg viewBox="0 0 112 112" aria-hidden="true"><g class="tail" style="transform-origin:68px 104px">`;
      s += `<path d="M66 104C96 108 104 86 96 68" fill="none" stroke="${OL}" stroke-width="${tw + 3.5}" stroke-linecap="round"/>`;
      s += `<path d="M66 104C96 108 104 86 96 68" fill="none" stroke="${c.fur}" stroke-width="${tw}" stroke-linecap="round"/>`;
      if (c.bigTail) s += `<path d="${fluff(96, 66, 12, 10, 180, 360, 8, 0.7)}" fill="${c.fur}" stroke="${OL}" stroke-width="1.4"/>`;
      if (c.stripes) s += `<path d="M84 104l4-6M94 94l5-3M98 82l5 0" stroke="${c.dark}" stroke-width="2.4" stroke-linecap="round"/>`;
      s += '</g>';
      s += c.chunky ? `<path d="M20 108C12 82 28 62 50 60C72 62 88 82 80 108Z" fill="${c.fur}" ${st}/>` : `<path d="M28 108C22 84 30 62 50 60C70 62 78 84 72 108Z" fill="${c.fur}" ${st}/>`;
      if (c.chunky) s += `<path d="M30 76q6 6 4 14M70 76q-6 6-4 14" stroke="${c.dark}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>`;
      s += c.long ? `<path d="${fluff(50, 72, 13, 18, 10, 170, 18, 0.9)}" fill="${c.light}"/>` : `<ellipse cx="50" cy="80" rx="10" ry="15" fill="${c.light}"/>`;
      if (c.stripes) s += `<path d="M30 82q6 2 8 8M70 82q-6 2-8 8M29 96q6 1 8 6M71 96q-6 1-8 6" stroke="${c.dark}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
      s += `<path d="M42 90v15M58 90v15" stroke="${OL}" stroke-width="1.2" stroke-linecap="round"/>`;
      s += paw(c, 42, 106) + paw(c, 58, 106);
      return s + `<g transform="translate(0 2)">${head(c)}</g></svg>`;
    }
    if (pose === 'paw') {
      let s = `<svg viewBox="0 0 400 44" aria-hidden="true" preserveAspectRatio="xMaxYMid meet">`;
      s += `<path d="M0 8H368a14 14 0 0 1 0 28H0Z" fill="${c.fur}" ${st}/>`;
      if (c.long) s += `<path d="M300 8l6-6 6 6 6-6 6 6 6-6 6 6M300 36l6 6 6-6 6 6 6-6 6 6 6-6" fill="${c.fur}" ${st}/>`;
      if (c.stripes) s += `<path d="M334 9l-6 26M306 9l-6 26M278 9l-6 26M250 9l-6 26" stroke="${c.dark}" stroke-width="3" stroke-linecap="round"/>`;
      s += `<path d="${E(380, 22, 17, 15)}" fill="${c.long ? c.light : c.fur}" ${st}/>`;
      s += `<path d="${E(376, 22, 5, 6)}${E(389, 12, 3, 3)}${E(393, 22, 3, 3)}${E(389, 32, 3, 3)}" fill="${c.inner}"/>`;
      return s + '</svg>';
    }
    if (pose === 'lie') {
      // Lying stretched out on its side, front paws reaching forward, very long.
      let s = `<svg viewBox="0 0 230 76" aria-hidden="true"><g class="tail" style="transform-origin:40px 56px">`;
      const tw = c.bigTail ? 22 : 12;
      s += `<path d="M42 56C20 62 8 52 6 40" fill="none" stroke="${OL}" stroke-width="${tw + 3.5}" stroke-linecap="round"/><path d="M42 56C20 62 8 52 6 40" fill="none" stroke="${c.fur}" stroke-width="${tw}" stroke-linecap="round"/></g>`;
      s += `<path d="M36 50C38 34 60 28 110 28C150 28 168 34 170 50C168 64 150 70 104 70C60 70 36 66 36 50Z" fill="${c.fur}" ${st}/>`;
      s += `<path d="M60 66C80 70 140 70 160 62C140 60 80 60 60 66Z" fill="${c.light}"/>`;
      if (c.stripes) s += `<path d="M70 30q4 8 0 16M86 29q4 9 0 18M102 28q4 9 0 18M118 28q4 9 0 18M134 30q4 8 0 16" stroke="${c.dark}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      if (c.long) s += `<path d="${fluff(104, 50, 70, 22, 20, 160, 22, 0.9)}" fill="none" stroke="${OL}" stroke-width="1" opacity=".5"/>`;
      s += `<path d="M150 62h48a6 6 0 0 1 0 10h-48z" fill="${c.long ? c.light : c.fur}" ${st}/><path d="M146 55h56a6 6 0 0 1 0 10h-56z" fill="${c.long ? c.light : c.fur}" ${st}/>`;
      s += `<g transform="translate(138 6) scale(.74)">${head(c)}</g>`;
      return s + '</svg>';
    }
    if (pose === 'walk') {
      const tw = c.bigTail ? 20 : c.long ? 13 : 9;
      const leg = (x, cls) => `<g class="lg ${cls}" style="transform-origin:${x}px 60px"><path d="M${x} 58v32" stroke="${OL}" stroke-width="11" stroke-linecap="round"/><path d="M${x} 58v32" stroke="${c.fur}" stroke-width="7.5" stroke-linecap="round"/></g>`;
      let s = `<svg viewBox="0 0 150 100" aria-hidden="true"><g class="tail" style="transform-origin:34px 50px">`;
      s += `<path d="M36 50C16 46 10 26 18 10" fill="none" stroke="${OL}" stroke-width="${tw + 3.5}" stroke-linecap="round"/><path d="M36 50C16 46 10 26 18 10" fill="none" stroke="${c.fur}" stroke-width="${tw}" stroke-linecap="round"/></g>`;
      s += leg(44, 'l1') + leg(100, 'l2');
      s += `<path d="${c.chunky ? E(72, 55, 40, 22) : E(72, 56, 38, 18)}" fill="${c.fur}" ${st}/>`;
      if (c.bigTail) s += `<path d="${E(60, 64, 22, 7)}" fill="${c.light}"/>`;
      if (c.long) s += `<path d="M40 64l5 8 5-6 5 8 5-6 5 8 5-6 5 8 5-6 5 8 5-6 5 6" fill="${c.fur}" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>`;
      if (c.stripes) s += `<path d="M58 40q4 10 0 20M72 38q4 11 0 22M86 40q4 10 0 20" stroke="${c.dark}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
      s += leg(54, 'l2') + leg(92, 'l1');
      s += `<path d="M104 30l1-16 10 9zM118 24l9-11 2 15z" fill="${c.fur}" ${st}/><path d="M106 26l1-8 5 5z" fill="${c.inner}"/>`;
      s += `<circle cx="114" cy="40" r="16" fill="${c.fur}" ${st}/>`;
      if (c.stripes) s += `<path d="M110 26l1 6M116 25v6" stroke="${c.dark}" stroke-width="2" stroke-linecap="round"/>`;
      s += `<ellipse cx="124" cy="46" rx="7" ry="5" fill="${c.light}"/><ellipse cx="119" cy="38" rx="2.6" ry="3.4" fill="${c.eye}" stroke="${OL}" stroke-width="1"/><ellipse cx="119.6" cy="38.2" rx=".9" ry="2.6" fill="#1a1008"/>`;
      s += `<path d="M128 43l3 0-1.5 2.4z" fill="${c.nose}"/><path d="M126 47l14-1M126 49l13 2" stroke="${OL}" stroke-opacity=".6" stroke-width=".8"/>`;
      return s + '</svg>';
    }
    return '';
  }

  // ---------- The critics ----------
  const WHO = { justin: 'Justin', hank: 'Hank', sully: 'Sully', clementine: 'Clementine' };
  // You're "Mom", Justin is "Dad". Clementine only likes the two of you.
  const LINES = {
    3: {
      justin: ['“That’s going on the fridge. No. The Louvre.”', '“Babe. BABE. It’s perfect.”', '“I’ve never seen a better colour in my life. I checked.”', '“Even Clementine is impressed, and she hates everything.”', '“Can’t tell where the old paint ends. Witchcraft.”'],
      hank: ['Hank sat directly on the painting. This is his highest honour.', 'Hank got so excited he chased Clementine around the house twice.', 'Hank flopped over upside down in approval. Hold him by the toe, he won’t mind.', 'Hank headbutted the easel with his giant muscly head. That’s love.'],
      sully: ['Sully stretched out in front of it, all four feet of him. Peak comfort art.', 'Sully gave it a long, slow blink and flopped over. You’ve been accepted.', 'Sully swished his huge fluffy tail across it. Perfect, he says.', 'Sully and Hank cuddled up to admire it together. Brothers agree.'],
      clementine: ['Clementine climbed onto your chest and purred. You may stay. Everyone else must leave.', 'Princess Clementine approves. This is a royal decree.', 'Clementine hissed at the window, then purred at the painting. High praise.', 'Clementine let Sully look at it too. Just this once.'],
    },
    2: {
      justin: ['“Honestly? Perfect. I can’t see a difference.” (He can, a little.)', '“Wow! Is it meant to be that colour? Kidding. Mostly.”', '“So close. I’d still hang it up.”'],
      hank: ['Hank sniffed it, then went to bother Clementine instead.', 'Hank sat next to it, not on it. Close.', 'Hank yelled at it once. Approval pending.'],
      sully: ['Sully lay down beside it and got very long. Mostly approving.', 'Sully blinked twice. Two out of three blinks.'],
      clementine: ['Clementine flicked her tail. From her, that means “fine”.', 'Clementine glared at it, but she glares at everything except you.'],
    },
    1: {
      justin: ['“It’s… very you. I love it. Let’s keep going.”', '“Did Hank walk across this?”', '“It’s… a colour. Definitely a colour.”'],
      hank: ['Hank knocked your water cup over. He has notes.', 'Hank tried to eat the brush instead.'],
      sully: ['Sully fell asleep halfway through looking at it. Very long nap.', 'Sully rolled onto his back. That’s a no, but a cute no.'],
      clementine: ['Clementine turned her back on it. Classic princess.', 'Clementine left the room. Dramatically. Sully followed her.'],
    },
    0: {
      justin: ['Justin: “Hmm. Maybe a little more… paint?”', 'Justin: “Is that the right colour? Asking for Hank.”'],
      hank: ['Hank has filed a formal complaint. Then knocked it off the table.', 'Hank hissed at the palette, then went to harass Clementine. Not close enough.'],
      sully: ['Sully squinted at it and stretched out in the other direction.', 'Sully looked at Hank. Hank looked at Sully. Not close enough.'],
      clementine: ['Clementine is glaring at it from across the room. Not good.', 'Clementine says no. She says no to everyone, but this time she means it.'],
    },
    done: {
      justin: ['“Hanging it up tonight. You’re incredible.”', '“This is the best one yet. Don’t tell the cats I said that.”'],
      hank: ['Hank has claimed it. It is now Hank’s painting, and he will defend it from Clementine.', 'Hank and Sully cuddled up underneath it. The brothers approve.'],
      sully: ['Sully stretched out underneath it and purred like a motorboat.', 'Sully swished his giant tail at it for ten minutes straight.'],
      clementine: ['Clementine approves. She will only ever say so to you and Justin.', 'Clementine is sitting in front of it so nobody else can touch it. Except Sully. Sometimes.'],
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
  function guy(variant) {
    const k = `stroke="#1b1b1b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const skin = '#f4d3b6', shirt = variant ? '#79b97c' : '#6d90c9';
    let s = `<svg viewBox="0 0 132 160" aria-hidden="true">`;
    s += `<path d="M14 160C14 124 30 108 58 106C86 108 100 124 102 160Z" fill="${shirt}" ${k}/>`;
    s += `<path d="M46 92h22v18h-22z" fill="${skin}" ${k}/>`;
    s += `<path d="M82 126L114 88" stroke="#1b1b1b" stroke-width="18" stroke-linecap="round"/><path d="M82 126L114 88" stroke="${shirt}" stroke-width="13" stroke-linecap="round"/>`;
    s += `<path d="M120 80l9-10" stroke="#1b1b1b" stroke-width="8" stroke-linecap="round"/><path d="M120 80l9-10" stroke="${skin}" stroke-width="4.5" stroke-linecap="round"/>`;
    s += `<circle cx="116" cy="85" r="8.5" fill="${skin}" ${k}/>`;
    s += `<path d="${E(29, 58, 6, 9)}" fill="${skin}" ${k}/>`;
    s += `<path d="M26 52C24 22 44 6 64 8C86 10 98 28 96 54C95 76 84 96 62 98C40 98 28 80 26 52Z" fill="${skin}" ${k}/>`;
    if (variant) {
      s += `<path d="M24 48C16 20 40 -2 66 4C92 6 104 26 98 48C94 34 86 28 78 31C72 19 56 19 48 28C40 25 30 34 24 48Z" fill="#3d2a1c" ${k}/>`;
      s += `<path d="M34 72C38 92 50 100 62 100C78 100 90 88 93 70C88 80 82 84 76 84L50 84C44 84 38 80 34 72Z" fill="#5a3e28" ${k}/>`;
    } else {
      s += `<path d="M48 16q10-5 20 0" stroke="#fff" stroke-opacity=".7" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M58 8q2-7 7-7M66 9q5-5 9-3M52 10q-1-6 2-9" ${k} fill="none" stroke-width="2"/>`;
      s += `<path d="M30 64C33 90 46 104 62 104C80 104 93 88 95 62C89 74 83 79 76 79C70 92 54 92 46 79C40 79 34 74 30 64Z" fill="#6b4a2e" ${k}/>`;
      s += `<path d="M50 24q12-4 24 0" stroke="#1b1b1b" stroke-opacity=".35" stroke-width="2" fill="none"/>`;
    }
    const mo = variant ? [64, 74, 12, 17] : [63, 76, 11, 14];
    s += `<path d="${E(mo[0], mo[1], mo[2], mo[3])}" fill="#4a1616" ${k}/>`;
    s += `<path d="M${mo[0] - 8} ${mo[1] + mo[3] - 7}q8-7 16 0q-3 6-8 6t-8-6z" fill="#e46c7c"/>`;
    s += `<path d="M${mo[0] - 8} ${mo[1] - mo[3] + 3}h16v4.5h-16z" fill="#fff"/>`;
    s += `<path d="M68 50q7 8 1 13" ${k} fill="none" stroke-width="2.4"/>`;
    const g = variant ? 11 : 9.5;
    s += `<circle cx="52" cy="44" r="${g}" fill="#fff" fill-opacity=".25" ${k} stroke-width="2.6"/><circle cx="79" cy="42" r="${g}" fill="#fff" fill-opacity=".25" ${k} stroke-width="2.6"/>`;
    s += `<path d="M${52 + g} 43h${27 - 2 * g}M${52 - g} 45l-10 5" ${k} fill="none" stroke-width="2.4"/>`;
    s += `<circle cx="54" cy="45" r="2.2" fill="#1b1b1b"/><circle cx="81" cy="43" r="2.2" fill="#1b1b1b"/>`;
    s += `<path d="M42 27q9-7 18-2M70 24q9-6 16 0" ${k} fill="none"/>`;
    return s + '</svg>';
  }
  // Two guys pointing in from both sides at whatever goes in the middle.
  const soyjaks = (middle) => `<div class="soy" aria-label="Two guys pointing at it, amazed">
    <div class="guy g1">${guy(0)}<span class="yell">WOAH</span></div>
    <div class="soy-mid">${middle}</div>
    <div class="guy g2">${guy(1)}<span class="yell">NO WAY</span></div></div>`;

  // ---------- Cameos ----------
  // The cats wander in now and then: peeking round an edge, batting at
  // something, strolling past, or sitting on the painting's frame.
  const SOUNDS = {
    hank: ['MRAOW!', '*chirps menacingly*', 'mrrp! *knocks something over*', 'meow? (upside down is fine)', '*zoomies*', '*goes to find Clementine*'],
    sully: ['prrrrrrrrr', 'mrrp ♥', '*stretches out even longer*', '*flops over for belly rubs*', 'mew?', '*looks for Hank to cuddle*'],
    clementine: ['hssss… oh, it’s you. prrr', '*glares at everyone but you*', 'mrrp (Sully may stay)', '*demands chest cuddles*', 'meow. (royal decree)'],
  };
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
    b.textContent = `${CATS[id].name}: ${pick(SOUNDS[id])}`;
    b.style.left = Math.min(Math.max(8, r.left + r.width / 2 - 70), innerWidth - 150) + 'px';
    b.style.top = Math.min(Math.max(8, r.top - 6), innerHeight - 60) + 'px';
    layer().append(b);
    setTimeout(() => b.remove(), 1700);
    if (el._leave) el._leave();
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
    setTimeout(bonk, 800); setTimeout(bonk, 1400);
    setTimeout(() => target.classList.remove('bonk'), 2200);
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
    const run = (id, delay) => {
      const el = make(id, 'walk', 'walk fast' + (left ? ' flip' : ''));
      el.style.width = W + 'px'; el.style.top = y + 'px'; el.style.left = '0px';
      el.style.transform = a;
      return new Promise((done) => setTimeout(() => play(el, [{ transform: a }, { transform: b }], ms, b).then(done), delay));
    };
    return Promise.all([run('clementine', 0), run('hank', 420)]);
  }

  // The brothers peek in together, leaning on each other.
  function brothers() {
    const W = 98, H = W * 0.78, x = rand(8, innerWidth - W * 1.7 - 8);
    const one = (id, dx, tilt) => {
      const el = make(id, 'peek', 'peek duo');
      el.style.width = W + 'px'; el.style.left = x + dx + 'px'; el.style.top = innerHeight + 'px';
      return play(el, [{ transform: `rotate(${tilt}deg)` }, { transform: `translate(0,${-0.92 * H}px) rotate(${tilt}deg)`, offset: 0.14 }, { transform: `translate(0,${-0.92 * H}px) rotate(${tilt}deg)`, offset: 0.86 }, { transform: `rotate(${tilt}deg)` }], 6000, `rotate(${tilt}deg)`);
    };
    const heart = setTimeout(() => {
      const b = document.createElement('div'); b.className = 'meow'; b.textContent = 'Hank + Sully ♥';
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
    // Hank doesn't mind hanging upside down from the top.
    const sides = id === 'hank' ? ['bottom', 'top', 'top', 'left', 'right'] : ['bottom', 'bottom', 'left', 'right', 'top'];
    const opts = [() => peek(id, pick(sides)), () => peek(id, pick(sides)), () => walk(id), () => lie('sully'), () => chase(), () => brothers()];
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
    // Make a cat appear right away (handy for trying them out): peek-bottom, peek-left, walk, swat, sit.
    now(kind, id = pick(CAT_IDS)) {
      const [k, side] = kind.split('-');
      if (k === 'peek') return peek(id, side || 'bottom');
      if (k === 'walk') return walk(id);
      if (k === 'lie') return lie(id);
      if (k === 'chase') return chase();
      if (k === 'brothers') return brothers();
      if (k === 'swat') return swat(id, document.querySelector('#blobs .dab') || document.getElementById('go-commissions'));
      if (k === 'sit') { const r = perchSpot(); if (r) return sitOn(id, r); }
      return Promise.resolve();
    },
  };

  Object.assign(PM, { CATS, catSVG, critic, criticHTML, soyjaks, cameo });
})(typeof globalThis !== 'undefined' ? globalThis : window);

// PaintMix game: screens, palette input, scoring, free painting and progress.
{
  const PM = window.PM;
  const $ = (id) => document.getElementById(id);
  const SAVE_KEY = 'paintmix.save.v1';
  const MAX_PARTS = 24;
  const LIGHT_KEYS = ['day', 'candle', 'moon'];
  const LAMP_TINT = {
    day: 'transparent',
    candle: 'radial-gradient(90% 60% at 50% 15%, rgba(255,150,50,.22), rgba(40,10,0,.4))',
    moon: 'radial-gradient(90% 60% at 50% 15%, rgba(120,150,255,.2), rgba(0,6,30,.5))',
  };

  // ---------- Saved progress ----------
  const blankSave = () => ({ stars: {}, custom: {}, reveal: {}, prefs: { mini: false }, light: { streak: 0, best: 0, done: 0, daily: '', dailyStars: 0 } });
  let save = blankSave();
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && s.stars) {
      const b = blankSave();
      save = { stars: s.stars, custom: s.custom || {}, reveal: s.reveal || {}, prefs: Object.assign(b.prefs, s.prefs), light: Object.assign(b.light, s.light) };
    }
  } catch (e) { /* no storage: play without saving */ }
  const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } };

  const CH = PM.CHAPTERS;
  const starsOf = (ci, ri) => (save.stars[CH[ci].id] || [])[ri] || 0;
  const chapterStars = (ci) => CH[ci].regions.reduce((n, _, ri) => n + starsOf(ci, ri), 0);
  const chapterDone = (ci) => CH[ci].regions.every((_, ri) => starsOf(ci, ri) > 0);
  const chapterOpen = () => true; // every commission is open from the start
  const nextRegion = (ci) => { const i = CH[ci].regions.findIndex((_, ri) => !starsOf(ci, ri)); return i < 0 ? 0 : i; };
  const lightOpen = () => true;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  // ---------- Colour helpers ----------
  const cache = new Map();
  const colorOf = (recipe) => {
    const key = Object.keys(recipe).filter((k) => recipe[k] > 0).sort().map((k) => k + recipe[k]).join();
    if (!key) return null;
    if (!cache.has(key)) cache.set(key, PM.colorOf(recipe));
    return cache.get(key);
  };
  const tubeColor = (id, light) => colorOf({ [id]: 1 })[light].hex;
  const fmt = (n) => { const w = Math.floor(n), h = n - w >= 0.5 ? '½' : ''; return (w || !h ? String(w) : '') + h; };
  const total = (r) => Object.values(r).reduce((a, b) => a + b, 0);
  const starHTML = (n) => '★'.repeat(n) + '<i>' + '★'.repeat(3 - n) + '</i>';
  const grime = (hex) => {
    const v = parseInt(hex.slice(1), 16), r = v >> 16, g = (v >> 8) & 255, b = v & 255;
    const l = 0.3 * r + 0.59 * g + 0.11 * b;
    return `rgb(${Math.round(58 + l * 0.36)},${Math.round(50 + l * 0.3)},${Math.round(38 + l * 0.22)})`;
  };
  const safeHex = (h) => (/^#[0-9a-f]{6}$/i.test(h) ? h : '#888888');

  // ---------- Painting ----------
  // opts: cur = patch being worked on, fresh = patch just restored, full = all restored,
  // custom = {regionIndex: hex} repaint colours, tap = every region tappable, splash = region just painted
  function paintingSVG(ci, opts = {}) {
    const custom = opts.custom || {};
    // Each region is followed by its decoration (shading, highlights, linework),
    // so later regions cover it. The patch being restored is blank gesso.
    const deco = (reg) => (reg.x || []).map(([k, d]) => `<path class="dx dx-${k}" d="${d}"/>`).join('');
    return CH[ci].regions.map((reg, ri) => {
      const hex = custom[ri] ? safeHex(custom[ri]) : colorOf(reg.r).day.hex;
      const done = opts.full || starsOf(ci, ri) > 0;
      if (opts.tap) return `<path class="region${ri === opts.splash ? ' fresh' : ''}" data-ri="${ri}" d="${reg.d}" fill="${hex}"/>${deco(reg)}`;
      if (ri === opts.cur) return `<path class="region cur" d="${reg.d}"/>`;
      if (ri === opts.fresh) return `<path d="${reg.d}" fill="${grime(hex)}"/><path class="region fresh" d="${reg.d}" fill="${hex}"/>${deco(reg)}`;
      if (done) return `<path class="region" data-ri="${ri}" d="${reg.d}" fill="${hex}"/>${deco(reg)}`;
      return `<path d="${reg.d}" fill="${grime(hex)}"/>${deco(reg)}<path${opts.pick ? ` data-ri="${ri}"` : ''} d="${reg.d}" fill="url(#cracks)"/>`;
    }).join('');
  }

  // ---------- State ----------
  // hist: stack of recipes (last = current mix). acts: what each undo step reverses,
  // 'm' for a mix change, 'f' for a studio fill (restored from fillHist).
  let S = { screen: 'title', mode: 'restore', ci: 0, ri: 0, seed: 0, daily: false, hist: [{}], acts: [], fills: {}, fillHist: [], pour: 1, hint: '', lamp: 'day' };
  let busy = false;
  const lightCache = new Map();
  const commission = (seed) => { if (!lightCache.has(seed)) lightCache.set(seed, PM.lightCommission(seed)); return lightCache.get(seed); };
  const mixNow = () => S.hist[S.hist.length - 1];

  function level() {
    if (S.mode === 'restore') {
      const ch = CH[S.ci], reg = ch.regions[S.ri];
      return { recipe: reg.r, tubes: PM.levelTubes(S.ci, S.ri), title: ch.title, sub: `Patch ${S.ri + 1} of ${ch.regions.length} · ${reg.name}`, name: reg.name };
    }
    if (S.mode === 'studio') return { recipe: null, tubes: PM.TUBES.map((t) => t.id), title: CH[S.ci].title, sub: 'Free painting' };
    const c = commission(S.seed);
    return { recipe: c.recipe, tubes: c.tubes, trap: c.trap, title: 'Shifting Light',
      sub: (S.daily ? 'Daily commission' : `Commission ${save.light.done + 1}`) + ` · streak ${save.light.streak}` };
  }

  function score(lv, mix) {
    const t = colorOf(lv.recipe), m = colorOf(mix);
    if (!m) return null;
    const per = {};
    for (const k of LIGHT_KEYS) per[k] = PM.deltaE(t[k].lab, m[k].lab);
    const d = S.mode === 'restore' ? per.day : Math.max(...LIGHT_KEYS.map((k) => per[k]));
    const cuts = S.mode === 'restore' ? [1, 3, 6] : [2, 4, 7];
    let stars = d <= cuts[0] ? 3 : d <= cuts[1] ? 2 : d <= cuts[2] ? 1 : 0;
    if (S.hint) stars = Math.min(stars, 2);
    // How close, as a percentage, falling away gently with the colour difference:
    // about 97% at the 3-star line, 90% at 2 stars, 81% at 1 star, 40% for
    // orange against yellow. 100% only for a true match.
    const pct = d < 0.05 ? 100 : Math.min(99, Math.round(100 * Math.exp(-d / 28)));
    return { d, per, stars, pct };
  }

  // ---------- Screens ----------
  const snapshot = () => window.claude?.hot?.snapshot?.(() => S);

  function show(name) {
    S.screen = name;
    document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === 's-' + name));
    // The title and play screens fit the phone's screen; the lists scroll.
    document.body.classList.toggle('fit', name === 'title' || name === 'play');
    document.documentElement.style.setProperty('--lamp', name === 'play' && S.mode === 'light' ? LAMP_TINT[S.lamp] : 'transparent');
    ({ title: renderTitle, chapters: renderChapters, gallery: renderGallery, play: renderPlay })[name]();
    window.scrollTo(0, 0);
    PM.cameo.screen(name);
    snapshot();
  }

  function renderTitle() {
    let ci = CH.findIndex((_, i) => !chapterDone(i));
    const all = ci < 0;
    if (all) ci = CH.length - 1;
    $('title-painting').innerHTML = paintingSVG(ci, { full: all, custom: all ? save.custom[CH[ci].id] : null });
    PM.titleScene(document.querySelector('.easel-art'));
    const count = CH.reduce((n, c) => n + c.regions.length, 0);
    const got = CH.reduce((n, c, i) => n + c.regions.filter((_, ri) => starsOf(i, ri)).length, 0);
    $('prog-c').textContent = `${got}/${count} patches`;
    $('prog-l').textContent = lightOpen() ? `best streak ${save.light.best}` : 'finish Harbor at Dusk';
    $('go-light').disabled = !lightOpen();
    $('prog-g').textContent = `${CH.filter((_, i) => chapterDone(i)).length}/${CH.length} hung`;
  }

  function renderChapters() {
    $('chapter-list').innerHTML = CH.map((ch, ci) => {
      const open = chapterOpen(ci), done = ch.regions.filter((_, ri) => starsOf(ci, ri)).length;
      return `<button class="card${open ? '' : ' locked'}" data-ci="${ci}" ${open ? '' : 'disabled'}>
        <div class="frame"><svg viewBox="0 0 300 240">${paintingSVG(ci)}</svg></div>
        <div><h3>${ch.title}</h3><p>${open ? `${ch.ask}.<br>${done}/${ch.regions.length} patches restored` : 'Finish the previous painting to unlock'}</p>
        <div class="stars">★ ${chapterStars(ci)} of ${ch.regions.length * 3}</div></div></button>`;
    }).join('');
  }

  function renderGallery() {
    $('gallery-wall').innerHTML = CH.map((ch, ci) => {
      if (!chapterDone(ci)) return `<figure><div class="frame"><div class="empty-frame">${chapterOpen(ci) ? 'Being restored' : 'Not yet commissioned'}</div></div><figcaption>${chapterOpen(ci) ? ch.title : '?'}</figcaption></figure>`;
      const mine = save.custom[ch.id] && Object.keys(save.custom[ch.id]).length;
      return `<figure><button class="open" data-ci="${ci}" aria-label="Paint ${ch.title} freely">
        <div class="frame"><svg viewBox="0 0 300 240">${paintingSVG(ci, { full: true, custom: save.custom[ch.id] })}</svg></div></button>
        <figcaption>${ch.title}<small>${mine ? 'Your own version' : `★ ${chapterStars(ci)} of ${ch.regions.length * 3}`} · tap to paint</small></figcaption></figure>`;
    }).join('');
  }

  function renderPlay() {
    const lv = level(), studio = S.mode === 'studio', restore = S.mode === 'restore';
    const sec = $('s-play');
    sec.classList.toggle('studio', studio);
    sec.classList.toggle('roomy', restore && save.prefs.mini);
    $('play-title').textContent = lv.title;
    $('play-sub').textContent = lv.sub;
    $('easel').hidden = S.mode === 'light';
    $('easel').classList.toggle('mini', restore && save.prefs.mini);
    $('fold').hidden = !restore;
    $('fold').textContent = save.prefs.mini ? 'Show the painting' : 'Fold painting away';
    $('easel-note').textContent = studio ? 'Mix a colour, then tap the painting' : restore && save.prefs.mini ? lv.name : '';
    $('lampview').hidden = S.mode !== 'light';
    $('swatches').hidden = S.mode === 'light';
    $('mix-label').textContent = studio ? 'On your brush' : 'Your mix';
    $('submit').textContent = restore ? 'Restore patch' : studio ? 'Hang it up' : 'Deliver';
    $('hint-btn').disabled = !studio && !!S.hint;
    $('hint-btn').textContent = studio ? 'Original' : S.hint ? 'Hint used' : 'Hint';
    $('pour-1').classList.toggle('on', S.pour === 1);
    $('pour-h').classList.toggle('on', S.pour === 0.5);
    drawEasel();
    if (restore) $('sw-target').style.backgroundColor = colorOf(lv.recipe).day.hex;
    $('blobs').innerHTML = lv.tubes.map((id) => `<button class="blob${S.hint === id ? ' hint' : ''}" data-id="${id}" aria-label="Add ${PM.TUBE[id].name}">
      <span class="dab" style="background-color:${tubeColor(id, S.lamp)}"></span><span class="tag">${PM.TUBE[id].short}</span></button>`).join('');
    updateMix();
  }

  function drawEasel(splash) {
    const svg = $('play-painting');
    svg.classList.toggle('tap', S.mode === 'studio');
    if (S.mode === 'studio') svg.innerHTML = paintingSVG(S.ci, { full: true, tap: true, custom: S.fills, splash });
    else if (S.mode === 'restore') svg.innerHTML = paintingSVG(S.ci, { cur: S.ri, pick: true });
  }

  function updateMix() {
    const lv = level(), mix = mixNow(), mc = colorOf(mix);
    const parts = total(mix);
    $('parts').textContent = parts ? `${fmt(parts)} ${parts === 1 ? 'part' : 'parts'} mixed` : 'Empty palette';
    $('sw-mix').style.backgroundColor = mc ? mc.day.hex : '';
    $('sw-mix').classList.toggle('empty', !mc);
    $('brush').style.background = mc ? mc.day.hex : '';
    document.querySelectorAll('#blobs .blob').forEach((b) => {
      const n = mix[b.dataset.id];
      let badge = b.querySelector('.n');
      if (n && !badge) { badge = document.createElement('span'); badge.className = 'n'; b.querySelector('.dab').append(badge); }
      if (badge) { if (n) badge.textContent = fmt(n); else badge.remove(); }
    });
    const ids = Object.keys(mix).filter((k) => mix[k] > 0);
    $('chips').innerHTML = ids.length
      ? ids.map((id) => `<button class="chip" data-id="${id}" aria-label="Take ${fmt(S.pour)} of ${PM.TUBE[id].name} away"><i style="background:${tubeColor(id, S.lamp)}"></i>${PM.TUBE[id].short} ${fmt(mix[id])}<b>−</b></button>`).join('')
      : `<span class="none">${S.mode === 'studio' ? 'Pour some paint, then tap any part of the painting.' : 'Tap a paint to pour it. Tap a tag here to take some back.'}</span>`;
    $('undo').disabled = !S.acts.length;
    $('scrape').disabled = !parts;
    if (S.mode === 'light') {
      const tc = colorOf(lv.recipe);
      $('big-t').style.background = tc[S.lamp].hex;
      $('big-m').style.background = mc ? mc[S.lamp].hex : 'repeating-linear-gradient(45deg,#2a1a10 0 8px,#24160d 8px 16px)';
      $('lamps').innerHTML = LIGHT_KEYS.map((k) => `<button class="${S.lamp === k ? 'on' : ''}" data-lamp="${k}">
        <b>${PM.LIGHTS[k].icon}</b>${PM.LIGHTS[k].name}
        <span class="pair"><i style="background:${tc[k].hex}"></i><i style="background:${mc ? mc[k].hex : 'transparent'}"></i></span></button>`).join('');
    }
    snapshot();
  }

  // ---------- Starting levels ----------
  const fresh = () => ({ hist: [{}], acts: [], fillHist: [], hint: '', lamp: 'day' });
  function startRestore(ci, ri) { Object.assign(S, fresh(), { mode: 'restore', ci, ri }); show('play'); }
  function startStudio(ci) { Object.assign(S, fresh(), { mode: 'studio', ci, fills: { ...(save.custom[CH[ci].id] || {}) } }); show('play'); }
  function startLight(daily) {
    const seed = daily ? PM.hashStr('daily:' + today()) : Math.floor(Math.random() * 2 ** 31);
    toast('Preparing a commission…');
    setTimeout(() => {
      commission(seed);
      Object.assign(S, fresh(), { mode: 'light', seed, daily });
      show('play');
      $('toast').classList.remove('on');
    }, 30);
  }

  // ---------- Input ----------
  function setMix(next) {
    S.hist.push(next); S.acts.push('m');
    if (S.hist.length > 200) { S.hist.shift(); S.acts.splice(S.acts.indexOf('m'), 1); }
    updateMix();
  }
  function saveFills() { save.custom[CH[S.ci].id] = { ...S.fills }; persist(); }

  $('blobs').addEventListener('click', (e) => {
    const b = e.target.closest('.blob');
    if (!b || busy) return;
    const mix = mixNow(), id = b.dataset.id;
    if (total(mix) + S.pour > MAX_PARTS) { toast(`The palette holds ${MAX_PARTS} parts. Scrape it or take some away.`); return; }
    setMix({ ...mix, [id]: (mix[id] || 0) + S.pour });
    b.classList.remove('squish'); void b.offsetWidth; b.classList.add('squish');
  });
  $('chips').addEventListener('click', (e) => {
    const c = e.target.closest('.chip');
    if (!c || busy) return;
    const mix = { ...mixNow() }, id = c.dataset.id;
    mix[id] = Math.max(0, mix[id] - S.pour);
    if (!mix[id]) delete mix[id];
    setMix(mix);
  });
  $('lamps').addEventListener('click', (e) => {
    const b = e.target.closest('[data-lamp]');
    if (!b) return;
    S.lamp = b.dataset.lamp;
    document.documentElement.style.setProperty('--lamp', LAMP_TINT[S.lamp]);
    document.querySelectorAll('#blobs .blob').forEach((bl) => { bl.querySelector('.dab').style.backgroundColor = tubeColor(bl.dataset.id, S.lamp); });
    updateMix();
  });
  $('pour-1').onclick = () => { S.pour = 1; renderPour(); };
  $('pour-h').onclick = () => { S.pour = 0.5; renderPour(); };
  function renderPour() { $('pour-1').classList.toggle('on', S.pour === 1); $('pour-h').classList.toggle('on', S.pour === 0.5); updateMix(); }
  $('undo').onclick = () => {
    const a = S.acts.pop();
    if (a === 'f') { S.fills = S.fillHist.pop() || {}; saveFills(); drawEasel(); }
    else if (a === 'm' && S.hist.length > 1) S.hist.pop();
    updateMix();
  };
  $('scrape').onclick = () => { if (total(mixNow())) setMix({}); };
  $('fold').onclick = () => { save.prefs.mini = !save.prefs.mini; persist(); renderPlay(); };
  $('hint-btn').onclick = () => {
    if (S.mode === 'studio') {
      if (!Object.keys(S.fills).length) { toast('This is already the original.'); return; }
      S.fillHist.push(S.fills); S.acts.push('f'); S.fills = {};
      saveFills(); drawEasel(); updateMix();
      toast('Back to the original colours. Undo brings yours back.');
      return;
    }
    if (S.hint) return;
    const lv = level();
    const pick = Object.keys(lv.recipe).filter((id) => id !== 'white').sort((a, b) => lv.recipe[b] - lv.recipe[a])[0] || 'white';
    S.hint = pick;
    renderPlay();
    toast(`${PM.TUBE[pick].name} is in the recipe. The most you can earn now is 2 stars.`);
  };
  $('play-back').onclick = () => show(S.mode === 'restore' ? 'chapters' : S.mode === 'studio' ? 'gallery' : 'title');
  document.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => show(b.dataset.go)));
  $('go-commissions').onclick = () => show('chapters');
  $('go-gallery').onclick = () => show('gallery');
  $('go-light').onclick = () => { if (lightOpen()) startLight(save.light.daily !== today()); };
  $('gallery-wall').addEventListener('click', (e) => { const b = e.target.closest('.open'); if (b) startStudio(+b.dataset.ci); });

  // Tap the painting: in the studio it paints that part; while restoring, a
  // finished patch can be replayed for more stars.
  $('play-painting').addEventListener('click', (e) => {
    const p = e.target.closest('[data-ri]');
    if (!p || busy) return;
    const ri = +p.dataset.ri;
    if (S.mode === 'studio') {
      const mc = colorOf(mixNow());
      if (!mc) { toast('Mix some paint on the palette first.'); return; }
      if (S.fills[ri] === mc.day.hex) return;
      S.fillHist.push({ ...S.fills }); S.acts.push('f');
      S.fills = { ...S.fills, [ri]: mc.day.hex };
      saveFills(); drawEasel(ri); updateMix();
    } else if (S.mode === 'restore' && ri !== S.ri) {
      startRestore(S.ci, ri);
      const best = starsOf(S.ci, ri);
      toast(best ? `Replaying ${CH[S.ci].regions[ri].name.toLowerCase()} (best so far ${best}★)` : `Now restoring ${CH[S.ci].regions[ri].name.toLowerCase()}`);
    }
  });
  $('chapter-list').addEventListener('click', (e) => {
    const c = e.target.closest('.card');
    if (!c || c.disabled) return;
    const ci = +c.dataset.ci;
    startRestore(ci, nextRegion(ci));
  });

  // ---------- Delivering ----------
  // The original recipe. Below 3 stars the amounts stay hidden, and each try
  // reveals one more of them (in recipe order) until the patch gets 3 stars.
  const recipeChips = (r, shown = Infinity) => Object.keys(r).map((id, i) => `<span class="chip"><i style="background:${tubeColor(id, 'day')}"></i>${PM.TUBE[id].name} ${i < shown ? fmt(r[id]) : '<b>?</b>'}</span>`).join('');
  const lightReveal = {};
  function recipeReveal(lv, best) {
    const total = Object.keys(lv.recipe).length;
    let shown = total;
    if (best < 3) {
      const key = S.mode === 'restore' ? `${CH[S.ci].id}:${S.ri}` : S.seed;
      const store = S.mode === 'restore' ? save.reveal : lightReveal;
      shown = store[key] = Math.min(total, (store[key] || 0) + 1);
      if (S.mode === 'restore') persist();
    }
    const note = shown >= total ? 'The original recipe:' : `The original recipe (${shown} of ${total} amounts revealed, one more each try):`;
    return `<p class="note">${note}</p><div class="recipe">${recipeChips(lv.recipe, shown)}</div>`;
  }
  const titles = ['', 'Passable', 'Well matched', 'Masterful'];
  const prefer = () => (S.mode === 'restore' ? CH[S.ci].by : null);
  const duo = (a, b) => `<div class="duo"><div style="background:${a}"></div><div style="background:${b}"></div></div>`;

  $('submit').onclick = () => {
    if (busy) return;
    if (S.mode === 'studio') { saveFills(); show('gallery'); toast('Hung on the gallery wall.'); return; }
    const lv = level(), mix = mixNow(), sc = score(lv, mix);
    if (!sc) { toast('Pour some paint first.'); return; }
    if (!sc.stars) { toast(PM.critic(0, prefer()).text); return; }
    if (S.mode === 'restore') deliverRestore(lv, mix, sc); else deliverLight(lv, mix, sc);
  };

  function deliverRestore(lv, mix, sc) {
    const ch = CH[S.ci], id = ch.id, wasDone = chapterDone(S.ci), prev = starsOf(S.ci, S.ri);
    save.stars[id] = save.stars[id] || [];
    save.stars[id][S.ri] = Math.max(prev, sc.stars);
    persist();
    // Let the patch come back to life before the result card appears.
    busy = true;
    $('play-painting').innerHTML = paintingSVG(S.ci, { fresh: S.ri });
    setTimeout(() => {
      busy = false;
      if (!wasDone && chapterDone(S.ci)) return chapterComplete(S.ci);
      const last = S.ri === ch.regions.length - 1;
      const next = last ? nextRegion(S.ci) : S.ri + 1;
      const pair = duo(colorOf(lv.recipe).day.hex, colorOf(mix).day.hex), cr = PM.critic(sc.stars, ch.by);
      openDialog(`<h2>${titles[sc.stars]}</h2>
        <div class="big-stars">${starHTML(sc.stars)}</div>
        <div class="pct">${sc.pct}% match${S.mode === 'light' ? ' <small>(in its worst light)</small>' : ''}</div>
        ${sc.stars === 3 ? PM.soyjaks(`<div class="frame"><svg viewBox="0 0 300 240">${paintingSVG(S.ci)}</svg></div>`) : pair}
        ${PM.criticHTML(cr)}
        ${recipeReveal(lv, Math.max(prev, sc.stars))}`, cr.who);
      $('dialog').insertAdjacentHTML('beforeend', `
        <div class="btns">
          ${!last || !chapterDone(S.ci) ? `<button class="primary" data-act="next" data-ri="${next}">Next patch</button>` : '<button class="primary" data-act="chapters">Back to commissions</button>'}
          ${sc.stars < 3 ? '<button class="ghost" data-act="retry">Try again for 3 stars</button>' : ''}
        </div>`);
    }, 1100);
  }

  function chapterComplete(ci) {
    const ch = CH[ci];
    const left = CH.filter((_, i) => !chapterDone(i)).length;
    const unlock = left ? `<p class="note">${left} more commission${left > 1 ? 's' : ''} still waiting to be restored.</p>` : '<p class="note">Every commission is restored. You can replay any patch for more stars.</p>';
    const light = '';
    const cr = PM.critic('done', ch.by);
    openDialog(`<h2>Commission complete</h2>
      ${PM.soyjaks(`<div class="frame"><svg viewBox="0 0 300 240">${paintingSVG(ci, { full: true })}</svg></div>`)}
      <p class="verdict">${ch.title} is whole again.</p>
      ${PM.criticHTML(cr)}
      <div class="stars">★ ${chapterStars(ci)} of ${ch.regions.length * 3}</div>
      ${unlock}${light}
      <p class="note">In the gallery you can repaint it any way you like.</p>
      <div class="btns"><button class="primary" data-act="gallery">Hang it in the gallery</button>
      <button class="ghost" data-act="chapters">Back to commissions</button></div>`, cr.who);
  }

  function deliverLight(lv, mix, sc) {
    const L = save.light;
    L.streak = sc.stars >= 2 ? L.streak + 1 : 0;
    L.best = Math.max(L.best, L.streak);
    L.done++;
    if (S.daily && L.daily !== today()) { L.daily = today(); L.dailyStars = sc.stars; }
    persist();
    const t = colorOf(lv.recipe), m = colorOf(mix);
    const usedTrap = lv.trap.some((id) => mix[id]);
    const worst = LIGHT_KEYS.reduce((a, k) => (sc.per[k] > sc.per[a] ? k : a), 'day');
    const cr = PM.critic(sc.stars, null);
    openDialog(`<h2>${titles[sc.stars]}</h2>
      <div class="big-stars">${starHTML(sc.stars)}</div>
        <div class="pct">${sc.pct}% match${S.mode === 'light' ? ' <small>(in its worst light)</small>' : ''}</div>
      ${sc.stars === 3 ? PM.soyjaks(duo(t.day.hex, m.day.hex)) : ''}
      <div class="trio">${LIGHT_KEYS.map((k) => `<div><div class="duo"><div style="background:${t[k].hex}"></div><div style="background:${m[k].hex}"></div></div>${PM.LIGHTS[k].icon}</div>`).join('')}</div>
      <p class="verdict">${sc.stars === 3 ? 'It holds up under every light.' : `It gave itself away by ${PM.LIGHTS[worst].name.toLowerCase()}.`}</p>
      ${PM.criticHTML(cr)}
      <p>Streak: ${L.streak} (best ${L.best})</p>
      ${recipeReveal(lv, sc.stars)}
      <p class="note">${usedTrap ? `You used the look-alike: ${lv.trap.map((id) => PM.TUBE[id].name).join(' and ')} can match by day, but they drift apart in other light.` : `The trap on this palette was ${lv.trap.map((id) => PM.TUBE[id].name).join(' + ')}. Together they match by day, but they drift apart in other light.`}</p>
      <div class="btns"><button class="primary" data-act="newlight">Next commission</button>
      ${sc.stars < 3 ? '<button class="ghost" data-act="retry">Keep mixing</button>' : ''}
      <button class="ghost" data-act="title">Back to the studio</button></div>`, cr.who);
  }

  // ---------- Dialog & toast ----------
  // who: the critic on a result card. If it's a cat, that cat climbs onto the card.
  function openDialog(html, who) {
    $('dialog').innerHTML = html; $('dialog').scrollTop = 0; $('overlay').classList.add('on');
    if (who !== undefined) PM.cameo.dialog(PM.CATS[who] ? who : null);
  }
  const closeDialog = () => { $('overlay').classList.remove('on'); PM.cameo.dialogEnd(); };
  $('dialog').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    closeDialog();
    const act = b.dataset.act;
    if (act === 'next') startRestore(S.ci, +b.dataset.ri);
    else if (act === 'retry') drawEasel();
    else if (act === 'newlight') startLight(false);
    else if (act !== 'close') show(act);
  });
  let toastTimer;
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2800);
  }

  // ---------- Boot ----------
  function start(data) {
    if (data && data.screen) S = Object.assign(S, data);
    if (!S.acts) S.acts = [];
    if (!S.fillHist) S.fillHist = [];
    if (!S.fills) S.fills = {};
    if (S.screen === 'play' && S.mode === 'light' && !S.seed) S.screen = 'title';
    if (S.screen === 'play' && S.mode !== 'light' && !(CH[S.ci] && CH[S.ci].regions[S.ri])) S.screen = 'title';
    if (!S.hist || !S.hist.length) S.hist = [{}];
    show(S.screen);
  }
  const hot = window.claude?.hot;
  if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});

  // ---------- Offline + install as an app (only on a real host, not in claude.ai) ----------
  const hosted = !/claude/.test(location.hostname) && (location.protocol === 'https:' || location.hostname === 'localhost');
  // Ask the browser to keep the save even when the phone is low on space.
  try { navigator.storage?.persist?.().catch(() => {}); } catch (e) { /* not supported */ }
  if (hosted && 'serviceWorker' in navigator) {
    try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* not allowed here */ }
  }
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let installEvt = null;
  const refreshInstall = () => { $('go-install').hidden = !(hosted && !standalone() && (isIOS || installEvt)); };
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; refreshInstall(); });
  addEventListener('appinstalled', () => { installEvt = null; refreshInstall(); toast('J&J Paint Mix is on your home screen.'); });
  $('go-install').onclick = async () => {
    if (installEvt) { installEvt.prompt(); await installEvt.userChoice.catch(() => {}); installEvt = null; refreshInstall(); return; }
    const share = '<svg viewBox="0 0 24 24" aria-label="Share"><path d="M12 3v12M7.5 7.5L12 3l4.5 4.5M5 11v9h14v-9"/></svg>';
    const plus = '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
    openDialog(`<h2>Get the app</h2>
      <p class="verdict">Put J&amp;J Paint Mix on your home screen. It opens full screen and works offline.</p>
      <ol class="steps">
        <li><span>Tap the Share button ${share} in Safari. On newer iOS it sits under the <b>•••</b> menu.</span></li>
        <li><span>Scroll down and tap <b>Add to Home Screen</b> ${plus}</span></li>
        <li><span>Keep <b>Open as Web App</b> switched on, then tap <b>Add</b>.</span></li>
      </ol>
      <p class="note">Your progress stays on this phone.</p>
      <div class="btns"><button class="primary" data-act="close">Got it</button></div>`);
  };
  refreshInstall();
}

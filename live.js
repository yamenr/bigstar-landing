(() => {
  const L = {
    he: {
      title: 'מרכז הבקרה', sim: 'הדמיה · זמן מואץ ×12', clock: 'שעון ההדמיה', full: 'מסך מלא', active: 'הזמנות פעילות', fleet: 'צי ומפה', hours: 'הזמנות לפי שעה, היום', log: 'יומן אירועים',
      all: 'מבט כולל', auto: 'מעקב אוטומטי', other: 'English', map: 'מפה חיה של משאיות, ספקים ואתרי בנייה',
      kpi: ['הזמנות היום', 'הושלמו', 'משאיות בדרך', 'מהזמנה עד הגעה', 'הגיעו בזמן'], min: 'דק׳', kmh: 'קמ״ש', km: 'ק״מ',
      stages: ['התקבלה', 'אושרה', 'בהעמסה', 'בדרך', 'באתר', 'הושלמה'],
      track: 'במעקב', until: 'עד ההגעה לאתר', atsite: 'המשאית באתר', done: 'ההזמנה הושלמה', from: 'ספק', to: 'קבלן', left: 'נותרו', speed: 'מהירות', truck: 'משאית', wait: 'ממתינים ליציאה הבאה',
      states: { go: 'בדרך לאתר', unload: 'באתר', back: 'חוזרת', rest: 'אצל הספק' }, sup: 'ספק', site: 'אתר קבלן',
      item: { mini: 'מיני באגר', exc: 'באגר', back: 'מחפרון', load: 'יעה אופני', roll: 'מכבש', lift: 'במת הרמה', fork: 'מלגזה', gen: 'גנרטור', bin: 'מכולה', mat: 'חומרי בניין' },
      ev: { new: e => `הזמנה חדשה מקבלן ${c(e.contractor)}: ${e.i}`, ok: e => `הזמנה ${c('#' + e.order)} אושרה`, assign: e => `ספק ${c(e.supplier)} ומשאית ${c(e.truck)} שובצו להזמנה ${c('#' + e.order)}`, go: e => `משאית ${c(e.truck)} יצאה לדרך עם ${e.i}`, site: e => `משאית ${c(e.truck)} הגיעה לאתר ${c(e.contractor)}`, done: e => `הזמנה ${c('#' + e.order)} הושלמה` },
      city: ['חיפה', 'עכו', 'נהריה', 'כרמיאל', 'צפת', 'טבריה', 'נצרת', 'עפולה', 'בית שאן', 'יקנעם', 'חדרה', 'שפרעם', 'סח׳נין', 'מעלות', 'זכרון יעקב'], lake: 'הכנרת', sea: 'הים התיכון'
    },
    en: {
      title: 'Control Room', sim: 'Simulation · time ×12', clock: 'simulation time', full: 'Full screen', active: 'Active orders', fleet: 'Fleet and map', hours: 'Orders per hour, today', log: 'Event log',
      all: 'Overview', auto: 'Auto tracking', other: 'עברית', map: 'Live map of trucks, suppliers and building sites',
      kpi: ['orders today', 'completed', 'trucks on the road', 'order to arrival', 'arrived on time'], min: 'min', kmh: 'km/h', km: 'km',
      stages: ['Received', 'Approved', 'Loading', 'On the way', 'On site', 'Completed'],
      track: 'Tracking', until: 'to arrival on site', atsite: 'Truck is on site', done: 'Order completed', from: 'Supplier', to: 'Contractor', left: 'remaining', speed: 'speed', truck: 'truck', wait: 'Waiting for the next departure',
      states: { go: 'To site', unload: 'On site', back: 'Returning', rest: 'At supplier' }, sup: 'Supplier', site: 'Contractor site',
      item: { mini: 'Mini excavator', exc: 'Excavator', back: 'Backhoe', load: 'Wheel loader', roll: 'Roller', lift: 'Aerial lift', fork: 'Forklift', gen: 'Generator', bin: 'Container', mat: 'Building materials' },
      ev: { new: e => `New order from contractor ${c(e.contractor)}: ${e.i}`, ok: e => `Order ${c('#' + e.order)} approved`, assign: e => `Supplier ${c(e.supplier)} and truck ${c(e.truck)} assigned to order ${c('#' + e.order)}`, go: e => `Truck ${c(e.truck)} left with: ${e.i}`, site: e => `Truck ${c(e.truck)} arrived at site ${c(e.contractor)}`, done: e => `Order ${c('#' + e.order)} completed` },
      city: ['Haifa', 'Akko', 'Nahariya', 'Karmiel', 'Safed', 'Tiberias', 'Nazareth', 'Afula', 'Beit She’an', 'Yokneam', 'Hadera', 'Shefa-Amr', 'Sakhnin', 'Ma’alot', 'Zikhron Ya’akov'], lake: 'Sea of Galilee', sea: 'Mediterranean Sea'
    }
  };
  const CITY = [[34.99,32.812],[35.078,32.928],[35.095,33.006],[35.297,32.915],[35.497,32.965],[35.535,32.79],[35.298,32.70],[35.289,32.607],[35.497,32.50],[35.105,32.655],[34.92,32.435],[35.17,32.805],[35.297,32.862],[35.27,33.015],[34.95,32.572]];
  // label side: -1 left, 1 right
  const SIDE = [-1,-1,-1,1,1,1,-1,1,1,-1,-1,1,1,1,-1], BIG = [0,1,5,6,7,10,3,4];
  const c = s => `<bdi dir="ltr">${s}</bdi>`;
  const $ = s => document.querySelector(s), COS = 0.842;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const GOLD = '#f5c242', BLUE = '#4c9df7', GREEN = '#2fb58a', IDLE = '#7385ab';
  const COL = { go: GOLD, back: BLUE, unload: GREEN, load: IDLE, idle: IDLE };

  let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'he', T;
  const src = createSim(12);
  let snap = src.snapshot();

  /* ---------- map ---------- */
  const base = $('#base'), fx = $('#fx'), B = base.getContext('2d'), F = fx.getContext('2d');
  let W, H, R, rem, free, home, view, dirty = true, dots;
  const X = lon => W / 2 + (lon - view.lon) * COS * view.s, Y = lat => H / 2 - (lat - view.lat) * view.s;
  function centre(lon, lat, s) { // view that puts a place in the middle of the free area
    return { s, lon: lon - (free.x - W / 2) / COS / s, lat: lat + (free.y - H / 2) / s };
  }
  function size() {
    const r = $('#stage').getBoundingClientRect(), f = $('#free').getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height); R = Math.min(2, devicePixelRatio || 1); rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    for (const k of [base, fx]) { k.width = W * R; k.height = H * R; }
    free = { x: f.left - r.left + f.width / 2, y: f.top - r.top + f.height / 2, w: f.width, h: f.height };
    home = centre(35.235, 32.755, Math.min(free.h / .68, free.w / (.80 * COS)));
    if (!view || !target) view = { ...home };
    const d = document.createElement('canvas'), g = Math.round(.75 * rem * R); d.width = d.height = g;
    const x = d.getContext('2d'); x.fillStyle = 'rgba(140,170,230,.17)'; x.fillRect(0, 0, 1.3 * R, 1.3 * R); dots = B.createPattern(d, 'repeat');
    dirty = true;
  }
  const poly = (g, l) => { l.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); };
  function text(g, s, x, y, px, col, align, w = 500) {
    g.font = `${w} ${px}px Heebo,Arial,sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = 'rgba(8,16,32,.85)'; g.lineJoin = 'round';
    g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
  }
  function drawBase() {
    B.setTransform(R, 0, 0, R, 0, 0); B.fillStyle = '#081020'; B.fillRect(0, 0, W, H);
    // coordinates grid
    const st = view.s > home.s * 1.8 ? .05 : .1;
    B.strokeStyle = 'rgba(110,150,220,.10)'; B.lineWidth = 1; B.beginPath();
    for (let a = 34; a < 36.6; a += st) { B.moveTo(X(a), 0); B.lineTo(X(a), H); }
    for (let a = 32; a < 33.7; a += st) { B.moveTo(0, Y(a)); B.lineTo(W, Y(a)); }
    B.stroke();
    const land = new Path2D(); GEO.land.forEach(l => { poly(land, l); land.closePath(); });
    B.strokeStyle = 'rgba(76,157,247,.07)'; B.lineJoin = 'round'; for (const w of [2.6, 1.6, .8]) { B.lineWidth = w * rem; B.stroke(land); }
    B.fillStyle = '#121e3a'; B.fill(land);
    const ox = X(35) * R, oy = Y(33) * R; dots.setTransform(new DOMMatrix([1, 0, 0, 1, ox, oy])); B.setTransform(1, 0, 0, 1, 0, 0); 
    const l2 = new Path2D(); l2.addPath(land, new DOMMatrix([R, 0, 0, R, 0, 0])); B.fillStyle = dots; B.fill(l2); B.setTransform(R, 0, 0, R, 0, 0);
    B.strokeStyle = 'rgba(120,180,255,.75)'; B.lineWidth = 1.4; B.stroke(land);
    B.beginPath(); poly(B, GEO.lake); B.closePath(); B.fillStyle = '#0b1a36'; B.fill(); B.stroke();
    const z = Math.sqrt(view.s / home.s);
    for (const [k, l] of [...GEO.roads].sort((a, b) => a[0] - b[0])) { B.beginPath(); poly(B, l); B.lineCap = 'round'; B.lineWidth = (k ? .24 : .15) * rem * z; B.strokeStyle = k ? '#3f5788' : '#2f4470'; B.stroke(); }
    const near = view.s > home.s * 1.6, small = W < 700;
    B.direction = lang === 'he' ? 'rtl' : 'ltr';
    CITY.forEach((p, i) => { if (small && !near && !BIG.includes(i)) return; const x = X(p[0]), y = Y(p[1]); B.fillStyle = '#c4d2f0'; B.beginPath(); B.arc(x, y, .17 * rem, 0, 7); B.fill(); text(B, T.city[i], x + SIDE[i] * .75 * rem, y, (BIG.includes(i) ? 1.05 : .9) * rem, '#c4d2f0', SIDE[i] < 0 ? 'right' : 'left'); });
    text(B, T.lake, X(35.59), Y(32.835), .8 * rem, '#6fa8e8', 'center', 400);
    if (!small) text(B, T.sea, X(34.80), Y(32.79), 1.05 * rem, '#5d86c4', 'center', 400);
  }

  const beams = [], pulses = []; let seen = snap.events[0] ? snap.events[0].n : 0;
  let target = null, targetTill = 0, auto = !calm, lastPick = 0, trackId = null;

  function truckMark(g, t, big) {
    const x = X(t.lon), y = Y(t.lat), k = (big ? 1.5 : 1) * .062 * rem * Math.min(1.7, Math.sqrt(view.s / home.s));
    g.save(); g.translate(x, y); g.rotate(t.heading); g.fillStyle = COL[t.state]; g.strokeStyle = '#081020'; g.lineWidth = 1.5;
    g.beginPath(); g.roundRect(-9 * k, -4.2 * k, 12.5 * k, 8.4 * k, 1.5 * k); g.stroke(); g.fill();
    g.beginPath(); g.roundRect(4.5 * k, -3.6 * k, 5 * k, 7.2 * k, 2 * k); g.stroke(); g.fill(); g.restore();
  }
  function drawFx(now) {
    F.setTransform(R, 0, 0, R, 0, 0); F.clearRect(0, 0, W, H); F.lineCap = 'round'; F.lineJoin = 'round';
    const tr = snap.trucks.find(t => t.id === trackId);
    // routes still ahead
    for (const t of snap.trucks) {
      if (t.state !== 'go' || !t.path) continue; const on = t === tr;
      F.beginPath(); F.moveTo(X(t.lon), Y(t.lat)); t.path.pts.forEach((p, i) => { if (t.path.cum[i] > t.d) F.lineTo(X(p[0]), Y(p[1])); });
      F.strokeStyle = GOLD; F.globalAlpha = on ? .95 : .34; F.lineWidth = (on ? .2 : .12) * rem; F.setLineDash([.5 * rem, .5 * rem]); F.lineDashOffset = calm ? 0 : -now / 45; F.stroke();
      F.setLineDash([]);
      if (on) { F.globalAlpha = .4; F.beginPath(); t.path.pts.forEach((p, i) => { if (t.path.cum[i] <= t.d) F[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1])); }); F.lineTo(X(t.lon), Y(t.lat)); F.stroke(); }
    }
    F.globalAlpha = 1;
    const near = view.s > home.s * 1.6, busy = {}; snap.orders.forEach(o => { if (o.stage < 5) busy[o.contractor] = 1; });
    for (const s of snap.sites) { const x = X(s.lon), y = Y(s.lat), q = .34 * rem; F.beginPath(); F.arc(x, y, q, 0, 7); F.fillStyle = '#081020'; F.fill(); F.lineWidth = .14 * rem; F.strokeStyle = busy[s.id] ? '#eef3ff' : '#5f7199'; F.stroke(); if (near) text(F, s.id, x, y + 1.05 * rem, .8 * rem, '#c4d2f0', 'center'); }
    for (const s of snap.suppliers) { const x = X(s.lon), y = Y(s.lat), q = .42 * rem; F.save(); F.translate(x, y); F.rotate(Math.PI / 4); F.fillStyle = '#eef3ff'; F.strokeStyle = '#081020'; F.lineWidth = 2; F.strokeRect(-q, -q, 2 * q, 2 * q); F.fillRect(-q, -q, 2 * q, 2 * q); F.restore(); if (near) text(F, s.id, x, y + 1.15 * rem, .8 * rem, '#eef3ff', 'center'); }
    // signals through 5 Star
    for (let i = beams.length; i--;) {
      const b = beams[i], f = (now - b.t) / 1700; if (f >= 1) { pulses.push({ lon: b.b.lon, lat: b.b.lat, t: now, col: b.col }); beams.splice(i, 1); continue; } if (f < 0) continue;
      const x0 = X(b.a.lon), y0 = Y(b.a.lat), x1 = X(b.b.lon), y1 = Y(b.b.lat), mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - Math.hypot(x1 - x0, y1 - y0) * .32 - rem;
      const P = u => [(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * my + u * u * y1];
      F.strokeStyle = b.col; for (let j = 0; j < 14; j++) { const u1 = f * 1.35 - j * .025, u0 = u1 - .025; if (u0 < 0 || u1 > 1) continue; F.globalAlpha = (1 - j / 14) * .9; F.lineWidth = .16 * rem; F.beginPath(); F.moveTo(...P(u0)); F.lineTo(...P(u1)); F.stroke(); } F.globalAlpha = 1;
    }
    for (let i = pulses.length; i--;) { const p = pulses[i], f = (now - p.t) / 1500; if (f >= 1) { pulses.splice(i, 1); continue; } F.globalAlpha = 1 - f; F.strokeStyle = p.col; F.lineWidth = .16 * rem; F.beginPath(); F.arc(X(p.lon), Y(p.lat), (.4 + f * 2) * rem, 0, 7); F.stroke(); F.globalAlpha = 1; }
    for (const t of snap.trucks) if (t !== tr && t.state !== 'idle' && t.state !== 'load') truckMark(F, t);
    // 5 Star office
    const hx = X(snap.hq.lon), hy = Y(snap.hq.lat); F.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = (i % 2 ? .45 : 1.05) * rem; F.lineTo(hx + Math.cos(a) * q, hy + Math.sin(a) * q); } F.closePath(); F.lineWidth = 3; F.strokeStyle = '#081020'; F.stroke(); F.fillStyle = '#ffde7d'; F.fill();
    F.direction = 'ltr'; text(F, '5 Star Net', hx + 1.3 * rem, hy + .1 * rem, 1 * rem, '#ffde7d', 'left', 700);
    if (tr) {
      truckMark(F, tr, true); const x = X(tr.lon), y = Y(tr.lat), q = 1.5 * rem; F.strokeStyle = '#eef3ff'; F.lineWidth = 2;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { F.beginPath(); F.moveTo(x + a * q, y + b * q * .5); F.lineTo(x + a * q, y + b * q); F.lineTo(x + a * q * .5, y + b * q); F.stroke(); }
      text(F, tr.id, x, y - 2.2 * rem, .95 * rem, '#eef3ff', 'center', 700);
    }
  }

  /* ---------- panels ---------- */
  const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0');
  const cd = m => { const s = Math.max(0, Math.round(m * 60)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const set = (el, h) => { if (el._h !== h) { el._h = h; el.innerHTML = h; } };
  const ICON = { truck: k => `<svg viewBox="0 0 16 16"><path fill="${k}" d="M1 4h8.5v8H1zM10.5 5H13l2 3v4h-4.500z"/></svg>`, sup: '<svg viewBox="0 0 16 16"><path fill="#eef3ff" d="M8 1l7 7-7 7-7-7z"/></svg>', site: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.500" fill="none" stroke="#eef3ff" stroke-width="2.500"/></svg>' };

  function panels() {
    const k = snap.kpi, n = snap.trucks.reduce((a, t) => { const s = t.state === 'idle' || t.state === 'load' ? 'rest' : t.state; a[s]++; return a; }, { go: 0, unload: 0, back: 0, rest: 0 });
    set($('#kpis'), [[k.orders, 0], [k.done, 1], [`${k.road}<small> / ${k.fleet}</small>`, 2], [`${Math.round(k.avg)}<small> ${T.min}</small>`, 3], [`${Math.round(k.onTime * 100)}%`, 4]].map(([v, i]) => `<div><b>${v}</b><span>${T.kpi[i]}</span></div>`).join(''));
    const cols = { go: GOLD, unload: GREEN, back: BLUE, rest: IDLE };
    if (!$('#bar').children.length) $('#bar').innerHTML = Object.values(cols).map(q => `<i style="background:${q}"></i>`).join('');
    Object.keys(cols).forEach((s, i) => { const e = $('#bar').children[i]; e.style.flexGrow = n[s]; e.title = `${T.states[s]}: ${n[s]}`; });
    set($('#legend'), Object.keys(cols).map(s => `<span>${ICON.truck(cols[s])}${T.states[s]} <b>${n[s]}</b></span>`).join('') + `<span>${ICON.sup}${T.sup}</span><span>${ICON.site}${T.site}</span>`);
    const hr = Math.floor(snap.clock / 60), mx = Math.max(10, ...snap.hourly);
    let h = ''; for (let i = 6; i < 20; i++) { const v = snap.hourly[i]; h += `<div class="${i === hr ? 'now' : ''}" title="${i}:00 · ${v}">${i <= hr ? `<b>${v}</b>` : ''}<i style="height:${v / mx * 60}%"></i>${i}</div>`; } set($('#hours'), h);

    const act = snap.orders.filter(o => o.stage > 0).sort((a, b) => b.t - a.t || b.id - a.id), room = W < 1000 ? 6 : Math.max(3, Math.floor(($('#orders').clientHeight + 4) / (5.05 * rem)));
    let list = act.slice(0, room); const on = act.find(o => o.truck === trackId); if (on && !list.includes(on)) list[list.length - 1] = on;
    set($('#orders'), list.map(o => { const f = o.kmDone && o.km ? o.kmDone / o.km * 100 : 0;
      return `<button type="button" class="o${o === on ? ' on' : ''}" data-truck="${o.truck || ''}"><span><b>${T.item[o.item]}</b> ${c('#' + o.id)}</span><em>${o.stage === 3 ? Math.ceil(o.eta) + ' ' + T.min : T.stages[o.stage]}</em><span class="r">${c(o.supplier || '…')} ${lang === 'he' ? '←' : '→'} ${c(o.contractor)}</span><em class="r">${o.truck ? c(o.truck) : ''}</em><span class="pips${o.stage === 5 ? ' end' : ''}">${[1, 2, 3, 4, 5].map(i => `<i style="--f:${o.stage > i || o.stage === 5 || (o.stage === i && i !== 3) ? 100 : o.stage === i ? f.toFixed(0) : 0}%"></i>`).join('')}</span></button>`; }).join(''));

    const top = snap.events[0] ? snap.events[0].n : 0;
    if (top !== log.top || log.lang !== lang) { const old = log.lang === lang ? log.top : top; log.top = top; log.lang = lang; $('#log').innerHTML = snap.events.slice(0, 16).map(e => `<div class="e${e.n > old ? ' new' : ''}"><time>${hm(e.t)}</time><span>${T.ev[e.type]({ ...e, i: T.item[e.item] })}</span></div>`).join(''); }
  }
  const log = { top: -1 };
  function track() {
    const t = snap.trucks.find(q => q.id === trackId), o = t && snap.orders.find(q => q.truck === t.id && q.stage < 5), el = $('#track');
    if (!o) return set(el, `<h2>${T.track}</h2><p class="cap">${t ? T.done : T.wait}</p>`);
    const left = o.km - o.kmDone;
    set(el, `<h2>${T.track} · <b style="color:var(--ink)">${T.item[o.item]} ${c('#' + o.id)}</b></h2><div class="big"><small>T−</small>${cd(o.eta || 0)}</div><p class="cap">${o.stage === 4 ? T.atsite : T.until}</p><div class="leg"><div><span>${T.from}</span>${c(o.supplier)}</div><div><span>${T.to}</span>${c(o.contractor)}</div></div><div class="line"><i style="width:${(o.kmDone / o.km * 96 + 2).toFixed(1)}%"></i></div><div class="facts"><div><b>${left.toFixed(1)}</b><span>${T.km} ${T.left}</span></div><div><b>${Math.round(t.kmh)}</b><span>${T.kmh}</span></div><div><b>${c(t.id)}</b><span>${T.truck}</span></div></div>`);
  }

  /* ---------- loop ---------- */
  function choose() { // next delivery to follow: on the road, with a good part of the way ahead
    const a = snap.trucks.filter(t => t.state === 'go' && t.id !== trackId && t.path.len - t.d > 9 && t.d > 1.5);
    return a.length ? a[Math.floor(Math.random() * a.length)].id : trackId;
  }
  function camera(now, dt) {
    if (auto && now - lastPick > (target ? 20000 : 24000)) { lastPick = now; if (target) target = null; else { trackId = choose(); target = trackId; } }
    const t = snap.trucks.find(q => q.id === trackId);
    if (!t || !t.order) { if (target) { target = null; lastPick = now; } trackId = choose(); }
    const f = target && snap.trucks.find(q => q.id === target), want = f ? centre(f.lon, f.lat, home.s * 2.7) : home;
    // glide: keep the place in the middle of the free area while the scale changes
    const cx = view.lon + (free.x - W / 2) / COS / view.s, cy = view.lat - (free.y - H / 2) / view.s, wx = f ? f.lon : 35.235, wy = f ? f.lat : 32.755;
    if (!f && Math.abs(view.s / home.s - 1) < .0008 && Math.abs(cx - wx) < .0002 && Math.abs(cy - wy) < .0002) { if (view.s !== home.s) { view = { ...home }; dirty = true; } return; }
    const q = calm ? 1 : 1 - Math.exp(-dt * 1.5); view = centre(cx + (wx - cx) * q, cy + (wy - cy) * q, view.s * Math.pow(want.s / view.s, q)); dirty = true;
  }
  let last = performance.now(), slow = 0;
  function frame(now) {
    const dt = Math.min(.25, (now - last) / 1000); last = now;
    src.step(dt); snap = src.snapshot();
    for (const e of snap.events) { if (e.n <= seen) break; if (e.a && e.b) beams.push({ a: e.a, b: e.b, t: now, col: e.type === 'done' ? GREEN : '#ffde7d' }); }
    if (snap.events[0]) seen = snap.events[0].n;
    if (calm) beams.length = pulses.length = 0;
    camera(now, dt); if (dirty) { dirty = false; drawBase(); } drawFx(now);
    if (now - slow > 500) { slow = now; panels(); $('#clock').textContent = hm(snap.clock); }
    track(); requestAnimationFrame(frame);
  }

  /* ---------- controls ---------- */
  function words() {
    T = L[lang]; document.documentElement.lang = lang; document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr'; document.title = '5 Star Net — ' + T.title;
    document.querySelectorAll('[data-t]').forEach(e => { e.textContent = T[e.dataset.t]; }); $('#lang').textContent = T.other; $('#view').textContent = auto ? T.all : T.auto; fx.setAttribute('aria-label', T.map); $('.brand').href = lang === 'he' ? 'index.html' : 'en/index.html'; dirty = true;
  }
  const follow = id => { trackId = target = id; auto = false; words(); };
  $('#lang').onclick = () => { lang = lang === 'he' ? 'en' : 'he'; const u = new URL(location); lang === 'en' ? u.searchParams.set('lang', 'en') : u.searchParams.delete('lang'); try { history.replaceState(null, '', u); } catch (e) {} words(); size(); panels(); };
  $('#view').onclick = () => { auto = !auto; if (!auto) target = null; lastPick = auto ? 0 : lastPick; words(); };
  $('#full').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); };
  $('#orders').onclick = e => { const b = e.target.closest('[data-truck]'); if (b && snap.trucks.some(t => t.id === b.dataset.truck && t.order)) follow(b.dataset.truck); };
  $('#free').style.pointerEvents = 'auto';
  $('#free').onclick = e => { const r = $('#stage').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const t = snap.trucks.filter(q => q.order).map(q => [Math.hypot(X(q.lon) - x, Y(q.lat) - y), q.id]).sort((a, b) => a[0] - b[0])[0]; if (t && t[0] < 1.8 * rem) follow(t[1]); };
  const awake = () => { if (navigator.wakeLock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').catch(() => {}); };
  document.addEventListener('visibilitychange', awake); awake();

  words(); size(); addEventListener('resize', size); if (document.fonts) document.fonts.ready.then(() => { size(); });
  lastPick = last - 16000; trackId = choose(); panels(); requestAnimationFrame(frame);
})();

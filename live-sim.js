/* Simulated day for the 5 Star Net control room.
   The screen (live.js) only reads snapshot(). To show real data later, replace
   createSim() with something that returns the same snapshot from the server. */
function createSim(speed) {
  const COS = 0.842, KM = 111.32;
  const km = (a, b) => Math.hypot((a[0] - b[0]) * COS, a[1] - b[1]) * KM;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];

  // road network
  const nodes = [], idx = {}, adj = [];
  const node = p => { const k = p.join(); if (!(k in idx)) { idx[k] = nodes.length; nodes.push(p); adj.push([]); } return idx[k]; };
  GEO.roads.forEach(([, l]) => { for (let i = 1; i < l.length; i++) { const a = node(l[i - 1]), b = node(l[i]), d = km(l[i - 1], l[i]); adj[a].push([b, d]); adj[b].push([a, d]); } });
  const near = p => { let m = 0, d = 1e9; nodes.forEach((n, i) => { const q = km(n, p); if (q < d) { d = q; m = i; } }); return m; };
  function route(a, b) {
    const s = near(a), t = near(b), D = nodes.map(() => 1e9), P = [], done = [];
    D[s] = 0;
    for (;;) {
      let u = -1; for (let i = 0; i < D.length; i++) if (!done[i] && D[i] < 1e9 && (u < 0 || D[i] < D[u])) u = i;
      if (u < 0 || u === t) break;
      done[u] = 1;
      for (const [v, w] of adj[u]) if (D[u] + w < D[v]) { D[v] = D[u] + w; P[v] = u; }
    }
    const mid = []; for (let u = t; u !== undefined; u = P[u]) mid.unshift(nodes[u]);
    const pts = [a, ...mid, b], cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + km(pts[i - 1], pts[i]));
    return { pts, cum, len: cum[cum.length - 1] };
  }
  const rev = r => ({ pts: r.pts.slice().reverse(), cum: r.cum.map(c => r.len - c).reverse(), len: r.len });
  function at(r, d) {
    let i = 1; while (i < r.cum.length - 1 && r.cum[i] < d) i++;
    const a = r.pts[i - 1], b = r.pts[i], L = r.cum[i] - r.cum[i - 1] || 1, f = Math.max(0, Math.min(1, (d - r.cum[i - 1]) / L));
    return { lon: a[0] + (b[0] - a[0]) * f, lat: a[1] + (b[1] - a[1]) * f, heading: Math.atan2(-(b[1] - a[1]), (b[0] - a[0]) * COS) };
  }

  const suppliers = [[35.045,32.808],[35.095,32.945],[35.285,32.925],[35.125,32.665],[35.300,32.625],[35.515,32.775],[34.945,32.455],[35.185,32.790],[35.330,32.722]]
    .map(([lon, lat], i) => ({ id: 'S-' + String(i + 1).padStart(2, '0'), lon, lat, pt: [lon, lat] }));
  const sites = [[34.972,32.790],[35.012,32.770],[35.112,33.022],[35.105,32.898],[35.310,32.900],[35.262,33.028],[35.480,32.958],[35.545,32.802],[35.420,32.800],[35.285,32.690],[35.312,32.688],[35.245,32.745],[35.160,32.820],[35.305,32.848],[35.270,32.592],[35.200,32.572],[35.480,32.512],[34.955,32.585],[34.925,32.470],[35.040,32.500],[35.088,32.705],[35.415,32.680],[35.550,32.905],[35.180,32.925]]
    .map(([lon, lat], i) => ({ id: 'K-' + (11 + i * 3), lon, lat, pt: [lon, lat] }));
  const hq = { lon: 35.322, lat: 32.708 };
  const ITEMS = ['mini', 'exc', 'back', 'load', 'roll', 'lift', 'fork', 'gen', 'bin', 'mat'];
  const cache = {}, path = (s, k) => cache[s.id + k.id] || (cache[s.id + k.id] = route(s.pt, k.pt));

  const trucks = [];
  for (let i = 0; i < 22; i++) {
    const s = suppliers[i % suppliers.length];
    trucks.push({ id: 'T-' + (101 + i * 7), base: s, state: 'idle', lon: s.lon + rnd(-.006, .006), lat: s.lat + rnd(-.005, .005), heading: 0, kmh: 0, left: 0, order: null, path: null, d: 0 });
  }

  const OPEN = 6 * 60 + 30, CLOSE = 20 * 60;
  let clock = OPEN, next = 0, serial = 0, day, orders = [], events = [], eid = 0;
  const newDay = () => { day = { orders: 0, done: 0, late: 0, sum: 0, km: 0, hourly: Array(24).fill(0) }; };
  newDay();
  const demand = m => { const h = m / 60; return h < 8 ? 13 : h < 12 ? 17 : h < 16 ? 14 : 8; }; // orders per hour

  function say(type, o, a, b) { events.unshift({ n: ++eid, t: clock, type, order: o.id, item: o.item, supplier: o.supplier && o.supplier.id, contractor: o.site.id, truck: o.truck && o.truck.id, a, b }); events.length = Math.min(events.length, 30); }

  function step(m) { // m = simulated minutes
    clock += m;
    if (clock >= CLOSE) { clock = OPEN; next = 0; orders = orders.filter(o => o.stage < 5); orders.forEach(o => { o.t -= CLOSE - OPEN; o.due -= CLOSE - OPEN; }); events = []; newDay(); }
    if (clock >= next && orders.filter(o => o.stage < 2).length < 6) {
      next = clock + rnd(.35, 1.65) * 60 / demand(clock);
      const o = { id: 2400 + (++serial), item: pick(ITEMS), site: pick(sites), stage: 0, t: clock, wait: rnd(1.5, 5) };
      orders.push(o); day.orders++; day.hourly[Math.floor(clock / 60)]++; say('new', o, o.site, hq);
    }
    for (const o of orders) {
      if (o.stage === 0 && (o.wait -= m) <= 0) { o.stage = 1; o.wait = rnd(1.5, 4); say('ok', o, hq, null); }
      else if (o.stage === 1 && (o.wait -= m) <= 0) {
        const c = trucks.filter(t => t.state === 'idle').map(t => [path(t.base, o.site).len + rnd(0, 14), t]).filter(x => x[0] > 7).sort((a, b) => a[0] - b[0])[0];
        if (!c) continue;
        const t = c[1]; o.stage = 2; o.truck = t; o.supplier = t.base; t.order = o; t.state = 'load'; t.left = rnd(4, 9);
        t.path = path(t.base, o.site); t.d = 0; t.pace = rnd(.74, 1.12); o.due = clock + t.left + t.path.len / 58 * 60 * 1.13 + 5;
        say('assign', o, hq, t.base);
      }
    }
    for (const t of trucks) {
      if (t.state === 'load') { if ((t.left -= m) <= 0) { t.state = 'go'; t.order.stage = 3; say('go', t.order); } }
      else if (t.state === 'unload') { if ((t.left -= m) <= 0) { const o = t.order; o.stage = 5; o.end = clock; day.done++; say('done', o, o.site, hq); t.order = null; t.state = 'back'; t.path = rev(t.path); t.d = 0; } }
      else if (t.state === 'go' || t.state === 'back') {
        const edge = Math.min(t.d, t.path.len - t.d), want = (edge < 1.5 ? 32 : 62 + 9 * Math.sin(t.d * .7 + t.pace * 40)) * t.pace;
        t.kmh += (want - t.kmh) * Math.min(1, m * 1.5); const dd = Math.max(8, t.kmh) * m / 60; t.d += dd; day.km += dd;
        if (t.d >= t.path.len) {
          t.d = t.path.len; t.kmh = 0;
          if (t.state === 'go') { const o = t.order; o.stage = 4; o.arrived = clock; day.sum += clock - o.t; day.arr = (day.arr || 0) + 1; if (clock > o.due) day.late++; t.state = 'unload'; t.left = rnd(6, 14); say('site', o); }
          else { t.state = 'idle'; t.path = null; }
        }
        if (t.path) Object.assign(t, at(t.path, t.d));
      }
    }
    orders = orders.filter(o => o.stage < 5 || clock - o.end < 4);
  }
  const eta = t => t && t.state === 'go' ? (t.path.len - t.d) / (60 * t.pace) * 60 : t && t.state === 'load' ? t.left + t.path.len / (60 * t.pace) * 60 : null;

  while (clock < 10 * 60 + 40) step(.25); // the day so far, played quickly

  return {
    speed, step: sec => { let m = sec * speed / 60; while (m > 0) { step(Math.min(m, .25)); m -= .25; } },
    snapshot: () => ({
      simulated: true, speed, clock, hq, suppliers, sites,
      trucks: trucks.map(t => ({ id: t.id, state: t.state, lon: t.lon, lat: t.lat, heading: t.heading, kmh: t.kmh, order: t.order && t.order.id, path: t.path, d: t.d })),
      orders: orders.map(o => ({ id: o.id, item: o.item, stage: o.stage, t: o.t, supplier: o.supplier && o.supplier.id, contractor: o.site.id, truck: o.truck && o.truck.id, eta: eta(o.truck && o.truck.order === o ? o.truck : null), km: o.truck && o.truck.order === o ? o.truck.path.len : null, kmDone: o.truck && o.truck.order === o ? o.truck.d : null })),
      events,
      kpi: { orders: day.orders, done: day.done, road: trucks.filter(t => t.state === 'go' || t.state === 'back').length, fleet: trucks.length, avg: day.arr ? day.sum / day.arr : 0, onTime: day.arr ? 1 - day.late / day.arr : 1, km: day.km },
      hourly: day.hourly
    })
  };
}

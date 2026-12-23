// Curio mini exhibit for the hall: default export (THREE, colour) -> {obj, mats, tick}.
// Ant Bridge: a plaster tablet leaning back, a nest and a drop of syrup, and two card bridges between them.
// The ants file over the long blue one; now and then a cotton swab rubs both forks clean and they all
// change to the short one, until the old habit comes back.
export default function antBridge(T, col) {
  const root = new T.Group(), body = new T.Group(), mats = [], BLUE = new T.Color(col || '#2447ff'), U = .0172;   // U: hall units per centimetre
  const std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .85 }, o));
  const wall = std(0x8f5f4e), card = std(0xb3aaa0), ink = std(0x1c0d08, { roughness: .45 }), white = std(0xa9a097), dark = std(0x090403);
  const put = (g, m, x, y, z, p) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); (p || body).add(o); return o; };
  put(new T.BoxGeometry(1.02, .03, .62), wall, 0, -.015, 0);
  // the two paths, fork to fork, by arc length; x to the food, z toward the visitor
  const F = 14, Z = 7.2;
  const curve = (len, side, lean) => {
    const at = h => { const p = []; for (let i = 0; i <= 200; i++) { const t = i / 200, u = 1 - t, a = 3 * u * u * t, b = 3 * u * t * t; p.push([-F * u * u * u - lean * a + lean * b + F * t * t * t, side * h * (a + b)]); } return p; };
    const size = p => { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; };
    let lo = 0, hi = 80; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (size(at(m)) < len) lo = m; else hi = m; }
    const p = at(hi), out = []; let i = 1, s = 0, d = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]);
    for (let k = 0; k <= len; k++) { while (s + d < k && i < p.length - 1) { s += d; i++; d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); } const t = Math.min(1, (k - s) / d); out.push([(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t) * U, (p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t + Z) * U]); }
    return out;
  };
  const line = (a, b) => { const p = []; for (let k = 0; k <= 6; k++) p.push([(a + (b - a) * k / 6) * U, Z * U]); return p; };
  const near = curve(30, 1, 7), far = curve(60, -1, 17), left = line(-20, -14), right = line(14, 20);
  const D = .034;                                      // deck height
  const ribbon = (p, w, y, th) => {
    const v = [], ix = []; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / m * w / 2, nz = (b[0] - a[0]) / m * w / 2;
      v.push(q[0] - nx, y, q[1] - nz, q[0] + nx, y, q[1] + nz, q[0] + nx, y - th, q[1] + nz, q[0] - nx, y - th, q[1] - nz); if (i) { const k = i * 4, j = k - 4; for (const [s, t] of [[0, 1], [1, 2], [2, 3], [3, 0]]) ix.push(j + s, j + t, k + s, k + s, j + t, k + t); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); const n = g.toNonIndexed(); n.computeVertexNormals(); return n;
  };
  for (const p of [near, far, left, right]) put(ribbon(p, .034, D, .006), card, 0, 0, 0);
  const trail = p => { const m = std(0x0a1aa0, { emissive: BLUE, emissiveIntensity: .55, transparent: true, side: T.DoubleSide }); mats.push(m); put(ribbon(p, .017, D + .0012, .0008), m, 0, 0, 0); return m; };
  const tFar = trail(far), tNear = trail(near); trail(left); trail(right);
  for (const [p, n] of [[near, 4], [far, 8]]) for (let i = 0; i <= n; i++) { const q = p[Math.round(i * (p.length - 1) / n)]; put(new T.CylinderGeometry(.0045, .0045, D - .004, 8), white, q[0], (D - .004) / 2, q[1]); }
  for (const x of [-F, F]) put(new T.CylinderGeometry(.024, .024, .008, 28), card, x * U, D - .003, Z * U);
  // nest and syrup
  put(new T.CylinderGeometry(.07, .076, D - .001, 48), white, -21.5 * U, D / 2 - .001, Z * U); put(new T.CylinderGeometry(.018, .018, .002, 28), dark, -20 * U, D + .0002, Z * U);
  put(new T.CylinderGeometry(.078, .05, D - .002, 48), white, 23.4 * U, D / 2 - .001, Z * U);
  const syrup = std(0xb8741c, { roughness: .08, emissive: 0xff9d1e, emissiveIntensity: .12 }), dome = new T.SphereGeometry(.028, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2); dome.scale(1, .6, 1); put(dome, syrup, 23.4 * U, D - .001, Z * U);
  // ants: three beads and a cross of legs each
  const N = 64, parts = [];
  { const bead = (x, a, b) => { const g = new T.IcosahedronGeometry(1, 1); g.scale(a, b, b); g.translate(x, .0052, 0); return g; }, leg = (x, r) => { const g = new T.BoxGeometry(.0012, .0012, .019); g.rotateY(r); g.translate(x, .003, 0); return g; };
    for (const g of [bead(.0072, .0032, .0028), bead(.0012, .0044, .0023), bead(-.0072, .0054, .0036), leg(.0036, .5), leg(.001, 0), leg(-.0016, -.5)]) parts.push(g.index ? g.toNonIndexed() : g); }
  const cat = k => { const a = []; for (const g of parts) a.push(...g.attributes[k].array); return new T.Float32BufferAttribute(a, 3); }, antG = new T.BufferGeometry(); antG.setAttribute('position', cat('position')); antG.setAttribute('normal', cat('normal'));
  const ants = new T.InstancedMesh(antG, ink, N + 20); ants.frustumCulled = false; ants.instanceMatrix.setUsage(T.DynamicDrawUsage); body.add(ants);
  const O = new T.Object3D(); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10 + .1, r = .043 + (i % 2) * .012; O.position.set(23.4 * U + r * Math.cos(a), D - .002, Z * U + r * Math.sin(a)); O.rotation.y = Math.PI - a; O.updateMatrix(); ants.setMatrixAt(N + i, O.matrix); }
  // the swab
  const swab = new T.Group(), stick = std(0x4a6bb8, { roughness: .5 }); put(new T.CylinderGeometry(.0035, .0035, .24, 10), stick, 0, .15, 0, swab); const tip = new T.SphereGeometry(.012, 20, 14); tip.scale(1, 1.8, 1); put(tip, std(0xb9b4ab), 0, .021, 0, swab); swab.rotation.set(-.35, 0, -.5); body.add(swab);
  body.rotation.x = .84; body.position.set(0, -.1, .1); body.scale.setScalar(.78); root.add(body);
  const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const ant = []; for (let i = 0; i < N; i++) { const h = (i * .6180339887) % 1; ant.push({ s: h, v: 1.7 + .6 * ((i * .7548776662) % 1), back: i % 2 === 1, side: .1 + .35 * ((i * .5698402909) % 1), way: 1 }); }
  const TC = 30; let clock = 0;
  function show(dt) {
    const t = clock % TC, a = ease((t - 9.5) / 1.5), b = ease((t - 11.5) / 1.5), away = 1 - ease((t - 14) / 1.2), back = ease((t - 26) / 3);   // two dabs, then the long trail fades out and later returns
    const moved = Math.max(ease((t - 11) / 6) - back, 0); tFar.opacity = 1 - .82 * moved; tNear.opacity = .06 + .94 * moved; tFar.emissiveIntensity = .55 * (1 - .8 * moved);
    const on = ease((t - 8.5) / 1) * away; swab.visible = on > .01; const x = (-F + 2 * F * b) * U, up = Math.sin(Math.PI * b) * .09 + (1 - on) * .3; swab.position.set(x + .01 * Math.sin(clock * 16) * (up < .02 ? 1 : 0), D + up, (Z - 2) * U); swab.position.y += (1 - a) * .05;
    ant.forEach((q, i) => {
      const L = q.way ? 60 : 30, whole = 12 + L; q.s += q.v * dt / whole * 3.4; if (q.s >= 1) { q.s -= 1; q.back = !q.back; }
      const at = q.s * whole; if (at < 6) q.way = ((i * .7320508) % 1) >= moved ? 1 : 0;
      const d = q.back ? 12 + (q.way ? 60 : 30) - at : at; let p, k; if (d < 6) { p = left; k = d; } else if (d < 6 + (q.way ? 60 : 30)) { p = q.way ? far : near; k = d - 6; } else { p = right; k = Math.min(5.999, d - 6 - (q.way ? 60 : 30)); }
      const j = Math.min(p.length - 2, Math.floor(k)), f = k - j, u = p[j], w = p[j + 1], m = Math.hypot(w[0] - u[0], w[1] - u[1]), g = q.back ? -1 : 1, hx = (w[0] - u[0]) / m * g, hz = (w[1] - u[1]) / m * g, e = q.side * U;
      O.position.set(u[0] + (w[0] - u[0]) * f - hz * e, D + .001, u[1] + (w[1] - u[1]) * f + hx * e); O.rotation.y = -Math.atan2(hz, hx) + .12 * Math.sin(clock * 9 + i); O.updateMatrix(); ants.setMatrixAt(i, O.matrix);
    });
    ants.instanceMatrix.needsUpdate = true;
  }
  show(0);
  return { obj: root, mats, tick(t, dt) { dt = Math.min(.05, Math.max(0, dt || 0)); clock += dt; show(dt); } };
}

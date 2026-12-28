// Curio mini exhibit for the hall: default export (THREE, colour) -> {obj, mats, tick}.
// Islands Adrift: a toy theatre of cut paper. Nine small islands of 20 birds stand in three rows of waves, one big island of
// 1,000 behind them. Each stands at its share of pink genes, and every generation is a real draw: 40 genes, or 2,000, from the last lot.
export default function islandsAdrift(T, col) {
  const root = new T.Group(), body = new T.Group(), mats = [], TAU = Math.PI * 2; let s0 = 91;
  const u = () => { s0 = (s0 + 0x6D2B79F5) >>> 0; let t = Math.imul(s0 ^ (s0 >>> 15), 1 | s0); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const std = (c, o = {}) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .42, roughness: .92, metalness: 0, side: T.DoubleSide, ...o }), dim = (c, k) => new T.Color(c).multiplyScalar(k);
  const YEL = new T.Color('#f7b512'), PNK = new T.Color('#f0447f'), SEA = ['#7fcabd', '#4aaea7', '#2b9290', '#16727a'], LEAF = ['#1f6b4a', '#2c7a4c', '#185c4a'];
  const slab = (pts, d, m) => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.Mesh(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), m); g.castShadow = g.receiveShadow = true; return g; };
  const hump = (w, h) => { const P = [[-w / 2, -.05]]; for (let i = 0; i <= 28; i++) { const t = i / 14 - 1; P.push([t * w / 2, h * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.5)), .62)]); } P.push([w / 2, -.05]); return P; };
  const W = .82, X = .27, ROW = [[-.075, .015], [.035, -.045], [.145, -.105]], rows = [];
  const waves = (y, z, i) => { const P = [[-W / 2, -.2], [-W / 2, y]], n = 13, r = W / n; for (let k = 0; k < n; k++) for (let j = 1; j <= 6; j++) P.push([-W / 2 + (k + j / 6) * r, y + Math.sin(j / 6 * Math.PI) * .012]); P.push([W / 2, -.2]); const m = slab(P, .008, std(dim(SEA[i], .74))); m.position.z = z; body.add(m); return m; };
  const cape = (y, z, h, side) => { const P = [[0, -.06], [0, h]]; for (let i = 1; i <= 14; i++) { const t = i / 14; P.push([t * .12, h * Math.pow(1 - Math.pow(t, 2.1), .72)]); } P.push([.12, -.06]); const m = slab(P.map(p => [side * (W / 2 - p[0]), p[1]]), .006, std(dim(side > 0 ? PNK : YEL, .82))); m.position.set(0, y, z); body.add(m); };
  const wing = new T.Shape(); wing.moveTo(-1, .15); wing.quadraticCurveTo(-.4, .62, .2, .5); wing.quadraticCurveTo(.5, .72, .72, .35); wing.lineTo(1, .22); wing.lineTo(.7, .1); wing.quadraticCurveTo(.4, -.55, -.2, -.45); wing.quadraticCurveTo(-.6, -.35, -1, .15); const flat = new T.ShapeGeometry(wing, 5);
  const paint = new T.MeshBasicMaterial({ color: 0xb8b8b8, side: T.DoubleSide });
  function island(w, h, n, tone, N) {                       // n birds shown for N in the flock
    const g = new T.Group(); g.add(slab(hump(w, h), .008, std(dim(LEAF[tone], .9)))); const I = new T.InstancedMesh(flat, paint, n), M = new T.Matrix4(), seats = []; let s = Math.sqrt(w * h / n);
    for (; ;) { seats.length = 0; for (let y = s * .55, j = 0; y < h; y += s * .84, j++) for (let x = -w / 2 + (j % 2) * s / 2; x < w / 2; x += s) if (h * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / (w / 2), 2.5)), .62) - y > s * .4) seats.push([x, y]); if (seats.length >= n) break; s *= .97; }
    for (let k = 0; k < n; k++) { const p = seats[Math.floor(k * seats.length / n)], f = u() < .5 ? -1 : 1; M.makeScale(f * s * .5, s * .5, 1); M.setPosition(p[0], p[1], .0095); I.setMatrixAt(k, M); I.setColorAt(k, YEL); } I.frustumCulled = false; g.add(I);
    const o = { g, I, n, G: 2 * N, k: N, order: Array.from({ length: n }, (_, i) => i).sort(() => u() - .5), w, x: 0, ph: u() * TAU }; o.show = () => { const p = o.k / o.G, c = p === 0 ? 0 : p === 1 ? n : Math.min(n - 1, Math.max(1, Math.round(p * n))); o.order.forEach((b, i) => I.setColorAt(b, i < c ? PNK : YEL)); I.instanceColor.needsUpdate = true; o.tx = (p - .5) * 2 * X * (n > 50 ? .55 : 1); }; o.show(); return o;
  }
  const big = island(.42, .235, 150, 0, 1000); big.g.position.set(0, .02, -.17); body.add(big.g);
  cape(.02, -.18, .17, -1); cape(.02, -.18, .17, 1); waves(.03, -.13, 0);
  ROW.forEach(([y, z], r) => { const zz = -.075 + r * .1; cape(.0 - r * .055 - .03, zz - .02, .062, -1); cape(.0 - r * .055 - .03, zz - .02, .062, 1); for (let i = 0; i < 3; i++) { const o = island(.125, .07, 12, (r + i) % 3, 20); o.g.position.set(0, -.03 - r * .055, zz + i * .011); o.row = r; body.add(o.g); rows.push(o); } waves(-.022 - r * .055, zz + .045, r + 1); });
  const pole = new T.Mesh(new T.CylinderGeometry(.002, .002, .06, 6), std('#143c46')); pole.position.set(0, .26, .004); big.g.add(pole); const cloth = std('#d9cfb8', { emissiveIntensity: .25 }); mats.push(cloth); const pen = slab([[0, 0], [.085, .002], [.076, -.012], [.085, -.026], [0, -.026]], .002, cloth); pen.position.set(.002, .288, .004); big.g.add(pen);
  const foot = new T.Mesh(new T.BoxGeometry(W + .03, .025, .46), std(dim('#0f5a65', .7))); foot.position.set(0, -.205, .02); body.add(foot); body.scale.setScalar(.9); body.position.set(0, -.03, -.02); root.add(body);
  const all = [big, ...rows], breed = o => { const p = o.k / o.G; if (p === 0 || p === 1) return; let k = 0; for (let i = 0; i < o.G; i++) if (u() < p) k++; o.k = k; o.show(); };
  for (let g = 0; g < 22; g++) all.forEach(breed); all.forEach(o => o.x = o.tx); let acc = 0, rest = 0, clock = 0;
  const pose = () => { for (const o of all) { o.g.position.x = o.x; o.g.rotation.z = o === big ? 0 : Math.sin(clock * 1.1 + o.ph) * .035; } }; pose();
  return { obj: root, mats, tick(t, dt) {
    dt = Math.min(.05, Math.max(0, dt || 0)); clock += dt; acc += dt; if (acc > .24) { acc = 0; const done = rows.filter(o => o.k === 0 || o.k === o.G).length >= 8; if (done && (rest += .24) > 3) { rest = 0; all.forEach(o => { o.k = o.G / 2; o.show(); }); } else if (!done || rest === 0) all.forEach(breed); }
    const e = 1 - Math.exp(-dt * 5); for (const o of all) o.x += (o.tx - o.x) * e; pose(); } };
}

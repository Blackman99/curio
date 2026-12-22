// Curio mini exhibit for the hall: default export (THREE, colour) -> {obj, mats, tick}.
// Kelly Coin: a green board leaning back. Every bead is a player on a 60% coin: left to right is the share
// of their money they bet, up is what they have left. Toss by toss a straight row of beads opens into an arch,
// and the big bettors drop into the black heap. A casino chip rides the middle player along the arch.
export default function kellyCoin(T, col) {
  const root = new T.Group(), body = new T.Group(), mats = [];
  const GREEN = new T.Color(col || '#00ab45'), W = 0.86, H = 0.56, P = 0.6, N = 300, M = 1500;
  const mix = h => { h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; };
  // ---- board, ground strip, frame
  const board = new T.MeshStandardMaterial({ color: GREEN.clone().multiplyScalar(.34), roughness: .95, metalness: 0, emissive: GREEN, emissiveIntensity: .07 });
  const black = new T.MeshStandardMaterial({ color: 0x020403, roughness: .9 }), white = new T.MeshStandardMaterial({ color: 0xb9b6ac, roughness: .8, emissive: 0xffffff, emissiveIntensity: .1 }); mats.push(white);
  const slab = new T.Mesh(new T.BoxGeometry(W + .04, H + .04, .03), black); slab.position.z = -.018; body.add(slab);
  const face = new T.Mesh(new T.BoxGeometry(W, H, .012), board); body.add(face);
  const soil = new T.Mesh(new T.BoxGeometry(W, .055, .02), black); soil.position.set(0, -H / 2 + .0275, .003); body.add(soil);
  const X0 = -W / 2 + .035, X1 = W / 2 - .03, YG = -H / 2 + .055, HD = .085, YF = YG + HD + .006, FLOOR = Math.log(.01 / 25), PX = .031 / Math.LN10, YS = YF - FLOOR * PX;
  const start = new T.Mesh(new T.BoxGeometry(W, .0022, .004), black); start.position.set(0, YS, .006); body.add(start);
  // ---- the players: where each one stands at 13 moments, simulated here
  const MARK = [0, 2, 5, 9, 15, 24, 38, 60, 90, 130, 180, 240, 300], pos = MARK.map(() => new Float32Array(M)), dead = new Uint16Array(M), f = new Float32Array(M), BINS = 60, fill = new Int32Array(BINS), cap = M / BINS;
  const a = new Float64Array(M), b = new Float64Array(M), k = new Uint16Array(M), st = new Uint32Array(M);
  for (let i = 0; i < M; i++) { f[i] = ((i + .5) * .6180339887498949) % 1; a[i] = Math.log(1 + f[i]); b[i] = Math.log(1 - f[i]); st[i] = mix(Math.imul(i + 1, 0x9e3779b1) ^ 0x51ab); pos[0][i] = YS; }
  for (let n = 1, m = 1; n <= N; n++) {
    for (let i = 0; i < M; i++) { if (dead[i]) continue; if (mix((st[i] + Math.imul(n, 0x6d2b79f5)) >>> 0) < P * 4294967296) k[i]++; if (k[i] * a[i] + (n - k[i]) * b[i] < FLOOR) { dead[i] = n; pos[0][i] = YS; k[i] = fill[Math.min(BINS - 1, f[i] * BINS | 0)]++; } }
    if (n === MARK[m]) { const q = pos[m++]; for (let i = 0; i < M; i++) q[i] = dead[i] ? YG + HD * Math.min(1.05, (k[i] + .5) / cap) : Math.min(H / 2 - .014, YS + (k[i] * a[i] + (n - k[i]) * b[i]) * PX); }
  }
  const mk = (mat, n) => { const g = new T.InstancedMesh(new T.OctahedronGeometry(.0044, 1), mat, n); g.instanceMatrix.setUsage(T.DynamicDrawUsage); g.frustumCulled = false; body.add(g); return g; };
  const rich = mk(white, M), poor = mk(black, M), m4 = new T.Matrix4();
  // ---- the middle player, moment by moment
  const g0 = x => P * Math.log(1 + x) + (1 - P) * Math.log(1 - x);
  // ---- the chip
  const pink = new T.MeshStandardMaterial({ color: 0xb81846, roughness: .5, emissive: 0xff2f6e, emissiveIntensity: .2 }); mats.push(pink);
  const chip = new T.Group(), R = .046, disc = new T.Mesh(new T.CylinderGeometry(R, R, .016, 40), pink); chip.add(disc);
  for (let i = 0; i < 8; i++) { const e = new T.Mesh(new T.BoxGeometry(.0135, .0172, .0125), white), t = i * Math.PI / 4; e.position.set(Math.cos(t) * (R - .0056), 0, Math.sin(t) * (R - .0056)); e.rotation.y = -t; chip.add(e); }
  const ring = new T.Mesh(new T.TorusGeometry(R * .62, .0016, 6, 40), white); ring.rotation.x = Math.PI / 2; ring.position.y = .0085; chip.add(ring);
  const holder = new T.Group(); holder.add(chip); body.add(holder);
  body.rotation.x = -.62; body.position.set(0, -.1, .11); body.scale.setScalar(.76); root.add(body);
  const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const TC = 18; let clock = 11, shown = -1;
  function crowd(u) {                                   // u = 0..12 along MARK
    if (Math.abs(u - shown) < 1e-4) return; shown = u;
    const j = Math.min(MARK.length - 2, Math.floor(u)), t = ease(u - j), A = pos[j], B = pos[j + 1]; let r = 0, p = 0;
    for (let i = 0; i < M; i++) { const y = A[i] + (B[i] - A[i]) * t; m4.makeTranslation(X0 + f[i] * (X1 - X0), y, .0085); if (y >= YS) rich.setMatrixAt(r++, m4); else poor.setMatrixAt(p++, m4); }
    rich.count = r; poor.count = p; rich.instanceMatrix.needsUpdate = poor.instanceMatrix.needsUpdate = true;
  }
  function show() {
    const t = clock % TC, u = t < 9 ? 12 * Math.max(0, t - .8) / 8.2 : t < 16.6 ? 12 : 12 * (1 - ease((t - 16.6) / 1.4));
    crowd(Math.min(11.9999, u));
    // the chip slides along the arch: 20%, out to 44% and back
    const x = .2 + .235 * Math.pow(Math.sin(Math.max(0, Math.min(1, (t - 10) / 6)) * Math.PI), 2), j = Math.min(11, Math.floor(u)), n = MARK[j] + (MARK[j + 1] - MARK[j]) * ease(u - j);
    holder.position.set(X0 + x * (X1 - X0), YS + n * g0(x) * PX, .026); holder.rotation.x = Math.PI / 2; chip.rotation.y = clock * .5;
    // and flips now and then
    const h = clock % 6, up = h < 1.1 ? Math.sin(h / 1.1 * Math.PI) : 0; holder.position.z += up * .13; chip.rotation.x = h < 1.1 ? ease(h / 1.1) * Math.PI * 4 : 0;
  }
  show();
  return { obj: root, mats, tick(t, dt) { clock += Math.min(.05, Math.max(0, dt || 0)); show(); } };
}

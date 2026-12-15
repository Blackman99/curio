// Curio mini exhibit for the hall: default export (THREE, colour) -> {obj, mats, tick}.
// Calendar Wheel: a paper volvelle. The yellow outer ring is the Sun's year; inside it five calendar
// rings turn at their own pace against it: Gregorian holds, Julian creeps, Chinese rocks back and forth
// with its leap months, the Islamic year (354 days) slides 11 days a year, the Maya Haab a quarter-day.
export default function calendarWheel(T, col) {
  const root = new T.Group(), disc = new T.Group();
  const dim = (hex, k) => { const c = new T.Color(hex); c.multiplyScalar(k); return c; };
  const flat = (hex, k = 0.62) => new T.MeshStandardMaterial({ color: dim(hex, k), roughness: 0.92, metalness: 0, side: T.DoubleSide });
  const ink = flat(0x191512, 1), paper = flat(0xf6efdf, 0.56), sunRing = flat(0xffd12e, 0.6);
  // base: a thin black disc with an edge
  const base = new T.Mesh(new T.CylinderGeometry(0.455, 0.455, 0.022, 96), ink);
  base.position.y = -0.012; disc.add(base);
  const lay = (geo, mat, y) => { const m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; };
  // the sky: yellow ring with 24 term ticks and a raised Sun
  disc.add(lay(new T.RingGeometry(0.392, 0.448, 96), sunRing, 0.001));
  for (let k = 0; k < 24; k++) {
    const w = k % 6 === 0 ? 0.008 : 0.004, len = k % 6 === 0 ? 0.03 : 0.014;
    const tk = new T.Mesh(new T.PlaneGeometry(w, len), ink);
    const a = k / 24 * Math.PI * 2, r = 0.392 + len / 2;
    tk.rotation.x = -Math.PI / 2; tk.rotation.z = -a; tk.position.set(r * Math.sin(a), 0.002, -r * Math.cos(a)); disc.add(tk);
  }
  // five calendar rings, each a set of month sectors
  const RINGS = [
    { r0: 0.342, r1: 0.386, a: 0x191512, b: 0xdcd0b8, n: 12, y: 0.004 },   // Gregorian
    { r0: 0.294, r1: 0.338, a: 0x6a3df0, b: 0xcfc2f7, n: 12, y: 0.007 },   // Julian
    { r0: 0.246, r1: 0.290, a: 0xff3f97, b: 0xffc6de, n: 12, y: 0.010 },   // Chinese
    { r0: 0.198, r1: 0.242, a: 0x00a36b, b: 0xa9e2c9, n: 12, y: 0.013 },   // Islamic
    { r0: 0.150, r1: 0.194, a: 0xff7a1a, b: 0xffd0a8, n: 19, y: 0.016 },   // Maya Haab: 18 x 20 days + 5
  ];
  const rings = [];
  for (const R of RINGS) {
    const g = new T.Group(), ma = flat(R.a), mb = flat(R.b, 0.6);
    const lens = R.n === 19 ? [...Array(18).fill(20), 5] : Array(12).fill(1);
    const tot = lens.reduce((s, v) => s + v, 0); let acc = 0;
    lens.forEach((L, i) => {
      const t0 = acc / tot * Math.PI * 2, tl = L / tot * Math.PI * 2 - 0.012; acc += L;
      const m = new T.Mesh(new T.RingGeometry(R.r0, R.r1, Math.max(3, Math.ceil(tl * 24)), 1, Math.PI / 2 - t0 - tl, tl), i === 18 ? ink : i % 2 ? mb : ma);
      m.rotation.x = -Math.PI / 2; g.add(m);
    });
    const ny = new T.Mesh(new T.PlaneGeometry(0.009, R.r1 - R.r0 + 0.01), ink);
    ny.rotation.x = -Math.PI / 2; ny.position.set(0, 0.0015, -(R.r0 + R.r1) / 2); g.add(ny);
    g.position.y = R.y; disc.add(g); rings.push(g);
  }
  // hub
  disc.add(lay(new T.CircleGeometry(0.144, 64), paper, 0.019));
  disc.add(lay(new T.RingGeometry(0.136, 0.146, 64), ink, 0.0195));
  // the March equinox meridian and the Sun on the sky ring
  const mer = new T.Mesh(new T.PlaneGeometry(0.006, 0.25), ink);
  mer.rotation.x = -Math.PI / 2; mer.position.set(0, 0.021, -0.27); disc.add(mer);
  const sunMat = new T.MeshStandardMaterial({ color: dim(0xffc21a, 0.75), emissive: new T.Color(0xff9d00).multiplyScalar(0.32), roughness: 0.55 });
  const sun = new T.Mesh(new T.SphereGeometry(0.036, 32, 16), sunMat);
  const sa = 0.62 * Math.PI * 2; sun.position.set(0.42 * Math.sin(sa), 0.03, -0.42 * Math.cos(sa)); disc.add(sun);
  const hand = new T.Mesh(new T.PlaneGeometry(0.008, 0.28), ink);
  hand.rotation.x = -Math.PI / 2; hand.rotation.z = -sa; hand.position.set(0.28 * Math.sin(sa), 0.022, -0.28 * Math.cos(sa)); disc.add(hand);
  disc.rotation.x = 0.62;                                // lean toward the visitor
  root.add(disc); root.scale.setScalar(0.88); root.position.set(0, -0.08, 0.06);
  const DEG = Math.PI / 180;
  function pose(t) {                                     // one hall second = one year
    rings[0].rotation.y = 0;
    rings[1].rotation.y = -(t * 0.0078 * DEG * 0.9856 * 10) % (Math.PI * 2);
    rings[2].rotation.y = -18 * DEG * Math.sin(t * 2 * Math.PI / 19 * 7);
    rings[3].rotation.y = -(t * 10.88 * 0.9856 * DEG) % (Math.PI * 2);
    rings[4].rotation.y = -(t * 0.2422 * 0.9856 * DEG * 4) % (Math.PI * 2);
  }
  pose(0);
  let clock = 0;
  function tick(t, dt) { clock = t !== undefined ? t : clock + (dt || 0); pose(clock * 0.6); }
  return { obj: root, mats: [sunMat], tick };
}

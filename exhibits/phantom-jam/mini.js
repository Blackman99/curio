// Curio mini exhibit for the hall: default export (THREE, colour) -> {obj, mats, tick}.
// Phantom Jam: 22 cars on a 230 m ring follow the Intelligent Driver Model and form a jam
// out of nothing. Below the road, a funnel holds the jam's last 90 seconds as a red helix.
export default function phantomJam(T, col) {
  const L = 230, N = 22, V0 = 13.9, TG = 0.6, A = 1.8, B = 3.5, S0 = 1.5, LEN = 4, H = 1 / 60;
  const R = 0.35, K = R / (L / (2 * Math.PI)), TAU = Math.PI * 2;
  const x = new Float64Array(N), v = new Float64Array(N);
  const veq = (() => { let lo = 0, hi = V0; const g = L / N - LEN; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, ss = S0 + m * TG; (1 - (m / V0) ** 4 - (ss / g) ** 2 > 0 ? lo = m : hi = m); } return lo; })();
  for (let i = 0; i < N; i++) { x[i] = i * L / N + (i === 0 ? 1.2 : 0); v[i] = veq; }
  const acc = new Float64Array(N);
  function step() {
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N, gap = (x[j] - x[i] + L) % L - LEN, dv = v[i] - v[j];
      const ss = S0 + Math.max(0, v[i] * TG + v[i] * dv / (2 * Math.sqrt(A * B)));
      acc[i] = A * (1 - (v[i] / V0) ** 4 - (ss / Math.max(gap, 0.1)) ** 2);
    }
    for (let i = 0; i < N; i++) {
      const a = acc[i];
      if (v[i] + a * H < 0) { x[i] += -v[i] * v[i] / (2 * a); v[i] = 0; } else { x[i] += v[i] * H + a * H * H / 2; v[i] += a * H; }
      x[i] = (x[i] % L + L) % L;
    }
  }
  for (let k = 0; k < 600 * 60; k++) step();

  const root = new T.Group(), body = new T.Group(), mats = [];
  // the hall draws an additive halo sprite ~0.15 behind the centre; keep the dark funnel in front of it
  root.add(body); root.position.set(0, -0.1, 0.17); body.rotation.x = 0.6;
  const red = new T.Color(col || '#ff4234');
  const glow = (c, k) => new T.MeshStandardMaterial({ color: 0x140806, emissive: c, emissiveIntensity: k, roughness: 0.5, metalness: 0 });

  // road and curbs
  const asphalt = new T.MeshStandardMaterial({ color: 0x1c1d21, roughness: 0.95, metalness: 0, side: T.DoubleSide });
  const road = new T.Mesh(new T.RingGeometry(R - 0.045, R + 0.045, 96, 1), asphalt);
  road.rotation.x = -Math.PI / 2; body.add(road);
  const curbMat = new T.MeshStandardMaterial({ color: 0x8a8478, roughness: 0.6 });
  for (const rr of [R - 0.047, R + 0.047]) { const c = new T.Mesh(new T.TorusGeometry(rr, 0.004, 6, 120), curbMat); c.rotation.x = Math.PI / 2; body.add(c); }
  // the well: a funnel under the infield with depth rings
  const wellMat = new T.MeshBasicMaterial({ color: 0x10131b, side: T.DoubleSide });
  const well = new T.Mesh(new T.CylinderGeometry(R - 0.05, 0.07, 0.2, 72, 1, true), wellMat);
  well.position.y = -0.1; body.add(well);
  const lid = new T.Mesh(new T.CircleGeometry(0.07, 40), new T.MeshBasicMaterial({ color: 0x020305 }));
  lid.rotation.x = -Math.PI / 2; lid.position.y = -0.199; body.add(lid);
  const tickMat = new T.MeshStandardMaterial({ color: 0x5c6270, roughness: 0.7 });
  const coneR = y => (R - 0.05) + (R - 0.05 - 0.07) * y / 0.2, yAt = u => -0.19 * Math.pow(u, 0.9), rAt = u => coneR(yAt(u)) - 0.004;
  for (const u of [1 / 3, 2 / 3]) { const t = new T.Mesh(new T.TorusGeometry(rAt(u), 0.0018, 4, 96), tickMat); t.rotation.x = Math.PI / 2; t.position.y = yAt(u); body.add(t); }

  // the jam's last 90 s: a helix of red dashes, newest at the top
  const helix = new T.Group(); body.add(helix);
  const W = 5.4 / L * TAU;        // the jam drifts backwards ~5.4 m/s (19 km/h)
  const bands = [1.1, 0.75, 0.5, 0.32].map(k => { const m = glow(red, k); mats.push(m); return m; });
  const dashG = new T.BoxGeometry(0.012, 0.007, 0.034);
  const pt = (u, a) => { const r = rAt(u); return new T.Vector3(r * Math.cos(a), yAt(u), -r * Math.sin(a)); };
  for (let k = 0; k < 64; k++) {
    // a stopped car keeps its angle while its age grows, so each stop is a streak straight down the wall
    const u = (k + 0.5) / 64, a = W * u * 90, p = pt(u, a), q = pt(Math.min(1, u + 0.02), a);
    const d = new T.Mesh(dashG, bands[Math.min(3, (u * 4) | 0)]);
    d.position.copy(p); d.lookAt(q); d.scale.setScalar(1 - 0.45 * u); helix.add(d);
  }

  // cars
  const bodyMat = new T.MeshStandardMaterial({ color: 0x4a4f5a, roughness: 0.5, metalness: 0.2 });
  const headMat = glow(new T.Color(0xfff6e8), 0.6), tailMat = glow(red, 0.35), brakeMat = glow(red, 1.2), stuckMat = glow(red, 0.55);
  mats.push(headMat, tailMat, brakeMat, stuckMat);
  const boxB = new T.BoxGeometry(LEN * K, 0.014, 0.019), boxL = new T.BoxGeometry(0.004, 0.006, 0.016);
  const cars = [];
  for (let i = 0; i < N; i++) {
    const g = new T.Group(), b = new T.Mesh(boxB, bodyMat), hd = new T.Mesh(boxL, headMat), tl = new T.Mesh(boxL, tailMat);
    b.position.y = 0.009; hd.position.set(LEN * K / 2, 0.009, 0); tl.position.set(-LEN * K / 2, 0.009, 0);
    g.add(b, hd, tl); body.add(g); cars.push({ g, b, tl });
  }
  let jam = 0;
  function place() {
    let cx = 0, cz = 0;
    for (let i = 0; i < N; i++) {
      const th = (x[i] + LEN / 2) / L * TAU, c = cars[i];
      c.g.position.set(R * Math.cos(th), 0, -R * Math.sin(th)); c.g.rotation.y = th + Math.PI / 2;
      c.tl.material = v[i] < 3 || acc[i] < -1 ? brakeMat : tailMat;
      c.b.material = v[i] < 1 ? stuckMat : bodyMat;
      const w = Math.max(0, 1 - v[i] / 4) ** 2; cx += w * Math.cos(th); cz += w * Math.sin(th);
    }
    if (cx * cx + cz * cz > 1e-6) jam = Math.atan2(cz, cx);
    helix.rotation.y = jam;
  }
  place();
  let last = null;
  function tick(t, dt) {
    const d = dt !== undefined ? dt : last === null ? 0 : t - last; last = t;
    const n = Math.min(12, Math.max(0, Math.round(d / H)));
    for (let k = 0; k < n; k++) step();
    if (n) place();
  }
  root.scale.setScalar(0.9);
  return { obj: root, mats, tick };
}

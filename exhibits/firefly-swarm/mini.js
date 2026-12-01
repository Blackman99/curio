// Curio mini exhibit for the 3D hall: default export (THREE, colour) -> {obj, mats, tick(T,dt,h)}.
// obj fits a ~0.9-unit cube centred at the origin; mats are the parts that glow when the case is hovered;
// tick is skipped under prefers-reduced-motion, so the first pose must read well on its own.
// Firefly Swarm: a round patch of night meadow tilted towards the visitor, its little flowers and scent rings, and a swarm of fireflies spiralling in on the one magenta flower
export default function fireflySwarm(T, col) {
  const obj = new T.Group(), mats = [];
  const root = new T.Group(); obj.add(root);
  root.rotation.x = 0.62; root.position.y = -0.04;
  const R = 0.37;
  // the patch: dark turf on top, a thin earth rim
  const turf = new T.Mesh(new T.CircleGeometry(R, 64), new T.MeshStandardMaterial({ color: 0x1a2a30, roughness: .95, emissive: new T.Color(0x040c12) }));
  turf.rotation.x = -Math.PI / 2; root.add(turf);
  const rim = new T.Mesh(new T.CylinderGeometry(R, R * 0.97, 0.05, 64, 1, true), new T.MeshStandardMaterial({ color: 0x2b2420, roughness: .9, side: T.DoubleSide }));
  rim.position.y = -0.025; root.add(rim);
  const under = new T.Mesh(new T.CircleGeometry(R * 0.97, 48), new T.MeshStandardMaterial({ color: 0x1d1815, roughness: 1 }));
  under.rotation.x = Math.PI / 2; under.position.y = -0.05; root.add(under);
  // scent rings around the sweetest flower (contour lines of the meadow)
  const ringM = new T.MeshBasicMaterial({ color: 0x9be82a, transparent: true, opacity: .32, depthWrite: false });
  for (let k = 1; k <= 5; k++) {
    const r = 0.05 * k + 0.004 * k * k;
    const ring = new T.Mesh(new T.RingGeometry(r - 0.0035, r + 0.0035, 72), ringM);
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.002; root.add(ring);
  }
  // flowers: little periwinkle stars on a loose grid, one big magenta one in the middle
  const petalG = new T.SphereGeometry(1, 10, 6);
  function flower(x, z, s, c, glow) {
    const g = new T.Group(); g.position.set(x, 0.006, z);
    const pm = new T.MeshStandardMaterial({ color: c, roughness: .6, emissive: new T.Color(c).multiplyScalar(glow) });
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * Math.PI * 2, p = new T.Mesh(petalG, pm);
      p.scale.set(s * .55, s * .16, s * .32); p.position.set(Math.cos(a) * s * .5, 0, Math.sin(a) * s * .5); p.rotation.y = -a;
      g.add(p);
    }
    const ctr = new T.Mesh(petalG, new T.MeshStandardMaterial({ color: 0xfff2b0, emissive: new T.Color(0x6a5a20), roughness: .5 }));
    ctr.scale.set(s * .26, s * .2, s * .26); ctr.position.y = s * .05; g.add(ctr);
    root.add(g); return pm;
  }
  const sweet = flower(0, 0, 0.07, 0xff2bd6, 0.55); mats.push(sweet);
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
    if (!i && !j) continue;
    const x = i * 0.13 + 0.012 * Math.sin(i * 7 + j * 3), z = j * 0.13 + 0.012 * Math.cos(i * 5 - j * 2);
    if (x * x + z * z > (R - 0.04) ** 2) continue;
    flower(x, z, 0.021 + 0.011 * Math.max(0, 1 - Math.hypot(i, j) / 3), 0x8e7bff, 0.25);
  }
  // fireflies: a bright core, an additive halo sprite and a fading trail each
  const S = 64, data = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const r2 = ((x + .5) / S * 2 - 1) ** 2 + ((y + .5) / S * 2 - 1) ** 2, a = Math.max(0, Math.exp(-r2 * 4.2) - 0.015);
    const k = 4 * (y * S + x); data[k] = 210; data[k + 1] = 255; data[k + 2] = 90; data[k + 3] = Math.round(255 * a);
  }
  const haloTex = new T.DataTexture(data, S, S); haloTex.needsUpdate = true;
  const haloM = new T.SpriteMaterial({ map: haloTex, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: .55 });
  const coreM = new T.MeshStandardMaterial({ color: 0xe8ffb0, emissive: new T.Color(0xc6ff3a), emissiveIntensity: 1.2, roughness: .4 });
  mats.push(coreM);
  const coreG = new T.SphereGeometry(0.012, 10, 8);
  const NF = 13, TL = 18, flies = [];
  for (let j = 0; j < NF; j++) {
    const core = new T.Mesh(coreG, coreM), halo = new T.Sprite(haloM);
    halo.scale.set(.07, .07, 1);
    const pos = new Float32Array(TL * 3), cols = new Float32Array(TL * 3);
    for (let k = 0; k < TL; k++) { const f = (1 - k / TL) ** 1.6; cols[3 * k] = .78 * f; cols[3 * k + 1] = 1 * f; cols[3 * k + 2] = .23 * f; }
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(pos, 3)); lg.setAttribute('color', new T.BufferAttribute(cols, 3));
    const trail = new T.Line(lg, new T.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .85, blending: T.AdditiveBlending, depthWrite: false }));
    root.add(core); root.add(halo); root.add(trail);
    flies.push({ core, halo, trail, pos, w: 1.6 + (j % 5) * 0.23, ph: j * 2.39, off: (j * 0.618) % 1, tilt: (j % 3 - 1) * 0.35 });
  }
  // each firefly spirals in to the flower and is released again (a damped orbit, like a converging swarm)
  function at(f, t, out) {
    const u = ((t * 0.09 + f.off) % 1 + 1) % 1, r = 0.03 + 0.29 * Math.pow(1 - u, 1.05), a = f.ph + t * f.w * (1.2 - 0.6 * (1 - u));
    out[0] = r * Math.cos(a); out[2] = r * Math.sin(a) * (1 + f.tilt * 0.3);
    out[1] = 0.03 + 0.16 * (1 - u) + 0.015 * Math.sin(t * 3.1 + f.ph);
    return out;
  }
  const tmp = [0, 0, 0];
  function tick(t) {
    for (const f of flies) {
      at(f, t, tmp); f.core.position.set(tmp[0], tmp[1], tmp[2]); f.halo.position.copy(f.core.position);
      for (let k = 0; k < TL; k++) { at(f, t - k * 0.045, tmp); f.pos[3 * k] = tmp[0]; f.pos[3 * k + 1] = tmp[1]; f.pos[3 * k + 2] = tmp[2]; }
      // no trail across the jump back to the rim
      const u = ((t * 0.09 + f.off) % 1 + 1) % 1, keep = Math.min(TL, Math.floor(u / 0.09 / 0.045) + 1);
      f.trail.geometry.setDrawRange(0, Math.max(1, keep));
      f.trail.geometry.attributes.position.needsUpdate = true;
    }
  }
  tick(4.2);
  void col;
  return { obj, mats, tick(time) { tick(4.2 + time); } };
}

// Phyllotaxis — mini exhibit: a sunflower head whose 610 seeds sit at
// n x 137.508 deg, radius sqrt(n) (Vogel 1979). A glowing bead walks the
// seeds in birth order so the single repeated turn is visible.
export default function phyllotaxis(T, col) {
  const obj = new T.Group();
  const head = new T.Group();
  const spin = new T.Group();
  obj.add(head);
  head.add(spin);

  const N = 610;
  const R = 0.2;
  const GA = Math.PI * (3 - Math.sqrt(5));
  const s = R / Math.sqrt(N);
  const mats = [];

  const discMat = new T.MeshStandardMaterial({ color: 0x2c1a0e, roughness: 0.9, metalness: 0.0 });
  const seedMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62, metalness: 0.02 });
  const petalMat = new T.MeshStandardMaterial({ color: 0xc98a12, roughness: 0.72, metalness: 0.0, side: T.DoubleSide });
  const petalBackMat = new T.MeshStandardMaterial({ color: 0xa0650c, roughness: 0.78, metalness: 0.0, side: T.DoubleSide });
  const bractMat = new T.MeshStandardMaterial({ color: 0x3f6f2a, roughness: 0.8, metalness: 0.0, side: T.DoubleSide });
  const stemMat = new T.MeshStandardMaterial({ color: 0x4f8a35, roughness: 0.75, metalness: 0.0 });
  const beadMat = new T.MeshStandardMaterial({
    color: 0xffb25a,
    emissive: new T.Color(0xff7a1a),
    emissiveIntensity: 0.85,
    roughness: 0.35,
    metalness: 0.0,
  });
  mats.push(beadMat);

  // Receptacle: a shallow dome the seeds sit on (local XY plane, facing +Z).
  const disc = new T.Mesh(new T.CylinderGeometry(R * 1.06, R * 0.9, 0.03, 48), discMat);
  disc.rotation.x = Math.PI / 2;
  disc.position.z = -0.016;
  spin.add(disc);

  const seedZ = (r) => 0.012 * (1 - (r / R) * (r / R));
  const seedGeo = new T.SphereGeometry(1, 8, 6);
  const seeds = new T.InstancedMesh(seedGeo, seedMat, N);
  const m4 = new T.Matrix4();
  const q = new T.Quaternion();
  const v = new T.Vector3();
  const sc = new T.Vector3();
  const zAxis = new T.Vector3(0, 0, 1);
  const c = new T.Color();
  const inner = new T.Color(0xc2c04a);
  const mid = new T.Color(0x6a4a1c);
  const outer = new T.Color(0x3a2412);
  const pos = [];
  for (let n = 0; n < N; n++) {
    const r = s * Math.sqrt(n + 0.5);
    const th = n * GA;
    const x = r * Math.cos(th), y = r * Math.sin(th);
    pos.push([x, y, seedZ(r)]);
    q.setFromAxisAngle(zAxis, th);
    const k = 0.5 + 0.5 * Math.min(1, r / R);
    sc.set(s * 0.62 * k * 1.35, s * 0.62 * k, s * 0.5);
    v.set(x, y, seedZ(r));
    m4.compose(v, q, sc);
    seeds.setMatrixAt(n, m4);
    const f = r / R;
    if (f < 0.35) c.copy(inner).lerp(mid, f / 0.35);
    else c.copy(mid).lerp(outer, Math.min(1, (f - 0.35) / 0.65));
    const jitter = 0.92 + 0.16 * (((n * 2654435761) >>> 0) % 1000) / 1000;
    c.multiplyScalar(jitter);
    seeds.setColorAt(n, c);
  }
  seeds.instanceMatrix.needsUpdate = true;
  if (seeds.instanceColor) seeds.instanceColor.needsUpdate = true;
  spin.add(seeds);

  // Petals: two rings (21 back, 34 front), each a flat lens shape cupped slightly forward.
  function petalGeo(len, wid) {
    const sh = new T.Shape();
    sh.moveTo(0, -wid * 0.35);
    sh.quadraticCurveTo(len * 0.45, -wid, len, 0);
    sh.quadraticCurveTo(len * 0.45, wid, 0, wid * 0.35);
    sh.closePath();
    const g = new T.ShapeGeometry(sh, 8);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), py = p.getY(i);
      p.setZ(i, 0.18 * px * px / len - 0.4 * py * py / len);
    }
    g.computeVertexNormals();
    return g;
  }
  const backGeo = petalGeo(0.15, 0.04);
  const frontGeo = petalGeo(0.135, 0.036);
  const bractGeo = petalGeo(0.07, 0.03);
  const ring = (geo, mat, count, rad, phase, z) => {
    for (let i = 0; i < count; i++) {
      const a = phase + (i / count) * Math.PI * 2;
      const m = new T.Mesh(geo, mat);
      m.position.set(Math.cos(a) * rad, Math.sin(a) * rad, z);
      m.rotation.z = a;
      spin.add(m);
    }
  };
  ring(bractGeo, bractMat, 21, R * 0.98, 0.07, -0.03);
  ring(backGeo, petalBackMat, 21, R * 0.94, 0.0, -0.022);
  ring(frontGeo, petalMat, 34, R * 0.96, 0.09, -0.012);

  // The walking bead plus a short fading trail, all in the bead material.
  const TRAIL = 6;
  const beads = [];
  for (let i = 0; i < TRAIL; i++) {
    const b = new T.Mesh(new T.SphereGeometry(s * (i === 0 ? 1.05 : 0.8 - i * 0.08), 12, 8), beadMat);
    spin.add(b);
    beads.push(b);
  }

  // Stem and one leaf, kept short so the bell jar does not clip it.
  const stem = new T.Mesh(new T.CylinderGeometry(0.018, 0.024, 0.2, 12), stemMat);
  stem.position.set(0, -0.28, -0.05);
  stem.rotation.x = -0.2;
  obj.add(stem);
  const leafShape = new T.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.07, 0.06, 0.17, 0.0);
  leafShape.quadraticCurveTo(0.07, -0.035, 0, 0);
  const leaf = new T.Mesh(new T.ShapeGeometry(leafShape, 8), bractMat);
  leaf.position.set(0.012, -0.32, -0.04);
  leaf.rotation.set(-0.5, 0.3, 0.35);
  obj.add(leaf);

  // Head faces the visitor, tipped back ~35 deg, centred in the jar.
  head.rotation.x = -0.6;
  head.position.set(0, -0.06, 0);
  obj.position.set(0, -0.1, 0);

  const p = new T.Vector3();
  function tick(t) {
    spin.rotation.z = -t * 0.12;
    const hop = 0.11;
    const k = t / hop;
    for (let i = 0; i < TRAIL; i++) {
      const n = Math.max(0, Math.floor(k) - i * 2) % N;
      const sp = pos[n];
      p.set(sp[0], sp[1], sp[2] + s * 0.55);
      beads[i].position.copy(p);
      beads[i].visible = Math.floor(k) - i * 2 >= 0 || i === 0;
    }
  }
  tick(0);

  return { obj, mats, tick };
}

// Curio mini exhibit for the 3D hall: default export (THREE, colour) -> {obj, mats, tick(T,dt,h)}.
// obj fits a ~0.9-unit cube centred at the origin; mats are the parts that glow when the case is hovered;
// tick is skipped under prefers-reduced-motion, so the first pose must read well on its own.
// Hyperspace Orange: half an orange cut open on a little plate, its seeds all crowded out into a thick peel, with a leaf, slowly turning
export default function hyperspaceOrange(T, col) {
  const obj = new T.Group(), mats = [];
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .62, metalness: .02, ...o });
  const root = new T.Group();
  const R = 0.3, t = 0.24, ri = R * (1 - t);
  const peelM = M(0xe8780f, { roughness: .55, emissive: new T.Color(0x5a2600), emissiveIntensity: .35 });
  const pithM = M(0xbcae96, { roughness: .85 });
  const fleshM = M(0xc9772a, { roughness: .55, emissive: new T.Color(0xf08519).multiplyScalar(.5), emissiveIntensity: .08 });
  const segM = M(0xb59a74, { roughness: .8 });
  const seedM = M(0x2a3550, { roughness: .4, emissive: new T.Color(0x0c1220), emissiveIntensity: .2 });
  const leafM = M(0x3f9a4a, { roughness: .5, side: T.DoubleSide, emissive: new T.Color(0x0e3014), emissiveIntensity: .3 });
  const plateM = M(0x6f6b64, { roughness: .45, metalness: .05 });
  mats.push(fleshM);
  // the half orange: a peel shell below, the cut face on top
  const shell = new T.Mesh(new T.SphereGeometry(R, 40, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), peelM);
  shell.material.side = T.DoubleSide;
  root.add(shell);
  const ring = new T.Mesh(new T.RingGeometry(ri, R, 48, 1), peelM);
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.002; root.add(ring);
  const pith = new T.Mesh(new T.RingGeometry(ri - 0.012, ri, 48, 1), pithM);
  pith.rotation.x = -Math.PI / 2; pith.position.y = 0.003; root.add(pith);
  const flesh = new T.Mesh(new T.CircleGeometry(ri - 0.012, 48), fleshM);
  flesh.rotation.x = -Math.PI / 2; flesh.position.y = 0.0025; root.add(flesh);
  // segment membranes
  for (let k = 0; k < 10; k++) {
    const a = k / 10 * Math.PI * 2 + 0.2;
    const m = new T.Mesh(new T.BoxGeometry(ri - 0.05, 0.004, 0.008), segM);
    m.position.set(Math.cos(a) * (ri / 2 + 0.01), 0.005, Math.sin(a) * (ri / 2 + 0.01));
    m.rotation.y = -a; root.add(m);
  }
  // seeds: almost all of them out in the peel, as in a thousand dimensions
  const seeds = new T.InstancedMesh(new T.SphereGeometry(0.0105, 8, 6), seedM, 70);
  const q = new T.Matrix4();
  let s = 7;
  const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  for (let i = 0; i < 70; i++) {
    const a = rnd() * Math.PI * 2, rr = i < 64 ? ri + (R - ri) * (0.2 + 0.7 * rnd()) : ri * (0.3 + 0.5 * rnd());
    q.makeTranslation(Math.cos(a) * rr, 0.009, Math.sin(a) * rr);
    seeds.setMatrixAt(i, q);
  }
  seeds.frustumCulled = false;
  root.add(seeds);
  // stem and leaf on the rim
  const stem = new T.Mesh(new T.CylinderGeometry(0.008, 0.011, 0.05, 8), M(0x6b4a22));
  stem.position.set(0, 0.02, -R + 0.01); stem.rotation.x = -0.4; root.add(stem);
  const lshape = new T.Shape();
  lshape.moveTo(0, 0); lshape.bezierCurveTo(0.05, 0.05, 0.13, 0.05, 0.17, 0); lshape.bezierCurveTo(0.13, -0.035, 0.05, -0.035, 0, 0);
  const leaf = new T.Mesh(new T.ShapeGeometry(lshape, 12), leafM);
  leaf.position.set(0.01, 0.035, -R + 0.02); leaf.rotation.set(-1.0, 0.5, 0.25); root.add(leaf);
  // a little plate, kept small so the tilted group stays inside the case
  const plate = new T.Mesh(new T.CylinderGeometry(0.27, 0.23, 0.025, 40, 1, true), plateM);
  plate.position.y = -R - 0.005; root.add(plate);
  const plateTop = new T.Mesh(new T.CircleGeometry(0.27, 40), plateM);
  plateTop.rotation.x = -Math.PI / 2; plateTop.position.y = -R + 0.0075; root.add(plateTop);
  // tilt the cut face toward the visitor so the crowded peel reads from the front
  root.rotation.x = 0.62;
  root.position.y = -0.06;
  obj.add(root);
  return {
    obj, mats,
    tick(time) { root.rotation.y = 0.35 * Math.sin(time * 0.35); }
  };
}

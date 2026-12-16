// Curio mini exhibit for the hall: default export (THREE, colour) -> {obj, mats, tick}.
// Polyrhythm Scope: a round phosphor scope on a dark puck. A triangle, a square and a pentagon nest
// inside it (3 against 4 against 5); a bright runner walks each polygon and the corner it lands on
// flashes, all three together only on the top corner. One turn every two hall seconds.
export default function polyrhythmScope(T, col) {
  const root = new T.Group(), body = new T.Group(), mats = [];
  const TAU = Math.PI * 2, PH = new T.Color(col || '#90fcb4');
  const glow = k => { const m = new T.MeshStandardMaterial({ color: 0x06140b, emissive: PH.clone(), emissiveIntensity: k, roughness: 0.45, metalness: 0 }); mats.push(m); return m; };
  // housing: a dark puck, a satin bezel and black glass
  const puck = new T.Mesh(new T.CylinderGeometry(0.43, 0.44, 0.05, 96), new T.MeshStandardMaterial({ color: 0x141b17, roughness: 0.55, metalness: 0.35 }));
  puck.position.y = -0.025; body.add(puck);
  const bezel = new T.Mesh(new T.TorusGeometry(0.415, 0.016, 12, 120), new T.MeshStandardMaterial({ color: 0x2c3a32, roughness: 0.35, metalness: 0.7 }));
  bezel.rotation.x = Math.PI / 2; bezel.position.y = 0.004; body.add(bezel);
  const glass = new T.Mesh(new T.CircleGeometry(0.405, 96), new T.MeshStandardMaterial({ color: 0x030805, roughness: 0.2, metalness: 0.1 }));
  glass.rotation.x = -Math.PI / 2; glass.position.y = 0.002; body.add(glass);
  // the faint grid track and ring circles
  const faint = new T.MeshStandardMaterial({ color: 0x0b2014, emissive: PH.clone(), emissiveIntensity: 0.12, roughness: 0.6 });
  const RINGS = [{ k: 3, r: 0.13 }, { k: 4, r: 0.225 }, { k: 5, r: 0.32 }];
  for (const R of RINGS.concat([{ r: 0.385 }])) { const c = new T.Mesh(new T.TorusGeometry(R.r, 0.0022, 4, 120), faint); c.rotation.x = Math.PI / 2; c.position.y = 0.004; body.add(c); }
  const pos = (r, u) => new T.Vector3(r * Math.sin(u * TAU), 0.008, -r * Math.cos(u * TAU));
  const edgeMat = glow(0.55), beadG = new T.SphereGeometry(0.016, 16, 10), runG = new T.SphereGeometry(0.019, 16, 10);
  const rings = RINGS.map(R => {
    const g = new T.Group(); body.add(g);
    for (let i = 0; i < R.k; i++) {           // polygon edges as thin rods
      const a = pos(R.r, i / R.k), b = pos(R.r, (i + 1) / R.k), m = a.clone().add(b).multiplyScalar(0.5);
      const rod = new T.Mesh(new T.CylinderGeometry(0.0042, 0.0042, a.distanceTo(b), 6), edgeMat);
      rod.position.copy(m); rod.lookAt(b); rod.rotateX(Math.PI / 2); g.add(rod);
    }
    const beads = [];
    for (let i = 0; i < R.k; i++) { const mt = glow(0.4); const s = new T.Mesh(beadG, mt); s.position.copy(pos(R.r, i / R.k)); g.add(s); beads.push(s); }
    const run = new T.Mesh(runG, glow(1.2)); g.add(run);
    return { ...R, beads, run };
  });
  // the hand
  const handMat = glow(0.35);
  const hand = new T.Mesh(new T.BoxGeometry(0.006, 0.004, 0.37), handMat);
  const handG = new T.Group(); hand.position.set(0, 0.012, -0.2); handG.add(hand); body.add(handG);
  const hub = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.012, 24), new T.MeshStandardMaterial({ color: 0x2c3a32, roughness: 0.4, metalness: 0.7 }));
  hub.position.y = 0.008; body.add(hub);

  function pose(t) {
    const p = ((t * 0.5) % 1 + 1) % 1;
    handG.rotation.y = -p * TAU;
    for (const R of rings) {
      const x = p * R.k, j = Math.floor(x), u = x - j;
      R.run.position.copy(pos(R.r, j / R.k).lerp(pos(R.r, (j + 1) / R.k), u));
      R.beads.forEach((b, i) => {
        const age = ((p - i / R.k) % 1 + 1) % 1 / 0.5;            // seconds since this corner was struck
        const g = Math.exp(-age / 0.18);
        b.material.emissiveIntensity = 0.35 + 1.6 * g; b.scale.setScalar(1 + 0.9 * g);
      });
    }
  }
  // lean toward the visitor; keep the dark face in front of the hall's halo
  body.rotation.x = 0.6; root.add(body); root.position.set(0, -0.06, 0.12); root.scale.setScalar(0.95);
  pose(0.06);
  let clock = 0.06;
  function tick(t, dt) { clock = t !== undefined ? t : clock + (dt || 0); pose(clock); }
  return { obj: root, mats, tick };
}

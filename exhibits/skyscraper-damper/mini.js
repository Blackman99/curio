// Curio mini exhibit for the 3D hall: default export (THREE, colour) -> {obj, mats, tick(T,dt,h)}.
// obj fits a ~0.9-unit cube centred at the origin; mats are the parts that glow when the case is hovered;
// tick is skipped under prefers-reduced-motion, so the first pose must read well on its own.
// Skyscraper Damper: the cut-open crown of a tower on a plinth, a stacked-plate steel ball hanging on four cable pairs over eight dashpots, swinging a quarter beat behind the gently swaying tower
export default function skyscraperDamper(T, col) {
  const obj = new T.Group(), mats = [];
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .5, metalness: .2, ...o });
  const plinthM = M(0x8c8a84, { roughness: .85, metalness: .04 });
  const glassM = M(0x7f93a8, { roughness: .3, metalness: .45, emissive: new T.Color(0x1d3f6e).multiplyScalar(.35) });
  const frameM = M(0xd6d8d8, { roughness: .55, metalness: .15, emissive: new T.Color(0x24588f).multiplyScalar(.25) });
  const slabM = M(0x8a8c90, { roughness: .8, metalness: .05 });
  const ballM = M(0xd8dce0, { roughness: .28, metalness: .6, emissive: new T.Color(0x3a6ea5).multiplyScalar(.45) });
  const darkM = M(0x2a2e33, { roughness: .5, metalness: .5 });
  mats.push(ballM, frameM);

  const root = new T.Group(); root.scale.setScalar(.66); root.position.y = -0.36; root.rotation.y = -0.5; obj.add(root);
  const plinth = new T.Mesh(new T.CylinderGeometry(.4, .42, .045, 40), plinthM); plinth.position.y = .022; root.add(plinth);
  const sway = new T.Group(); root.add(sway);
  // a stub of shaft: octagonal, with floor lines
  const shaft = new T.Mesh(new T.CylinderGeometry(.22, .235, .2, 8, 1), glassM); shaft.rotation.y = Math.PI / 8; shaft.position.y = .145; sway.add(shaft);
  for (let k = 1; k < 5; k++) { const band = new T.Mesh(new T.CylinderGeometry(.226 - k * .002, .226 - k * .002, .008, 8, 1, true), darkM); band.rotation.y = Math.PI / 8; band.position.y = .045 + k * .04; sway.add(band); }
  // the open crown: floor, ceiling, eight columns, glass only on the far side
  const floor = new T.Mesh(new T.CylinderGeometry(.225, .225, .02, 8), slabM); floor.rotation.y = Math.PI / 8; floor.position.y = .255; sway.add(floor);
  const ceil = new T.Mesh(new T.CylinderGeometry(.225, .225, .025, 8), slabM); ceil.rotation.y = Math.PI / 8; ceil.position.y = .53; sway.add(ceil);
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * Math.PI * 2, c = new T.Mesh(new T.BoxGeometry(.018, .275, .018), frameM);
    c.position.set(Math.cos(a) * .215, .392, Math.sin(a) * .215); sway.add(c);
    if (k >= 4 && k <= 6) { const p = new T.Mesh(new T.PlaneGeometry(.166, .27), new T.MeshStandardMaterial({ color: 0x9fb3c6, roughness: .2, metalness: .5, transparent: true, opacity: .45, side: T.DoubleSide }));
      const a2 = (k + .5) / 8 * Math.PI * 2; p.position.set(Math.cos(a2) * .2, .392, Math.sin(a2) * .2); p.lookAt(0, .392, 0); sway.add(p); }
  }
  const spire = new T.Mesh(new T.CylinderGeometry(.004, .03, .14, 8), frameM); spire.position.y = .61; sway.add(spire);
  // the ball, hung from a tuning frame
  const pend = new T.Group(); pend.position.y = .49; sway.add(pend);
  const bar = new T.Mesh(new T.BoxGeometry(.13, .012, .13), frameM); pend.add(bar);
  const ball = new T.Group(); ball.position.y = -.145; pend.add(ball);
  const R = .086, n = 15;
  for (let i = 0; i < n; i++) {
    const y = -R + (i + .5) * 2 * R / n, r = Math.sqrt(R * R - y * y);
    const d = new T.Mesh(new T.CylinderGeometry(r, r, 2 * R / n * .96, 28), ballM); d.position.y = y; ball.add(d);
  }
  const cables = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const c = new T.Mesh(new T.CylinderGeometry(.0025, .0025, 1, 5), darkM); pend.add(c); cables.push({ c, sx, sz });
  }
  const damps = [];
  for (let k = 0; k < 8; k++) {
    const a = (k + .5) / 8 * Math.PI * 2, d = new T.Mesh(new T.CylinderGeometry(.008, .008, 1, 6), frameM);
    sway.add(d); damps.push({ d, a });
  }
  const ring = new T.Mesh(new T.TorusGeometry(.04, .006, 6, 24), darkM); ring.rotation.x = Math.PI / 2; ring.position.y = .268; sway.add(ring);
  const v1 = new T.Vector3(), v2 = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  const place = (m, a, b) => { v1.subVectors(b, a); const l = v1.length(); m.position.addVectors(a, b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(up, v1.normalize()); m.scale.set(1, l, 1); };
  function pose(t) {
    const x = .012 * Math.sin(t * 0.9), u = .035 * Math.sin(t * 0.9 - Math.PI / 2);
    sway.position.x = x; sway.rotation.z = -x * .3;
    ball.position.x = u; ball.position.y = -.145 + (u * u) / .29;
    for (const { c, sx, sz } of cables) place(c, new T.Vector3(sx * .04, 0, sz * .04), new T.Vector3(sx * .04 + u, ball.position.y + .045, sz * .04));
    for (const { d, a } of damps) place(d, new T.Vector3(Math.cos(a) * .12, .27, Math.sin(a) * .12), new T.Vector3(Math.cos(a) * .045 + u, pend.position.y + ball.position.y - .045, Math.sin(a) * .045));
  }
  pose(0.6);
  return { obj, mats, tick(t) { pose(t + 0.6); } };
}

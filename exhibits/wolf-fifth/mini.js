// Curio mini exhibit for the 3D hall: default export (THREE, colour) -> {obj, mats, tick(t)}.
// Wolf Fifth: a miniature harpsichord keybed crowned by a 12-note circle of fifths
// with eleven silver fifth arcs and one fractured, vibrating crimson wolf fifth.
const M = (T, c, o = {}) => new T.MeshStandardMaterial(Object.assign({
  color: c, emissive: c, emissiveIntensity: .12, metalness: .08, roughness: .52
}, o));

export default function wolfFifth(T, col) {
  const root = new T.Group();
  const body = new T.Group();
  const mats = [];
  root.add(body);
  root.position.y = -.16;
  root.scale.setScalar(.78);
  body.rotation.x = .32;

  const ebony = M(T, 0x1e1d1b, { emissive: 0x0a0a0a, emissiveIntensity: .1, roughness: .58 });
  const ivory = M(T, 0x948e82, { emissive: 0x1c1b18, emissiveIntensity: .12, roughness: .62 });
  const silver = M(T, 0xa8aeb6, { emissive: 0x20242a, emissiveIntensity: .18, metalness: .65, roughness: .28 });
  const wolfCol = new T.Color(col || 0xc41a2b);
  const wolfMat = new T.MeshStandardMaterial({
    color: 0xc41a2b,
    emissive: wolfCol.clone().multiplyScalar(.48),
    emissiveIntensity: .55,
    metalness: .15,
    roughness: .32
  });
  const pinMat = new T.MeshStandardMaterial({
    color: 0xd0263a,
    emissive: wolfCol.clone().multiplyScalar(.42),
    emissiveIntensity: .48,
    metalness: .1,
    roughness: .35
  });
  mats.push(wolfMat, pinMat);

  // ---- Compact harpsichord keybed at bottom front ----
  const kb = new T.Group();
  kb.position.set(0, -.26, .16);
  kb.rotation.x = .24;
  body.add(kb);

  const bed = new T.Mesh(new T.BoxGeometry(.74, .055, .28), ebony);
  kb.add(bed);

  // 8 white keys (C..C)
  const wCount = 8, kw = .078, gap = .006;
  const startX = -((wCount - 1) * (kw + gap)) / 2;
  for (let i = 0; i < wCount; i++) {
    const key = new T.Mesh(new T.BoxGeometry(kw, .028, .22), ivory);
    key.position.set(startX + i * (kw + gap), .04, .01);
    kb.add(key);
  }
  // 5 black keys (C#, Eb, F#, G#, Bb); highlight Eb (idx 1) and G# (idx 3) as wolf keys
  const bkOffsets = [0, 1, 3, 4, 5];
  const wolfKeyMeshes = [];
  for (let b = 0; b < bkOffsets.length; b++) {
    const isWolfKey = (b === 1 || b === 3);
    const mat = isWolfKey ? wolfMat : ebony;
    const bk = new T.Mesh(new T.BoxGeometry(.044, .036, .135), mat);
    const x = startX + (bkOffsets[b] + 0.5) * (kw + gap);
    bk.position.set(x, isWolfKey ? .054 : .062, -.032);
    kb.add(bk);
    if (isWolfKey) wolfKeyMeshes.push(bk);
  }

  // ---- Crown wheel of fifths rising behind the keyboard ----
  const wheel = new T.Group();
  wheel.position.set(0, .12, -.04);
  wheel.rotation.x = -.32;
  body.add(wheel);

  // Outer engraved ring
  const ring = new T.Mesh(new T.TorusGeometry(.27, .012, 12, 48), ebony);
  wheel.add(ring);

  // 12 pitch medallions & 11 silver fifth strings
  const R = .27;
  const pts = [];
  for (let i = 0; i < 12; i++) {
    const a = Math.PI / 2 - (i * Math.PI * 2) / 12;
    const x = R * Math.cos(a), y = R * Math.sin(a);
    pts.push(new T.Vector3(x, y, 0));
    const isWolfEnd = (i === 8 || i === 9);
    const bead = new T.Mesh(
      new T.CylinderGeometry(.024, .024, .022, 14),
      isWolfEnd ? pinMat : ivory
    );
    bead.rotation.x = Math.PI / 2;
    bead.position.set(x, y, .012);
    wheel.add(bead);
  }

  // 11 smooth silver chord-arcs around the circle
  for (let i = 0; i < 12; i++) {
    if (i === 8) continue; // G# -> Eb reserved for crimson wolf fracture
    const p1 = pts[i], p2 = pts[(i + 1) % 12];
    const mid = p1.clone().add(p2).multiplyScalar(.5).normalize().multiplyScalar(R * .92);
    const curve = new T.QuadraticBezierCurve3(p1, mid, p2);
    const tube = new T.Mesh(new T.TubeGeometry(curve, 10, .0055, 6, false), silver);
    wheel.add(tube);
  }

  // Fractured jagged crimson wolf fifth arc (index 8 -> 9)
  const wolfPts = [];
  const a1 = Math.PI / 2 - (8 * Math.PI * 2) / 12;
  const a2 = Math.PI / 2 - (9 * Math.PI * 2) / 12;
  for (let s = 0; s <= 12; s++) {
    const u = s / 12;
    const ang = a1 + u * (a2 - a1);
    const zig = Math.sin(u * Math.PI * 6) * .028 * Math.sin(u * Math.PI);
    const rr = R * .92 + zig;
    wolfPts.push(new T.Vector3(rr * Math.cos(ang), rr * Math.sin(ang), .016));
  }
  const wolfCurve = new T.CatmullRomCurve3(wolfPts);
  const wolfArc = new T.Mesh(new T.TubeGeometry(wolfCurve, 24, .011, 8, false), wolfMat);
  wheel.add(wolfArc);

  // Inner beat-wave chord across the center oculus
  const waveGroup = new T.Group();
  wheel.add(waveGroup);
  const wavePts = [];
  for (let s = 0; s <= 24; s++) {
    const u = s / 24;
    const x = (u - .5) * .32;
    const env = Math.abs(Math.cos(u * Math.PI * 2));
    const y = Math.sin(u * Math.PI * 10) * .055 * env;
    wavePts.push(new T.Vector3(x, y, .01));
  }
  const waveMesh = new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(wavePts), 36, .0065, 6, false),
    wolfMat
  );
  waveGroup.add(waveMesh);

  // Twin slender uprights joining keyboard to wheel
  for (const sx of [-.17, .17]) {
    const strut = new T.Mesh(new T.CylinderGeometry(.011, .013, .22, 8), ebony);
    strut.position.set(sx, -.12, .02);
    strut.rotation.x = .28;
    body.add(strut);
  }

  return {
    obj: root,
    mats,
    tick(t) {
      wheel.rotation.y = Math.sin(t * .7) * .16;
      const throb = Math.sin(t * 7.5);
      wolfArc.position.z = .008 + throb * .009;
      waveGroup.scale.y = .72 + .35 * Math.abs(Math.sin(t * 4.2));
      for (let i = 0; i < wolfKeyMeshes.length; i++) {
        wolfKeyMeshes[i].position.y = .052 + .004 * Math.sin(t * 7.5 + i * 1.4);
      }
    }
  };
}

// Mini exhibit for 080 Pin Tumbler: a lock cut in half, five pin stacks, the key in, the shear line glowing.
export default function pinTumbler(T, col) {
  const obj = new T.Group();
  const rig = new T.Group();
  obj.add(rig);
  const s = 0.37;                      // inches -> case units
  rig.scale.set(s, s, s);
  rig.position.set(-0.07, -0.17, 0.02);

  const shellM = new T.MeshStandardMaterial({ color: 0x2a64b4, emissive: 0x123f86, emissiveIntensity: 0.6, roughness: 0.8, metalness: 0.0 });
  const secM = new T.MeshStandardMaterial({ color: 0x5f95d8, emissive: 0x2a5ea8, emissiveIntensity: 0.55, roughness: 0.85, metalness: 0.0 });
  const plugM = new T.MeshStandardMaterial({ color: 0x3f7fcc, emissive: 0x1a4b94, emissiveIntensity: 0.55, roughness: 0.8, metalness: 0.0, side: T.DoubleSide });
  const plugSecM = new T.MeshStandardMaterial({ color: 0x86b2e6, emissive: 0x3a6eb4, emissiveIntensity: 0.5, roughness: 0.85, metalness: 0.0 });
  const pinM = new T.MeshStandardMaterial({ color: 0xf4f7fc, emissive: 0x9fb4d4, emissiveIntensity: 0.35, roughness: 0.45, metalness: 0.1 });
  const drvM = new T.MeshStandardMaterial({ color: 0xc3d7f2, emissive: 0x6f8fc0, emissiveIntensity: 0.35, roughness: 0.5, metalness: 0.1 });
  const keyM = new T.MeshStandardMaterial({ color: 0xe9eff8, emissive: 0x8ea6c8, emissiveIntensity: 0.3, roughness: 0.5, metalness: 0.15 });
  const sprM = new T.MeshStandardMaterial({ color: 0xe8eef7, roughness: 0.5, metalness: 0.5 });
  const lineM = new T.MeshStandardMaterial({ color: 0xff5a36, emissive: 0xff4a24, emissiveIntensity: 0.9, roughness: 0.4 });
  const mats = [lineM];

  const AXY = 0.25, RP = 0.25, RS = 0.4, TW = 0.16, TTOP = 0.95, CAP = 0.9, RC = 0.06, LEN = 1.12;
  const xs = [0.231, 0.387, 0.543, 0.699, 0.855];
  const bits = [7, 1, 8, 2, 4];
  const root = b => 0.335 - 0.015 * b, kpin = b => 0.165 + 0.015 * b, tpin = b => (b <= 3 ? 0.235 : b <= 6 ? 0.2 : 0.165);

  // shell: back half of the body + tower, as one extrusion of its cross-section along x
  const a1 = Math.acos(TW / RS);
  const sh = new T.Shape();
  sh.moveTo(0, AXY - RS);
  for (let k = 1; k <= 24; k++) { const a = Math.PI / 2 + (Math.PI / 2 + a1) * k / 24; sh.lineTo(RS * Math.cos(a), AXY - RS * Math.sin(a)); }
  sh.lineTo(-TW, TTOP); sh.lineTo(0, TTOP); sh.lineTo(0, AXY + RP);
  for (let k = 1; k < 24; k++) { const a = 1.5 * Math.PI - Math.PI * k / 24; sh.lineTo(RP * Math.cos(a), AXY - RP * Math.sin(a)); }
  sh.lineTo(0, AXY - RP); sh.closePath();
  const shellG = new T.ExtrudeGeometry(sh, { depth: LEN, bevelEnabled: false, curveSegments: 4 });
  shellG.rotateY(-Math.PI / 2); shellG.translate(LEN, 0, 0);
  rig.add(new T.Mesh(shellG, shellM));
  // section faces (z = 0), a lighter blue so the cut reads
  const secTop = new T.Shape();
  secTop.moveTo(0, AXY + RP);
  for (const x of xs) { secTop.lineTo(x - RC, AXY + RP); secTop.lineTo(x - RC, CAP); secTop.lineTo(x + RC, CAP); secTop.lineTo(x + RC, AXY + RP); }
  secTop.lineTo(LEN, AXY + RP); secTop.lineTo(LEN, TTOP); secTop.lineTo(0, TTOP); secTop.closePath();
  const st = new T.Mesh(new T.ShapeGeometry(secTop), secM); st.position.z = 0.002; rig.add(st);
  const sb = new T.Mesh(new T.PlaneGeometry(LEN, RS - RP), secM); sb.position.set(LEN / 2, AXY - (RS + RP) / 2, 0.002); rig.add(sb);
  // plug: back half, section band between the chambers
  const pg = new T.CylinderGeometry(RP, RP, LEN + 0.02, 32, 1, false, Math.PI / 2, Math.PI);
  pg.rotateZ(-Math.PI / 2);
  const plug = new T.Mesh(pg, plugM); plug.position.set(LEN / 2 - 0.01, AXY, 0); rig.add(plug);
  const band = new T.Shape();
  band.moveTo(-0.02, 0.36);
  for (const x of xs) { band.lineTo(x - RC, 0.36); band.lineTo(x - RC, 0.5); band.lineTo(x + RC, 0.5); band.lineTo(x + RC, 0.36); }
  band.lineTo(LEN, 0.36); band.lineTo(LEN, 0.5); band.lineTo(-0.02, 0.5); band.closePath();
  const bm = new T.Mesh(new T.ShapeGeometry(band), plugSecM); bm.position.z = 0.003; rig.add(bm);
  // pin stacks: the right key is in, so every gap sits on the shear line (y = .500)
  for (let i = 0; i < 5; i++) {
    const L = kpin(bits[i]), D = tpin(bits[i]);
    const kp = new T.Mesh(new T.CylinderGeometry(0.0575, 0.0575, L - 0.03, 18), pinM); kp.position.set(xs[i], root(bits[i]) + 0.03 + (L - 0.03) / 2, 0.01); rig.add(kp);
    const tip = new T.Mesh(new T.ConeGeometry(0.0575, 0.03, 18), pinM); tip.rotation.x = Math.PI; tip.position.set(xs[i], root(bits[i]) + 0.015, 0.01); rig.add(tip);
    const dv = new T.Mesh(new T.CylinderGeometry(0.0575, 0.0575, D - 0.008, 18), drvM); dv.position.set(xs[i], 0.5 + 0.004 + (D - 0.008) / 2, 0.01); rig.add(dv);
    const top = 0.5 + D, len = CAP - top;
    const pts = []; for (let k = 0; k <= 60; k++) { const u = k / 60, a = u * 6 * 2 * Math.PI; pts.push(new T.Vector3(xs[i] + 0.042 * Math.sin(a), top + len * u, 0.01 + 0.042 * Math.cos(a))); }
    rig.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 90, 0.006, 5, false), sprM));
  }
  // the key: blade profile with its five cuts, bow outside the lock
  const ks = new T.Shape();
  const tipU = 1.055;
  ks.moveTo(0, 0); ks.lineTo(tipU - 0.03, 0); ks.lineTo(tipU, 0.03); ks.lineTo(tipU, 0.12);
  for (let k = 0; k <= 120; k++) {
    const u = tipU - tipU * k / 120;
    let h = 0.343;
    for (let j = 0; j < 5; j++) { const d = Math.abs(u - xs[j]) - 0.0155; const hj = root(bits[j]) + (d > 0 ? d * 0.8391 : 0); if (hj < h) h = hj; }
    if (u > tipU - 0.09) h = Math.min(h, 0.343 - (u - tipU + 0.09) * (0.223 / 0.09));
    ks.lineTo(u, h);
  }
  ks.lineTo(0, 0.43); ks.lineTo(-0.05, 0.43);
  for (let k = 0; k <= 30; k++) { const a = (50 + 260 * k / 30) * Math.PI / 180; ks.lineTo(-0.36 + 0.3 * Math.cos(a), 0.2 + 0.3 * Math.sin(a)); }
  ks.lineTo(-0.05, -0.03); ks.lineTo(0, -0.03); ks.closePath();
  const hole = new T.Path(); hole.absarc(-0.47, 0.2, 0.06, 0, Math.PI * 2, true); ks.holes.push(hole);
  const kg = new T.ExtrudeGeometry(ks, { depth: 0.07, bevelEnabled: false, curveSegments: 6 }); kg.translate(0, 0, -0.035);
  rig.add(new T.Mesh(kg, keyM));
  // shear line, glowing
  const ln = new T.Mesh(new T.BoxGeometry(LEN + 0.36, 0.022, 0.02), lineM); ln.position.set(LEN / 2 - 0.03, 0.5, 0.08); rig.add(ln);

  obj.rotation.set(-0.05, -0.52, 0);
  let t = 0;
  function tick(dt) { t += dt || 0.016; lineM.emissiveIntensity = 0.8 + 0.2 * Math.sin(t * 2.2); }
  return { obj, mats, tick };
}

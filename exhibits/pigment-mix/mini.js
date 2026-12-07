// Mini exhibit for Pigment Mix (069): sunlit artist's palette with Ultramarine + Cadmium Yellow swirling into emerald green
export default function pigmentMix(T, col) {
  const root = new T.Group();
  const mats = [];

  // Tilted toward the visitor (~35 deg) so the full palette face reads clearly in the bell jar
  const rig = new T.Group();
  rig.rotation.x = 0.62;
  rig.rotation.z = -0.14;
  rig.position.y = -0.02;
  root.add(rig);

  // Kidney-shaped artist's palette with thumb hole
  const palShape = new T.Shape();
  palShape.moveTo(-0.36, -0.06);
  palShape.bezierCurveTo(-0.40, 0.16, -0.22, 0.30, 0.04, 0.28);
  palShape.bezierCurveTo(0.30, 0.26, 0.42, 0.12, 0.39, -0.08);
  palShape.bezierCurveTo(0.36, -0.26, 0.14, -0.30, -0.05, -0.24);
  palShape.bezierCurveTo(-0.14, -0.21, -0.18, -0.15, -0.24, -0.17);
  palShape.bezierCurveTo(-0.33, -0.20, -0.34, -0.16, -0.36, -0.06);

  const thumbHole = new T.Path();
  thumbHole.absellipse(-0.24, -0.07, 0.055, 0.044, 0, Math.PI * 2, false, 0.25);
  palShape.holes.push(thumbHole);

  const palGeo = new T.ExtrudeGeometry(palShape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 28
  });
  palGeo.rotateX(-Math.PI / 2);

  // Muted studio linen/birch board color (kept near 0x8a8478 so top plane never blows out under hall light)
  const boardMat = new T.MeshStandardMaterial({
    color: 0x8c8272,
    roughness: 0.78,
    metalness: 0.05
  });
  const board = new T.Mesh(palGeo, boardMat);
  board.position.y = -0.015;
  rig.add(board);

  // Outer arc of 6 squeezed oil paint dabs (Ultramarine, Cad Yellow, Vermilion, Tit White, Burnt Sienna, Ivory Black)
  const dabs = [
    { x: -0.24, z: -0.15, c: 0x1746c4, s: 0.052, em: 0x0c246e },
    { x: -0.09, z: -0.21, c: 0xf4dc18, s: 0.054, em: 0x5c5206 },
    { x:  0.09, z: -0.21, c: 0xdc3e28, s: 0.048, em: 0x54140a },
    { x:  0.24, z: -0.15, c: 0xc8c4ba, s: 0.048, em: 0x262624 },
    { x:  0.31, z: -0.02, c: 0xa6542c, s: 0.045, em: 0x3a1c0c },
    { x:  0.27, z:  0.12, c: 0x282d34, s: 0.044, em: 0x0c0e12 }
  ];
  const dabGeo = new T.SphereGeometry(1, 16, 12);
  dabs.forEach((d, i) => {
    const m = new T.MeshStandardMaterial({
      color: d.c,
      emissive: d.em,
      emissiveIntensity: 0.25,
      roughness: 0.34,
      metalness: 0.04
    });
    const blob = new T.Mesh(dabGeo, m);
    blob.scale.set(d.s * 1.15, d.s * 0.56, d.s * 0.92);
    blob.position.set(d.x, 0.026, d.z);
    blob.rotation.y = i * 0.65;
    rig.add(blob);
  });

  // Central mixing well: Ultramarine sweep + Cadmium Yellow sweep meeting in luminous Kubelka-Munk emerald green
  const swirlGroup = new T.Group();
  swirlGroup.position.set(0.02, 0.022, 0.03);
  rig.add(swirlGroup);

  const ribbons = [
    { pts: [[-0.17, 0.04], [-0.09, 0.01], [-0.01, -0.02]], r: 0.042, c: 0x1a48c8, em: 0x0e2a82, glow: false },
    { pts: [[ 0.16, 0.09], [ 0.08, 0.05], [ 0.01,  0.01]], r: 0.042, c: 0xf2d814, em: 0x625606, glow: false },
    { pts: [[-0.08, 0.05], [ 0.00, 0.02], [ 0.07, -0.02], [ 0.02, 0.08]], r: 0.054, c: 0x2a8652, em: 0x166438, glow: true }
  ];
  ribbons.forEach((rb) => {
    const curve = new T.CatmullRomCurve3(rb.pts.map(([x, z]) => new T.Vector3(x, 0.008, z)));
    const geo = new T.TubeGeometry(curve, 20, rb.r, 10, false);
    geo.scale(1, 0.28, 1);
    const mat = new T.MeshStandardMaterial({
      color: rb.c,
      emissive: rb.em,
      emissiveIntensity: rb.glow ? 0.42 : 0.22,
      roughness: 0.28,
      metalness: 0.05
    });
    if (rb.glow) mats.push(mat);
    const mesh = new T.Mesh(geo, mat);
    swirlGroup.add(mesh);
  });

  // Central glowing emerald impasto crest (subtle emissive in mats)
  const crestMat = new T.MeshStandardMaterial({
    color: 0x32985c,
    emissive: 0x186e3b,
    emissiveIntensity: 0.45,
    roughness: 0.24,
    metalness: 0.06
  });
  mats.push(crestMat);
  const crest = new T.Mesh(new T.SphereGeometry(0.056, 18, 12), crestMat);
  crest.scale.set(1.35, 0.30, 0.85);
  crest.position.set(0.0, 0.014, 0.02);
  crest.rotation.y = 0.4;
  swirlGroup.add(crest);

  // Palette knife resting across the mix, gently sweeping on tick()
  const knife = new T.Group();
  knife.position.set(0.06, 0.052, 0.06);
  knife.rotation.y = -0.58;
  rig.add(knife);

  // Wooden handle
  const handleGeo = new T.CylinderGeometry(0.013, 0.017, 0.22, 12);
  handleGeo.rotateZ(Math.PI / 2);
  const handleMat = new T.MeshStandardMaterial({ color: 0x5c3e2c, roughness: 0.65, metalness: 0.05 });
  const handle = new T.Mesh(handleGeo, handleMat);
  handle.position.set(0.16, 0.022, 0);
  handle.rotation.z = 0.14;
  knife.add(handle);

  // Steel neck & diamond trowel blade
  const steelMat = new T.MeshStandardMaterial({ color: 0xb8bec2, roughness: 0.25, metalness: 0.82 });
  const neckGeo = new T.BoxGeometry(0.065, 0.006, 0.014);
  const neck = new T.Mesh(neckGeo, steelMat);
  neck.position.set(0.032, 0.008, 0);
  neck.rotation.z = 0.22;
  knife.add(neck);

  const bladeShape = new T.Shape();
  bladeShape.moveTo(0, 0);
  bladeShape.lineTo(-0.07, 0.026);
  bladeShape.lineTo(-0.18, 0.005);
  bladeShape.lineTo(-0.18, -0.005);
  bladeShape.lineTo(-0.07, -0.026);
  bladeShape.closePath();
  const bladeGeo = new T.ExtrudeGeometry(bladeShape, { depth: 0.003, bevelEnabled: false });
  bladeGeo.rotateX(-Math.PI / 2);
  const blade = new T.Mesh(bladeGeo, steelMat);
  blade.position.set(0.002, 0.001, 0);
  knife.add(blade);

  // Dab of freshly mixed emerald green on the blade tip
  const tipPaint = new T.Mesh(new T.SphereGeometry(0.022, 12, 10), crestMat);
  tipPaint.scale.set(1.6, 0.28, 0.85);
  tipPaint.position.set(-0.115, 0.006, 0);
  knife.add(tipPaint);

  // Subtle translucent spectral arc hovering above the mixing well (400->700nm hints)
  const arcColors = [0x2a56d8, 0x229c5c, 0xebd020, 0xd8462c];
  const arcNodes = [];
  arcColors.forEach((c, i) => {
    const aMat = new T.MeshStandardMaterial({
      color: c,
      emissive: c,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.0
    });
    mats.push(aMat);
    const pill = new T.Mesh(new T.BoxGeometry(0.048, 0.008, 0.012), aMat);
    const ang = -0.55 + i * 0.36;
    pill.position.set(Math.sin(ang) * 0.16, 0.14 + Math.cos(ang) * 0.03, -0.04);
    pill.rotation.z = -ang * 0.5;
    rig.add(pill);
    arcNodes.push({ mesh: pill, baseY: pill.position.y, phase: i * 1.1 });
  });

  function tick(t) {
    knife.position.x = 0.06 + Math.sin(t * 1.15) * 0.035;
    knife.position.z = 0.06 + Math.cos(t * 1.15) * 0.022;
    knife.rotation.y = -0.58 + Math.sin(t * 0.85) * 0.14;
    swirlGroup.rotation.y = Math.sin(t * 0.5) * 0.08;
    for (let i = 0; i < arcNodes.length; i++) {
      const n = arcNodes[i];
      n.mesh.position.y = n.baseY + Math.sin(t * 1.6 + n.phase) * 0.012;
    }
  }

  return { obj: root, mats, tick };
}

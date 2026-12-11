export default function vocalTract(T, col) {
  const obj = new T.Group();
  const rig = new T.Group();
  obj.add(rig);

  const mats = [];

  // Warm terracotta picture-book base slab (matte, low luminance to avoid rotunda glare)
  const clayMat = new T.MeshStandardMaterial({ color: 0x8d4432, roughness: 0.84, metalness: 0.04 });
  const paperMat = new T.MeshStandardMaterial({ color: 0x9c866d, roughness: 0.78, metalness: 0.02 });
  const inkMat = new T.MeshStandardMaterial({ color: 0x2a1a16, roughness: 0.7, metalness: 0.05 });
  const cavityMat = new T.MeshStandardMaterial({ color: 0x3b1820, roughness: 0.85, metalness: 0.02 });
  const tongueMat = new T.MeshStandardMaterial({ color: 0xc85245, roughness: 0.62, metalness: 0.04 });
  const palateMat = new T.MeshStandardMaterial({ color: 0xc2b29a, roughness: 0.7, metalness: 0.02 });

  const waveMat = new T.MeshStandardMaterial({
    color: 0x4fb8f0,
    emissive: col ? col.clone().lerp(new T.Color(0x3baef5), 0.65) : new T.Color(0x3baef5),
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.1,
  });
  const ringMat = new T.MeshStandardMaterial({
    color: 0x3686d8,
    emissive: new T.Color(0x2878d0),
    emissiveIntensity: 0.42,
    roughness: 0.35,
    metalness: 0.1,
    transparent: true,
    opacity: 0.88,
  });
  mats.push(waveMat, ringMat);

  // Compact terracotta storybook plinth
  const base = new T.Mesh(new T.BoxGeometry(0.68, 0.045, 0.28), clayMat);
  base.position.set(0.02, -0.25, 0);
  rig.add(base);

  // Layered cut-paper sagittal head silhouette (facing -X, matching the exhibit!)
  const headShape = new T.Shape();
  headShape.moveTo(-0.04, -0.22);
  headShape.lineTo(-0.04, -0.14);
  headShape.quadraticCurveTo(-0.14, -0.13, -0.19, -0.07);
  headShape.lineTo(-0.22, -0.01);
  headShape.lineTo(-0.20, 0.02);
  headShape.lineTo(-0.22, 0.06);
  headShape.quadraticCurveTo(-0.26, 0.09, -0.24, 0.12);
  headShape.quadraticCurveTo(-0.21, 0.16, -0.16, 0.21);
  headShape.quadraticCurveTo(-0.06, 0.29, 0.10, 0.27);
  headShape.quadraticCurveTo(0.24, 0.25, 0.27, 0.10);
  headShape.quadraticCurveTo(0.28, -0.03, 0.18, -0.12);
  headShape.lineTo(0.18, -0.22);
  headShape.closePath();

  const headGeo = new T.ExtrudeGeometry(headShape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  headGeo.translate(0, 0, -0.035);
  const headMesh = new T.Mesh(headGeo, paperMat);
  rig.add(headMesh);

  // Dark hollow airway channel inset on front face (+Z)
  const cavShape = new T.Shape();
  cavShape.moveTo(0.06, -0.19);
  cavShape.lineTo(0.12, -0.19);
  cavShape.lineTo(0.12, 0.08);
  cavShape.quadraticCurveTo(0.10, 0.17, -0.04, 0.17);
  cavShape.quadraticCurveTo(-0.14, 0.16, -0.20, 0.08);
  cavShape.lineTo(-0.20, -0.03);
  cavShape.quadraticCurveTo(-0.06, -0.06, 0.06, -0.04);
  cavShape.closePath();
  const cavGeo = new T.ExtrudeGeometry(cavShape, { depth: 0.02, bevelEnabled: false });
  const cavMesh = new T.Mesh(cavGeo, cavityMat);
  cavMesh.position.z = 0.032;
  rig.add(cavMesh);

  // Hard palate separator bar
  const pal = new T.Mesh(new T.BoxGeometry(0.16, 0.022, 0.03), palateMat);
  pal.position.set(-0.06, 0.085, 0.046);
  pal.rotation.z = 0.12;
  rig.add(pal);

  // Dynamic coral-rose tongue lump (sculpted pill that arches up/down smoothly)
  const tongueGroup = new T.Group();
  tongueGroup.position.set(-0.05, -0.03, 0.052);
  const tCore = new T.Mesh(new T.SphereGeometry(0.078, 16, 12), tongueMat);
  tCore.scale.set(1.35, 0.72, 0.45);
  tongueGroup.add(tCore);
  rig.add(tongueGroup);

  // Hinged velum flap
  const velumGroup = new T.Group();
  velumGroup.position.set(0.03, 0.09, 0.052);
  const vFlap = new T.Mesh(new T.BoxGeometry(0.075, 0.018, 0.022), tongueMat);
  vFlap.position.set(0.035, -0.01, 0);
  velumGroup.add(vFlap);
  rig.add(velumGroup);

  // Glowing standing-wave tube curving through the pharynx & mouth
  const curve = new T.CatmullRomCurve3([
    new T.Vector3(0.09, -0.17, 0.062),
    new T.Vector3(0.085, 0.01, 0.062),
    new T.Vector3(0.02, 0.055, 0.062),
    new T.Vector3(-0.09, 0.045, 0.062),
    new T.Vector3(-0.21, 0.015, 0.062),
  ]);
  const waveTube = new T.Mesh(new T.TubeGeometry(curve, 24, 0.014, 8, false), waveMat);
  rig.add(waveTube);

  // Three concentric radiated acoustic rings emerging leftward from the lips
  const rings = [];
  for (let i = 0; i < 3; i++) {
    const r = 0.048 + i * 0.038;
    const arc = new T.Mesh(new T.TorusGeometry(r, 0.0085, 8, 20, Math.PI * 0.72), ringMat);
    arc.position.set(-0.24 - i * 0.032, 0.015, 0.055);
    arc.rotation.z = Math.PI * 0.64;
    rig.add(arc);
    rings.push({ mesh: arc, idx: i });
  }

  // Dark outline accent rim on base
  const rim = new T.Mesh(new T.BoxGeometry(0.70, 0.012, 0.30), inkMat);
  rim.position.set(0.02, -0.275, 0);
  rig.add(rim);

  // Position squarely inside the Rotunda bell jar, slightly angled toward visitor
  rig.scale.setScalar(1.02);
  rig.rotation.x = 0.14;
  rig.rotation.y = 0.18;
  rig.position.set(0.04, -0.15, 0);

  function tick(t) {
    const s = Math.sin(t * 1.4);
    tongueGroup.position.x = -0.05 - 0.03 * s;
    tongueGroup.position.y = -0.025 + 0.028 * Math.cos(t * 1.4);
    velumGroup.rotation.z = -0.22 - 0.32 * (0.5 + 0.5 * Math.sin(t * 0.85));
    for (let i = 0; i < rings.length; i++) {
      const ph = ((t * 0.75 + i / 3) % 1.0);
      const sc = 0.65 + ph * 0.75;
      rings[i].mesh.scale.set(sc, sc, 1);
      rings[i].mesh.position.x = -0.23 - ph * 0.13;
    }
  }

  return { obj, mats, tick };
}

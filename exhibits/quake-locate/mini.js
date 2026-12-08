export default function quakeLocate(T, col) {
  const obj = new T.Group();
  const mats = [];

  const bodyMat = new T.MeshStandardMaterial({ color: 0x1d2832, roughness: 0.55, metalness: 0.45 });
  const frameMat = new T.MeshStandardMaterial({ color: 0x3b4d5c, roughness: 0.35, metalness: 0.72 });
  const steelMat = new T.MeshStandardMaterial({ color: 0x9ab0bc, roughness: 0.28, metalness: 0.85 });
  const drumMat = new T.MeshStandardMaterial({ color: 0x101c24, roughness: 0.72, metalness: 0.12 });
  const cyanGlow = new T.MeshStandardMaterial({
    color: 0x18d8f0,
    emissive: new T.Color(0x0d98ac),
    emissiveIntensity: 0.75,
    roughness: 0.25,
    metalness: 0.1
  });
  const redGlow = new T.MeshStandardMaterial({
    color: 0xff5c38,
    emissive: new T.Color(0xb83518),
    emissiveIntensity: 0.8,
    roughness: 0.25,
    metalness: 0.1
  });
  mats.push(cyanGlow, redGlow);

  // Tilt slightly toward visitor for immediate readability in the bell jar
  const rig = new T.Group();
  rig.rotation.x = 0.36;
  rig.rotation.y = -0.26;
  obj.add(rig);

  // Instrument base plinth
  const base = new T.Mesh(new T.BoxGeometry(0.76, 0.06, 0.50), bodyMat);
  base.position.y = 0.03;
  rig.add(base);

  // Four rubber damping feet
  const footGeo = new T.CylinderGeometry(0.035, 0.04, 0.03, 12);
  for (const fx of [-0.31, 0.31]) {
    for (const fz of [-0.19, 0.19]) {
      const foot = new T.Mesh(footGeo, frameMat);
      foot.position.set(fx, 0.015, fz);
      rig.add(foot);
    }
  }

  // Two end-frame stanchions holding the rotating drum
  const stanGeo = new T.BoxGeometry(0.055, 0.24, 0.26);
  for (const sx of [-0.29, 0.29]) {
    const st = new T.Mesh(stanGeo, frameMat);
    st.position.set(sx, 0.17, -0.02);
    rig.add(st);
  }

  // Rotating seismograph drum assembly
  const drumGroup = new T.Group();
  drumGroup.position.set(0, 0.21, -0.02);
  rig.add(drumGroup);

  const drumR = 0.135;
  const drumLen = 0.50;
  const drum = new T.Mesh(new T.CylinderGeometry(drumR, drumR, drumLen, 36), drumMat);
  drum.rotation.z = Math.PI / 2;
  drumGroup.add(drum);

  // End flanges on drum
  const flangeGeo = new T.CylinderGeometry(drumR + 0.01, drumR + 0.01, 0.016, 36);
  for (const ex of [-drumLen / 2, drumLen / 2]) {
    const fl = new T.Mesh(flangeGeo, steelMat);
    fl.rotation.z = Math.PI / 2;
    fl.position.x = ex;
    drumGroup.add(fl);
  }

  // Central axle + hand drive wheel
  const axle = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.68, 16), steelMat);
  axle.rotation.z = Math.PI / 2;
  drumGroup.add(axle);
  const wheel = new T.Mesh(new T.TorusGeometry(0.068, 0.011, 10, 24), steelMat);
  wheel.rotation.y = Math.PI / 2;
  wheel.position.x = 0.34;
  drumGroup.add(wheel);

  // Wrapped 3D glowing seismogram traces around the drum (P burst in cyan, S burst in orange-red)
  const makeWaveRing = (xOff, phaseShift, ampPeak, burstCenter, burstWidth, mat) => {
    const pts = [];
    const N = 120;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      const d = Math.atan2(Math.sin(a - burstCenter), Math.cos(a - burstCenter));
      const env = Math.exp(-(d * d) / (2 * burstWidth * burstWidth));
      const wig = (0.002 + ampPeak * env) * Math.sin(a * 22 + phaseShift);
      const r = drumR + 0.005;
      pts.push(new T.Vector3(xOff + wig, r * Math.cos(a), r * Math.sin(a)));
    }
    const curve = new T.CatmullRomCurve3(pts, true);
    return new T.Mesh(new T.TubeGeometry(curve, 110, 0.0045, 6, true), mat);
  };
  drumGroup.add(makeWaveRing(-0.14, 0.2, 0.022, 0.4, 0.35, cyanGlow));
  drumGroup.add(makeWaveRing( 0.00, 1.5, 0.036, 0.9, 0.42, redGlow));
  drumGroup.add(makeWaveRing( 0.14, 2.7, 0.024, 1.6, 0.34, cyanGlow));

  // Front guide rail for stylus carriage
  const rail = new T.Mesh(new T.CylinderGeometry(0.010, 0.010, 0.60, 14), steelMat);
  rail.rotation.z = Math.PI / 2;
  rail.position.set(0, 0.14, 0.19);
  rig.add(rail);

  const railPostGeo = new T.CylinderGeometry(0.012, 0.014, 0.10, 10);
  for (const rx of [-0.27, 0.27]) {
    const rp = new T.Mesh(railPostGeo, frameMat);
    rp.position.set(rx, 0.09, 0.19);
    rig.add(rp);
  }

  // Oscillating stylus arm + glowing red ink nib touching the drum
  const armPivot = new T.Group();
  armPivot.position.set(0.0, 0.14, 0.19);
  rig.add(armPivot);

  const carriage = new T.Mesh(new T.BoxGeometry(0.06, 0.04, 0.045), frameMat);
  armPivot.add(carriage);

  const arm = new T.Mesh(new T.CylinderGeometry(0.005, 0.004, 0.19, 8), steelMat);
  arm.rotation.x = -Math.PI / 2 + 0.42;
  arm.position.set(0, 0.036, -0.085);
  armPivot.add(arm);

  const nib = new T.Mesh(new T.ConeGeometry(0.011, 0.032, 10), redGlow);
  nib.rotation.x = Math.PI;
  nib.position.set(0, 0.070, -0.155);
  armPivot.add(nib);

  // Small status LED bezel on front-right corner of plinth
  const led = new T.Mesh(new T.SphereGeometry(0.018, 12, 12), cyanGlow);
  led.position.set(0.28, 0.072, 0.18);
  rig.add(led);

  // Center inside the hall bell jar around origin (y slightly below 0 so it sits cleanly over the velvet pad)
  const box = new T.Box3().setFromObject(rig);
  const c = box.getCenter(new T.Vector3());
  rig.position.set(-c.x, -c.y - 0.14, -c.z);

  return {
    obj,
    mats,
    tick(t) {
      drumGroup.rotation.x = t * 0.55;
      // Stylus shivers when a wave burst passes under the nib
      const burst = Math.pow(0.5 + 0.5 * Math.sin(t * 1.4), 4);
      armPivot.rotation.z = (0.04 + 0.16 * burst) * Math.sin(t * 18.0);
    }
  };
}

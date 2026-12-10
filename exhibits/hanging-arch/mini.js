export default function hangingArch(T, col) {
  const obj = new T.Group();
  const rig = new T.Group();
  obj.add(rig);

  const stoneMatA = new T.MeshStandardMaterial({ color: 0xbcb3a4, roughness: 0.82, metalness: 0.04 });
  const stoneMatB = new T.MeshStandardMaterial({ color: 0xa89f90, roughness: 0.84, metalness: 0.04 });
  const pierMat = new T.MeshStandardMaterial({ color: 0x8e8679, roughness: 0.86, metalness: 0.04 });
  const chainMat = new T.MeshStandardMaterial({ color: 0x3b3630, roughness: 0.45, metalness: 0.55 });
  const thrustMat = new T.MeshStandardMaterial({
    color: 0xc83e2b,
    emissive: 0xb02e1e,
    emissiveIntensity: 0.55,
    roughness: 0.35,
    metalness: 0.1
  });
  const mats = [thrustMat];

  // Exact catenary arch (span = 0.66, rise = 0.32, a ≈ 0.204)
  const half = 0.33, rise = 0.31, a = 0.206;
  const sMax = a * Math.sinh(half / a);
  const N = 11;
  const t = 0.064;
  const P = [], Nrm = [];
  for (let j = 0; j <= N; j++) {
    const u = -1 + (2 * j) / N;
    const x = a * Math.asinh((u * sMax) / a);
    const y = rise - a * (Math.cosh(x / a) - 1);
    const sl = -Math.sinh(x / a);
    const ln = Math.hypot(1, sl);
    P.push([x, y]);
    Nrm.push([-sl / ln, 1 / ln]);
  }

  // Voussoirs
  for (let i = 0; i < N; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[i + 1];
    const [nx0, ny0] = Nrm[i], [nx1, ny1] = Nrm[i + 1];
    const sh = new T.Shape();
    sh.moveTo(x0 - 0.5 * t * nx0, y0 - 0.5 * t * ny0);
    sh.lineTo(x1 - 0.5 * t * nx1, y1 - 0.5 * t * ny1);
    sh.lineTo(x1 + 0.5 * t * nx1, y1 + 0.5 * t * ny1);
    sh.lineTo(x0 + 0.5 * t * nx0, y0 + 0.5 * t * ny0);
    sh.closePath();
    const depth = i === 5 ? 0.175 : 0.16;
    const geo = new T.ExtrudeGeometry(sh, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.004,
      bevelSegments: 1
    });
    geo.translate(0, 0, -depth * 0.5);
    const m = new T.Mesh(geo, i % 2 === 0 ? stoneMatA : stoneMatB);
    rig.add(m);
  }

  // Glowing thrust line front & back along arch centerline
  const tPts = P.map(p => new T.Vector3(p[0], p[1], 0));
  const tCurve = new T.CatmullRomCurve3(tPts);
  for (const z of [0.092, -0.092]) {
    const tube = new T.Mesh(new T.TubeGeometry(tCurve, 32, 0.011, 8, false), thrustMat);
    tube.position.z = z;
    rig.add(tube);
  }

  // Left & right piers
  for (const sgn of [-1, 1]) {
    const pier = new T.Mesh(new T.BoxGeometry(0.12, 0.34, 0.21), pierMat);
    pier.position.set(sgn * 0.39, -0.17, 0);
    rig.add(pier);
  }

  // Slim datum rail at y = 0
  const rail = new T.Mesh(new T.BoxGeometry(0.76, 0.014, 0.22), pierMat);
  rail.position.set(0, -0.008, 0);
  rig.add(rail);

  // Mirror hanging chain below y = 0 with tiny weights
  const chainGrp = new T.Group();
  rig.add(chainGrp);
  const cPts = P.map(p => new T.Vector3(p[0], -p[1] * 0.88, 0));
  const cCurve = new T.CatmullRomCurve3(cPts);
  const chainTube = new T.Mesh(new T.TubeGeometry(cCurve, 32, 0.009, 8, false), chainMat);
  chainGrp.add(chainTube);

  for (let j = 2; j <= N - 2; j += 2) {
    const p = cPts[j];
    const bob = new T.Mesh(new T.CylinderGeometry(0.012, 0.022, 0.052, 8), j === 7 ? thrustMat : chainMat);
    bob.position.set(p.x, p.y - 0.036, 0);
    chainGrp.add(bob);
  }

  // Small point-load stone block on right haunch
  const loadBlock = new T.Mesh(new T.BoxGeometry(0.085, 0.075, 0.11), chainMat);
  const lp = P[7], ln = Nrm[7];
  loadBlock.position.set(lp[0] + ln[0] * 0.068, lp[1] + ln[1] * 0.068, 0);
  rig.add(loadBlock);

  // Center comfortably in bell jar right above velvet plinth, clearing The Rotunda title
  rig.scale.setScalar(0.82);
  rig.position.set(0, -0.26, 0);
  rig.rotation.y = 0.26;

  return {
    obj,
    mats,
    tick(tSec) {
      rig.rotation.y = 0.26 + Math.sin(tSec * 0.55) * 0.22;
      chainGrp.rotation.z = Math.sin(tSec * 1.9) * 0.03;
    }
  };
}

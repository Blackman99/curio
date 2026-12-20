// Curio mini exhibit for the hall: default export (THREE, colour) -> {obj, mats, tick}.
// Core Plane: a 16 × 16 plane of ferrite rings on a dark board. A row current and a column current
// meet at one ring at a time and write "83" (and 83 in binary underneath); then each row is read
// with write-back off, so the rings go dark row by row, and it starts again.
export default function corePlane(T, col) {
  const root = new T.Group(), body = new T.Group(), mats = [];
  const N = 16, SP = 0.05, H = (N - 1) / 2, NC = N * N;
  const MINT = new T.Color(col || '#43ffd0'), PURPLE = new T.Color('#e04cff');
  // ---- picture: "83" in the page's 6 × 9 glyphs, 1010011 below
  const G8 = ['.####.', '##..##', '##..##', '##..##', '.####.', '##..##', '##..##', '##..##', '.####.'];
  const G3 = ['.####.', '##..##', '....##', '....##', '..###.', '....##', '....##', '##..##', '.####.'];
  const pic = new Uint8Array(NC), order = [];
  [[G8, 1], [G3, 9]].forEach(([g, c0]) => { for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) if (g[r][c] === '#') pic[(r + 2) * N + c0 + c] = 1; });
  const bin = (83).toString(2); for (let k = 0; k < bin.length; k++) if (bin[k] === '1') pic[13 * N + 1 + 2 * k] = 1;
  for (let c = 0; c < NC; c++) if (pic[c]) order.push(c);
  const P = (i, j, y = 0) => new T.Vector3((j - H) * SP, y, (i - H) * SP);

  // ---- board
  const boardMat = new T.MeshStandardMaterial({ color: 0x0a1226, roughness: .8, metalness: .05, emissive: 0x0b1430, emissiveIntensity: .35 });
  const board = new T.Mesh(new T.BoxGeometry(.94, .024, .94), boardMat); board.position.y = -.03; body.add(board); mats.push(boardMat);
  const rimMat = new T.MeshStandardMaterial({ color: 0x8a5a30, roughness: .35, metalness: .7, emissive: 0x2a1406, emissiveIntensity: .4 }); mats.push(rimMat);
  for (const [w, d, x, z] of [[.94, .016, 0, .462], [.94, .016, 0, -.462], [.016, .94, .462, 0], [.016, .94, -.462, 0]]) {
    const b = new T.Mesh(new T.BoxGeometry(w, .03, d), rimMat); b.position.set(x, -.02, z); body.add(b);
  }
  // ---- wires (copper) and their glow
  const cu = new T.MeshStandardMaterial({ color: 0x9a6634, roughness: .35, metalness: .7, emissive: 0x1d0d03, emissiveIntensity: .5 }); mats.push(cu);
  const L = (N - 1) * SP / 2 + .07, wireG = new T.CylinderGeometry(.0022, .0022, 2 * L, 6);
  const xw = new T.InstancedMesh(wireG, cu, N), yw = new T.InstancedMesh(wireG, cu, N), m4 = new T.Matrix4(), q = new T.Quaternion();
  for (let k = 0; k < N; k++) {
    xw.setMatrixAt(k, m4.compose(P(k, H, .004), q.setFromAxisAngle(new T.Vector3(0, 0, 1), Math.PI / 2), new T.Vector3(1, 1, 1)));
    yw.setMatrixAt(k, m4.compose(P(H, k, -.004), q.setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2), new T.Vector3(1, 1, 1)));
  }
  body.add(xw, yw);
  const glowMat = () => new T.MeshBasicMaterial({ color: PURPLE, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
  const gx = new T.Mesh(new T.CylinderGeometry(.007, .007, 2 * L, 8), glowMat()), gy = new T.Mesh(new T.CylinderGeometry(.007, .007, 2 * L, 8), glowMat());
  gx.rotation.z = Math.PI / 2; gy.rotation.x = Math.PI / 2; body.add(gx, gy);
  // ---- rings, tilted 45° in alternate directions as on real planes, and their glow
  const ferrite = new T.MeshStandardMaterial({ color: 0x34363e, roughness: .5, metalness: .2, emissive: 0x05060a, emissiveIntensity: .5 }); mats.push(ferrite);
  const rings = new T.InstancedMesh(new T.TorusGeometry(.0135, .0055, 8, 22), ferrite, NC);
  const halos = new T.InstancedMesh(new T.TorusGeometry(.0212, .0032, 6, 28), new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), NC);
  const zA = new T.Vector3(0, 0, 1), one = new T.Vector3(1, 1, 1);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const ax = new T.Vector3(1, 0, (i + j) % 2 ? -1 : 1).normalize();
    m4.compose(P(i, j, .006), q.setFromUnitVectors(zA, ax), one); rings.setMatrixAt(i * N + j, m4); halos.setMatrixAt(i * N + j, m4);
    halos.setColorAt(i * N + j, new T.Color(0, 0, 0));
  }
  body.add(rings, halos);
  // ---- the meeting point: a flash and two beads riding the wires
  const flashMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
  const flash = new T.Mesh(new T.SphereGeometry(.022, 16, 10), flashMat); body.add(flash);
  const beadMat = new T.MeshBasicMaterial({ color: 0xf3c4ff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
  const bx = new T.Mesh(new T.SphereGeometry(.011, 12, 8), beadMat), by = new T.Mesh(new T.SphereGeometry(.011, 12, 8), beadMat); body.add(bx, by);

  body.rotation.x = .78; root.add(body); root.position.set(0, -.16, .02);
  // ---- animation: write the picture, hold, read each row with write-back off, pause, repeat
  const v = new Float32Array(NC), tgt = new Float32Array(NC), c0 = new T.Color();
  const WR = .16, HOLD = 3.2, RD = .22, REST = 1.0, TW = order.length * WR, TC = TW + HOLD + N * RD + REST;
  let clock = TW + HOLD * .5;                // start with the picture written
  function show(dt) {
    const t = clock % TC; tgt.fill(0);
    let ri = -1, rj = -1, f = 0, row = -1;
    if (t < TW) {
      const k = Math.floor(t / WR); f = (t - k * WR) / WR;
      for (let m = 0; m < k; m++) tgt[order[m]] = 1;
      if (f > .55) tgt[order[k]] = 1;
      ri = order[k] / N | 0; rj = order[k] % N;
    } else if (t < TW + HOLD) { for (const c of order) tgt[c] = 1; }
    else if (t < TW + HOLD + N * RD) {
      const u = (t - TW - HOLD) / RD; row = Math.floor(u); f = u - row;
      for (const c of order) if ((c / N | 0) > row || ((c / N | 0) === row && f < .45)) tgt[c] = 1;
    }
    const a = 1 - Math.exp(-(dt || 0) / .06);
    for (let c = 0; c < NC; c++) { v[c] += (tgt[c] - v[c]) * (dt ? a : 1); const b = .05 + .95 * v[c] * v[c]; halos.setColorAt(c, c0.copy(MINT).multiplyScalar(b * 1.7)); }
    halos.instanceColor.needsUpdate = true;
    const pulse = Math.sin(Math.PI * Math.min(1, f)) ** .8;
    if (ri >= 0) {
      gx.position.copy(P(ri, H, .006)); gy.position.copy(P(H, rj, .006)); gx.material.opacity = gy.material.opacity = .85 * pulse;
      flash.position.copy(P(ri, rj, .012)); flashMat.opacity = f > .45 && f < .9 ? Math.sin(Math.PI * (f - .45) / .45) * .9 : 0; flash.scale.setScalar(.6 + flashMat.opacity);
      bx.position.copy(P(ri, -1.4 + f * (N + .8), .008)); by.position.copy(P(-1.4 + f * (N + .8), rj, .008)); beadMat.opacity = .9 * pulse;
    } else if (row >= 0) {
      gx.position.copy(P(row, H, .006)); gx.material.opacity = .7 * pulse; gy.material.opacity = 0; flashMat.opacity = 0; beadMat.opacity = 0;
    } else { gx.material.opacity = gy.material.opacity = 0; flashMat.opacity = 0; beadMat.opacity = 0; }
  }
  show(0);
  function tick(t, dt) { clock += Math.min(.05, Math.max(0, dt || 0)); show(Math.min(.05, Math.max(0, dt || 0))); }
  return { obj: root, mats, tick };
}

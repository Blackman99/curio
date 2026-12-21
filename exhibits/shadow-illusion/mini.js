// Curio mini exhibit for the hall: default export (THREE, colour) -> {obj, mats, tick}.
// Illusion Lab: a 6 × 6 checkerboard with a violet cylinder in low sun. Tile A (dark, in sun) and tile B
// (light, in the cylinder's shadow) are painted with the page's own numbers, so both are rgb(142,142,142).
// B lifts out of the board, floats over and lands beside A: the same grey. Then it goes home.
export default function illusionLab(T, col) {
  const root = new T.Group(), body = new T.Group(), mats = [];
  const N = 6, S = 0.8 / N, PX = 32, TEX = N * PX;      // tile size in units; texture 192 × 192
  const VIOLET = new T.Color(col || '#7a2fd0');
  // the page's light: sun 2 + sky 1 on a level surface, reflectance 3/4 and 1/4, exposure 0.36
  const enc = v => { v = Math.max(0, Math.min(1, v)); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); };
  const SUN = 2, SKY = 1, EXP = 0.36, CYL = { x: 1.55, z: -0.5, r: 1.0, h: 2.6 }, A = [-1.5, 1.5], B = [-0.5, -0.5], DEST = [-0.5, 1.5];
  const grey = enc(0.75 * SKY * EXP);                    // 142: B in shade, and A in sun
  // board picture: shadow of the cylinder = its base disc swept away from the sun
  const cv = document.createElement('canvas'); cv.width = cv.height = TEX;
  const g = cv.getContext('2d'), im = g.createImageData(TEX, TEX), d = im.data;
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.magFilter = T.LinearFilter; tex.minFilter = T.LinearMipmapLinearFilter; tex.anisotropy = 4;
  function paint(az, hole) {
    const el = 32 * Math.PI / 180, len = CYL.h / Math.tan(el), dx = -Math.cos(az), dz = -Math.sin(az);
    for (let j = 0; j < TEX; j++) for (let i = 0; i < TEX; i++) {
      const x = -3 + (i + 0.5) / PX, z = -3 + (j + 0.5) / PX;
      const tx = Math.floor(x + 3), tz = Math.floor(z + 3), light = ((tx + tz) & 1) === 0;
      // distance from (x, z) to the segment from the cylinder's centre along the shadow
      const px = x - CYL.x, pz = z - CYL.z, t = Math.max(0, Math.min(len, px * dx + pz * dz));
      const q = Math.hypot(px - t * dx, pz - t * dz) - CYL.r;
      const vis = Math.max(0, Math.min(1, 0.5 + q / (0.06 + 0.03 * t)));
      let v = enc((light ? 0.75 : 0.25) * (SUN * vis + SKY) * EXP);
      if (hole && tx === B[0] + 2.5 && tz === B[1] + 2.5) v = (x - tx + 3 < 0.06 || z - tz + 3 < 0.06) ? 38 : 64;   // the empty slot
      const o = (j * TEX + i) * 4; d[o] = d[o + 1] = d[o + 2] = v; d[o + 3] = 255;
    }
    g.putImageData(im, 0, 0); tex.needsUpdate = true;
  }
  // ---- board: picture on top, dark edges
  const topMat = new T.MeshBasicMaterial({ map: tex, toneMapped: false }); mats.push(topMat);
  const sideMat = new T.MeshStandardMaterial({ color: 0x3a342c, roughness: .7, metalness: .05 }); mats.push(sideMat);
  const board = new T.Mesh(new T.BoxGeometry(0.8, 0.04, 0.8), [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
  board.position.y = -0.02; body.add(board);
  // ---- the cylinder, violet glaze
  const glaze = new T.MeshStandardMaterial({ color: VIOLET, roughness: .45, metalness: .0, emissive: VIOLET, emissiveIntensity: .04 }); mats.push(glaze);
  const cyl = new T.Mesh(new T.CylinderGeometry(CYL.r * S, CYL.r * S, CYL.h * S, 40), glaze);
  cyl.position.set(CYL.x * S, CYL.h * S / 2, CYL.z * S); body.add(cyl);
  // ---- tile B, a thin slab that leaves the board; its face keeps the grey it had in the shadow
  const faceMat = new T.MeshBasicMaterial({ color: new T.Color().setRGB(grey / 255, grey / 255, grey / 255, T.SRGBColorSpace), toneMapped: false }); mats.push(faceMat);
  const edgeMat = new T.MeshStandardMaterial({ color: 0x5a5248, roughness: .8 }); mats.push(edgeMat);
  const tile = new T.Mesh(new T.BoxGeometry(S * 0.98, 0.012, S * 0.98), [edgeMat, edgeMat, faceMat, edgeMat, edgeMat, edgeMat]);
  body.add(tile);
  // a thin violet ring around A and B while they sit together
  const ringMat = new T.MeshBasicMaterial({ color: VIOLET, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }); mats.push(ringMat);
  const frame = new T.Mesh(new T.RingGeometry(S * 1.02, S * 1.1, 4, 1, Math.PI / 4), ringMat);
  frame.rotation.x = -Math.PI / 2; frame.scale.set(1.42, 0.71, 1); body.add(frame);

  body.rotation.x = 0.5; body.scale.setScalar(0.8); root.add(body); root.position.set(0, -0.2, 0.1);
  const W = (p, y = 0) => new T.Vector3(p[0] * S, y, p[1] * S);
  const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  // ---- 12 s loop: rest, lift, glide, land beside A, hold, return
  const TC = 12;
  let clock = 6.5, lastHole = null;
  function show() {
    const t = clock % TC;
    const up = ease((t - 1.5) / 1.0) * (1 - ease((t - 10.2) / 1.0));
    const across = ease((t - 2.6) / 1.8) * (1 - ease((t - 8.4) / 1.8));
    const down = ease((t - 4.5) / 0.7) * (1 - ease((t - 7.6) / 0.7));
    const p = [B[0] + (DEST[0] - B[0]) * across, B[1] + (DEST[1] - B[1]) * across];
    const y = 0.006 + 0.16 * up - 0.145 * down;
    tile.position.copy(W(p, y)); tile.rotation.y = 0.0;
    ringMat.opacity = 0.9 * ease((t - 5.0) / 0.5) * (1 - ease((t - 7.4) / 0.4));
    frame.position.copy(W([(A[0] + DEST[0]) / 2, A[1]], 0.003));
    const hole = up > 0.02;
    if (hole !== lastHole) { paint(0, hole); lastHole = hole; }
    body.rotation.y = -0.5 + 0.12 * Math.sin(clock * 2 * Math.PI / 24);
  }
  show();
  function tick(t, dt) { clock += Math.min(.05, Math.max(0, dt || 0)); show(); }
  return { obj: root, mats, tick };
}

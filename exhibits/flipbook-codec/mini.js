// Curio mini exhibit for the 3D hall: default export (THREE, colour) -> {obj, mats, tick(T,dt,h)}.
// obj fits a ~0.9-unit cube centred at the origin; mats are the parts that glow when the case is hovered;
// tick is skipped under prefers-reduced-motion, so the first pose must read well on its own.
// Flipbook Codec: a taped pencil flipbook leaning on a little easel, its pages riffling up from the corner, a vermilion kite on every page
export default function flipbookCodec(T, col) {
  const obj = new T.Group(), mats = [];
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .8, metalness: 0, ...o });
  const W = 0.62, D = 0.465, TH = 0.07;
  // the page drawing, shared by every page
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 192;
  const g = cv.getContext('2d');
  g.fillStyle = '#f7f1e3'; g.fillRect(0, 0, 256, 192);
  g.strokeStyle = '#2a2723'; g.lineWidth = 2; g.lineCap = 'round';
  const line = pts => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const hill = (y0, a, f, ph) => { const p = []; for (let x = 0; x <= 256; x += 8) p.push([x, y0 + a * Math.sin(x / f + ph)]); return p; };
  line(hill(132, 7, 30, 1)); line(hill(160, 9, 40, 2.2));
  g.lineWidth = 1; for (let x = -40; x < 256; x += 9) line([[x, 192], [x + 40, 150]]);
  g.fillStyle = '#f7f1e3'; g.beginPath(); g.moveTo(0, 0); hill(160, 9, 40, 2.2).forEach(([x, y]) => g.lineTo(x, y - 1)); g.lineTo(256, 0); g.closePath(); g.fill();
  g.lineWidth = 2; line(hill(160, 9, 40, 2.2));
  g.beginPath(); g.arc(208, 38, 14, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 10; i++) { const t = i / 10 * Math.PI * 2; line([[208 + 20 * Math.cos(t), 38 + 20 * Math.sin(t)], [208 + 28 * Math.cos(t), 38 + 28 * Math.sin(t)]]); }
  g.fillStyle = '#dd4326'; g.beginPath(); g.moveTo(112, 30); g.lineTo(134, 58); g.lineTo(112, 98); g.lineTo(90, 58); g.closePath(); g.fill(); g.stroke();
  line([[112, 30], [112, 98]]); line([[90, 58], [134, 58]]);
  g.lineWidth = 1.5; const tail = []; for (let i = 0; i <= 12; i++) tail.push([112 + 10 * Math.sin(i * .9), 98 + i * 4.5]); line(tail);
  line([[112, 98], [30, 150]]);
  const tex = new T.CanvasTexture(cv); if ('colorSpace' in tex) tex.colorSpace = T.SRGBColorSpace;
  const pageM = M(0x8e877b, { map: tex, emissive: new T.Color(0x4a4640), emissiveMap: tex, emissiveIntensity: .18, side: T.DoubleSide, roughness: .9 });
  mats.push(pageM);
  const book = new T.Group();
  // page block and the taped spine on the left
  const block = new T.Mesh(new T.BoxGeometry(W, TH, D), M(0x8c8578, { roughness: .95 }));
  block.position.y = TH / 2; book.add(block);
  const tape = new T.Mesh(new T.BoxGeometry(0.07, TH + 0.012, D + 0.012), M(0x2b2722, { roughness: .7 }));
  tape.position.set(-W / 2 + 0.03, TH / 2, 0); book.add(tape);
  for (const z of [-D * 0.33, D * 0.33]) { const s = new T.Mesh(new T.BoxGeometry(0.012, 0.004, 0.05), M(0xb9b4aa, { metalness: .6, roughness: .35 })); s.position.set(-W / 2 + 0.04, TH + 0.008, z); book.add(s); }
  // the top page, flat
  const top = new T.Mesh(new T.PlaneGeometry(W - 0.07, D), pageM); top.rotation.x = -Math.PI / 2; top.position.set(0.035, TH + 0.002, 0); book.add(top);
  // riffling pages: bent strips hinged at the spine, lifted from the free edge
  const SEG = 18, pages = [];
  for (let i = 0; i < 5; i++) {
    const geo = new T.PlaneGeometry(W - 0.07, D, SEG, 1); geo.rotateX(-Math.PI / 2);
    const m = new T.Mesh(geo, pageM); m.position.set(-W / 2 + 0.07, TH + 0.004 + i * 0.002, 0); book.add(m);
    pages.push({ m, geo, base: Float32Array.from(geo.attributes.position.array), ph: i / 5 });
  }
  const L = W - 0.07;
  function bend(p, lift) {
    const a = p.geo.attributes.position, b = p.base;
    for (let v = 0; v < a.count; v++) {
      const s = b[3 * v] + L / 2; // arc length from the spine
      // curl: the page stays flat near the spine and bends up towards the free edge
      const u = s / L;
      // integrate the bent strip at this arc length
      let x = 0, y = 0; const n = 8; for (let k = 0; k < n; k++) { const uu = (k + .5) / n * u, f = lift * uu * uu * 1.6; x += Math.cos(f) * s / n; y += Math.sin(f) * s / n; }
      a.array[3 * v] = x; a.array[3 * v + 1] = y; a.array[3 * v + 2] = b[3 * v + 2];
    }
    a.needsUpdate = true; p.geo.computeVertexNormals();
  }
  function pose(t) { pages.forEach(p => { const q = (t * 0.55 + p.ph) % 1; bend(p, 1.25 * Math.max(0, Math.sin(q * Math.PI)) ** 1.5); }); }
  pose(0.37);
  // a little easel behind so the book leans toward the visitor
  const easel = new T.Mesh(new T.BoxGeometry(0.5, 0.018, 0.2), M(0x8a8478, { roughness: .7 }));
  easel.position.set(0, -0.01, -0.12); book.add(easel);
  book.rotation.x = 0.5; book.position.set(0.02, -0.36, 0.06);
  book.scale.setScalar(0.98);
  obj.add(book);
  return { obj, mats, tick(time) { pose(0.37 + time); } };
}

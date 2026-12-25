// Curio mini exhibit for the hall: default export (THREE, colour) -> {obj, mats, tick}.
// Code Tree: a table-top mobile. Nine common pieces of English, joined two lightest at a time (Huffman's rule) from
// their counts in one English text, so common letters hang high. Each beam pivots where it balances. Three paper tapes
// lie at the foot: Morse, Braille and the mobile's own, cut to the lengths the same telegram needs.
export default function codeTree(T, col) {
  const root = new T.Group(), body = new T.Group(), mats = [], WALL = new T.Color(col || '#90c488');
  const std = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .75, metalness: 0, ...o });
  const ink = std(0x14110d, { roughness: .55 }), base = std(WALL.clone().multiplyScalar(.4), { emissive: WALL, emissiveIntensity: .06 });
  const PAINT = { ink: ['#17130e', '#fffaf0'], tang: ['#ff6a13', '#17130e'], paper: ['#e9e2d0', '#17130e'], cobalt: ['#2743d9', '#fffaf0'], lemon: ['#f2c91c', '#17130e'], pink: ['#f58ab4', '#17130e'] };
  const LET = [['_', 1722, 'ink'], ['E', 1078, 'tang'], ['T', 803, 'paper'], ['N', 714, 'cobalt'], ['O', 706, 'tang'], ['A', 705, 'tang'], ['I', 698, 'pink'], ['R', 609, 'ink'], ['S', 465, 'lemon']];
  // ---- the tree
  let q = LET.map(([ch, w, c]) => ({ ch, w, c, r: .052 * Math.sqrt(w / 1722) + .012 }));
  while (q.length > 1) { q.sort((a, b) => a.w - b.w); const [a, b] = q.splice(0, 2); q.push({ w: a.w + b.w, kids: q.length % 2 ? [a, b] : [b, a] }); }
  // ---- a disc with its letter cut from paper, readable from both sides
  const face = n => { const s = 128, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'), [bg, fg] = PAINT[n.c]; if (!g || !g.fillText) return null; g.fillStyle = bg; g.fillRect(0, 0, s, s); g.fillStyle = g.strokeStyle = fg;
    if (n.ch === '_') { g.lineWidth = 11; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(36, 58); g.lineTo(36, 80); g.lineTo(92, 80); g.lineTo(92, 58); g.stroke(); } else { g.font = "900 92px 'Londrina Solid', Impact, 'Arial Black', sans-serif"; g.textAlign = 'center'; g.fillText(n.ch, 64, 97); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const rod = (len, r = .0016) => new T.Mesh(new T.CylinderGeometry(r, r, len, 6), ink), DY = .046, beams = [], discs = [];
  function measure(n) { if (!n.kids) return [n.r, n.r]; const [L, R] = n.kids, a = measure(L), b = measure(R), B = Math.max(.07, a[1] + b[0] + .006); n.arm = [B * R.w / n.w, B * L.w / n.w]; return [n.arm[0] + a[0], n.arm[1] + b[1]]; }
  function build(n, d) {                                // returns a group whose origin is the point it hangs from
    const g = new T.Group();
    if (!n.kids) { const s = .016, line = rod(s); line.position.y = -s / 2; g.add(line); const map = face(n), side = std(PAINT[n.c][0]), lit = std(0xc4c0b8, map ? { map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .1 } : { color: PAINT[n.c][0] }); mats.push(lit);
      const m = new T.Mesh(new T.CylinderGeometry(n.r, n.r, .004, 40), [side, lit, lit]); m.rotation.set(Math.PI / 2, Math.PI / 2, 0); const h = new T.Group(); h.position.y = -s - n.r; h.add(m); g.add(h); discs.push({ g: h, p: n.w % 7, a: .35 }); return g; }
    const bar = rod(n.arm[0] + n.arm[1], .0021); bar.rotation.z = Math.PI / 2; bar.position.x = (n.arm[1] - n.arm[0]) / 2; g.add(bar);
    const knob = new T.Mesh(new T.SphereGeometry(.0042, 10, 8), ink); g.add(knob);
    n.kids.forEach((k, i) => { const x = i ? n.arm[1] : -n.arm[0], end = new T.Mesh(new T.SphereGeometry(.0038, 8, 6), ink); end.position.x = x; g.add(end); const c = build(k, d + 1), y = k.kids ? DY : 0; if (y) { const s = rod(y); s.position.set(x, -y / 2, 0); g.add(s); } c.position.set(x, -y, 0); g.add(c); beams.push({ parent: g, child: c }); });
    g.userData = { p: (n.w % 97) / 15, w: .25 + (n.w % 13) / 60, a: d ? .34 : .2 }; spin.push(g); return g;
  }
  const spin = [], w = measure(q[0]), tree = build(q[0], 0); tree.position.set((w[0] - w[1]) / 2 * .8, .2, 0);
  // ---- the stand: a round foot and one bent wire
  const foot = new T.Mesh(new T.CylinderGeometry(.36, .37, .022, 64), base); foot.position.y = -.2; body.add(foot);
  const X = tree.position.x, curve = new T.CatmullRomCurve3([[-.02, -.19, -.2], [-.03, .02, -.205], [-.02, .19, -.17], [X * .6, .248, -.07], [X, .245, 0]].map(p => new T.Vector3(...p)));
  const hoop = new T.Mesh(new T.TubeGeometry(curve, 60, .0042, 8), ink); body.add(hoop); const hang = rod(.045); hang.position.set(X, .2225, 0); body.add(hang, tree);
  // ---- three tapes on a leaning board, 189 : 126 : 94 ticks
  const board = new T.Group(), back = new T.Mesh(new T.BoxGeometry(.54, .15, .01), base); board.add(back); board.position.set(0, -.146, .22); board.rotation.x = -.62; board.scale.setScalar(.86); body.add(board);
  [[189, 'paper'], [126, 'pink'], [94, 'tang']].forEach(([n, c], i) => {
    const L = n * .00268, m = std(PAINT[c][0], { emissive: PAINT[c][0], emissiveIntensity: .12 }); m.color.multiplyScalar(.6); mats.push(m); const strip = new T.Mesh(new T.BoxGeometry(L, .036, .003), m), y = .046 - i * .046, x0 = -.253; strip.position.set(x0 + L / 2, y, .0065); board.add(strip);
    const N = Math.floor(n / 4), pips = new T.InstancedMesh(new T.BoxGeometry(.0044, .016, .003), ink, N), M = new T.Matrix4(); let k = 0; for (let j = 0; j < N; j++) if ((Math.imul(j + 3 + i * 31, 0x9e3779b1) >>> 0) % 5 > 1) pips.setMatrixAt(k++, M.makeTranslation(x0 + .01 + j * (L - .02) / N, y, .0072)); pips.count = k; pips.frustumCulled = false; board.add(pips); });
  body.scale.setScalar(.96); body.position.set(0, .0, .02); root.add(body);
  let clock = 3; const pose = () => { for (const g of spin) g.rotation.y = g.userData.a * Math.sin(clock * g.userData.w * 2 + g.userData.p) - (g.parent && g.parent.userData.a ? g.parent.rotation.y * .9 : 0); for (const d of discs) { let y = 0; for (let g = d.g.parent; g && g !== tree.parent; g = g.parent) y += g.rotation.y; d.g.rotation.y = -y + d.a * Math.sin(clock * .8 + d.p); } }; pose();
  return { obj: root, mats, tick(t, dt) { clock += Math.min(.05, Math.max(0, dt || 0)); pose(); } };
}

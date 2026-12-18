// Curio mini exhibit for the hall: default export (THREE, colour) -> {obj, mats, tick}.
// Pacemaker Wave: a card of ECG paper holding a sheet of heart muscle with a pacemaker lead in it.
// Two spiral waves turn in the sheet: they start from a snapshot of the page's own spiral and keep
// running on the same Aliev–Panfilov equations (here on a 48×27 grid). The strip along the front
// writes their ECG; the pacemaker senses every beat and stays quiet. Shown at half speed.
export default function pacemakerWave(T, col) {
  const root = new T.Group(), body = new T.Group(), mats = [];
  // ---- the sheet: Aliev–Panfilov, k=8 a=.15 eps0=.002 mu1=.2 mu2=.3, 1 tu = 12.9 ms
  const NX = 48, NY = 27, N = NX * NY, DX = .75, DT = .08, K = 8, A = .15, E0 = .002, MU1 = .2, MU2 = .3, INVL = 1 / (6 * DX * DX);
  const SNAP = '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';
  const raw = atob(SNAP);
  let u = new Float64Array(N), v = new Float64Array(N), un = new Float64Array(N), vn = new Float64Array(N);
  const reset = () => { for (let i = 0; i < N; i++) { u[i] = raw.charCodeAt(i) / 255 * 1.1 - .05; v[i] = raw.charCodeAt(N + i) / 255 * 3; } };
  reset();
  const nb = new Int32Array(N * 8), OFF = [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]];
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) OFF.forEach(([a, b], k) => { nb[(y * NX + x) * 8 + k] = Math.min(NY - 1, Math.max(0, y + b)) * NX + Math.min(NX - 1, Math.max(0, x + a)); });
  const g = new Float64Array(N);       // 1/r to the ECG electrode, 1.5 cm above the sheet
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const X = (x + .5) * DX - 30.5, Y = (y + .5) * DX - 4.5; g[y * NX + x] = 1 / Math.sqrt(X * X + Y * Y + 9); }
  let quiet = 0;
  function step() {
    let ex = 0;
    for (let i = 0; i < N; i++) {
      const o = i * 8, c = u[i], w = v[i];
      const lap = (4 * (u[nb[o]] + u[nb[o + 1]] + u[nb[o + 2]] + u[nb[o + 3]]) + u[nb[o + 4]] + u[nb[o + 5]] + u[nb[o + 6]] + u[nb[o + 7]] - 20 * c) * INVL;
      un[i] = c + DT * (lap - K * c * (c - A) * (c - 1) - c * w);
      vn[i] = w + DT * (E0 + MU1 * w / (c + MU2)) * (-w - K * c * (c - A - 1));
      ex += c > .5;
    }
    let t = u; u = un; un = t; t = v; v = vn; vn = t;
    quiet = ex ? 0 : quiet + 1;
    if (quiet * DT * 12.9 > 1500) { reset(); quiet = 0; }   // if the spirals ever die out, start them again
  }
  function phi() { let s = 0; for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = y * NX + x; if (x < NX - 1) s += (u[i + 1] - u[i]) * (g[i + 1] - g[i]); if (y < NY - 1) s += (u[i + NX] - u[i]) * (g[i + NX] - g[i]); } return -s; }

  // ---- textures
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const TW = 192, TH = 108, sc = cv(TW, TH), sx = sc.getContext('2d'), img = sx.createImageData(TW, TH), px = img.data;
  const gc = cv(TW, TH), gx2 = gc.getContext('2d'), gimg = gx2.createImageData(TW, TH), gp = gimg.data;   // glow: only the excited muscle
  const sheetTex = tex(sc), glowTex = tex(gc);
  const mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function paintSheet() {
    for (let py = 0; py < TH; py++) {
      const gy = (py + .5) / TH * NY - .5, y0 = Math.max(0, Math.min(NY - 2, Math.floor(gy))), fy = Math.min(1, Math.max(0, gy - y0));
      for (let qx = 0; qx < TW; qx++) {
        const gx = (qx + .5) / TW * NX - .5, x0 = Math.max(0, Math.min(NX - 2, Math.floor(gx))), fx = Math.min(1, Math.max(0, gx - x0));
        const i = y0 * NX + x0;
        const U = mix(mix(u[i], u[i + 1], fx), mix(u[i + NX], u[i + NX + 1], fx), fy), V = mix(mix(v[i], v[i + 1], fx), mix(v[i + NX], v[i + NX + 1], fx), fy);
        const e = ss(.06, .62, U), d = ss(.86, 1, U) * .55;
        let r = mix(mix(232, 176, e), 107, d), gg = mix(mix(186, 19, e), 8, d), b = mix(mix(176, 41, e), 23, d);
        const ref = ss(.22, 1.1, V) * (1 - ss(.35, .55, U)) * (((qx + py) % 6) < 2 ? .7 : .12);   // hatched while refractory
        r = mix(r, 179, ref); gg = mix(gg, 41, ref); b = mix(b, 59, ref);
        const ink = Math.min(1, Math.max(0, 1.25 - Math.abs(U - .5) / .16)) * (1 - ss(.25, .6, V));            // the leading edge in ink
        r = mix(r, 28, ink); gg = mix(gg, 13, ink); b = mix(b, 15, ink);
        const o = (py * TW + qx) * 4; px[o] = r; px[o + 1] = gg; px[o + 2] = b; px[o + 3] = 255;
        const gl = e * (1 - ink); gp[o] = 205 * gl; gp[o + 1] = 26 * gl; gp[o + 2] = 52 * gl; gp[o + 3] = 255;
      }
    }
    sx.putImageData(img, 0, 0); gx2.putImageData(gimg, 0, 0); sheetTex.needsUpdate = true; glowTex.needsUpdate = true;
  }
  // ECG paper for the card and the strip
  const paper = (c, step) => { const x = c.getContext('2d'); x.fillStyle = '#fbefe9'; x.fillRect(0, 0, c.width, c.height);
    for (let k = 0; k <= c.width; k += step) { x.fillStyle = k % (step * 5) ? 'rgba(214,120,120,.28)' : 'rgba(196,70,80,.55)'; x.fillRect(k, 0, 1, c.height); }
    for (let k = 0; k <= c.height; k += step) { x.fillStyle = k % (step * 5) ? 'rgba(214,120,120,.28)' : 'rgba(196,70,80,.55)'; x.fillRect(0, k, c.width, 1); }
    return x; };
  const cardC = cv(512, 400); paper(cardC, 8);
  const EW = 512, EH = 72, ec = cv(EW, EH), ex = ec.getContext('2d'), bg = cv(EW, EH); paper(bg, 6);
  ex.drawImage(bg, 0, 0);
  const ecgTex = tex(ec);
  const SWEEP = 3000;                  // ms of heart time across the strip
  let tms = 0, lastX = -1, lastY = EH / 2, acc = 0, sampleAcc = 0;
  function writeEcg() {
    const x = (tms % SWEEP) / SWEEP * EW, y = EH / 2 - phi() / .55 * (EH * .42);
    if (lastX >= 0 && x >= lastX) {
      ex.drawImage(bg, Math.floor(x) + 1, 0, 10, EH, Math.floor(x) + 1, 0, 10, EH);      // erase ahead, like a monitor
      ex.strokeStyle = '#1d1416'; ex.lineWidth = 1.6; ex.lineJoin = 'round'; ex.beginPath(); ex.moveTo(lastX, lastY); ex.lineTo(x, y); ex.stroke();
    } else ex.drawImage(bg, 0, 0, 10, EH, 0, 0, 10, EH);
    lastX = x; lastY = y; ecgTex.needsUpdate = true;
  }
  function advance(ms) {                // heart milliseconds
    acc += ms / 12.9 / DT;
    while (acc >= 1) { acc -= 1; step(); tms += DT * 12.9; sampleAcc += 1; if (sampleAcc >= 3) { sampleAcc = 0; writeEcg(); } }
  }

  // ---- the object: a tilted card of ECG paper, the sheet, the pacemaker and its lead, the strip
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .7, metalness: 0, ...o });
  const card = new T.Mesh(new T.BoxGeometry(.9, .022, .7), [M(0x6e6460), M(0x6e6460), M(0x5f5855, { map: tex(cardC) }), M(0x5a504c), M(0x6e6460), M(0x6e6460)]);
  card.position.y = -.011; body.add(card);
  const SW = .72, SH = SW * 9 / 16, SZ = -.04;
  const frame = new T.Mesh(new T.BoxGeometry(SW + .018, .012, SH + .018), M(0x1d1416, { roughness: .5 }));
  frame.position.set(0, .006, SZ); body.add(frame);
  const sheetMat = new T.MeshStandardMaterial({ map: sheetTex, color: 0x7a6f6d, roughness: .62, metalness: 0, emissive: 0xffffff, emissiveMap: glowTex, emissiveIntensity: .35 });
  mats.push(sheetMat);
  const sheet = new T.Mesh(new T.PlaneGeometry(SW, SH), sheetMat);
  sheet.rotation.x = -Math.PI / 2; sheet.position.set(0, .0125, SZ); body.add(sheet);
  const stripMat = new T.MeshStandardMaterial({ map: ecgTex, color: 0x7a716e, roughness: .75, metalness: 0 });
  const strip = new T.Mesh(new T.PlaneGeometry(SW, SW * EH / EW), stripMat);
  strip.rotation.x = -Math.PI / 2; strip.position.set(0, .002, .25); body.add(strip);
  // pacemaker: a titanium can with a clear header, at the back-left corner of the card
  const ti = M(0x60656b, { roughness: .42, metalness: .75 });
  const can = new T.Mesh(new T.SphereGeometry(.1, 40, 20), ti);
  can.scale.set(1, .2, .72); can.position.set(-.29, .02, -.315); body.add(can);
  const header = new T.Mesh(new T.BoxGeometry(.07, .03, .05), M(0xd8e2e6, { roughness: .15, transparent: true, opacity: .8 }));
  header.position.set(-.2, .022, -.3); body.add(header);
  const leadMat = M(0x2a1f22, { roughness: .45 });
  const tipP = new T.Vector3(0, .013, SZ);
  const path = new T.CatmullRomCurve3([new T.Vector3(-.17, .024, -.3), new T.Vector3(-.1, .075, -.3), new T.Vector3(-.02, .11, -.2), new T.Vector3(0, .07, -.09), tipP.clone().add(new T.Vector3(0, .012, 0))]);
  body.add(new T.Mesh(new T.TubeGeometry(path, 48, .0065, 10, false), leadMat));
  const ring = new T.Mesh(new T.TorusGeometry(.016, .0045, 10, 32), ti);
  ring.rotation.x = Math.PI / 2; ring.position.copy(tipP).add(new T.Vector3(0, .003, 0)); body.add(ring);
  const dot = new T.Mesh(new T.CylinderGeometry(.008, .008, .006, 20), M(0x1d1416));
  dot.position.copy(tipP).add(new T.Vector3(0, .003, 0)); body.add(dot);
  // ECG electrode: a crossed disc where the page puts it
  const eMat = M(0x1d1416, { roughness: .5 });
  const ePos = new T.Vector3(-SW / 2 + 30.5 / 36 * SW, .014, SZ - SH / 2 + 4.5 / 20.25 * SH);
  const eRing = new T.Mesh(new T.TorusGeometry(.017, .003, 8, 32), eMat); eRing.rotation.x = Math.PI / 2; eRing.position.copy(ePos); body.add(eRing);
  for (const r of [0, Math.PI / 2]) { const bar = new T.Mesh(new T.BoxGeometry(.022, .003, .003), eMat); bar.rotation.y = r; bar.position.copy(ePos); body.add(bar); }

  body.rotation.x = .6; root.add(body); root.position.set(0, -.15, .1); root.scale.setScalar(.98);
  advance(2400); paintSheet();
  let frameN = 0;
  function tick(t, dt) {
    advance(Math.min(.05, Math.max(0, dt || 0)) * 1000 * .5);
    if ((frameN++ & 1) === 0) paintSheet();
  }
  return { obj: root, mats, tick };
}

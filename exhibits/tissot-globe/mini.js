// Tissot Globe — mini exhibit: a desk globe and the Mercator chart peeled off it.
// Both carry the same pink Tissot circles (5° radius, every 30°): equal on the
// globe, swelling as sec(lat) on the chart. Land is a 2° mask of the page's own
// Natural Earth countries; circles are exact small circles, shaded per pixel.
export default function tissotGlobe(T, col) {
  const obj = new T.Group(), all = new T.Group();
  all.position.y = -0.1; obj.add(all);                       // stand the foot near the plinth
  const D = Math.PI / 180, R5 = 5, YMAX = Math.log(Math.tan(Math.PI / 4 + 40 * D));   // chart cut at ±80°
  const bits = Uint8Array.from(atob('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOh/gP8HAAAAAAAAAAAAAAAAAAAAAAD8/////w8AIAAEAAAHAAAAAAAAAABArP/9//8PAPACAAAA4AMAAAAAAAAA4AjNh////wAABgAACADgAwAAAAAAAABwUR8A/v8PAAAAABwA/n8AOAAAAAAA8LfvB8D/fwAAAAAwIPz//wMDAADAAwD70/4H/P8HAAAcAAP//////z8AgP///z+78YD/PwAA/B+Q/////////7/w/////x9++B8AAOD/9///////////zv////+/6QE/gAcA3+///////////w/x/////xgc4AEAAP7+////////////gP////8HeAAcAADw5////////////ADgBf//f4AvAAAAAH78/////////0QAACyA//8/+AcAAIDB4/////////8ADwAAAPD//9//AQAAHFT/////////A3AAAAAA/P///T8AAGD3//////////8DAwAAAMD/////AwAA8P//////////PwAAAAAA8P///2UAAAD///////////8CAAAAAAD///8/AAAA4P//////////JwAAAAAA8P///wcAAAD+/uX7/////z8AAAAAAAD///8HAAAA/NkPPP//////MQAAAAAA8P//PwAAAOBH//7n/////wcBAAAAAAD///8BAAAAPgT7f/7///8xEAAAAAAA4P//DwAAAMB5IP//////f8YBAAAAAAD8//8AAAAA+AcA//////8jDwAAAAAAgP//AwAAAMD/Afj/////fxgAAAAAAADw/z8AAAAA/n////////8HAAAAAAAAAPwDAwAAAOD////7////fwAAAAAAAACgPyAAAACA//9/f/7///8DAAAAAAAAAPQBAAAAAPz///8v////PwAAAAAAAAAAHiAAAADA/////g////8EAAAAAAAAAOAjCAAAAP7//9//4D//AAAAAAAAAAAAPAMOAADA/////Qf84BcAAAAAAAAAAAA/AAAAAPz//78fwAf+QAAAAAAAAAAAAA8AAADg////+wA4gB8EAAAAAAAAAADgAAAAAP7///8BgAP4gQAAAAAAAAAAAAgbAADA////7wAwgAwAAAAAAAAAAAAA/w8AAPj///8HAAUIAAEAAAAAAAAAAID/AQAA////fwBAAAERAAAAAAAAAAAA+P8AAODj//8DAAA0OAAAAAAAAAAAAID/HwAAAPj/HwAAgMIBAAAAAAAAAAAA/P8BAADA//8AAAA43wQAAAAAAAAAAMD/fwAAAPz/BwAAAOMFAQAAAAAAAAAA/P8/AACA/z8AAABgTvABAAAAAAAAAOD//w8AAPD/AwAAAAQIfAIAAAAAAAAA/P//AQAA/z8AAACAA4APAAAAAAAAAMD//w8AAPD/AwAAAAACkEAAAAAAAAAA+P//AAAA/j8AAAAAAAAAAAAAAAAAAAD//wcAAPD/RwAAAACAIwAAAAAAAAAA8P9/AAAA/z8EAAAAAD8GAAAAAAAAAAD8/wcAAPD/cwAAAAD4fwCAAAAAAAAAgP8/AAAA/w8HAAAAgP8HAAAAAAAAAAD4/wMAAOD/MAAAAAD//wEBAAAAAAAAgP8fAAAA/g8DAAAA+P8fAAAAAAAAAAD8PwAAAOB/EAAAAID//wMAAAAAAAAAwP8DAAAA/gcAAAAA+P9/AAAAAAAAAAD8HwAAAMA/AAAAAID//wcAAAAAAAAAwP8BAAAA+AEAAAAA8P9/AAAAAAAAAAD8DwAAAIAPAAAAAAAf/gMAAAAAAAAAwH8AAAAAAAAAAAAAEIAfAAAAAAAAAAD+AwAAAAAAAAAAAAAA8AEgAAAAAAAA4A8AAAAAAAAAAAAAAAAAAAYAAAAAAAB+AAAAAAAAAAAAAAAAgAAwAAAAAAAA4AMAAAAAAAAAAAAAAAAIgAEAAAAAAAAeAAAAAAAAAAAAAAAAAAAMAAAAAAAA8AEAAAAAAAAAAAAAAAAAQAAAAAAAAAAPAAAAAAAAAAAAAAAAAAAAAAAAAAAA8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAD8APj///8HAAAAAAAAAAA0AAAAAADA/f/h/////x8AAAAAAAAA4AcAAID/////z///////fwAAAAAAmEf8AADA//////////////8HAAD+/////wMAAP7/////////////HwCA//////8HAMD///////////////8AAPP/////BwAO////////////////HwAA/v//////ePz//////////////z8AAOD/////////////////////////P/D/////////////////////////////////////////////////////////////////////////////////////////'), c => c.charCodeAt(0));
  const NX = 180, NY = 90;
  const cell = (i, j) => { i = ((i % NX) + NX) % NX; j = Math.max(0, Math.min(NY - 1, j)); const k = j * NX + i; return (bits[k >> 3] >> (k & 7)) & 1; };
  function land(lon, lat) {                       // bilinear 0..1 over the 2° grid (cell centres at odd degrees)
    const x = (lon + 179) / 2, y = (89 - lat) / 2, i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    return (cell(i, j) * (1 - fx) + cell(i + 1, j) * fx) * (1 - fy) + (cell(i, j + 1) * (1 - fx) + cell(i + 1, j + 1) * fx) * fy;
  }
  const sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function circleDist(lon, lat) {                 // angular distance (deg) to the nearest circle centre
    const la0 = Math.max(-60, Math.min(60, Math.round(lat / 30) * 30));
    if (Math.abs(lat - la0) > R5 + 2) return 99;
    const lo0 = Math.round((lon - 15) / 30) * 30 + 15;
    const p1 = lat * D, p2 = la0 * D, dl = (lon - lo0) * D;
    const h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
    return 2 * Math.asin(Math.min(1, Math.sqrt(h))) / D;
  }
  // colour of one map point; pxLon / pxLat = degrees per texture pixel (for constant-width lines)
  function shade(out, o, lon, lat, pxLon, pxLat, sea) {
    let r = sea[0], g = sea[1], b = sea[2];
    const v = land(lon, lat), a = sst(0.38, 0.62, v);
    r += (222 - r) * a; g += (203 - g) * a; b += (152 - b) * a;
    const gl = Math.min(Math.abs(((lon % 30) + 45) % 30 - 15) / pxLon, Math.abs(((lat % 30) + 45) % 30 - 15) / pxLat);
    const gq = 0.5 * (1 - sst(0.4, 1.3, gl));
    r += (70 - r) * gq; g += (92 - g) * gq; b += (104 - b) * gq;
    const c = 1 - sst(0.06, 0.16, Math.abs(v - 0.5));
    r += (36 - r) * c; g += (32 - g) * c; b += (30 - b) * c;
    const d = circleDist(lon, lat);
    if (d < R5 + 1) {
      const f = 0.46 * (1 - sst(R5 - 0.2, R5 + 0.2, d)), e = 1 - sst(0.25, 0.6, Math.abs(d - R5) / Math.max(pxLat, 0.35));
      r += (205 - r) * f; g += (40 - g) * f; b += (128 - b) * f;
      r += (140 - r) * e; g += (12 - g) * e; b += (80 - b) * e;
    }
    out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = 255;
  }
  function paint(w, h, fn) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const x = cv.getContext('2d'), im = x.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) fn(im.data, 4 * (j * w + i), i, j);
    x.putImageData(im, 0, 0);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace || tex.colorSpace; tex.anisotropy = 4;
    return tex;
  }
  const GW = 768, GH = 384, SEA_G = [190, 208, 208];
  const globeTex = paint(GW, GH, (o, k, i, j) => {
    const lon = -180 + 360 * (i + 0.5) / GW, lat = 90 - 180 * (j + 0.5) / GH;
    shade(o, k, lon, lat, 360 / GW, 180 / GH, SEA_G);
  });
  const CW = 512, CH = 400, M = 14, SEA_C = [238, 232, 214];
  const chartTex = paint(CW, CH, (o, k, i, j) => {
    const edge = Math.min(i, j, CW - 1 - i, CH - 1 - j);
    if (edge < M) { const ink = edge >= 6 && edge <= 8; o[k] = ink ? 40 : 238; o[k + 1] = ink ? 36 : 232; o[k + 2] = ink ? 32 : 214; o[k + 3] = 255; return; }
    const u = (i - M + 0.5) / (CW - 2 * M), y = YMAX * (1 - 2 * (j - M + 0.5) / (CH - 2 * M));
    const lon = -170 + 360 * u, lat = Math.atan(Math.sinh(y)) / D;
    const pxLat = (2 * YMAX / (CH - 2 * M)) * Math.cos(lat * D) / D;
    shade(o, k, ((lon + 540) % 360) - 180, lat, 360 / (CW - 2 * M), pxLat, SEA_C);
  });

  const ink = new T.MeshStandardMaterial({ color: 0x2b2723, roughness: 0.5, metalness: 0.35 });
  const base = new T.MeshStandardMaterial({ color: new T.Color(col).multiplyScalar(0.55), roughness: 0.6, metalness: 0.1 });

  // ---- the globe on its stand
  const rig = new T.Group(); rig.position.set(-0.2, 0, 0.02); all.add(rig);
  const TILT = 23.4 * D, RG = 0.17, RM = 0.185, CY = 0.0;
  const tiltG = new T.Group(); tiltG.position.y = CY; tiltG.rotation.z = -TILT; rig.add(tiltG);
  const spin = new T.Group(); tiltG.add(spin);
  const globe = new T.Mesh(new T.SphereGeometry(RG, 64, 32), new T.MeshStandardMaterial({ map: globeTex, roughness: 0.55, metalness: 0.0 }));
  spin.add(globe);
  const meridian = new T.Mesh(new T.TorusGeometry(RM, 0.0055, 8, 72, Math.PI), ink);
  meridian.rotation.z = Math.PI / 2; meridian.rotation.y = 0.5; tiltG.add(meridian);
  for (const s of [1, -1]) { const pin = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, RM - RG + 0.01, 8), ink); pin.position.y = s * (RG + RM) / 2; tiltG.add(pin); }
  const py = -RM * Math.cos(TILT) + CY, footY = -0.215;           // south pivot height, top of the foot
  const pillar = new T.Mesh(new T.CylinderGeometry(0.009, 0.013, py - footY, 12), ink);
  pillar.position.set(-RM * Math.sin(TILT), (py + footY) / 2, 0); rig.add(pillar);
  const foot = new T.Mesh(new T.CylinderGeometry(0.075, 0.09, 0.024, 40), base);
  foot.position.set(-RM * Math.sin(TILT), footY - 0.012, 0); rig.add(foot);

  // ---- the chart, its left edge still curling from the globe
  const card = new T.Group(); card.position.set(0.215, -0.03, -0.01); card.rotation.set(-0.2, -0.28, 0); all.add(card);
  const W = 0.4, H = W * (2 * YMAX) / (2 * Math.PI);
  const geo = new T.PlaneGeometry(W, H, 32, 1), pos = geo.attributes.position;
  for (let n = 0; n < pos.count; n++) {
    const x = pos.getX(n), u = (x + W / 2) / W;
    if (u < 0.2) { const s = (0.2 - u) / 0.2; pos.setZ(n, -0.06 * s * s); pos.setX(n, x + 0.012 * s * s); }
  }
  geo.computeVertexNormals();
  const sheet = new T.Mesh(geo, new T.MeshStandardMaterial({ map: chartTex, color: 0xe6e1d6, roughness: 0.85, metalness: 0.0, side: T.DoubleSide }));
  card.add(sheet);
  const ledge = new T.Mesh(new T.BoxGeometry(W * 0.92, 0.012, 0.05), base);
  ledge.position.set(0.01, -H / 2 - 0.004, 0.012); card.add(ledge);
  const strut = new T.Mesh(new T.BoxGeometry(0.012, H * 0.95, 0.008), ink);
  strut.position.set(0.02, -0.02, -0.055); strut.rotation.x = 0.32; card.add(strut);

  const PH = -1.75;
  function tick(t) { spin.rotation.y = PH + 0.22 * Math.sin(t * 0.35); }
  tick(0);
  return { obj, mats: [], tick };
}

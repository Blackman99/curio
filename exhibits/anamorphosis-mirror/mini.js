// Curio mini exhibit for the hall: default export (THREE, colour) -> {obj, mats, tick}.
// Cylinder Mirror: a sheet with a smeared eye and a chrome drum. The drum's shader follows each view ray
// down to the sheet, so the eye really is only in the mirror, and only from the visitor's side.
// Now and then the drum slides off its ring and the picture falls apart.
export default function cylinderMirror(T, col) {
  const root = new T.Group(), body = new T.Group(), mats = [], U = .00292;                  // hall units per millimetre
  const R = 33, H = 74, X0 = -128, X1 = 128, Z0 = -52, Z1 = 146, EYE = [0, 430, 505];       // sheet in mm: x right, z toward the visitor, y up
  const std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .8 }, o));
  const put = (g, m, x, y, z, p) => { const o = new T.Mesh(g, m); o.position.set(x * U, y * U, z * U); (p || body).add(o); return o; };
  // the upright picture, u and v from -1 to 1
  const C = { coral: [240, 80, 60], gold: [255, 181, 43], pink: [247, 163, 183], plum: [53, 25, 63], cream: [253, 243, 223], blue: [43, 79, 214], teal: [18, 149, 138], lime: [169, 207, 91] };
  function eye(u, v) {
    const r = Math.hypot(u, v), a = Math.atan2(v, u) / Math.PI / 2 + 1, up = .60 * (1 - (u / .92) ** 2), k = Math.abs(v) - up, edge = .07;
    if (k > edge) { const l = Math.abs((a * 24) % 1 - .5) * 2; if (l < .34 * (1 - (k - edge) / .34) && Math.abs(u) < .86) return C.plum; const f = (a * 11) % 1; return f < .34 ? C.coral : f < .62 ? C.gold : f < .84 ? C.coral : C.pink; }
    if (k > 0) return C.plum;
    if (Math.hypot(u + .13, v - .14) < .075) return C.cream;
    if (r < .2) return C.plum; if (r < .4) { const l = Math.abs((a * 18) % 1 - .5) * 2; return l < .75 * Math.sin((r - .2) / .2 * Math.PI) ? ((a * 18 | 0) % 2 ? C.gold : C.lime) : C.teal; } if (r < .46) return C.blue; return C.cream;
  }
  // which point of the drum sends (x, z) to the visitor's eye, and what the picture shows in that direction
  const AY = 17, HALF = 27.5, D = Math.hypot(EYE[1] - AY, EYE[2]), ny = (EYE[1] - AY) / D, nz = EYE[2] / D;
  function paint(x, z) {
    const rho = Math.hypot(x, z), d = EYE[2]; if (rho < R) return Math.abs(rho - R + 1.5) < 1.1 ? C.coral : C.cream; if (rho < R + 2.5) return C.cream;
    const phi = Math.atan2(Math.abs(x), z); let lo = Math.max(0, phi - Math.acos(R / rho)), hi = Math.min(phi, Math.acos(R / d)); if (lo > hi) return C.cream;
    for (let i = 0; i < 15; i++) { const m = (lo + hi) / 2; if (d * rho * Math.sin(phi - 2 * m) + R * d * Math.sin(m) - R * rho * Math.sin(phi - m) > 0) lo = m; else hi = m; }
    const qx = R * Math.sin(lo) * Math.sign(x), qz = R * Math.cos(lo), d1 = Math.hypot(qx, d - qz), d2 = Math.hypot(x - qx, z - qz), qy = EYE[1] * d2 / (d1 + d2);
    const dy = qy - EYE[1], dz = qz - EYE[2], t = -D / (dy * ny + dz * nz), u = qx * t / HALF, v = ((EYE[1] + dy * t - AY) * nz - (EYE[2] + dz * t) * ny) / HALF;
    return Math.abs(u) < 1 && v < .98 && qy > 3.5 && qy < H ? eye(u, v) : C.cream;
  }
  const W = 384, Q = Math.round(W * (Z1 - Z0) / (X1 - X0)), px = new Uint8Array(W * Q * 4);
  for (let j = 0; j < Q; j++) for (let i = 0; i < W; i++) { const c = paint(X0 + (i + .5) * (X1 - X0) / W, Z1 - (j + .5) * (Z1 - Z0) / Q), k = (j * W + i) * 4; px[k] = c[0]; px[k + 1] = c[1]; px[k + 2] = c[2]; px[k + 3] = 255; }
  const map = new T.DataTexture(px, W, Q); map.colorSpace = T.SRGBColorSpace; map.generateMipmaps = true; map.minFilter = T.LinearMipmapLinearFilter; map.magFilter = T.LinearFilter; map.anisotropy = 4; map.needsUpdate = true;
  // board and sheet
  put(new T.BoxGeometry((X1 - X0 + 26) * U, 9 * U, (Z1 - Z0 + 26) * U), std(0x2c1534), 0, -5.2, (Z0 + Z1) / 2);
  const sheet = put(new T.PlaneGeometry((X1 - X0) * U, (Z1 - Z0) * U), std(0x8f8b84, { map, roughness: .95 }), 0, 0, (Z0 + Z1) / 2); sheet.rotation.x = -Math.PI / 2;
  // pots of paint in the front corners
  for (const [x, z, c] of [[-110, 128, 0xf0503c], [-88, 135, 0x12958a], [110, 128, 0xffb52b], [88, 135, 0x2b4fd6]]) { put(new T.CylinderGeometry(9 * U, 8.4 * U, 14 * U, 28), std(0x8a837a), x, 7, z); const m = std(new T.Color(c).multiplyScalar(.45), { roughness: .5, emissive: c, emissiveIntensity: .05 }); mats.push(m); put(new T.CylinderGeometry(7.4 * U, 7.4 * U, .8 * U, 28), m, x, 14.1, z); }
  // the drum
  const drum = new T.Group(); body.add(drum);
  const chrome = new T.ShaderMaterial({
    uniforms: { map: { value: map }, at: { value: new T.Vector2() }, box: { value: new T.Vector4(X0 * U, Z0 * U, X1 * U, Z1 * U) }, R: { value: R * U }, lit: { value: 1.12 } },
    vertexShader: 'uniform vec2 at; varying vec3 p; varying vec3 eye; void main(){ p = position + vec3(at.x, 0., at.y); mat4 m = modelMatrix; m[3] -= m * vec4(at.x, 0., at.y, 0.); eye = (inverse(m) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D map; uniform vec2 at; uniform vec4 box; uniform float R, lit; varying vec3 p; varying vec3 eye; void main(){ vec2 n = normalize(p.xz - at); vec3 d = normalize(p - eye); float c = -dot(d.xz, n); d.xz += 2. * c * n; vec3 o = vec3(.05, .017, .06); if (d.y < -.02) { vec2 g = p.xz - d.xz * (p.y / d.y), q = vec2((g.x - box.x) / (box.z - box.x), (box.w - g.y) / (box.w - box.y)); vec3 s = texture2D(map, q).rgb * .60; vec2 e = smoothstep(vec2(0.), vec2(.012), q) * smoothstep(vec2(0.), vec2(.012), 1. - q); o = mix(o, s, e.x * e.y); } else o = mix(vec3(.10, .07, .12), vec3(.5, .45, .5), smoothstep(-.02, .7, d.y)); float a = atan(n.x, n.y); o = o * mix(.5, 1., smoothstep(0., .35, c)) * lit + vec3(.05) * exp(-pow((a + .75) / .05, 2.)) + vec3(.03) * exp(-pow((a - .6) / .035, 2.)) + .008; o *= mix(.45, 1., smoothstep(0., .02 * R / .096, p.y)); gl_FragColor = vec4(o, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
  });
  const wall = new T.CylinderGeometry(R * U, R * U, H * U, 72, 1, true); wall.translate(0, H * U / 2, 0); drum.add(new T.Mesh(wall, chrome));
  const steel = std(0xa9a8b4, { metalness: .9, roughness: .3, emissive: 0x9a9aa8, emissiveIntensity: .28 }); put(new T.CylinderGeometry(R * U, R * U, 1.4 * U, 72), steel, 0, H, 0, drum); put(new T.TorusGeometry((R - .7) * U, .8 * U, 10, 72), std(0xc4c2cc, { metalness: 1, roughness: .15 }), 0, H + .5, 0, drum).rotation.x = Math.PI / 2;
  const shade = new T.Mesh(new T.CircleGeometry(R * 1.45 * U, 48), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 q; void main(){ gl_FragColor = vec4(.03, .0, .04, .55 * smoothstep(1., .62, length(q))); }' })); shade.rotation.x = -Math.PI / 2; shade.position.y = .6 * U; drum.add(shade);
  body.rotation.x = .62; body.position.set(0, -.12, .04); body.scale.setScalar(.98); root.add(body);
  const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  let clock = 0;
  function show() { const t = clock % 16, k = ease((t - 7) / 1.8) - ease((t - 11.2) / 1.8), x = 62 * k * U, z = (52 * k + 14 * Math.sin(Math.PI * k)) * U; drum.position.set(x, 0, z); chrome.uniforms.at.value.set(x, z); }
  show();
  return { obj: root, mats, tick(t, dt) { clock += Math.min(.05, Math.max(0, dt || 0)); show(); } };
}

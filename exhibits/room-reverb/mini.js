// Curio mini exhibit for the hall: default export (THREE, colour) -> {obj, mats, tick}.
// Slow Clap: a table-top oval room. One clap leaves the hands at one focus; the glowing line is the front of the sound,
// 240 straight paths followed off the wall. Every path to the other focus is as long as the oval, so the line closes on the listener,
// opens again, and comes home to the hands.
export default function slowClap(T, col) {
  const root = new T.Group(), room = new T.Group(), mats = [], LIME = new T.Color(col || '#a0f068');
  const A = .43, B = A * 6 / 11.1, F = Math.sqrt(A * A - B * B), N = 240, TAU = Math.PI * 2;
  const std = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .7, metalness: 0, ...o });
  const oval = (a, b, n = 96) => Array.from({ length: n }, (_, i) => new T.Vector2(a * Math.cos(i / n * TAU), b * Math.sin(i / n * TAU)));
  const add = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); room.add(o); return o; };
  const slab = (a, b, h, m, z, hole) => { const s = new T.Shape(oval(a, b)); if (hole) s.holes.push(new T.Path(oval(hole[0], hole[1]))); return add(new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: .004, bevelSize: .004, bevelSegments: 2, curveSegments: 1 }), m, 0, 0, z); };
  slab(A + .03, B + .03, .022, std(0x0b0614, { roughness: .95, emissive: 0x2a1450, emissiveIntensity: .32 }), -.026); slab(A + .026, B + .026, .05, std(0x9c90aa), 0, [A, B]);
  const bone = std(0xe4dbee, { roughness: .5 }), violet = std(0x8a5cf0, { roughness: .6 }), ball = new T.SphereGeometry(1, 18, 12);
  for (const s of [-1, 1]) { const h = add(ball, bone, -F + s * .017, 0, .02); h.scale.set(.0085, .022, .012); h.rotation.z = -s * .3; }
  add(ball, violet, F + .006, 0, .012).scale.set(.012, .034, .012); add(ball, bone, F, 0, .024).scale.set(.017, .017, .017);
  // ---- the sound: a ribbon through where each path has got to
  const front = (w, z, c, glow) => { const g = new T.BufferGeometry(), p = new Float32Array((N + 1) * 6), ix = []; for (let i = 0; i < N; i++) { const k = 2 * i; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setIndex(ix); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from({ length: (N + 1) * 6 }, (_, i) => i % 3 === 2 ? 1 : 0), 3));
    const m = std(0x05030a, { emissive: c, emissiveIntensity: glow, side: T.DoubleSide }); mats.push(m); const o = add(g, m, 0, 0, z); o.frustumCulled = false; return { p, a: g.attributes.position, w }; };
  const lead = front(.011, .011, LIME, .95), wake = front(.008, .009, new T.Color('#7a45ff'), .8), q = [0, 0, 0, 0];
  function at(th, s) {                                             // where a path that left the first focus at angle th is after length s
    let x = -F, y = 0, dx = Math.cos(th), dy = Math.sin(th); for (let k = 0; k < 6; k++) { const a = dx * dx / (A * A) + dy * dy / (B * B), b = x * dx / (A * A) + y * dy / (B * B), c = x * x / (A * A) + y * y / (B * B) - 1, t = (-b + Math.sqrt(Math.max(0, b * b - a * c))) / a; if (s <= t) { x += dx * s; y += dy * s; break; } s -= t; x += dx * t; y += dy * t; let nx = x / (A * A), ny = y / (B * B); const l = Math.hypot(nx, ny), d = 2 * (dx * nx + dy * ny) / (l * l); dx -= d * nx; dy -= d * ny; }
    q[0] = x; q[1] = y; q[2] = dx; q[3] = dy; }
  function lay(r, s) { for (let i = 0; i <= N; i++) { at(Math.atan2(B * Math.sin(i / N * TAU), A * Math.cos(i / N * TAU) + F), Math.max(0, s)); const k = i * 6, w = s <= 0 ? 0 : r.w * .5; r.p[k] = q[0] - q[2] * w; r.p[k + 1] = q[1] - q[3] * w; r.p[k + 3] = q[0] + q[2] * w; r.p[k + 4] = q[1] + q[3] * w; } r.a.needsUpdate = true; }
  const show = s => { lay(lead, s); lay(wake, s - .016); }; show(A);
  room.rotation.x = -Math.PI / 2 + .8; room.position.set(0, -.1, .11); room.scale.setScalar(.98); root.add(room);
  let t = 0; return { obj: root, mats, tick(time, dt) { t += Math.min(.05, dt === undefined ? 1 / 60 : dt); show((A + t * .2) % (4 * A + .06)); } };
}

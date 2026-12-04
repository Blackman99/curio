// Curio mini exhibit for the 3D hall: default export (THREE, colour) -> {obj, mats, tick(T,dt,h)}.
// obj fits a ~0.9-unit cube centred at the origin; mats are the parts that glow when the case is hovered;
// tick is skipped under prefers-reduced-motion, so the first pose must read well on its own.
// Reaction Coral: glazed coastal ceramic tide-pool dish cradling a genuinely simulated 72x72 Gray-Scott coral colony beneath shallow turquoise water
export default function reactionCoral(T, col) {
  const obj = new T.Group(), mats = [];
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .52, metalness: .08, ...o });

  // Simulate genuine 72x72 Gray-Scott coral colony (F=0.037, k=0.060)
  const N = 72;
  const cells = N * N;
  let U = new Float32Array(cells).fill(1.0);
  let V = new Float32Array(cells).fill(0.0);
  let U2 = new Float32Array(cells);
  let V2 = new Float32Array(cells);
  const seeds = [[36, 36, 5], [22, 24, 4], [50, 26, 4], [24, 50, 4], [49, 48, 4]];
  for (let s = 0; s < seeds.length; s++) {
    const [cx, cy, r] = seeds[s];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) {
          const i = y * N + x;
          U[i] = 0.50;
          const h = (((x * 73856093) ^ (y * 19349663) ^ (s * 83492791)) & 0xffff) / 65535;
          V[i] = 0.25 + 0.04 * (h - 0.5);
        }
      }
    }
  }
  const Du = 0.2097, Dv = 0.10485, F = 0.037, Fk = 0.097;
  for (let step = 0; step < 520; step++) {
    for (let y = 0; y < N; y++) {
      const ym = (y + N - 1) % N, yp = (y + 1) % N;
      const y0 = y * N, ymr = ym * N, ypr = yp * N;
      for (let x = 0; x < N; x++) {
        const xm = (x + N - 1) % N, xp = (x + 1) % N;
        const i = y0 + x;
        const u = U[i], v = V[i];
        const lu = U[y0 + xp] + U[y0 + xm] + U[ypr + x] + U[ymr + x] - 4 * u;
        const lv = V[y0 + xp] + V[y0 + xm] + V[ypr + x] + V[ymr + x] - 4 * v;
        const uvv = u * v * v;
        const un = u + Du * lu - uvv + F * (1 - u);
        const vn = v + Dv * lv + uvv - Fk * v;
        U2[i] = un < 0 ? 0 : un > 1 ? 1 : un;
        V2[i] = vn < 0 ? 0 : vn > 1 ? 1 : vn;
      }
    }
    const tu = U; U = U2; U2 = tu;
    const tv = V; V = V2; V2 = tv;
  }

  // Materials (toned down upward stone/ceramic to avoid gallery light blow-out)
  const dishM = M(0x748588, { roughness: .42, metalness: .10, emissive: new T.Color(0x162225) });
  const rimM = M(0x88948e, { roughness: .68, metalness: .04, emissive: new T.Color(0x18201e) });
  const standM = M(0x3a464b, { roughness: .70, metalness: .16, emissive: new T.Color(0x0c1416) });
  const waterM = M(0x1e8fa0, {
    roughness: .18, metalness: .12, transparent: true, opacity: .72,
    emissive: new T.Color(0x0e4d5a), emissiveIntensity: .35
  });
  const coralM = new T.MeshStandardMaterial({
    vertexColors: true, roughness: .48, metalness: .05,
    emissive: new T.Color(0xc83048).multiplyScalar(0.24), emissiveIntensity: .5
  });
  const causticRingM = M(0x74ece6, {
    roughness: .2, metalness: .05, transparent: true, opacity: .52,
    emissive: new T.Color(0x2cd8cc).multiplyScalar(0.42)
  });
  mats.push(coralM, causticRingM);

  const stage = new T.Group();

  // Tilted coastal tide-pool dish so visitor sees into the coral basin
  const dishGroup = new T.Group();
  const profile = [
    new T.Vector2(0.00, 0.00),
    new T.Vector2(0.28, 0.00),
    new T.Vector2(0.36, 0.04),
    new T.Vector2(0.38, 0.095),
    new T.Vector2(0.355, 0.105),
    new T.Vector2(0.335, 0.088),
    new T.Vector2(0.32, 0.032),
    new T.Vector2(0.00, 0.025)
  ];
  const dishGeo = new T.LatheGeometry(profile, 44);
  dishGroup.add(new T.Mesh(dishGeo, dishM));

  // Textured coastal stone rim collar
  const rimRing = new T.Mesh(new T.TorusGeometry(0.358, 0.018, 12, 48), rimM);
  rimRing.rotation.x = Math.PI / 2;
  rimRing.position.y = 0.096;
  dishGroup.add(rimRing);

  // Shallow turquoise lagoon water disc
  const waterDisc = new T.Mesh(new T.CircleGeometry(0.338, 44), waterM);
  waterDisc.rotation.x = -Math.PI / 2;
  waterDisc.position.y = 0.068;
  dishGroup.add(waterDisc);

  // 3D displaced coral relief mesh clipped cleanly inside r <= 0.322
  const pos = [];
  const colors = [];
  const indices = [];
  const gridIdx = new Int32Array(cells).fill(-1);
  const RMAX = 0.320;
  let vtx = 0;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const nx = (x / (N - 1) - 0.5) * 2.0;
      const ny = (y / (N - 1) - 0.5) * 2.0;
      const rad = Math.hypot(nx, ny);
      if (rad <= 0.94) {
        const i = y * N + x;
        const v = V[i];
        const edgeFade = Math.max(0, Math.min(1, (0.94 - rad) / 0.14));
        const h = Math.max(0, (v - 0.065) * 0.24) * edgeFade;
        const px = nx * RMAX;
        const pz = ny * RMAX;
        pos.push(px, 0.030 + h, pz);
        const t = Math.max(0, Math.min(1, (v - 0.08) / 0.28));
        const rC = 0.07 + 0.85 * t;
        const gC = 0.24 + 0.16 * t + 0.20 * Math.max(0, t - 0.55);
        const bC = 0.29 + 0.03 * t + 0.14 * Math.max(0, t - 0.65);
        colors.push(rC, gC, bC);
        gridIdx[i] = vtx++;
      }
    }
  }
  for (let y = 0; y < N - 1; y++) {
    for (let x = 0; x < N - 1; x++) {
      const a = gridIdx[y * N + x];
      const b = gridIdx[y * N + x + 1];
      const c = gridIdx[(y + 1) * N + x];
      const d = gridIdx[(y + 1) * N + x + 1];
      if (a >= 0 && b >= 0 && c >= 0 && d >= 0) {
        indices.push(a, c, b, b, c, d);
      }
    }
  }
  const coralGeo = new T.BufferGeometry();
  coralGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  coralGeo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  coralGeo.setIndex(indices);
  coralGeo.computeVertexNormals();
  const coralMesh = new T.Mesh(coralGeo, coralM);
  dishGroup.add(coralMesh);

  // Subtle caustic surface shimmer ring
  const caustic = new T.Mesh(new T.TorusGeometry(0.24, 0.005, 8, 40), causticRingM);
  caustic.rotation.x = Math.PI / 2;
  caustic.position.y = 0.072;
  dishGroup.add(caustic);

  dishGroup.rotation.x = 0.56;
  dishGroup.position.set(0, 0.04, 0);
  stage.add(dishGroup);

  // Low coastal slate cradle stand
  const base = new T.Mesh(new T.CylinderGeometry(0.16, 0.21, 0.045, 28), standM);
  base.position.set(0, -0.15, -0.04);
  stage.add(base);

  const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.07, 0.12, 16), standM);
  post.position.set(0, -0.075, -0.04);
  stage.add(post);

  stage.position.set(0, -0.18, 0);
  obj.add(stage);

  return {
    obj, mats,
    tick(t) {
      stage.rotation.y = 0.25 * Math.sin(t * 0.45);
      const pulse = 1.0 + 0.06 * Math.sin(t * 1.8);
      caustic.scale.set(pulse, pulse, 1);
      caustic.position.y = 0.072 + 0.004 * Math.sin(t * 2.3);
      coralMesh.scale.y = 1.0 + 0.06 * Math.sin(t * 1.4);
    }
  };
}

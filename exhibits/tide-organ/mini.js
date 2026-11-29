// Curio mini exhibit for the 3D hall: default export (THREE, colour) -> {obj, mats, tick(T,dt,h)}.
// obj fits a ~0.9-unit cube centred at the origin; mats are the parts that glow when the case is hovered;
// tick is skipped under prefers-reduced-motion, so the first pose must read well on its own.
// Tide Organ: stepped coastal limestone waterfront cutaway displaying seven ascending sea-teal waveguide organ pipes beneath rolling turquoise swells and rising acoustic rings
export default function tideOrgan(T, col) {
  const obj = new T.Group(), mats = [];
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .58, metalness: .08, ...o });

  // Warm pale limestone (moderate diffuse + tiny ambient emissive so front risers never crush to black)
  const stoneTopM = M(0x9b968a, { roughness: .82, metalness: .02, emissive: new T.Color(0x282622) });
  const stoneFaceM = M(0x7c8284, { roughness: .78, metalness: .05, emissive: new T.Color(0x1b2024) });
  const cutSlabM = M(0x3a4852, { roughness: .75, metalness: .08, emissive: new T.Color(0x101820) });
  const cavityM = M(0x142028, { roughness: .65, metalness: .10 });
  const waterM = M(0x22939c, {
    roughness: .22, metalness: .14, transparent: true, opacity: .86,
    emissive: new T.Color(0x105d66), emissiveIntensity: .38
  });
  const foamM = M(0xbce8e2, {
    roughness: .4, metalness: .05,
    emissive: new T.Color(0x6ec8be), emissiveIntensity: .30
  });
  const pipeWallM = M(0x8aa2a8, { roughness: .32, metalness: .45, emissive: new T.Color(0x182528) });
  const glowMat = M(0x2ce4c4, {
    roughness: .25, metalness: .12,
    emissive: new T.Color(0x14b89c).multiplyScalar(.55)
  });
  const ringMat = M(0x7ef5e2, {
    roughness: .3, metalness: .1, transparent: true, opacity: .74,
    emissive: new T.Color(0x14b89c).multiplyScalar(.48)
  });
  mats.push(glowMat, ringMat);

  const root = new T.Group();
  const W = 0.74, D = 0.36;

  // Lower architectural limestone cutaway block (holds the 7 front-facing vertical organ pipes)
  const cutBlock = new T.Mesh(new T.BoxGeometry(W, 0.25, D * 0.72), cutSlabM);
  cutBlock.position.set(0, 0.125, -0.02);
  root.add(cutBlock);

  // Crisp stone lip separating cutaway from upper stepped quay
  const lip = new T.Mesh(new T.BoxGeometry(W + 0.014, 0.016, D * 0.78), stoneTopM);
  lip.position.set(0, 0.255, -0.01);
  root.add(lip);

  // Three stepped coastal limestone terraces stepping up toward the back promenade
  for (let s = 0; s < 3; s++) {
    const h = 0.036 + s * 0.032;
    const z = 0.06 - s * 0.075;
    const step = new T.Mesh(new T.BoxGeometry(W, h, 0.085), s === 2 ? stoneTopM : stoneFaceM);
    step.position.set(0, 0.26 + h * 0.5, z);
    root.add(step);
  }

  // Rolling turquoise wave blocks lapping onto the front terrace steps
  const waveCols = [];
  const NW = 14;
  for (let w = 0; w < NW; w++) {
    const x = -W * 0.465 + (w / (NW - 1)) * W * 0.93;
    const h0 = 0.055 + 0.022 * Math.sin(w * 0.62);
    const bar = new T.Mesh(new T.BoxGeometry(W / NW * 1.03, 0.07, 0.095), waterM);
    bar.position.set(x, 0.275 + h0 * 0.45, 0.095);
    root.add(bar);
    const crest = new T.Mesh(new T.BoxGeometry(W / NW * 1.03, 0.009, 0.022), foamM);
    crest.position.set(x, 0.312 + h0 * 0.45, 0.055);
    root.add(crest);
    waveCols.push({ bar, crest, idx: w });
  }

  // Seven ascending vertical organ pipes set prominently on the FRONT cutaway wall!
  const pipeLens = [0.215, 0.185, 0.158, 0.142, 0.125, 0.108, 0.092];
  const pipes = [];
  const rings = [];
  for (let i = 0; i < 7; i++) {
    const x = -0.285 + i * 0.095;
    const len = pipeLens[i];
    const topY = 0.242;

    // Dark recessed acoustic cavity behind each pipe
    const cav = new T.Mesh(new T.BoxGeometry(0.052, len + 0.012, 0.025), cavityM);
    cav.position.set(x, topY - len * 0.5, 0.105);
    root.add(cav);

    // Pipe walls (left & right slender half-cylinders framing the glowing standing wave)
    for (const sx of [-0.020, 0.020]) {
      const wall = new T.Mesh(new T.CylinderGeometry(0.005, 0.005, len, 8), pipeWallM);
      wall.position.set(x + sx, topY - len * 0.5, 0.122);
      root.add(wall);
    }

    // Glowing standing-wave core inside the pipe (fusiform pressure lobe!)
    const core = new T.Mesh(new T.SphereGeometry(0.016, 12, 10), glowMat);
    core.scale.set(0.85, (len * 0.44) / 0.016, 0.65);
    core.position.set(x, topY - len * 0.5, 0.124);
    root.add(core);

    // Bright teal tuning collar at the open bottom end
    const collar = new T.Mesh(new T.BoxGeometry(0.056, 0.012, 0.022), glowMat);
    collar.position.set(x, topY - len - 0.004, 0.124);
    root.add(collar);

    // Top promenade stone vent opening + rising harmonic ring
    const vent = new T.Mesh(new T.BoxGeometry(0.044, 0.010, 0.022), glowMat);
    vent.position.set(x, 0.365, -0.095);
    root.add(vent);

    const ring = new T.Mesh(new T.TorusGeometry(0.024, 0.0045, 8, 20), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, 0.405 + (i % 3) * 0.022, -0.095);
    root.add(ring);

    pipes.push({ core, baseSx: 0.85, baseSy: (len * 0.44) / 0.016, phase: i * 0.72 });
    rings.push({ mesh: ring, baseY: 0.388, phase: i * 0.82 });
  }

  // Seat solidly above the velvet pedestal, cleanly below the top Rotunda banner
  root.position.set(0, -0.34, 0);
  const stage = new T.Group();
  stage.add(root);
  stage.rotation.y = -0.22;
  stage.rotation.x = 0.12;
  obj.add(stage);

  return {
    obj, mats,
    tick(t) {
      for (let w = 0; w < waveCols.length; w++) {
        const c = waveCols[w];
        const lift = 0.024 * Math.sin(c.idx * 0.62 - t * 2.1) + 0.010 * Math.sin(c.idx * 1.1 - t * 3.0);
        c.bar.position.y = 0.295 + lift;
        c.crest.position.y = 0.332 + lift;
      }
      for (let i = 0; i < pipes.length; i++) {
        const p = pipes[i];
        const env = 0.55 + 0.45 * Math.sin(t * 2.1 - p.phase);
        p.core.scale.set(p.baseSx * (0.65 + 0.55 * env), p.baseSy, 0.65);
        const r = rings[i];
        const cyc = ((t * 0.52 + r.phase * 0.17) % 1 + 1) % 1;
        r.mesh.position.y = r.baseY + cyc * 0.095;
        const sc = 0.65 + cyc * 0.85;
        r.mesh.scale.set(sc, sc, 1);
      }
    }
  };
}

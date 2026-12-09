export default function gerrymander(T, col) {
  const root = new T.Group();
  const rig = new T.Group();
  root.add(rig);

  // Puzzle 1 (40% Blue -> 60% seats) exact voters & winning 5-district partition
  const voters = [1,1,0,0,0, 1,1,1,0,0, 0,1,1,0,0, 0,1,0,1,0, 0,0,1,0,0];
  const part   = [1,2,2,2,3, 1,2,2,3,3, 1,1,4,3,3, 1,4,5,5,5, 4,4,4,5,5];

  // Muted-luminance risograph district colors so top planes never blow out under hall lights
  const dCols = [0x888090, 0xd8c972, 0x7bc8a4, 0xdc9f72, 0xa892dc, 0xd68ab4];
  const inkMat = new T.MeshStandardMaterial({ color: 0x1a1622, roughness: 0.72, metalness: 0.1 });
  const blueMat = new T.MeshStandardMaterial({
    color: 0x1d4ed8, emissive: 0x1d4ed8, emissiveIntensity: 0.28, roughness: 0.35, metalness: 0.12
  });
  const coralMat = new T.MeshStandardMaterial({
    color: 0xdc2f3e, emissive: 0xdc2f3e, emissiveIntensity: 0.28, roughness: 0.35, metalness: 0.12
  });
  const magMat = new T.MeshStandardMaterial({
    color: col || 0xa058b8, emissive: col || 0xa058b8, emissiveIntensity: 0.32, roughness: 0.4, metalness: 0.15
  });

  const R = 0.072;
  const SQ3 = Math.sqrt(3);
  const hexGeo = new T.CylinderGeometry(R * 0.94, R * 0.96, 0.055, 6);
  const rimGeo = new T.CylinderGeometry(R * 1.01, R * 1.01, 0.044, 6);
  const blueGeo = new T.SphereGeometry(0.025, 14, 12);
  const coralGeo = new T.OctahedronGeometry(0.027, 0);

  // Center coordinates for 5x5 odd-r hexes
  const pos = [];
  let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
  for (let i = 0; i < 25; i++) {
    const r = Math.floor(i / 5), c = i % 5;
    const x = (c + (r % 2) * 0.5) * SQ3 * R;
    const z = r * 1.5 * R;
    pos.push([x, z]);
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
  }
  const cxAll = (minX + maxX) * 0.5, czAll = (minZ + maxZ) * 0.5;

  // Build one movable puzzle-piece group per district (1..5)
  const pieces = [];
  for (let d = 1; d <= 5; d++) {
    const g = new T.Group();
    const topMat = new T.MeshStandardMaterial({ color: dCols[d], roughness: 0.58, metalness: 0.05 });
    let sx = 0, sz = 0, cnt = 0;
    for (let i = 0; i < 25; i++) {
      if (part[i] !== d) continue;
      const x = pos[i][0] - cxAll;
      const z = pos[i][1] - czAll;
      sx += x; sz += z; cnt++;

      const rim = new T.Mesh(rimGeo, inkMat);
      rim.position.set(x, -0.004, z);
      g.add(rim);

      const tile = new T.Mesh(hexGeo, topMat);
      tile.position.set(x, 0.004, z);
      g.add(tile);

      const tok = new T.Mesh(voters[i] ? blueGeo : coralGeo, voters[i] ? blueMat : coralMat);
      tok.position.set(x, 0.052, z);
      if (!voters[i]) tok.rotation.y = Math.PI * 0.25;
      g.add(tok);
    }
    const dirX = sx / cnt, dirZ = sz / cnt;
    const len = Math.hypot(dirX, dirZ) || 1;
    // Slight static puzzle separation so interlocking silhouettes read immediately at t=0
    const baseLift = (d === 1 || d === 3 || d === 4) ? 0.024 : -0.006;
    const ux = dirX / len, uz = dirZ / len;
    g.position.set(ux * 0.022, baseLift, uz * 0.022);
    rig.add(g);
    pieces.push({ g, ux, uz, baseLift, phase: d * 1.15 });
  }

  // Thin dark base tray + subtle magenta frame accent underneath
  const tray = new T.Mesh(new T.BoxGeometry(0.76, 0.022, 0.66), inkMat);
  tray.position.set(0, -0.048, 0);
  rig.add(tray);

  const accentBar = new T.Mesh(new T.BoxGeometry(0.70, 0.012, 0.026), magMat);
  accentBar.position.set(0, -0.032, 0.315);
  rig.add(accentBar);

  // Tilt board ~35 deg toward visitor and place neatly in bell jar lower-center
  rig.rotation.x = 0.62;
  rig.position.set(0, -0.10, 0);

  return {
    obj: root,
    mats: [blueMat, coralMat, magMat],
    tick(t) {
      rig.rotation.y = Math.sin(t * 0.55) * 0.28;
      const spread = 0.022 + 0.014 * (0.5 + 0.5 * Math.sin(t * 1.1));
      for (let i = 0; i < pieces.length; i++) {
        const p = pieces[i];
        p.g.position.x = p.ux * spread;
        p.g.position.z = p.uz * spread;
        p.g.position.y = p.baseLift + Math.sin(t * 1.6 + p.phase) * 0.010;
      }
    }
  };
}

// Curio mini exhibit for the 3D hall: default export (THREE, colour) -> {obj, mats, tick(T,dt,h)}.
// obj fits a ~0.9-unit cube centred at the origin; mats are the parts that glow when the case is hovered;
// tick is skipped under prefers-reduced-motion, so the first pose must read well on its own.
// LoRA Patchwork: a pop-art 4-color quilt panel on an easel with two narrow stitched low-rank strips B (magenta) and A (violet) hovering just in front of it
const M=(T,c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,emissive:c,emissiveIntensity:.22,metalness:.05,roughness:.55},o));
function quiltCanvas(){
  const S=128,cv=document.createElement('canvas');cv.width=cv.height=S;
  const ctx=cv.getContext('2d');
  const cols=['#6e20ff','#eef03a','#e01894','#18181f'];
  // 8x8 pop-art quilt grid with pinwheel quadrants & black seams
  const N=8,cs=S/N;
  for(let y=0;y<N;y++){
    for(let x=0;x<N;x++){
      const dx=(x+.5)/N*2-1,dy=1-(y+.5)/N*2;
      const r=Math.hypot(dx,dy);
      let ang=Math.atan2(dy,dx)+2.8*r;
      ang=((ang%(Math.PI*2))+Math.PI*2)%(Math.PI*2);
      const cls=Math.floor(ang/(Math.PI*2)*4)&3;
      ctx.fillStyle=cols[cls];
      ctx.fillRect(x*cs,y*cs,cs,cs);
      ctx.strokeStyle='#141418';ctx.lineWidth=1.5;
      ctx.strokeRect(x*cs+.75,y*cs+.75,cs-1.5,cs-1.5);
    }
  }
  ctx.strokeStyle='rgba(255,255,255,0.65)';ctx.lineWidth=1.4;ctx.setLineDash([4,4]);
  ctx.strokeRect(6,6,S-12,S-12);
  return cv;
}
function stripCanvas(bg,stripe,horiz){
  const cv=document.createElement('canvas');
  cv.width=horiz?128:64;cv.height=horiz?64:128;
  const ctx=cv.getContext('2d');
  ctx.fillStyle=bg;ctx.fillRect(0,0,cv.width,cv.height);
  for(let i=0;i<8;i++){
    ctx.fillStyle=i%2?stripe:bg;
    if(horiz){ctx.fillRect(4+i*15,4,12,56);ctx.strokeStyle='#141418';ctx.lineWidth=2;ctx.strokeRect(4+i*15,4,12,56);}
    else{ctx.fillRect(4,4+i*15,56,12);ctx.strokeStyle='#141418';ctx.lineWidth=2;ctx.strokeRect(4,4+i*15,56,12);}
  }
  return cv;
}
export default function loraPatchwork(T,col){
  const root=new T.Group(),g=new T.Group(),mats=[];
  root.add(g);
  root.position.y=-.15;
  root.scale.setScalar(.84);
  g.rotation.x=-.34;
  g.position.set(0,-.02,0);

  const ink=M(T,0x1d1d24,{emissive:0x0a0a0e,emissiveIntensity:.15,roughness:.75});
  const cream=M(T,0xb8b4a4,{emissive:0x1e1e1a,emissiveIntensity:.15,roughness:.85});

  // Main frozen W0 quilt board framed in ink black
  const frame=new T.Mesh(new T.BoxGeometry(.64,.64,.032),ink);
  frame.position.z=-.022;
  g.add(frame);

  const qTex=new T.CanvasTexture(quiltCanvas());
  qTex.colorSpace=T.SRGBColorSpace||qTex.colorSpace;
  const qMat=new T.MeshStandardMaterial({
    map:qTex,color:0xc8c6bc,emissive:0x242422,emissiveMap:qTex,emissiveIntensity:.32,
    metalness:0,roughness:.45
  });
  const board=new T.Mesh(new T.BoxGeometry(.58,.58,.026),[ink,ink,ink,ink,qMat,ink]);
  board.position.z=.0;
  g.add(board);

  // Two narrow LoRA patch strips B (vertical magenta) and A (horizontal violet) floating in front
  const bTex=new T.CanvasTexture(stripCanvas('#e01894','#ff6ec7',false));
  const aTex=new T.CanvasTexture(stripCanvas('#6e20ff','#a97aff',true));
  for(const t of [bTex,aTex]) t.colorSpace=T.SRGBColorSpace||t.colorSpace;

  const bMat=new T.MeshStandardMaterial({
    map:bTex,color:0xd8c8d2,emissive:new T.Color(0xe01894).multiplyScalar(.42),emissiveMap:bTex,emissiveIntensity:.5,
    metalness:.05,roughness:.38
  });
  const aMat=new T.MeshStandardMaterial({
    map:aTex,color:0xc8c4de,emissive:new T.Color(0x6e20ff).multiplyScalar(.42),emissiveMap:aTex,emissiveIntensity:.5,
    metalness:.05,roughness:.38
  });
  const btnMat=M(T,col||0xfcf86c,{emissive:new T.Color(col||0xfcf86c).multiplyScalar(.45),emissiveIntensity:.45,roughness:.35});
  mats.push(bMat,aMat,btnMat);

  const stripB=new T.Mesh(new T.BoxGeometry(.10,.56,.022),[ink,ink,ink,ink,bMat,ink]);
  stripB.position.set(-.18,0,.056);
  g.add(stripB);

  const stripA=new T.Mesh(new T.BoxGeometry(.56,.10,.022),[ink,ink,ink,ink,aMat,ink]);
  stripA.position.set(0,.18,.082);
  g.add(stripA);

  // Overlap stitch pin at B x A intersection
  const pin=new T.Mesh(new T.CylinderGeometry(.036,.036,.024,16),btnMat);
  pin.rotation.x=Math.PI/2;
  pin.position.set(-.18,.18,.098);
  g.add(pin);

  // Compact pop-art easel ledge + back struts + base
  const ledge=new T.Mesh(new T.BoxGeometry(.68,.032,.075),cream);
  ledge.position.set(0,-.335,.01);
  g.add(ledge);
  for(const x of [-.18,.18]){
    const leg=new T.Mesh(new T.BoxGeometry(.034,.52,.034),ink);
    leg.position.set(x,-.27,-.14);
    leg.rotation.x=.58;
    root.add(leg);
  }
  const foot=new T.Mesh(new T.BoxGeometry(.52,.024,.28),cream);
  foot.position.set(0,-.38,-.04);
  root.add(foot);

  return {
    obj:root,
    mats,
    tick(t){
      const s=Math.sin(t*1.4);
      stripB.position.z=.056+s*.012;
      stripA.position.z=.082-s*.012;
      pin.position.z=.098+Math.abs(s)*.01;
      g.rotation.y=Math.sin(t*.65)*.14;
    }
  };
}

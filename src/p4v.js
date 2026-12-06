/* ---------- motorhome models, built to real-world proportions ---------- */
// Each type has its own body: side profiles extruded across the width with rounded edges, cab glass, lights,
// trim, chassis and wheels (tyre, tread, rim, hub, wheel nuts). Geometry is merged by material, so a van costs
// only a few draw calls; each type's geometry is built once and shared by every van of that type.
// Axes: +z is the front, +x the left side (the driver's side in Vietnam), y up from the ground.
const VMC={},VREFL=new Set();
// glass, chrome and paint reflect the sky more strongly than the scene-wide setting allows (see the sky update in p7)
const refl=(m,k)=>{m.userData.envK=k;VREFL.add(m);return m};
function vReflUpd(env,I){for(const m of VREFL){if(m.envMap!==env){if(!m.envMap)m.needsUpdate=true;m.envMap=env}m.envMapIntensity=I*m.userData.envK}}
const vmat=(c,o={})=>{const k=c+JSON.stringify(o);return VMC[k]||(VMC[k]=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o)))};
const paintM=c=>vmat(c,{roughness:.32,metalness:.1});
const VM={blk:vmat('#1b1d20',{roughness:.5}),tex:vmat('#2a2c2f',{roughness:.85}),und:vmat('#1e2022',{roughness:.9,side:T.DoubleSide}),
 chr:refl(vmat('#e6eaee',{metalness:1,roughness:.12}),1.8),alu:refl(vmat('#b9bec4',{metalness:.85,roughness:.28}),1.4),rimD:vmat('#2b2e33',{metalness:.5,roughness:.4}),
 rub:vmat('#1a1b1d',{roughness:.92,side:T.DoubleSide}),glc:refl(vmat('#26313b',{metalness:.65,roughness:.04}),2.2),amb:vmat('#e8870f',{roughness:.3,emissive:'#e87a10',emissiveIntensity:.25}),
 wht:vmat('#f2f2ee',{roughness:.2}),frost:vmat('#9aa4aa',{roughness:.35,metalness:.2}),smoke:vmat('#2a2f36',{roughness:.12,metalness:.4}),stw:vmat('#dcd8cc',{metalness:.45,roughness:.38}),
 cell:vmat('#1c2b4c',{metalness:.6,roughness:.2}),arm:vmat('#6b7178',{metalness:.55,roughness:.42}),cage:vmat('#43474d',{metalness:.6,roughness:.35}),wood:vmat('#6a5838',{roughness:.85}),
 ac:vmat('#ecebe6',{roughness:.45}),stl:vmat('#3a3e44',{metalness:.6,roughness:.35}),tank:vmat('#c8402e',{metalness:.35,roughness:.4}),bead:vmat('#202326',{metalness:.4,roughness:.45})};
const _vm4=new T.Matrix4(),_ve=new T.Euler();
function vShape(pts){const s=new T.Shape();pts.forEach((p,i)=>{if(!i)s.moveTo(p[0],p[1]);else if(p.length==4)s.quadraticCurveTo(p[2],p[3],p[0],p[1]);else s.lineTo(p[0],p[1])});return s}
const vArc=(cz,cy,r,a0,a1,n=10)=>{const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([cz+r*Math.cos(a),cy+r*Math.sin(a)])}return o};
// the bottom edge of a body side, cut up and over a wheel (going rear to front)
const archB=(cz,cy,r,yb,n=12)=>{const a=Math.asin(clamp((yb-cy)/r,-1,1));return vArc(cz,cy,r,Math.PI-a,a,n)};
// geometry kit: everything put in is merged per material at the end
function vkit(){const B=new Map();
 const put=(m,g)=>{if(g.index)g=g.toNonIndexed();for(const a in g.attributes)if(a!='position'&&a!='normal')g.deleteAttribute(a);let L=B.get(m);if(!L)B.set(m,L=[]);L.push(g);return g};
 const tf=(g,x,y,z,rx=0,ry=0,rz=0)=>{if(rx||ry||rz)g.applyMatrix4(_vm4.makeRotationFromEuler(_ve.set(rx,ry,rz,'YXZ')));g.translate(x,y,z);return g};
 const k={put,tf,
  box(m,w,h,d,x,y,z,r=0,rx,ry,rz){return put(m,tf(r>0?new RoundedBoxGeometry(w,h,d,1,Math.min(r,w*.49,h*.49,d*.49)):new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz))},
  cyl(m,r1,r2,l,x,y,z,ax='y',seg=12,open=false){const g=new T.CylinderGeometry(r1,r2,l,seg,1,open);if(ax=='x')g.rotateZ(Math.PI/2);else if(ax=='z')g.rotateX(Math.PI/2);return put(m,tf(g,x,y,z))},
  // a side profile [z,y] (with [z,y,cz,cy] for a curve) extruded across the width w, centred on x
  side(m,pts,w,x=0,bev=.03,cs=6){const g=new T.ExtrudeGeometry(vShape(pts),{depth:Math.max(.002,w-2*bev),bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:2,curveSegments:cs});g.rotateY(-Math.PI/2);g.translate(x+(w-2*bev)/2,0,0);return put(m,g)},
  // a strip lying on a sloped face from (z0,y0) to (z1,y1), raised off it by off
  seg(m,z0,y0,z1,y1,x,wx,th,off=0){const dz=z1-z0,dy=y1-y0,L=Math.hypot(dz,dy);return put(m,tf(new T.BoxGeometry(wx,th,L),x,(y0+y1)/2-dz/L*off,(z0+z1)/2+dy/L*off,Math.atan2(-dy,dz)))},
  // part of a ring in the side plane (fender flares, arch trims)
  ring(m,cz,cy,r0,r1,a0,a1,w,x){const o=vArc(cz,cy,r1,a0,a1,12),i=vArc(cz,cy,r0,a1,a0,12);return k.side(m,o.concat(i),w,x,.012,4)},
  geos(){const out=[];for(const[m,gs]of B)out.push({g:mergeGeometries(gs),m});return out}};
 return k}
// dark wheel-well liner so you never see daylight through an arch
const vLiner=(k,cz,cy,r,w,x=0)=>{const g=new T.CylinderGeometry(r,r,w,14,1,true,0,Math.PI);g.rotateZ(Math.PI/2);k.put(VM.und,k.tf(g,x,0,0).translate(0,cy,cz))};
// a framed window on the side at |x|, from z0..z1 and y0..y1
function vWin(k,A,s,x,z0,z1,y0,y1,{g='GL',fr=.045,r=.06,cage=true}={}){
 k.box(VM.blk,.024,y1-y0+2*fr,z1-z0+2*fr,s*(x+.012),(y0+y1)/2,(z0+z1)/2,r);k.box(g,.012,y1-y0,z1-z0,s*(x+.026),(y0+y1)/2,(z0+z1)/2,r*.7);
 if(cage)A.win.push([s,x+.03,z0,z1,y0,y1])}
// thin dark panel gaps (doors, hatches)
function vSeams(k,s,x,z0,z1,y0,y1,edges='lrtb'){const X=s*(x+.003),m=VM.blk;
 if(edges.includes('l'))k.box(m,.008,y1-y0,.012,X,(y0+y1)/2,z0);if(edges.includes('r'))k.box(m,.008,y1-y0,.012,X,(y0+y1)/2,z1);
 if(edges.includes('t'))k.box(m,.008,.012,z1-z0,X,y1,(z0+z1)/2);if(edges.includes('b'))k.box(m,.008,.012,z1-z0,X,y0,(z0+z1)/2)}
function vMirror(k,s,x0,x1,y,z,h=.17,d=.1){k.box(VM.blk,Math.abs(x1-x0),.03,.04,s*(x0+x1)/2,y-.04,z);k.box(VM.blk,.2,h,d,s*x1,y,z,.03);k.box(VM.glc,.17,h-.03,.01,s*x1,y,z-d/2-.003)}
function vLadder(k,x,z,y0,y1,dz=-1){for(const o of[-.17,.17])k.cyl(VM.alu,.018,.018,y1-y0,x+o,(y0+y1)/2,z);for(let y=y0+.22;y<y1-.05;y+=.3)k.cyl(VM.alu,.014,.014,.34,x,y,z,'x',6);
 for(const y of[y0+.1,y1-.15])k.box(VM.alu,.03,.03,.08,x,y,z-dz*.05)}

/* ---------- wheels ---------- */
// sp: r radius, w tyre width, st rim style (alloy|steel|bead), dual twin tyres, tr tread depth, nb tread blocks
const WGC={};
function vWheelGeo(sp){const key=JSON.stringify(sp);if(WGC[key])return WGC[key];
 const k=vkit(),R=sp.r,W=sp.w,h=W/2,rr=R*(sp.rim||.6),tr=sp.tr||.016,Rb=R-tr,nb=sp.nb||22;
 const tire=x0=>{const P=[[rr*.97,-h*.8],[Rb*.84,-h],[Rb*.96,-h*.92],[Rb,-h*.66],[Rb,h*.66],[Rb*.96,h*.92],[Rb*.84,h],[rr*.97,h*.8]];
  const g=new T.LatheGeometry(P.map(([r,y])=>new T.Vector2(r,y)),32);g.rotateZ(-Math.PI/2);k.put(VM.rub,g.translate(x0,0,0));
  for(let i=0;i<nb;i++)for(const row of[-1,1]){const a=(i+(row>0?.5:0))/nb*Math.PI*2;k.box(VM.rub,W*(sp.st=='bead'?.42:.36),tr*2,Math.PI*2*R/nb*.55,x0+row*W*.22,Rb*Math.cos(a),Rb*Math.sin(a),0,a)}
  k.cyl(VM.und,rr*.97,rr*.97,.01,x0-h*.7,0,0,'x',20)};
 const off=sp.dual?h+.012:0;if(sp.dual){tire(off);tire(-off)}else tire(0);
 const xf=off+h*.36;   // rim face, set back from the outer sidewall
 const lip=new T.TorusGeometry(rr*.965,R*.06*(sp.st=='bead'?1.2:1),6,28);lip.rotateY(Math.PI/2);
 const nuts=(n,rad,x,m=VM.chr)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2;k.cyl(m,R*.028,R*.028,.03,x,rad*Math.cos(a),rad*Math.sin(a),'x',6)}};
 if(sp.st=='steel'){k.put(VM.stw,lip.translate(xf+.02,0,0));k.cyl(VM.stw,rr*.95,rr*.95,.03,xf,0,0,'x',24);k.cyl(VM.stw,R*.15,R*.22,.12,xf+.07,0,0,'x',14);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;k.cyl(VM.rimD,R*.075,R*.075,.012,xf+.016,rr*.63*Math.cos(a),rr*.63*Math.sin(a),'x',10)}nuts(10,R*.25,xf+.05)}
 else if(sp.st=='bead'){k.put(VM.bead,lip.translate(xf+.03,0,0));k.cyl(VM.rimD,rr*.93,rr*.93,.02,xf-.04,0,0,'x',24);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;k.box(VM.bead,.06,rr*.78,R*.11,xf,rr*.46*Math.cos(a),rr*.46*Math.sin(a),.01,a)}
  for(let i=0;i<18;i++){const a=i/18*Math.PI*2;k.cyl(VM.alu,R*.022,R*.022,.03,xf+.06,rr*.965*Math.cos(a),rr*.965*Math.sin(a),'x',6)}
  k.cyl(VM.alu,R*.2,R*.22,.08,xf+.03,0,0,'x',16);nuts(6,R*.13,xf+.075)}
 else{k.put(VM.alu,lip.translate(xf+.02,0,0));k.cyl(VM.rimD,rr*.94,rr*.94,.02,xf-.05,0,0,'x',24);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;k.box(VM.alu,.045,rr*.8,R*.15,xf,rr*.48*Math.cos(a),rr*.48*Math.sin(a),.012,a)}
  k.cyl(VM.alu,R*.24,R*.26,.05,xf+.005,0,0,'x',18);k.cyl(VM.chr,R*.1,R*.12,.04,xf+.03,0,0,'x',14);nuts(sp.dual?6:5,R*.17,xf+.035)}
 return WGC[key]=k.geos()}
function vWheel(sp){const g=new T.Group();for(const{g:geo,m}of vWheelGeo(sp)){const me=new T.Mesh(geo,m);me.castShadow=true;me.receiveShadow=true;g.add(me)}return g}

/* ---------- the four body types ---------- */
const VB={};
// Xe Nhà Cổ Điển: a coachbuilt motorhome on a light-truck chassis cab, with the sleeping alcove over the cab and twin rear wheels
VB.van=(k,V)=>{const p1=paintM(V.c1),p2=paintM(V.c2),p3=paintM(V.c3),A={win:[]};const R=.37,fz=1.95,rz=-1.55;
 // chassis cab
 k.side(p1,[[.9,.42],...archB(fz,R,.45,.42),[2.8,.42],[2.92,.52],[2.95,.9],[2.86,1.03,2.95,1.01],[2.08,1.27,2.5,1.24],[1.53,1.99],[1.32,2.06,1.42,2.05],[.9,2.06]],2.02,0,.05);
 k.side(VM.glc,[[1.1,1.31],[2.055,1.31],[1.545,1.985],[1.1,1.985]],2.036,0,.008);
 for(const s of[-1,1]){k.seg(p1,2.045,1.3,1.535,1.995,s*.975,.09,.02,.016);
  vSeams(k,s,1.01,1.1,2.0,.5,1.3,'l');vSeams(k,s,1.01,1.1,2.0,.5,1.3,'r');k.box(VM.blk,.03,.05,.16,s*1.025,1.2,1.3,.01);
  vMirror(k,s,1.0,1.2,1.62,1.98);k.box(VM.amb,.012,.04,.1,s*1.012,.95,2.55);A.win.push([s,1.04,1.15,1.95,1.35,1.95])}
 k.box(VM.blk,1.98,.05,.05,0,1.3,2.07);for(const s of[-1,1])k.box(VM.blk,.55,.015,.02,s*.3,1.335,2.08,0,0,0,s*.1);
 k.box(VM.blk,1.0,.26,.05,0,.76,2.94,.02);for(let i=0;i<3;i++)k.box(VM.chr,.96,.022,.02,0,.68+i*.08,2.965);
 for(const s of[-1,1]){k.box(VM.blk,.42,.19,.03,s*.72,.83,2.945,.03);k.box('head',.36,.14,.04,s*.72,.83,2.957,.03);k.box(VM.amb,.14,.05,.03,s*.82,.71,2.95,.01);k.cyl(VM.wht,.045,.045,.03,s*.68,.46,2.985,'z',12)}
 k.box(VM.tex,2.06,.26,.24,0,.5,2.86,.06);k.box(VM.blk,.8,.06,.02,0,.42,2.985);
 vLiner(k,fz,R,.45,1.95);
 // coachbuilt body with the alcove over the cab
 k.side(p1,[[-3.0,.66],...archB(rz,R,.47,.66),[.88,.66],[.88,2.12],[1.72,2.12],[2.03,2.42,2.0,2.16],[2.03,2.66],[1.75,2.99,2.03,2.96],[-2.86,2.99],[-3.0,2.85,-3.0,2.99]],2.3,0,.06,8);
 vLiner(k,rz,R,.47,2.2);
 for(const s of[-1,1]){k.box(p2,.012,.16,3.84,s*1.156,1.22,-1.08);k.box(p3,.012,.06,3.84,s*1.156,1.42,-1.08);k.box(p2,.012,.1,4.9,s*1.156,2.67,-.53);
  vWin(k,A,s,1.15,1.15,1.62,2.22,2.5,{fr:.035});k.box(VM.amb,.012,.04,.08,s*1.156,2.9,1.62);k.box('tail',.08,.04,.02,s*.95,2.93,-3.006);
  k.box(VM.blk,.26,.3,.015,s*.8,.4,-2.06);
  k.box('tail',.16,.3,.03,s*1.0,.92,-3.012,.02);k.box(VM.amb,.16,.08,.03,s*1.0,1.12,-3.012,.01);k.box(VM.wht,.16,.06,.03,s*1.0,.74,-3.012,.01)}
 for(const[c,y,h]of[[p2,1.22,.16],[p3,1.42,.06],[p2,2.67,.1]])k.box(c,2.2,h,.012,0,y,-3.006);k.box(p2,2.2,.1,.012,0,2.54,2.036);
 // right (kerb) side: entrance door, kitchen and washroom windows
 vSeams(k,-1,1.15,-.35,.3,.72,2.55);k.box(VM.chr,.03,.05,.16,-1.175,1.45,.18,.01);vWin(k,A,-1,1.15,-.25,.2,1.85,2.3);k.box(VM.blk,.24,.06,.6,-1.18,.5,-.02,.02);
 vWin(k,A,-1,1.15,-2.65,-1.55,1.62,2.3);vWin(k,A,-1,1.15,-1.25,-.85,1.95,2.3,{g:VM.frost,cage:false});vSeams(k,-1,1.15,-2.75,-2.15,.8,1.08);
 // left side: lounge windows, locker hatches, awning
 vWin(k,A,1,1.15,-2.6,-1.4,1.62,2.3);vWin(k,A,1,1.15,-.55,.55,1.62,2.3);vSeams(k,1,1.15,-1.05,-.55,.8,1.08);vSeams(k,1,1.15,-2.8,-2.25,.8,1.08);
 k.box(VM.alu,.12,.15,3.6,1.21,2.84,-1.0,.04);for(const z of[-2.8,.8])k.box(VM.blk,.13,.16,.04,1.21,2.84,z,.02);
 k.box(VM.blk,.9,.5,.02,-.25,2.1,-3.012,.04);k.box('GL',.84,.44,.012,-.25,2.1,-3.02,.03);vLadder(k,.75,-3.06,.85,3.1);
 // roof: air conditioner, skylight, vent
 k.box(VM.ac,.72,.26,.9,0,3.12,-.5,.08);for(let i=0;i<4;i++)k.box(VM.blk,.6,.01,.03,0,3.255,-.8+i*.2);k.box(VM.smoke,.55,.08,.72,0,3.03,.45,.04);k.box(VM.smoke,.4,.1,.4,0,3.04,-2.7,.05);
 // chassis
 for(const s of[-1,1])k.box(VM.und,.12,.16,5.3,s*.45,.52,-.2);k.box(VM.und,.55,.24,.8,-.55,.5,-.55,.04);k.box(VM.tex,2.2,.18,.18,0,.58,-3.08,.04);k.cyl(VM.alu,.035,.035,.3,-.6,.38,-2.92,'z');
 Object.assign(A,{wr:R,hw:1.15,roof:2.99,mg:[0,2.99,1.28],solar:[2.99,-1.7,2.0],led:[2.99,1.82,1.5],ram:{z:2.98,w:2.1,y:.42},stk:[[1.21,.72,.9,3.35],[-1.21,.72,.9,3.35]],tanks:[[.97,.47,-.45,1.1],[-.97,.47,-.45,1.1]],
  arm:[[1.15,-2.9,.82,.72,1.18],[1.01,1.12,1.5,.55,1.25]],spot:[1.0,2.9],
  wheels:[{x:.86,z:fz,sp:{r:R,w:.22}},{x:-.86,z:fz,sp:{r:R,w:.22}},{x:.79,z:rz,sp:{r:R,w:.2,dual:1}},{x:-.79,z:rz,sp:{r:R,w:.2,dual:1}}],
  plates:[[0,.52,2.988,0],[0,.8,-3.017,Math.PI]]});return A};

// Xe Bán Tải Cắm Trại: a double-cab pickup with a hard canopy over the bed and a hard-shell roof tent on top
VB.camper=(k,V)=>{const red=paintM(V.c2),wh=paintM(V.c1),dk=paintM(V.c3),A={win:[]};const R=.39,fz=1.62,rz=-1.48;
 k.side(red,[[-2.62,.52],...archB(rz,R,.47,.52),...archB(fz,R,.47,.52),[2.55,.52],[2.66,.62],[2.68,.97],[2.58,1.1,2.68,1.08],[1.3,1.205,2.0,1.19],[-2.58,1.205],[-2.62,1.15]],1.86,0,.05);
 k.side(VM.glc,[[1.28,1.205],[.56,1.76],[-.9,1.785],[-.98,1.205]],1.76,0,.02);
 k.side(red,[[.62,1.73],[.5,1.83,.58,1.82],[-.86,1.83],[-.93,1.73]],1.8,0,.04);
 for(const s of[-1,1]){k.seg(red,1.27,1.215,.57,1.755,s*.84,.1,.02,.015);k.box(VM.blk,.012,.55,.09,s*.885,1.49,.22);k.box(red,.014,.56,.2,s*.885,1.49,-.87);
  vSeams(k,s,.93,1.12,1.12,.62,1.2,'l');vSeams(k,s,.93,.22,.22,.5,1.2,'l');vSeams(k,s,.93,-.8,-.8,.5,1.2,'l');
  for(const z of[.42,-.6])k.box(VM.blk,.03,.045,.15,s*.94,1.08,z,.01);
  const a=Math.asin((.52-R)/.47);k.ring(VM.blk,fz,R,.47,.56,a,Math.PI-a,.13,s*.935);k.ring(VM.blk,rz,R,.47,.56,a,Math.PI-a,.13,s*.935);
  k.box(VM.blk,.12,.05,1.9,s*.97,.44,.1,.02);vMirror(k,s,.9,1.06,1.32,1.18,.15,.11);
  k.box(VM.blk,.32,.13,.03,s*.72,.97,2.665,.03,0,s*.25);k.box('head',.28,.1,.03,s*.72,.97,2.675,.03,0,s*.25);k.cyl(VM.wht,.04,.04,.03,s*.7,.6,2.72,'z',12);
  k.box('tail',.13,.32,.03,s*.84,.98,-2.627,.02);
  A.win.push([s,.92,.3,1.05,1.28,1.68],[s,.92,-.8,.12,1.28,1.68])}
 k.box(VM.blk,1.15,.3,.04,0,.84,2.69,.03);for(const y of[1.0,.68])k.box(VM.chr,1.2,.04,.03,0,y,2.7,.01);for(const y of[.79,.89])k.box(VM.chr,1.1,.025,.02,0,y,2.71);
 k.box(red,1.84,.2,.2,0,.62,2.63,.06);k.box(VM.alu,.9,.06,.35,0,.42,2.5,.02);
 for(const z of[fz,rz])vLiner(k,z,R,.47,1.7);
 k.box(VM.blk,.22,.05,.02,0,1.1,-2.632);k.box(VM.tex,1.86,.16,.2,0,.52,-2.67,.04);k.cyl(VM.alu,.03,.03,.25,-.55,.36,-2.62,'z');
 // canopy over the bed
 k.side(wh,[[-2.6,1.205],[-1.02,1.205],[-1.02,1.74],[-1.08,1.79,-1.02,1.79],[-2.5,1.79],[-2.6,1.69,-2.6,1.79]],1.84,0,.04);
 for(const s of[-1,1])vWin(k,A,s,.92,-2.42,-1.2,1.3,1.68,{r:.05});
 k.box(VM.blk,1.5,.42,.02,0,1.5,-2.606,.04);k.box('GL',1.44,.36,.012,0,1.5,-2.615,.03);k.box('tail',.3,.04,.02,0,1.74,-2.612);
 // roof bars and the folded roof tent
 for(const s of[-1,1])k.box(VM.blk,.05,.05,3.1,s*.78,1.86,-1.0,.02);for(const z of[.25,-.6,-1.45,-2.3])k.box(VM.blk,1.66,.035,.05,0,1.86,z,.01);
 k.box(dk,1.44,.26,2.1,0,2.02,-1.45,.07);k.box(VM.alu,1.46,.03,2.12,0,1.97,-1.45,.01);for(const z of[-2.2,-.7])k.box(VM.blk,1.47,.27,.05,0,2.02,z,.01);
 for(const s of[-1,1])k.box(VM.alu,.03,.24,.03,s*.74,1.99,-1.45);
 Object.assign(A,{wr:R,hw:.93,roof:2.15,mg:[0,1.88,.05],solar:[2.16,-1.45,1.4],led:[1.88,.48,1.1],ram:{z:2.72,w:1.9,y:.45},stk:[[.99,-1.0,1.1,2.35],[-.99,-1.0,1.1,2.35]],tanks:[[.88,.58,.35,1.0],[-.88,.58,.35,1.0]],
  arm:[[.93,-2.5,1.05,.65,1.15],[.93,1.12,2.45,.7,1.1]],spot:[.95,2.7],
  wheels:[{x:.8,z:fz,sp:{r:R,w:.27,tr:.022}},{x:-.8,z:fz,sp:{r:R,w:.27,tr:.022}},{x:.8,z:rz,sp:{r:R,w:.27,tr:.022}},{x:-.8,z:rz,sp:{r:R,w:.27,tr:.022}}],
  plates:[[0,.62,2.735,0],[0,.75,-2.634,Math.PI]]});return A};

// Xe Nhà Địa Hình 4x4: an expedition truck: forward-control cab, habitation box on a subframe, big off-road tyres
VB.cruiser=(k,V)=>{const ol=paintM(V.c1),dg=paintM(V.c2),am=paintM(V.c3),A={win:[]};const R=.53,fz=1.9,rz=-1.75;
 k.side(ol,[[1.12,.95],...archB(fz,R,.66,.95),[2.9,.95],[2.98,1.05],[2.98,1.62],[2.94,1.66],[2.74,2.5],[2.62,2.62,2.72,2.61],[1.12,2.62]],2.2,0,.06);
 k.side(VM.glc,[[1.45,1.69],[2.942,1.7],[2.761,2.463],[1.45,2.463]],2.216,0,.008);
 const a=Math.asin((.95-R)/.66);
 for(const s of[-1,1]){k.seg(ol,2.942,1.7,2.761,2.463,s*1.055,.1,.02,.016);k.box(ol,.012,.78,.08,s*1.108,2.08,2.55);
  vSeams(k,s,1.1,1.42,1.42,1.0,1.69,'l');k.box(VM.blk,.03,.05,.16,s*1.115,1.55,1.62,.01);
  k.ring(VM.blk,fz,R,.66,.76,a,Math.PI-a,.18,s*1.1);
  k.box(VM.blk,.24,.04,.34,s*1.06,.78,1.25,.01);k.box(VM.blk,.24,.04,.34,s*1.06,.5,1.25,.01);k.box(VM.blk,.04,.4,.04,s*1.17,.64,1.08);
  k.box(VM.blk,.3,.03,.03,s*1.25,2.25,2.6);k.box(VM.blk,.3,.03,.03,s*1.25,1.85,2.6);k.box(VM.blk,.06,.38,.2,s*1.42,2.05,2.6,.02);k.box(VM.glc,.012,.33,.16,s*1.42,2.05,2.495);
  k.box(VM.blk,.36,.26,.04,s*.86,1.33,2.985,.03);k.box('head',.3,.2,.03,s*.86,1.33,2.998,.04);
  k.cyl(VM.blk,.085,.085,.03,s*.9,.98,3.21,'z',16);k.cyl('head',.07,.07,.03,s*.9,.98,3.222,'z',16);k.box(am,.06,.14,.12,s*.6,.83,3.22,.02);
  A.win.push([s,1.13,1.5,2.5,1.72,2.42])}
 k.box(VM.blk,1.5,.46,.04,0,1.36,2.985,.03);for(let i=0;i<4;i++)k.box(VM.tex,1.44,.04,.02,0,1.18+i*.11,3.0);
 for(const x of[-.2,0,.2])k.box(VM.amb,.1,.05,.06,x,2.645,2.66,.01);
 k.box(ol,2.0,.03,.3,0,2.64,2.84,.01,-.25);
 k.box(VM.blk,2.3,.28,.3,0,.95,3.06,.04);k.cyl(VM.stl,.09,.09,.55,0,.95,3.2,'x',12);k.box(VM.blk,.3,.12,.06,0,.95,3.31,.02);
 // snorkel up the right-hand A pillar
 k.cyl(VM.blk,.06,.06,1.6,-1.16,1.95,2.7);k.box(VM.blk,.16,.14,.24,-1.16,2.78,2.74,.05);k.box(VM.blk,.1,.12,.2,-1.13,1.2,2.78,.03);
 vLiner(k,fz,R,.66,2.0);
 // chassis, axles and subframe (visible under the high body)
 for(const s of[-1,1])k.box(VM.und,.14,.22,6.0,s*.5,.8,-.1);for(const z of[fz,rz]){k.cyl(VM.und,.1,.1,1.7,0,R,z,'x',10);k.box(VM.und,.42,.38,.4,0,R,z,.15)}
 k.cyl(VM.und,.05,.05,3.4,0,.66,.05,'z',8);k.box(VM.und,2.0,.2,4.05,0,1.15,-1.03);
 // habitation box
 k.side(ol,[[-3.05,1.25],[.98,1.25],[.98,3.38],[.9,3.45,.98,3.45],[-2.97,3.45],[-3.05,3.37,-3.05,3.45]],2.4,0,.08);
 for(const s of[-1,1]){k.box(dg,.3,.4,2.0,s*.98,1.04,-.12,.03);for(const z of[-.6,.4])k.box(VM.chr,.02,.04,.14,s*1.135,1.12,z);
  k.box(VM.blk,.46,.03,1.25,s*.92,1.13,rz,.01);k.box(VM.blk,.03,.16,1.25,s*1.15,1.06,rz);k.box(VM.blk,.36,.4,.02,s*.92,.62,-2.4);
  k.box('tail',.22,.1,.03,s*.95,.97,-3.19,.01);k.box(VM.amb,.12,.1,.03,s*.7,.97,-3.19,.01)}
 vWin(k,A,1,1.2,-2.5,-1.6,2.25,2.85,{fr:.07,r:.08});vWin(k,A,1,1.2,-.7,.45,2.25,2.85,{fr:.07,r:.08});vWin(k,A,-1,1.2,-2.3,-1.4,2.25,2.85,{fr:.07,r:.08});vWin(k,A,-1,1.2,.1,.6,2.45,2.85,{fr:.07,r:.08});
 for(const y of[1.55,1.92]){k.box(am,.04,.32,1.3,-1.225,y,-.45,.02);for(const z of[-.9,0])k.box(VM.blk,.05,.36,.05,-1.235,y,z)}
 vSeams(k,1,1.2,-2.95,-2.35,1.4,1.85);
 // rear: door, ladder, spare wheel bracket
 k.box(VM.blk,.72,1.75,.01,0,2.22,-3.053);k.box(ol,.68,1.71,.012,0,2.22,-3.056,.01);k.box(VM.blk,.36,.36,.02,0,2.78,-3.064,.04);k.box('GL',.3,.3,.012,0,2.78,-3.072,.03);k.box(VM.chr,.04,.16,.04,.25,2.1,-3.075);
 vLadder(k,-.85,-3.09,1.05,3.45);k.box(VM.stl,.5,.5,.06,.62,2.2,-3.08,.03);
 k.box(VM.blk,2.3,.2,.16,0,.95,-3.12,.03);
 // roof rack with jerry cans and a crate
 for(const s of[-1,1])k.box(VM.blk,.05,.05,3.5,s*1.08,3.54,-1.05);for(let z=-2.75;z<=.65;z+=.85)k.box(VM.blk,2.2,.04,.05,0,3.54,z);
 for(let i=0;i<4;i++)k.box(VM.blk,.04,.1,.04,(i%2?1:-1)*1.08,3.49,i<2?-2.7:.6);
 for(const x of[-.7,-.45,-.2])k.box(dg,.2,.38,.3,x,3.75,.3,.03);k.box(VM.wood,.8,.35,.55,.5,3.74,-.9,.02);
 Object.assign(A,{wr:R,hw:1.2,roof:3.45,mg:[0,2.62,1.75],solar:[3.58,-2.0,1.9],led:[2.66,2.46,1.5],ram:{z:3.24,w:2.3,y:.78},stk:[[1.12,1.05,1.1,3.1],[-1.12,1.05,1.1,3.1]],tanks:[[1.04,.62,-.1,1.5],[-1.04,.62,-.1,1.5]],
  arm:[[1.2,-2.95,.95,1.32,2.0],[1.1,1.2,2.4,1.0,1.62]],spot:[1.3,3.1],
  wheels:[{x:.92,z:fz,sp:{r:R,w:.38,st:'bead',tr:.045,nb:16}},{x:-.92,z:fz,sp:{r:R,w:.38,st:'bead',tr:.045,nb:16}},{x:.92,z:rz,sp:{r:R,w:.38,st:'bead',tr:.045,nb:16}},{x:-.92,z:rz,sp:{r:R,w:.38,st:'bead',tr:.045,nb:16}}],
  spare:{x:.62,y:2.2,z:-3.32,sp:{r:R,w:.38,st:'bead',tr:.045,nb:16}},plates:[[0,.78,3.212,0],[0,1.2,-3.062,Math.PI]]});return A};

// Xe Buýt Nhà Di Động: a converted school bus (nose-hood type): rub rails, a row of sash windows, twin rear wheels
VB.bus=(k,V)=>{const ye=paintM(V.c1),dk=paintM(V.c2),wt=paintM(V.c3),A={win:[]};const R=.48,fz=2.75,rz=-1.6,hw=1.22;
 const a0=Math.asin((.62-R)/.58),ae=Math.acos((2.65-fz)/.58);
 k.side(ye,[[-3.65,.62],...archB(rz,R,.58,.62),...vArc(fz,R,.58,Math.PI-a0,ae,8),[2.65,1.42],[2.72,1.45],[2.62,2.66],[2.6,2.92],[-3.65,2.92]],2.44,0,.05);
 k.side(wt,[[-3.65,2.92],[2.6,2.92],[2.5,3.08,2.6,3.06],[-3.5,3.08],[-3.65,2.95,-3.65,3.06]],2.44,0,.05);
 vLiner(k,rz,R,.58,2.3);for(const s of[-1,1])vLiner(k,fz,R,.6,.46,s*1.0);
 // windscreen in two panes, front cap with warning lights and the sign
 k.seg(VM.blk,2.722,1.5,2.628,2.6,0,2.3,.02,.008);for(const s of[-1,1])k.seg(VM.glc,2.722,1.53,2.63,2.57,s*.56,1.08,.02,.016);
 for(const s of[-1,1]){k.box(VM.blk,.6,.015,.02,s*.5,1.6,2.75,0,0,0,s*.25);k.cyl(VM.amb,.07,.07,.05,s*.62,2.79,2.63,'z',14);k.cyl('tail',.07,.07,.05,s*1.0,2.79,2.63,'z',14)}
 // hood, grille, round headlamps, fenders
 k.side(ye,[[2.6,.8],[3.52,.8],[3.6,.88],[3.6,1.18],[3.48,1.33,3.6,1.3],[2.62,1.43]],1.6,0,.06);
 k.box(VM.blk,1.0,.3,.04,0,1.0,3.605,.03);for(let i=0;i<4;i++)k.box(VM.chr,.96,.022,.02,0,.9+i*.07,3.625);
 for(const s of[-1,1]){k.cyl(VM.chr,.115,.115,.03,s*.66,1.05,3.6,'z',18);k.cyl('head',.09,.09,.03,s*.66,1.05,3.612,'z',18);k.cyl(VM.amb,.05,.05,.03,s*.66,1.26,3.59,'z',12);
  k.ring(VM.blk,fz,R,.6,.7,.25,2.9,.46,s*1.0);
  k.cyl(VM.blk,.012,.012,.4,s*1.06,1.33,3.3);k.box(VM.blk,.2,.16,.08,s*1.08,1.56,3.32,.06);
  k.box(VM.blk,.26,.03,.03,s*1.33,2.3,2.62);k.box(VM.blk,.26,.03,.03,s*1.33,1.9,2.62);k.box(VM.blk,.06,.44,.22,s*1.47,2.1,2.6,.03);k.box(VM.glc,.012,.4,.18,s*1.47,2.1,2.49)}
 k.box(VM.blk,2.36,.26,.16,0,.72,3.68,.04);
 // rub rails, wrapping round the back
 for(const s of[-1,1]){for(const[z0,z1]of[[-3.65,-1.92],[-1.28,2.43]])k.box(dk,.016,.07,z1-z0,s*1.228,.98,(z0+z1)/2);for(const y of[1.33,1.7])k.box(dk,.016,.07,6.28,s*1.228,y,-.51);
  k.box(VM.blk,.36,.38,.02,s*.9,.4,-2.25);k.box(VM.amb,.012,.05,.1,s*1.226,2.85,2.4)}
 for(const y of[.98,1.33,1.7])k.box(dk,2.44,.07,.016,0,y,-3.658);
 // a row of sash windows; the driver's window on the left, the entrance door on the right
 for(const s of[-1,1])for(let i=0;i<7;i++){const z0=-3.25+i*.74;vWin(k,A,s,hw,z0,z0+.62,1.82,2.6,{fr:.05,r:.04});k.box(VM.blk,.03,.03,.62,s*1.25,2.3,z0+.31)}
 vWin(k,A,1,hw,1.95,2.48,1.82,2.6,{g:VM.glc,fr:.05,r:.04});
 k.box(VM.blk,.03,1.9,.62,-1.235,1.66,2.24);for(const y of[1.18,2.08])for(const z of[2.08,2.4])k.box(VM.glc,.012,.8,.27,-1.252,y,z,.02);
 // back: emergency door, windows, lamps, ladder
k.box(VM.blk,.82,2.1,.01,0,1.8,-3.652);k.box(ye,.78,2.06,.012,0,1.8,-3.655,.01);k.box(VM.blk,.6,.6,.02,0,2.35,-3.665,.04);k.box('GL',.54,.54,.012,0,2.35,-3.673,.03);
 for(const s of[-1,1]){k.box(VM.blk,.62,.52,.02,s*.78,2.4,-3.662,.04);k.box('GL',.56,.46,.012,s*.78,2.4,-3.67,.03);
  k.cyl('tail',.08,.08,.03,s*1.0,1.25,-3.665,'z',16);k.cyl('tail',.08,.08,.03,s*1.0,1.45,-3.665,'z',16);k.cyl(VM.amb,.07,.07,.03,s*1.0,1.07,-3.665,'z',16);
  k.cyl(VM.amb,.06,.06,.04,s*.55,2.8,-3.67,'z',12);k.cyl('tail',.06,.06,.04,s*.95,2.8,-3.67,'z',12)}
 k.box(VM.blk,2.4,.26,.18,0,.68,-3.73,.04);vLadder(k,.98,-3.72,.85,3.08);
 // roof: air conditioner, escape hatches; chassis
 k.box(VM.ac,.85,.28,1.0,0,3.2,-.9,.08);for(const z of[.9,-2.6])k.box(VM.smoke,.7,.05,.7,0,3.1,z,.03);
 for(const s of[-1,1])k.box(VM.und,.16,.2,6.6,s*.55,.55,-.4);k.box(VM.und,.6,.3,1.0,-.6,.47,.6,.05);k.cyl(VM.alu,.04,.04,.3,.7,.42,-3.6,'z');
 Object.assign(A,{wr:R,hw,roof:3.08,mg:[0,3.08,1.55],solar:[3.08,-2.0,2.1],led:[3.06,2.42,1.7],ram:{z:3.72,w:2.3,y:.58},stk:[[1.28,2.3,1.0,3.4],[-1.28,2.3,1.0,3.4]],tanks:[[1.12,.45,.55,1.4],[-1.12,.45,.55,1.4]],
  arm:[[1.22,-3.5,2.45,.75,1.3]],spot:[1.0,3.7],
  wheels:[{x:1.0,z:fz,sp:{r:R,w:.28,st:'steel'}},{x:-1.0,z:fz,sp:{r:R,w:.28,st:'steel'}},{x:.9,z:rz,sp:{r:R,w:.26,st:'steel',dual:1}},{x:-.9,z:rz,sp:{r:R,w:.26,st:'steel',dual:1}}],
  plates:[[0,.72,3.765,0],[0,.98,-3.668,Math.PI]],signs:[['NHÀ DI ĐỘNG','#1b1f26','#ffcf4a',0,2.79,2.635,1.1,.2,0],['XE BUÝT NHÀ DI ĐỘNG',V.c1,'#1b1f26',1.233,1.515,-.5,2.6,.24,Math.PI/2],['XE BUÝT NHÀ DI ĐỘNG',V.c1,'#1b1f26',-1.233,1.515,-.5,2.6,.24,-Math.PI/2]]});return A};

// Xe Quân Sự Rada: an armoured 4x4 (MRAP type) in camouflage: armoured hull, slab-sided cabin, radar mast, roof gun ring and rocket pods
VB.mil=(k,V)=>{const ol=paintM(V.c1),dg=paintM(V.c2),tn=paintM(V.c3),A={win:[]};const R=.6,fz=2.05,rz=-1.85,a=Math.asin((.9-R)/.74);
 k.side(ol,[[-3.1,.9],...archB(rz,R,.74,.9),...archB(fz,R,.74,.9),[3.12,.9],[3.22,1.05],[3.22,1.62],[3.08,1.74],[1.78,1.88],[1.32,2.66],[1.18,2.74],[-2.98,2.74],[-3.1,2.62]],2.44,0,.06);
 // armoured windscreen in two panes
 k.seg('GL',1.8,1.92,1.34,2.62,0,2.0,.03,.012);k.seg(VM.blk,1.8,1.92,1.34,2.62,0,.08,.035,.025);for(const s of[-1,1])k.seg(VM.blk,1.8,1.92,1.34,2.62,s*1.02,.07,.035,.025);
 // camouflage patches on the sides and roof
 const CM=[[-2.4,2.25,1.1,.38,dg],[-1.5,1.62,1.3,.3,tn],[-.15,1.7,.9,.26,dg],[.65,1.3,1.2,.36,dg],[-.6,1.13,.7,.2,tn],[2.55,1.48,.9,.16,tn],[-2.75,1.42,.5,.3,tn],[1.15,1.72,.5,.22,tn]];
 for(const s of[-1,1])for(const[z,y,l,h,m]of CM)k.box(m,.012,h,l,s*1.226,y,z*(s>0?1:.96)+(s>0?0:.08),Math.min(h,l)*.45);
 for(const[x,z,w,l,m]of[[-.55,-2.4,.9,.8,dg],[.6,-.2,.7,1.1,tn],[-.4,.7,.8,.5,dg]])k.box(m,w,.012,l,x,2.746,z,Math.min(w,l)*.45);
 for(const s of[-1,1]){
  // doors, armoured windows, handles, mirrors
  vSeams(k,s,1.22,.2,1.28,1.0,2.62);vSeams(k,s,1.22,-1.28,.12,1.0,2.62);
  vWin(k,A,s,1.22,.38,1.08,1.98,2.45,{fr:.07,r:.04});vWin(k,A,s,1.22,-1.06,-.36,1.98,2.45,{fr:.07,r:.04});vWin(k,A,s,1.22,-2.7,-2.05,2.14,2.42,{fr:.05,r:.03});
  for(const z of[.42,-1.02])k.box(VM.chr,.03,.04,.16,s*1.24,1.82,z);
  k.box(VM.blk,.22,.03,.03,s*1.32,2.2,1.55);k.box(VM.blk,.06,.24,.15,s*1.45,2.2,1.55,.02);
  // fender flares and wheel-well liners, side step, stowage box
  for(const c of[fz,rz])k.ring(VM.blk,c,R,.74,.84,a,Math.PI-a,.22,s*1.13);
  k.box(VM.blk,.22,.05,2.2,s*1.28,.98,.08,.01);for(const z of[-.8,.95])k.box(VM.blk,.08,.18,.06,s*1.2,1.05,z);
  k.box(dg,.16,.5,1.0,s*1.3,1.35,-2.6,.03);for(const z of[-2.95,-2.25])k.box(VM.blk,.17,.04,.06,s*1.3,1.5,z);
  // front: lamps behind guards; rear: lamps
  k.box(VM.blk,.34,.26,.04,s*.92,1.42,3.23,.03);k.box('head',.26,.18,.03,s*.92,1.42,3.245,.03);for(const o of[-.08,.08])k.box(VM.blk,.03,.26,.03,s*.92+o,1.42,3.28);
  k.box(VM.amb,.12,.08,.03,s*.62,1.2,3.235,.01);
  k.box('tail',.16,.12,.03,s*1.0,1.3,-3.115,.01);k.box(VM.amb,.16,.08,.03,s*1.0,1.17,-3.115,.01);
  // whip antennas at the rear corners
  k.cyl(VM.blk,.05,.06,.12,s*1.02,2.8,-2.9,'y',8);k.cyl(VM.blk,.01,.016,2.4,s*1.02,4.06,-2.9,'y',5)}
 // grille, bumpers, winch, tow hooks
 k.box(VM.blk,1.3,.5,.03,0,1.32,3.225);for(let i=0;i<6;i++)k.box(VM.tex,.05,.44,.02,-.5+i*.2,1.32,3.24);
 k.box(VM.blk,2.5,.32,.3,0,.98,3.32,.04);k.cyl(VM.stl,.09,.09,.5,0,.98,3.43,'x',12);for(const s of[-1,1])k.box(paintM('#b8321e'),.06,.14,.12,s*1.05,.98,3.5,.02);
 k.box(VM.blk,2.4,.26,.24,0,.92,-3.2,.03);k.box(VM.blk,.92,1.5,.01,0,1.85,-3.105);k.box(ol,.88,1.46,.012,0,1.85,-3.108,.01);k.box(VM.chr,.04,.16,.04,.36,1.7,-3.125);
 for(const x of[-.7,.7])k.box(VM.blk,.06,.06,.08,x,.98,3.5);
 // hood: vents and lifting eyes
 for(let i=0;i<5;i++)k.seg(VM.tex,3.0-i*.12,1.75+i*.013,2.94-i*.12,1.755+i*.013,0,1.1,.02,.01);
 // chassis, axles and differentials under the hull
 for(const s of[-1,1])k.box(VM.und,.16,.24,6.0,s*.55,.78,0);for(const z of[fz,rz]){k.cyl(VM.und,.11,.11,1.85,0,R,z,'x',10);k.box(VM.und,.45,.4,.42,0,R,z,.15)}
 k.cyl(VM.und,.05,.05,3.6,0,.66,.1,'z',8);vLiner(k,fz,R,.74,2.1);vLiner(k,rz,R,.74,2.1);
 // roof: rails, gun ring, radar base and mast, the rocket pods
 for(const s of[-1,1])k.box(VM.blk,.05,.06,4.1,s*1.1,2.79,-.95);k.cyl(VM.blk,.44,.44,.06,0,2.77,.45,'y',18);
 k.cyl(VM.blk,.22,.26,.14,0,2.82,-2.35,'y',12);k.cyl(VM.stl,.05,.05,.66,0,3.2,-2.35,'y',8);
 const pods=[];for(const s of[-1,1]){const px=s*.78;k.box(VM.blk,.3,.12,.7,px,2.83,-.75,.02);k.box(dg,.56,.46,1.3,px,3.12,-.75,.05);k.box(VM.blk,.58,.06,.06,px,3.12,-1.15);
  for(const dx of[-.13,.13])for(const dy of[-.11,.11]){k.cyl(VM.blk,.095,.095,.03,px+dx,3.12+dy,-.095,'z',12);k.cyl(paintM('#c8402e'),.04,.07,.05,px+dx,3.12+dy,-.11,'z',10);pods.push([px+dx,3.12+dy,0])}}
 Object.assign(A,{wr:R,hw:1.22,roof:2.76,mg:[0,2.78,.45],solar:[2.78,-1.6,.9],led:[2.76,1.1,1.6],ram:{z:3.36,w:2.5,y:.82},stk:[[1.26,-2.95,1.2,3.05],[-1.26,-2.95,1.2,3.05]],tanks:[[1.06,.62,.1,1.2],[-1.06,.62,.1,1.2]],
  arm:[[1.22,-1.3,1.3,1.0,1.85]],spot:[2.9,1.3],pods,radar:[0,3.53,-2.35],
  wheels:[{x:.98,z:fz,sp:{r:R,w:.42,st:'bead',tr:.05,nb:16}},{x:-.98,z:fz,sp:{r:R,w:.42,st:'bead',tr:.05,nb:16}},{x:.98,z:rz,sp:{r:R,w:.42,st:'bead',tr:.05,nb:16}},{x:-.98,z:rz,sp:{r:R,w:.42,st:'bead',tr:.05,nb:16}}],
  spare:{x:0,y:1.85,z:-3.36,sp:{r:R,w:.42,st:'bead',tr:.05,nb:16}},plates:[[-.75,.98,3.476,0],[.66,.92,-3.326,Math.PI]]});return A};

/* ---------- number plates and painted signs ---------- */
// a random plate: civil cars in the province-letter-number style, army ones red with white letters
const PLP=[11,12,14,15,17,18,19,20,21,22,23,24,25,26,27,28,29,30,34,35,36,37,38,43,47,48,49,50,51,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,81,82,83,84,85,86,88,89,90,92,93,94,95,97,98,99];
function vRandPlate(mil,r=Math.random){const d=n=>String(r()*10**n|0).padStart(n,'0');
 if(mil)return['KA','KB','KC','KD','QA','QB','QK','TC','TH','BB','BC','HB'][r()*12|0]+'-'+d(2)+'-'+d(2);
 return PLP[r()*PLP.length|0]+'ABCDEFGHKLMNPSTVX'[r()*17|0]+'-'+d(3)+'.'+d(2)}
function vPlateDraw(g,t,y,h,mil){g.fillStyle=mil?'#b8221c':'#f4f4f0';g.fillRect(0,y,256,h);g.strokeStyle=mil?'#f4f4f0':'#111';g.lineWidth=4;g.strokeRect(3,y+3,250,h-6);
 g.fillStyle=mil?'#ffffff':'#111';g.font='800 '+(mil?38:36)+'px "Be Vietnam Pro",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,128,y+h/2+2,236)}
const VTX={};
function vPlateTex(t,mil){const key='pl'+t;if(VTX[key])return VTX[key];const c=document.createElement('canvas');c.width=256;c.height=56;vPlateDraw(c.getContext('2d'),t,0,56,mil);
 const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=4;return VTX[key]=x}
const vSignTex=(t,bg,fg)=>VTX[t+bg]||(VTX[t+bg]=txtTex(t,bg,fg,512,64,34));

/* ---------- bolt-on mods, placed from each body's anchor points ---------- */
function vModParts(cp,A,M){const T2=Math.PI/2;
 {const g=new T.Group(),k=vkit(),r=A.ram,w=r.w,z=r.z+.1;cp.add(g);M.ram=g;
  for(const y of[r.y+.1,r.y+.55])k.cyl(VM.stl,.06,.06,w,0,y,z,'x',10);for(const x of[-.45,-.15,.15,.45])k.cyl(VM.stl,.055,.055,.62,x*w,r.y+.32,z,'y',8);
  for(const s of[-1,1])k.box(VM.arm,w*.53,.4,.06,s*w*.245,r.y+.16,z+.12+w*.09,.02,0,s*.36);
  for(let i=0;i<7;i++){const x=(i/6-.5)*w*.86,c=new T.ConeGeometry(.06,.36,6);c.rotateX(T2);k.put(VM.chr,c.translate(x,r.y+.12+(i%2)*.45,i%2?z+.25:z+.12+w*.182-Math.abs(x)*.376+.16))}
  for(const{g:geo,m}of k.geos()){const me=new T.Mesh(geo,m);me.castShadow=true;g.add(me)}}
 {const g=new T.Group();g.position.set(...A.mg);cp.add(g);M.mg=g;const steel={metalness:.6,roughness:.35};
  rbox(.62,.16,.62,'#3a3e44',0,.08,0,g,steel);const yaw=new T.Group();yaw.position.y=.16;g.add(yaw);
  const ped=new T.Mesh(new T.CylinderGeometry(.1,.14,.42,10),STD('#2c3036',steel));ped.position.y=.21;yaw.add(ped);
  rbox(.24,.24,.72,'#2e3238',0,.5,.05,yaw,steel);rbox(.2,.16,.3,'#4a5a3a',.22,.44,-.05,yaw);rbox(.54,.42,.05,'#555b62',0,.56,.45,yaw,steel);
  const br=new T.Mesh(new T.CylinderGeometry(.045,.05,1.05,8).rotateX(T2),STD('#1e2024',steel));br.position.set(0,.53,.85);yaw.add(br);
  const fl=new T.Mesh(new T.CylinderGeometry(.075,.075,.18,8).rotateX(T2),STD('#1e2024',steel));fl.position.set(0,.53,1.36);yaw.add(fl);
  M.yaw=yaw;M.muz=new T.Object3D();M.muz.position.set(0,.53,1.5);yaw.add(M.muz)}
 const grp=(key,fill)=>{const g=new T.Group(),k=vkit();fill(k);for(const{g:geo,m}of k.geos()){const me=new T.Mesh(geo,m);me.castShadow=true;g.add(me)}cp.add(g);M[key]=g;return g};
 grp('cage',k=>{for(const[s,x,z0,z1,y0,y1]of A.win){const X=s*(x+.035),n=Math.max(2,Math.round((z1-z0)/.15));for(let i=0;i<=n;i++)k.box(VM.cage,.035,y1-y0+.08,.035,X,(y0+y1)/2,z0+(z1-z0)*i/n);for(const y of[y0-.02,y1+.02])k.box(VM.cage,.035,.035,z1-z0+.05,X,y,(z0+z1)/2)}});
 grp('turbo',k=>{for(const[x,z,y0,y1]of A.stk){k.cyl(VM.chr,.08,.1,y1-y0,x,(y0+y1)/2,z,'y',12);k.cyl(VM.blk,.11,.09,.16,x,y1+.06,z,'y',12);for(const y of[y0+.4,y1-.5])k.box(VM.blk,.12,.05,.06,x,y,z)}});
 grp('xtank',k=>{for(const[x,y,z,l]of A.tanks){k.cyl(VM.tank,.2,.2,l,x,y,z,'z',14);for(const o of[-.35,.35])k.cyl(VM.blk,.21,.21,.04,x,y,z+o*l,'z',14);k.cyl(VM.alu,.05,.05,.06,x,y+.2,z+l*.3,'y',8)}})}

/* ---------- assemble a van ---------- */
const VBC={},RADARS=[];   // RADARS: [dish group, van root] of every military vehicle's radar (turned in p6r.js)
function mkVanModel(type,{own=true}={}){
 if(!VB[type])type='van';const V=VT[type],root=new T.Group(),body=new T.Group();root.add(body);const cp=new T.Group();body.add(cp);
 if(!VBC[type]){const k=vkit(),A=VB[type](k,V);VBC[type]={geos:k.geos(),A}}
 const{geos,A}=VBC[type];
 const GL=refl(new T.MeshStandardMaterial({color:'#1f2830',roughness:.06,metalness:.6,emissive:'#ffb35a',emissiveIntensity:0}),2.0);
 const head=new T.MeshStandardMaterial({color:'#fff6d8',roughness:.1,metalness:.3,emissive:'#fff2c0',emissiveIntensity:.2});
 const tail=new T.MeshStandardMaterial({color:'#9a1016',roughness:.25,emissive:'#ff2418',emissiveIntensity:.1});
 const LED=new T.MeshStandardMaterial({color:'#ffffff',emissive:'#eaf6ff',emissiveIntensity:0});
 const IM={GL,head,tail,LED};
 for(const{g,m}of geos){const me=new T.Mesh(g,typeof m=='string'?IM[m]:m);me.castShadow=true;me.receiveShadow=true;cp.add(me)}
 const wheels=A.wheels.map(w=>{const p=new T.Group();p.rotation.order='YXZ';p.position.set(w.x,A.wr,w.z);const m=vWheel(w.sp);if(w.x<0)m.rotation.y=Math.PI;p.add(m);cp.add(p);return p});
 if(A.spare){const s=vWheel(A.spare.sp);s.position.set(A.spare.x,A.spare.y,A.spare.z);s.rotation.y=Math.PI/2;cp.add(s)}
 // its plate: your own vans keep theirs in the save, the others get a new one
 const pt=own&&S?(S.plates||(S.plates={}))[type]||(S.plates[type]=vRandPlate(!!V.mil)):vRandPlate(!!V.mil);
 const pm=new T.MeshStandardMaterial({map:vPlateTex(pt,!!V.mil),roughness:.4});for(const[x,y,z,ry]of A.plates){const p=new T.Mesh(new T.PlaneGeometry(.52,.115),pm);p.position.set(x,y,z);p.rotation.y=ry;cp.add(p)}
 for(const[t,bg,fg,x,y,z,w,h,ry]of A.signs||[]){const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:vSignTex(t,bg,fg)}));p.position.set(x,y,z);p.rotation.y=ry;cp.add(p)}
 // furniture shown on the outside: solar panels, side armour, LED light bar
 const solar=new T.Group();cp.add(solar);{const k=vkit(),[y,z,w]=A.solar,pw=(w-.06)/2;for(const s of[-1,1]){const x=s*(pw/2+.03);k.box(VM.alu,pw,.04,1.0,x,y+.06,z,.01);k.box(VM.cell,pw-.04,.02,.96,x,y+.085,z);
   for(let i=1;i<4;i++)k.box(VM.alu,pw-.04,.004,.008,x,y+.097,z-.48+i*.24);k.box(VM.alu,.008,.004,.96,x,y+.097,z);for(const o of[-.4,.4])k.box(VM.blk,.05,.05,.05,x,y+.02,z+o)}
  for(const{g,m}of k.geos()){const me=new T.Mesh(g,m);me.castShadow=true;solar.add(me)}}
 const armor=new T.Group();cp.add(armor);{const k=vkit();for(const[h,z0,z1,y0,y1]of A.arm)for(const s of[-1,1]){k.box(VM.arm,.06,y1-y0,z1-z0,s*(h+.05),(y0+y1)/2,(z0+z1)/2,.02);for(let z=z0+.2;z<z1-.1;z+=.45)for(const y of[y0+.08,y1-.08])k.cyl(VM.chr,.022,.022,.02,s*(h+.085),y,z,'x',6)}
  const r=A.ram;k.box(VM.arm,r.w*.92,.34,.07,0,r.y+.3,r.z+.03,.03);for(const{g,m}of k.geos()){const me=new T.Mesh(g,m);me.castShadow=true;armor.add(me)}}
 const led=new T.Group();cp.add(led);{const[y,z,w]=A.led;const hs=new T.Mesh(new RoundedBoxGeometry(w+.06,.16,.14,2,.03),VM.blk);hs.position.set(0,y+.1,z-.02);const lm=new T.Mesh(new RoundedBoxGeometry(w,.11,.04,2,.015),LED);lm.position.set(0,y+.1,z+.05);led.add(hs,lm)}
 const M={};vModParts(cp,A,M);
 const v={type,root,body,wheels,wr:A.wr,solar,armor,led,LED,GL,head,tail,M,spin:0,plate:pt};
 // the military vehicle: a turning radar dish (RADARS, p6r.js) and the rocket pods' muzzles
 if(A.radar){const g=new T.Group();g.position.set(...A.radar);cp.add(g);const sm=STD('#c4cabd',{roughness:.5,metalness:.3}),dk=STD('#2a2e2a');
  const dish=new T.Mesh(new T.SphereGeometry(.46,18,8,0,Math.PI*2,0,.62).rotateX(-Math.PI/2).translate(0,.1,.44),new T.MeshStandardMaterial({color:'#c4cabd',roughness:.5,metalness:.3,side:T.DoubleSide}));dish.castShadow=true;
  const arm=new T.Mesh(new T.BoxGeometry(.08,.08,.5).translate(0,.1,.12),dk),hub=new T.Mesh(new T.CylinderGeometry(.09,.11,.2,10),dk),feed=new T.Mesh(new T.CylinderGeometry(.02,.02,.42,6).rotateX(Math.PI/2).translate(0,.1,.32),dk);
  const tip=new T.Mesh(new T.SphereGeometry(.045,8,6),new T.MeshBasicMaterial({color:'#ff3a2a'}));tip.position.set(0,.24,0);g.add(dish,arm,hub,feed,tip);v.radar=g;RADARS.push([g,root])}
 if(A.pods)v.pods=A.pods;
 if(own){const spot=new T.SpotLight('#fff1cc',0,45,.5,.45,1.1);spot.position.set(0,A.spot[0],A.spot[1]);spot.target.position.set(0,0,24);root.add(spot,spot.target);
  const marker=new T.Mesh(new T.ConeGeometry(.45,1,8),new T.MeshBasicMaterial({color:'#ff7a1a'}));marker.rotation.x=Math.PI;marker.position.y=4.6;root.add(marker);v.spot=spot;v.marker=marker}
 return v}

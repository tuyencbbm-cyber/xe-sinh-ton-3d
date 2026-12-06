/* ---------- military vehicles: tank (T-54/55 type), fighter (MiG-21 type), light plane (high-wing four-seater) ----------
   Same envelope and moving parts as before (root on the ground, nose +z):
   tank: tur group at (0,1.5,-.2) turning about y, bar group at (0,.45,1.6) in it, muzzle 4.3 ahead of bar;
   jet: gear group, exhaust glow disc at (0,1.3,-6.52); plane: gear group, prop group at (0,1.25,3.95). */
const MM={ol:vmat('#4d5834',{roughness:.8,metalness:.12}),od:vmat('#3b4428',{roughness:.82,metalness:.1}),trk:vmat('#2f2d28',{roughness:.7,metalness:.45}),
 rub:vmat('#1b1b19',{roughness:.95}),gun:vmat('#30361f',{roughness:.6,metalness:.3}),stl:vmat('#3a3d40',{metalness:.6,roughness:.45}),canvas:vmat('#5e5a42',{roughness:.96}),
 slv:refl(vmat('#b4bbc1',{metalness:.7,roughness:.3}),1.1),dgr:vmat('#474d53',{roughness:.55,metalness:.35}),rad:vmat('#3a4044',{roughness:.6}),noz:vmat('#2b2825',{metalness:.6,roughness:.5}),
 mis:vmat('#eceee9',{roughness:.4}),wht:vmat('#f2f1ec',{roughness:.32,metalness:.05}),red:vmat('#c4282a',{roughness:.4}),blu:vmat('#22416e',{roughness:.4}),
 grn:vmat('#1e9a4a',{roughness:.3,emissive:'#0d4a22',emissiveIntensity:.5}),rdl:vmat('#d02020',{roughness:.3,emissive:'#5a0a0a',emissiveIntensity:.5}),prop:vmat('#26272a',{roughness:.5,metalness:.3}),yel:vmat('#e6c229',{roughness:.4})};
const MMX={};
// a decal texture: transparent ground, drawn by f
function mmTex(key,f,w=256,h=128){if(MMX[key])return MMX[key];const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f(g,w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return MMX[key]=new T.MeshStandardMaterial({map:t,alphaTest:.4,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2})}
const mmNum=(t,col)=>mmTex('n'+t+col,(g,w,h)=>{g.font='900 92px "Be Vietnam Pro",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle=col=='#ffffff'?'rgba(0,0,0,0)':'#ffffff';g.strokeText(t,w/2,h/2+4);g.fillStyle=col;g.fillText(t,w/2,h/2+4)});
// air force roundel: yellow star on a red disc with a yellow ring
const mmStar=()=>mmTex('star',(g,w,h)=>{const c=w/2;g.fillStyle='#e8c228';g.beginPath();g.arc(c,c,c-2,0,Math.PI*2);g.fill();g.fillStyle='#c8202a';g.beginPath();g.arc(c,c,c*.84,0,Math.PI*2);g.fill();
 g.fillStyle='#f2d02a';g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?c*.27:c*.7;g.lineTo(c+r*Math.cos(a),c+r*Math.sin(a))}g.fill()},128,128);
const mmReg=t=>mmTex('r'+t,(g,w,h)=>{g.font='800 70px "Be Vietnam Pro",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#1d2a3a';g.fillText(t,w/2,h/2+3)},512,96);
// decal list item: [material, w, h, x, y, z, ry, rx]
function mmDecals(grp,list){for(const[m,w,h,x,y,z,ry=0,rx=0]of list){const p=new T.Mesh(new T.PlaneGeometry(w,h),m);p.position.set(x,y,z);p.rotation.set(rx,ry,0,'YXZ');p.receiveShadow=true;grp.add(p)}}
function mmGroup(geos){const g=new T.Group();for(const{g:geo,m}of geos){const me=new T.Mesh(geo,m);me.castShadow=true;me.receiveShadow=true;g.add(me)}return g}
const MMG={};

function mmTank(){const H=vkit(),U=vkit(),B=vkit(),O=MM.ol;
 // hull: lower and upper glacis, deck, rear plate
 H.side(O,[[-3.05,.48],[2.6,.48],[3.28,1.0],[2.42,1.45],[-2.98,1.46],[-3.15,1.22]],2.16,0,.04,4);
 for(const s of[-1,1]){const c=s*1.4;
  // track: a loop round the rear sprocket and front idler, cleats along the top run
  H.side(MM.trk,[[-2.5,0],[2.45,0],...vArc(2.95,.62,.34,-1.2,Math.PI/2,6),...vArc(-2.95,.6,.34,Math.PI/2,Math.PI+1.2,6)],.6,c,.02,4);
  for(let z=-2.85;z<2.9;z+=.17)H.box(MM.trk,.64,.035,.07,c,.97,z);
  for(let z=-2.4;z<2.4;z+=.17)H.box(MM.trk,.64,.03,.07,c,.015,z);
  // five big road wheels with rubber tyres, the "starfish" spokes and hubs
  for(const z of[2.05,1.15,.25,-.7,-1.65]){H.cyl(MM.rub,.41,.41,.17,s*1.6,.41,z,'x',18);H.cyl(O,.355,.33,.06,s*1.7,.41,z,'x',18);H.cyl(MM.rub,.41,.41,.15,s*1.22,.41,z,'x',14);
   for(let i=0;i<5;i++){const a=i/5*Math.PI*2+.3;H.cyl(MM.od,.075,.075,.02,s*1.735,.41+.21*Math.cos(a),z+.21*Math.sin(a),'x',8)}H.cyl(MM.stl,.1,.12,.08,s*1.75,.41,z,'x',10)}
  H.cyl(MM.od,.3,.3,.2,s*1.58,.6,-2.95,'x',16);for(let i=0;i<13;i++){const a=i/13*Math.PI*2;H.box(MM.trk,.2,.08,.1,s*1.58,.6+.33*Math.cos(a),-2.95+.33*Math.sin(a),0,a)}
  H.cyl(MM.od,.3,.3,.16,s*1.58,.62,2.95,'x',16);H.cyl(MM.stl,.1,.1,.1,s*1.69,.62,2.95,'x',10);
  // fenders with the front mudguards
  H.box(O,.68,.03,6.3,c,1.08,-.05);H.seg(O,3.1,1.08,3.42,.88,c,.68,.03);
  H.cyl(O,.02,.02,1.5,s*1.08,1.3,-.5,'z',4)}
 // right fender: fuel tanks; left fender: stowage boxes and the exhaust
 for(const z of[-.55,-1.45,-2.35])H.box(O,.58,.48,.84,-1.4,1.34,z,.04);
 for(const z of[.5,-1.2])H.box(MM.od,.52,.34,.9,1.4,1.27,z,.03);H.box(MM.stl,.4,.16,.5,1.4,1.17,-2.6,.03);
 // rear: two long-range fuel drums on brackets; engine deck louvres
 for(const s of[-1,1]){H.cyl(O,.3,.3,.98,s*.58,1.18,-3.48,'x',14);for(const e of[-.3,.3])H.cyl(MM.od,.31,.31,.04,s*.58+e,1.18,-3.48,'x',14);H.box(MM.stl,.06,.5,.12,s*.58,.98,-3.25)}
 H.box(MM.od,1.7,.04,1.3,0,1.47,-2.2,.02);for(let i=0;i<7;i++)H.box(MM.trk,1.6,.025,.05,0,1.5,-2.75+i*.18);
 // glacis: driver's hatch and periscopes, headlights with guards, spare track links, towing hooks, splash board
 H.cyl(MM.od,.27,.27,.06,.55,1.45,2.05,'y',14);H.box(MM.stl,.18,.08,.08,.55,1.49,2.35,.02);
 for(const s of[-1,1]){H.cyl(MM.stl,.09,.1,.12,s*.9,1.3,2.8,'z',10);H.cyl(VM.glc,.075,.075,.02,s*.9,1.3,2.87,'z',10);H.box(MM.stl,.5,.2,.08,s*.35,.62,3.12,.02,-.6)}
 for(let i=0;i<4;i++)H.seg(MM.trk,3.2-i*.17,1.05+i*.12,3.08-i*.17,1.13+i*.12,-.55,.55,.05,.02);
 H.seg(O,2.85,1.22,2.62,1.37,.0,1.4,.03,.06);
 // turret: cast dome, ring, mantlet, commander's cupola, loader's hatch with the 12.7 mm AA gun, IR searchlight, rails, stowage
 const dome=new T.SphereGeometry(1.2,24,10,0,Math.PI*2,0,Math.PI/2);dome.scale(1,.62,1.15);U.put(O,dome.translate(0,.06,-.05));
 U.cyl(MM.od,1.17,1.22,.12,0,.04,-.05,'y',24);U.cyl(O,.4,.46,.55,0,.38,1.2,'z',16);
 U.cyl(O,.33,.36,.2,.45,.74,-.35,'y',14);U.cyl(MM.od,.3,.3,.05,.45,.86,-.35,'y',14);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;U.box(VM.glc,.08,.06,.03,.45+.34*Math.sin(a),.76,-.35+.34*Math.cos(a),0,0,a)}
 U.cyl(MM.od,.28,.28,.06,-.48,.72,-.3,'y',14);U.cyl(MM.stl,.035,.035,.3,-.48,.88,-.12,'y',6);U.box(MM.gun,.1,.13,.75,-.48,1.06,.12,.02);U.cyl(MM.gun,.025,.025,.95,-.48,1.08,.95,'z',6);
 U.box(MM.od,.12,.18,.24,-.36,1.0,.05,.02);
 U.cyl(MM.stl,.17,.17,.26,-.62,.68,1.0,'z',14);U.cyl(VM.glc,.15,.15,.02,-.62,.68,1.135,'z',14);U.box(MM.stl,.06,.18,.06,-.62,.53,1.0);
 for(const s of[-1,1]){U.cyl(O,.022,.022,1.3,s*1.06,.36,-.2,'z',4);for(const z of[-.8,.4])U.box(O,.05,.06,.05,s*1.02,.36,z)}
 U.box(MM.canvas,1.3,.3,.32,0,.28,-1.42,.12);U.box(MM.od,.5,.35,.3,.75,.3,-1.15,.03,0,.5);
 // gun: canvas mantlet cover, long 100 mm barrel with the bore evacuator
 B.cyl(MM.canvas,.24,.32,.48,0,0,.12,'z',12);B.cyl(MM.gun,.085,.095,4.2,0,0,2.2,'z',12);B.cyl(MM.gun,.095,.15,.12,0,0,3.05,'z',12);B.cyl(MM.gun,.15,.15,.42,0,0,3.32,'z',14);
 B.cyl(MM.gun,.15,.095,.12,0,0,3.59,'z',12);B.cyl(MM.gun,.1,.1,.12,0,0,4.26,'z',12);
 return{H:H.geos(),U:U.geos(),B:B.geos()}}

// the fuselage of a MiG-21: tube with the nose intake, radius along t (0 tail .. 1 nose)
function mmJet(){const k=vkit(),G=vkit(),S=MM.slv,L=12;
 const rf=t=>t<.06?.5+t/.06*.12:t<.16?.62+(t-.06)*.4:t<.66?.66:t<.9?.66-(t-.66)*.6:.516-(t-.9)*.45;
 const pts=[];for(let i=0;i<=26;i++){const t=i/26;pts.push(new T.Vector2(rf(t),(t-.5)*L))}const fus=new T.LatheGeometry(pts,22).rotateX(Math.PI/2);fus.scale(1,1.04,1);k.put(S,fus.translate(0,1.3,0));
 const lip=new T.TorusGeometry(.45,.035,6,22);k.put(S,lip.translate(0,1.3,6.0));k.cyl(MM.noz,.44,.44,.02,0,1.3,5.9,'z',20);
 k.put(MM.rad,new T.ConeGeometry(.3,.8,16).rotateX(Math.PI/2).translate(0,1.3,6.25));k.cyl(MM.stl,.022,.022,1.2,0,1.78,6.25,'z',6);
 // canopy and the dorsal spine running back to the fin, anti-glare panel ahead of the windscreen
 const can=new T.SphereGeometry(1,16,10);can.scale(.4,.36,1.05);k.put(VM.glc,can.translate(0,1.86,3.15));k.box(S,.5,.06,.5,0,1.86,2.15,.02);
 k.box(S,.44,.34,5.0,0,1.9,-.2,.14);k.seg(S,-2.7,2.05,-4.6,1.85,0,.36,.12);k.box(MM.dgr,.5,.02,.9,0,1.93,4.4,.01);
 // delta wings, tailplanes, swept fin and the ventral fin
 for(const s of[-1,1]){const w=[[.4,1.5],[3.6,-2.65],[3.6,-3.0],[.4,-3.3]].map(([a,b])=>[s*a,b]);if(s<0)w.reverse();k.put(S,finSide(w,.12).translate(0,1.12,0));
  const tp=[[.4,-4.25],[2.0,-5.5],[2.0,-5.78],[.4,-5.8]].map(([a,b])=>[s*a,b]);if(s<0)tp.reverse();k.put(S,finSide(tp,.09).translate(0,1.3,0));
  k.box(MM.dgr,.07,.08,.8,s*2.4,1.18,-1.4);
  // R-3 missiles on pylons under each wing
  k.box(S,.08,.18,1.1,s*2.2,1.0,-1.2,.02);k.cyl(MM.mis,.065,.065,2.6,s*2.2,.84,-1.1,'z',10);k.put(VM.glc,new T.ConeGeometry(.065,.22,10).rotateX(Math.PI/2).translate(s*2.2,.84,.31));
  for(const a of[0,Math.PI/2])for(const z of[-.15,-2.25])k.box(MM.mis,.34,.012,.16,s*2.2,.84,z,0,0,0,a)}
 k.put(S,finUp([[-3.0,0],[-5.05,2.25],[-5.85,2.25],[-6.05,0]],.12).translate(0,1.78,0));k.put(S,finUp([[-4.6,0],[-5.7,0],[-5.5,-.65],[-5.05,-.65]],.08).translate(0,.86,0));
  // exhaust nozzle; centreline drop tank
 k.cyl(MM.noz,.47,.5,.5,0,1.3,-6.1,'z',20);k.cyl(MM.trk,.4,.4,.02,0,1.3,-6.34,'z',18);
 k.box(S,.08,.2,.9,0,.78,.3);k.cyl(S,.26,.26,2.0,0,.58,.25,'z',14);k.put(S,new T.ConeGeometry(.26,.6,14).rotateX(Math.PI/2).translate(0,.58,1.55));k.put(S,new T.ConeGeometry(.26,.5,14).rotateX(-Math.PI/2).translate(0,.58,-1.0));
 // landing gear: nose leg and the two main legs
 G.cyl(MM.stl,.05,.05,1.0,0,.65,3.7,'y',6);G.cyl(MM.rub,.25,.25,.16,0,.25,3.7,'x',16);G.cyl(MM.stl,.12,.12,.17,0,.25,3.7,'x',10);
 for(const s of[-1,1]){G.cyl(MM.stl,.06,.06,1.05,s*1.25,.7,-1.0,'y',6);G.cyl(MM.rub,.34,.34,.2,s*1.3,.34,-1.0,'x',16);G.cyl(MM.stl,.16,.16,.21,s*1.3,.34,-1.0,'x',10);G.box(S,.03,.7,.8,s*1.12,.75,-1.0,.01,0,0,s*.25)}
 return{K:k.geos(),G:G.geos()}}

// a high-wing four-seat light plane
function mmPlane(){const k=vkit(),G=vkit(),P=vkit(),W=MM.wht;
 const f=k.side(W,[[3.82,1.22],[3.6,1.0,3.8,1.02],[2.2,.92],[-.7,.92],[-3.7,1.32],[-3.8,1.46],[-3.7,1.6],[-1.7,1.72],[-.35,2.02],[1.45,2.02],[2.3,1.62],[3.55,1.5],[3.82,1.36,3.8,1.48]],1.12,0,.05,4);
 // taper the tail cone and round the cowling in plan
 {const p=f.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),t=z<-.5?1-.8*clamp((-.5-z)/3.3,0,1):z>3.0?1-.3*clamp((z-3)/.82,0,1):1;p.setX(i,p.getX(i)*t)}f.computeVertexNormals()}
 // windows, windscreen, door seams, the red cheat line
 k.seg(VM.glc,2.28,1.63,1.47,2.0,0,.86,.02,.01);
 for(const s of[-1,1]){k.box(VM.glc,.02,.36,1.0,s*.565,1.78,.82,.04);k.box(VM.glc,.02,.3,.95,s*.55,1.78,-.35,.04);vSeams(k,s,.56,.25,1.35,1.0,1.95,'lr');
  k.box(MM.red,.02,.07,5.6,s*.565,1.42,.4);k.box(MM.blu,.02,.035,5.6,s*.567,1.34,.4)}
 // high wing with tips, struts, nav lights; tailplane and the swept fin with its dorsal fillet
 k.box(W,10.6,.14,1.5,0,2.1,.55,.05);for(const s of[-1,1]){k.box(MM.red,.4,.15,1.52,s*5.12,2.1,.55,.05);k.box(s>0?MM.rdl:MM.grn,.06,.06,.12,s*5.33,2.1,1.2);
  k.box(MM.dgr,.07,2.25,.14,s*1.55,1.55,.75,.02,0,0,-s*1.1)}
 k.box(W,3.4,.07,.9,0,1.5,-3.35,.03);k.box(MM.red,.4,.08,.92,1.5,1.5,-3.35,.03);k.box(MM.red,.4,.08,.92,-1.5,1.5,-3.35,.03);
 k.put(W,finUp([[-2.9,0],[-3.8,0],[-3.98,1.42],[-3.45,1.42]],.08).translate(0,1.56,0));k.put(W,finUp([[-1.8,0],[-2.95,0],[-2.95,.35]],.06).translate(0,1.62,0));
 k.box(MM.red,.09,.12,.5,0,2.96,-3.68);
 // cowling details: air inlets, exhaust stub, landing light
 for(const s of[-1,1])k.box(MM.trk,.22,.12,.05,s*.22,1.18,3.8,.03);k.cyl(MM.stl,.04,.04,.3,-.25,.95,3.3,'y',6);k.cyl(VM.glc,.06,.06,.02,.3,1.12,3.82,'z',8);
 // tricycle gear with spring legs and wheel fairings
 for(const s of[-1,1]){G.box(MM.stl,.06,.9,.12,s*.78,.65,.0,.02,0,0,s*.95);G.cyl(MM.rub,.28,.28,.14,s*1.2,.28,.0,'x',14);G.box(W,.22,.36,.75,s*1.2,.36,.0,.1)}
 G.cyl(MM.stl,.04,.04,.75,0,.62,3.15,'y',6);G.cyl(MM.rub,.22,.22,.12,0,.22,3.2,'x',14);G.box(W,.18,.28,.6,0,.28,3.2,.08);
 // two-blade propeller and spinner
 P.put(MM.red,new T.ConeGeometry(.17,.38,12).rotateX(Math.PI/2).translate(0,0,.12));for(const s of[-1,1]){P.box(MM.prop,.13,.92,.03,0,s*.5,0,.015,0,s*.25);P.box(MM.yel,.13,.1,.035,0,s*.92,0,.01,0,s*.25)}
 return{K:k.geos(),G:G.geos(),P:P.geos()}}

function mvBuild(k){const root=new T.Group();root.rotation.order='YXZ';const o={root};
 if(k=='tank'){const g=MMG.tank||(MMG.tank=mmTank());root.add(mmGroup(g.H));const tur=mmGroup(g.U);tur.position.set(0,1.5,-.2);const bar=mmGroup(g.B);bar.position.set(0,.45,1.6);tur.add(bar);root.add(tur);
  for(const s of[-1,1])mmDecals(tur,[[mmNum('512','#ffffff'),.62,.3,s*1.125,.33,-.1,s*Math.PI/2,0]]);o.tur=tur;o.bar=bar}
 else if(k=='jet'){const g=MMG.jet||(MMG.jet=mmJet());root.add(mmGroup(g.K));const gear=mmGroup(g.G);root.add(gear);o.gear=gear;
  const ds=[[mmNum('4324','#c8202a'),.8,.4,.565,1.32,4.1,Math.PI/2],[mmNum('4324','#c8202a'),.8,.4,-.565,1.32,4.1,-Math.PI/2]];
  for(const s of[-1,1])ds.push([mmStar(),.7,.7,s*.065,2.85,-5.0,s*Math.PI/2],[mmStar(),.9,.9,s*2.6,1.185,-2.2,0,-Math.PI/2]);mmDecals(root,ds);
  const glow=new T.Mesh(new T.CircleGeometry(.4,18),new T.MeshBasicMaterial({color:'#ff9a3a',transparent:true,opacity:.85}));glow.position.set(0,1.3,-6.36);glow.rotation.y=Math.PI;root.add(glow);o.glow=glow}
 else{const g=MMG.plane||(MMG.plane=mmPlane());root.add(mmGroup(g.K));const gear=mmGroup(g.G);root.add(gear);o.gear=gear;
  mmDecals(root,[[mmReg('VN-B168'),1.1,.22,.37,1.55,-2.0,Math.PI/2+.135],[mmReg('VN-B168'),1.1,.22,-.37,1.55,-2.0,-Math.PI/2-.135]]);
  const prop=mmGroup(g.P);prop.position.set(0,1.25,3.95);root.add(prop);o.prop=prop}
 return o}

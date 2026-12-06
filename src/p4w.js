/* ---------- roadside wrecks: abandoned everyday cars ----------
   Built like the motorhomes (side profiles extruded across the width), then merged per material and drawn instanced.
   Only the paint part takes the per-instance colour; glass, rubber, rust and trim keep their own (part.nc).
   Axes as for the motorhomes: +z front, +x the left (driver) side, y up from the ground. */
const WKM={paint:new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:.58,metalness:.12}),
 glass:vmat('#28313a',{roughness:.22,metalness:.45}),int:vmat('#191817',{roughness:.95}),seat:vmat('#3b3733',{roughness:.9}),
 rust:vmat('#4a2f20',{roughness:.97}),rust2:vmat('#74513a',{roughness:.94}),trim:vmat('#1c1d1f',{roughness:.7}),dchr:vmat('#8f9294',{metalness:.7,roughness:.45}),
 lamp:vmat('#d8d4c6',{roughness:.16,metalness:.25}),tl:vmat('#701614',{roughness:.3}),amb:vmat('#b8660e',{roughness:.35}),eng:vmat('#3c3d3e',{metalness:.45,roughness:.6}),
 blu:vmat('#1b45b4',{roughness:.3,emissive:'#0a1f60',emissiveIntensity:.35}),red:vmat('#c01d1d',{roughness:.3,emissive:'#500808',emissiveIntensity:.35}),
 rim:vmat('#80838a',{metalness:.6,roughness:.5}),stw:vmat('#4b4d50',{metalness:.5,roughness:.6}),tyre:vmat('#1d1e20',{roughness:.95}),
 tarp:vmat('#4f5b3b',{roughness:.95}),bag:vmat('#6a4b2e',{roughness:.9}),sign:vmat('#f3f0e2',{roughness:.3,emissive:'#3a3520',emissiveIntensity:.2})};
// colours a wreck of each type can have (cars on Vietnamese roads: mostly white, silver, grey, black; taxis white or green)
const WKC={car_sedan:['#e9e6e0','#b5b8bb','#33363a','#7f2420','#2e4766','#8c8f91','#9c8f74'],car_taxi:['#f0efea','#2f8a4c','#f0efea','#2f8a4c'],
 car_hatchback:['#dcd7cc','#b23a2e','#3d5f86','#d9bd48','#a5a9ac','#5c6064'],car_police:['#eef0f2'],car_wagon:['#2d2f33','#cfccc5','#6e7377','#7a6a52','#5b2724','#9da1a4']};
const wkColor=(m,i)=>{const L=WKC[m]||WKC.car_sedan;return L[hash(i,7)*L.length|0]};
const WKX={};
function wkTex(key,draw,w=256,h=256){if(WKX[key])return WKX[key];const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return WKX[key]=t}
// a shattered windscreen: an impact star with rings of cracks, white on clear
const wkCrack=()=>wkTex('crack',(g,w,h)=>{let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;const cx=w*.62,cy=h*.45;g.strokeStyle='rgba(235,240,245,.95)';g.lineCap='round';
 const rays=[];for(let i=0;i<13;i++){const a=i/13*Math.PI*2+r()*.3;let x=cx,y=cy,pts=[[x,y]];const L=60+r()*140;for(let d=0;d<L;d+=14){x+=Math.cos(a+(r()-.5)*.5)*14;y+=Math.sin(a+(r()-.5)*.5)*14;pts.push([x,y])}rays.push(pts);
  g.lineWidth=1.5+r()*1.5;g.beginPath();pts.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}
 g.lineWidth=1.2;for(const k of[1,2,4]){g.beginPath();rays.forEach((pts,j)=>{const p=pts[Math.min(k,pts.length-1)];j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.closePath();g.stroke()}
 g.fillStyle='rgba(240,244,248,.9)';g.beginPath();g.arc(cx,cy,7,0,Math.PI*2);g.fill()});
const wkPlate=()=>wkTex('plate',(g,w,h)=>{g.fillStyle='#ecebe4';g.fillRect(0,0,w,h);g.strokeStyle='#111';g.lineWidth=4;g.strokeRect(3,3,w-6,h-6);g.fillStyle='#161616';
 g.font='800 36px "Be Vietnam Pro",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('29A-417.06',w/2,h/2+2)},256,56);
const wkDecal=(t,bg,fg,w=512,h=96,fs=54)=>WKX[t+bg]||(WKX[t+bg]=txtTex(t,bg,fg,w,h,fs));

// a worn tyre and rim at (x,z); flat: the tyre is squashed onto the road
function wkWheel(k,x,z,R,W,{flat=false,steel=false}={}){const s=x<0?-1:1,h=W/2,rr=R*.62,sq=flat?.8:1,cy=R*sq;
 const P=[[rr,-h*.8],[R*.86,-h],[R*.97,-h*.9],[R,-h*.6],[R,h*.6],[R*.97,h*.9],[R*.86,h],[rr,h*.8]];
 const g=new T.LatheGeometry(P.map(([r,y])=>new T.Vector2(r,y)),14);g.rotateZ(-Math.PI/2);if(flat)g.scale(1.1,sq,1.04);k.put(WKM.tyre,g.translate(x,cy,z));
 const xf=x+s*h*.4;k.cyl(WKM.trim,rr,rr,.01,x-s*h*.5,cy,z,'x',14);
 if(steel){k.cyl(WKM.stw,rr*.96,rr*.96,.03,xf,cy,z,'x',16);k.cyl(WKM.stw,R*.16,R*.2,.08,xf+s*.04,cy,z,'x',10);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;k.cyl(WKM.trim,R*.07,R*.07,.012,xf+s*.012,cy+rr*.62*Math.cos(a),z+rr*.62*Math.sin(a),'x',8)}}
 else{k.cyl(WKM.trim,rr*.94,rr*.94,.02,xf-s*.03,cy,z,'x',16);const lip=new T.TorusGeometry(rr*.96,R*.05,4,14);lip.rotateY(Math.PI/2);k.put(WKM.rim,lip.translate(xf,cy,z));
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2;k.box(WKM.rim,.04,rr*.78,R*.14,xf,cy+rr*.47*Math.cos(a),z+rr*.47*Math.sin(a),0,a)}k.cyl(WKM.rim,R*.2,R*.22,.05,xf,cy,z,'x',12)}}

// an irregular rust patch on the side at |x|, or lying flat (top) at height y
function wkRust(k,s,x,zc,yc,sz,seed,top=false){let q=seed*9301+49297;const r=()=>(q=(q*9301+49297)%233280)/233280;
 const ring=(f)=>{const o=[];for(let i=0;i<14;i++){const a=i/14*Math.PI*2,d=sz*f*(.45+r()*.65);o.push([d*Math.cos(a)*1.8,d*Math.sin(a)*.7])}return o};
 for(const[m,f,dx]of[[WKM.rust2,1,.004],[WKM.rust,.55,.007]]){const pts=ring(f);
  if(top){const g=new T.ShapeGeometry(vShape(pts));g.rotateX(-Math.PI/2);k.put(m,g.translate(x,yc+dx,zc))}
  else k.side(m,pts.map(([a,b])=>[zc+a,yc+b]),.004,s*(x+dx),0)}}

// the body shell shared by all five: c holds the profile stations (see WKT)
function wkBody(k,A,c){const{zf,zr,fz,rz,R,hw,yb,yf,zc,yh,yl,yr,zrf,zrr}=c,ar=R+.07,P=WKM.paint,gw=2*hw-.2,hd=c.hoodUp?.13:0;
 // lower body: rear bottom, over both arches, up the nose, over the hood to the cowl, along the belt to the tail
 const lo=[[zr+.04,yb],...archB(rz,R,ar,yb),...archB(fz,R,ar,yb),[zf-.1,yb],[zf,yb+.14],[zf+.01,yf-.14-hd],[zf-.12,yf-hd,zf,yf-hd],[zc,yh-hd,(zf+zc)/2,yh+.03-hd],[zc-.02,yh]];
 if(c.hatch)lo.push([zr+.14,yl],[zr,yl-.14,zr,yl]);else lo.push([c.zg,yl],[c.zt+.12,c.yt],[c.zt,c.yt-.12,c.zt,c.yt]);
 lo.push([zr-.01,yb+.2]);k.side(P,lo,2*hw,0,.05,5);
 // the glasshouse sits a little in from the body sides, with the roof skin on top
 const gh=[[zc+.03,yh-.03],[zrf,yr],[zrr,yr]];if(c.hatch)gh.push([zr+.07,yr-.14],[zr+.12,yl-.02]);else gh.push([c.zg,yl-.02]);k.side(WKM.glass,gh,gw,0,.03,4);
 if(c.hatch){k.seg(P,zrr+.02,yr-.01,zr+.12,yl,0,gw+.03,.03,.0);k.seg(WKM.glass,zrr+.05,yr-.04,zr+.13,yl+.12,0,gw-.26,.03,.012);k.box(P,.9,.05,.08,0,yr+.02,zrr-.02,.02)}
 k.side(P,[[zrf+.05,yr-.05],[zrf-.07,yr+.035,zrf-.01,yr+.035],[zrr+.08,yr+.035],[zrr-.04,yr-.05,zrr+.02,yr+.035]],gw+.04,0,.025,4);
 for(const s of[-1,1]){const xp=s*(gw/2+.006);
  k.seg(P,zc+.03,yh-.03,zrf,yr,xp,.024,.1,-.04);k.box(P,.024,yr-yl,.1,xp,(yl+yr)/2,c.zb,0,0,0,0);
  if(c.hatch)k.seg(P,zrr,yr,zr+.12,yl,xp,.024,.24,-.11);else k.seg(P,zrr,yr,c.zg,yl,xp,.024,.2,-.09);
  if(c.zd)k.box(P,.024,yr-yl,.14,xp,(yl+yr)/2,c.zd);
  // door gaps, handles, the belt moulding, the side mirror, sill and arch rust
  vSeams(k,s,hw,zc-.02,c.zb+.03,yb+.1,yl,'lb');vSeams(k,s,hw,c.zb-.03,c.zr2,yb+.1,yl,'lrb');
  for(const z of[c.zb-.28,c.zr2-.3])k.box(WKM.trim,.025,.035,.16,s*(hw+.01),yl-.13,z,.01);k.box(WKM.trim,.012,.03,(zc-zrr)*.95,s*(hw+.004),yl+.005,(zc+zrr)/2);
  k.box(P,.16,.1,.05,s*(hw+.07),yl+.07,zc-.18,.02);k.box(WKM.glass,.13,.075,.01,s*(hw+.07),yl+.07,zc-.21);k.box(WKM.trim,.08,.05,.08,s*(hw+.0),yl+.04,zc-.2);
  wkRust(k,s,hw,c.zb+.15,yb+.14,.11,3+s);wkRust(k,s,hw,rz+ar+.02,yb+.22,.08,7+s);wkRust(k,s,hw,fz-ar-.05,yb+.18,.07,11-s);
  // lamps
  k.box('lamp',.34,.1,.08,s*(hw-.24),yf-.1-hd*.4,zf-.04,.03,0,s*.15);k.box(WKM.amb,.08,.05,.05,s*(hw-.05),yf-.12-hd*.4,zf-.09);
  const yT=c.hatch?yl-.12:c.yt-.08,zT=c.hatch?zr+.01:c.zt;k.box(WKM.tl,.3,c.hatch?.22:.11,.06,s*(hw-.2),yT,zT-.02,.02)}
 // nose, grille, bumpers, plates, underbody, arch liners
 k.box(WKM.trim,hw*.9,.13,.05,0,yf-.2-hd*.4,zf+.0,.02);for(const y of[yf-.17,yf-.23])k.box(WKM.dchr,hw*.86,.012,.02,0,y-hd*.4,zf+.03);
 k.box(P,2*hw-.04,.2,.18,0,yb+.17,zf-.05,.05);k.box(WKM.trim,hw*1.1,.08,.05,0,yb+.12,zf+.03,.02);
 k.box(P,2*hw-.04,.2,.18,0,yb+.17,zr+.05,.05);k.box(WKM.trim,2*hw-.2,.05,.04,0,yb+.08,zr-.02);
 k.box(WKM.trim,2*hw-.24,.12,(zf-zr)-.7,0,yb+.0,(zf+zr)/2);for(const z of[fz,rz])vLiner(k,z,R,ar,2*hw-.12);
 A.dec.push(['plate',.5,.11,0,yb+.3,zf+.045,0],['plate',.5,.11,0,c.hatch?yb+.42:yb+.38,zr-.035,Math.PI]);
 // the windscreen: cracked from a hit
 if(c.crack){const dz=zrf-zc,dy=yr-yh,L=Math.hypot(dz,dy);A.dec.push(['crack',gw-.14,L*.86,0,(yh+yr)/2+dy*.0+(-dz/L)*.016,(zc+zrf)/2+(dy/L)*.016,0,Math.atan2(dz,dy)])}
 // roof rust and dust
 wkRust(k,0,.2,(zrf+zrr)/2-.2,yr+.035,.16,5,true);
 if(c.hoodUp){const Lh=zf-zc-.1,b=Math.atan2(yf-yh,zf-zc),a=b+.62,cz=zc+Math.cos(a)*Lh/2,cy=yh+Math.sin(a)*Lh/2;
  k.box(P,2*hw-.14,.03,Lh,0,cy,cz,.01,-a);k.cyl(WKM.dchr,.008,.008,.5,hw*.4,yh+.1,zf-.35,'y',4);
  for(const s of[-1,1])k.side(P,[[zc,yh-.17],[zc,yh],[(zf+zc)/2,yh+.03-.01],[zf-.12,yf,zf-.02,yf],[zf+.01,yf-.14],[zf+.01,yf-.32]],.12,s*(hw-.06),.03,4);
  k.box(WKM.eng,2*hw*.5,.26,.55,-.1,yh-.2,(zf+zc)/2-.05,.04);k.box(WKM.trim,.24,.18,.2,hw*.5,yh-.2,(zf+zc)/2+.25,.02);k.box(WKM.eng,2*hw-.3,.05,.1,0,yh-.15,zf-.2);
  k.box(WKM.int,2*hw-.26,.04,Lh,0,yh-.33,(zf+zc)/2)}
 if(c.doorOpen){const s=1,zd=zc-.03,Ld=zd-c.zb-.04,f=.85,dx=Math.sin(f)*Ld/2,dz=Math.cos(f)*Ld/2;
  k.box(WKM.int,.01,yl-yb-.14,Ld,s*(hw+.003),(yb+.12+yl)/2,(zd+c.zb)/2);
  k.box(WKM.seat,.5,.12,.5,s*(hw-.35),yb+.32,(zd+c.zb)/2-.05,.04);k.box(WKM.seat,.5,.6,.12,s*(hw-.35),yb+.62,c.zb+.08,.04,-.15);
  const ry=-f;k.box(P,.07,yl-yb-.12,Ld,s*(hw+dx+.02),(yb+.12+yl)/2,zd-dz,.02,0,ry);
  k.box(WKM.int,.02,yl-yb-.2,Ld-.1,s*(hw+dx-.02),(yb+.12+yl)/2,zd-dz,0,0,ry);
  k.box(WKM.trim,.03,yr-yl-.05,Ld,s*(hw+dx+.02),(yl+yr)/2,zd-dz,0,0,ry);k.box(WKM.glass,.035,yr-yl-.12,Ld-.12,s*(hw+dx+.02),(yl+yr)/2-.02,zd-dz,0,0,ry)}}

// profile stations per type (metres; a Vios-sized sedan, an i10-sized hatchback, a Fortuner-sized SUV)
const WKT={
 car_sedan:{zf:2.22,zr:-2.2,fz:1.36,rz:-1.2,R:.31,hw:.86,yb:.27,yf:.76,zc:.95,yh:.92,yl:.98,yr:1.45,zrf:.22,zrr:-.95,zg:-1.55,zt:-2.12,yt:1.0,zb:-.12,zr2:-1.0,crack:true,hoodUp:true,flat:1},
 car_taxi:{zf:2.22,zr:-2.2,fz:1.36,rz:-1.2,R:.31,hw:.86,yb:.27,yf:.76,zc:.95,yh:.92,yl:.98,yr:1.45,zrf:.22,zrr:-.95,zg:-1.55,zt:-2.12,yt:1.0,zb:-.12,zr2:-1.0,flat:2,taxi:true},
 car_hatchback:{zf:1.8,zr:-1.8,fz:1.16,rz:-1.22,R:.29,hw:.8,yb:.26,yf:.74,zc:.95,yh:.9,yl:.98,yr:1.5,zrf:.3,zrr:-1.45,hatch:true,zb:-.2,zr2:-1.12,crack:true,doorOpen:true,flat:3},
 car_police:{zf:2.22,zr:-2.2,fz:1.36,rz:-1.2,R:.31,hw:.86,yb:.27,yf:.76,zc:.95,yh:.92,yl:.98,yr:1.45,zrf:.22,zrr:-.95,zg:-1.55,zt:-2.12,yt:1.0,zb:-.12,zr2:-1.0,crack:true,flat:0,police:true},
 car_wagon:{zf:2.4,zr:-2.38,fz:1.45,rz:-1.3,R:.37,hw:.93,yb:.42,yf:1.07,zc:1.05,yh:1.16,yl:1.2,yr:1.8,zrf:.32,zrr:-2.12,hatch:true,zb:-.25,zr2:-1.38,zd:-1.55,flat:-1,suv:true}};
const WKP={};
function wkParts(m){if(WKP[m])return WKP[m];const c=WKT[m]||WKT.car_sedan,k=vkit(),A={dec:[]};wkBody(k,A,c);const{R,hw,fz,rz,yr}=c;
 [[hw-.1,fz],[-(hw-.1),fz],[hw-.1,rz],[-(hw-.1),rz]].forEach(([x,z],i)=>wkWheel(k,x,z,R,c.suv?.26:.2,{flat:i==c.flat,steel:m=='car_taxi'||m=='car_police'}));
 if(c.taxi){k.box(WKM.trim,.56,.04,.2,0,yr+.06,-.3,.01);k.box(WKM.sign,.5,.15,.16,0,yr+.16,-.3,.03);
  for(const z of[1,-1])A.dec.push(['taxi',.44,.1,0,yr+.16,-.3+z*.082,z>0?0:Math.PI]);
  for(const s of[-1,1])A.dec.push(['taxis',1.9,.15,s*(hw+.004),c.yb+.36,-.05,s*Math.PI/2])}
 if(c.police){k.box(WKM.trim,1.2,.05,.26,0,yr+.065,-.35,.02);for(const s of[-1,1]){k.box(s>0?WKM.red:WKM.blu,.54,.1,.22,s*.29,yr+.14,-.35,.03)}
  k.box(WKM.trim,1.1,.06,.06,0,c.yb+.22,c.zf+.14,.02);for(const s of[-1,1]){k.box(WKM.trim,.06,.36,.06,s*.42,c.yb+.32,c.zf+.12,.02);k.box(WKM.trim,.06,.06,.16,s*.42,c.yb+.32,c.zf+.04)}
  for(const s of[-1,1])A.dec.push(['police',3.1,.24,s*(hw+.004),c.yb+.4,.0,s*Math.PI/2])}
 if(c.suv){for(const s of[-1,1]){k.box(WKM.dchr,.04,.04,2.1,s*(c.hw-.18),yr+.1,-.85,.015);for(const z of[.1,-1.8])k.box(WKM.trim,.05,.08,.08,s*(c.hw-.18),yr+.06,z)}
  k.box(WKM.tarp,1.1,.3,1.2,0,yr+.27,-.9,.08);k.box(WKM.bag,.5,.24,.35,.25,yr+.24,.05,.06);k.box(WKM.bag,.42,.2,.4,-.3,yr+.22,.0,.06);
  for(const z of[-.6,-1.2])k.box(WKM.trim,1.16,.012,.025,0,yr+.42,z);
  for(const s of[-1,1])k.box(WKM.trim,.1,.04,1.7,s*(c.hw+.03),c.yb+.04,(c.fz+c.rz)/2,.01)}
 const out=[];for(const{g,m:mt}of k.geos()){
  if(mt===WKM.paint){const p=g.attributes.position,n=p.count,col=new Float32Array(n*3),d=new T.Color('#7a6a52'),w=new T.Color('#f4efe6'),t=new T.Color();
   for(let i=0;i<n;i++){const y=p.getY(i),u=clamp((y-.22)/.6,0,1),e=u*u*(3-2*u);t.copy(d).lerp(w,e);col[i*3]=t.r;col[i*3+1]=t.g;col[i*3+2]=t.b}g.setAttribute('color',new T.BufferAttribute(col,3));out.push({geo:g,mat:WKM.paint})}
  else out.push({geo:g,mat:typeof mt=='string'?WKM[mt]:mt,nc:true})}
 // textured decals keep their uv, so they are built apart from the kit
 const DM={plate:()=>new T.MeshStandardMaterial({map:wkPlate(),roughness:.5}),crack:()=>new T.MeshStandardMaterial({map:wkCrack(),alphaTest:.35,roughness:.25,metalness:.2}),
  taxi:()=>new T.MeshStandardMaterial({map:wkDecal('TAXI','#f3f0e2','#1b7a3c',256,64,46),roughness:.3,emissive:'#ffffff',emissiveMap:wkDecal('TAXI','#f3f0e2','#1b7a3c',256,64,46),emissiveIntensity:.15}),
  taxis:()=>new T.MeshStandardMaterial({map:wkDecal('TAXI  ·  1900 1010','#1b7a3c','#ffffff',768,64,40),roughness:.4}),
  police:()=>new T.MeshStandardMaterial({map:wkDecal('CẢNH SÁT GIAO THÔNG','#1d4fa8','#ffffff',1024,80,50),roughness:.4})};
 const G={};for(const[t,w,h,x,y,z,ry,rx=0]of A.dec){const g=new T.PlaneGeometry(w,h);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);g.translate(x,y,z);(G[t]||(G[t]=[])).push(g)}
 for(const t in G)out.push({geo:mergeGeometries(G[t]),mat:(WKX['m'+t]||(WKX['m'+t]=DM[t]())),nc:true});
 return WKP[m]=out}
// a single wreck as an ordinary mesh group (for set pieces placed one at a time)
function mkWreck(m,color){const g=new T.Group();for(const p of wkParts(m)){const me=new T.Mesh(p.geo,p.nc?p.mat:(()=>{const q=p.mat.clone();q.color.set(color||wkColor(m,1));return q})());me.castShadow=me.receiveShadow=true;g.add(me)}return g}

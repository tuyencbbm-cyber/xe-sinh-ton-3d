/* ---------- green zone (safe zone): fenced outpost around the first fuel station ---------- */
const SZFLAGS=[];
function szFlagTex(){const c=document.createElement('canvas');c.width=256;c.height=160;const g=c.getContext('2d');g.fillStyle='#1f9a4a';g.fillRect(0,0,256,160);g.fillStyle='#e8f8ec';g.fillRect(0,0,256,14);g.fillRect(0,146,256,14);
 g.translate(128,80);g.fillStyle='#fff';g.beginPath();g.moveTo(0,-52);g.lineTo(44,-36);g.quadraticCurveTo(44,24,0,56);g.quadraticCurveTo(-44,24,-44,-36);g.closePath();g.fill();
 g.fillStyle='#1f9a4a';g.beginPath();g.moveTo(0,-38);g.lineTo(31,-27);g.quadraticCurveTo(31,16,0,40);g.quadraticCurveTo(-31,16,-31,-27);g.closePath();g.fill();
 g.strokeStyle='#fff';g.lineWidth=9;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(-14,0);g.lineTo(-3,12);g.lineTo(16,-12);g.stroke();
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function buildSafe(){
 const parts=[],lines=[],L=3.2,n=Math.round(2*Math.PI*SZ.r/(L+.15));
 // concrete barriers with a green stripe, gaps where roads cross the ring
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=SZ.x+Math.sin(a)*SZ.r,z=SZ.z+Math.cos(a)*SZ.r;if(roadD(x,z)<10)continue;const y=hAt(x,z)-.05,put=(g,c)=>parts.push([g.rotateY(a).translate(x,y,z),c]);
  put(bx(L,.45,.8,0,.225,0),'#cfccc4');put(bx(L,.5,.48,0,.7,0),'#d9d6ce');put(bx(L+.02,.17,.52,0,.66,0),'#2fae5a');put(bx(L,.2,.32,0,1.05,0),'#cfccc4');
  const tx=Math.cos(a),tz=-Math.sin(a);for(const k of[-.85,.85])objs.push({t:'post',x:x+tx*k,z:z+tz*k,r:.85})}
 // glowing boundary line on the ground just inside the ring (also painted across the roads)
 const m=Math.round(2*Math.PI*(SZ.r-1.6)/3.2);
 for(let i=0;i<m;i++){const a=i/m*Math.PI*2,x=SZ.x+Math.sin(a)*(SZ.r-1.6),z=SZ.z+Math.cos(a)*(SZ.r-1.6);lines.push(new T.PlaneGeometry(2,.32).rotateX(-Math.PI/2).rotateY(a).translate(x,Math.max(hAt(x,z),onRoad(x,z)?.12:0)+.08,z))}
 const bar=pmesh(parts);scene.add(bar);
 const ln=new T.Mesh(mergeGeometries(lines),new T.MeshBasicMaterial({color:'#4af08a',transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));ln.renderOrder=2;scene.add(ln);
 // gates: two posts and a banner over every road that enters the zone
 const tex=txtTex('VÙNG XANH · CẤM GIAO TRANH','#1f9a4a','#fff',1024,96,52),bm=new T.MeshBasicMaterial({map:tex}),pm=STD('#2a8a4a'),pg=new T.CylinderGeometry(.2,.24,6.4,10);
 // the gate stands across the road: posts on both kerbs, the banner facing the traffic
 const gate=(x,z,dx,dz,hw)=>{const g=new T.Group(),w=hw+1.5,bw=2*hw-1;g.position.set(x,hAt(x,z),z);g.rotation.y=Math.atan2(dx,dz);
  for(const s of[-w,w]){const p=new T.Mesh(pg,pm);p.position.set(s,3.2,0);p.castShadow=true;g.add(p);objs.push({t:'post',x:x+dz*s,z:z-dx*s,r:.45});glow(x+dz*s,g.position.y+6.6,z-dx*s,2.6,'#7affa8',false)}
  const beam=new T.Mesh(new T.BoxGeometry(2*w+.6,.3,.3),pm);beam.position.y=6.3;beam.castShadow=true;g.add(beam);
  for(const r of[0,Math.PI]){const b=new T.Mesh(new T.PlaneGeometry(bw,bw*1.3/14),bm);b.position.set(0,5.45,r?-.17:.17);b.rotation.y=r;g.add(b)}
  scene.add(g)};
 for(const c of roadsCrossCircle(SZ.x,SZ.z,SZ.r))gate(c.x,c.z,c.dx,c.dz,c.rd.hw);
 // green flags around the inside of the ring
 const fm=new T.MeshStandardMaterial({map:szFlagTex(),side:T.DoubleSide,roughness:.8}),fg=new T.PlaneGeometry(2.4,1.5).translate(1.2,0,0),fp=new T.CylinderGeometry(.07,.09,7,8);
 for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2,x=SZ.x+Math.sin(a)*(SZ.r-3.5),z=SZ.z+Math.cos(a)*(SZ.r-3.5);if(roadD(x,z)<11||inStation(x,z,1))continue;
  const y=hAt(x,z),p=new T.Mesh(fp,STD('#d8dadc',{metalness:.5,roughness:.4}));p.position.set(x,y+3.5,z);p.castShadow=true;scene.add(p);objs.push({t:'post',x,z,r:.3});
  const f=new T.Mesh(fg,fm);f.position.set(x,y+6.2,z);f.castShadow=true;f.userData.ry=a+Math.PI/2;f.userData.ph=i*1.7;scene.add(f);SZFLAGS.push(f)}
 buildSzShops();
}
/* the green zone's two shops (layout and colliders: SZARM, SZSHOW, SZVANS in p2.js). Walls from their colliders, glass in
   the shop fronts, the roofs in their own groups so they hide while you are inside */
function buildSzShops(){
 const P=[],GL=[],add=(g,c)=>P.push([g,c]),B=(w,h,d,x,y,z,c)=>add(new T.BoxGeometry(w,h,d).translate(x,y,z),c),
  CY=(r0,r1,h,x,y,z,c,s=28)=>add(new T.CylinderGeometry(r0,r1,h,s).translate(x,y,z),c),RB=(sh,w,h,d,x,y,z,c)=>shRA(sh)(new T.BoxGeometry(w,h,d).translate(x,y,z),c);
 const glow0=glow,sign0=(...a)=>sign(...a),sign=(t,bg,fg,w,h,x,y,z,ry=Math.PI,px=1024)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:txtTex(t,bg,fg,px,Math.round(px*h/w),Math.round(px*h/w*.6))}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m};
 // a gun on show; on a wall it hangs as it did on the old stall's rack, turned (wy) to face the room
 const show=(k,px,py,pz,rx,ry,rz=0,sc=1.4,wy=0)=>{if(!ITEMG[k])return;const m=ITEMG[k](),g=new T.Group();m.scale.setScalar(sc);m.rotation.set(rx,ry,rz);g.add(m);g.position.set(px,py,pz);g.rotation.y=wy;scene.add(g)},
  onWall=(k,px,py,pz,wy,sc=1.4)=>show(k,px,py,pz,Math.PI/2,-Math.PI/2,0,sc,wy);
 // walls; the front (the z- side) has windows: solid below b0 and above b1, glass between, with mullions or bars
 const walls=(sh,y,c,b0,b1,bar,side='z-',gmax=1e9)=>{const ax=side[0]=='x',f=ax?sh.x-sh.hx+.15:sh.z-sh.hz+.15;
  // a box along the wall: u along it, n across it (outwards is -n), in world terms
  const W=(L,h,d,u,yy,n,col)=>ax?B(d,h,L,n,yy,u,col):B(L,h,d,u,yy,n,col);
  for(const w of sh.segs){const L=ax?w.hz:w.hx,u=ax?w.z:w.x,n=ax?w.x:w.z;
   if(Math.abs(n-f)<.05&&L>(ax?w.hx:w.hz)&&u<gmax){W(L*2,b0,.3,u,y+b0/2,n,c);W(L*2,sh.H-b1,.3,u,y+(sh.H+b1)/2,n,c);
    GL.push(ax?new T.BoxGeometry(.05,b1-b0,L*2).translate(n,y+(b0+b1)/2,u):new T.BoxGeometry(L*2,b1-b0,.05).translate(u,y+(b0+b1)/2,n));const k=Math.max(1,Math.round(L*2/(bar?.24:1.9)));
    for(let i=0;i<=k;i++)W(bar?.04:.1,b1-b0,bar?.05:.18,u-L+i*L*2/k,y+(b0+b1)/2,n-(bar?.14:0),bar?'#26282a':'#2a2e34');
    if(bar)for(const hy of[b0+.35,b1-.35])W(L*2,.05,.05,u,y+hy,n-.14,'#26282a')}
   else B(w.hx*2,sh.H,w.hz*2,w.x,y+sh.H/2,w.z,c)}
  for(const g of sh.gaps)B(g.hx*2,sh.H-g.dh,g.hz*2,g.x,y+(sh.H+g.dh)/2,g.z,c)};
 const flatRoof=(sh,y,c,pc)=>{const{x,z,hx,hz,H}=sh;RB(sh,hx*2+.3,.25,hz*2+.3,x,y+H+.12,z,c);
  for(const s of[-1,1]){RB(sh,hx*2+.3,.5,.2,x,y+H+.45,z+s*(hz+.05),pc);RB(sh,.2,.5,hz*2+.3,x+s*(hx+.05),y+H+.45,z,pc)}};

 /* ===== the arms shop: Lão Hắc behind a glass counter, guns on the walls, ammunition on the shelves.
    It stands east of the pad, off the showroom's front, its door facing west to the pumps ===== */
 {const sh=SZARM,y=.1,{x,z,hx,hz}=sh,fx=x-hx,bx=x+hx-.3,nz=z-hz+.3,sz=z+hz-.3;walls(sh,0,'#6f6a5c',.95,2.45,1,'x-');flatRoof(sh,0,'#3a3e44','#55574e');
  B(hx*2-.6,.04,hz*2-.6,x,y+.03,z,'#4a3a2a');
  B(1,.2,3.4,fx-.3,0,z-2,'#a9a498');   // the step from the station's concrete to its door (the shop stands just off it)
  for(let i=0;i<7;i++)B(hx*2-.6,.002,.02,x,y+.055,z-hz+.5+i*2.15,'#3a2c20');   // plank seams
  // outside: the sign, an army-green awning over the door, sandbags under the windows, crates
  const dz=z-2;sign('LÃO HẮC · VŨ KHÍ ĐẠN DƯỢC','#2a2d32','#ffd23a',8.6,.95,fx-.04,3.45,z+2.2,-Math.PI/2);
  B(1.7,.1,3.6,fx-.85,3.05,dz,'#4a5a3a');for(let i=0;i<4;i++)B(1.72,.11,.9,fx-.85,3.06,dz-1.35+i*.9,i%2?'#5a6a44':'#3e4a32');
  for(const s of[-1,1]){B(.1,3,.1,fx-1.62,1.5,dz+s*1.7,'#3a3e44');objs.push({t:'post',x:fx-1.62,z:dz+s*1.7,r:.15})}
  for(let i=0;i<7;i++)for(let j=0;j<2;j++)add(new RoundedBoxGeometry(.5,.3,.95,2,.12).translate(fx-.35,.15+j*.3,dz+2.3+i*.88+(j?.44:0)),j?'#9a8a62':'#a8976a');
  for(const[cx,cz,cy]of[[fx-.7,z-hz+.8,0],[fx-1.7,z-hz+.8,0],[fx-1.2,z-hz+.8,.6]])B(.9,.6,.9,cx,cy+.3,cz,'#4a5a3a');
  objs.push({t:'box',x:fx-.35,z:dz+5.6,hx:.3,hz:3.4,h:.6,low:1},{t:'box',x:fx-1.2,z:z-hz+.8,hx:1,hz:.5,h:1.2});
  // the counter: along the room, wooden base, a glass case on top with pistols and grenades inside
  const cx=x+1,cz=z-1.1;B(.6,.95,11.2,cx,y+.475,cz,'#5a3a22');B(.64,.05,11.24,cx,y+.97,cz,'#2a2a2a');B(.64,.05,11.24,cx,y+1.33,cz,'#2a2a2a');
  GL.push(new T.BoxGeometry(.56,.32,11.1).translate(cx,y+1.15,cz));for(let i=0;i<=6;i++)B(.6,.32,.04,cx,y+1.15,cz-5.6+i*1.867,'#2a2a2a');
  for(let i=0;i<5;i++)show(i%2?'smg':'gun',cx,y+1.04,cz-4.4+i*2,Math.PI/2,0,0,i%2?1.1:1.4,Math.PI/2);
  for(let i=0;i<3;i++)show('grenade',cx,y+1.06,cz+4.3+i*.35,0,i,0,1.2);
  // behind the counter: a board of long guns on the back wall, crates in the corners
  B(.05,2.2,11,bx-.03,y+1.9,z,'#7a6a50');B(.08,.08,11.2,bx-.06,y+3.02,z,'#4a3a2a');B(.08,.08,11.2,bx-.06,y+.78,z,'#4a3a2a');
  ['rifle','sniper','shotgun','smg','rifle','sniper','shotgun','smg'].forEach((k,i)=>onWall(k,bx-.12,y+1.95,z-4.55+i*1.3,0,k=='smg'?1.3:1.5));
  for(const[a,b]of[[0,0],[0,.9],[.62,.45]])B(.6,.6,.85,bx-.45,y+.3+(a?.6:0),sz-.6-b,'#4a5a3a');B(.85,.6,.6,bx-.6,y+.3,nz+.45,'#5a6a44');
  // the customers' side: shelves of ammunition (north wall), a second gun board and the heavy pieces (south wall)
  for(const h of[.35,1.05,1.75,2.45])B(5.2,.04,.55,fx+2.95,y+h,nz+.3,'#5a6068');for(const ddx of[-2.55,2.55])B(.05,2.6,.05,fx+2.95+ddx,y+1.3,nz+.55,'#3a3e44');
  const CRC=['#4a5a3a','#5a6a44','#6a5a3a','#3e4a32'],ar=rng(SEED+4242);
  for(const h of[.35,1.05,1.75,2.45])for(let ddx=-2.3;ddx<2.4;ddx+=.62){if(ar()<.15)continue;const hh=.22+ar()*.18;B(.5,hh,.42,fx+2.95+ddx,y+h+.02+hh/2,nz+.3,CRC[ar()*4|0])}
  B(4.8,2.2,.05,fx+2.85,y+1.9,sz-.03,'#7a6a50');['shotgun','rifle','smg','sniper','rifle'].forEach((k,i)=>onWall(k,fx+.95+i*.95,y+1.95,sz-.12,-Math.PI/2,k=='smg'?1.3:1.4));
  show('gatling',fx+3.2,y+.55,sz-1.6,0,Math.PI/2,0,1.5);B(2.2,.5,1.4,fx+3.2,y+.25,sz-1.6,'#30343a');show('mortar',fx+1.1,y+.1,sz-1.4,0,.6,0,1.6);
  sign('CẤM BẮN TRONG VÙNG XANH','#c8402e','#fff',3.2,.6,fx+2.9,y+3.25,sz-.06,Math.PI,768);
  for(const[a,b]of[[2.5,-3.5],[2.5,3.5],[7,0]])glow(fx+a,y+3.9,z+b,2.2,'#fff0d0',a==7)}

 /* ===== the showroom: a glass front, the five vehicles on turntables (the military one at the east end), Anh Phát's desk at the back ===== */
 {const sh=SZSHOW,y=0,{x,z,hx,hz}=sh,fz=z-hz,bz=z+hz-.3;walls(sh,y,'#eceae4',.45,4.4,0,'z-');flatRoof(sh,y,'#d4d4cf','#bdbdb6');
  const dx=SZDOOR;B(hx*2-.3,.08,hz*2-.3,x,.04,z,'#cfcfc8');B(hx*2+2,.06,6,x,.03,fz-3,'#a9a498');
  {const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#e9e9e4';g.fillRect(0,0,256,256);g.strokeStyle='#b8b8b2';g.lineWidth=3;g.strokeRect(0,0,256,256);
   const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(hx*2/2.4,hz*2/2.4);tx.colorSpace=T.SRGBColorSpace;
   const fl=new T.Mesh(new T.PlaneGeometry(hx*2-.6,hz*2-.6).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:tx,roughness:.22,metalness:.08}));fl.position.set(x,.085,z);fl.receiveShadow=true;scene.add(fl)}
  // the facade: a green fascia with the name, a canopy over the doors, plants either side
  B(hx*2+.4,1.2,.25,x,y+4.95,fz-.15,'#1f9a4a');sign('SHOWROOM XE NHÀ DI ĐỘNG · ANH PHÁT','#1f9a4a','#ffffff',24,1.05,x,y+4.95,fz-.29,Math.PI,2048);
  B(6.4,.16,2.4,dx,y+3.4,fz-1.2,'#2a2e34');B(6.4,.04,.06,dx,y+3.3,fz-2.37,'#4af08a');
  for(const s of[-1,1])for(const[px,pz]of[[dx+s*2.6,fz-.8],[x+s*(hx-1),fz+.9]]){CY(.38,.3,.6,px,y+.3,pz,'#8a5a3a',12);add(new T.IcosahedronGeometry(.62,1).translate(px,y+1.05,pz),'#3a8a4a');objs.push({t:'post',x:px,z:pz,r:.4})}
  // the motorhomes on their turntables, a price board hanging over each
  const BITS={van:0,camper:64,cruiser:8|16,bus:32|128,mil:16|4};
  for(const[k,vx]of SZVANS){const V=VT[k],vz=365.5;CY(3.7,3.78,.16,vx,.16,vz,'#30343a',40);CY(3.8,3.8,.03,vx,.1,vz,'#4af08a',40);
   const v=mkVanModel(k,{own:false});scene.add(v.root);placeVan(v.root,vx,vz,Math.PI,V.len);v.root.position.y+=.24;vanMods(v,BITS[k]);
   const bzz=vz-2.8*V.len-.4;sign(V.n+' · '+(V.p?'$'+V.p:'xe khởi đầu'),'#f4efe4','#1f3a2a',3.8,.75,vx,4,bzz,Math.PI,768);for(const s of[-1,1])B(.03,1,.03,vx+s*1.6,4.87,bzz,'#3a3e44')}
  // the desk, the logo on the back wall, lights in the ceiling
  B(2.7,1,.9,dx,.58,368.6,'#f4efe4');B(2.85,.06,1,dx,1.11,368.6,'#2a2e34');B(2.2,.45,.02,dx,.7,368.14,'#1f9a4a');B(.5,.32,.04,dx-.6,1.3,368.8,'#1e2830');
  sign('ĐẠI LÝ XE NHÀ DI ĐỘNG','#1f9a4a','#ffffff',9,1.3,dx,3.3,bz-.02,Math.PI,1024);
  for(const[px,pz]of[[x-hx+.9,bz-.9],[x+hx-.9,bz-.9]])for(let j=0;j<3;j++)add(new T.TorusGeometry(.42,.2,8,16).rotateX(Math.PI/2).translate(px,.3+j*.38,pz),'#1e1f22');
  for(let i=0;i<6;i++)glow(x-20+i*8,5.1,z,3,'#ffffff',i==2)}

 /* ===== Chị Mai's boutique: shop windows with four dressed mannequins (p5f.js), racks of clothes, cubbies of folded
    shirts, two fitting rooms with curtains, a mirror, a hat stand and the counter at the back ===== */
 {const sh=SZFASH,y=.1,{x,z}=sh,hx=sh.hz,hz=sh.hx,fz=z-hz,bz=z+hz-.3,wx=x-hx+.3,ex=x+hx-.3,r=rng(SEED+3131);
  walls(sh,0,'#f6eef0',.55,3.25,0,'x-');flatRoof(sh,0,'#e4d4da','#c8457a');
  // laid out below as if its front faced north (fz), then turned a quarter so that it faces west as the arms shop does (FASHR, p2.js)
  const rot=g=>g.translate(-x,0,-z).rotateY(Math.PI/2).translate(x,0,z),add=(g,c)=>P.push([rot(g),c]),B=(w,h,d,X,Y,Z,c)=>add(new T.BoxGeometry(w,h,d).translate(X,Y,Z),c),
   CY=(r0,r1,h,X,Y,Z,c,s=28)=>add(new T.CylinderGeometry(r0,r1,h,s).translate(X,Y,Z),c),sign=(t,bg,fg,w,h,X,Y,Z,ry=Math.PI,px=1024)=>{const[a,b]=FASHR(X,Z);return sign0(t,bg,fg,w,h,a,Y,b,ry+Math.PI/2,px)},
   glow=(X,Y,Z,...q)=>{const[a,b]=FASHR(X,Z);return glow0(a,Y,b,...q)};
  // the floor: pale tiles, a long pink rug from the door to the counter
  {const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#f3ece4';g.fillRect(0,0,128,128);g.fillStyle='#ead8d8';g.fillRect(0,0,64,64);g.fillRect(64,64,64,64);
   const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(hx*2/1.6,hz*2/1.6);tx.colorSpace=T.SRGBColorSpace;
   const fl=new T.Mesh(new T.PlaneGeometry(hx*2-.6,hz*2-.6).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:tx,roughness:.35}));fl.position.set(x,y-.02,z);fl.rotation.y=Math.PI/2;fl.receiveShadow=true;scene.add(fl)}
  B(2.2,.02,9.6,x,y,z-.4,'#c8457a');B(1.9,.022,9.3,x,y+.002,z-.4,'#e07a9c');
  // outside: the step up from the station's concrete, the name over the windows, a striped awning, flower tubs
  B(3.4,.2,1,x,0,fz-.3,'#a9a498');
  B(hx*2+.4,.95,.22,x,3.82,fz-.12,'#c8457a');sign('THỜI TRANG · CHỊ MAI','#c8457a','#ffffff',10,.85,x,3.82,fz-.24,Math.PI,1024);
  for(let i=0;i<7;i++)B(.58,.1,1.6,x-1.74+i*.58,3.05,fz-.8,i%2?'#ffffff':'#e0507e');B(4.1,.22,.05,x,2.95,fz-1.6,'#e0507e');
  for(const s of[-1,1]){const px=x+s*2.2,pz=fz-.7;B(.9,.5,.5,px,.25,pz,'#f6eef0');for(let i=0;i<5;i++)add(new T.IcosahedronGeometry(.16,0).translate(px-.32+i*.16,.62+(i%2)*.08,pz),['#ff6a9a','#ffd23a','#ff9ac0','#ffffff','#e0507e'][i]);
   add(new T.IcosahedronGeometry(.3,1).scale(1.4,.6,.8).translate(px,.55,pz),'#3a8a4a');{const[a,b]=FASHR(px,pz);objs.push({t:'post',x:a,z:b,r:.45})}}
  // the shop windows: a white stage either side of the door, a spotlight over each mannequin
  for(const s of[-1,1]){B(4.4,.25,2.2,x+s*3.9,y+.12,fz+1.55,'#ffffff');B(4.42,.04,2.22,x+s*3.9,y+.26,fz+1.55,'#f0c8d8');B(.06,1.1,2.2,x+s*1.68,y+.55,fz+1.55,'#ffffff')}
  for(const dx of[-5,-2.8,2.8,5])CY(.08,.12,.15,x+dx,4.25,fz+1.6,'#2a2e34',10);
  // racks: a chrome rail on two legs, garments hanging off it both sides
  const GC=['#c8457a','#2f6fbf','#2a9d6f','#e0a020','#8a4fc0','#f4efe4','#3a3a42','#e86a4a','#7fb2bc','#f0c8d8'];
  for(const[rx,rz]of[[x-3.4,z-.6],[x+3,z-.6]]){B(3.4,.04,.04,rx,y+1.62,rz,'#c8ccd0');for(const s of[-1,1]){B(.05,1.62,.05,rx+s*1.68,y+.81,rz,'#c8ccd0');B(.06,.04,.8,rx+s*1.68,y+.02,rz,'#c8ccd0')}
   for(let i=0;i<14;i++){const gx=rx-1.5+i*.22,c=GC[r()*GC.length|0],long=r()<.4;B(.05,.12,.04,gx,y+1.55,rz,'#e8e4dc');add(new RoundedBoxGeometry(.06,long?1.05:.72,.62,1,.02).translate(gx,y+1.48-(long?.53:.36),rz),c)}}
  // the west wall: cubbies of folded shirts and jeans
  B(.5,2.2,6.6,wx+.25,y+1.1,z+3.4,'#f4efe4');
  for(let j=0;j<4;j++){B(.52,.04,6.6,wx+.26,y+.2+j*.62,z+3.4,'#d8cfc4');for(let i=0;i<6;i++){const cz=z+.6+i*1.1,n=1+(r()*3|0);for(let k=0;k<n;k++)B(.4,.09,.7,wx+.28,y+.27+j*.62+k*.1,cz,GC[r()*GC.length|0])}}
  for(let i=0;i<=6;i++)B(.52,2.2,.04,wx+.26,y+1.1,z+.1+i*1.1,'#d8cfc4');
  // a mirror on the west wall by the door, a hat stand with hats
  B(.05,2,1.1,wx+.09,y+1.2,z-2.6,'#d6e6ee');B(.08,2.12,1.22,wx+.03,y+1.2,z-2.6,'#c8a24a');
  {const hx0=x-3.6,hz0=z+3.2;CY(.04,.04,1.8,hx0,y+.9,hz0,'#5a3a22',8);CY(.35,.38,.06,hx0,y+.03,hz0,'#5a3a22',16);
   for(let i=0;i<4;i++){const a=i*Math.PI/2,px=hx0+Math.cos(a)*.22,pz=hz0+Math.sin(a)*.22,c=['#c8457a','#2a2e34','#e0a020','#8a4fc0'][i];CY(.13,.15,.12,px,y+1.62-i%2*.15,pz,c,12);CY(.24,.24,.02,px,y+1.56-i%2*.15,pz,c,16)}}
  // two fitting rooms in the south-east corner, curtains half drawn
  {const fx0=ex-2.1;B(.06,2.5,6.4,fx0,y+1.25,z+3.7,'#f6eef0');B(2.1,2.5,.06,ex-1.05,y+1.25,z+3.7,'#f6eef0');B(.04,.04,6.4,fx0-.05,y+2.45,z+3.7,'#c8ccd0');
   for(const cz of[z+1.3,z+5.8])for(let i=0;i<6;i++)B(.05,2.2,.28,fx0-.08+(i%2)*.04,y+1.25,cz-.75+i*.3,'#c8457a');
   B(.06,.5,2,fx0,y+2.72,z+3.7,'#f6eef0');sign('PHÒNG THỬ ĐỒ','#ffffff','#c8457a',1.6,.32,fx0-.05,y+2.72,z+3.7,-Math.PI/2,512)}
  // the counter: white with a pink front, a till, folded bags; shelves of shoe boxes behind it
  B(3.6,1,.9,x,y+.5,z+4.6,'#f6eef0');B(3.7,.06,1,x,y+1.03,z+4.6,'#2a2e34');B(3.2,.6,.02,x,y+.55,z+4.14,'#e0507e');
  B(.45,.25,.35,x+1,y+1.18,z+4.6,'#3a3a42');B(.35,.18,.03,x+1,y+1.38,z+4.5,'#1e2830');for(let i=0;i<3;i++)B(.3,.4,.12,x-1.2+i*.18,y+1.26,z+4.75,['#c8457a','#ffffff','#e0a020'][i]);
  for(const h of[.6,1.3,2])B(4.4,.04,.5,x,y+h,bz-.25,'#d8cfc4');for(const h of[.6,1.3,2])for(let i=0;i<8;i++)if(r()<.8)B(.42,.24,.36,x-1.9+i*.54,y+h+.14,bz-.25,['#f4efe4','#c8457a','#3a3a42','#e0a020'][r()*4|0]);
  sign('NEW · MỐT MỚI VỀ','#c8457a','#ffffff',3.4,.55,x,y+2.95,bz-.02,Math.PI,768);
  for(const[a,b]of[[-3,-3.5],[3,-3.5],[-3,2.5],[3,2.5]])glow(x+a,4.2,z+b,2.2,'#fff4f6',a<0&&b<0)}

 for(const m of pmeshes(P))scene.add(m);
 if(GL.length){const g=new T.Mesh(mergeGeometries(GL),new T.MeshStandardMaterial({color:'#a8d4e6',transparent:true,opacity:.3,roughness:.05,metalness:.3,depthWrite:false}));scene.add(g)}
 shGroups(sh=>!!sh.szs)}

let safeWas=null;
function updSafe(dt){
 const s=!deadT&&S.hp>0&&inSafe(fx(),fz());P.safe=s;
 if(s!==safeWas){if(safeWas!==null)msg(s?'Đã vào VÙNG XANH: cấm giao tranh, zombie và thú dữ không vào được, hồi máu nhanh hơn':'Đã rời Vùng Xanh. Cẩn thận ngoài kia!');safeWas=s;$('safeI').classList.toggle('hide',!s)}
 if(s&&S.food>25&&S.water>25&&S.hp<100)S.hp=Math.min(100,S.hp+dt*.5);
 const t=performance.now()/1000;for(const f of SZFLAGS)f.rotation.y=f.userData.ry+Math.sin(t*1.6+f.userData.ph)*.35;
}

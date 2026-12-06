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
 const sign=(t,bg,fg,w,h,x,y,z,ry=Math.PI,px=1024)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:txtTex(t,bg,fg,px,Math.round(px*h/w),Math.round(px*h/w*.6))}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m};
 // a gun on show; on a wall it hangs as it did on the old stall's rack, turned (wy) to face the room
 const show=(k,px,py,pz,rx,ry,rz=0,sc=1.4,wy=0)=>{if(!ITEMG[k])return;const m=ITEMG[k](),g=new T.Group();m.scale.setScalar(sc);m.rotation.set(rx,ry,rz);g.add(m);g.position.set(px,py,pz);g.rotation.y=wy;scene.add(g)},
  onWall=(k,px,py,pz,wy,sc=1.4)=>show(k,px,py,pz,Math.PI/2,-Math.PI/2,0,sc,wy);
 // walls; the front (the z- side) has windows: solid below b0 and above b1, glass between, with mullions or bars
 const walls=(sh,y,c,b0,b1,bar)=>{const fz=sh.z-sh.hz+.15;
  for(const w of sh.segs){if(Math.abs(w.z-fz)<.05&&w.hx>w.hz){B(w.hx*2,b0,.3,w.x,y+b0/2,w.z,c);B(w.hx*2,sh.H-b1,.3,w.x,y+(sh.H+b1)/2,w.z,c);
    GL.push(new T.BoxGeometry(w.hx*2,b1-b0,.05).translate(w.x,y+(b0+b1)/2,w.z));const n=Math.max(1,Math.round(w.hx*2/(bar?.24:1.9)));
    for(let i=0;i<=n;i++)B(bar?.04:.1,b1-b0,bar?.05:.18,w.x-w.hx+i*w.hx*2/n,y+(b0+b1)/2,w.z-(bar?.14:0),bar?'#26282a':'#2a2e34');
    if(bar)for(const hy of[b0+.35,b1-.35])B(w.hx*2,.05,.05,w.x,y+hy,w.z-.14,'#26282a')}
   else B(w.hx*2,sh.H,w.hz*2,w.x,y+sh.H/2,w.z,c)}
  for(const g of sh.gaps)B(g.hx*2,sh.H-g.dh,g.hz*2,g.x,y+(sh.H+g.dh)/2,g.z,c)};
 const flatRoof=(sh,y,c,pc)=>{const{x,z,hx,hz,H}=sh;RB(sh,hx*2+.3,.25,hz*2+.3,x,y+H+.12,z,c);
  for(const s of[-1,1]){RB(sh,hx*2+.3,.5,.2,x,y+H+.45,z+s*(hz+.05),pc);RB(sh,.2,.5,hz*2+.3,x+s*(hx+.05),y+H+.45,z,pc)}};

 /* ===== the arms shop: Lão Hắc behind a glass counter, guns on the walls, ammunition on the shelves ===== */
 {const sh=SZARM,y=.1,{x,z,hx,hz}=sh,fz=z-hz,bz=z+hz-.3;walls(sh,y,'#6f6a5c',.95,2.45,1);flatRoof(sh,y,'#3a3e44','#55574e');
  B(hx*2-.6,.04,hz*2-.6,x,y+.02,z,'#4a3a2a');
  for(let i=0;i<9;i++)B(.02,.002,hz*2-.6,x-hx+.5+i*1.6,y+.045,z,'#3a2c20');   // plank seams
  // outside: the sign, an army-green awning over the door, sandbags under the windows, crates
  sign('LÃO HẮC · VŨ KHÍ ĐẠN DƯỢC','#2a2d32','#ffd23a',8.6,.95,x+2.4,y+3.35,fz-.04);
  B(3.6,.1,1.7,x-2,y+2.95,fz-.85,'#4a5a3a');for(let i=0;i<4;i++)B(.9,.11,1.72,x-3.35+i*.9,y+2.96,fz-.85,i%2?'#5a6a44':'#3e4a32');
  for(const s of[-1,1]){B(.1,2.9,.1,x-2+s*1.7,y+1.45,fz-1.62,'#3a3e44');objs.push({t:'post',x:x-2+s*1.7,z:fz-1.62,r:.15})}
  for(let i=0;i<7;i++)for(let j=0;j<2;j++)add(new RoundedBoxGeometry(.95,.3,.5,2,.12).translate(x+.4+i*.88+(j?.44:0),y+.15+j*.3,fz-.35),j?'#9a8a62':'#a8976a');
  objs.push({t:'box',x:x+3.3,z:fz-.35,hx:3.3,hz:.3,h:.6,low:1});
  for(const[cx,cz,cy]of[[x-hx-.6,fz+1,0],[x-hx-.6,fz+2,0],[x-hx-.6,fz+1.5,.6]])B(.9,.6,.9,cx,y+cy+.3,cz,'#4a5a3a');objs.push({t:'box',x:x-hx-.6,z:fz+1.5,hx:.5,hz:1,h:1.2});
  // the counter: wooden base, a glass case on top with pistols and grenades inside
  const cx=342.08,cz=340.5;B(11.86,.95,.6,cx,y+.475,cz,'#5a3a22');B(11.9,.05,.64,cx,y+.97,cz,'#2a2a2a');B(11.9,.05,.64,cx,y+1.33,cz,'#2a2a2a');
  GL.push(new T.BoxGeometry(11.8,.32,.56).translate(cx,y+1.15,cz));for(let i=0;i<=6;i++)B(.04,.32,.6,cx-5.93+i*1.977,y+1.15,cz,'#2a2a2a');
  for(let i=0;i<5;i++)show(i%2?'smg':'gun',338+i*2,y+1.04,cz,Math.PI/2,0,0,i%2?1.1:1.4);
  for(let i=0;i<3;i++)show('grenade',346.6+i*.35,y+1.06,cz,0,i,0,1.2);
  // the back wall: a board of long guns. The side walls: shelves of ammunition (east), a rack of rifles and the heavy pieces (west)
  B(11,2.2,.05,x,y+1.9,bz-.03,'#7a6a50');B(11.2,.08,.08,x,y+3.02,bz-.06,'#4a3a2a');B(11.2,.08,.08,x,y+.78,bz-.06,'#4a3a2a');
  ['rifle','sniper','shotgun','smg','rifle','sniper','shotgun','smg'].forEach((k,i)=>onWall(k,x-4.55+i*1.3,y+1.95,bz-.12,-Math.PI/2,k=='smg'?1.3:1.5));
  const ex=x+hx-.3;for(const h of[.35,1.05,1.75,2.45])B(.55,.04,6.4,ex-.3,y+h,z+1.5,'#5a6068');for(const dz of[-3.2,3.2])B(.05,2.6,.05,ex-.55,y+1.3,z+1.5+dz,'#3a3e44');
  const CRC=['#4a5a3a','#5a6a44','#6a5a3a','#3e4a32'],ar=rng(SEED+4242);
  for(const h of[.35,1.05,1.75,2.45])for(let dz=-2.9;dz<3;dz+=.62){if(ar()<.15)continue;const hh=.22+ar()*.18;B(.42,hh,.5,ex-.3,y+h+.02+hh/2,z+1.5+dz,CRC[ar()*4|0])}
  const wx=x-hx+.3;B(.05,2.2,4.6,wx+.03,y+1.9,z+2.4,'#7a6a50');
  ['shotgun','rifle','smg','sniper','rifle','shotgun'].forEach((k,i)=>onWall(k,wx+.12,y+1.95,z+.55+i*.75,Math.PI,k=='smg'?1.3:1.4));
  show('gatling',x-4.6,y+.55,fz+2.2,0,Math.PI/2,0,1.5);show('mortar',x-4.8,y+.1,fz+4,0,.6,0,1.6);B(2.2,.5,1.4,x-4.6,y+.25,fz+2.2,'#30343a');objs.push({t:'box',fur:1,h:1.2,x:x-4.6,z:fz+2.2,hx:1.1,hz:.7});
  for(const[a,b]of[[-.9,0],[.9,0],[0,.62]])B(.85,.6,.6,x-5.6+(b?.45:a>0?.9:0),y+.3+b,bz-.45,'#4a5a3a');
  sign('CẤM BẮN TRONG VÙNG XANH','#c8402e','#fff',3.2,.6,wx+.03,y+2.7,z-1.5,Math.PI/2,768);
  for(const[a,b]of[[-3.5,-2.5],[3.5,-2.5],[0,2.5]])glow(x+a,y+3.9,z+b,2.2,'#fff0d0',a==0)}

 /* ===== the showroom: a glass front, the four motorhomes on turntables, Anh Phát's desk at the back ===== */
 {const sh=SZSHOW,y=0,{x,z,hx,hz}=sh,fz=z-hz,bz=z+hz-.3;walls(sh,y,'#eceae4',.45,4.4,0);flatRoof(sh,y,'#d4d4cf','#bdbdb6');
  B(hx*2-.3,.08,hz*2-.3,x,.04,z,'#cfcfc8');B(40,.06,6,x,.03,fz-3,'#a9a498');
  {const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#e9e9e4';g.fillRect(0,0,256,256);g.strokeStyle='#b8b8b2';g.lineWidth=3;g.strokeRect(0,0,256,256);
   const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(hx*2/2.4,hz*2/2.4);tx.colorSpace=T.SRGBColorSpace;
   const fl=new T.Mesh(new T.PlaneGeometry(hx*2-.6,hz*2-.6).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:tx,roughness:.22,metalness:.08}));fl.position.set(x,.085,z);fl.receiveShadow=true;scene.add(fl)}
  // the facade: a green fascia with the name, a canopy over the doors, plants either side
  B(hx*2+.4,1.2,.25,x,y+4.95,fz-.15,'#1f9a4a');sign('SHOWROOM XE NHÀ DI ĐỘNG · ANH PHÁT','#1f9a4a','#ffffff',24,1.05,x,y+4.95,fz-.29,Math.PI,2048);
  B(6.4,.16,2.4,x,y+3.4,fz-1.2,'#2a2e34');B(6.4,.04,.06,x,y+3.3,fz-2.37,'#4af08a');
  for(const s of[-1,1])for(const[px,pz]of[[x+s*2.6,fz-.8],[x+s*(hx-1),fz+.9]]){CY(.38,.3,.6,px,y+.3,pz,'#8a5a3a',12);add(new T.IcosahedronGeometry(.62,1).translate(px,y+1.05,pz),'#3a8a4a');objs.push({t:'post',x:px,z:pz,r:.4})}
  // the motorhomes on their turntables, a price board hanging over each
  const BITS={van:0,camper:64,cruiser:8|16,bus:32|128};
  for(const[k,vx]of SZVANS){const V=VT[k],vz=365.5;CY(3.7,3.78,.16,vx,.16,vz,'#30343a',40);CY(3.8,3.8,.03,vx,.1,vz,'#4af08a',40);
   const v=mkVanModel(k,{own:false});scene.add(v.root);placeVan(v.root,vx,vz,Math.PI,V.len);v.root.position.y+=.24;vanMods(v,BITS[k]);
   const bzz=vz-2.8*V.len-.4;sign(V.n+' · '+(V.p?'$'+V.p:'xe khởi đầu'),'#f4efe4','#1f3a2a',3.8,.75,vx,4,bzz,Math.PI,768);for(const s of[-1,1])B(.03,1,.03,vx+s*1.6,4.87,bzz,'#3a3e44')}
  // the desk, the logo on the back wall, lights in the ceiling
  B(2.7,1,.9,x,.58,368.6,'#f4efe4');B(2.85,.06,1,x,1.11,368.6,'#2a2e34');B(2.2,.45,.02,x,.7,368.14,'#1f9a4a');B(.5,.32,.04,x-.6,1.3,368.8,'#1e2830');
  sign('ĐẠI LÝ XE NHÀ DI ĐỘNG','#1f9a4a','#ffffff',9,1.3,x,3.3,bz-.02,Math.PI,1024);
  for(const[px,pz]of[[x-hx+.9,bz-.9],[x+hx-.9,bz-.9]])for(let j=0;j<3;j++)add(new T.TorusGeometry(.42,.2,8,16).rotateX(Math.PI/2).translate(px,.3+j*.38,pz),'#1e1f22');
  for(let i=0;i<5;i++)glow(x-16+i*8,5.1,z,3,'#ffffff',i==2)}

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

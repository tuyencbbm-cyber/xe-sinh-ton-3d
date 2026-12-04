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
 const gate=(x,z,along)=>{const g=new T.Group();g.position.set(x,hAt(x,z),z);g.rotation.y=along?0:Math.PI/2;
  for(const s of[-9,9]){const p=new T.Mesh(pg,pm);p.position.set(s,3.2,0);p.castShadow=true;g.add(p);const w=along?[x+s,z]:[x,z-s];objs.push({t:'post',x:w[0],z:w[1],r:.45});glow(along?x+s:x,g.position.y+6.6,along?z:z-s,2.6,'#7affa8',false)}
  const beam=new T.Mesh(new T.BoxGeometry(18.6,.3,.3),pm);beam.position.y=6.3;beam.castShadow=true;g.add(beam);
  for(const r of[0,Math.PI]){const b=new T.Mesh(new T.PlaneGeometry(14,1.3),bm);b.position.set(0,5.45,r?-.17:.17);b.rotation.y=r;g.add(b)}
  scene.add(g)};
 for(let k=0;k<=WS/RD;k++){const v=k*RD;
  const dx=v-SZ.x;if(Math.abs(dx)<SZ.r){const h=Math.sqrt(SZ.r*SZ.r-dx*dx);for(const s of[-1,1])gate(v,SZ.z+s*h,false)}
  const dz=v-SZ.z;if(Math.abs(dz)<SZ.r){const h=Math.sqrt(SZ.r*SZ.r-dz*dz);for(const s of[-1,1])gate(SZ.x+s*h,v,true)}}
 // green flags around the inside of the ring
 const fm=new T.MeshStandardMaterial({map:szFlagTex(),side:T.DoubleSide,roughness:.8}),fg=new T.PlaneGeometry(2.4,1.5).translate(1.2,0,0),fp=new T.CylinderGeometry(.07,.09,7,8);
 for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2,x=SZ.x+Math.sin(a)*(SZ.r-3.5),z=SZ.z+Math.cos(a)*(SZ.r-3.5);if(roadD(x,z)<11||inStation(x,z,1))continue;
  const y=hAt(x,z),p=new T.Mesh(fp,STD('#d8dadc',{metalness:.5,roughness:.4}));p.position.set(x,y+3.5,z);p.castShadow=true;scene.add(p);objs.push({t:'post',x,z,r:.3});
  const f=new T.Mesh(fg,fm);f.position.set(x,y+6.2,z);f.castShadow=true;f.userData.ry=a+Math.PI/2;f.userData.ph=i*1.7;scene.add(f);SZFLAGS.push(f)}
}
let safeWas=null;
function updSafe(dt){
 const s=!deadT&&S.hp>0&&inSafe(fx(),fz());P.safe=s;
 if(s!==safeWas){if(safeWas!==null)msg(s?'Đã vào VÙNG XANH: cấm giao tranh, zombie và thú dữ không vào được, hồi máu nhanh hơn':'Đã rời Vùng Xanh. Cẩn thận ngoài kia!');safeWas=s;$('safeI').classList.toggle('hide',!s)}
 if(s&&S.food>25&&S.water>25&&S.hp<100)S.hp=Math.min(100,S.hp+dt*.5);
 const t=performance.now()/1000;for(const f of SZFLAGS)f.rotation.y=f.userData.ry+Math.sin(t*1.6+f.userData.ph)*.35;
}

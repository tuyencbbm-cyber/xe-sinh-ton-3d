/* ---------- motorhomes: several types, plus bolt-on mods ---------- */
// spd/off: top speed on road / off road, acc: acceleration, eco: fuel use, len/w/h: body scale, wh: wheel scale
const VT={
 van:{n:'Xe Nhà Cổ Điển',p:0,hp:100,fuel:60,spd:26,off:16,acc:9,eco:1,len:1,w:1,h:1,wh:1,c1:'#efe6d0',c2:'#2a9d8f',c3:'#e07a2a',d:'Xe khởi đầu, cân bằng mọi mặt'},
 camper:{n:'Xe Bán Tải Cắm Trại',p:900,hp:85,fuel:50,spd:31,off:19,acc:11.5,eco:.85,len:.9,w:.95,h:.9,wh:1,c1:'#f6f3ec',c2:'#c8402e',c3:'#2a2e34',d:'Nhẹ, bốc và nhanh nhất, tiết kiệm xăng nhưng thân xe mỏng'},
 cruiser:{n:'Xe Nhà Địa Hình 4x4',p:1500,hp:150,fuel:75,spd:27,off:24,acc:10,eco:1.15,len:1.05,w:1.06,h:1.04,wh:1.28,c1:'#7d8160',c2:'#3e4a2e',c3:'#d8a030',d:'Bánh lớn, băng rừng gần như không chậm, thân dày, có giá nóc và lốp dự phòng',rack:1},
 bus:{n:'Xe Buýt Nhà Di Động',p:2400,hp:230,fuel:95,spd:23,off:13,acc:7,eco:1.35,len:1.38,w:1.08,h:1.1,wh:1.08,c1:'#f2c23a',c2:'#2e3440',c3:'#e8e4da',d:'Chậm và nặng nhưng cực trâu, bình xăng rất lớn',bus:1}};
const VTK=Object.keys(VT);
const MODS=[
 {id:'ram',n:'Cản trước húc zombie',p:280,d:'Cản thép có gai: húc zombie mạnh gấp 2,5 lần, chạy chậm cũng húc được, xe không bị trầy khi húc'},
 {id:'mg',n:'Súng máy trên nóc',p:650,d:'Ngồi trong xe, giữ nút Bắn: súng máy tự xoay nhắm zombie gần nhất (tầm 30 m). Dùng đạn súng máy'},
 {id:'cage',n:'Lưới thép cửa sổ',p:220,d:'Zombie cào xe yếu đi một nửa'},
 {id:'turbo',n:'Động cơ tăng áp',p:380,d:'Tốc độ tối đa và độ bốc tăng 20%, hao xăng hơn 10%, ống xả kép'},
 {id:'xtank',n:'Bình xăng phụ',p:200,d:'Thêm 30 lít xăng dự trữ'}];
const MODBIT={ram:8,mg:16,cage:32,turbo:64,xtank:128};
const vt=()=>VT[S&&S.van]||VT.van;
const hasMod=k=>!!(S&&S.mods&&S.mods[k]);
const fuelMax=()=>vt().fuel+(hasMod('xtank')?30:0);

function mkVanModel(type,{own=true}={}){
 const V=VT[type]||VT.van,root=new T.Group(),body=new T.Group();root.add(body);
 body.scale.set(V.w,V.h,V.len);body.position.y=(V.wh-1)*.44;
 const tr=LIB.truck.clone();tr.scale.setScalar(5);tr.position.y=-META.truck.box.min.y*5;tr.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});body.add(tr);
 const wheels=['front_left','front_right','rear_left','rear_right'].map(n=>{const w=tr.getObjectByName('spacetruck_wheel_'+n);if(w){w.rotation.order='YXZ';w.scale.multiplyScalar(V.wh)}return w}).filter(Boolean);
 const cp=new T.Group();body.add(cp);
 const c1=V.c1,c2=V.c2;
 rbox(2.42,2.15,2.6,c1,0,2.25,-1.0,cp);rbox(2.36,.62,1.45,c1,0,3.02,.5,cp);
 rbox(2.46,.22,2.64,c2,0,1.62,-1.0,cp);rbox(2.46,.07,2.64,V.c3,0,1.8,-1.0,cp);rbox(2.4,.16,1.47,c2,0,2.78,.5,cp);
 const GL=new T.MeshStandardMaterial({color:'#1c2a36',roughness:.1,metalness:.5,emissive:'#ffb35a',emissiveIntensity:0});
 const win=(w,h,d,x,y,z)=>{const m=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,.04),GL);m.position.set(x,y,z);cp.add(m)};
 for(const s of[-1,1]){win(.06,.62,1.1,s*1.22,2.55,-.85);win(.06,.4,.7,s*1.19,3.05,.55)}win(1.4,.32,.06,0,3.07,1.24);win(.7,.6,.06,.45,2.55,-2.31);
 if(V.bus)for(const s of[-1,1])for(const z of[-1.95,.25])win(.06,.5,.55,s*1.22,2.6,z);
 rbox(.9,1.75,.06,shade(c1,.9),-.45,2.1,-2.32,cp);rbox(.08,.05,.18,'#c8ccd0',-.1,2.15,-2.37,cp);
 for(const s of[-1,1])rbox(.05,2.2,.05,'#8a8e94',s*.32+.75,2.3,-2.36,cp);for(let y=1.4;y<3.3;y+=.35)rbox(.68,.04,.04,'#8a8e94',.75,y,-2.36,cp);
 rbox(.7,.28,.7,'#d8d8d2',0,3.48,-1.4,cp);rbox(.16,.16,2.9,V.c3,1.26,3.15,-.6,cp);
 if(V.rack){for(const s of[-1,1])rbox(.06,.06,2.4,'#2a2c30',s*1.05,3.55,-1,cp,{metalness:.5});for(const z of[-2.1,-1.5,-.9,-.3,.15])rbox(2.16,.05,.05,'#2a2c30',0,3.55,z,cp,{metalness:.5});
  rbox(.9,.35,.6,'#5a5034',-.5,3.75,-.4,cp);rbox(.5,.3,.5,'#3e4a2e',.5,3.74,-1.8,cp);
  const sp=new T.Mesh(new T.TorusGeometry(.32,.14,8,16),STD('#1c1e22',{roughness:.9}));sp.position.set(-.45,2.2,-2.5);cp.add(sp)}
 if(V.bus){const sg=new T.Mesh(new T.PlaneGeometry(1.3,.24),new T.MeshBasicMaterial({map:txtTex('NHÀ DI ĐỘNG','#1b1f26','#ffcf4a',256,48,30)}));sg.position.set(0,3.27,1.255);cp.add(sg)}
 const solar=new T.Group();cp.add(solar);{const s=LIB.solarpanel.clone();s.scale.setScalar(2.6);s.position.set(-.1,3.36,-.7);s.traverse(o=>{if(o.isMesh)o.castShadow=true});solar.add(s)}
 const armor=new T.Group();cp.add(armor);for(const s of[-1,1]){rbox(.1,.55,4.2,'#6b7178',s*1.3,1.05,-.1,armor,{metalness:.5,roughness:.45})}rbox(2.3,.42,.18,'#585e64',0,.8,2.35,armor,{metalness:.5,roughness:.45});for(const x of[-.7,0,.7])rbox(.1,.7,.12,'#585e64',x,1.05,2.37,armor,{metalness:.5});
 const LED=new T.MeshStandardMaterial({color:'#ffffff',emissive:'#eaf6ff',emissiveIntensity:0});const led=new T.Mesh(new RoundedBoxGeometry(1.5,.14,.14,2,.03),LED);led.position.set(0,3.33,1.23);cp.add(led);
 const head=new T.MeshStandardMaterial({color:'#fff6c8',emissive:'#fff2c0',emissiveIntensity:.2});for(const s of[-1,1]){const h=new T.Mesh(new T.CircleGeometry(.16,12),head);h.position.set(s*.78,.95,2.32);cp.add(h)}
 // --- mods ---
 const M={},steel={metalness:.6,roughness:.35};
 // front ram: bull bar with a spiked wedge
 {const g=new T.Group();cp.add(g);M.ram=g;
  for(const y of[.62,1.12])rbox(2.5,.14,.14,'#3a3e44',0,y,2.66,g,steel);for(const x of[-1.15,-.4,.4,1.15])rbox(.12,.75,.12,'#3a3e44',x,.88,2.62,g,steel);
  for(const s of[-1,1]){const w=rbox(1.3,.55,.08,'#7a8088',s*.62,.62,2.86,g,steel);w.rotation.y=-s*.35}
  const sg=new T.ConeGeometry(.06,.36,6).rotateX(Math.PI/2),sm=STD('#c8ced4',steel);for(let i=0;i<7;i++){const k=new T.Mesh(sg,sm);const x=-1.05+i*.35;k.position.set(x,.62+(i%2)*.5,3.0-Math.abs(x)*.38);g.add(k)}}
 // roof machine gun on a turret that turns toward the target
 {const g=new T.Group();g.position.set(0,3.33,.45);cp.add(g);M.mg=g;
  rbox(.62,.16,.62,'#3a3e44',0,.08,0,g,steel);const yaw=new T.Group();yaw.position.y=.16;g.add(yaw);
  const ped=new T.Mesh(new T.CylinderGeometry(.1,.14,.42,10),STD('#2c3036',steel));ped.position.y=.21;yaw.add(ped);
  rbox(.24,.24,.72,'#2e3238',0,.5,.05,yaw,steel);rbox(.2,.16,.3,'#4a5a3a',.22,.44,-.05,yaw);rbox(.54,.42,.05,'#555b62',0,.56,.45,yaw,steel);
  const br=new T.Mesh(new T.CylinderGeometry(.045,.05,1.05,8).rotateX(Math.PI/2),STD('#1e2024',steel));br.position.set(0,.53,.85);yaw.add(br);
  const fl=new T.Mesh(new T.CylinderGeometry(.075,.075,.18,8).rotateX(Math.PI/2),STD('#1e2024',steel));fl.position.set(0,.53,1.36);yaw.add(fl);
  M.yaw=yaw;M.muz=new T.Object3D();M.muz.position.set(0,.53,1.5);yaw.add(M.muz)}
 // window cages
 {const g=new T.Group();cp.add(g);M.cage=g;const bm=STD('#4a4e54',steel);
  for(const s of[-1,1]){for(let z=-1.38;z<=-.3;z+=.18)rbox(.04,.74,.04,'#4a4e54',s*1.27,2.55,z,g,steel);for(const y of[2.25,2.85])rbox(.04,.04,1.16,'#4a4e54',s*1.27,y,-.85,g,steel);
   for(let z=.25;z<=.85;z+=.15)rbox(.04,.5,.04,'#4a4e54',s*1.24,3.05,z,g,steel)}
  for(let x=-.6;x<=.6;x+=.2)rbox(.04,.4,.04,'#4a4e54',x,3.07,1.3,g,steel);void bm}
 // turbo: twin chrome stacks
 {const g=new T.Group();cp.add(g);M.turbo=g;const ch=STD('#d8dde2',{metalness:.9,roughness:.15});
  for(const s of[-1,1]){const p=new T.Mesh(new T.CylinderGeometry(.09,.11,2.3,10),ch);p.position.set(s*1.3,2.45,1.05);g.add(p);const t=new T.Mesh(new T.CylinderGeometry(.12,.09,.18,10),STD('#2a2c30'));t.position.set(s*1.3,3.65,1.05);g.add(t)}
  rbox(.7,.22,.5,'#c83a2a',0,3.42,.95,g,{metalness:.5,roughness:.3})}
 // extra fuel tanks along the sills
 {const g=new T.Group();cp.add(g);M.xtank=g;const tg=new T.CylinderGeometry(.24,.24,1.3,12).rotateX(Math.PI/2);
  for(const s of[-1,1]){const t=new T.Mesh(tg,STD('#c8402e',{metalness:.4,roughness:.4}));t.position.set(s*1.2,.5,-1.4);g.add(t);for(const z of[-1.9,-.9])rbox(.52,.06,.06,'#2a2c30',s*1.2,.5,z,g)}}
 for(const k in M)if(M[k].isGroup&&MODBIT[k])M[k].traverse(o=>{if(o.isMesh)o.castShadow=true});
 const v={type:type in VT?type:'van',root,body,tr,wheels,solar,armor,led,LED,GL,head,M,spin:0};
 if(own){const spot=new T.SpotLight('#fff1cc',0,45,.5,.45,1.1);spot.position.set(0,1.4,2.4*V.len);spot.target.position.set(0,0,24);root.add(spot,spot.target);
  const marker=new T.Mesh(new T.ConeGeometry(.45,1,8),new T.MeshBasicMaterial({color:'#ff7a1a'}));marker.rotation.x=Math.PI;marker.position.y=4.6;root.add(marker);v.spot=spot;v.marker=marker}
 return v}
let VH=null;
function buildVehicle(type){if(VH){scene.remove(VH.root);VH.root.traverse(o=>{if(o.isLight&&o.dispose)o.dispose()})}VH=mkVanModel(type||'van');scene.add(VH.root)}
// show the mods and furniture this van has (own van every frame, peers from their state bits)
function vanMods(v,f){v.solar.visible=!!(f&1);v.armor.visible=!!(f&2);v.led.visible=!!(f&4);for(const k in MODBIT)v.M[k].visible=!!(f&MODBIT[k])}
const vanBits=()=>(S.furn.solar?1:0)|(S.furn.armor?2:0)|(S.furn.lights?4:0)|Object.keys(MODBIT).reduce((a,k)=>a|(hasMod(k)?MODBIT[k]:0),0);
// world-space muzzle of a van's roof gun
function mgMuzzle(v,out){v.M.muz.updateWorldMatrix(true,false);return out.setFromMatrixPosition(v.M.muz.matrixWorld)}

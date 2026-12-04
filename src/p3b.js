
/* ---------- towns: buildings you can walk into and loot ---------- */
const GLASS=new T.MeshStandardMaterial({color:'#24323e',roughness:.15,metalness:.3}),GLASSL=new T.MeshStandardMaterial({color:'#3a3428',roughness:.2,emissive:'#ffc878',emissiveIntensity:0});
const SIGN={shop:['TẠP HÓA','#2a9d8f'],clinic:['TRẠM Y TẾ','#d8402a'],police:['CÔNG AN','#2a4a8a'],garage:['GARA SỬA XE','#5a5a5a']};
const BNAME={house:'Nhà dân',shop:'Cửa hàng tạp hóa',clinic:'Trạm y tế',police:'Đồn công an',garage:'Gara sửa xe'};
function buildTowns(){
 for(const b of blds){const bg=new T.Group(),rg=new T.Group(),geos={},mats={wall:STD(b.wall),floor:STD(b.k=='house'?'#8a6a4a':'#b8b6ae',{roughness:.8}),trim:STD(b.k=='house'?'#6a5444':'#5a5e66'),glass:b.lit?GLASSL:GLASS,inner:STD(shade(b.wall,.86))};
  const hw=b.w/2,hd=b.d/2,th=.3,H=b.H;
  const add=(key,u0,u1,y0,y1,n0,n1)=>{const[x,z]=b.W((u0+u1)/2,(n0+n1)/2),su=u1-u0,sn=n1-n0,g=new T.BoxGeometry(b.ax==0?su:sn,y1-y0,b.ax==0?sn:su);g.translate(x,(y0+y1)/2,z);(geos[key]=geos[key]||[]).push(g)};
  add('floor',-hw,hw,0,.15,-hd,hd);
  for(const wl of b.walls){const g=new T.BoxGeometry(wl.hx*2,H,wl.hz*2);g.translate(wl.x,H/2,wl.z);(geos.wall=geos.wall||[]).push(g)}
  add('wall',-b.dg/2,b.dg/2,2.45,H,-hd,-hd+th);
  add('inner',-hw+th,hw-th,.15,1,hd-th-.02,hd-th);add('inner',-hw+th,-hw+th+.02,.15,1,-hd+th,hd-th);add('inner',hw-th-.02,hw-th,.15,1,-hd+th,hd-th);
  for(const[u,n]of[[-hw,-hd],[hw,-hd],[-hw,hd],[hw,hd]])add('trim',u-.22,u+.22,0,H+.05,n-.22,n+.22);
  for(const s of[-1,1])add('trim',s*b.dg/2-.12,s*b.dg/2+.12,0,2.55,-hd-.06,-hd+th+.06);add('trim',-b.dg/2-.12,b.dg/2+.12,2.45,2.6,-hd-.06,-hd+th+.06);
  add('trim',-b.dg/2-.4,b.dg/2+.4,0,.14,-hd-.8,-hd);
  const win=(u,n,side,wd=1.2,y0=1.25,y1=2.25)=>side?add('glass',u-.06-th/2,u+.06+th/2,y0,y1,n-wd/2,n+wd/2):add('glass',u-wd/2,u+wd/2,y0,y1,n-.06-th/2,n+.06+th/2);
  const fw=hw-b.dg/2;for(const s of[-1,1]){win(s*(b.dg/2+fw/2),-hd+th/2,0,b.k=='house'?1.3:Math.min(3.4,fw-1),b.k=='shop'?.8:1.25,b.k=='shop'?2.6:2.25);win(s*(hw-th/2),-hd/3,1);win(s*(hw-th/2),hd/3,1);win(s*hw/2,hd-th/2,0)}
  for(const k in geos){const m=new T.Mesh(mergeGeometries(geos[k]),mats[k]);m.castShadow=k!='floor';m.receiveShadow=true;bg.add(m)}
  // roof
  if(b.k=='house'){const rh=1.9,c=new T.ConeGeometry(1,rh,4,1).rotateY(Math.PI/4);const sx=(b.ax==0?hw:hd)+.55,sz=(b.ax==0?hd:hw)+.55;c.scale(sx/.7071,1,sz/.7071);c.translate(b.x,H+rh/2,b.z);const m=new T.Mesh(c,STD(b.roof,{flatShading:true}));m.castShadow=true;rg.add(m)
   const e=new T.Mesh(new T.BoxGeometry(sx*2,.12,sz*2),STD(shade(b.roof,.8)));e.position.set(b.x,H+.02,b.z);e.castShadow=true;rg.add(e)}
  else{const s=new T.Mesh(new T.BoxGeometry(b.hx*2+.4,.25,b.hz*2+.4),STD('#6a6c70'));s.position.set(b.x,H+.1,b.z);s.castShadow=true;rg.add(s);
   const sg=SIGN[b.k],tx=txtTex(sg[0],sg[1],'#fff',512,96,58),pl2=new T.Mesh(new T.PlaneGeometry(Math.min(8,b.w-3),1.5),new T.MeshBasicMaterial({map:tx}));const[x,z]=b.W(0,-b.d/2-.08),[x2,z2]=b.W(0,-b.d/2-1);pl2.position.set(x,H-.7,z);pl2.lookAt(x2,H-.7,z2);bg.add(pl2);
   if(b.k=='clinic'){const cr=new T.Group();for(const[w,h]of[[.9,.28],[.28,.9]]){const q=new T.Mesh(new T.BoxGeometry(w,h,.1),STD('#e02a2a',{emissive:'#e02a2a',emissiveIntensity:.4}));cr.add(q)}cr.position.set(b.x,H+1.1,b.z);cr.rotation.y=b.ax==0?0:Math.PI/2;rg.add(cr)}
   if(b.k=='shop'){const aw=new T.Mesh(new T.BoxGeometry(b.ax==0?b.w-1:1.6,.12,b.ax==0?1.6:b.w-1),STD('#2a9d8f'));const[x3,z3]=b.W(0,-b.d/2-.75);aw.position.set(x3,2.85,z3);aw.castShadow=true;bg.add(aw)}}
  bg.add(rg);
  // furniture
  for(const f of b.furn){const L0=LIB[f.m],M=META[f.m];if(!L0||!M)continue;const o=L0.clone(),mx=Math.max(M.size.x,M.size.y,M.size.z)||1,sc=f.sz/mx;o.scale.setScalar(sc);
   o.position.set(f.p[0],(f.y!=null?f.y:.15)-M.box.min.y*sc,f.p[1]);o.rotation.y=f.ry;o.traverse(q=>{if(q.isMesh){q.castShadow=!f.flat;q.receiveShadow=true}});bg.add(o)}
  scene.add(bg);b.g=bg;b.rg=rg}
 // street furniture and town signs
 for(const t of towns){const P0=(u,s)=>t.ax==0?[u,t.road+s]:[t.road+s,u];
  for(const[u,s]of[[t.a+2,10.2],[t.b-2,-10.2],[(t.a+t.b)/2,10.2],[(t.a+t.b)/2+8,-10.2]]){const[x,z]=P0(u,s),ry=t.ax==0?(s>0?Math.PI:0):(s>0?-Math.PI/2:Math.PI/2);const l=place('streetlight',x,z,{s:6,ry,y:0});const bx=META.streetlight.box;_v.set(bx.max.x*6*.86,bx.max.y*6*.93,0).applyAxisAngle(new T.Vector3(0,1,0),ry);glow(x+_v.x,_v.y,z+_v.z,4.5);objs.push({t:'post',x,z,r:.3});void l}
  for(let i=0;i<4;i++){const u=t.a+18+i*(t.b-t.a-36)/3,s=i%2?10:-10,[x,z]=P0(u,s),m=['bench','trash_A','hydrant','bench'][i];place(m,x,z,{s:6,ry:t.ax==0?(s>0?Math.PI:0):(s>0?-Math.PI/2:Math.PI/2),y:.1})}
  for(const[u,s]of[[t.a-3,11],[t.b+3,-11]]){const[x,z]=P0(u,s);const g=new T.Group();g.position.set(x,hAt(x,z),z);const p=new T.Mesh(new T.CylinderGeometry(.08,.08,3,6),STD('#555a60'));p.position.y=1.5;g.add(p);
   const bd=new T.Mesh(new T.PlaneGeometry(3.4,.85),new T.MeshBasicMaterial({map:txtTex(t.name,'#1f6a3a','#fff',512,128,50),side:T.DoubleSide}));bd.position.y=2.7;bd.rotation.y=t.ax==0?0:Math.PI/2;g.add(bd);scene.add(g)}}
}
let curB=null,curTown=null,townT=0;
function updTowns(dt){townT-=dt;if(townT>0)return;townT=.25;
 const cx=camera.position.x,cz=camera.position.z,nk=S?1-dayAmt():0;GLASSL.emissiveIntensity=nk*1.8;
 for(const b of blds){const v=dist(b.x,b.z,cx,cz)<(mobile?170:240);if(b.g.visible!=v)b.g.visible=v}
 const nb=S&&!P.inCar?inBld(P.x,P.z,-.1):null;
 if(nb!==curB){if(curB)curB.rg.visible=true;if(nb){nb.rg.visible=false;enterBld(nb)}curB=nb}
 const t=S?towns.find(q=>rectD(fx(),fz(),q)<2):null;if(t!==curTown){curTown=t;if(t&&running)msg('Đến '+t.name+'. Vào nhà lục tủ, kệ, rương để tìm đồ')}}
function enterBld(b){const now=performance.now()/1000;if((b.amb||0)>now)return;b.amb=now+240;
 const ch=(night()?.5:.28)*(b.k=='police'?1.4:1);if(R()>ch)return;
 const n=b.k=='house'?1:1+(R()<.5?1:0);for(let i=0;i<n;i++){const[x,z]=b.W((R()-.5)*(b.w-3),b.d/2-1.4);spawnZ({x,z})}
 msg('Có tiếng động trong '+BNAME[b.k].toLowerCase()+'... cẩn thận!')}

/* loot */
const CONTN={fridge:'tủ lạnh',shelf:'tủ đồ',chest:'rương',shopshelf:'kệ hàng',register:'quầy thu ngân',medcab:'tủ thuốc',desk:'bàn làm việc',armory:'tủ vũ khí',crate:'thùng gỗ',tools:'bàn dụng cụ'};
const LOOT={fridge:[['can',.6,1,2],['bottle',.6,1,2],['meat',.25,1,1],['soup',.15,1,1],['berry',.3,1,3]],
 shelf:[['cloth',.55,1,2],['bandage',.3,1,1],['can',.3,1,1],['money',.5,5,20],['ammo',.15,2,5],['bottle',.25,1,1]],
 chest:[['money',.7,10,35],['ammo',.35,3,8],['cloth',.4,1,2],['shell',.12,2,3],['scrap',.3,1,2]],
 shopshelf:[['can',.7,1,3],['bottle',.7,1,3],['soup',.2,1,1],['bandage',.2,1,1],['flare',.04,1,1]],
 register:[['money',1,20,60]],medcab:[['bandage',.8,1,2],['medkit',.35,1,1],['cloth',.4,1,2]],
 desk:[['money',.5,10,30],['ammo',.6,4,10],['shell',.3,2,4]],armory:[['ammo',.85,8,16],['shell',.5,3,6],['bandage',.3,1,1],['gun',.15],['shotgun',.08]],
 crate:[['scrap',.8,1,3],['wood',.5,2,4],['jerry',.2,1,1],['kit',.15,1,1],['trap',.1,1,1]],tools:[['scrap',.6,2,3],['kit',.35,1,1],['jerry',.3,1,1],['ammo',.2,3,6]]};
function lootCont(o){if(o.gone)return;o.gone=600+R()*300;const g=[];
 for(const[k,p,a=1,b=1]of LOOT[o.ck]||[]){if(R()>p)continue;const n=a+(R()*(b-a+1)|0);
  if(k=='money'){S.money+=n;g.push('$'+n)}else if(k=='gun'||k=='shotgun'){if(S.tools[k])continue;S.tools[k]=1;add(k=='gun'?'ammo':'shell',6);g.push(k=='gun'?'SÚNG LỤC':'SÚNG SĂN')}else{add(k,n);g.push(n+' '+ITEMS[k].n.toLowerCase())}}
 const y=hAt(o.x,o.z);snd(.2,.35,900);dust(o.x,y+.8,o.z,3,'#b0a090',.6);
 if(g.length){msg('Lục '+CONTN[o.ck]+': '+g.join(', '));ftext(g[0],o.x,y+2,o.z,g[0][0]=='$'?'#ffd84a':'#e8e8e8')}else msg(CONTN[o.ck][0].toUpperCase()+CONTN[o.ck].slice(1)+' trống trơn, ai đó lục trước rồi');
 if(night()&&R()<.1){spawnZ();msg('Tiếng lục lọi đã đánh thức xác sống gần đây!')}}

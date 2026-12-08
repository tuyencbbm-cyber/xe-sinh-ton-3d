
/* ---------- towns: buildings you can walk into and loot ---------- */
const GLASS=new T.MeshStandardMaterial({color:'#24323e',roughness:.15,metalness:.3}),GLASSL=new T.MeshStandardMaterial({color:'#3a3428',roughness:.2,emissive:'#ffc878',emissiveIntensity:0});
const SIGN={shop:['TẠP HÓA','#2a9d8f'],clinic:['TRẠM Y TẾ','#d8402a'],police:['CÔNG AN','#2a4a8a'],garage:['GARA SỬA XE','#5a5a5a']};
const BNAME={tower:'Tòa nhà cao tầng',house:'Nhà dân',shop:'Cửa hàng tạp hóa',clinic:'Trạm y tế',police:'Đồn công an',garage:'Gara sửa xe'};
// a piece of furniture's top, in world height, so you can jump up and stand on a bed, a chair, a table, a car in a garage
const _fb=new T.Box3();function furTop(f,o){o.updateWorldMatrix(true,true);_fb.setFromObject(o);if(isFinite(_fb.max.y)){f.top=_fb.max.y;f.y0=_fb.min.y;f.obj=o}}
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
  else if(b.k=='tower')towerUp(b,bg,rg);
  else{const s=new T.Mesh(new T.BoxGeometry(b.hx*2+.4,.25,b.hz*2+.4),STD('#6a6c70'));s.position.set(b.x,H+.1,b.z);s.castShadow=true;rg.add(s);
   const sg=SIGN[b.k],tx=txtTex(sg[0],sg[1],'#fff',512,96,58),pl2=new T.Mesh(new T.PlaneGeometry(Math.min(8,b.w-3),1.5),new T.MeshBasicMaterial({map:tx}));const[x,z]=b.W(0,-b.d/2-.08),[x2,z2]=b.W(0,-b.d/2-1);pl2.position.set(x,H-.7,z);pl2.lookAt(x2,H-.7,z2);bg.add(pl2);
   if(b.k=='clinic'){const cr=new T.Group();for(const[w,h]of[[.9,.28],[.28,.9]]){const q=new T.Mesh(new T.BoxGeometry(w,h,.1),STD('#e02a2a',{emissive:'#e02a2a',emissiveIntensity:.4}));cr.add(q)}cr.position.set(b.x,H+1.1,b.z);cr.rotation.y=b.ax==0?0:Math.PI/2;rg.add(cr)}
   if(b.k=='shop'){const aw=new T.Mesh(new T.BoxGeometry(b.ax==0?b.w-1:1.6,.12,b.ax==0?1.6:b.w-1),STD('#2a9d8f'));const[x3,z3]=b.W(0,-b.d/2-.75);aw.position.set(x3,2.85,z3);aw.castShadow=true;bg.add(aw)}}
  bg.add(rg);
  // furniture
  for(const f of b.furn){const fl=f.fl||0,FY=fl&&b.mf?fl*b.mf.fh-.05:0,gr=!fl||!b.mf?bg:fl>=b.mf.nf?rg:b.fg[fl];
   if(f.m[0]=='#'){const o=procItem(f,blds.indexOf(b)*31+b.furn.indexOf(f));o.position.set(f.p[0],(f.y!=null?f.y:.15)+FY,f.p[1]);o.rotation.y=f.ry;gr.add(o);furTop(f,o);continue}
   if(WKT[f.m]){const o=mkWreck(f.m,wkColor(f.m,blds.indexOf(b)));o.scale.setScalar(f.sz/4.6);o.position.set(f.p[0],f.y!=null?f.y:.15,f.p[1]);o.rotation.y=f.ry;bg.add(o);furTop(f,o);continue}
   const L0=LIB[f.m],M=META[f.m];if(!L0||!M)continue;const o=L0.clone(),mx=Math.max(M.size.x,M.size.y,M.size.z)||1,sc=f.sz/mx;o.scale.setScalar(sc);
   o.position.set(f.p[0],(f.y!=null?f.y:.15)-M.box.min.y*sc+FY,f.p[1]);o.rotation.y=f.ry;o.traverse(q=>{if(q.isMesh){q.castShadow=!f.flat;q.receiveShadow=true}});gr.add(o);furTop(f,o)}
  scene.add(bg);b.g=bg;b.rg=rg}
 buildSchools();
 // street furniture and town signs
 for(const t of towns){const P0=(u,s)=>t.ax==0?[u,t.road+s]:[t.road+s,u];
  for(const[u,s]of[[t.a+2,10.2],[t.b-2,-10.2],[(t.a+t.b)/2,10.2],[(t.a+t.b)/2+8,-10.2]]){const[x,z]=P0(u,s),ry=t.ax==0?(s>0?Math.PI:0):(s>0?-Math.PI/2:Math.PI/2);const l=place('streetlight',x,z,{s:6,ry,y:0});const bx=META.streetlight.box;_v.set(bx.max.x*6*.86,bx.max.y*6*.93,0).applyAxisAngle(new T.Vector3(0,1,0),ry);glow(x+_v.x,_v.y,z+_v.z,4.5);objs.push({t:'post',x,z,r:.3});void l}
  for(let i=0;i<4;i++){const u=t.a+18+i*(t.b-t.a-36)/3,s=i%2?10:-10,[x,z]=P0(u,s),m=['bench','trash_A','hydrant','bench'][i];place(m,x,z,{s:6,ry:t.ax==0?(s>0?Math.PI:0):(s>0?-Math.PI/2:Math.PI/2),y:.1})}
  for(const[u,s]of[[t.a-3,11],[t.b+3,-11]]){const[x,z]=P0(u,s);const g=new T.Group();g.position.set(x,hAt(x,z),z);g.rotation.y=t.ax==0?0:Math.PI/2;for(const e of[-1.78,1.78]){const p=new T.Mesh(new T.CylinderGeometry(.07,.07,3.15,6),STD('#555a60'));p.position.set(e,1.575,0);g.add(p)}
   const bd=new T.Mesh(new T.PlaneGeometry(3.4,.85),new T.MeshBasicMaterial({map:txtTex(t.name,'#1f6a3a','#fff',512,128,50),side:T.DoubleSide}));bd.position.y=2.7;g.add(bd);scene.add(g)}}
}
let curB=null,curTown=null,townT=0;
let curLmk=null;const LMSUB={hoguom:'Tháp Rùa, đền Ngọc Sơn, cầu Thê Húc',vanmieu:'Khuê Văn Các, trường đại học đầu tiên',cotco:'xây năm 1812',motcot:'ngôi chùa hình hoa sen',
 benthanh:'vào chợ lục sạp hàng',ducba:'Sài Gòn',thienmu:'tháp Phước Duyên, Huế',cauvang:'Bà Nà, Đà Nẵng',thapcham:'Nha Trang'};
function updTowns(dt){townT-=dt;if(townT>0)return;townT=.25;
 const cx=camera.position.x,cz=camera.position.z,nk=S?1-dayAmt():0;GLASSL.emissiveIntensity=nk*1.8;
 for(const b of blds){const v=dist(b.x,b.z,cx,cz)<(mobile?170:240)*(b.mf?1.7:1);if(b.g.visible!=v)b.g.visible=v}
 for(const s of SCHOOLS){const v=dist(s.x,s.z,cx,cz)<(mobile?260:360);if(s.g.visible!=v)s.g.visible=v}
 const nb=S&&!P.inCar?inBld(P.x,P.z,-.1):null;
 if(nb!==curB){if(curB){curB.rg.visible=true;if(curB.mf)mfVis(curB,null)}if(nb){nb.rg.visible=false;if(!nb.shell)enterBld(nb);else if(nb.sch)mfEnter(nb)}curB=nb}
 const t=S?towns.find(q=>rectD(fx(),fz(),q)<2):null;if(t!==curTown){curTown=t;if(t&&running)msg('Đến '+t.name+'. Vào nhà lục tủ, kệ, rương để tìm đồ')}
 for(const L of LMK)if(L.roofG){const on=S&&!P.inCar&&dist(P.x,P.z,L.x,L.z)<2.6&&hAt(P.x,P.z)>L.h+3;if(L.roofG.visible==on)L.roofG.visible=!on}
 const lm=S?inLmk(fx(),fz(),-4):null;if(lm!==curLmk){curLmk=lm;if(lm&&running)msg('Đến '+lm.n+(LMSUB[lm.k]?' · '+LMSUB[lm.k]:'')+'. Coi chừng zombie lảng vảng quanh đây!')}}
function enterBld(b){const now=performance.now()/1000;if((b.amb||0)>now)return;b.amb=now+240;
 const ch=(night()?.5:.28)*(b.k=='police'?1.4:1);if(R()>ch)return;
 const n=b.k=='house'?1:1+(R()<.5?1:0);for(let i=0;i<n;i++){const[x,z]=b.W((R()-.5)*(b.w-3),b.d/2-1.4);spawnZ({x,z},b.k=='police'?'pol':b.k=='clinic'?'med':0)}
 msg('Có tiếng động trong '+BNAME[b.k].toLowerCase()+'... cẩn thận!')}

/* loot */
const CONTN={cafe:'quầy cà phê',mailbox:'hộp thư',tdesk:'bàn giáo viên',sdesk:'ngăn bàn học sinh',slocker:'tủ lớp học',books:'giá sách thư viện',scab:'tủ hồ sơ',stall:'sạp hàng',lmdon:'hòm công đức',sunk:'thùng hàng chìm',wbox:'rương tàu đắm',mlock:'tủ đồ thợ mỏ',mfirst:'tủ sơ cứu',mtoolb:'hòm dụng cụ',mcart:'xe goòng',mboom:'hòm thuốc nổ',mdump:'xe ben',ctn:'container hàng',mammo:'thùng đạn quân dụng',marms:'hòm vũ khí',mlocker:'tủ đồ lính',mtruck:'xe tải quân sự',whs:'kệ hàng',pdesk:'bàn làm việc',ctnx:'container mở',mdesk:'bàn chỉ huy',msafe:'két sắt',mtent:'ba lô lính',heli:'trực thăng',boat:'thuyền',fridge:'tủ lạnh',shelf:'tủ đồ',chest:'rương',shopshelf:'kệ hàng',register:'quầy thu ngân',medcab:'tủ thuốc',desk:'bàn làm việc',armory:'tủ vũ khí',crate:'thùng gỗ',tools:'bàn sửa xe',goods:'kệ đồ gia dụng',pharmacy:'quầy thuốc',gunrack:'giá súng',locker:'tủ cá nhân',ammobox:'thùng đạn',safe:'két sắt',toolwall:'tường dụng cụ',trolley:'xe đẩy thuốc',reception:'quầy tiếp đón',kitchen:'tủ bếp',wardrobe:'tủ quần áo',nightstand:'tủ đầu giường',fuel:'kệ can xăng',parts:'kệ phụ tùng'};
const LOOT={cafe:[['bottle',.6,1,2],['can',.4,1,2],['berry',.25,1,2],['money',.35,5,20]],mailbox:[['money',.7,5,30],['flare',.06,1,1],['cloth',.2,1,1]],
 tdesk:[['money',.6,5,25],['bandage',.3,1,1],['bottle',.35,1,1],['flare',.05,1,1]],sdesk:[['can',.3,1,1],['bottle',.35,1,1],['berry',.2,1,2],['money',.3,2,10],['cloth',.15,1,1]],
 slocker:[['cloth',.5,1,2],['bandage',.35,1,1],['bottle',.3,1,1],['can',.25,1,1],['kit',.08,1,1]],books:[['money',.3,5,20],['cloth',.3,1,2],['bandage',.15,1,1],['flare',.05,1,1]],
 scab:[['money',.55,10,40],['bandage',.25,1,1],['ammo',.1,2,6]],
 stall:[['can',.6,1,3],['bottle',.6,1,3],['cloth',.55,1,3],['berry',.35,2,4],['soup',.2,1,1],['bandage',.25,1,2],['money',.5,10,40],['gold',.05,1,1]],
 lmdon:[['money',.9,20,90],['gold',.12,1,1],['flare',.08,1,1]],
whs:[['cloth',.6,2,4],['can',.55,1,3],['bottle',.5,1,3],['scrap',.5,2,5],['wood',.35,2,4],['jerry',.25,1,1],['kit',.2,1,1],['money',.3,10,40]],
 pdesk:[['money',.75,15,60],['bandage',.35,1,2],['bottle',.35,1,1],['flare',.15,1,1],['ammo',.25,4,10],['gold',.08,1,1]],
 ctnx:[['cloth',.5,2,5],['can',.5,2,4],['bottle',.5,2,4],['scrap',.5,2,5],['medkit',.2,1,1],['kit',.3,1,1],['jerry',.3,1,1],['money',.5,20,80],['gold',.15,1,2],['ammo',.3,8,16],['shell',.15,4,8],['smg',.04],['shotgun',.04]],
 mdesk:[['money',.7,20,70],['rammo',.45,8,16],['grenade',.25,1,1],['flare',.3,1,1],['medkit',.2,1,1],['stun',.15,1,1]],
 msafe:[['money',1,80,200],['gold',.6,1,3],['c4',.12,1,1],['sniper',.06],['rifle',.08]],
 mtent:[['can',.6,1,2],['bottle',.6,1,2],['bandage',.45,1,2],['cloth',.4,1,2],['ammo',.35,4,10],['flare',.1,1,1]],
 sunk:[['money',.8,25,80],['gold',.35,1,2],['ammo',.5,6,14],['medkit',.25,1,1],['kit',.3,1,1],['rammo',.25,6,12],['flare',.2,1,1],['smg',.06],['rifle',.04]],
 wbox:[['money',1,60,160],['gold',.6,1,3],['medkit',.4,1,1],['ammo',.5,8,16],['grenade',.25,1,2],['rifle',.06],['sniper',.05]],
 mlock:[['cloth',.6,1,2],['bottle',.5,1,2],['can',.45,1,2],['bandage',.35,1,1],['money',.55,8,30],['flare',.06,1,1]],
 mfirst:[['bandage',.85,1,2],['medkit',.3,1,1],['bottle',.3,1,1]],mtoolb:[['scrap',.75,2,4],['kit',.35,1,1],['wood',.4,2,3],['trap',.15,1,1],['jerry',.15,1,1]],
 mcart:[['stone',.9,2,5],['scrap',.55,1,3],['gold',.12,1,1]],mboom:[['grenade',.45,1,2],['mine',.15,1,1],['c4',.12,1,1],['flare',.3,1,1]],
 mdump:[['jerry',.6,1,1],['scrap',.6,2,3],['kit',.25,1,1],['bottle',.2,1,1]],
 ctn:[['cloth',.6,2,4],['can',.5,1,3],['bottle',.5,1,3],['scrap',.5,2,4],['jerry',.25,1,1],['kit',.2,1,1],['money',.4,10,40],['medkit',.1,1,1]],
 mammo:[['rammo',.8,10,25],['ammo',.7,8,16],['shell',.5,4,8],['mgammo',.6,30,80]],marms:[['rifle',.35],['sniper',.2],['smg',.3],['rammo',.7,10,20],['medkit',.3,1,1]],
 mlocker:[['cloth',.6,1,3],['bandage',.5,1,2],['ammo',.4,4,10],['money',.5,10,40],['can',.4,1,2]],mtruck:[['jerry',.7,1,2],['kit',.5,1,1],['mgammo',.4,20,50],['scrap',.6,2,4]],
 heli:[['medkit',.7,1,2],['flare',.5,1,2],['sniper',.15],['rammo',.6,10,20],['jerry',.4,1,1]],
 boat:[['fish',.6,1,3],['money',.5,5,25],['bottle',.4,1,2],['cloth',.35,1,2],['jerry',.15,1,1],['shell',.1,2,4],['flare',.05,1,1]],
 fridge:[['can',.6,1,2],['bottle',.6,1,2],['meat',.25,1,1],['soup',.15,1,1],['berry',.3,1,3]],
 shelf:[['cloth',.55,1,2],['bandage',.3,1,1],['can',.3,1,1],['money',.5,5,20],['ammo',.15,2,5],['bottle',.25,1,1]],
 chest:[['money',.7,10,35],['ammo',.35,3,8],['cloth',.4,1,2],['shell',.12,2,3],['scrap',.3,1,2]],
 shopshelf:[['can',.75,1,3],['bottle',.75,1,3],['soup',.25,1,2],['berry',.2,2,4],['flare',.04,1,1]],
 goods:[['cloth',.75,1,3],['bandage',.35,1,2],['bottle',.35,1,2],['can',.3,1,1],['flare',.08,1,1]],
 pharmacy:[['bandage',.85,1,3],['medkit',.4,1,1],['cloth',.5,1,2],['bottle',.3,1,1]],
 gunrack:[['ammo',.9,10,20],['shell',.7,4,8],['rammo',.35,5,12],['gun',.3],['shotgun',.22],['smg',.1],['rifle',.06],['flare',.25,1,1]],
 locker:[['money',.6,15,45],['cloth',.4,1,2],['bandage',.4,1,1],['ammo',.45,4,10],['shell',.25,2,4],['medkit',.08,1,1]],
 ammobox:[['ammo',.95,10,24],['shell',.7,4,8],['rammo',.5,6,14],['mgammo',.25,20,40]],safe:[['money',1,40,120],['ammo',.2,6,12]],
 fuel:[['jerry',.9,1,2],['scrap',.2,1,1]],toolwall:[['kit',.6,1,1],['scrap',.6,2,4],['trap',.2,1,1]],parts:[['scrap',.8,2,4],['kit',.35,1,1],['cloth',.3,1,2],['jerry',.15,1,1]],
 register:[['money',1,20,60]],medcab:[['bandage',.85,1,3],['medkit',.4,1,1],['cloth',.4,1,2],['bottle',.2,1,1]],
 trolley:[['bandage',.8,1,2],['medkit',.3,1,1],['cloth',.4,1,2]],reception:[['money',.7,10,35],['bandage',.4,1,1],['bottle',.3,1,1]],
 kitchen:[['can',.6,1,2],['soup',.3,1,1],['bottle',.5,1,2],['berry',.3,1,3]],wardrobe:[['cloth',.85,1,3],['money',.35,5,25],['bandage',.2,1,1],['hide',.1,1,1]],
 nightstand:[['money',.6,5,30],['bandage',.35,1,1],['ammo',.2,2,6],['flare',.1,1,1],['medkit',.05,1,1]],
 desk:[['money',.5,10,30],['ammo',.6,4,10],['shell',.3,2,4]],armory:[['ammo',.85,8,16],['shell',.5,3,6],['bandage',.3,1,1],['gun',.15],['shotgun',.08]],
 crate:[['scrap',.8,1,3],['wood',.5,2,4],['jerry',.2,1,1],['kit',.15,1,1],['trap',.1,1,1]],tools:[['kit',.55,1,1],['scrap',.6,2,3],['jerry',.35,1,1],['ammo',.15,3,6]]};
function lootCont(o){if(o.gone)return;o.gone=600+R()*300;const g=[];
 for(const[k,p,a=1,b=1]of LOOT[o.ck]||[]){if(R()>p)continue;const n=a+(R()*(b-a+1)|0);
  if(k=='money'){S.money+=n;g.push('$'+n)}else if(GUNS[k]){if(!giveGun(k)){if(!GUNS[k].rare)continue;const a2=GUNS[k].am,n2=a2=='mshell'?3:60;add(a2,n2);g.push(n2+' '+ITEMS[a2].n.toLowerCase());continue}g.push(GUNS[k].n.toUpperCase())}else{add(k,n);g.push(n+' '+ITEMS[k].n.toLowerCase())}}
 const y=hAt(o.x,o.z)+(o.fy||0);snd(.2,.35,900);if(o.sunk)bubble(o.x,y+.8,o.z,6);else dust(o.x,y+.8,o.z,3,'#b0a090',.6);
 if(g.length){msg('Lục '+CONTN[o.ck]+': '+g.join(', '));ftext(g[0],o.x,y+2,o.z,g[0][0]=='$'?'#ffd84a':'#e8e8e8')}else msg(CONTN[o.ck][0].toUpperCase()+CONTN[o.ck].slice(1)+' trống trơn, ai đó lục trước rồi');
 if(night()&&R()<.1){spawnZ();msg('Tiếng lục lọi đã đánh thức xác sống gần đây!')}}

/* procedural furniture: local frame, length along x, back at -z, front +z, floor y=0; merged to one vertex-coloured mesh */
const PMAT=new T.MeshStandardMaterial({vertexColors:true,roughness:.7});
const GOODS=['#d84a3a','#f0c040','#3a8ad8','#4ab06a','#f08a3a','#e8e4da','#8a5ad0','#e05a8a'];
function pmesh(parts){const gs=parts.map(([g,c])=>{g=g.index?g.toNonIndexed():g;if(g.attributes.uv)g.deleteAttribute('uv');const n=g.attributes.position.count,a=new Float32Array(n*3),col=new T.Color(c);for(let i=0;i<n;i++)a.set([col.r,col.g,col.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g});
 const m=new T.Mesh(mergeGeometries(gs),PMAT);m.castShadow=true;m.receiveShadow=true;return m}
// the same in pieces of about cs metres, for things spread over a big area (the port and base, the mine, the
// roundabouts): each piece is then culled on its own (out of view, out of the sun's shadow box, past the fog)
// instead of the whole lot being drawn twice a frame wherever you stand
function pmeshes(parts,cs=96){const G=new Map();for(const p of parts){const g=p[0];g.computeBoundingBox();const b=g.boundingBox,k=Math.floor((b.min.x+b.max.x)/2/cs)*4096+Math.floor((b.min.z+b.max.z)/2/cs);let L=G.get(k);if(!L)G.set(k,L=[]);L.push(p)}return[...G.values()].map(pmesh)}
const bx=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
const cy=(r,h,x,y,z,rx=0,rz=0,s=8)=>new T.CylinderGeometry(r,r,h,s).rotateX(rx).rotateZ(rz).translate(x,y,z);
function goodsRow(P,L,y,z,dep,rr){for(let x=-L/2+.15;x<L/2-.1;){const w=.14+rr()*.18,h=.16+rr()*.24;P.push([bx(w,h,dep*.8,x+w/2,y+h/2,z),GOODS[rr()*GOODS.length|0]]);x+=w+.03}}
const PROC={
 gondola(L,rr){const P=[],D=1.1;P.push([bx(L,.12,D,0,.06,0),'#4a4e56']);P.push([bx(L-.1,1.5,.05,0,.8,0),'#c8ccd2']);for(const s of[-1,1])P.push([bx(.06,1.6,D,s*L/2,.8,0),'#6a6e76']);
  for(const y of[.14,.6,1.05,1.5]){P.push([bx(L,.04,D,0,y,0),'#d8dce0']);if(y<1.4)for(const z of[-.28,.28])goodsRow(P,L,y+.02,z,.4,rr)}return pmesh(P)},
 wallshelf(L,rr,o){const P=[],D=.5,c=o.tint||'#8a6a4a';P.push([bx(L,2,.05,0,1,-D/2),c]);for(const s of[-1,1])P.push([bx(.05,2,D,s*L/2,1,0),c]);
  for(const y of[.1,.55,1,1.45,1.9]){P.push([bx(L,.04,D,0,y,0),c]);if(y<1.8)goodsRow(P,L,y+.02,.02,D*.8,rr)}return pmesh(P)},
 counter(L,rr,o){const P=[];P.push([bx(L,1,.7,0,.5,0),o.tint||'#7a5a3a']);P.push([bx(L+.1,.06,.8,0,1.03,0),'#d8d0c0']);P.push([bx(.45,.25,.35,L/2-.4,1.18,0),'#2e3136']);P.push([bx(.3,.2,.04,L/2-.4,1.4,-.1),'#1c2a36']);
  for(let i=0;i<4;i++)P.push([bx(.18,.22,.14,-L/2+.4+i*.25,1.17,.1),GOODS[(rr()*8)|0]]);return pmesh(P)},
 desk(L){const P=[];P.push([bx(L,.05,.8,0,.76,0),'#8a6a4a']);for(const s of[-1,1])P.push([bx(.06,.75,.7,s*(L/2-.05),.38,0),'#5a4a3a']);P.push([bx(L*.4,.7,.7,L*.25,.38,0),'#6a5a4a']);
  P.push([bx(.55,.35,.04,0,1.05,-.15),'#1c2026']);P.push([bx(.1,.15,.1,0,.85,-.18),'#2e3136']);P.push([bx(.5,.03,.18,0,.8,.1),'#3a3e44']);
  P.push([bx(.45,.06,.45,0,.48,.65),'#2a2e34']);P.push([bx(.45,.5,.06,0,.75,.88),'#2a2e34']);P.push([cy(.03,.45,0,.23,.65),'#555']);for(let i=0;i<3;i++)P.push([bx(.22,.03,.3,-L/2+.3+i*.05,.79+i*.03,.1),'#e8e4da']);return pmesh(P)},
 locker(L){const P=[],n=Math.max(2,Math.round(L/.55)),w=L/n;for(let i=0;i<n;i++){const x=-L/2+w*(i+.5);P.push([bx(w-.03,2,.5,x,1,0),i%2?'#5a6a7a':'#62727f']);for(let k=0;k<3;k++)P.push([bx(w*.5,.03,.02,x,1.7-k*.06,.26),'#3a4450']);P.push([bx(.04,.15,.03,x+w*.3,1.1,.26),'#c8ccd0'])}return pmesh(P)},
 gunrack(L){const P=[];P.push([bx(L,1.9,.08,0,1.15,-.2),'#5a4030']);P.push([bx(L,.08,.35,0,.35,0),'#5a4030']);P.push([bx(L,.06,.2,0,1.8,-.1),'#5a4030']);
  const n=Math.floor(L/.32);for(let i=0;i<n;i++){const x=-L/2+.25+i*.32;P.push([cy(.025,1.25,x,1.05,-.08,0,0,6),'#1e2024']);P.push([bx(.07,.35,.09,x,.55,-.08),'#6a4630'])}
  P.push([bx(L*.9,.04,.3,0,.2,.05),'#4a3424']);for(let i=0;i<5;i++)P.push([bx(.26,.14,.18,-L/2+.3+i*.4,.08,.1),'#4a5a3a']);return pmesh(P)},
 ammocrate(L){const P=[];P.push([bx(L,.45,.55,0,.23,0),'#4a5a3a']);P.push([bx(L+.04,.06,.59,0,.48,0),'#3a4a2e']);P.push([bx(L*.6,.12,.02,0,.3,.28),'#e0d080']);for(let i=0;i<3;i++)P.push([bx(.22,.1,.16,-L/2+.25+i*.3,.56,0),'#c8a040']);return pmesh(P)},
 safe(L){const P=[];P.push([bx(L,L*1.1,L*.85,0,L*.55,0),'#3a3e44']);P.push([cy(.1,.05,L*.15,L*.6,L*.44,Math.PI/2),'#c8ccd0']);P.push([bx(.04,.2,.04,-L*.3,L*.6,L*.44),'#c8ccd0']);return pmesh(P)},
 bars(L){const P=[],n=Math.floor(L/.18);for(let i=0;i<=n;i++)P.push([cy(.025,2.6,-L/2+i*L/n,1.3,0,0,0,5),'#6a6e74']);for(const y of[.05,1.3,2.6])P.push([bx(L,.08,.08,0,y,0),'#55595e']);return pmesh(P)},
 lift(L){const P=[];P.push([bx(L*.9,.1,2.2,0,.05,0),'#3a3e44']);for(const s of[-1,1]){P.push([bx(L*.85,.12,.5,0,.65,s*.8),'#d0a020']);P.push([bx(.25,1.6,.25,s*L*.45,.8,-1.3),'#c84a2a'])}return pmesh(P)},
 toolwall(L,rr){const P=[];P.push([bx(L,1.6,.05,0,1.5,-.2),'#b8946a']);for(let i=0;i<14;i++){const x=-L/2+.2+rr()*(L-.4),y=.9+rr()*1.1,t=rr();P.push(t<.4?[bx(.04,.35,.03,x,y,-.16),'#c84a2a']:t<.7?[bx(.25,.05,.03,x,y,-.16),'#8a9098']:[cy(.06,.03,x,y,-.16,Math.PI/2),'#4a5058'])}
  P.push([bx(L,.08,.7,0,.9,.1),'#6a5444']);P.push([bx(L-.1,.85,.6,0,.43,.1),'#7a6a5a']);P.push([bx(.4,.25,.3,L/2-.5,1.07,.1),'#c84a2a']);return pmesh(P)},
 workbench(L){const P=[];P.push([bx(L,.1,.8,0,.9,0),'#8a6a4a']);for(const s of[-1,1])for(const z of[-.3,.3])P.push([bx(.08,.86,.08,s*(L/2-.1),.43,z),'#4a3a2a']);P.push([bx(L-.2,.05,.7,0,.25,0),'#6a5444']);
  P.push([bx(.25,.2,.3,-L/2+.4,1.05,0),'#3a5a8a']);P.push([cy(.12,.12,.2,1.01,0),'#8a9098']);P.push([bx(.5,.06,.08,.6,.98,.1),'#c8ccd0']);return pmesh(P)},
 fuelrack(L){const P=[];for(const y of[.05,.85])P.push([bx(L,.05,.5,0,y,0),'#5a5e66']);for(const s of[-1,1])P.push([bx(.05,1.4,.5,s*L/2,.7,0),'#5a5e66']);
  for(const y of[.08,.88])for(let x=-L/2+.25;x<L/2-.15;x+=.36){P.push([bx(.28,.42,.18,x,y+.21,0),'#c8281e']);P.push([bx(.06,.08,.06,x+.08,y+.46,0),'#2a2a2a'])}return pmesh(P)},
 dbed(W,rr){const P=[],c=['#c84a4a','#4a7ac8','#5aa06a','#d8a040'][rr()*4|0];P.push([bx(W,.35,2.1,0,.2,0),'#6a4a32']);P.push([bx(W+.1,1.1,.1,0,.55,-1.05),'#5a3a26']);P.push([bx(W-.08,.2,2,0,.47,0),'#f0ece4']);
  P.push([bx(W-.04,.06,1.4,0,.6,.3),c]);for(const s of[-1,1])P.push([bx(W*.4,.14,.4,s*W*.23,.65,-.75),'#ffffff']);return pmesh(P)},
 nightstand(W){const P=[];P.push([bx(W,.55,W,0,.28,0),'#7a5a3a']);P.push([bx(W*.8,.02,.02,0,.38,W/2),'#3a2a1a']);P.push([cy(.08,.03,0,.57,0),'#c8b070']);P.push([cy(.02,.3,0,.72,0),'#c8b070']);P.push([cy(.14,.2,0,.95,0),'#f0e0b0']);return pmesh(P)},
 wardrobe(L){const P=[];P.push([bx(L,2.1,.6,0,1.05,0),'#8a6444']);P.push([bx(.02,1.9,.02,0,1.05,.31),'#4a3424']);for(const s of[-1,1])P.push([bx(.04,.3,.04,s*.1,1.1,.32),'#d0c090']);P.push([bx(L+.04,.06,.64,0,2.12,0),'#6a4a32']);return pmesh(P)},
 kitchen(L){const P=[];P.push([bx(L,.85,.62,0,.43,0),'#e8e2d6']);P.push([bx(L+.04,.05,.66,0,.88,0),'#5a5e66']);for(let x=-L/2+.3;x<L/2;x+=.6)P.push([bx(.55,.7,.02,x,.45,.32),'#d8d0c0']);
  P.push([bx(.6,.05,.4,-L/4,.9,0),'#a8b0b8']);P.push([cy(.03,.3,-L/4,1.05,-.2),'#a8b0b8']);for(const dx of[-.15,.15])for(const dz of[-.12,.12])P.push([cy(.1,.03,L/4+dx,.92,dz),'#222']);
  P.push([bx(L,.7,.35,0,1.95,-.14),'#d8cfbe']);P.push([bx(.3,.3,.25,L/4,1.2,0),'#7a7e86']);return pmesh(P)},
 dtable(L){const P=[];P.push([bx(L,.05,.9,0,.75,0),'#9a7050']);for(const s of[-1,1])for(const z of[-.35,.35])P.push([bx(.06,.73,.06,s*(L/2-.1),.37,z),'#5a3a26']);
  for(const x of[-L/4,L/4])for(const z of[-1,1]){P.push([bx(.4,.05,.4,x,.45,z*.65),'#7a5a3a']);P.push([bx(.4,.5,.05,x,.72,z*.85),'#7a5a3a']);for(const sx of[-1,1])P.push([bx(.04,.43,.04,x+sx*.17,.22,z*.65),'#5a3a26'])}
  P.push([cy(.15,.05,0,.8,0),'#e8e4da']);return pmesh(P)},
 tvstand(L){const P=[];P.push([bx(L,.5,.45,0,.25,0),'#4a3a30']);P.push([bx(L*.75,.55,.05,0,.85,-.05),'#15171a']);P.push([bx(.2,.1,.15,0,.55,-.05),'#2a2a2a']);return pmesh(P)},
 hbed(W,rr,o){const P=[];P.push([bx(W,.08,2,0,.55,0),'#c0c4c8']);for(const s of[-1,1])for(const z of[-.9,.9])P.push([cy(.025,.55,s*(W/2-.05),.28,z),'#a0a4a8']);P.push([bx(W-.05,.15,1.95,0,.66,0),'#f4f6f8']);
  P.push([bx(W-.1,.04,1.3,0,.75,.3),'#8ac0d8']);P.push([bx(W*.6,.1,.35,0,.78,-.75),'#fff']);P.push([bx(W,.6,.05,0,.85,-1),'#d0d4d8']);for(const s of[-1,1])P.push([bx(.03,.2,1,s*W/2,.82,.2),'#a0a4a8']);
  const ix=(o.ivL?-1:1)*(W/2+.28);P.push([cy(.02,1.8,ix,.9,-.35),'#c0c4c8']);P.push([bx(.15,.22,.06,ix,1.65,-.35),'#d8f0f8']);P.push([cy(.18,.03,ix,.02,-.35),'#80848a']);return pmesh(P)},
 curtain(L){const P=[];P.push([bx(L,.04,.04,0,2.1,0),'#a0a4a8']);for(let x=-L/2+.1;x<L/2;x+=.2)P.push([bx(.2,1.7,.03,x+.1,1.15,((x*5|0)%2)*.05),'#8ad0c8']);return pmesh(P)},
 medcab(L){const P=[];P.push([bx(L,2,.5,0,1,0),'#f0f2f4']);for(const y of[.5,1,1.45])P.push([bx(L-.1,.03,.45,0,y,0),'#d8dce0']);
  for(const y of[1.02,1.47])for(let x=-L/2+.15;x<L/2-.15;x+=.22)P.push([bx(.16,.2,.2,x+.08,y+.11,0),['#e05050','#f0f0f0','#5090e0','#60c080'][(x*9+y*3|0)&3]]);
  P.push([bx(L-.05,.95,.02,0,1.45,.26),'#b8d8e8']);P.push([bx(.4,.35,.02,0,.25,.26),'#e02a2a']);return pmesh(P)},
 trolley(W){const P=[];for(const y of[.25,.85])P.push([bx(W,.04,.5,0,y,0),'#d8dce0']);for(const s of[-1,1])for(const z of[-.22,.22])P.push([cy(.02,.85,s*(W/2-.03),.45,z),'#a0a4a8']);
  P.push([bx(.25,.15,.18,-.15,.95,0),'#f0f0f0']);P.push([bx(.15,.1,.12,.2,.92,.05),'#e05050']);P.push([bx(.2,.08,.2,0,.3,0),'#5090e0']);return pmesh(P)},
 chairs(L){const P=[],n=Math.floor(L/.55);P.push([bx(L,.06,.5,0,.45,0),'#5a5e66']);for(let i=0;i<n;i++){const x=-L/2+.275+i*.55;P.push([bx(.48,.08,.45,x,.5,0),'#3a7ab0']);P.push([bx(.48,.45,.06,x,.78,-.22),'#3a7ab0'])}
  for(const s of[-1,1])P.push([bx(.06,.45,.4,s*(L/2-.1),.22,0),'#4a4e56']);return pmesh(P)},
 frontdesk(L){const P=[];P.push([bx(L,1.02,.62,0,.51,-.02),'#5a3a26']);P.push([bx(L+.04,.86,.04,0,.5,.31),'#7a5236']);P.push([bx(L+.05,.05,.05,0,.72,.33),'#c8a050']);P.push([bx(L+.05,.04,.05,0,.3,.33),'#c8a050']);
  P.push([bx(L+.12,.06,.74,0,1.05,0),'#ece6dc']);P.push([bx(L+.14,.05,.3,0,1.14,.24),'#ece6dc']);
  P.push([bx(.55,.34,.04,-L/4,1.36,-.12),'#1c2026']);P.push([bx(.08,.14,.08,-L/4,1.15,-.14),'#2e3136']);P.push([bx(.45,.03,.16,-L/4,1.1,0),'#3a3e44']);
  P.push([bx(.5,.34,.04,L/6,1.36,-.12),'#1c2026']);P.push([bx(.08,.14,.08,L/6,1.15,-.14),'#2e3136']);
  P.push([cy(.08,.03,L/2-.45,1.18,.22),'#c8a050']);P.push([new T.SphereGeometry(.06,8,6,0,Math.PI*2,0,Math.PI/2).translate(L/2-.45,1.19,.22),'#d8b860']);
  P.push([cy(.07,.22,-L/2+.35,1.19,.2,0,0,10),'#3a6a8a']);for(let i=0;i<6;i++){const a=i*1.05;P.push([new T.SphereGeometry(.07,6,5).translate(-L/2+.35+Math.cos(a)*.08,1.38+(i%2)*.06,.2+Math.sin(a)*.08),i%3?'#e84a6a':'#f0e070'])}
  P.push([bx(.3,.02,.22,.1,1.18,.2),'#f4f0e8']);return pmesh(P)},
 keyrack(L){const P=[];P.push([bx(L,.9,.04,0,1.75,0),'#4a3020']);P.push([bx(L+.06,.05,.08,0,2.22,.02),'#c8a050']);
  for(let r=0;r<4;r++)for(let c=0;c<Math.floor(L/.22);c++){const x=-L/2+.16+c*.22,y=1.43+r*.2;P.push([bx(.04,.03,.06,x,y+.06,.04),'#c8a050']);if((r*7+c*3)%4)P.push([bx(.05,.09,.01,x,y,.06),'#d8b040'])}
  P.push([bx(1.1,.5,.03,0,2.62,.02),'#e8e2d4']);P.push([bx(1.16,.04,.04,0,2.88,.03),'#c8a050']);return pmesh(P)},
 bellcart(L){const P=[];P.push([bx(L,.05,.6,0,.18,0),'#c8a050']);for(const x of[-L/2+.05,L/2-.05])for(const z of[-.25,.25])P.push([cy(.06,.05,x,.06,z,0,Math.PI/2),'#2a2a2a']);
  for(const x of[-L/2+.05,L/2-.05])P.push([cy(.02,1.6,x,1,0,0,0,6),'#c8a050']);P.push([new T.TorusGeometry(L/2-.05,.02,6,16,Math.PI).translate(0,1.8,0),'#c8a050']);
  P.push([bx(.6,.4,.35,-.1,.42,0),'#6a3a2a']);P.push([bx(.45,.3,.25,.12,.77,-.02),'#2a4a6a']);P.push([bx(.35,.22,.2,-.05,1.03,0),'#8a7a5a']);return pmesh(P)},
 cafebar(L){const P=[];P.push([bx(L,1,.58,0,.5,0),'#3a2a20']);P.push([bx(L+.06,.05,.64,0,1.02,0),'#c8b8a0']);for(let x=-L/2+.2;x<L/2;x+=.3)P.push([bx(.04,.9,.02,x,.48,.3),'#5a4030']);
  P.push([bx(.55,.42,.42,-L/4,1.26,-.04),'#b8bcc2']);P.push([bx(.5,.06,.36,-L/4,1.5,-.04),'#2a2e34']);P.push([cy(.03,.12,-L/4-.12,1.12,.12),'#2a2e34']);P.push([cy(.03,.12,-L/4+.12,1.12,.12),'#2a2e34']);
  P.push([cy(.09,.32,.1,1.21,-.08,0,0,10),'#2a2420']);P.push([cy(.1,.04,.1,1.38,-.08),'#3a3430']);
  for(let i=0;i<5;i++)for(let j=0;j<2;j++)P.push([cy(.045,.08,L/4-.2+i*.11,1.09+j*.08,.05-j*.02,0,0,8),'#f4f0e8']);
  P.push([bx(L*.7,.7,.04,0,1.95,-.3),'#20262a']);P.push([bx(L*.7+.08,.04,.05,0,2.32,-.28),'#7a5236']);for(let r=0;r<5;r++)P.push([bx(L*.42*(1-(r%2)*.25),.03,.01,-L*.08,2.18-r*.11,-.275),r?'#e8e4d8':'#f0c050']);
  return pmesh(P)},
 cafetable(L){const P=[];P.push([cy(.38,.04,0,.74,0,0,0,16),'#e8e2d6']);P.push([cy(.04,.7,0,.37,0),'#2a2a2a']);P.push([cy(.22,.03,0,.02,0,0,0,12),'#2a2a2a']);
  for(const s of[-1,1]){P.push([cy(.2,.05,s*.62,.46,0,0,0,12),'#7a5236']);for(const a of[0,1.57,3.14,4.71])P.push([cy(.02,.44,s*.62+Math.cos(a)*.14,.22,Math.sin(a)*.14,0,0,5),'#2a2a2a']);
   P.push([bx(.05,.42,.32,s*.82,.72,0),'#7a5236'])}
  for(const s of[-1,1]){P.push([cy(.045,.07,s*.14,.8,.05,0,0,8),'#f4f0e8']);P.push([cy(.07,.01,s*.14,.765,.05,0,0,10),'#f4f0e8'])}return pmesh(P)},
 ctable(L){const P=[];P.push([bx(L,.05,.7,0,.42,0),'#3a2a20']);P.push([bx(L-.06,.02,.64,0,.45,0),'#9ab0b8']);for(const s of[-1,1])for(const z of[-.28,.28])P.push([bx(.05,.4,.05,s*(L/2-.08),.2,z),'#2a2a2a']);
  P.push([bx(L-.1,.03,.6,0,.1,0),'#3a2a20']);for(const x of[-.3,.25])P.push([cy(.045,.08,x,.49,.1,0,0,8),'#f4f0e8']);P.push([bx(.3,.03,.22,.1,.465,-.15),'#c84a3a']);
  P.push([cy(.08,.12,-.05,.51,-.12,0,0,10),'#e8e2d6']);for(let i=0;i<5;i++)P.push([new T.SphereGeometry(.04,6,5).translate(-.05+Math.cos(i*1.26)*.05,.6,-.12+Math.sin(i*1.26)*.05),'#e8c040']);return pmesh(P)},
 plant(H,rr){const P=[];P.push([cy(.24,.5,0,.25,0,0,0,10),'#d8d0c0']);P.push([cy(.27,.05,0,.5,0,0,0,10),'#c8c0b0']);P.push([cy(.03,H*.55,0,.5+H*.27,0,0,0,5),'#6a5030']);
  for(let i=0;i<9;i++){const a=i*.7+rr(),t=.3+rr()*.5,g=new T.BoxGeometry(.55+rr()*.2,.02,.16);g.translate(.3,0,0);g.rotateZ(-t);g.rotateY(a);g.translate(0,.5+H*.45+rr()*H*.15,0);P.push([g,i%2?'#3a7a3a':'#4a8a40'])}return pmesh(P)},
 runner(L){const P=[];P.push([bx(1.4,.02,L*3,0,0,0),'#8a2a2a']);for(const s of[-1,1])P.push([bx(.08,.021,L*3,s*.6,0,0),'#c8a050']);return pmesh(P)},
 tires(){const P=[];for(let i=0;i<4;i++)P.push([new T.TorusGeometry(.32,.13,6,12).rotateX(Math.PI/2).translate(0,.13+i*.26,0),'#1e2024']);return pmesh(P)}};
function procItem(f,i){const rr=rng(i*7919+13),m=PROC[f.m.slice(1)](f.sz,rr,f);return m}

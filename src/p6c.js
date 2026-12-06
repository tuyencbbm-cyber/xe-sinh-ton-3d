
/* ---------- extra content: wildlife, fishing, airdrops, blood moon, traps, shotgun ---------- */
const bloodNight=()=>!!S&&((S.time>=19.3&&S.day%5==0)||(S.time<5.2&&S.day>1&&(S.day-1)%5==0));
const handItem=()=>{const w=curW();return w=='knife'&&S.tools.bat?'bat':w};
// guns: am = ammo item, cd = seconds between shots, rng = auto-aim range, gift = rounds that come with the gun
const GUNS={gun:{n:'Súng lục',am:'ammo',cd:.32,dmg:34,rng:32,acc:.8,sv:[.14,.55,2600],sh:.06,fl:.06,gift:6,d:'Gọn nhẹ, đạn rẻ'},
 smg:{n:'Tiểu liên',am:'ammo',cd:.1,dmg:15,rng:26,acc:.72,sv:[.07,.4,2900],sh:.04,fl:.04,gift:30,d:'Giữ nút để xả đạn liên thanh, dùng đạn súng lục'},
 shotgun:{n:'Súng săn',am:'shell',cd:.95,sg:1,sv:[.3,.9,1400],sh:.18,fl:.1,gift:6,d:'Bắn tỏa tầm gần, hạ nhiều zombie một lúc'},
 rifle:{n:'Súng trường',am:'rammo',cd:.15,dmg:30,rng:42,acc:.86,sv:[.12,.6,2000],sh:.08,fl:.05,gift:20,d:'Tự động, sát thương cao, bắn xa'},
 sniper:{n:'Súng bắn tỉa',am:'rammo',cd:1.3,dmg:150,rng:75,acc:.98,sv:[.35,.9,900],sh:.22,fl:.12,gift:10,d:'Một phát hạ gục, tầm bắn 75 m, nạp chậm'}};
const GUNK=['gun','smg','shotgun','rifle','sniper'];
const WPN_N={knife:'Dao găm',bat:'Gậy đinh'};for(const k in GUNS)WPN_N[k]=GUNS[k].n;
function giveGun(k){if(!GUNS[k]||S.tools[k])return false;S.tools[k]=1;add(GUNS[k].am,GUNS[k].gift);return true}
/* magazines and reloading. [rounds a magazine holds, seconds to reload, 1 = loads shell by shell].
   Times follow the usual shooter feel: a pistol is quick, rifles take a couple of seconds, a bolt-action sniper and
   the Gatling's belt are slow; reloading an empty gun takes 25% longer (the slide or bolt must be worked too), and the
   pump shotgun takes its shells one at a time, so a shot can cut the reload short once a shell is in.
   Rounds in a magazine are taken out of the bag when it is loaded (S.mag[gun]); what stays in the bag is the reserve. */
const MAGS={gun:[12,1.3],smg:[30,1.8],shotgun:[6,.5,1],rifle:[30,2.1],sniper:[5,2.6],gatling:[150,4.2],mortar:[1,1.6]};
const RLD={w:null,t:0,T:0};
const magCap=w=>(MAGS[w]||[1])[0];
// first look at a gun's magazine (a new gun, or a save from before magazines) loads it straight from the bag
function magOf(w){S.mag=S.mag||{};if(S.mag[w]==null){const am=GUNS[w].am,n=Math.min(magCap(w),S.inv[am]||0);S.mag[w]=n;S.inv[am]=(S.inv[am]||0)-n}return S.mag[w]}
function startReload(w,quiet){w=w||curW();const G=GUNS[w];if(!G||!S.tools[w])return false;if(RLD.w===w)return false;
 const M=MAGS[w],m=magOf(w);if(m>=M[0]){if(!quiet)msg('Băng đạn đang đầy');return false}
 if(!(S.inv[G.am]>0)){if(!quiet)msg('Hết '+ITEMS[G.am].n.toLowerCase()+' dự trữ');return false}
 if(P.swim){if(!quiet)msg('Đang bơi, không nạp đạn được');return false}
 RLD.w=w;RLD.T=RLD.t=M[2]?M[1]+.3:M[1]*(m==0?1.25:1);snd(.05,.3,700);snd(.03,.2,2400);return true}
function stopReload(){if(!RLD.w)return;const g=pl&&pl.it&&pl.it[RLD.w];if(g&&g.userData.r0!=null){g.rotation.x=g.userData.r0;g.rotation.z=g.userData.z0}RLD.w=null}
function updReload(dt){const w=RLD.w;if(!w)return;if(curW()!==w||P.swim||deadT||!S.tools[w]){stopReload();return}
 const g=pl&&pl.it&&pl.it[w];if(g){if(g.userData.r0==null){g.userData.r0=g.rotation.x;g.userData.z0=g.rotation.z}const k=Math.sin(Math.PI*clamp(1-RLD.t/RLD.T,0,1));g.rotation.x=g.userData.r0+k*.8;g.rotation.z=g.userData.z0+k*.35}
 gunT=Math.max(gunT,.6);RLD.t-=dt;if(RLD.t>0)return;
 const G=GUNS[w],M=MAGS[w],n=Math.min(M[2]?1:M[0]-magOf(w),S.inv[G.am]||0);S.mag[w]+=n;S.inv[G.am]-=n;
 if(M[2]&&S.mag[w]<M[0]&&S.inv[G.am]>0){RLD.t=RLD.T=M[1];snd(.04,.3,1300)}else{stopReload();snd(.05,.35,1600);snd(.03,.25,3200)}}
// how much is ready to fire / left in the bag, for the HUD
const ammoTxt=w=>`${magOf(w)}/${S.inv[GUNS[w].am]||0}`;
const compass=(dx,dz)=>['Bắc','Đông Bắc','Đông','Đông Nam','Nam','Tây Nam','Tây','Tây Bắc'][Math.round(((Math.atan2(dx,-dz)+6.2832)%6.2832)/.7854)%8];

/* extra hand items */
function buildItems2(){
 ITEMG.rod=()=>{const g=new T.Group();const p=new T.Mesh(new T.CylinderGeometry(.018,.035,2.1,6),STD('#8a6a3a'));p.position.y=.9;g.add(p);const r=new T.Mesh(new T.CylinderGeometry(.06,.06,.08,10),STD('#3a3e44',{metalness:.4}));r.rotation.z=Math.PI/2;r.position.y=.15;g.add(r);g.rotation.x=.9;g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g};
 ITEMG.bat=()=>{const g=new T.Group();const b=new T.Mesh(new T.CylinderGeometry(.075,.04,.95,8),STD('#9a6a3a'));b.position.y=.4;g.add(b);for(let i=0;i<7;i++){const n=new T.Mesh(new T.ConeGeometry(.018,.12,4),STD('#b8bec4',{metalness:.6,roughness:.3}));const a=i*2.4,y=.55+i*.05;n.position.set(Math.cos(a)*.07,y,Math.sin(a)*.07);n.rotation.set(Math.sin(a)*1.57,0,-Math.cos(a)*1.57);g.add(n)}g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g};
 const gm=(k,c,o={})=>STD(c,Object.assign({metalness:.55,roughness:.35},o)),RB=(w,h,d,x,y,z,m,g,rx=0)=>{const b=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(w,h,d)*.2),m);b.position.set(x,y,z);b.rotation.x=rx;g.add(b);return b},CY=(r,l,x,y,z,m,g)=>{const b=new T.Mesh(new T.CylinderGeometry(r,r,l,8).rotateX(Math.PI/2),m);b.position.set(x,y,z);g.add(b);return b};
 const fin=g=>{g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.rotation.set(-.35,1.89,0,"YXZ");return g};
 ITEMG.smg=()=>{const g=new T.Group(),m=gm(0,'#2c2f34'),w=gm(0,'#1c1e22');RB(.09,.14,.42,0,.18,.15,m,g);CY(.026,.26,0,.2,.48,w,g);RB(.06,.3,.07,0,.0,.24,w,g,.12);RB(.07,.2,.09,0,.06,.0,w,g,-.3);RB(.03,.03,.3,0,.2,-.18,w,g);RB(.03,.12,.03,0,.14,-.32,w,g);return fin(g)};
 ITEMG.rifle=()=>{const g=new T.Group(),m=gm(0,'#2e3136'),wd=gm(0,'#7a4a2a',{metalness:.05,roughness:.7});RB(.09,.13,.5,0,.19,.2,m,g);CY(.025,.62,0,.21,.74,m,g);RB(.1,.1,.3,0,.19,.55,wd,g);RB(.06,.3,.1,0,.03,.33,m,g,.35);RB(.07,.18,.09,0,.06,.05,wd,g,-.3);RB(.08,.15,.42,0,.14,-.22,wd,g,-.12);RB(.02,.08,.02,0,.29,.92,m,g);return fin(g)};
 ITEMG.sniper=()=>{const g=new T.Group(),m=gm(0,'#3a4a34',{metalness:.3}),k=gm(0,'#16181c');RB(.09,.12,.55,0,.19,.2,m,g);CY(.022,1,0,.21,.95,k,g);CY(.045,.42,0,.33,.2,k,g);RB(.03,.08,.03,0,.27,.08,k,g);RB(.03,.08,.03,0,.27,.32,k,g);RB(.08,.16,.46,0,.14,-.25,m,g,-.1);RB(.06,.15,.08,0,.06,.04,k,g,-.3);for(const s of[-1,1]){const b=RB(.015,.25,.015,s*.05,.08,.68,k,g);b.rotation.z=s*.35}return fin(g)};
 ITEMG.shotgun=()=>{const g=new T.Group();const b=new T.Mesh(new T.CylinderGeometry(.035,.035,.95,8),STD('#2e3136',{metalness:.6,roughness:.3}));b.rotation.x=Math.PI/2;b.position.set(0,.2,.45);g.add(b);const p=new T.Mesh(new RoundedBoxGeometry(.1,.12,.32,2,.03),STD('#6a4630'));p.position.set(0,.16,.25);g.add(p);const s=new T.Mesh(new RoundedBoxGeometry(.09,.16,.4,2,.03),STD('#6a4630'));s.position.set(0,.08,-.15);s.rotation.x=-.2;g.add(s);g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.rotation.set(-.35,1.89,0,"YXZ");/* hand slot: +x points forward in the aim pose */return g};
}
function addHandItems(c){if(!c.hand)return;for(const k of['rod','bat','shotgun','smg','rifle','sniper','gatling','mortar','grenade']){if(c.it[k]||!ITEMG[k])continue;const it=ITEMG[k]();it.visible=false;c.hand.add(it);c.it[k]=it}}

/* ---------- wildlife ---------- */
const ANI={deer:{n:'Hươu',hp:40,run:8.6,walk:1.4,scare:17,meat:[2,3],hide:[1,2]},rabbit:{n:'Thỏ',hp:10,run:7.2,walk:1.1,scare:9,meat:[1,1],hide:[0,1]},boar:{n:'Lợn rừng',hp:75,run:6.4,walk:1.2,scare:0,agg:1,meat:[3,4],hide:[1,2]}};
let anims=[],aniT=3;
function aniMesh(k){const g=new T.Group(),legs=[],B=(w,h,d,c,x,y,z,p=g)=>{const m=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(w,h,d)*.3),STD(c));m.position.set(x,y,z);m.castShadow=true;p.add(m);return m};
 const leg=(x,z,len,c,w=.09)=>{const p=new T.Group();p.position.set(x,len,z);const m=new T.Mesh(new T.CylinderGeometry(w,w*.75,len,6),STD(c));m.position.y=-len/2;m.castShadow=true;p.add(m);g.add(p);legs.push(p)};
 if(k=='deer'){const c='#a06c3c',d='#7a4f2c';B(.5,.55,1.25,c,0,1.08,0);B(.42,.2,1,'#d8c0a0',0,.86,0);const nk=B(.22,.62,.24,c,0,1.48,.55);nk.rotation.x=.45;const h=B(.24,.26,.46,c,0,1.78,.78);B(.12,.1,.12,'#2a1c12',0,1.74,1.02);
  for(const s of[-1,1]){const e=new T.Mesh(new T.ConeGeometry(.06,.22,5),STD(c));e.position.set(s*.16,1.92,.68);e.rotation.z=-s*.8;g.add(e);if(R()<.6)for(let i=0;i<3;i++){const a=new T.Mesh(new T.CylinderGeometry(.018,.025,.34,4),STD('#d8c8a8'));a.position.set(s*(.1+i*.06),2.05+i*.05,.7-i*.08);a.rotation.set(-.4,0,-s*(.4+i*.3));g.add(a)}}
  B(.12,.16,.08,'#f0ece4',0,1.25,-.64);for(const[x,z]of[[-.16,.45],[.16,.45],[-.16,-.45],[.16,-.45]])leg(x,z,.84,d,.055);void h}
 else if(k=='rabbit'){const c='#9a8a78';B(.3,.3,.46,c,0,.3,0);B(.24,.22,.24,c,0,.46,.26);for(const s of[-1,1]){const e=B(.07,.28,.05,c,s*.06,.68,.22);e.rotation.z=-s*.15}B(.11,.11,.1,'#f4f0ea',0,.32,-.25);for(const[x,z]of[[-.09,.14],[.09,.14],[-.1,-.13],[.1,-.13]])leg(x,z,.2,c,.04)}
 else{const c='#4a3a30';B(.62,.6,1.15,c,0,.75,0);B(.3,.3,.08,'#3a2c24',0,.95,-.2);const h=B(.4,.38,.46,c,0,.72,.7);B(.2,.16,.12,'#6a5040',0,.66,.97);for(const s of[-1,1]){const t=new T.Mesh(new T.ConeGeometry(.035,.18,5),STD('#f0eadc'));t.position.set(s*.12,.72,.98);t.rotation.x=-1.2;g.add(t);const e=new T.Mesh(new T.ConeGeometry(.07,.16,4),STD(c));e.position.set(s*.15,.98,.58);g.add(e)}
  for(let i=0;i<5;i++)B(.06,.16,.14,'#2a201a',0,1.1,.3-i*.16);for(const[x,z]of[[-.18,.4],[.18,.4],[-.18,-.4],[.18,-.4]])leg(x,z,.48,'#3a2c24',.07);void h}
 scene.add(g);return{g,legs}}
function spawnAni(){const ox=fx(),oz=fz();for(let t=0;t<8;t++){const a=R()*6.28,r=50+R()*45,x=ox+Math.sin(a)*r,z=oz+Math.cos(a)*r;
  if(x<8||z<8||x>WS-8||z>WS-8||roadD(x,z)<9||hAt(x,z)<WL+.3||inSafe(x,z,12)||homeAt(x,z,6)||inTown(x,z,5)||inStation(x,z,8)||inYard(x,z,6)||inMine(x,z,6)||ponds.some(p=>dist(x,z,p.x,p.z)<p.r+4))continue;
  const q=R(),k=q<.42?'rabbit':q<.85?'deer':'boar',d=ANI[k],{g,legs}=aniMesh(k),n=k=='rabbit'?1:R()<.5?2:1;
  for(let i=0;i<n;i++){const m=i?aniMesh(k):{g,legs},ax=x+i*2.2,az=z+i*1.5;anims.push({animal:1,k,d,g:m.g,legs:m.legs,x:ax,z:az,y:hAt(ax,az),a:R()*6.28,hp:d.hp,st:'wander',t:R()*3,tx:ax,tz:az,ph:R()*6,cd:0,dt:0,hitCd:0})}return}}
function hurtA(an,dmg,ax,az){if(an.sea){hurtSea(an,dmg,ax,az);return}if(an.st=='dead')return;an.hp-=dmg;ftext('-'+(dmg|0),an.x,an.y+1.6,an.z,'#ff9a7a');puff(an.x,an.y+.8,an.z,'#7a1a12',5);an.x+=ax*.2;an.z+=az*.2;
 if(an.hp<=0){an.st='dead';an.dt=0;snd(.25,.3,600);const d=an.d,mn=d.meat[0]+(R()*(d.meat[1]-d.meat[0]+1)|0),hd=d.hide[0]+(R()*(d.hide[1]-d.hide[0]+1)|0);dropAt(an.x+.6,an.z,'meat',mn);if(hd)dropAt(an.x-.6,an.z,'hide',hd);return}
 an.st=an.d.agg&&an.hp>an.d.hp*.3?'charge':'flee';an.t=6}
function updAnims(dt,isN){
 aniT-=dt;if(aniT<=0){aniT=4;const cap=mobile?4:7;if(!isN&&WX.type!='storm'&&anims.filter(a=>a.st!='dead').length<cap)spawnAni()}
 const cs=Math.hypot(C.vx,C.vz),px=fx(),pz=fz();
 anims=anims.filter(an=>{const g=an.g,d=an.d;
  if(an.st=='dead'){an.dt+=dt;g.rotation.z=Math.min(1.5,an.dt*4);if(an.dt>4)g.position.y-=dt*.5;if(an.dt>6){scene.remove(g);return false}return true}
  const pd=dist(an.x,an.z,px,pz);if(pd>170){scene.remove(g);return false}
  let sp=0,dx=0,dz=0;an.t-=dt;an.hitCd-=dt;an.cd-=dt;
  if(d.agg&&an.st=='wander'&&!P.inCar&&!P.mv&&!deadT&&!P.safe&&pd<11)an.st='charge',an.t=8;
  if(!d.agg&&pd<d.scare&&an.st!='flee'){an.st='flee';an.t=5}
  if(an.st=='flee'){dx=an.x-px;dz=an.z-pz;sp=d.run;if(an.t<=0&&pd>d.scare*2)an.st='wander'}
  else if(an.st=='charge'){dx=P.x-an.x;dz=P.z-an.z;sp=d.run;if(P.inCar||deadT||P.safe||pd>30||an.t<=0)an.st='wander';
   if(pd<1.7&&an.cd<=0&&!P.safe&&!P.mv){an.cd=1.4;S.hp-=9*(S.tools.jacket?.7:1);hurtT=.5;shake=.2;snd(.15,.4,300);if(!P.act&&!P.sit&&!pl.one)oneA(pl,'Hit_A',{dur:.35});if(P.sit)standUp();an.x-=dx/pd*.8;an.z-=dz/pd*.8}}
  else{if(an.t<=0){an.t=3+R()*5;if(R()<.6){const a=R()*6.28;an.tx=an.x+Math.sin(a)*8;an.tz=an.z+Math.cos(a)*8}else{an.tx=an.x;an.tz=an.z}}dx=an.tx-an.x;dz=an.tz-an.z;if(Math.hypot(dx,dz)>.5)sp=d.walk}
  const m=Math.hypot(dx,dz);if(m>.01&&sp){dx/=m;dz/=m;an.x+=dx*sp*dt;an.z+=dz*sp*dt;an.a+=angd(Math.atan2(dx,dz),an.a)*Math.min(1,dt*8)}
  an.x=clamp(an.x,4,WS-4);an.z=clamp(an.z,4,WS-4);collide(an,.45);safePush(an,1);carPush(an,.45);netPush(an,.45);
  if(cs>ramMin()&&an.hitCd<=0&&carHit(an.x,an.z,2.6)){an.hitCd=.6;hurtA(an,cs*ramDmg(),C.vx/cs,C.vz/cs)}
  an.y=Math.max(hAt(an.x,an.z),WL-.6);an.ph+=dt*(sp?sp*2.4:0);const hop=an.k=='rabbit'&&sp?Math.abs(Math.sin(an.ph*.8))*.35:0;
  g.position.set(an.x,an.y+hop,an.z);g.rotation.y=an.a;an.legs.forEach((l,i)=>{l.rotation.x=sp?Math.sin(an.ph+(i%2?Math.PI:0)+(i>1?Math.PI/2:0))*.7:0});
  return true})}
function clearAnims(){for(const a of anims)scene.remove(a.g);anims=[]}
const allT=()=>allZ().concat(anims,seas);

/* ---------- fishing ---------- */
function startFish(o){P.act='fish';P.fishT=4+R()*6;P.a=Math.atan2(o.x-P.x,o.z-P.z);showItem(pl,'rod');pl.one=null;snd(.12,.2,900);msg('Thả câu... chờ cá cắn (bấm Hành động để thu cần)')}
function stopFish(t){P.act=null;showItem(pl,null);if(t)msg(t)}
function updFish(dt){if(P.act!='fish')return;if(hurtT>.3){stopFish('Bị tấn công, thu cần!');return}
 P.fishT-=dt;const bx=P.x+Math.sin(P.a)*3.2,bz=P.z+Math.cos(P.a)*3.2;if(R()<dt*2)sp1(bx,-.25,bz,0,.4,0,'#cfe8f8',.5,.06);
 if(P.fishT<=0){const q=R();P.act=null;oneA(pl,'PickUp',{dur:.8,onEnd:()=>showItem(pl,null)});for(let i=0;i<10;i++)sp1(bx,-.2,bz,(R()-.5)*2,2+R()*2,(R()-.5)*2,'#8ac8f0',.6,.06);snd(.2,.3,700);
  if(q<.72){const n=R()<.25?2:1;add('fish',n);ftext('+'+n+' Cá',P.x,hAt(P.x,P.z)+2.2,P.z,'#9ad8ff')}else if(q<.84){add('can',1);ftext('Vớt được đồ hộp!',P.x,hAt(P.x,P.z)+2.2,P.z,'#e8e8e8')}else if(q<.88){const m=10+(R()*25|0);S.money+=m;ftext('Câu được ví tiền +$'+m,P.x,hAt(P.x,P.z)+2.2,P.z,'#ffd84a')}else msg('Cá sẩy mất rồi...')}}

/* ---------- airdrops ---------- */
let AD=null;
function spawnDrop(near){if(AD)removeDrop();const ox=fx(),oz=fz();let x,z;for(let t=0;t<20;t++){const a=R()*6.28,r=near?14+R()*14:70+R()*80;x=clamp(ox+Math.sin(a)*r,15,WS-15);z=clamp(oz+Math.cos(a)*r,15,WS-15);if(!ponds.some(p=>dist(x,z,p.x,p.z)<p.r+4)&&!deep(x,z,0)&&!inStation(x,z,4)&&!inBld(x,z,-2)&&!inMine(x,z,4))break}
 const g=new T.Group(),cr=LIB.crate_big?LIB.crate_big.clone():new T.Mesh(new T.BoxGeometry(.25,.25,.25),STD('#8a6a3a'));cr.scale.setScalar(6);cr.traverse(o=>{if(o.isMesh)o.castShadow=true});g.add(cr);
 const band=new T.Mesh(new T.BoxGeometry(1.62,.18,1.62),STD('#d8402a'));band.position.y=.75;g.add(band);
 const ch=new T.Group();const can=new T.Mesh(new T.SphereGeometry(2.6,12,6,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:'#ff7a1a',roughness:.8,side:T.DoubleSide}));can.position.y=6;can.scale.y=.6;ch.add(can);
 for(let i=0;i<6;i++){const a=i/6*6.28,l=new T.Mesh(new T.CylinderGeometry(.015,.015,5,3),STD('#eeeeee'));l.position.set(Math.cos(a)*1.25,3.6,Math.sin(a)*1.25);l.lookAt(0,1.2,0);l.rotateX(Math.PI/2);ch.add(l)}
 g.add(ch);const gy=hAt(x,z);g.position.set(x,gy+70,z);scene.add(g);AD={t:'drop',x,z,y:gy,g,ch,h:70,landed:false,open:false,life:240,max:1};
 msg((near?'Pháo sáng đã gọi':'Máy bay vừa thả')+' một thùng tiếp tế ở phía '+compass(x-ox,z-oz)+'! Xem chấm đỏ trên bản đồ');snd(1.4,.25,180)}
function removeDrop(){if(!AD)return;scene.remove(AD.g);AD=null}
function updDrop(dt){if(!S)return;if(!AD){S.adT=(S.adT==null?200:S.adT)-dt;if(S.adT<=0){S.adT=300+R()*260;spawnDrop(false)}return}
 const g=AD.g;if(!AD.landed){AD.h-=dt*5;const tn=performance.now()/1000;g.rotation.z=Math.sin(tn*1.3)*.05;g.rotation.x=Math.cos(tn*1.1)*.05;if(AD.h<=0){AD.h=0;AD.landed=true;g.rotation.set(0,0,0);dust(AD.x,AD.y+.2,AD.z,10,'#a89878',2.5);snd(.4,.6,200)}g.position.y=AD.y+AD.h}
 else{AD.ch.scale.y=Math.max(.05,AD.ch.scale.y-dt*.8);AD.ch.position.y=-(1-AD.ch.scale.y)*.5;if(AD.ch.scale.y<=.06)AD.ch.visible=false;
  if(!AD.open&&R()<dt*14)sp1(AD.x+(R()-.5)*.4,AD.y+1.8,AD.z+(R()-.5)*.4,(R()-.5)*.6,1.6+R(),(R()-.5)*.6,R()<.7?'#e8402a':'#ff8a5a',3.2,.35,'dust');
  AD.life-=dt;if(AD.life<=0)removeDrop()}}
function openDrop(){if(!AD||AD.open)return;AD.open=true;AD.life=15;const g=[],gv=(k,n,t)=>{add(k,n);g.push(n+' '+(t||ITEMS[k].n.toLowerCase()))};
 const m=40+(R()*60|0);S.money+=m;g.push('$'+m);gv('ammo',8+(R()*10|0));gv('bandage',1+(R()*2|0));gv(R()<.5?'can':'bottle',2);
 if(R()<.55)gv('shell',4+(R()*4|0));if(R()<.4)gv('medkit',1);if(R()<.3)gv('kit',1);if(R()<.25)gv('jerry',1);if(R()<.3)gv('trap',1);
 if(!S.tools.shotgun&&R()<.22){S.tools.shotgun=1;add('shell',6);g.push('SÚNG SĂN')}else if(R()<.15){const k=['smg','rifle','sniper'][R()*3|0];if(giveGun(k))g.push(GUNS[k].n.toUpperCase())}
 if(R()<.35)gv('rammo',8+(R()*10|0));
 msg('Thùng tiếp tế: '+g.join(', '));snd(.3,.5,900);snd(.1,.3,3000);ftext('+$'+m,AD.x,AD.y+2,AD.z,'#ffd84a');AD.g.children[0].scale.multiplyScalar(.85);
 if(night())for(let i=0;i<3;i++)spawnZ()}

/* ---------- traps ---------- */
let trapM=[];
function trapMesh(t){const g=new T.Group();const b=new T.Mesh(new T.BoxGeometry(1.3,.1,1.3),STD('#7a5a34'));b.position.y=.05;b.receiveShadow=true;g.add(b);
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const s=new T.Mesh(new T.ConeGeometry(.08,.5,5),STD('#9aa0a6',{metalness:.5,roughness:.35}));s.position.set(i*.4,.32,j*.4);s.castShadow=true;g.add(s)}
 g.position.set(t.x,hAt(t.x,t.z),t.z);scene.add(g);return g}
function buildTraps(){for(const m of trapM)scene.remove(m);trapM=[];S.traps=(S.traps||[]).filter(t=>t.u>0);for(const t of S.traps)trapM.push(trapMesh(t))}
function placeTrap(){if(P.inCar){msg('Xuống xe để đặt bẫy');return false}S.traps=S.traps||[];if(S.traps.length>=10){msg('Tối đa 10 bẫy cùng lúc');return false}
 const t={x:P.x+Math.sin(P.a)*1.8,z:P.z+Math.cos(P.a)*1.8,u:6};S.traps.push(t);trapM.push(trapMesh(t));snd(.15,.3,700);msg('Đã đặt bẫy chông. Zombie đi qua sẽ bị đâm');return true}
function updTraps(dt){const tr=S.traps;if(!tr||!tr.length)return;let ch=false;
 for(const q of zs){q.trapCd=(q.trapCd||0)-dt;if(q.st=='dead'||q.st=='rise'||q.trapCd>0)continue;
  for(const t of tr){if(t.u<=0||dist(q.x,q.z,t.x,t.z)>1.05)continue;q.trapCd=1.1;t.u--;hurtZ(q,32,0,0);q.x+=(q.x-t.x)*.2;q.z+=(q.z-t.z)*.2;snd(.1,.35,1200);sp1(t.x,q.y+.4,t.z,0,2,0,'#5e1a12',.5,.1);if(t.u<=0)ch=true;break}}
 if(ch){S.traps=tr.filter(t=>t.u>0);buildTraps();msg('Một bẫy chông đã gãy')}}

/* ---------- shotgun ---------- */
function fireShotgun(x,y,z,a){const ns=nearSeen(allT(),x,z,15),near=ns&&ns[1];
 const aa=near?Math.atan2(near.x-x,near.z-z):a;let n=0;
 for(const q of allT()){if(q.st=='dead'||n>=5)continue;const d=dist(x,z,q.x,q.z);if(d>15)continue;const qa=Math.atan2(q.x-x,q.z-z);if(d>1.2&&Math.abs(angd(qa,aa))>.42)continue;if(!canSee(x,z,q))continue;hurtZ(q,Math.max(14,58*(1-d/22)),Math.sin(qa)*2,Math.cos(qa)*2);n++}
 for(let i=0;i<6;i++){const sa=aa+(R()-.5)*.6,r=(10+R()*6)*wallT(x,z,x+Math.sin(sa)*16,z+Math.cos(sa)*16),x1=x+Math.sin(aa)*.9,z1=z+Math.cos(aa)*.9;shootFx(x1,y,z1,x+Math.sin(sa)*r,y+(R()-.5)*.8,z+Math.cos(sa)*r);if(i<3)netEv({k:'s',p:i==0?1:0,x1:r2(x1),y1:r2(y),z1:r2(z1),x2:r2(x+Math.sin(sa)*r),y2:r2(y),z2:r2(z+Math.cos(sa)*r)})}
 return aa}

/* ---------- per-frame hook ---------- */
function updExtra(dt,isN){updAnims(dt,isN);updSea(dt);updMil(dt);updRadar(dt);updMV(dt);updFish(dt);updDrop(dt);updTraps(dt)}
function labelOf(o){if(o.home)return homeLabel(o);if(o.t=='cont')return(o.sunk&&!sunkReach(o)?'Lặn xuống lục ':'Lục ')+CONTN[o.ck];if(o.t=='ore')return o.k=='gold'?'Đào quặng vàng':'Đào quặng sắt';if(o.t=='pond')return o.sea?(S.tools.rod?'Câu cá biển':'Nước biển mặn'):S.tools.rod&&S.water>=70?'Câu cá':'Uống nước';return LABEL[o.t]}

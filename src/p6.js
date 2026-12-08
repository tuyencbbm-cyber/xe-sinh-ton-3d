
/* ---------- simulation ---------- */
function weather(dt){
 WX.t-=dt;if(WX.t<=0&&!NET.on){const q=R(),o=WX.type;WX.type=q<.42?'clear':q<.62?'cloudy':q<.86?'rain':'storm';WX.t=50+R()*90;if(WX.type!=o)msg(WX.type=='storm'?'Giông bão kéo đến! Tìm chỗ trú':WNAME[WX.type])}
 if(WX.type=='storm'){WX.bolt-=dt;if(WX.bolt<=0){WX.flash=1;WX.bolt=3+R()*7;setTimeout(()=>snd(2.4,.9,260),200+R()*600)}}
 WX.flash=Math.max(0,WX.flash-dt*2.5);
}
function carPush(e,rad){const f=[Math.sin(C.a),Math.cos(C.a)],V=vt();for(const k of[-1.4*V.len,0,1.4*V.len]){const cx=C.x+f[0]*k,cz=C.z+f[1]*k,d=dist(e.x,e.z,cx,cz),m=1.25*V.w+rad;if(d<m&&d>0){e.x=cx+(e.x-cx)/d*m;e.z=cz+(e.z-cz)/d*m}}mvPush(e,rad)}
function carPhys(dt,th,st){
 if(C.hp<=0||C.fuel<=0)th=0;
 const V=vt(),tb=hasMod('turbo')?1.2:1,wet=raining(),maxF=(onRoad(C.x,C.z)?V.spd:V.off)*tb*(wet?.9:1);
 if(th)C.v+=th*(th>0?V.acc*tb:7)*dt;
 C.v-=C.v*(th?.3:1.1)*dt;if(C.v>maxF)C.v-=(C.v-maxF)*2.5*dt;if(C.v<-7)C.v=-7;
 C.a+=st*dt*1.8*clamp(C.v/6,-1,1);C.st=st;
 const fx=Math.sin(C.a),fz=Math.cos(C.a),g=Math.min(1,(wet?2.2:9)*dt);
 C.vx+=(fx*C.v-C.vx)*g;C.vz+=(fz*C.v-C.vz)*g;
 const ox=C.x,oz=C.z;C.x=clamp(C.x+C.vx*dt,3,WS-3);C.z=clamp(C.z+C.vz*dt,3,WS-3);
 {const L=1.5*vt().len;if([-L,0,L].some(k=>deep(C.x+Math.sin(C.a)*k,C.z+Math.cos(C.a)*k,.7))&&!deep(ox,oz,.7)){C.x=ox;C.z=oz;C.v*=-.2;C.vx*=-.2;C.vz*=-.2;if(P.inCar&&!carPhys.wm){carPhys.wm=1;msg('Nước sâu! Xe không lội qua được, hãy tìm cầu');setTimeout(()=>carPhys.wm=0,5000)}}}
 if(P.inCar)C.fuel=Math.max(0,C.fuel-(Math.abs(C.v)*dt*.014*(S.furn.solar?.7:1)+(th?.006*dt:0))*V.eco*(tb>1?1.1:1));
 for(const k of[-1.5*V.len,1.5*V.len]){const e={x:C.x+fx*k,z:C.z+fz*k},ox=e.x,oz=e.z;let hitO=null;near(e.x,e.z,o=>{if(solid(o)&&!gateOpen(o,{car:1})&&pushOut(e,1.3,o))hitO=o});
  if(hitO){C.x+=e.x-ox;C.z+=e.z-oz;const sp=Math.hypot(C.vx,C.vz);if(sp>9){C.hp-=sp*.35*(hasMod('ram')&&Math.abs(angd(Math.atan2(C.vx,C.vz),C.a))<.6&&k>0?.5:1);shake=.3;snd(.25,.5,400);if(hitO.t=='tree')hitO.shk=.4}C.v*=-.3;C.vx*=-.3;C.vz*=-.3}}
}
function hurtZ(q,dmg,ax,az,by){if(q.animal){hurtA(q,dmg,ax,az);return}if(q.st=='dead')return;if(!by||q.remote){ftext('-'+(dmg|0),q.x,q.y+2.2,q.z,'#ff7a6a');puff(q.x,q.y+1.2,q.z,q.sk?'#d8d0c0':'#5e1a12',6)}
 if(q.remote){netSend({t:'hitZ',to:q.owner,id:q.id,dmg:Math.round(dmg),ax:r2(ax),az:r2(az)});return}
 q.hp-=dmg;q.x+=ax*.25;q.z+=az*.25;
 if(q.hp<=0)killZ(q,by);else if(q.st=='walk'){q.st='hit';oneA(q.c,'Hit_A',{dur:.42,onEnd:()=>{if(q.st=='hit')q.st='walk'}})}}
function killZ(q,by){q.st='dead';q.dt=0;oneA(q.c,q.sk?'Death_C_Skeletons':'Death_A',{hold:true,dur:q.sk?1.5:1});zVoice(q,'d');let mn=3+(R()*6|0);
 if(q.sol){mn+=8+(R()*12|0);if(R()<.5)dropAt(q.x+.9,q.z-.6,R()<.5?'rammo':'ammo',4+(R()*5|0));if(R()<.12)dropAt(q.x-.6,q.z+.9,'mgammo',20)}
 if(q.uni=='pol'&&R()<.35)dropAt(q.x+.8,q.z-.5,'ammo',3+(R()*4|0));if(q.uni=='min'){if(R()<.3)dropAt(q.x+.8,q.z-.5,'scrap',1+(R()*2|0));if(R()<.06)dropAt(q.x-.6,q.z+.8,'gold',1)}if(q.uni=='med'){if(R()<.3)dropAt(q.x+.8,q.z-.5,'bandage',1);if(R()<.08)dropAt(q.x-.6,q.z+.8,'medkit',1)}
 if(q.brute){mn+=30+(R()*30|0);dropAt(q.x,q.z+1,'scrap',3);dropAt(q.x,q.z-1,R()<.5?'medkit':'shell',R()<.5?1:4)}
 if(q.lm)mn+=3+(R()*5|0);if(by)netSend({t:'kill',to:by,n:mn});else{S.kills++;dropAt(q.x,q.z,'money',mn)}if(R()<.3)dropAt(q.x+.9,q.z,R()<.5?'cloth':'scrap',1);if(R()<.2)dropAt(q.x-.9,q.z,'ammo',3)}
function spawnZ(at,uni){const sol=uni=='sol';
 const ox=fx(),oz=fz();let x,z;if(at){x=at.x;z=at.z}else{const yd=yards.find(y=>dist(y.x,y.z,ox,oz)<160);
 if(yd&&R()<.45){x=yd.x+(R()-.5)*20;z=yd.z-3-R()*12}else{const a=R()*6.28,rr=34+R()*16;x=clamp(ox+Math.sin(a)*rr,5,WS-5);z=clamp(oz+Math.cos(a)*rr,5,WS-5)}}
 const n={x,z,fy:at&&at.fy||0};collide(n,.5);x=n.x;z=n.z;if(inSafe(x,z,at?6:30)||homeAt(x,z,4)||hAt(x,z)<WL-.2||inHill(x,z))return;
 const brute=!uni&&S.day>=3&&((bloodNight()&&!zs.some(q=>q.brute&&q.st!='dead')&&R()<.4)||R()<.04),sk=!uni&&!brute&&R()<.28+Math.min(.25,S.day*.03),run=!sk&&!brute&&R()<(sol?.35:.15);
 const seed=R()*1e9|0,skT=sk?(R()<.5?1:2):0,c=sk?makeChar(skT==1?'Skeleton_Minion':'Skeleton_Rogue'):buildLook(uni?uniLook(uni,seed):zLook(seed),{zombie:true});const hp=sol?60+S.day*8:(30+S.day*6+(sk?10:0))*(brute?7:1);if(brute){c.g.scale.setScalar(1.6);if(dist(x,z,ox,oz)<70)msg('Một con zombie khổng lồ vừa trồi lên gần đây!')}
 const q={id:++NET.zid,seed,skT,c,x,z,fy:n.fy,y:hAt(x,z)+n.fy,a:R()*6,hp,max:hp,sk,run,brute,sol:sol?1:0,uni:uni||0,sp:sol&&!run?2.3+R()*.5+S.day*.05:brute?1.3+S.day*.03:run?4.4+R()*.6:1.6+R()*.6+S.day*.06,cd:0,st:'rise',dt:0};
 c.g.position.set(x,q.y,z);oneA(c,'Spawn_Ground_Skeletons',{dur:2.2,onEnd:()=>{if(q.st=='rise')q.st='walk'}});dust(x,q.y+.2,z,6,'#7a6a50',1.2);zs.push(q);return q}
// military base: soldier zombies stand guard day and night
let baseT=0,baseWas=false;
function updBase(dt){const x=fx(),z=fz(),inB=inBase(x,z,30)&&!deadT;
 if(inB&&!baseWas&&inBase(x,z,5))msg('CĂN CỨ QUÂN SỰ: lính zombie canh gác ngày đêm. Hòm vũ khí, thùng đạn, xe tải và trực thăng có đồ quân dụng');if(inBase(x,z,5))baseWas=true;else if(!inB)baseWas=false;
 if(!inB)return;baseT-=dt;const n=zs.filter(q=>q.sol&&q.st!='dead').length;
 if(baseT<=0&&n<(mobile?4:6)+Math.min(4,S.day)){baseT=3.5;for(let k=0;k<6;k++){const px=BASE.x0+8+R()*(BASE.x1-BASE.x0-16),pz=BASE.z0+8+R()*(BASE.z1-BASE.z0-16);if(dist(px,pz,x,z)>16){spawnZ({x:px,z:pz},'sol');break}}}}
// the landmarks draw a crowd: zombies roam around each one day and night (in the sun they burn only once they stray from it)
let lmzT=0;
function updLmZ(dt){lmzT-=dt;if(lmzT>0||deadT)return;lmzT=2.5;const x=fx(),z=fz(),L=inLmk(x,z,70);if(!L)return;
 if(zs.filter(q=>q.st!='dead').length>(mobile?18:26))return;const n=zs.filter(q=>q.lm===L&&q.st!='dead').length;
 const cap=(mobile?5:8)+Math.min(4,S.day>>1)+(night()?2:0);let m=Math.min(3,cap-n);if(m<=0)return;
 for(let k=0;k<24&&m>0;k++){const a=R()*6.283,r=L.r*.25+R()*(L.r*.8+8),px=L.x+Math.sin(a)*r,pz=L.z+Math.cos(a)*r;if(dist(px,pz,x,z)<16||roadD(px,pz)<9)continue;
  const q=spawnZ({x:px,z:pz});if(q){q.lm=L;m--}}}
const lmHome=q=>q.lm&&dist(q.x,q.z,q.lm.x,q.lm.z)<q.lm.r+40;
// police stations and clinics keep their staff: uniformed zombies inside when you come near
let staffT=0;
function updStaff(dt){staffT-=dt;if(staffT>0||deadT)return;staffT=1.5;const x=fx(),z=fz(),now=performance.now()/1000;
 if(zs.filter(q=>q.st!='dead').length>(mobile?14:20))return;
 for(const b of blds){if(b.k!='police'&&b.k!='clinic')continue;const d=dist(x,z,b.x,b.z);if(d>45||d<10||(b.staff||0)>now)continue;b.staff=now+300;
  const n=1+(R()<.6?1:0)+(R()<.25?1:0);for(let i=0;i<n;i++){const[px,pz]=b.W((R()-.5)*(b.w-4),(R()-.5)*(b.d-4));spawnZ({x:px,z:pz},b.k=='police'?'pol':'med')}break}}
function dropAt(x,z,k,n){let m;if(k=='money'){m=LIB.coin.clone();m.scale.setScalar(2.4)}else{m=LIB.crate_small.clone();m.scale.setScalar(4)}m.traverse(o=>{if(o.isMesh)o.castShadow=true});const y=Math.max(hAt(x,z),WL-.25);m.position.set(x,y+.5,z);scene.add(m);drops.push({x,z,y,k,n,l:120,m})}
const tracers=[];
function shootFx(x1,y1,z1,x2,y2,z2){const g=new T.BufferGeometry().setFromPoints([new T.Vector3(x1,y1,z1),new T.Vector3(x2,y2,z2)]);const l=new T.Line(g,new T.LineBasicMaterial({color:'#fff0b0',transparent:true}));scene.add(l);tracers.push({l,t:.07});const s=glow(x1,y1,z1,1.6,'#ffd080',false);s.material.opacity=1;tracers.push({s,t:.06})}
/* walls stop bullets: how far along the segment (0..1) the first wall stands, 1 when nothing is in the way.
 Furniture, low boxes (tables, cots), see-through fences and anything under chest height don't count */
const _wseen=new Set();
function wallT(x1,z1,x2,z2){const dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz);let tm=1;_wseen.clear();
 for(let s=0;s<=L+CS*.45;s+=CS*.9){const f=Math.min(1,s/(L||1));near(x1+dx*f,z1+dz*f,o=>{if(o.t!='box'||_wseen.has(o))return;_wseen.add(o);if(o.fur||o.low||o.see||o.h<1.4)return;
   let t0=0,t1=1;for(const[p,d,c,h]of[[x1,dx,o.x,o.hx],[z1,dz,o.z,o.hz]]){if(Math.abs(d)<1e-9){if(Math.abs(p-c)>h)t0=2;continue}let a=(c-h-p)/d,b=(c+h-p)/d;if(a>b){const t=a;a=b;b=t}if(a>t0)t0=a;if(b<t1)t1=b}
   if(t0<=t1&&t0<tm)tm=t0})}
 return tm}
const canSee=(x,z,q)=>wallT(x,z,q.x,q.z)>.999;
// the nearest target in range that no wall hides (checks the closest few only)
function nearSeen(list,x,z,rng,ok=()=>true){const c=[];for(const q of list){if(q.st=='dead')continue;const v=ok(q);if(!v)continue;const d=dist(x,z,q.x,q.z);if(d<rng)c.push([d,q,v])}c.sort((a,b)=>a[0]-b[0]);
 for(let i=0;i<c.length&&i<8;i++)if(c[i][2]===2||canSee(x,z,c[i][1]))return c[i];return null}
// who the player may aim at: 2 = over the parapet from a roof (no wall check)
function mfAim(q){const pf=P.fy||0,qf=q.fy||0;if(pf<.5&&qf<.5)return true;const b=mfAt(P.x,P.z,-1);if(!b)return qf<.5;
 if(mfAt(q.x,q.z)===b)return Math.abs(qf-pf)<1.5;return b.mf.roof&&mfLv(b,pf)==b.mf.nf&&qf<.5?2:false}
// where a shot with no target ends: 30 m out, or at the first wall
function shotEnd(x,z,a,r=30){const ex=x+Math.sin(a)*r,ez=z+Math.cos(a)*r,t=wallT(x,z,ex,ez);return[x+(ex-x)*t,z+(ez-z)*t]}
// with the computer views the shot goes where the crosshair points: the nearest target within about a body's width of that line
const pcCone=(x,z,a)=>q=>{const d=dist(x,z,q.x,q.z);return Math.abs(angd(Math.atan2(q.x-x,q.z-z),a))<Math.max(.05,(aimZ>.5?.8:1.1)/Math.max(1,d))&&mfAim(q)};
// the ground under the player (a floor upstairs, the kerb); P.oy is how high above it the player stands on something
const pBase=()=>P.inCar?hAt(P.x,P.z):Math.max(P.under?rawH(P.x,P.z,false):hAt(P.x,P.z),WL-1.2)+(P.fy||0)+(P.fy>.05||P.under||P.boat?0:kerbAt(P.x,P.z));
function shootFrom(c,x,y,z,a,rng,dmg,acc){const ns=nearSeen(c===pl?allT():allZ(),x,z,rng,c===pl?(pcm&&!P.inCar?pcCone(x,z,a):mfAim):undefined),tz=ns&&ns[1],bd=ns?ns[0]:rng;
 const aa=tz?Math.atan2(tz.x-x,tz.z-z):a,[ex,ez]=tz?[tz.x,tz.z]:shotEnd(x,z,aa),ey=tz?tz.y+1.1:y;
 if(tz&&(bd<14||R()<acc))hurtZ(tz,dmg,Math.sin(aa),Math.cos(aa));
 shootFx(x+Math.sin(aa)*.7,y,z+Math.cos(aa)*.7,ex,ey,ez);netEv({k:'s',p:c===pl?1:0,x1:r2(x+Math.sin(aa)*.7),y1:r2(y),z1:r2(z+Math.cos(aa)*.7),x2:r2(ex),y2:r2(ey),z2:r2(ez)});return aa}
// ramming: the front ram makes slow hits count, hurt more and not scratch the van
const ramMin=()=>hasMod('ram')?3.5:6,ramDmg=()=>hasMod('ram')?12.5:5,ramWear=()=>hasMod('ram')?0:S.furn.armor?.5:2;
// is a point touching the van (a capsule along its length)?
function carHit(x,z,r){const V=vt(),fa=Math.sin(C.a),fc=Math.cos(C.a),t=clamp((x-C.x)*fa+(z-C.z)*fc,-1.6*V.len,1.6*V.len);return dist(x,z,C.x+fa*t,C.z+fc*t)<r-1.6+1.25*V.w+.35}
// roof machine gun: turns toward the nearest zombie in 30 m
const _mz=new T.Vector3();let mgYaw=0;
function fireMG(){if(!(S.inv.mgammo>0)){msg('Hết đạn súng máy! Mua ở cửa hàng vũ khí Vùng Xanh hoặc chế bằng bàn thợ');shotCd=1;return}
 const ns=nearSeen(allT(),C.x,C.z,30,q=>!(q.animal&&!q.d.agg)),tz=ns&&ns[1];
 const a=tz?Math.atan2(tz.x-C.x,tz.z-C.z):C.a+mgYaw;mgYaw=angd(a,C.a);VH.M.yaw.rotation.y=mgYaw;mgMuzzle(VH,_mz);
 if(tz&&R()<.85)hurtZ(tz,16,Math.sin(a)*.6,Math.cos(a)*.6);
 const[ex,ez]=tz?[tz.x,tz.z]:shotEnd(_mz.x,_mz.z,a),ey=tz?tz.y+1.1:_mz.y;shootFx(_mz.x,_mz.y,_mz.z,ex,ey,ez);
 netEv({k:'s',p:0,x1:r2(_mz.x),y1:r2(_mz.y),z1:r2(_mz.z),x2:r2(ex),y2:r2(ey),z2:r2(ez)});
 S.inv.mgammo--;shotCd=.11;flashT=.04;gunSnd('mg');shake=Math.max(shake,.05)}
function update(dt){
 S.time+=dt/30;if(S.time>=24){S.time-=24;S.day++;msg('Bắt đầu ngày '+S.day)}
 const isN=night();if(update.n!==undefined&&isN&&!update.n)msg(bloodNight()?'TRĂNG MÁU! Bầy xác sống kéo đến, có cả con khổng lồ!':S.day%5==4?'Đêm xuống... mai là đêm trăng máu, chuẩn bị đi!':'Đêm xuống... xác sống đang trồi lên!');if(update.n&&!isN)msg('Trời sáng! Zombie cháy dưới nắng');update.n=isN;
 weather(dt);WIND.value+=dt*(WX.type=='storm'?2.2:1);
 const sit=P.inCar&&S.furn.sofa&&Math.abs(C.v)<1.5,full=S.pee>=80;
 S.food-=dt*(S.furn.fridge?.12:.16);S.water-=dt*(WX.type=='clear'&&!isN?.27:.22);S.pee+=dt*.2;
 S.energy+=sit?dt*.9:-dt*(.09+(WX.type=='storm'&&!P.inCar?.15:0)+(full?.07:0));
 if(S.food<=0||S.water<=0)S.hp-=dt*1.3;else if(S.food>60&&S.water>60&&S.energy>15&&!full)S.hp+=dt*.35;
 if(WX.type=='storm'&&!P.inCar&&!nearFire(P.x,P.z)&&!S.tools.jacket&&!inBld(P.x,P.z)&&!inTun(P.x,P.z))S.hp-=dt*.3;
 for(const k of['food','water','energy','hp','pee'])S[k]=clamp(S[k],0,100);
 if(S.pee>=100&&!update.pw){msg('Mót quá rồi! Đi vệ sinh ngay (bụi cây, trạm xăng hoặc toilet trong xe)');update.pw=1;setTimeout(()=>update.pw=0,15000)}
 if(S.furn.tank&&raining())S.tank=Math.min(50,S.tank+dt*(WX.type=='storm'?1:.5));
 if(S.furn.solar&&!isN&&WX.type=='clear')C.fuel=Math.min(fuelMax(),C.fuel+dt*.05);
 if(busy>0){busy-=dt;$('prog').classList.remove('hide');$('prog').firstElementChild.style.width=(100-busy/busy0*100)+'%';if(busy<=0){S.pee=0;S.energy=Math.min(100,S.energy+4);$('prog').classList.add('hide');msg('Nhẹ cả người!');if(wcKind=='bush')standUp()}}
 // input
 let mx=joy.x,my=joy.y;
 if(K.KeyW||K.ArrowUp)my=-1;if(K.KeyS||K.ArrowDown)my=1;if(K.KeyA||K.ArrowLeft)mx=-1;if(K.KeyD||K.ArrowRight)mx=1;
 const kb=K.KeyW||K.KeyS||K.KeyA||K.KeyD||K.ArrowUp||K.ArrowDown||K.ArrowLeft||K.ArrowRight;
 if(busy>0){mx=my=0}
 const cf=[Math.sin(camYaw),Math.cos(camYaw)],cr=[-Math.cos(camYaw),Math.sin(camYaw)];
 let wdx=cf[0]*-my+cr[0]*mx,wdz=cf[1]*-my+cr[1]*mx;
 if(P.inCar){
  let th=0,st=0;
  if(kb){th=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0);st=(K.KeyA||K.ArrowLeft?1:0)-(K.KeyD||K.ArrowRight?1:0)}
  else{const m=Math.hypot(wdx,wdz);if(m>.2){const ta=Math.atan2(wdx,wdz),d=angd(ta,C.a);if(Math.abs(d)<2.2||C.v>5){th=Math.min(1,m);st=clamp(d*2,-1,1)}else{th=-Math.min(1,m)*.8;st=clamp(-angd(ta,C.a+Math.PI)*2,-1,1)}}}
  carPhys(dt,th,st);P.x=C.x;P.z=C.z;
 P.fy=0;
  if(C.hp<=0){P.inCar=false;P.x=C.x+2.6;msg('Xe hỏng nặng! Bạn phải ra ngoài')}
  if(C.fuel<=0&&th&&!update.nf){msg('Hết xăng! Mua ở trạm hoặc chế can xăng');update.nf=1;setTimeout(()=>update.nf=0,4000)}
 }else if(P.mv){
  carPhys(dt,0,0);mvUpdate(dt,kb,mx,my,wdx,wdz);if(P.mv){P.x=P.mv.x;P.z=P.mv.z;P.a=P.mv.a}P.fy=0;P.spd=0;P.swim=P.wade=false;P.under=false;
 }else if(P.boat){
  const B=P.boat;if(P.seat==0){let[th,st]=driveIn(kb,wdx,wdz,B.a,B.v);if(P.act)th=st=0;boatPhys(B,dt,th,st)}
  carPhys(dt,0,0);P.x=B.x;P.z=B.z;P.fy=0;P.spd=0;P.swim=P.wade=false;P.under=bridgeZone(P.x,P.z);if(aimT<=0&&P.act!='fish')P.a=B.a;
 }else{
  carPhys(dt,0,0);
  let m=Math.hypot(wdx,wdz);if(m>1){wdx/=m;wdz/=m;m=1}
  if(P.sit&&m>.15&&!P.act&&busy<=0)standUp();
  if(P.act||P.sit||deadT)m=0;
  if(P.tur!=null){if(m>.15)homeLeave();else m=0}
  if(P.run&&S.energy<=5){P.run=false;msg('Mệt quá, không chạy nổi nữa')}
  if(m>.7){P.hold=(P.hold||0)+dt;P.rel=0}else if((P.rel=(P.rel||0)+dt)>.25)P.hold=0;
  const wantRun=(P.run||K.ShiftLeft||K.ShiftRight||(P.hold>=2&&!P.swim))&&m>.5&&S.energy>5&&!full;P.running=wantRun&&m>.15;
  const sp=(S.energy<=0?2.2:wantRun?7.2:3.7)*(raining()?.92:1)*(full?.75:1)*(P.swim?(wantRun?.43:.52)*(SWM.dd>.4?.85:1):P.wade?.75:1)*(curW()=='gatling'&&!P.boat?.8:1);
  if(P.running){S.energy-=dt*.7;S.water-=dt*.07;update.rd=(update.rd||0)-dt;if(update.rd<=0&&!P.wade){update.rd=.12;dust(P.x-Math.sin(P.a)*.3,hAt(P.x,P.z)+.05,P.z-Math.cos(P.a)*.3,1,'#b8a888',.3)}}
  if(P.sit){S.energy+=dt*(nearFire(P.x,P.z)?2.2:1.3);if(S.food>30&&S.water>30)S.hp+=dt*.4}
  P.spd=m>.15?sp*m:0;
  P.stF=P.swim?null:pBase()+(P.oy||0)+P.jy+(P.jy>0||P.vy>0?.75:.3);   // what is no higher than this lets you over (a step; a climb while jumping)
  const ox=P.x,oz=P.z;
  if(m>.15){P.x+=wdx*sp*dt;P.z+=wdz*sp*dt;if(aimT<=0){const ta=Math.atan2(wdx,wdz);P.a+=angd(ta,P.a)*Math.min(1,dt*12)}}
  if((pcm==2||pcm==1&&aimZ>.5)&&!P.act&&!P.sit){P.a+=angd(camYaw,P.a)*Math.min(1,dt*15);aimT=Math.max(aimT,.05)}   // first person, or aiming: face where you look
  P.x=clamp(P.x,2,WS-2);P.z=clamp(P.z,2,WS-2);P.under=bridgeZone(P.x,P.z)&&(P.under||P.swim);collide(P,.45,P.under);P.stF=null;carPush(P,.45);netPush(P,.45);mfStep(P,ox,oz);
  // standing on things: the highest top under you within reach becomes your floor: a step up when walking, a climb while
  // jumping (a car roof, a big rock); walking off the edge drops you, down a rock's slope you just follow it
  {let b=pBase(),foot=b+(P.oy||0)+P.jy;const air=P.jy>0||P.vy>0,lim=foot+(air?.75:.3);
   if(P.on&&stTop(P.on,P.x,P.z)>lim){P.x=ox;P.z=oz;b=pBase();foot=b+(P.oy||0)+P.jy}   // the bed's headboard, a car's roof from its bonnet: a wall
   let top=b;P.on=null;
   if(!P.swim&&!P.wade)near(P.x,P.z,o=>{if(!mfSame(o,P))return;const t=stTop(o,P.x,P.z);if(t>top&&t<=lim){top=t;P.on=o}});
   P.oy=top-b;P.jy=foot-top;
   if(P.jy<0){if(air&&P.jy<-.25){snd(.06,.2,420);dust(P.x,top+.05,P.z,3,'#b8a888',.5)}P.jy=0;P.vy=0}
   else if(!air&&P.jy<.35)P.jy=0}
  {const dep=WL-(P.under?rawH(P.x,P.z,false):hAt(P.x,P.z)),sw=dep>1.05;P.wade=dep>.35;if(sw&&!P.swim)msg(SWM.t0?(S.tools.jacket?'Đang bơi... áo khoác da ướt sũng!':'Đang bơi'):(SWM.t0=1,'Đang bơi: giữ Chạy để bơi nhanh (tốn sức), bấm Space / nút Lặn để lặn xuống'));P.swim=sw;if(sw){S.energy-=dt*.3;if(P.sit)P.sit=false}}
  if(P.jy>0||P.vy>0){P.vy-=19*dt;P.jy+=P.vy*dt;if(P.jy<=0){P.jy=0;P.vy=0;if(P.wade){splashIn(P.x,P.z,P.swim?14:6);snd(.1,.22,300);if(pl.one&&pl.cur=='!Jump_Start')pl.one=null}else{dust(P.x,pBase()+(P.oy||0)+.05,P.z,4,'#b8a888',.6);snd(.06,.2,500);if(P.spd<.3&&!P.act){oneA(pl,'Jump_Land',{dur:.3,onEnd:()=>{pl.one=null}})}else if(pl.one&&pl.cur=='!Jump_Start')pl.one=null}}}
 }
 updSwim(dt);
 // shoot
 updHomes(dt);updSafe(dt);shotCd-=dt;aimT-=dt;gunT-=dt;updReload(dt);
 {const now=performance.now();if(mShoot&&!inp.shoot&&now-mT>220)inp.shoot=1;if(inp.tap&&!mShoot&&now-mT>600)inp.tap=0}   // the mouse: held = full auto; an old click is dropped
 const fire=inp.shoot||inp.tap,cd0=shotCd;
 if(fire&&P.safe&&shotCd<=0&&!deadT){msg('Vùng Xanh: cấm dùng vũ khí ở đây');shotCd=1.5}
 if(fire&&P.swim&&shotCd<=0&&!deadT){msg('Đang bơi, không dùng vũ khí được');shotCd=1.5}
 if(fire&&P.sit&&!P.act&&busy<=0)standUp();
 const gunW=curW()!='knife',mgOn=(P.inCar&&hasMod('mg'))||boatMG()||!!P.mv||P.tur!=null;
 if(mgOn&&fire&&shotCd<=0&&!deadT&&!P.safe)(P.tur!=null?fireHomeMG:P.mv?mvFire:P.inCar?fireMG:fireBoatMG)();
 if(fire&&shotCd<=0&&busy<=0&&!P.act&&!P.sit&&!deadT&&!gunW&&!P.safe&&!mgOn&&!P.swim){
  if(P.boat){msg('Trên tàu chỉ bắn súng được');shotCd=1.2}
  else if(P.inCar){msg(GUNK.some(k=>S.tools[k])?'Đổi sang súng để bắn từ trong xe':'Cần súng hoặc súng máy trên nóc để bắn từ trong xe');shotCd=1.2}
  else if(P.jy>0)shotCd=.05;else{melee();shotCd=.56}}
 if(fire&&shotCd<=0&&busy<=0&&!P.act&&!P.sit&&!deadT&&gunW&&!P.safe&&!mgOn&&!P.swim){
  const w=curW(),G=GUNS[w],ak=G.am,mg=magOf(w);
  if(RLD.w===w&&!(MAGS[w][2]&&mg>0)){}   // still reloading (a pump shotgun with a shell in may fire and stop loading)
  else if(!(mg>0)){if(!(S.inv[ak]>0)){msg('Hết '+ITEMS[ak].n.toLowerCase()+'! Mua ở trạm xăng, Vùng Xanh, chế bằng bàn thợ, hoặc đổi vũ khí');shotCd=.8}else startReload(w)}
  else{if(RLD.w)stopReload();const y=(P.inCar?hAt(C.x,C.z)+2.2:P.boat?P.boat.y+P.boat.T.deck+1:hAt(P.x,P.z)+1.25+(P.fy||0)+(P.oy||0));const a=G.sg?fireShotgun(fx(),y,fz(),P.inCar?C.a:pcm?camYaw:P.a):G.mo?fireMortar(fx(),y,fz(),P.inCar?C.a:pcm?camYaw:P.a):shootFrom(pl,fx(),y,fz(),P.inCar?C.a:pcm?camYaw:P.a,G.rng,G.dmg,G.acc);
   if(!P.inCar){P.a=a;aimT=.45;showItem(pl,w);gunT=1.6;shootAnim(pl)}S.mag[w]--;if(!S.mag[w]&&S.inv[ak]>0)startReload(w,true);shotCd=G.cd;flashT=G.fl;gunSnd(w);shake=Math.max(shake,G.sh)}
 }
 if(inp.tap&&shotCd>cd0)inp.tap=0;   // the click's one shot (or swing) is done
 if(!P.act&&!P.inCar){if(SWM.w>.3)showItem(pl,null);else if(!P.swim){const w=handItem();if(pl.it[w]&&!pl.it[w].visible)showItem(pl,w)}}
 // action
 actCd-=dt;const tg=target();curTg=tg;
 if(inp.act&&actCd<=0&&busy<=0&&!(P.jy>0)){actCd=.3;doAct(tg);if(P.inCar||P.mv||(tg&&tg.kind))inp.act=0}
 // player model
 if(P.inCar||P.boat||P.mv||P.swim){P.oy=0;P.on=null}
 const py=pBase()+(P.oy||0);
 if(!P.inCar){const hideP=busy>0&&wcKind=='wc';pl.g.visible=!hideP&&!P.mv&&pcm!=2;if(P.boat){const[sx,sy,sz]=seatPos(P.boat,P.seat);pl.g.position.set(sx,sy,sz)}else if(SWM.w>.01)swimPlace(pl.g,P.x,P.z,P.a,py+(P.jy||0),SWM,SWM.dd);else pl.g.position.set(P.x,py+(P.jy||0),P.z);pl.g.rotation.y=P.a;
  if(!pl.one&&!deadT){if(P.boat)loopA(pl,'Sit_Floor_Idle');else if(P.swim&&!(P.jy>0))loopA(pl,'Idle');else if(P.jy>0)loopA(pl,'Jump_Idle',1,.12);else if(P.sit)loopA(pl,'Sit_Floor_Idle');else if(P.spd>5.5)loopA(pl,'Running_A',clamp(P.spd/4.6,.8,1.6));else if(P.spd>.3)loopA(pl,'Walking_A',clamp(P.spd/2.3,.6,1.7));else loopA(pl,'Idle')}
  updChar(pl,dt);if(!P.boat)swimPose(pl,SWM)}else pl.g.visible=false;
 // companion
 if(comp){const c=comp.c;c.g.visible=!P.inCar&&!P.boat&&!P.mv;
  if(P.inCar||P.boat||P.mv){comp.x=P.x;comp.z=P.z;comp.hp=Math.min(100,comp.hp+dt*2)}
  else{const tx=P.x-Math.sin(P.a)*2.4,tz2=P.z-Math.cos(P.a)*2.4,d=dist(comp.x,comp.z,tx,tz2);let cs=0;if(d>1.2){cs=Math.min(P.running?7.5:4.2,d*1.6);comp.x+=(tx-comp.x)/d*cs*dt;comp.z+=(tz2-comp.z)/d*cs*dt;comp.a+=angd(Math.atan2(tx-comp.x,tz2-comp.z),comp.a)*Math.min(1,dt*10)}if(d>40){comp.x=P.x-2;comp.z=P.z-2}collide(comp,.45);
   comp.cd-=dt;if(comp.cd<=0&&!inSafe(comp.x,comp.z)&&allZ().some(q=>q.st!='dead'&&dist(comp.x,comp.z,q.x,q.z)<20)){comp.cd=1.1;comp.a=shootFrom(c,comp.x,hAt(comp.x,comp.z)+1.25,comp.z,comp.a,20,25,.75);shootAnim(c);gunSnd('gun',comp.x,comp.z)}
   c.g.position.set(comp.x,hAt(comp.x,comp.z)+kerbAt(comp.x,comp.z),comp.z);c.g.rotation.y=comp.a;if(!c.one)cs>5.5?loopA(c,'Running_A',cs/4.6):cs>.3?loopA(c,'Walking_A',cs/2.3):loopA(c,'Idle');updChar(c,dt)}
  if(comp.hp<=0){msg(comp.name+' đã hy sinh...');removeChar(comp.c);comp=null}}
 // npcs
 for(const n of npcs){const c=n.c;
  if(n.kind=='wand'){const vis=!isN&&WX.type!='storm';c.g.visible=vis;if(!vis)continue;
   const d=dist(n.x,n.z,P.x,P.z);let sp=0;
   if(d>3.2||P.inCar){sp=1.4;n.p+=n.dir*sp*dt;if(n.p>n.hi||n.p<n.lo){n.dir*=-1;n.p=clamp(n.p,n.lo,n.hi)}wandPos(n)}
   else n.a+=angd(Math.atan2(P.x-n.x,P.z-n.z),n.a)*Math.min(1,dt*6);
   if(dist(n.x,n.z,C.x,C.z)<2.8){const e={x:n.x,z:n.z};carPush(e,.4);n.x=e.x;n.z=e.z}
   if(!c.one)sp?loopA(c,'Walking_A',.65):loopA(c,'Idle')}
  else{if(dist(n.x,n.z,P.x,P.z)<7&&!P.inCar)n.a+=angd(Math.atan2(P.x-n.x,P.z-n.z),n.a)*Math.min(1,dt*5);n.emo-=dt;if(n.emo<=0&&!c.one){n.emo=5+R()*8;oneA(c,R()<.5?'Interact':'Idle_B',{dur:R()<.5?1.3:2})}if(!c.one)loopA(c,'Idle')}
  if(dist(n.x,n.z,fx(),fz())<90){c.g.position.set(n.x,hAt(n.x,n.z)+kerbAt(n.x,n.z),n.z);c.g.rotation.y=n.a;updChar(c,dt)}}
 // zombies
 updBase(dt);updMine(dt);updStaff(dt);updLmZ(dt);zsp-=dt;const storm=WX.type=='storm',cap=Math.min(mobile?16:26,isN?(4+S.day*2)*(bloodNight()?1.8:1):storm?3:0),alive=zs.filter(q=>q.st!='dead').length*(1+.6*nearPeers());
 if(alive<cap&&zsp<=0){zsp=isN?Math.max(bloodNight()?.5:1,2.6-S.day*.12)*(bloodNight()?.5:1):6;spawnZ()}
 const cs=Math.hypot(C.vx,C.vz);
 for(const q of zs){const c=q.c;
  if(q.st=='dead'){q.dt+=dt;if(q.dt>2.4)q.sink=(q.sink||0)+dt*.7;c.g.position.set(q.x,q.y-(q.sink||0),q.z);updChar(c,dt);continue}
  if(q.st=='rise'){updChar(c,dt);c.g.position.set(q.x,q.y,q.z);c.g.rotation.y=q.a;continue}
  if(q.stun>0){q.stun-=dt;if(!c.one)loopA(c,'Idle',.5);if(R()<dt*4)sp1(q.x+(R()-.5)*.5,q.y+2.1,q.z+(R()-.5)*.5,0,.5,0,'#fff3a0',.6,.06);c.g.position.set(q.x,q.y,q.z);c.g.rotation.y=q.a;updChar(c,dt);continue}
  let tx=P.inCar?C.x:SWM.hid?SWM.hx:P.x,tz=P.inCar?C.z:SWM.hid?SWM.hz:P.z,tgt='p';   // a diver deep down is lost: they mill about where it went under
  if(comp&&!P.inCar&&dist(q.x,q.z,comp.x,comp.z)<dist(q.x,q.z,tx,tz)){tx=comp.x;tz=comp.z;tgt='c'}
  const zp=zPeer(q.x,q.z);if(zp&&zp[3]<dist(q.x,q.z,tx,tz)){tx=zp[1];tz=zp[2];tgt='r';q.rp=zp[0]}
  const tfy=tgt=='p'?P.fy||0:tgt=='r'?Math.max(0,(q.rp.s.y||0)-.6):0,same=Math.abs((q.fy||0)-tfy)<1.2,nv0=MFB.length?mfNav(q,tx,tz,tfy):null;
  if(!((q.nvT-=dt)>0)){q.nvT=.1;q.wp=regNav(q,nv0?nv0[0]:tx,nv0?nv0[1]:tz,nv0?q.fy||0:tfy)}const nv=q.wp||nv0;   // (rooms and doors: ten times a second)
  let dx=(nv?nv[0]:tx)-q.x,dz=(nv?nv[1]:tz)-q.z;const d0=Math.hypot(dx,dz)||1;dx/=d0;dz/=d0;const d=same?dist(q.x,q.z,tx,tz):99;
  const sf=inSafe(tx,tz,1.5),fen=homeFenced(q,tx,tz);if(sf){dx=q.x-SZ.x;dz=q.z-SZ.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l}
  for(const f of fires){const fd=dist(q.x,q.z,f.x,f.z);if(fd<9){dx+=(q.x-f.x)/fd*2;dz+=(q.z-f.z)/fd*2}}
  const m=Math.hypot(dx,dz)||1,reach=(P.mv&&tgt=='p')?(P.mv.air?0:2.4+mvT(P.mv).w/2):(P.inCar&&tgt=='p')||(tgt=='r'&&q.rp.s.in)?3:q.brute?2.1:1.35;
  q.a+=angd(Math.atan2(dx,dz),q.a)*Math.min(1,dt*6);q.cd-=dt;
  const qox=q.x,qoz=q.z;
  if(q.st=='walk'){if(sf||d>reach*.85||nv){const zv=q.sp*(sf?.6:1)*(q.y<WL-.4?.5:1);q.x+=dx/m*zv*dt;q.z+=dz/m*zv*dt}
   if(!c.one)q.run?loopA(c,'Running_A',q.sp/4.6):loopA(c,'Walking_D_Skeletons',q.sp/1.5);
   if(!sf&&!fen&&d<reach&&q.cd<=0){q.st='atk';q.cd=1.5;zVoice(q,'a');oneA(c,R()<.5?'Unarmed_Melee_Attack_Punch_A':'Unarmed_Melee_Attack_Punch_B',{dur:1,hitAt:.5,onHit:()=>{if(q.st=='dead')return;if(tgt=='r'){const rp=q.rp;if(rp&&rp.s&&NET.peers.has(rp.id)){const[rx,rz]=peerPos(rp);if(dist(q.x,q.z,rx,rz)<=reach+.9&&!inSafe(rx,rz)){netSend({t:'dmg',to:rp.id,n:r2((7+S.day*.7)*(q.brute?2.5:1))});snd(.12,.3,700)}}return}const dd=dist(q.x,q.z,tgt=='c'&&comp?comp.x:P.inCar?C.x:P.x,tgt=='c'&&comp?comp.z:P.inCar?C.z:P.z);if(dd>reach+.9||(tgt=='p'&&Math.abs((q.fy||0)-(P.fy||0))>1.2)||(tgt=='c'&&comp?inSafe(comp.x,comp.z):P.safe)||(tgt=='p'&&SWM.hid&&!P.inCar))return;
     if(tgt=='c'&&comp){comp.hp-=8}else if(P.mv){if(!P.mv.air)mvHurt(P.mv,(P.mv.k=='tank'?2:6)*(q.brute?2:1));shake=.15}else if(P.inCar){C.hp-=(S.furn.armor?2.5:6)*(q.brute?2:1)*(hasMod('cage')?.5:1);shake=.15}else{S.hp-=(7+S.day*.7)*(q.brute?2.5:q.sol?1.4:1)*(S.tools.jacket?.7:1);hurtT=.5;shake=.2;if(busy>0){busy=0;$('prog').classList.add('hide');msg('Bị tấn công! Chạy đi!');standUp()}if(!P.act&&!P.sit&&!pl.one)oneA(pl,'Hit_A',{dur:.35})}snd(.12,.3,700)},onEnd:()=>{if(q.st=='atk')q.st='walk'}})}}
  if(P.sit&&tgt=='p'&&d<6&&!sf){standUp();msg('Zombie! Đứng dậy!')}
  collide(q,.4);safePush(q,1);homePush(q);if(!P.inCar)carPush(q,.4);else mvPush(q,.4);if(MFB.length)mfStep(q,qox,qoz);
  if(cs>ramMin()&&carHit(q.x,q.z,2.7)){const rk=hasMod('ram')?2:1;q.x+=C.vx*.15*rk;q.z+=C.vz*.15*rk;C.hp-=ramWear();snd(.15,.4,500);hurtZ(q,cs*ramDmg(),C.vx/cs,C.vz/cs)}
  if(!isN&&!storm&&!q.sol&&!lmHome(q)&&!inBld(q.x,q.z)&&!inTun(q.x,q.z)){q.hp-=dt*14;if(R()<.25)puff(q.x,q.y+1.8,q.z,'#555',1,1);if(q.hp<=0)killZ(q)}
  q.y=Math.max(hAt(q.x,q.z),WL-1.3)+(q.fy||0)+(q.fy>.05?0:kerbAt(q.x,q.z));c.g.position.set(q.x,q.y,q.z);c.g.rotation.y=q.a;updChar(c,dt)}
 if(cs>ramMin())for(const q of NET.rzl)if(q.st!='dead'&&q.hitCd<=0&&carHit(q.x,q.z,2.7)){q.hitCd=.5;C.hp-=ramWear();snd(.15,.4,500);hurtZ(q,cs*ramDmg(),C.vx/cs,C.vz/cs)}
 for(let i=0;i<zs.length;i++)for(let j=i+1;j<zs.length;j++){const a=zs[i],b=zs[j];if(a.st=='dead'||b.st=='dead')continue;const d=dist(a.x,a.z,b.x,b.z);if(d<.9&&d>0){const p=(.9-d)/2,nx=(a.x-b.x)/d,nz=(a.z-b.z)/d;a.x+=nx*p;a.z+=nz*p;b.x-=nx*p;b.z-=nz*p}}
 const ox=fx(),oz=fz();zs=zs.filter(q=>{if((q.st=='dead'&&q.dt>4.2)||dist(q.x,q.z,ox,oz)>130){removeChar(q.c);return false}return true});
 // world bits
 updExtra(dt,isN);updParts(dt);updFalls(dt);
 const tn=performance.now()/1000;
 drops=drops.filter(o=>{o.l-=dt;o.m.rotation.y+=dt*3;o.m.position.y=o.y+.5+Math.sin(tn*3+o.x)*.12;if(dist(o.x,o.z,fx(),fz())<(P.mv?(P.mv.air?0:4):P.inCar?3.2:P.boat?3.6:1.7)){if(o.k=='money')S.money+=o.n;else add(o.k,o.n);ftext(o.k=='money'?'+$'+o.n:'+'+o.n+' '+ITEMS[o.k].n,o.x,o.y+1.4,o.z,o.k=='money'?'#ffd84a':'#e8e8e8');snd(.05,.15,3000);scene.remove(o.m);return false}if(o.l<=0){scene.remove(o.m);return false}return true});
 for(const f of fires){f.life-=dt;f.fl.scale.set(1+Math.sin(tn*12+f.x)*.15,1+Math.sin(tn*9)*.2,1);if(R()<dt*6)sp1(f.x+(R()-.5)*.3,f.y+1,f.z+(R()-.5)*.3,(R()-.5)*.3,.6,(R()-.5)*.3,'#6a6a6a',1.4,.18,'dust')}
 fires=fires.filter(f=>{if(f.life>0)return true;scene.remove(f.m);scene.remove(f.gl);glows.splice(glows.indexOf(f.gl),1);return false});
 for(const o of objs){if(o.gone>0){o.gone-=dt;if(o.gone<=0){o.gone=0;o.hp=o.max;refresh(o)}}if(o.shk){o.shk=Math.max(0,o.shk-dt);refresh(o)}}
 flashT-=dt;hurtT-=dt;shake=Math.max(0,shake-dt);drag.t-=dt;
 hudT-=dt;if(hudT<=0){hudT=.15;hud(tg)}
 saveT-=dt;if(saveT<=0){saveT=10;save()}
 if(S.hp<=0&&!deadT){deadT=1e-3;P.act='dead';oneA(pl,'Death_A',{hold:true,dur:1.1});snd(.6,.5,300)}
}
function bar(id,v,mx){const e=$(id),f=clamp(v/mx,0,1);e.firstElementChild.firstElementChild.style.width=f*100+'%';e.classList.toggle('low',id=='bpee'?f>=.8:f<.2&&mx>0)}
function hud(tg){
 bar('bhp',S.hp,100);bar('bfood',S.food,100);bar('bwater',S.water,100);bar('ben',S.energy,100);bar('bpee',S.pee,100);bar('bfuel',P.mv?P.mv.f:P.boat?P.boat.f:C.fuel,P.mv?mvT(P.mv).fuel:P.boat?P.boat.T.fuel:fuelMax());bar('bcar',P.mv?Math.max(0,P.mv.hp):P.boat?P.boat.h:Math.max(0,C.hp),P.mv?mvT(P.mv).hp:P.boat?P.boat.T.hp:carMax());{const l=P.mv?mvT(P.mv).hl:P.boat?'Giáp tàu':'Thân xe',e=$('bcar');if(e.title!=l){e.title=l;e.setAttribute('aria-label',l)}}
 $('bpee').style.setProperty('--c',S.pee>=80?'#e0483a':'#c9a227');
 $('info').innerHTML=`Ngày ${S.day} · ${fmtT(S.time)}<br>${WNAME[WX.type]}<br><b>$${S.money}</b> · ${P.mv?mvInfo():(P.inCar&&hasMod('mg'))||boatMG()?'Súng máy '+(S.inv.mgammo||0):GUNS[curW()]?GUNS[curW()].n+' '+(RLD.w===curW()?'<b>đang nạp…</b>':ammoTxt(curW())):WPN_N[handItem()]}${bloodNight()?'<br><b style="color:#ff5a4a">Trăng máu</b>':''}${comp?`<br>${comp.name}: ${comp.hp|0} máu`:''}${NET.on?`<br><b>Online ${NET.count}</b>${NET.party?' · Tổ đội '+NET.party.members.length+'/'+NET.pmax:''}`:NET.want?'<br>Đang kết nối…':''}`;
 const ba=$('bAct');ba.textContent=P.tur!=null?'Rời súng máy':P.mv?mvActLabel():P.inCar?'Nhà xe':P.act=='fish'?'Thu cần':P.boat?boatActLabel():tg?(tg.kind?'Nói chuyện':labelOf(tg)):'Hành động';ba.classList.toggle('off',P.tur==null&&!P.mv&&!P.inCar&&!tg&&P.act!='fish'&&!(P.boat&&boatActLabel()!='Hành động'));
 const bc=$('bCar'),nbB=nearBoat(),nb=nbB&&!(dist(P.x,P.z,C.x,C.z)<4),nmv=!nb&&!(dist(P.x,P.z,C.x,C.z)<4)&&nearMV();bc.textContent=P.mv?(P.mv.k=='tank'?'Ra khỏi xe':'Ra khỏi máy bay'):P.inCar?'Xuống xe':P.boat?'Lên bờ':nmv?mvEnterLabel(nmv):nb?(nbB.by&&nbB.by!==meId()?(nbB.T.row?'Đi nhờ thuyền':'Đi nhờ tàu'):nbB.T.row?'Lên thuyền':'Lên tàu'):'Lên xe';bc.classList.toggle('off',P.mv?(P.mv.air||Math.abs(P.mv.v)>3):!P.inCar&&!P.boat&&!nb&&!nmv&&dist(P.x,P.z,C.x,C.z)>5);
 $('bRun').classList.toggle('on',!!P.run||!!P.running);$('bJump').classList.toggle('off',P.inCar||P.boat||!!P.mv);{const jl=P.swim?(SWM.dv?'Nổi lên':'Lặn'):'Nhảy',bj=$('bJump');if(bj.textContent!=jl)bj.textContent=jl}const bw=$('bWpn');bw.classList.toggle('hide',!GUNK.some(k=>S.tools[k]));bw.textContent={gun:'Lục',smg:'Tiểu liên',shotgun:'Săn',rifle:'Trường',sniper:'Tỉa',gatling:'Gatling',mortar:'Cối'}[curW()]||(S.tools.bat?'Gậy':'Dao');{const rb=$('bRel'),gw=!!GUNS[curW()]&&!P.mv&&!((P.inCar&&hasMod('mg'))||boatMG());rb.classList.toggle('hide',!gw);if(gw){const w=curW(),rl=RLD.w===w;rb.classList.toggle('on',rl);rb.classList.toggle('off',!rl&&(magOf(w)>=magCap(w)||!(S.inv[GUNS[w].am]>0)));const t=rl?'Đang nạp':'Nạp đạn';if(rb.textContent!=t)rb.textContent=t}}
 $('bShoot').textContent=P.safe?'Cấm':P.mv?mvShootLabel():(P.inCar&&hasMod('mg'))||boatMG()?'Súng máy':P.inCar||curW()!='knife'?'Bắn':'Chém';$('bShoot').classList.toggle('off',!!P.safe);$('bSit').classList.toggle('on',!!P.sit);$('bRun').classList.toggle('off',P.inCar||!!P.mv);$('bSit').classList.toggle('off',P.inCar||!!P.mv);
 $('bWC').classList.toggle('hide',!(S.pee>=35&&busy<=0&&wcSpot()));
}
function tbar(){const b=$('tbar'),o=curTg;if(!o||P.inCar||!o.max||o.max<2||o.gone){b.classList.add('hide');return}
 _v.set(o.x,(o.y||0)+(o.t=='tree'?4.2*o.sc:1.8*o.sc),o.z).project(camera);if(_v.z>1){b.classList.add('hide');return}
 b.classList.remove('hide');b.style.transform=`translate(${(_v.x*.5+.5)*W-30}px,${(-_v.y*.5+.5)*H}px)`;b.firstElementChild.style.width=Math.max(0,o.hp/o.max*100)+'%'}
/* ---------- minimap: pre-rendered world (1px = 1m), heading-up, tap for full map ---------- */
let MMBG=null,bigOpen=false;
const BCOL={shop:'#2a9d8f',clinic:'#e04a3a',police:'#3a62b8',garage:'#8a6a3a',school:'#d89a1a'},BGLY={shop:'T',clinic:'+',police:'★',garage:'G',school:'H'};
function mmBuild(){
 const N=HN-1,tc=document.createElement('canvas');tc.width=tc.height=N;const tg=tc.getContext('2d'),id=tg.createImageData(N,N),d=id.data;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const h=HGR[j*HN+i],sh=clamp(1+(h-HGR[(j+1)*HN+i+1])*.45,.62,1.35),t=clamp((h+2)/7,0,1),k=(j*N+i)*4;
  d[k]=lerp(86,150,t)*sh;d[k+1]=lerp(124,150,t)*sh;d[k+2]=lerp(58,92,t)*sh;d[k+3]=255;
  const x=i*2,z=j*2;if(isNew(x,z)){if(h<WL-.05){const dp=clamp((WL-h)/6,0,1);d[k]=lerp(70,30,dp);d[k+1]=lerp(150,90,dp);d[k+2]=lerp(200,160,dp)}else if(x>coastX(z)-46||riverE(x,z)<2.5){d[k]=214;d[k+1]=198;d[k+2]=140}}}
 tg.putImageData(id,0,0);
 const c=document.createElement('canvas');c.width=c.height=WS;const g=c.getContext('2d');g.drawImage(tc,0,0,WS,WS);
 g.fillStyle='rgba(30,62,32,.8)';for(const o of objs)if(o.t=='tree'){g.beginPath();g.arc(o.x,o.z,o.r*1.7+1.2,0,6.283);g.fill()}
 g.fillStyle='rgba(150,148,140,.9)';for(const o of objs)if(o.t=='rock')g.fillRect(o.x-1.6,o.z-1.6,3.2,3.2);
 for(const p of ponds){g.fillStyle='#3d8cc4';g.beginPath();g.arc(p.x,p.z,p.r,0,6.283);g.fill();g.strokeStyle='rgba(220,240,250,.8)';g.lineWidth=2;g.stroke()}
 for(const y of yards){g.fillStyle='#5e5a50';g.beginPath();g.arc(y.x,y.z,20,0,6.283);g.fill();g.fillStyle='#cfc8b8';for(let k=0;k<9;k++){const x=y.x-9+(k%3)*8,z=y.z-9+(k/3|0)*8;g.fillRect(x-.6,z-2,1.6,5);g.fillRect(x-1.8,z-.8,4,1.4)}}
 for(const t of towns){g.fillStyle='#a8a498';g.fillRect(t.x0,t.z0,t.x1-t.x0,t.z1-t.z0)}
 const rpath=rd=>{g.beginPath();rd.pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]))},RMC={M:'#34363b',S:'#3d3f44',L:'#5b5954',D:'#8a7552'};
 g.lineCap=g.lineJoin='round';for(const k of['D','L','S','M'])for(const rd of ROADS)if(rd.k==k){g.strokeStyle=RMC[k];g.lineWidth=rd.hw*2;rpath(rd);g.stroke()}g.lineCap='butt';
 for(const r of RINGS){g.fillStyle='#4f7a3c';g.beginPath();g.arc(r.x,r.z,r.r-RCL[r.k].hw,0,6.283);g.fill()}
 g.strokeStyle='#d23a2c';g.lineWidth=3;for(const e of roadEnds()){g.beginPath();g.moveTo(e.x+e.nx*(e.w+1.5),e.z+e.nz*(e.w+1.5));g.lineTo(e.x-e.nx*(e.w+1.5),e.z-e.nz*(e.w+1.5));g.stroke()}
 for(const b of bridges){const w=b.rd.hw;g.fillStyle='#b8b4aa';if(b.ax){g.fillRect(b.c-w-3,b.a,3,b.b-b.a);g.fillRect(b.c+w,b.a,3,b.b-b.a)}else{g.fillRect(b.a,b.c-w-3,b.b-b.a,3);g.fillRect(b.a,b.c+w,b.b-b.a,3)}}
 g.fillStyle='#8a6a46';g.fillRect(PIER.x0,PIER.z-PIER.hw,PIER.x1-PIER.x0,PIER.hw*2);mmDot(g,LH.x,LH.z,5,'#e84a3a');
 g.strokeStyle='rgba(235,235,230,.45)';g.lineWidth=1;g.setLineDash([6,8]);for(const rd of ROADS)if(RCL[rd.k].kerb){rpath(rd);g.stroke()}g.setLineDash([]);
 g.fillStyle='rgba(62,232,106,.2)';g.beginPath();g.arc(SZ.x,SZ.z,SZ.r,0,6.283);g.fill();g.strokeStyle='#3ee86a';g.lineWidth=3;g.setLineDash([7,5]);g.stroke();g.setLineDash([]);
 for(const s of stations){g.fillStyle='#8a8c90';g.fillRect(s.x-27,s.z-22,54,44);g.fillStyle='#d8682a';g.fillRect(s.x-12,s.z-9,24,18)}
 for(const b of blds){g.fillStyle=BCOL[b.k]||b.roof;g.fillRect(b.x-b.hx,b.z-b.hz,b.hx*2,b.hz*2);g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=1;g.strokeRect(b.x-b.hx,b.z-b.hz,b.hx*2,b.hz*2)}
 for(const s of SCHOOLS){const l=s.lot;g.fillStyle='#c8c3b6';g.fillRect(l.x-l.hx,l.z-l.hz,l.hx*2,l.hz*2);g.fillStyle='#b5452e';g.fillRect(s.x-s.hx,s.z-s.hz,s.hx*2,s.hz*2);g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=1;g.strokeRect(l.x-l.hx,l.z-l.hz,l.hx*2,l.hz*2)}
 // the mine: gravel yard, the peaks shaded by height and slope, the tunnel dark, buildings and rails
 g.fillStyle='#8a8476';g.fillRect(MINE.x0,MINE.z0,MINE.x1-MINE.x0,MINE.z1-MINE.z0);
 for(let z=1568;z<1776;z+=2)for(let x=24;x<192;x+=2){const h=hillH(x+1,z+1);if(h<=.5)continue;const sh=clamp(1+(hillH(x,z)-hillH(x+2,z+2))*.1,.62,1.3),t=clamp(h/28,0,1);
  g.fillStyle='rgb('+(lerp(158,92,t)*sh|0)+','+(lerp(152,126,t)*sh|0)+','+(lerp(136,74,t)*sh|0)+')';g.fillRect(x,z,2.2,2.2)}
 g.fillStyle='#2a2622';for(const[key]of TUN){const i=key%1000;g.fillRect(i*2,(key-i)/1000*2,2.1,2.1)}
 g.fillStyle='#4a3a2a';g.fillRect(ML.rail[0],MINE.gz-1,ML.rail[1]-ML.rail[0],2);
 for(const k of['hoist','office','shed','mag']){const o=ML[k];g.fillStyle='#7a6a58';g.fillRect(o.x-o.hx,o.z-o.hz,o.hx*2,o.hz*2);g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=1;g.strokeRect(o.x-o.hx,o.z-o.hz,o.hx*2,o.hz*2)}
 g.fillStyle='#8a4630';g.fillRect(ML.head.x-3.5,ML.head.z-3.5,7,7);for(const[x,z,rr,,k]of ML.piles){g.fillStyle=k=='coal'?'#2a2a2c':k=='iron'?'#8a5236':'#a09a8c';g.beginPath();g.arc(x,z,rr,0,6.283);g.fill()}
 MMBG=c}
// small pictograms, drawn upright in screen space
function mmIcon(g,k,x,y,z=1){g.save();g.translate(x,y);g.scale(z,z);g.lineWidth=1.6;g.strokeStyle='rgba(0,0,0,.65)';
 if(k=='fuel'){g.fillStyle='#ff8a1a';g.beginPath();g.roundRect(-8,-8,16,16,4);g.fill();g.stroke();g.fillStyle='#fff';g.fillRect(-4,-5,6,10);g.fillStyle='#ff8a1a';g.fillRect(-3,-4,4,3);g.fillStyle='#fff';g.fillRect(2,-3,3,1.5);g.fillRect(4,-3,1.5,6)}
 else if(k=='grave'){g.fillStyle='#8a8478';g.beginPath();g.arc(0,0,7,0,6.283);g.fill();g.stroke();g.fillStyle='#eee';g.fillRect(-1,-5,2,10);g.fillRect(-3.5,-2.5,7,2)}
 else if(BCOL[k]){g.fillStyle=BCOL[k];g.beginPath();g.arc(0,0,7,0,6.283);g.fill();g.stroke();g.fillStyle='#fff';
  if(k=='clinic'){g.fillRect(-1.5,-4.5,3,9);g.fillRect(-4.5,-1.5,9,3)}else{g.font='bold 9px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(BGLY[k],0,.5)}}
 else if(k=='flag'){g.fillStyle='#fff';g.fillRect(-1,-9,2,16);g.fillStyle='#ffd23a';g.beginPath();g.moveTo(1,-9);g.lineTo(10,-5.5);g.lineTo(1,-2);g.closePath();g.fill();g.stroke();mmDot(g,0,7,2.5,'#ffd23a')}
 else if(k=='safe'){g.fillStyle='#1f9a4a';g.strokeStyle='#fff';g.lineWidth=1.8;g.beginPath();g.moveTo(0,-9);g.lineTo(8,-6);g.quadraticCurveTo(8,4,0,10);g.quadraticCurveTo(-8,4,-8,-6);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(-3.5,0);g.lineTo(-.8,3);g.lineTo(4,-3);g.stroke()}
 else if(k=='drop'){const on=(performance.now()/350|0)%2;g.fillStyle=on?'#ff3a2a':'#ffd23a';g.fillRect(-6,-6,12,12);g.strokeRect(-6,-6,12,12);g.fillStyle='#fff';g.fillRect(-1,-6,2,12);g.fillRect(-6,-1,12,2)}
 g.restore()}
function mmArrow(g,x,y,ang,col,sz){g.save();g.translate(x,y);g.rotate(ang);g.fillStyle=col;g.strokeStyle='#10141a';g.lineWidth=2;g.beginPath();g.moveTo(0,-sz);g.lineTo(sz*.75,sz*.8);g.lineTo(0,sz*.4);g.lineTo(-sz*.75,sz*.8);g.closePath();g.stroke();g.fill();g.restore()}
function mmCar(g,x,y,ang,col,sz){g.save();g.translate(x,y);g.rotate(ang);g.fillStyle=col;g.strokeStyle='#10141a';g.lineWidth=1.5;g.beginPath();g.roundRect(-sz*.5,-sz,sz,sz*2,sz*.3);g.fill();g.stroke();g.fillStyle='#5a7a9a';g.fillRect(-sz*.38,-sz*.6,sz*.76,sz*.5);g.restore()}
function mmDot(g,x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,6.283);g.fill();g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1;g.stroke()}
function minimap(){
 if(!MMBG)mmBuild();
 const cv=$('mm'),g=cv.getContext('2d'),W=cv.width,R=W/2,rad=P.inCar?150:85,s=(R-4)/rad,cx=fx(),cz=fz();
 const rot=-Math.PI/2-Math.atan2(Math.cos(camYaw),Math.sin(camYaw)),co=Math.cos(rot),si=Math.sin(rot);
 const M=(x,z)=>{const dx=(x-cx)*s,dz=(z-cz)*s;return[R+dx*co-dz*si,R+dx*si+dz*co]},ang=a=>Math.atan2(Math.sin(a)*si+Math.cos(a)*co,Math.sin(a)*co-Math.cos(a)*si)+Math.PI/2;
 const inV=(x,z,m=0)=>dist(x,z,cx,cz)<rad+m;
 g.clearRect(0,0,W,W);g.save();g.beginPath();g.arc(R,R,R-3,0,6.283);g.clip();g.fillStyle='#232b1c';g.fillRect(0,0,W,W);
 g.save();g.translate(R,R);g.rotate(rot);g.scale(s,s);g.translate(-cx,-cz);g.drawImage(MMBG,0,0);g.restore();
 const dk=night()?(bloodNight()?'rgba(90,0,0,.3)':'rgba(10,16,40,.35)'):null;if(dk){g.fillStyle=dk;g.fillRect(0,0,W,W)}
 for(const st of stations)if(inV(st.x,st.z,20))mmIcon(g,'fuel',...M(st.x,st.z));
 if(inV(SZ.x,SZ.z,SZ.r))mmIcon(g,'safe',...M(SZ.x+14,SZ.z+34));
 for(const y of yards)if(inV(y.x,y.z,20))mmIcon(g,'grave',...M(y.x,y.z));
 for(const b of blds)if(BCOL[b.k]&&inV(b.x,b.z,10))mmIcon(g,b.k,...M(b.x,b.z),.9);
 for(const s of SCHOOLS)if(inV(s.lot.x,s.lot.z,10))mmIcon(g,'school',...M(s.lot.x,s.lot.z),.9);
 for(const H of HOMES)if(inV(H.x,H.z,14)){const[a,b]=M(H.x,H.z);g.font='15px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('🏠',a,b);if(homeOwn(H)){g.strokeStyle='#3ee86a';g.lineWidth=2;g.beginPath();g.arc(a,b,10,0,6.283);g.stroke()}}
 g.font='bold 11px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.75)';g.fillStyle='#fff';
 for(const t of towns){const x=(t.x0+t.x1)/2,z=(t.z0+t.z1)/2;if(inV(x,z,60)){const[a,b]=M(x,z);g.strokeText(t.name,a,b-14);g.fillText(t.name,a,b-14)}}
 g.fillStyle='#ffe9a8';for(const L of LMK)if(inV(L.x,L.z,40)){const[a,b]=M(L.x,L.z+(L.k=='hoguom'?34:0));g.strokeText('🏛 '+L.n,a,b);g.fillText('🏛 '+L.n,a,b)}g.fillStyle='#fff';
 for(const t of S.traps||[])if(inV(t.x,t.z)){const[a,b]=M(t.x,t.z);g.fillStyle='#c8ced4';g.fillRect(a-2,b-2,4,4)}
 for(const a of anims)if(a.st!='dead'&&inV(a.x,a.z))mmDot(g,...M(a.x,a.z),2.2,'#e8c88a');
 for(const a of seas)if(a.st!='dead'&&inV(a.x,a.z))mmDot(g,...M(a.x,a.z),a.k=='orca'?3.2:2.4,'#4ab0ff');
 for(const n of npcs)if(n.c.g.visible&&inV(n.x,n.z))mmDot(g,...M(n.x,n.z),3,'#ffffff');
 if(radOn())radarMM(g,M,R,inV);else for(const q of allZ())if(q.st!='dead'&&inV(q.x,q.z))mmDot(g,...M(q.x,q.z),q.brute?4.2:3,q.brute?'#b01a10':'#ff4a3a');
 for(const p of NET.peers.values())if(p.init){const pt=inParty(p.id);if(inV(p.cx,p.cz))mmCar(g,...M(p.cx,p.cz),ang(p.ca),pt?'#7ce88a':'#c8c2b2',5);if(!p.s.in&&p.s.an!='d'&&inV(p.x,p.z))mmDot(g,...M(p.x,p.z),pt?4.5:3.5,pt?'#3ee86a':'#ffd23a')}
 if(comp&&!P.inCar&&inV(comp.x,comp.z))mmDot(g,...M(comp.x,comp.z),3.5,'#6fd68a');
 if(NAV){navDraw(g,M,2.2/1);const[a,b]=M(NAV.x,NAV.z);if(inV(NAV.x,NAV.z))mmIcon(g,'flag',a,b)}
 if(AD&&inV(AD.x,AD.z))mmIcon(g,'drop',...M(AD.x,AD.z));if(MD&&!MD.open&&inV(MD.x,MD.z))mmIcon(g,'drop',...M(MD.x,MD.z));
 for(const V of S.mvs||[])if(inV(V.x,V.z))mmCar(g,...M(V.x,V.z),ang(V.a),V.k=='tank'?'#9aa86a':'#d8e0ea',(V.k=='tank'?5:6)*(P.mv===V?1.3:1));
 for(const B of FLEET)if(inV(B.x,B.z))mmCar(g,...M(B.x,B.z),ang(B.a),B.k=='mil'?'#8a9a6a':B.k=='row'?'#d8a060':'#ff6a4a',(B.k=='row'?3.2:B.k=='cano'?4:6)*(P.boat===B?1.3:1));if(inV(C.x,C.z))mmCar(g,...M(C.x,C.z),ang(C.a),'#f4efe4',P.inCar?7:5.5);
 if(!P.inCar)mmArrow(g,R,R,ang(P.a),'#5ab0ff',8);
 g.restore();
 // off-screen pointers on the rim
 const rim=(x,z,col,k)=>{if(inV(x,z))return;const[a,b]=M(x,z),t=Math.atan2(b-R,a-R),px=R+Math.cos(t)*(R-11),py=R+Math.sin(t)*(R-11);if(k)mmIcon(g,k,px,py,.8);else mmArrow(g,px,py,t+Math.PI/2,col,6)};
 if(!P.inCar)rim(C.x,C.z,'#f4efe4');for(const p of NET.peers.values())if(p.init&&inParty(p.id))rim(...peerPos(p),'#3ee86a');if(AD)rim(AD.x,AD.z,null,'drop');if(MD&&!MD.open)rim(MD.x,MD.z,null,'drop');if(NAV)rim(NAV.x,NAV.z,null,'flag');
 g.lineWidth=3;g.strokeStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(R,R,R-2,0,6.283);g.stroke();
 const[nx,nz]=M(cx,cz-1e3),na=Math.atan2(nz-R,nx-R),qx=R+Math.cos(na)*(R-9),qy=R+Math.sin(na)*(R-9);
 mmDot(g,qx,qy,8,'#c83a2a');g.fillStyle='#fff';g.font='bold 10px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('B',qx,qy+.5);
 if(bigOpen)bigMap()}
function bigMap(){
 const cv=$('bigC'),g=cv.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1),W=cv.clientWidth||600;if(cv.width!=Math.round(W*dpr)){cv.width=cv.height=Math.round(W*dpr)}
 g.setTransform(dpr,0,0,dpr,0,0);const s=W/WS;g.fillStyle='#232b1c';g.fillRect(0,0,W,W);g.imageSmoothingQuality='high';g.drawImage(MMBG,0,0,W,W);
 const M=(x,z)=>[x*s,z*s];
 for(const st of stations)mmIcon(g,'fuel',...M(st.x,st.z),1.2);{const[a,b]=M(SZ.x,SZ.z+SZ.r),[c0,c1]=M(SZ.x,SZ.z);g.strokeStyle='#3ee86a';g.lineWidth=2.5;g.setLineDash([5,4]);g.beginPath();g.arc(c0,c1,SZ.r*s,0,6.283);g.stroke();g.setLineDash([]);g.font='bold 12px system-ui,sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='rgba(0,0,0,.8)';g.fillStyle='#7cf0a0';g.strokeText('🛡 '+SZ.name,a,b+9);g.fillText('🛡 '+SZ.name,a,b+9)}for(const y of yards)mmIcon(g,'grave',...M(y.x,y.z),1.1);
 for(const b of blds)if(BCOL[b.k])mmIcon(g,b.k,...M(b.x,b.z),1);
 for(const s of SCHOOLS)mmIcon(g,'school',...M(s.lot.x,s.lot.z),1);
 g.font='bold 13px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.strokeStyle='rgba(0,0,0,.8)';g.fillStyle='#fff';
 for(const t of towns){const[a,b]=M((t.x0+t.x1)/2,t.z0);g.strokeText(t.name,a,b-9);g.fillText(t.name,a,b-9)}
 g.font='bold 10px system-ui,sans-serif';for(const rd of ROADS)if(rd.o.lb){const ql=rd.id.startsWith('ql'),t=(ql?'QL':'ĐT')+rd.o.lb,w=g.measureText(t).width+8;
  for(const f of rd.len>700?[.3,.72]:[.5]){const[x0,z0]=roadPt(rd,rd.len*f),[a,b]=M(x0,z0);g.fillStyle=ql?'#c8372d':'#f2c230';g.strokeStyle='rgba(0,0,0,.7)';g.lineWidth=1.5;g.beginPath();g.roundRect?g.roundRect(a-w/2,b-7,w,14,3):g.rect(a-w/2,b-7,w,14);g.fill();g.stroke();g.fillStyle=ql?'#fff':'#222';g.fillText(t,a,b+.5)}}
 g.font='bold 13px system-ui,sans-serif';g.lineWidth=4;g.strokeStyle='rgba(0,0,0,.8)';g.fillStyle='#fff';
 for(const[n,x,z]of[['⛏ Hầm mỏ',212,1526],['⚓ Cảng biển',1640,1786],['🎖 Căn cứ quân sự',1390,1578],['☠ Tàu đắm',WRK.x-78,WRK.z+20]]){const[a,b]=M(x,z);g.strokeText(n,a,b);g.fillText(n,a,b)}
 g.font='bold 11px system-ui,sans-serif';g.fillStyle='#ffe9a8';for(const L of LMK){const[a,b]=M(L.x,L.z);g.strokeText('🏛 '+L.n,a,b);g.fillText('🏛 '+L.n,a,b)}g.fillStyle='#fff';
 g.font='bold 11px system-ui,sans-serif';{const dn=new Set();for(const H of HOMES){if(dn.has(H))continue;const gp=HOMES.filter(J=>!dn.has(J)&&dist(J.x,J.z,H.x,H.z)<60);gp.forEach(J=>dn.add(J));const ow=gp.filter(homeOwn).length,mx=gp.reduce((s,J)=>s+J.x,0)/gp.length,mz=gp.reduce((s,J)=>s+J.z,0)/gp.length,[a,b]=M(mx,mz),t='🏠 '+(gp.length>1?gp.length+' nhà':'Nhà')+(ow?(ow<gp.length?' ('+ow+' của bạn)':' của bạn'):' $500K');g.fillStyle=ow?'#8af0a0':'#ffd0c8';g.strokeText(t,a,b);g.fillText(t,a,b)}}g.fillStyle='#fff';
 g.font='italic bold 12px system-ui,sans-serif';g.fillStyle='#bfe6ff';for(const[n,x,z]of WLAB){const[a,b]=M(x,z);g.strokeText(n,a,b);g.fillText(n,a,b)}
 for(const p of NET.peers.values())if(p.init&&inParty(p.id)){mmCar(g,...M(p.cx,p.cz),-p.ca+Math.PI,'#7ce88a',6);if(!p.s.in&&p.s.an!='d'){const[a,b]=M(p.x,p.z);mmDot(g,a,b,5,'#3ee86a');g.font='bold 12px system-ui,sans-serif';g.strokeText(p.name||'',a,b-12);g.fillText(p.name||'',a,b-12)}}
 if(NAV){navDraw(g,M,3);mmIcon(g,'flag',...M(NAV.x,NAV.z),1.3)}
 if(AD)mmIcon(g,'drop',...M(AD.x,AD.z),1.3);if(MD&&!MD.open)mmIcon(g,'drop',...M(MD.x,MD.z),1.3);for(const V of S.mvs||[])mmCar(g,...M(V.x,V.z),-V.a+Math.PI,V.k=='tank'?'#9aa86a':'#d8e0ea',6);
 for(const B of FLEET)mmCar(g,...M(B.x,B.z),-B.a+Math.PI,B.k=='mil'?'#8a9a6a':B.k=='row'?'#d8a060':'#ff6a4a',B.k=='row'?3.2:B.k=='cano'?4:6);mmCar(g,...M(C.x,C.z),-C.a+Math.PI,'#f4efe4',7);if(!P.inCar)mmArrow(g,...M(P.x,P.z),-P.a+Math.PI,'#5ab0ff',10);
 else{const[a,b]=M(C.x,C.z);g.strokeStyle='#5ab0ff';g.lineWidth=3;g.beginPath();g.arc(a,b,14,0,6.283);g.stroke()}}
function toggleBig(on){bigOpen=on;$('bigmap').classList.toggle('hide',!on);if(on){if(!MMBG)mmBuild();bigMap()}}
$('mm').addEventListener('click',()=>{if(running)toggleBig(true)});

/* ---------- navigation: route along the road network (roadRoute in p2r.js) ---------- */
let NAV=null,navT=0,navBeam=null;
function navRoute(sx,sz,tx,tz){if(dist(sx,sz,tx,tz)<70)return[[sx,sz],[tx,tz]];return roadRoute(sx,sz,tx,tz)}
// the point L metres further along the route from where (x,z) is on it, or null near the end
function navAhead(x,z,L=45){const r=NAV.route;if(r.length<3)return null;const q=polyNear(r,x,z);let i=q.i,px=q.x,pz=q.z;
 for(;i<r.length-1;i++){const[bx,bz]=r[i+1],d=dist(px,pz,bx,bz);if(d>=L)return[px+(bx-px)*L/d,pz+(bz-pz)*L/d];L-=d;px=bx;pz=bz}return null}
function navLen(){let L=0;const r=NAV.route;for(let i=1;i<r.length;i++)L+=dist(...r[i-1],...r[i]);return L}
function setNav(x,z,name,ar=14){NAV={x,z,name,ar,route:navRoute(fx(),fz(),x,z)};navT=1;
 if(!navBeam){navBeam=new T.Mesh(new T.CylinderGeometry(.6,.6,90,10,1,true),new T.MeshBasicMaterial({color:'#ffd23a',transparent:true,opacity:.35,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));scene.add(navBeam)}
 navBeam.visible=true;navBeam.position.set(x,hAt(x,z)+45,z);msg('Dẫn đường đến '+name+' · '+fmtD(navLen()));navHud()}
function clearNav(){NAV=null;if(navBeam)navBeam.visible=false;navHud()}
const fmtD=m=>m>=1000?(m/1000).toFixed(1)+' km':Math.round(m/10)*10+' m';
function navHud(){const e=$('navI');if(!NAV){e.classList.add('hide');return}e.classList.remove('hide');e.innerHTML='<b>'+NAV.name+'</b><br>còn '+fmtD(navLen())+' <button id="navX" aria-label="Hủy dẫn đường">✕</button>';$('navX').onclick=ev=>{ev.stopPropagation();clearNav()}}
function updNav(dt){if(!NAV)return;navT-=dt;if(navT>0)return;navT=1;
 if(dist(fx(),fz(),NAV.x,NAV.z)<NAV.ar){msg('Đã đến '+NAV.name);snd(.2,.4,1200);clearNav();return}
 NAV.route=navRoute(fx(),fz(),NAV.x,NAV.z);navHud()}
function navDraw(g,M,w){const r=NAV.route;g.save();g.lineCap=g.lineJoin='round';g.beginPath();r.forEach((p,i)=>{const[a,b]=M(p[0],p[1]);i?g.lineTo(a,b):g.moveTo(a,b)});
 g.strokeStyle='rgba(0,20,40,.7)';g.lineWidth=w+3;g.stroke();g.strokeStyle='#3ad8ff';g.lineWidth=w;g.stroke();g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=w*.4;g.setLineDash([w*1.5,w*4]);g.lineDashOffset=-performance.now()/60;g.stroke();g.restore()}
// destinations
const WLAB=[['Sông Cái',560,1318],['Sông Cái',1080,1385],['Suối Bạc',1385,420],['Suối Bạc',1420,960],['B I Ể N',1745,520],['B I Ể N',1745,1250]];
const nearest=(list,f=o=>o)=>{let b=null,bd=1e9;for(const o of list){const p=f(o),d=dist(fx(),fz(),p.x,p.z);if(d<bd){bd=d;b=p}}return b};
const BNAMEV={shop:'Tạp hóa',clinic:'Trạm y tế',police:'Đồn công an',garage:'Gara sửa xe'};
function bldDoor(b){const[x,z]=b.W(0,-b.d/2-2.5);return{x,z}}
function navTo(k){let p=null,n='';
 if(k=='fuel'){p=Object.assign({ar:34},nearest(stations));n='trạm xăng'}else if(k=='car'){p={x:C.x,z:C.z};n='xe của bạn'}else if(k=='port'){p={x:PORT.x0+8,z:PL.gate.z,ar:30};n='Cảng biển'}else if(k=='base'){p={x:BASE.x1+12,z:BASE.gz,ar:20};n='Căn cứ quân sự'}else if(k=='mine'){p={x:MINE.x1+12,z:MINE.gz,ar:20};n='Hầm mỏ'}else if(k=='safe'){p={x:SZ.x,z:SZ.z,ar:SZ.r-6};n=SZ.name}
 else if(k=='home'){const own=HOMES.filter(homeOwn),H=nearest(own.length?own:HOMES,H=>{const[x,z]=H.W(0,11.5);return{x,z,H}});if(H){p=Object.assign(H,{ar:6});n=homeName(H.H)}}
 else if(k=='town'){const t=nearest(towns,t=>({x:(t.x0+t.x1)/2,z:(t.z0+t.z1)/2,t}));if(t){p=Object.assign(t,{ar:45});n=t.t.name}}
 else if(BNAMEV[k]){const b=nearest(blds.filter(b=>b.k==k),b=>Object.assign(bldDoor(b),{b}));if(b){p=b;n=BNAMEV[k]+' '+towns.find(t=>t==b.b.town).name}}
 if(p){setNav(p.x,p.z,n,p.ar);toggleBig(false)}}
function bigTap(e){const cv=$('bigC'),r=cv.getBoundingClientRect(),[ax,ay]=toApp(e);let u,v;
 if(ROT){u=(ax-r.top)/r.height;v=(ay-(innerWidth-r.right))/r.width}else{u=(e.clientX-r.left)/r.width;v=(e.clientY-r.top)/r.height}
 if(u<0||v<0||u>1||v>1)return;const x=u*WS,z=v*WS,pick=13*WS/(cv.clientWidth||600);let best=null,bd=pick;
 const cands=stations.map(s=>({x:s.x,z:s.z,n:'Trạm xăng',ar:34})).concat(blds.filter(b=>BCOL[b.k]).map(b=>Object.assign(bldDoor(b),{cx:b.x,cz:b.z,n:BNAMEV[b.k]+' '+b.town.name})),yards.map(y=>({x:y.x,z:y.z,n:'Nghĩa địa',ar:24})),towns.map(t=>({x:(t.x0+t.x1)/2,z:(t.z0+t.z1)/2,n:t.name,ar:45})));
 cands.push({x:SZ.x-14,z:SZ.z+SZ.r-12,n:SZ.name,ar:SZ.r-6});for(const L of LMK)cands.push({x:L.x,z:L.z,n:L.n,ar:L.r*.7});if(AD)cands.push({x:AD.x,z:AD.z,n:'thùng tiếp tế',ar:6});if(MD&&!MD.open)cands.push({x:MD.x,z:MD.z,n:'hòm thính quân sự',ar:6});for(const V of S.mvs||[])if(P.mv!==V)cands.push({x:V.x,z:V.z,n:MVT[V.k].n.toLowerCase(),ar:5});
 for(const c of cands){const d=dist(x,z,c.cx??c.x,c.cz??c.z);if(d<bd){bd=d;best=c}}
 if(best)setNav(best.x,best.z,best.n,best.ar);else setNav(clamp(x,2,WS-2),clamp(z,2,WS-2),'điểm đánh dấu');bigMap()}
$('bigC').addEventListener('click',e=>{e.stopPropagation();bigTap(e)});
$('bigX').addEventListener('click',e=>{e.stopPropagation();toggleBig(false)});
for(const b of document.querySelectorAll('#bigNav button'))b.addEventListener('click',e=>{e.stopPropagation();const k=b.dataset.n;if(k=='off'){clearNav();bigMap()}else navTo(k)});
$('navI').addEventListener('click',()=>{if(running)toggleBig(true)});

/* ---------- on-screen compass strip ---------- */
let cmpT=0;
function drawCompass(dt){cmpT-=dt;if(cmpT>0)return;cmpT=1/30;
 const cv=$('cmp'),g=cv.getContext('2d'),W=340,H=46,hw=W/2,FOV=Math.PI*.55,X=b=>hw-angd(b,camYaw)/FOV*hw,ox=fx(),oz=fz();
 g.setTransform(cv.width/W,0,0,cv.width/W,0,0);g.clearRect(0,0,W,H);const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'rgba(12,16,22,0)');gr.addColorStop(.12,'rgba(12,16,22,.62)');gr.addColorStop(.88,'rgba(12,16,22,.62)');gr.addColorStop(1,'rgba(12,16,22,0)');
 g.fillStyle=gr;g.beginPath();g.roundRect(0,0,W,30,15);g.fill();
 g.textAlign='center';g.textBaseline='middle';
 for(let d=0;d<360;d+=15){const b=Math.PI-d*Math.PI/180,x=X(b);if(Math.abs(angd(b,camYaw))>FOV)continue;const fade=1-Math.abs(x-hw)/hw*.8,card=d%90==0;
  g.globalAlpha=fade;if(card){g.font='900 '+(d==0?17:15)+'px system-ui,sans-serif';g.fillStyle=d==0?'#ff5a4a':'#ffffff';g.fillText(['B','Đ','N','T'][d/90],x,15)}
  else{g.fillStyle='rgba(255,255,255,.75)';g.fillRect(x-1,d%45==0?8:11,2,d%45==0?13:7);if(d%45==0){g.font='700 9px system-ui,sans-serif';g.fillText(['ĐB','ĐN','TN','TB'][(d-45)/90],x,29)}}}
 g.globalAlpha=1;
 const pin=(x0,z0,col,label,big)=>{const b=Math.atan2(x0-ox,z0-oz),r=angd(b,camYaw),out=Math.abs(r)>FOV*.97,x=out?(r>0?14:W-14):X(b);
  g.fillStyle=col;g.strokeStyle='rgba(0,0,0,.75)';g.lineWidth=2;g.beginPath();
  if(out){const s=r>0?-1:1;g.moveTo(x+s*9,24);g.lineTo(x-s*5,16);g.lineTo(x-s*5,32);}else{const y=big?27:30,k=big?8:5.5;g.moveTo(x,y-k);g.lineTo(x+k,y);g.lineTo(x,y+k);g.lineTo(x-k,y)}
  g.closePath();g.stroke();g.fill();if(label){g.font='800 11px system-ui,sans-serif';g.lineWidth=3;g.strokeText(label,clamp(x,30,W-30),H-7);g.fillStyle='#fff';g.fillText(label,clamp(x,30,W-30),H-7)}};
 if(AD)pin(AD.x,AD.z,'#ff4a3a',null,false);if(MD&&!MD.open)pin(MD.x,MD.z,'#4ac85a',null,false);
 if(!P.inCar&&dist(ox,oz,C.x,C.z)>25)pin(C.x,C.z,'#f4efe4',null,false);
 if(NAV){const nx=navAhead(ox,oz);if(nx&&dist(nx[0],nx[1],NAV.x,NAV.z)>10)pin(nx[0],nx[1],'#3ad8ff',null,false);pin(NAV.x,NAV.z,'#ffd23a',fmtD(navLen()),true)}
 g.fillStyle='#ffd23a';g.beginPath();g.moveTo(hw-6,0);g.lineTo(hw+6,0);g.lineTo(hw,7);g.closePath();g.fill()}

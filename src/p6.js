
/* ---------- simulation ---------- */
function weather(dt){
 WX.t-=dt;if(WX.t<=0&&!NET.on){const q=R(),o=WX.type;WX.type=q<.42?'clear':q<.62?'cloudy':q<.86?'rain':'storm';WX.t=50+R()*90;if(WX.type!=o)msg(WX.type=='storm'?'Giông bão kéo đến! Tìm chỗ trú':WNAME[WX.type])}
 if(WX.type=='storm'){WX.bolt-=dt;if(WX.bolt<=0){WX.flash=1;WX.bolt=3+R()*7;setTimeout(()=>snd(2.4,.9,260),200+R()*600)}}
 WX.flash=Math.max(0,WX.flash-dt*2.5);
}
function carPush(e,rad){const f=[Math.sin(C.a),Math.cos(C.a)];for(const k of[-1.4,0,1.4]){const cx=C.x+f[0]*k,cz=C.z+f[1]*k,d=dist(e.x,e.z,cx,cz),m=1.25+rad;if(d<m&&d>0){e.x=cx+(e.x-cx)/d*m;e.z=cz+(e.z-cz)/d*m}}}
function carPhys(dt,th,st){
 if(C.hp<=0||C.fuel<=0)th=0;
 const wet=raining(),maxF=(onRoad(C.x,C.z)?26:16)*(wet?.9:1);
 if(th)C.v+=th*(th>0?9:7)*dt;
 C.v-=C.v*(th?.3:1.1)*dt;if(C.v>maxF)C.v-=(C.v-maxF)*2.5*dt;if(C.v<-7)C.v=-7;
 C.a+=st*dt*1.8*clamp(C.v/6,-1,1);C.st=st;
 const fx=Math.sin(C.a),fz=Math.cos(C.a),g=Math.min(1,(wet?2.2:9)*dt);
 C.vx+=(fx*C.v-C.vx)*g;C.vz+=(fz*C.v-C.vz)*g;
 C.x=clamp(C.x+C.vx*dt,3,WS-3);C.z=clamp(C.z+C.vz*dt,3,WS-3);
 if(P.inCar)C.fuel=Math.max(0,C.fuel-Math.abs(C.v)*dt*.014*(S.furn.solar?.7:1)-(th?.006*dt:0));
 for(const k of[-1.5,1.5]){const e={x:C.x+fx*k,z:C.z+fz*k},ox=e.x,oz=e.z;let hitO=null;near(e.x,e.z,o=>{if(solid(o)&&pushOut(e,1.3,o))hitO=o});
  if(hitO){C.x+=e.x-ox;C.z+=e.z-oz;const sp=Math.hypot(C.vx,C.vz);if(sp>9){C.hp-=sp*.35;shake=.3;snd(.25,.5,400);if(hitO.t=='tree')hitO.shk=.4}C.v*=-.3;C.vx*=-.3;C.vz*=-.3}}
}
function hurtZ(q,dmg,ax,az,by){if(q.animal){hurtA(q,dmg,ax,az);return}if(q.st=='dead')return;if(!by||q.remote){ftext('-'+(dmg|0),q.x,q.y+2.2,q.z,'#ff7a6a');puff(q.x,q.y+1.2,q.z,q.sk?'#d8d0c0':'#5e1a12',6)}
 if(q.remote){netSend({t:'hitZ',to:q.owner,id:q.id,dmg:Math.round(dmg),ax:r2(ax),az:r2(az)});return}
 q.hp-=dmg;q.x+=ax*.25;q.z+=az*.25;
 if(q.hp<=0)killZ(q,by);else if(q.st=='walk'){q.st='hit';oneA(q.c,'Hit_A',{dur:.42,onEnd:()=>{if(q.st=='hit')q.st='walk'}})}}
function killZ(q,by){q.st='dead';q.dt=0;oneA(q.c,q.sk?'Death_C_Skeletons':'Death_A',{hold:true,dur:q.sk?1.5:1});snd(.3,.35,400);let mn=3+(R()*6|0);
 if(q.brute){mn+=30+(R()*30|0);dropAt(q.x,q.z+1,'scrap',3);dropAt(q.x,q.z-1,R()<.5?'medkit':'shell',R()<.5?1:4)}
 if(by)netSend({t:'kill',to:by,n:mn});else{S.kills++;dropAt(q.x,q.z,'money',mn)}if(R()<.3)dropAt(q.x+.9,q.z,R()<.5?'cloth':'scrap',1);if(R()<.2)dropAt(q.x-.9,q.z,'ammo',3)}
function spawnZ(at){
 const ox=fx(),oz=fz();let x,z;if(at){x=at.x;z=at.z}else{const yd=yards.find(y=>dist(y.x,y.z,ox,oz)<160);
 if(yd&&R()<.45){x=yd.x+(R()-.5)*20;z=yd.z-3-R()*12}else{const a=R()*6.28,rr=34+R()*16;x=clamp(ox+Math.sin(a)*rr,5,WS-5);z=clamp(oz+Math.cos(a)*rr,5,WS-5)}}
 const n={x,z};collide(n,.5);x=n.x;z=n.z;
 const brute=S.day>=3&&((bloodNight()&&!zs.some(q=>q.brute&&q.st!='dead')&&R()<.4)||R()<.04),sk=!brute&&R()<.28+Math.min(.25,S.day*.03),run=!sk&&!brute&&R()<.15;
 const seed=R()*1e9|0,skT=sk?(R()<.5?1:2):0,c=sk?makeChar(skT==1?'Skeleton_Minion':'Skeleton_Rogue'):buildLook(zLook(seed),{zombie:true});const hp=(30+S.day*6+(sk?10:0))*(brute?7:1);if(brute){c.g.scale.setScalar(1.6);if(dist(x,z,ox,oz)<70)msg('Một con zombie khổng lồ vừa trồi lên gần đây!')}
 const q={id:++NET.zid,seed,skT,c,x,z,y:hAt(x,z),a:R()*6,hp,max:hp,sk,run,brute,sp:brute?1.3+S.day*.03:run?4.4+R()*.6:1.6+R()*.6+S.day*.06,cd:0,st:'rise',dt:0};
 c.g.position.set(x,q.y,z);oneA(c,'Spawn_Ground_Skeletons',{dur:2.2,onEnd:()=>{if(q.st=='rise')q.st='walk'}});dust(x,q.y+.2,z,6,'#7a6a50',1.2);zs.push(q)}
function dropAt(x,z,k,n){let m;if(k=='money'){m=LIB.coin.clone();m.scale.setScalar(2.4)}else{m=LIB.crate_small.clone();m.scale.setScalar(4)}m.traverse(o=>{if(o.isMesh)o.castShadow=true});const y=hAt(x,z);m.position.set(x,y+.5,z);scene.add(m);drops.push({x,z,y,k,n,l:120,m})}
const tracers=[];
function shootFx(x1,y1,z1,x2,y2,z2){const g=new T.BufferGeometry().setFromPoints([new T.Vector3(x1,y1,z1),new T.Vector3(x2,y2,z2)]);const l=new T.Line(g,new T.LineBasicMaterial({color:'#fff0b0',transparent:true}));scene.add(l);tracers.push({l,t:.07});const s=glow(x1,y1,z1,1.6,'#ffd080',false);s.material.opacity=1;tracers.push({s,t:.06})}
function shootFrom(c,x,y,z,a,rng,dmg,acc){let tz=null,bd=rng;for(const q of(c===pl?allT():allZ())){if(q.st=='dead')continue;const d=dist(x,z,q.x,q.z);if(d<bd){bd=d;tz=q}}
 const aa=tz?Math.atan2(tz.x-x,tz.z-z):a,ex=tz?tz.x:x+Math.sin(aa)*30,ez=tz?tz.z:z+Math.cos(aa)*30,ey=tz?tz.y+1.1:y;
 if(tz&&(bd<14||R()<acc))hurtZ(tz,dmg,Math.sin(aa),Math.cos(aa));
 shootFx(x+Math.sin(aa)*.7,y,z+Math.cos(aa)*.7,ex,ey,ez);netEv({k:'s',p:c===pl?1:0,x1:r2(x+Math.sin(aa)*.7),y1:r2(y),z1:r2(z+Math.cos(aa)*.7),x2:r2(ex),y2:r2(ey),z2:r2(ez)});return aa}
function update(dt){
 S.time+=dt/30;if(S.time>=24){S.time-=24;S.day++;msg('Bắt đầu ngày '+S.day)}
 const isN=night();if(update.n!==undefined&&isN&&!update.n)msg(bloodNight()?'TRĂNG MÁU! Bầy xác sống kéo đến, có cả con khổng lồ!':S.day%5==4?'Đêm xuống... mai là đêm trăng máu, chuẩn bị đi!':'Đêm xuống... xác sống đang trồi lên!');if(update.n&&!isN)msg('Trời sáng! Zombie cháy dưới nắng');update.n=isN;
 weather(dt);WIND.value+=dt*(WX.type=='storm'?2.2:1);
 const sit=P.inCar&&S.furn.sofa&&Math.abs(C.v)<1.5,full=S.pee>=80;
 S.food-=dt*(S.furn.fridge?.12:.16);S.water-=dt*(WX.type=='clear'&&!isN?.27:.22);S.pee+=dt*.2;
 S.energy+=sit?dt*.9:-dt*(.09+(WX.type=='storm'&&!P.inCar?.15:0)+(full?.07:0));
 if(S.food<=0||S.water<=0)S.hp-=dt*1.3;else if(S.food>60&&S.water>60&&S.energy>15&&!full)S.hp+=dt*.35;
 if(WX.type=='storm'&&!P.inCar&&!nearFire(P.x,P.z)&&!S.tools.jacket&&!inBld(P.x,P.z))S.hp-=dt*.3;
 for(const k of['food','water','energy','hp','pee'])S[k]=clamp(S[k],0,100);
 if(S.pee>=100&&!update.pw){msg('Mót quá rồi! Đi vệ sinh ngay (bụi cây, trạm xăng hoặc toilet trong xe)');update.pw=1;setTimeout(()=>update.pw=0,15000)}
 if(S.furn.tank&&raining())S.tank=Math.min(50,S.tank+dt*(WX.type=='storm'?1:.5));
 if(S.furn.solar&&!isN&&WX.type=='clear')C.fuel=Math.min(60,C.fuel+dt*.05);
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
  if(C.hp<=0){P.inCar=false;P.x=C.x+2.6;msg('Xe hỏng nặng! Bạn phải ra ngoài')}
  if(C.fuel<=0&&th&&!update.nf){msg('Hết xăng! Mua ở trạm hoặc chế can xăng');update.nf=1;setTimeout(()=>update.nf=0,4000)}
 }else{
  carPhys(dt,0,0);
  let m=Math.hypot(wdx,wdz);if(m>1){wdx/=m;wdz/=m;m=1}
  if(P.sit&&m>.15&&!P.act&&busy<=0)standUp();
  if(P.act||P.sit||deadT)m=0;
  if(P.run&&S.energy<=5){P.run=false;msg('Mệt quá, không chạy nổi nữa')}
  if(m>.7){P.hold=(P.hold||0)+dt;P.rel=0}else if((P.rel=(P.rel||0)+dt)>.25)P.hold=0;
  const wantRun=(P.run||K.ShiftLeft||K.ShiftRight||P.hold>=2)&&m>.5&&S.energy>5&&!full;P.running=wantRun&&m>.15;
  const sp=(S.energy<=0?2.2:wantRun?7.2:3.7)*(raining()?.92:1)*(full?.75:1);
  if(P.running){S.energy-=dt*.7;S.water-=dt*.07;update.rd=(update.rd||0)-dt;if(update.rd<=0){update.rd=.12;dust(P.x-Math.sin(P.a)*.3,hAt(P.x,P.z)+.05,P.z-Math.cos(P.a)*.3,1,'#b8a888',.3)}}
  if(P.sit){S.energy+=dt*(nearFire(P.x,P.z)?2.2:1.3);if(S.food>30&&S.water>30)S.hp+=dt*.4}
  P.spd=m>.15?sp*m:0;
  if(m>.15){P.x+=wdx*sp*dt;P.z+=wdz*sp*dt;if(aimT<=0){const ta=Math.atan2(wdx,wdz);P.a+=angd(ta,P.a)*Math.min(1,dt*12)}}
  P.x=clamp(P.x,2,WS-2);P.z=clamp(P.z,2,WS-2);collide(P,.45);carPush(P,.45);netPush(P,.45);
  if(P.jy>0||P.vy>0){P.vy-=19*dt;P.jy+=P.vy*dt;if(P.jy<=0){P.jy=0;P.vy=0;dust(P.x,hAt(P.x,P.z)+.05,P.z,4,'#b8a888',.6);snd(.06,.2,500);if(P.spd<.3&&!P.act){oneA(pl,'Jump_Land',{dur:.3,onEnd:()=>{pl.one=null}})}else if(pl.one&&pl.cur=='!Jump_Start')pl.one=null}}
 }
 // shoot
 shotCd-=dt;aimT-=dt;gunT-=dt;
 if(inp.shoot&&P.sit&&!P.act&&busy<=0)standUp();
 const gunW=curW()!='knife';
 if(inp.shoot&&shotCd<=0&&busy<=0&&!P.act&&!P.sit&&!deadT&&!gunW){
  if(P.inCar){msg(S.tools.gun?'Đổi sang súng để bắn từ trong xe':'Cần súng để bắn từ trong xe (mua ở trạm xăng)');shotCd=1.2}
  else if(P.jy>0)shotCd=.05;else{melee();shotCd=.56}}
 if(inp.shoot&&shotCd<=0&&busy<=0&&!P.act&&!P.sit&&!deadT&&gunW){
  const sg=curW()=='shotgun',ak=sg?'shell':'ammo';
  if(!(S.inv[ak]>0)){msg(sg?'Hết đạn súng săn! Mua ở trạm xăng hoặc chế bằng bàn thợ':'Hết đạn! Mua ở trạm xăng, chế bằng bàn thợ, hoặc đổi sang dao');shotCd=.8}
  else{const y=(P.inCar?hAt(C.x,C.z)+2.2:hAt(P.x,P.z)+1.25);const a=sg?fireShotgun(fx(),y,fz(),P.inCar?C.a:P.a):shootFrom(pl,fx(),y,fz(),P.inCar?C.a:P.a,32,34,.8);
   if(!P.inCar){P.a=a;aimT=.45;showItem(pl,sg?'shotgun':'gun');gunT=1.6;shootAnim(pl)}S.inv[ak]--;shotCd=sg?.95:.32;flashT=sg?.1:.06;snd(sg?.3:.14,sg?.9:.55,sg?1400:2600);shake=Math.max(shake,sg?.18:.06)}
 }
 if(!P.act&&!P.inCar){const w=handItem();if(pl.it[w]&&!pl.it[w].visible)showItem(pl,w)}
 // action
 actCd-=dt;const tg=target();curTg=tg;
 if(inp.act&&actCd<=0&&busy<=0&&!(P.jy>0)){actCd=.3;doAct(tg);if(P.inCar||(tg&&tg.kind))inp.act=0}
 // player model
 const py=hAt(P.x,P.z);
 if(!P.inCar){const hideP=busy>0&&wcKind=='wc';pl.g.visible=!hideP;pl.g.position.set(P.x,py+(P.jy||0),P.z);pl.g.rotation.y=P.a;
  if(!pl.one&&!deadT){if(P.jy>0)loopA(pl,'Jump_Idle',1,.12);else if(P.sit)loopA(pl,'Sit_Floor_Idle');else if(P.spd>5.5)loopA(pl,'Running_A',clamp(P.spd/4.6,.8,1.6));else if(P.spd>.3)loopA(pl,'Walking_A',clamp(P.spd/2.3,.6,1.7));else loopA(pl,'Idle')}
  updChar(pl,dt)}else pl.g.visible=false;
 // companion
 if(comp){const c=comp.c;c.g.visible=!P.inCar;
  if(P.inCar){comp.x=C.x;comp.z=C.z;comp.hp=Math.min(100,comp.hp+dt*2)}
  else{const tx=P.x-Math.sin(P.a)*2.4,tz2=P.z-Math.cos(P.a)*2.4,d=dist(comp.x,comp.z,tx,tz2);let cs=0;if(d>1.2){cs=Math.min(P.running?7.5:4.2,d*1.6);comp.x+=(tx-comp.x)/d*cs*dt;comp.z+=(tz2-comp.z)/d*cs*dt;comp.a+=angd(Math.atan2(tx-comp.x,tz2-comp.z),comp.a)*Math.min(1,dt*10)}if(d>40){comp.x=P.x-2;comp.z=P.z-2}collide(comp,.45);
   comp.cd-=dt;if(comp.cd<=0&&allZ().some(q=>q.st!='dead'&&dist(comp.x,comp.z,q.x,q.z)<20)){comp.cd=1.1;comp.a=shootFrom(c,comp.x,hAt(comp.x,comp.z)+1.25,comp.z,comp.a,20,25,.75);shootAnim(c);snd(.12,.35,2200)}
   c.g.position.set(comp.x,hAt(comp.x,comp.z),comp.z);c.g.rotation.y=comp.a;if(!c.one)cs>5.5?loopA(c,'Running_A',cs/4.6):cs>.3?loopA(c,'Walking_A',cs/2.3):loopA(c,'Idle');updChar(c,dt)}
  if(comp.hp<=0){msg(comp.name+' đã hy sinh...');removeChar(comp.c);comp=null}}
 // npcs
 for(const n of npcs){const c=n.c;
  if(n.kind=='wand'){const vis=!isN&&WX.type!='storm';c.g.visible=vis;if(!vis)continue;
   const d=dist(n.x,n.z,P.x,P.z);let sp=0;
   if(d>3.2||P.inCar){sp=1.4;n.p+=n.dir*sp*dt;if(n.p>n.hi||n.p<n.lo)n.dir*=-1;if(n.ax){n.x=n.p;n.z=n.lane}else{n.z=n.p;n.x=n.lane}n.a=n.ax?(n.dir>0?Math.PI/2:-Math.PI/2):(n.dir>0?0:Math.PI)}
   else n.a+=angd(Math.atan2(P.x-n.x,P.z-n.z),n.a)*Math.min(1,dt*6);
   if(dist(n.x,n.z,C.x,C.z)<2.8){const e={x:n.x,z:n.z};carPush(e,.4);n.x=e.x;n.z=e.z}
   if(!c.one)sp?loopA(c,'Walking_A',.65):loopA(c,'Idle')}
  else{if(dist(n.x,n.z,P.x,P.z)<7&&!P.inCar)n.a+=angd(Math.atan2(P.x-n.x,P.z-n.z),n.a)*Math.min(1,dt*5);n.emo-=dt;if(n.emo<=0&&!c.one){n.emo=5+R()*8;oneA(c,R()<.5?'Interact':'Idle_B',{dur:R()<.5?1.3:2})}if(!c.one)loopA(c,'Idle')}
  if(dist(n.x,n.z,fx(),fz())<90){c.g.position.set(n.x,hAt(n.x,n.z),n.z);c.g.rotation.y=n.a;updChar(c,dt)}}
 // zombies
 zsp-=dt;const storm=WX.type=='storm',cap=Math.min(mobile?16:26,isN?(4+S.day*2)*(bloodNight()?1.8:1):storm?3:0),alive=zs.filter(q=>q.st!='dead').length*(1+.6*nearPeers());
 if(alive<cap&&zsp<=0){zsp=isN?Math.max(bloodNight()?.5:1,2.6-S.day*.12)*(bloodNight()?.5:1):6;spawnZ()}
 const cs=Math.hypot(C.vx,C.vz);
 for(const q of zs){const c=q.c;
  if(q.st=='dead'){q.dt+=dt;if(q.dt>2.4)q.sink=(q.sink||0)+dt*.7;c.g.position.set(q.x,q.y-(q.sink||0),q.z);updChar(c,dt);continue}
  if(q.st=='rise'){updChar(c,dt);c.g.position.set(q.x,q.y,q.z);c.g.rotation.y=q.a;continue}
  let tx=P.inCar?C.x:P.x,tz=P.inCar?C.z:P.z,tgt='p';
  if(comp&&!P.inCar&&dist(q.x,q.z,comp.x,comp.z)<dist(q.x,q.z,tx,tz)){tx=comp.x;tz=comp.z;tgt='c'}
  const zp=zPeer(q.x,q.z);if(zp&&zp[3]<dist(q.x,q.z,tx,tz)){tx=zp[1];tz=zp[2];tgt='r';q.rp=zp[0]}
  let dx=tx-q.x,dz=tz-q.z;const d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;
  for(const f of fires){const fd=dist(q.x,q.z,f.x,f.z);if(fd<9){dx+=(q.x-f.x)/fd*2;dz+=(q.z-f.z)/fd*2}}
  const m=Math.hypot(dx,dz)||1,reach=(P.inCar&&tgt=='p')||(tgt=='r'&&q.rp.s.in)?3:q.brute?2.1:1.35;
  q.a+=angd(Math.atan2(dx,dz),q.a)*Math.min(1,dt*6);q.cd-=dt;
  if(q.st=='walk'){if(d>reach*.85){q.x+=dx/m*q.sp*dt;q.z+=dz/m*q.sp*dt}
   if(!c.one)q.run?loopA(c,'Running_A',q.sp/4.6):loopA(c,'Walking_D_Skeletons',q.sp/1.5);
   if(d<reach&&q.cd<=0){q.st='atk';q.cd=1.5;oneA(c,R()<.5?'Unarmed_Melee_Attack_Punch_A':'Unarmed_Melee_Attack_Punch_B',{dur:1,hitAt:.5,onHit:()=>{if(q.st=='dead')return;if(tgt=='r'){const rp=q.rp;if(rp&&rp.s&&NET.peers.has(rp.id)){const[rx,rz]=peerPos(rp);if(dist(q.x,q.z,rx,rz)<=reach+.9){netSend({t:'dmg',to:rp.id,n:r2((7+S.day*.7)*(q.brute?2.5:1))});snd(.12,.3,700)}}return}const dd=dist(q.x,q.z,tgt=='c'&&comp?comp.x:P.inCar?C.x:P.x,tgt=='c'&&comp?comp.z:P.inCar?C.z:P.z);if(dd>reach+.9)return;
     if(tgt=='c'&&comp){comp.hp-=8}else if(P.inCar){C.hp-=(S.furn.armor?2.5:6)*(q.brute?2:1);shake=.15}else{S.hp-=(7+S.day*.7)*(q.brute?2.5:1)*(S.tools.jacket?.7:1);hurtT=.5;shake=.2;if(busy>0){busy=0;$('prog').classList.add('hide');msg('Bị tấn công! Chạy đi!');standUp()}if(!P.act&&!P.sit&&!pl.one)oneA(pl,'Hit_A',{dur:.35})}snd(.12,.3,700)},onEnd:()=>{if(q.st=='atk')q.st='walk'}})}}
  if(P.sit&&tgt=='p'&&d<6){standUp();msg('Zombie! Đứng dậy!')}
  collide(q,.4);if(!P.inCar)carPush(q,.4);
  if(cs>6&&dist(q.x,q.z,C.x,C.z)<2.7){q.x+=C.vx*.15;q.z+=C.vz*.15;C.hp-=S.furn.armor?.5:2;snd(.15,.4,500);hurtZ(q,cs*5,C.vx/cs,C.vz/cs)}
  if(!isN&&!storm&&!inBld(q.x,q.z)){q.hp-=dt*14;if(R()<.25)puff(q.x,q.y+1.8,q.z,'#555',1,1);if(q.hp<=0)killZ(q)}
  q.y=hAt(q.x,q.z);c.g.position.set(q.x,q.y,q.z);c.g.rotation.y=q.a;updChar(c,dt)}
 if(cs>6)for(const q of NET.rzl)if(q.st!='dead'&&q.hitCd<=0&&dist(q.x,q.z,C.x,C.z)<2.7){q.hitCd=.5;C.hp-=S.furn.armor?.5:2;snd(.15,.4,500);hurtZ(q,cs*5,C.vx/cs,C.vz/cs)}
 for(let i=0;i<zs.length;i++)for(let j=i+1;j<zs.length;j++){const a=zs[i],b=zs[j];if(a.st=='dead'||b.st=='dead')continue;const d=dist(a.x,a.z,b.x,b.z);if(d<.9&&d>0){const p=(.9-d)/2,nx=(a.x-b.x)/d,nz=(a.z-b.z)/d;a.x+=nx*p;a.z+=nz*p;b.x-=nx*p;b.z-=nz*p}}
 const ox=fx(),oz=fz();zs=zs.filter(q=>{if((q.st=='dead'&&q.dt>4.2)||dist(q.x,q.z,ox,oz)>130){removeChar(q.c);return false}return true});
 // world bits
 updExtra(dt,isN);updParts(dt);updFalls(dt);
 const tn=performance.now()/1000;
 drops=drops.filter(o=>{o.l-=dt;o.m.rotation.y+=dt*3;o.m.position.y=o.y+.5+Math.sin(tn*3+o.x)*.12;if(dist(o.x,o.z,fx(),fz())<(P.inCar?3.2:1.7)){if(o.k=='money')S.money+=o.n;else add(o.k,o.n);ftext(o.k=='money'?'+$'+o.n:'+'+o.n+' '+ITEMS[o.k].n,o.x,o.y+1.4,o.z,o.k=='money'?'#ffd84a':'#e8e8e8');snd(.05,.15,3000);scene.remove(o.m);return false}if(o.l<=0){scene.remove(o.m);return false}return true});
 for(const f of fires){f.life-=dt;f.fl.scale.set(1+Math.sin(tn*12+f.x)*.15,1+Math.sin(tn*9)*.2,1);if(R()<dt*6)sp1(f.x+(R()-.5)*.3,f.y+1,f.z+(R()-.5)*.3,(R()-.5)*.3,.6,(R()-.5)*.3,'#6a6a6a',1.4,.18,'dust')}
 fires=fires.filter(f=>{if(f.life>0)return true;scene.remove(f.m);scene.remove(f.gl);glows.splice(glows.indexOf(f.gl),1);return false});
 for(const o of objs){if(o.gone>0){o.gone-=dt;if(o.gone<=0){o.gone=0;o.hp=o.max;refresh(o)}}if(o.shk){o.shk=Math.max(0,o.shk-dt);refresh(o)}}
 flashT-=dt;hurtT-=dt;shake=Math.max(0,shake-dt);drag.t-=dt;
 hudT-=dt;if(hudT<=0){hudT=.15;hud(tg)}
 saveT-=dt;if(saveT<=0){saveT=10;save()}
 if(S.hp<=0&&!deadT){deadT=1e-3;P.act='dead';oneA(pl,'Death_A',{hold:true,dur:1.1});snd(.6,.5,300)}
}
function bar(id,v,mx){$(id).firstElementChild.style.width=clamp(v/mx*100,0,100)+'%'}
function hud(tg){
 bar('bhp',S.hp,100);bar('bfood',S.food,100);bar('bwater',S.water,100);bar('ben',S.energy,100);bar('bpee',S.pee,100);bar('bfuel',C.fuel,60);bar('bcar',Math.max(0,C.hp),carMax());
 $('bpee').style.setProperty('--c',S.pee>=80?'#e0483a':'#c9a227');
 $('info').innerHTML=`Ngày ${S.day} · ${fmtT(S.time)}<br>${WNAME[WX.type]}<br><b>$${S.money}</b> · ${curW()=='shotgun'?'Súng săn '+(S.inv.shell||0):curW()=='gun'?'Đạn '+(S.inv.ammo||0):WPN_N[handItem()]}${bloodNight()?'<br><b style="color:#ff5a4a">Trăng máu</b>':''}${comp?`<br>${comp.name}: ${comp.hp|0} máu`:''}${NET.on?`<br><b>Phòng ${NET.room}</b> · ${NET.peers.size+1} người`:NET.want?'<br>Đang kết nối…':''}`;
 const ba=$('bAct');ba.textContent=P.inCar?'Nhà xe':P.act=='fish'?'Thu cần':tg?(tg.kind?'Nói chuyện':labelOf(tg)):'Hành động';ba.classList.toggle('off',!P.inCar&&!tg&&P.act!='fish');
 const bc=$('bCar');bc.textContent=P.inCar?'Xuống xe':'Lên xe';bc.classList.toggle('off',!P.inCar&&dist(P.x,P.z,C.x,C.z)>5);
 $('bRun').classList.toggle('on',!!P.run||!!P.running);$('bJump').classList.toggle('off',P.inCar);const bw=$('bWpn');bw.classList.toggle('hide',!S.tools.gun&&!S.tools.shotgun);bw.textContent=curW()=='gun'?'Súng':curW()=='shotgun'?'Săn':S.tools.bat?'Gậy':'Dao';$('bShoot').textContent=P.inCar||curW()!='knife'?'Bắn':'Chém';$('bSit').classList.toggle('on',!!P.sit);$('bRun').classList.toggle('off',P.inCar);$('bSit').classList.toggle('off',P.inCar);
 $('bWC').classList.toggle('hide',!(S.pee>=35&&busy<=0&&wcSpot()));
}
function tbar(){const b=$('tbar'),o=curTg;if(!o||P.inCar||!o.max||o.max<2||o.gone){b.classList.add('hide');return}
 _v.set(o.x,(o.y||0)+(o.t=='tree'?4.2*o.sc:1.8*o.sc),o.z).project(camera);if(_v.z>1){b.classList.add('hide');return}
 b.classList.remove('hide');b.style.transform=`translate(${(_v.x*.5+.5)*W-30}px,${(-_v.y*.5+.5)*H}px)`;b.firstElementChild.style.width=Math.max(0,o.hp/o.max*100)+'%'}
function minimap(){
 const g=$('mm').getContext('2d'),s=208/WS;g.fillStyle='#3f5530';g.fillRect(0,0,208,208);
 g.fillStyle='#55555a';for(let k=0;k<=4;k++){g.fillRect(k*RD*s-2,0,4,208);g.fillRect(0,k*RD*s-2,208,4)}
 g.fillStyle='#4a8fc0';for(const p of ponds){g.beginPath();g.arc(p.x*s,p.z*s,Math.max(2,p.r*s),0,6.28);g.fill()}
 g.fillStyle='#c8b8a0';for(const b of blds)g.fillRect((b.x-b.hx)*s,(b.z-b.hz)*s,b.hx*2*s,b.hz*2*s);
 g.fillStyle='#8a5ab8';for(const y of yards){g.beginPath();g.arc(y.x*s,y.z*s,5,0,6.28);g.fill()}
 g.fillStyle='#ff7a1a';for(const t of stations)g.fillRect(t.x*s-5,t.z*s-5,10,10);
 g.fillStyle='#fff';for(const n of npcs)if(n.c.g.visible)g.fillRect(n.x*s-1.5,n.z*s-1.5,3,3);
 g.fillStyle='#e8d4a8';for(const a of anims)if(a.st!='dead')g.fillRect(a.x*s-1,a.z*s-1,2,2);
 if(AD){const on=(performance.now()/400|0)%2;g.fillStyle=on?'#ff3a2a':'#ffd23a';g.fillRect(AD.x*s-4,AD.z*s-4,8,8)}
 for(const t of S.traps||[]){g.fillStyle='#b8bec4';g.fillRect(t.x*s-1,t.z*s-1,2,2)}
 g.fillStyle='#ff4a3a';for(const q of zs)if(q.st!='dead')g.fillRect(q.x*s-1.5,q.z*s-1.5,3,3);
 for(const q of NET.rzl)if(q.st!='dead'){g.fillStyle='#ff4a3a';g.fillRect(q.x*s-1.5,q.z*s-1.5,3,3)}
 for(const p of NET.peers.values())if(p.init){g.fillStyle='#c8c2b2';g.save();g.translate(p.cx*s,p.cz*s);g.rotate(-p.ca);g.fillRect(-3,-5,6,10);g.restore();if(!p.s.in&&p.s.an!='d'){g.fillStyle='#ffd23a';g.beginPath();g.arc(p.x*s,p.z*s,3.5,0,6.28);g.fill()}}
 g.save();g.translate(C.x*s,C.z*s);g.rotate(-C.a);g.fillStyle='#f4efe4';g.fillRect(-3.5,-6,7,12);g.restore();
 if(comp&&!P.inCar){g.fillStyle='#6fd68a';g.beginPath();g.arc(comp.x*s,comp.z*s,3,0,6.28);g.fill()}
 if(!P.inCar){g.fillStyle='#5ab0ff';g.beginPath();g.arc(P.x*s,P.z*s,4,0,6.28);g.fill()}
}


/* ---------- military vehicles from the army-base airdrop: tank, fighter jet, small plane ----------
   Each player owns the ones they won (kept in the save as S.mvs). Others see them only while driven. */
const MVK=['tank','jet','plane'];
const MVT={tank:{n:'Xe tăng',hl:'Giáp xe tăng',hp:900,fuel:150,spd:11,acc:4.5,turn:1,len:7,w:3.6,cam:[14,5.5],burn:.12},
 jet:{n:'Máy bay chiến đấu',hl:'Thân máy bay',hp:320,fuel:120,vTO:26,cruise:55,acc:11,tturn:.8,turn:.85,climb:16,len:12,w:9.6,cam:[22,6.5],burn:.35,fly:1},
 plane:{n:'Máy bay nhỏ',hl:'Thân máy bay',hp:180,fuel:80,vTO:15,cruise:30,acc:6,tturn:1.1,turn:1.05,climb:8,len:7.6,w:10.6,cam:[16,5],burn:.18,fly:1}};
Object.assign(ITEMS,{tshell:{n:'Đạn pháo xe tăng'},rocket:{n:'Tên lửa'}});Object.assign(ICO,{tshell:'🧨',rocket:'🚀'});
LOOT.mammo.push(['tshell',.15,2,4]);LOOT.heli.push(['rocket',.1,2,3]);
const mvMeshes=new Map();

/* models: one merged mesh per moving part */
const bxg=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z),cyg=(r1,r2,l,x,y,z,ax='x',seg=10)=>{const g=new T.CylinderGeometry(r1,r2,l,seg);if(ax=='x')g.rotateX(Math.PI/2);else if(ax=='z')g.rotateZ(Math.PI/2);return g.translate(x,y,z)};
function mvMesh(k){const o=mvBuild(k);o.k=k;scene.add(o.root);return o}

/* the vehicles I own */
const mvT=V=>MVT[V.k];
function mvPlace(V,m,t){const r=m.root;
 if(V.k=='tank'||!V.air){const L=V.k=='tank'?2.1:V.k=='jet'?3:2.2;placeVan(r,V.x,V.z,V.a,L);if(V.k!='tank')r.position.y=V.y=Math.max(hAt(V.x,V.z),WL);else V.y=r.position.y;_e2.setFromQuaternion(r.quaternion,'YXZ');V.p=_e2.x;V.r=_e2.z}
 else{r.position.set(V.x,V.y,V.z);r.rotation.set(V.p,V.a,V.r,'YXZ')}
 if(m.tur){m.tur.rotation.y=V.tur||0;m.bar.position.z=1.6-(V.rk||0)}
 if(m.gear)m.gear.visible=!V.air||V.y-Math.max(hAt(V.x,V.z),WL)<6;
 if(m.prop)m.prop.rotation.z+=(P.mv===V&&V.f>0?(V.air?40:12+Math.abs(V.v)*2):0)*(t||0);
 if(m.glow){m.glow.visible=P.mv===V&&V.f>0;m.glow.scale.setScalar(.7+Math.min(1,Math.abs(V.v)/50)*.6)}}
function buildMV(){for(const m of mvMeshes.values())scene.remove(m.root);mvMeshes.clear();if(MD){scene.remove(MD.g);MD=null}if(cargo){scene.remove(cargo.m.root);cargo=null}S.mvs=(S.mvs||[]).filter(V=>V&&MVT[V.k]&&isFinite(V.x)&&isFinite(V.z)&&V.hp>0);
 for(const V of S.mvs){V.air=false;V.v=V.vy=0;V.tur=V.tur||0;if(hAt(V.x,V.z)<WL-.3){V.x=1384;V.z=1640}const m=mvMesh(V.k);mvMeshes.set(V,m);mvPlace(V,m,0)}}
function mvGive(k,x,z){S.mvs=S.mvs||[];const old=S.mvs.find(V=>V.k==k);if(old){if(P.mv===old)return null;const m=mvMeshes.get(old);if(m)scene.remove(m.root);mvMeshes.delete(old);S.mvs=S.mvs.filter(V=>V!==old)}
 const T_=MVT[k],V={k,x,z,y:hAt(x,z),a:Math.PI/2,p:0,r:0,v:0,vy:0,hp:T_.hp,f:T_.fuel,air:false,tur:0};S.mvs.push(V);const m=mvMesh(k);mvMeshes.set(V,m);mvPlace(V,m,0);
 if(k=='tank')add('tshell',12);else if(k=='jet'){add('rocket',8);add('mgammo',150)}return{V,old:!!old}}
function nearMV(){if(P.inCar||P.boat||P.mv||!S||!S.mvs)return null;let best=null,bd=1e9;for(const V of S.mvs){const T_=mvT(V),d=dist(P.x,P.z,V.x,V.z);if(d<T_.len/2+2.5&&d<bd){bd=d;best=V}}return best}
const mvEnterLabel=V=>V.k=='tank'?'Lên xe tăng':'Lên máy bay';
function enterMV(V){if(P.sit)standUp();P.act=null;pl.one=null;P.mv=V;P.run=false;snd(.2,.4,300);
 msg(V.k=='tank'?'Lái xe tăng: bấm "Bắn" để bắn pháo (kéo camera để xoay tháp pháo)':V.k=='jet'?'Máy bay chiến đấu: tăng tốc trên đường thẳng để cất cánh. Lên/xuống = bay lên/hạ thấp, trái/phải = rẽ. "Bắn" = súng máy, "Tên lửa" = phóng tên lửa':'Máy bay nhỏ: tăng tốc trên đường thẳng để cất cánh. Lên/xuống = bay lên/hạ thấp, trái/phải = rẽ. Hạ thấp sát đất để hạ cánh')}
function leaveMV(){const V=P.mv;if(!V)return;if(V.air){msg('Đang bay! Hạ cánh rồi mới ra ngoài được');return}if(Math.abs(V.v)>3){msg('Dừng lại đã!');return}
 const s=mvT(V).w/2+1.4;P.mv=null;P.x=V.x+Math.cos(V.a)*s;P.z=V.z-Math.sin(V.a)*s;P.a=V.a;V.v=0;snd(.15,.3,500)}
function mvHurt(V,n){if(!V||V.hp<=0)return;V.hp-=n;if(V.hp<=0)mvWreck(V)}
function mvWreck(V){V.hp=0;const m=mvMeshes.get(V);if(m)scene.remove(m.root);mvMeshes.delete(V);S.mvs=S.mvs.filter(o=>o!==V);
 msg(mvT(V).n+' đã bị phá hủy!');boom(V.x,V.z,7,140);if(P.mv===V){P.mv=null;P.x=V.x+2;P.z=V.z;S.hp-=V.air?45:20;hurtT=1}}
function mvBlast(x,z,r,dmg){for(const V of(S&&S.mvs)||[]){const d=dist(x,z,V.x,V.z)-mvT(V).len/3;if(d<r&&(!V.air||V.y-hAt(V.x,V.z)<r))mvHurt(V,dmg*(V.k=='tank'?.25:.5)*(1-Math.max(0,d)/r))}}
// keep people, zombies and animals out of parked or moving vehicles
function mvPush(e,rad){for(const V of(S&&S.mvs)||[]){if(V.air&&V.y-hAt(V.x,V.z)>2)continue;const T_=mvT(V),c=Math.cos(V.a),s=Math.sin(V.a),dx=e.x-V.x,dz=e.z-V.z,lx=dx*c-dz*s,lz=dx*s+dz*c,hw=(V.k=='tank'?T_.w/2:.9)+rad,hl=T_.len/2+rad;
 if(Math.abs(lx)<hw&&Math.abs(lz)<hl){const px=hw-Math.abs(lx),pz=hl-Math.abs(lz);let nx=lx,nz=lz;if(px<pz)nx=Math.sign(lx||1)*hw;else nz=Math.sign(lz||1)*hl;e.x=V.x+nx*c+nz*s;e.z=V.z-nx*s+nz*c}}}
function projHit(p){if(p.k=='mortar')return false;const gy=hAt(p.x,p.z);if(p.y-gy>3)return false;for(const q of allT())if(q.st!='dead'&&!(q.animal&&!q.d.agg)&&dist(p.x,p.z,q.x,q.z)<1.2)return true;
 let hit=false;near(p.x,p.z,o=>{if(!hit&&o.t=='box'&&Math.abs(p.x-o.x)<o.hx&&Math.abs(p.z-o.z)<o.hz)hit=true});return hit}

/* driving and flying */
let mvBump=0;
function mvUpdate(dt,kb,mx,my,wdx,wdz){const V=P.mv,T_=mvT(V);mvBump-=dt;
 if(V.k=='tank'||!V.air){
  let[th,st]=driveIn(kb,wdx,wdz,V.a,V.v);if(V.f<=0){th=0;if(!mvUpdate.nf){mvUpdate.nf=1;msg('Hết xăng! Dùng can xăng (Túi đồ)');setTimeout(()=>mvUpdate.nf=0,5000)}}
  const top=V.k=='tank'?T_.spd:T_.vTO*1.3,acc=T_.acc;
  if(th)V.v+=th*acc*dt*(th<0&&V.v>0?1.6:1);V.v-=V.v*(th?.15:V.k=='tank'?1.4:.5)*dt;V.v=clamp(V.v,-4,top);
  if(V.k=='tank')V.a+=st*T_.turn*dt*(V.v<-.5?-1:1);else V.a+=st*T_.tturn*dt*Math.min(1,Math.abs(V.v)/4)*(V.v<0?-1:1);
  const nx=clamp(V.x+Math.sin(V.a)*V.v*dt,6,WS-6),nz=clamp(V.z+Math.cos(V.a)*V.v*dt,6,WS-6);
  if(hAt(nx,nz)<WL-(V.k=='tank'?.9:.2)){if(Math.abs(V.v)>2)msg(V.k=='tank'?'Nước sâu quá, xe tăng không qua được':'Không chạy xuống nước được');V.v=0}
  else{V.x=nx;V.z=nz;const ox=V.x,oz=V.z;collide(V,V.k=='tank'?2:1.2);const hit=dist(ox,oz,V.x,V.z);if(hit>.01){if(Math.abs(V.v)>8&&mvBump<=0&&V.k!='tank'){mvBump=.6;mvHurt(V,Math.abs(V.v)*1.5);shake=.4;snd(.2,.5,160);msg('Đâm phải vật cản!')}V.v*=V.k=='tank'?.6:.3}}
  V.f=Math.max(0,V.f-dt*T_.burn*(th?1:.2));
  if(V.k!='tank'&&V.v>=T_.vTO&&th>0){V.air=true;V.vy=T_.climb*.45;msg('Cất cánh! Lên = bay cao, xuống = hạ thấp, trái/phải = rẽ');snd(.5,.4,220)}
  if(V.k=='tank'){V.tur=(V.tur||0)+clamp(angd(camYaw-V.a,V.tur||0),-1.4*dt,1.4*dt);V.rk=Math.max(0,(V.rk||0)-dt*1.2)}
  // crush what is under the tracks or wheels
  const sp=Math.abs(V.v),tN=performance.now()/1000;if(sp>(V.k=='tank'?1:6))for(const q of allT()){if(q.st=='dead'||q.sea||(q.mvT||0)>tN)continue;const c=Math.cos(V.a),s=Math.sin(V.a),dx=q.x-V.x,dz=q.z-V.z;
   if(Math.abs(dx*c-dz*s)<(V.k=='tank'?T_.w/2+.5:1.2)&&Math.abs(dx*s+dz*c)<T_.len/2+.5){q.mvT=tN+.5;hurtZ(q,V.k=='tank'?400:sp*5,Math.sin(V.a)*2,Math.cos(V.a)*2);if(V.k!='tank')mvHurt(V,3);snd(.12,.4,400)}}
 }else{
  // arcade flight: up/down climbs or dives, left/right turns, speed holds at cruise
  const st=clamp(-mx,-1,1),cy=V.f>0?clamp(-my,-1,1):Math.min(0,-my)-.5;
  V.r+=(-st*.62-V.r)*Math.min(1,dt*3);V.a+=st*T_.turn*dt;
  V.vy+=((V.f>0?cy*T_.climb:-T_.climb*.6)-V.vy)*Math.min(1,dt*1.6);
  {const a0=V.y-Math.max(hAt(V.x,V.z),WL);if(a0<10&&V.vy<0)V.vy=Math.max(V.vy,-(1.2+a0*.6))}   // flare near the ground so a held 'down' still lands softly
  V.v+=(T_.cruise*(1+(cy<0?.25:0)-(cy>0?.12:0))*(V.f>0?1:.7)-V.v)*Math.min(1,dt*.5);
  const ox=V.x,oz=V.z;V.x+=Math.sin(V.a)*V.v*dt;V.z+=Math.cos(V.a)*V.v*dt;V.y+=V.vy*dt;
  if(V.x<15||V.z<15||V.x>WS-15||V.z>WS-15){V.x=clamp(V.x,15,WS-15);V.z=clamp(V.z,15,WS-15);V.a+=clamp(angd(Math.atan2(WS/2-V.x,WS/2-V.z),V.a),-dt*1.5,dt*1.5);if(!mvUpdate.edge){mvUpdate.edge=1;msg('Ra rìa bản đồ, máy bay tự quay lại');setTimeout(()=>mvUpdate.edge=0,5000)}}
  const gy=hAt(V.x,V.z),wet=gy<WL-.2,g=Math.max(gy,WL),alt=V.y-g;
  if(V.y>g+160){V.y=g+160;V.vy=Math.min(V.vy,0)}
  V.p=-Math.atan2(V.vy,Math.max(V.v,1))*.9;
  V.f=Math.max(0,V.f-dt*T_.burn);if(V.f<=0&&!mvUpdate.nf){mvUpdate.nf=1;msg('Hết xăng! Máy bay đang lượn xuống, tìm chỗ hạ cánh');setTimeout(()=>mvUpdate.nf=0,6000)}
  // trees and buildings
  // walls, fences, buildings and trees stop the plane: it is put back where it was and glances off, the hit hurts once a second
  if(alt<12){let hit=null;near(V.x,V.z,o=>{if(hit)return;if(o.t=='box'&&!o.fur&&Math.abs(V.x-o.x)<o.hx+1&&Math.abs(V.z-o.z)<o.hz+1&&alt<(o.h||8)+.3)hit=o;else if(o.t=='tree'&&!o.gone&&alt<7&&dist(V.x,V.z,o.x,o.z)<o.r+1.5)hit=o});
   if(hit){V.x=ox;V.z=oz;const fx=Math.sin(V.a),fz=Math.cos(V.a);
    if(hit.t=='box'){const sx=Math.abs(V.x-hit.x)/(hit.hx+1)>=Math.abs(V.z-hit.z)/(hit.hz+1);V.a=sx?Math.atan2(-fx,fz):Math.atan2(fx,-fz)}else V.a=Math.atan2(-fx,-fz);
    V.v*=V.air?.6:.2;if(mvBump<=0){mvBump=1;mvHurt(V,18+V.v*.4);V.vy=Math.max(V.vy,V.air?6:0);shake=.6;snd(.3,.6,140);msg('Đâm phải vật cản!')}}}
  if(V.hp>0&&alt<=.05&&V.vy<=0){
   if(wet){mvHurt(V,9999);return}
   const hard=V.vy<-7||Math.abs(V.r)>.5;V.y=g;V.air=false;if(hard){mvHurt(V,Math.abs(V.vy)*14+20);shake=.8;snd(.4,.7,110);if(V.hp>0)msg('Hạ cánh mạnh quá, máy bay bị hỏng!')}else{msg('Hạ cánh. Bấm lùi để phanh');snd(.2,.3,260)}V.vy=0;V.r=0;V.p=0;V.v=Math.min(V.v,T_.vTO*1.2)}
 }
 if(V.hp<=0)return;const m=mvMeshes.get(V);if(m)mvPlace(V,m,dt)}

/* weapons */
function mvAim(x,z,a,max,cone){let best=null,bd=max;for(const q of allT()){if(q.st=='dead'||(q.animal&&!q.d.agg))continue;const d=dist(x,z,q.x,q.z);if(d>bd||d<3)continue;if(Math.abs(angd(Math.atan2(q.x-x,q.z-z),a))>cone)continue;bd=d;best=q}return best}
const mvShootLabel=()=>P.mv.k=='tank'?'Bắn pháo':P.mv.k=='jet'?'Súng máy':'Không súng';
function mvFire(){const V=P.mv;
 if(V.k=='plane'){msg('Máy bay nhỏ không có vũ khí');shotCd=1.5;return}
 if(V.k=='tank'){if(!(S.inv.tshell>0)){msg('Hết đạn pháo xe tăng! Lục thùng đạn hoặc hòm thính ở căn cứ');shotCd=1;return}
  const ta=V.a+(V.tur||0),q=mvAim(V.x,V.z,ta,80,.35);let tx=V.x+Math.sin(ta)*60,tz=V.z+Math.cos(ta)*60;if(q){tx=q.x;tz=q.z;V.tur=angd(Math.atan2(q.x-V.x,q.z-V.z),V.a)}
  const a2=V.a+V.tur,mx=V.x+Math.sin(a2)*5.6,mz=V.z+Math.cos(a2)*5.6,my=V.y+1.95,d=dist(mx,mz,tx,tz);
  launch('tank',mx,my,mz,tx,tz,.12+d/95,{dmg:230,r:6.5,g:4,ty:q?q.y+.9:Math.max(hAt(tx,tz),WL)});
  for(let i=0;i<10;i++)sp1(mx,my,mz,Math.sin(a2)*3+(R()-.5)*2,R()*1.5,Math.cos(a2)*3+(R()-.5)*2,R()<.4?'#ffb040':'#9a968c',.7,.25,'dust');
  S.inv.tshell--;shotCd=2.6;flashT=.15;V.rk=.45;snd(.6,1,70);snd(.2,.6,300);shake=Math.max(shake,.5);netEv({k:'s',p:0,x1:r2(mx),y1:r2(my),z1:r2(mz),x2:r2(mx+Math.sin(a2)),y2:r2(my),z2:r2(mz+Math.cos(a2))});return}
 if(!(S.inv.mgammo>0)){msg('Hết đạn súng máy!');shotCd=1;return}
 const q=mvAim(V.x,V.z,V.a,95,.5),ex=q?q.x:V.x+Math.sin(V.a)*70,ez=q?q.z:V.z+Math.cos(V.a)*70,ey=q?q.y+1:Math.max(hAt(ex,ez),WL);
 if(q&&R()<.8)hurtZ(q,16,Math.sin(V.a),Math.cos(V.a));else if(!q)sp1(ex,ey+.2,ez,0,2,0,'#b8a888',.4,.12,'dust');
 const sx=V.x+Math.sin(V.a)*5,sz=V.z+Math.cos(V.a)*5;shootFx(sx,V.y+1.1,sz,ex,ey,ez);netEv({k:'s',p:0,x1:r2(sx),y1:r2(V.y+1.1),z1:r2(sz),x2:r2(ex),y2:r2(ey),z2:r2(ez)});
 S.inv.mgammo--;shotCd=.075;flashT=.03;snd(.05,.35,1500);shake=Math.max(shake,.04)}
const mvActLabel=()=>P.mv.k=='jet'?'Tên lửa '+(S.inv.rocket||0):P.mv.k=='tank'?'Đạn pháo '+(S.inv.tshell||0):P.mv.air?'Đang bay':'Máy bay nhỏ';
let rkSide=1;
function mvAct(){const V=P.mv;if(V.k!='jet'){msg(V.k=='tank'?'Xe tăng còn '+(S.inv.tshell||0)+' đạn pháo':'Máy bay nhỏ không có vũ khí');return}
 if(P.safe){msg('Vùng Xanh: cấm dùng vũ khí ở đây');return}
 if(!(S.inv.rocket>0)){msg('Hết tên lửa! Lục trực thăng hoặc hòm thính ở căn cứ');return}
 const zl=allT().filter(q=>q.st!='dead'&&!(q.animal&&!q.d.agg));let best=null,bs=-1;
 for(const q of zl){const d=dist(V.x,V.z,q.x,q.z);if(d<8||d>150||Math.abs(angd(Math.atan2(q.x-V.x,q.z-V.z),V.a))>.7)continue;let s=0;for(const o of zl)if(dist(q.x,q.z,o.x,o.z)<6)s++;s-=d/300;if(s>bs){bs=s;best=q}}
 const tx=best?best.x:V.x+Math.sin(V.a)*90,tz=best?best.z:V.z+Math.cos(V.a)*90;rkSide=-rkSide;
 const sx=V.x+Math.sin(V.a)*1.5+Math.cos(V.a)*2.7*rkSide,sz=V.z+Math.cos(V.a)*1.5-Math.sin(V.a)*2.7*rkSide,sy=V.y+.9,d=Math.hypot(tx-sx,tz-sz,sy-hAt(tx,tz));
 launch('rocket',sx,sy,sz,tx,tz,.1+d/90,{dmg:170,r:6.5,g:2,ty:best?best.y+.5:undefined});S.inv.rocket--;snd(.4,.5,240);snd(.15,.3,900)}
const mvInfo=()=>{const V=P.mv,T_=mvT(V);if(V.k=='tank')return'Xe tăng · Pháo '+(S.inv.tshell||0);const alt=Math.round(V.y-Math.max(hAt(V.x,V.z),WL));
 return T_.n+' · '+Math.round(Math.abs(V.v)*3.6)+' km/h'+(V.air?' · cao '+alt+' m':'')+(V.k=='jet'?'<br>Tên lửa '+(S.inv.rocket||0)+' · Đạn '+(S.inv.mgammo||0):'')};
function mvItem(V,k,it){const T_=mvT(V);if(it.car=='fuel'){if(V.f>=T_.fuel-1){msg('Bình xăng đã đầy');return false}V.f=Math.min(T_.fuel,V.f+25);msg('Đổ xăng '+T_.n.toLowerCase()+': +25 lít');return true}
 if(V.hp>=T_.hp-1){msg(T_.n+' còn nguyên vẹn');return false}const n=Math.round(Math.min(T_.hp-V.hp,Math.max(80,T_.hp*.3)));V.hp+=n;msg('Sửa '+T_.n.toLowerCase()+': +'+n);snd(.3,.3,500);return true}
const mvNet=()=>{const V=P.mv;return V?[MVK.indexOf(V.k),r2(V.x),r2(V.y),r2(V.z),r2(V.a),r2(V.p||0),r2(V.r||0),r2(V.tur||0)]:0};
// a peer's vehicle while they drive it
function peerMV(p,k){const m=p.s&&p.s.mv,ok=Array.isArray(m)&&MVK[m[0]]&&m.slice(1,8).every(n=>typeof n=='number'&&isFinite(n));
 if(!ok){if(p.mvm){scene.remove(p.mvm.root);p.mvm=null}return false}
 const kind=MVK[m[0]];if(!p.mvm||p.mvm.k!==kind){if(p.mvm)scene.remove(p.mvm.root);p.mvm=mvMesh(kind);p.mvq={x:m[1],y:m[2],z:m[3],a:m[4]}}
 const q=p.mvq;if(dist(q.x,q.z,m[1],m[3])>40){q.x=m[1];q.y=m[2];q.z=m[3];q.a=m[4]}else{q.x+=(m[1]-q.x)*k;q.y+=(m[2]-q.y)*k;q.z+=(m[3]-q.z)*k;q.a+=angd(m[4],q.a)*k}
 const M_=p.mvm;M_.root.visible=true;M_.root.position.set(q.x,q.y,q.z);M_.root.rotation.set(m[5],q.a,m[6],'YXZ');if(M_.tur)M_.tur.rotation.y=m[7];if(M_.prop)M_.prop.rotation.z+=.6;if(M_.gear)M_.gear.visible=q.y-Math.max(hAt(q.x,q.z),WL)<6;if(M_.glow)M_.glow.visible=true;return true}

/* ---------- the airdrop crate: one a day at a random hour, somewhere in the army base ---------- */
const MD_SPOTS=[[1384,1640],[1352,1742],[1420,1702],[1460,1622],[1372,1655],[1404,1652]];
let MD=null,mdPend=0;
function mdModel(){const g=new T.Group(),c=pmesh([[bxg(2.6,1.9,2.6,0,.95,0),'#55603c'],[bxg(2.7,.22,2.7,0,.12,0),'#3e472c'],[bxg(2.7,.22,2.7,0,1.8,0),'#3e472c'],[bxg(.22,1.9,2.7,0,.95,0),'#3e472c'],[bxg(2.7,1.9,.22,0,.95,0),'#3e472c'],
  [bxg(.04,.8,.8,1.32,1,0),'#e8e8e0'],[bxg(.8,.8,.04,0,1,1.32),'#e8e8e0']]);g.add(c);
 const ch=new T.Group();for(const s of[-1,1]){const can=new T.Mesh(new T.SphereGeometry(3,12,6,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:s<0?'#6a7a4a':'#e8e0c8',roughness:.8,side:T.DoubleSide}));can.scale.y=.55;can.position.set(s*2.6,9,0);ch.add(can);
  for(let i=0;i<5;i++){const a=i/5*6.28,l=new T.Mesh(new T.CylinderGeometry(.02,.02,8,3),STD('#dddddd'));l.position.set(s*1.3+Math.cos(a)*.8,5.3,Math.sin(a)*.8);l.rotation.z=-s*.33;ch.add(l)}}
 g.add(ch);scene.add(g);return{g,ch}}
// the transport plane that flies over before the crate falls
let cargo=null;
function cargoFly(x,z){if(cargo)scene.remove(cargo.m.root);const m=mvMesh('plane');m.root.scale.setScalar(3.2);cargo={m,x:x-260,z,t:0,y:Math.max(hAt(x,z),0)+130};snd(2.5,.3,90)}
function mdShow(d){const fresh=!MD||MD.id!==d.id;
 if(fresh){if(MD)scene.remove(MD.g);const{g,ch}=mdModel(),gy=hAt(d.x,d.z),age=Math.max(0,+d.age||0),h=Math.max(0,120-Math.max(0,age-4)*5.5);
  MD={t:'mdrop',id:d.id,x:d.x,z:d.z,k:d.k,y:gy,h,landed:h<=0,open:!!d.by,by:d.by,g,ch,max:1};g.position.set(d.x,gy+h,d.z);if(MD.landed)ch.visible=false;
  if(!MD.landed&&!MD.open){cargoFly(d.x,d.z);msg('Máy bay vận tải đang thả HÒM THÍNH QUÂN SỰ xuống căn cứ quân sự! Bên trong có xe tăng hoặc máy bay')}}
 if(d.by&&!MD.open){MD.open=true;MD.by=d.by;mdBreak();if(NET.on&&d.by!==NET.id&&d.name)msg(String(d.name).slice(0,14)+' đã mở hòm thính quân sự: '+MVT[d.k].n.toLowerCase()+'!')}
 if(d.by&&NET.on&&d.by===NET.id&&S.mdGot!==d.id){S.mdGot=d.id;mdGrant(d.k)}}
function mdBreak(){if(!MD)return;MD.g.visible=false;dust(MD.x,MD.y+1,MD.z,16,'#8a8a6a',3);snd(.3,.5,700)}
function mdGrant(k){const x=MD?MD.x:1384,z=MD?MD.z:1640,r=mvGive(k,x,z);if(!r){msg('Ra khỏi '+MVT[k].n.toLowerCase()+' cũ rồi mới nhận được chiếc mới');return}
 msg('HÒM THÍNH: bạn nhận được '+MVT[k].n.toUpperCase()+'!'+(r.old?' (thay chiếc cũ)':'')+' Đến gần bấm "'+mvEnterLabel(r.V)+'"');snd(.3,.6,900);snd(.2,.4,1400);ftext(MVT[k].n,x,hAt(x,z)+3,z,'#ffd84a')}
function mdOpen(){if(!MD||MD.open||!MD.landed)return;if(NET.on){if(mdPend>0)return;mdPend=3;netSend({t:'mdOpen',id:MD.id});return}
 MD.open=true;MD.by=-1;S.mdC.by=-1;mdBreak();mdGrant(MD.k)}
// offline: the client keeps its own daily schedule
function mdLocal(){const pl_=S.mdP;if(!pl_||pl_.day!==S.day)S.mdP={day:S.day,h:S.time<23?S.time+.3+R()*(23.5-S.time-.3):24};
 if(!S.mdP.done&&S.time>=S.mdP.h){S.mdP.done=1;const s=MD_SPOTS[R()*MD_SPOTS.length|0],q=R();S.mdC={id:S.day,x:s[0]+(R()-.5)*4,z:s[1]+(R()-.5)*4,k:q<.4?'plane':q<.75?'tank':'jet',t:S.day*24+S.time,by:0}}
 if(S.mdC&&(!MD||MD.id!==S.mdC.id))mdShow(Object.assign({},S.mdC,{age:Math.max(0,(S.day*24+S.time-S.mdC.t)*30)}))}
function updMV(dt){if(!S)return;mdPend-=dt;
 if(!NET.on)mdLocal();
 for(const[V,m]of mvMeshes)if(V!==P.mv)mvPlace(V,m,dt);
 if(cargo){cargo.t+=dt;cargo.x+=dt*42;const r=cargo.m.root;r.position.set(cargo.x,cargo.y,cargo.z);r.rotation.set(0,Math.PI/2,0);cargo.m.prop.rotation.z+=dt*30;if(cargo.t>13){scene.remove(r);cargo=null}}
 if(MD&&!MD.landed){MD.h=Math.max(0,MD.h-dt*5.5);const tn=performance.now()/1000;MD.g.rotation.z=Math.sin(tn*1.2)*.05;MD.g.position.y=MD.y+MD.h;
  if(MD.h<=0){MD.landed=true;MD.g.rotation.set(0,0,0);MD.ch.visible=false;dust(MD.x,MD.y+.2,MD.z,14,'#a89878',3);snd(.5,.6,160)}}
 if(MD&&MD.landed&&!MD.open&&R()<dt*12)sp1(MD.x+(R()-.5)*.5,MD.y+2.1,MD.z+(R()-.5)*.5,(R()-.5)*.6,1.8+R(),(R()-.5)*.6,R()<.7?'#4ac85a':'#8ae89a',3.4,.38,'dust')}

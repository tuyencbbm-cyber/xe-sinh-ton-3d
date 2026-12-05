
/* ---------- army-base weapons: mortar, Gatling gun, grenades, flashbangs, mines, C4 ---------- */
// rare guns: only from the base's crates, never sold
GUNS.gatling={n:'Súng máy Gatling',am:'mgammo',cd:.055,dmg:13,rng:34,acc:.72,sv:[.05,.34,1700],sh:.05,fl:.03,gift:150,rare:1,d:'6 nòng quay xả đạn cực nhanh, dùng đạn súng máy. Nặng nên đi chậm hơn'};
GUNS.mortar={n:'Súng cối',am:'mshell',cd:2.4,mo:1,dmg:140,rng:65,acc:1,sv:[.45,.8,150],sh:.28,fl:.12,gift:4,rare:1,d:'Bắn đạn nổ theo đường cầu vồng vào đám zombie cách 10–65 m, nổ lan 7 m'};
GUNK.push('gatling','mortar');WPN_N.gatling=GUNS.gatling.n;WPN_N.mortar=GUNS.mortar.n;
// thrown or placed explosives: r = blast radius, dmg at the centre
const XPL={grenade:{r:6,dmg:115,fuse:2},stun:{r:11,fuse:1.6},mine:{r:5,dmg:170},c4:{r:8,dmg:280}};
Object.assign(ITEMS,{mshell:{n:'Đạn cối'},grenade:{n:'Lựu đạn',v:'Ném',place:1,x:'Ném xa 14 m, 2 giây sau nổ lan 6 m (phím G)'},stun:{n:'Pháo choáng',v:'Ném',place:1,x:'Chớp sáng làm zombie trong 11 m đứng sững 6 giây (phím H)'},
 mine:{n:'Mìn',v:'Đặt mìn',place:1,x:'Chôn trước mặt, zombie dẫm phải là nổ. Mìn của bạn không nổ khi bạn đi qua'},c4:{n:'Khối C4',v:'Gắn C4',place:1,x:'Gắn xuống đất, bấm "Kích nổ" (phím X) để nổ cực mạnh 8 m'}});
Object.assign(ICO,{gatling:'🔫',mortar:'🎯',mshell:'🚀',grenade:'💣',stun:'💥',mine:'⚠️',c4:'🧨'});
// the base's crates: the two heavy guns stay rare
LOOT.marms.push(['gatling',.04],['mortar',.04],['mshell',.15,2,4],['grenade',.35,1,2],['stun',.25,1,2],['mine',.2,1,2],['c4',.12,1,1]);
LOOT.mammo.push(['mshell',.12,2,4],['grenade',.2,1,2]);
LOOT.mlocker.push(['grenade',.12,1,1],['stun',.12,1,1]);
LOOT.mtruck.push(['mine',.15,1,2],['c4',.06,1,1]);
LOOT.heli.push(['gatling',.03],['grenade',.15,1,2],['c4',.08,1,1]);

/* hand models */
{const gm=(c,o={})=>STD(c,Object.assign({metalness:.55,roughness:.35},o)),
  RB=(w,h,d,x,y,z,m,g,rx=0)=>{const b=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(w,h,d)*.2),m);b.position.set(x,y,z);b.rotation.x=rx;g.add(b);return b},
  CY=(r,l,x,y,z,m,g,r2=r)=>{const b=new T.Mesh(new T.CylinderGeometry(r,r2,l,10).rotateX(Math.PI/2),m);b.position.set(x,y,z);g.add(b);return b},
  fin=g=>{g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.rotation.set(-.35,1.89,0,"YXZ");return g};
 ITEMG.gatling=()=>{const g=new T.Group(),m=gm('#2c2f34'),k=gm('#16181c'),o=gm('#4a5236',{metalness:.15,roughness:.75});
  RB(.17,.19,.42,0,.18,.02,o,g);RB(.06,.26,.08,0,0,.1,k,g,.15);RB(.05,.2,.07,0,.04,-.18,k,g,-.4);RB(.03,.07,.24,0,.32,.04,k,g);RB(.13,.15,.17,.15,.13,0,o,g);
  const sp=new T.Group();sp.position.set(0,.19,.24);for(let i=0;i<6;i++){const a=i/6*6.283;CY(.016,.66,Math.cos(a)*.05,Math.sin(a)*.05,.33,k,sp)}
  for(const z of[.06,.4,.64])CY(.075,.035,0,0,z,m,sp);g.add(sp);g.userData.spin=sp;return fin(g)};
 ITEMG.mortar=()=>{const g=new T.Group(),k=gm('#3e4c34',{metalness:.3,roughness:.6}),d=gm('#1c1e22');
  CY(.055,.9,0,.24,.3,k,g,.06);CY(.068,.05,0,.24,.74,d,g);RB(.26,.04,.24,0,.2,-.18,d,g,1.2);RB(.04,.08,.05,0,.32,.2,d,g);
  for(const s of[-1,1]){const l=new T.Mesh(new T.CylinderGeometry(.012,.012,.42,5),d);l.position.set(s*.12,.06,.42);l.rotation.set(.5,0,s*.45);g.add(l)}return fin(g)};
 ITEMG.grenade=()=>{const g=new T.Group(),o=gm('#4c5a34',{metalness:.2,roughness:.6}),k=gm('#9aa0a6');
  const b=new T.Mesh(new T.SphereGeometry(.075,10,8).scale(1,1.25,1),o);b.position.y=.06;g.add(b);RB(.03,.05,.03,0,.16,0,k,g);RB(.015,.12,.03,.035,.11,0,k,g);return g};}
const XG={mortar:new T.CylinderGeometry(.06,.05,.42,8).rotateX(Math.PI/2),tank:new T.CylinderGeometry(.08,.07,.6,8).rotateX(Math.PI/2),rocket:new T.CylinderGeometry(.09,.09,1.1,8).rotateX(Math.PI/2),grenade:new T.SphereGeometry(.1,10,8).scale(1,1.25,1),stun:new T.CylinderGeometry(.06,.06,.2,10),
 mine:new T.CylinderGeometry(.32,.36,.1,14),c4:new T.BoxGeometry(.34,.16,.22),dot:new T.SphereGeometry(.035,6,5)};
const XM={mortar:STD('#2e3a2a',{metalness:.4}),tank:STD('#c8a040',{metalness:.6}),rocket:STD('#e8e8e8',{metalness:.3}),grenade:STD('#4c5a34'),stun:STD('#9aa0a6',{metalness:.5}),mine:STD('#4a5236'),c4:STD('#d8cfae'),dot:new T.MeshBasicMaterial({color:'#ff2a1a'}),dotOff:new T.MeshBasicMaterial({color:'#3a0a08'})};

/* explosion effects: one light that is always in the scene, so a blast never recompiles shaders */
const boomL=new T.PointLight('#ffb050',0,34,1.6);scene.add(boomL);
let projs=[],scorch=[],boomK=0,flashA=0,detQ=[],gSpin=0,xpadT=0;const mineM=new Map(),c4M=new Map();
const flashEl=document.createElement('div');flashEl.style.cssText='position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:40';document.body.appendChild(flashEl);
function scorchAt(x,z,r){const y=hAt(x,z);let s=scorch.find(o=>o.t<=0);
 if(!s){if(scorch.length>=8)s=scorch.reduce((a,b)=>a.t<b.t?a:b);else{const m=new T.Mesh(new T.CircleGeometry(1,18).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#15120e',transparent:true,opacity:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));scene.add(m);s={m,t:0};scorch.push(s)}}
 s.m.position.set(x,y+.06,z);s.m.scale.setScalar(r*.45);s.t=30;s.m.visible=true}
// a ball of fire that swells and fades
const fbs=[],fbA=new T.Color('#fff0a0'),fbB=new T.Color('#ff4a10');
function fireball(x,y,z,r){let f=fbs.find(o=>o.t<=0);if(!f){if(fbs.length>=4)f=fbs.reduce((a,b)=>a.t<b.t?a:b);else{const m=new T.Mesh(new T.SphereGeometry(1,16,12),new T.MeshBasicMaterial({color:'#ffb040',transparent:true,depthWrite:false}));scene.add(m);f={m,t:0};fbs.push(f)}}
 f.m.position.set(x,y,z);f.r=r;f.t=.55;f.m.visible=true}
function boomFx(x,z,r){const gy=hAt(x,z),wet=gy<WL-.3,y=Math.max(gy,WL),pd=dist(x,z,fx(),fz());
 boomL.position.set(x,y+2,z);boomL.intensity=60*(r/7);boomK=.4;fireball(x,y+r*.18,z,r*.55);
 for(let i=0;i<22;i++){const a=R()*6.28,v=3+R()*r*1.4;sp1(x,y+.6,z,Math.cos(a)*v,1+R()*r,Math.sin(a)*v,R()<.5?'#ffb030':'#ff6a20',.35+R()*.25,.18+R()*.16,'dust')}
 for(let i=0;i<16;i++){const a=R()*6.28,v=R()*2.5;sp1(x+(R()-.5)*r*.4,y+.8,z+(R()-.5)*r*.4,Math.cos(a)*v,2+R()*3,Math.sin(a)*v,R()<.5?'#3a3a3a':'#5a5650',1.4+R(),.3+R()*.2,'dust')}
 if(wet)for(let i=0;i<26;i++)sp1(x+(R()-.5)*1.5,WL+.2,z+(R()-.5)*1.5,(R()-.5)*3,6+R()*7,(R()-.5)*3,'#e8f4f8',1,.16);
 else{for(let i=0;i<12;i++)sp1(x,y+.3,z,(R()-.5)*9,3+R()*6,(R()-.5)*9,'#6a5a44',1.1,.09);scorchAt(x,z,r)}
 const v=clamp(1-pd/140,0,1);if(v>0){snd(.9,.95*v,52);snd(.35,.6*v,170)}shake=Math.max(shake,clamp(1.15-pd/32,0,1))}
// the blast: hurts every zombie, animal and sea creature in range, and the player, the van and boats too
function boom(x,z,r,dmg){boomFx(x,z,r);netEv({k:'bm',x:r2(x),z:r2(z),r});
 for(const q of allT()){if(q.st=='dead')continue;const d=dist(x,z,q.x,q.z);if(d>r)continue;const a=Math.atan2(q.x-x,q.z-z);hurtZ(q,dmg*(1-d/r*.65),Math.sin(a)*4,Math.cos(a)*4)}
 mvBlast(x,z,r,dmg);const cd=dist(x,z,C.x,C.z);if(cd<r+1.5)C.hp-=dmg*.12*(1-cd/(r+1.5))*(S.furn.armor?.6:1);
 for(const B of FLEET){const d=hullD(B,x,z)-B.T.w/2;if(d<r*.7&&(P.boat===B||!B.by||!NET.on))boatHull(B,-Math.round(dmg*.18*(1-Math.max(0,d)/(r*.7))))}
 const pd=dist(x,z,fx(),fz());if(!deadT&&!P.safe&&!P.inCar&&!P.mv&&pd<r*.9){const n=Math.round(dmg*.45*(1-pd/r)*(S.tools.jacket?.85:1));S.hp-=n;hurtT=.8;ftext('-'+n,fx(),hAt(fx(),fz())+2,fz(),'#ff5a4a');if(!P.boat&&!P.act&&!P.sit&&!pl.one)oneA(pl,'Hit_A',{dur:.35})}}
// the flashbang: a white flash, zombies stand dazed
function flashFx(x,z){const y=Math.max(hAt(x,z),WL)+.4,pd=dist(x,z,fx(),fz());boomL.position.set(x,y+1,z);boomL.intensity=90;boomL.color.set('#ffffff');boomK=.25;
 for(let i=0;i<18;i++){const a=R()*6.28,v=2+R()*6;sp1(x,y,z,Math.cos(a)*v,1+R()*4,Math.sin(a)*v,'#fffbe0',.4,.07)}
 for(let i=0;i<6;i++)sp1(x,y,z,(R()-.5),1+R(),(R()-.5),'#d8d8d8',1.6,.3,'dust');
 const v=clamp(1-pd/90,0,1);if(v>0){snd(.25,.9*v,2600);snd(.5,.5*v,90)}
 if(pd<16){const fa=Math.atan2(x-fx(),z-fz()),look=Math.abs(angd(fa,P.inCar?C.a:camYaw))<1.6?1:.5;flashA=Math.max(flashA,clamp((1-pd/16)*1.4*look,0,1))}}
function flashbang(x,z){flashFx(x,z);netEv({k:'fl',x:r2(x),z:r2(z)});let n=0;
 for(const q of zs){if(q.st=='dead'||q.st=='rise'||dist(x,z,q.x,q.z)>XPL.stun.r)continue;q.stun=6;if(q.st=='atk')q.st='walk';q.c.one=null;n++}
 for(const a of anims)if(a.st!='dead'&&dist(x,z,a.x,a.z)<XPL.stun.r){a.st='wander';a.t=6}
 if(n)msg('Pháo choáng: '+n+' zombie đứng sững 6 giây!')}

/* throwing and firing */
const milOK=()=>{if(P.safe){msg('Vùng Xanh: cấm dùng vũ khí ở đây');return false}if(P.swim){msg('Đang bơi, không dùng được chất nổ');return false}if(deadT||busy>0||P.act)return false;if(P.inCar){msg('Xuống xe để dùng chất nổ');return false}return true};
function aimAt(x,z,max,cone){let best=null,bd=max;for(const q of allT()){if(q.st=='dead'||(q.animal&&!q.d.agg))continue;const d=dist(x,z,q.x,q.z);if(d>bd||d<2.5)continue;if(cone&&Math.abs(angd(Math.atan2(q.x-x,q.z-z),P.a))>cone)continue;bd=d;best=q}return best}
// shells that burst on impact: mortar, tank cannon (k 'tank'), jet rockets (k 'rocket'); o = {dmg, r, g, ty}
const IMPACT=new Set(['mortar','tank','rocket']);
function launch(k,x,y,z,tx,tz,ft,o={}){const ty=o.ty!=null?o.ty:Math.max(hAt(tx,tz),WL-.3),g=o.g!=null?o.g:k=='mortar'?18:16,m=new T.Mesh(XG[k]||XG.mortar,XM[k]||XM.mortar);m.castShadow=true;m.position.set(x,y,z);scene.add(m);
 projs.push({k,m,x,y,z,vx:(tx-x)/ft,vz:(tz-z)/ft,vy:(ty-y)/ft+.5*g*ft,g,fuse:XPL[k]?XPL[k].fuse:9,rest:0,dmg:o.dmg||GUNS.mortar.dmg,r:o.r||7,life:ft+1.5})}
function throwX(k){if(!running||paused||!milOK())return false;if(!(S.inv[k]>0)){msg('Không còn '+ITEMS[k].n.toLowerCase());return false}
 if(P.sit)standUp();const t=aimAt(P.x,P.z,20,1.1),tx=t?t.x:P.x+Math.sin(P.a)*14,tz=t?t.z:P.z+Math.cos(P.a)*14;P.a=Math.atan2(tx-P.x,tz-P.z);S.inv[k]--;
 const go=()=>{const y=(P.boat?P.boat.y+P.boat.T.deck:hAt(P.x,P.z))+1.7,d=dist(P.x,P.z,tx,tz);launch(k,P.x+Math.sin(P.a)*.5,y,P.z+Math.cos(P.a)*.5,tx,tz,.55+d/24);snd(.08,.25,500)};
 if(P.boat){go();return true}
 P.act='throw';showItem(pl,'grenade');oneA(pl,'1H_Melee_Attack_Chop',{dur:.62,hitAt:.38,onHit:()=>{showItem(pl,null);go()},onEnd:()=>{P.act=null}});return true}
function fireMortar(x,y,z,a){const zl=allT().filter(q=>q.st!='dead'&&!(q.animal&&!q.d.agg));let best=null,bs=-1;
 for(const q of zl){const d=dist(x,z,q.x,q.z);if(d<10||d>GUNS.mortar.rng)continue;let s=0;for(const o of zl)if(dist(q.x,q.z,o.x,o.z)<7)s++;s-=d/200;if(s>bs){bs=s;best=q}}
 let tx=x+Math.sin(a)*35,tz=z+Math.cos(a)*35;if(best){tx=best.x+(R()-.5)*2.5;tz=best.z+(R()-.5)*2.5}
 const aa=Math.atan2(tx-x,tz-z),d=dist(x,z,tx,tz);launch('mortar',x+Math.sin(aa)*.9,y+.3,z+Math.cos(aa)*.9,tx,tz,1.1+d/30);
 for(let i=0;i<8;i++)sp1(x+Math.sin(aa)*.9,y+.4,z+Math.cos(aa)*.9,(R()-.5),1+R()*2,(R()-.5),'#bdbab0',.9,.2,'dust');
 if(!best)msg('Không thấy zombie trong tầm cối (10–65 m): bắn thẳng phía trước');return aa}

/* mines and C4: placed in front of the player, kept in the save */
function xMesh(k,o){const g=new T.Group(),b=new T.Mesh(XG[k],XM[k]);b.position.y=k=='mine'?.03:.08;b.castShadow=true;g.add(b);
 if(k=='c4'){for(const s of[-1,1]){const w=new T.Mesh(new T.BoxGeometry(.02,.02,.24),STD(s<0?'#c8301e':'#2a5ac8'));w.position.set(s*.06,.17,0);g.add(w)}}
 const d=new T.Mesh(XG.dot,XM.dot);d.position.set(0,k=='mine'?.1:.18,k=='mine'?0:.08);g.add(d);g.userData.dot=d;
 g.position.set(o.x,hAt(o.x,o.z),o.z);g.rotation.y=o.a||0;scene.add(g);return g}
function plant(k){if(!running||!milOK())return false;if(!(S.inv[k]>0))return false;if(P.boat){msg('Không đặt được trên tàu');return false}const L=S[k=='mine'?'mines':'c4s']=S[k=='mine'?'mines':'c4s']||[],max=k=='mine'?8:4;
 if(L.length>=max){msg('Tối đa '+max+' '+ITEMS[k].n.toLowerCase()+' cùng lúc');return false}
 const x=P.x+Math.sin(P.a)*1.3,z=P.z+Math.cos(P.a)*1.3;if(hAt(x,z)<WL-.2){msg('Không đặt được dưới nước');return false}
 const o={x:r2(x),z:r2(z),a:r2(P.a),arm:2.5};L.push(o);S.inv[k]--;(k=='mine'?mineM:c4M).set(o,xMesh(k,o));if(P.sit)standUp();
 P.act='plant';oneA(pl,'PickUp',{dur:.7,onEnd:()=>{P.act=null}});snd(.12,.3,600);
 msg(k=='mine'?'Đã đặt mìn, 2 giây nữa mìn sẵn sàng':'Đã gắn C4. Tránh xa ít nhất 10 m rồi bấm "Kích nổ" (phím X)');return true}
function buildMil(){for(const m of mineM.values())scene.remove(m);for(const m of c4M.values())scene.remove(m);mineM.clear();c4M.clear();
 for(const p of projs)scene.remove(p.m);projs=[];detQ=[];
 S.mines=(S.mines||[]).filter(o=>o&&isFinite(o.x)&&isFinite(o.z));S.c4s=(S.c4s||[]).filter(o=>o&&isFinite(o.x)&&isFinite(o.z));
 for(const o of S.mines){o.arm=0;mineM.set(o,xMesh('mine',o))}for(const o of S.c4s)c4M.set(o,xMesh('c4',o))}
function detC4(){if(!running||paused)return;const L=S.c4s||[];if(!L.length){msg('Chưa gắn khối C4 nào');return}if(P.safe){msg('Vùng Xanh: cấm dùng vũ khí ở đây');return}
 snd(.06,.3,1400);L.forEach((o,i)=>detQ.push({o,t:.25+i*.15}));S.c4s=[];msg('Kích nổ '+L.length+' khối C4!')}
function useExpl(k){return k=='grenade'||k=='stun'?throwX(k):plant(k)}

function updMil(dt){
 boomK-=dt;boomL.intensity=boomK>0?boomL.intensity*Math.pow(.004,dt):0;if(boomK<=0)boomL.color.set('#ffb050');
 if(flashA>0){flashA=Math.max(0,flashA-dt*.45);flashEl.style.opacity=flashA.toFixed(3)}
 for(const f of fbs)if(f.t>0){f.t-=dt;const k=1-f.t/.55;f.m.scale.setScalar(f.r*(.3+.7*Math.sqrt(k)));f.m.material.opacity=.95*(1-k)*(1-k*.3);f.m.material.color.copy(fbA).lerp(fbB,Math.min(1,k*1.6));f.m.position.y+=dt*1.5;if(f.t<=0)f.m.visible=false}
 for(const s of scorch)if(s.t>0){s.t-=dt;s.m.material.opacity=.6*Math.min(1,s.t/8);if(s.t<=0)s.m.visible=false}
 if(!S)return;
 projs=projs.filter(p=>{
  if(!p.rest){p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const gy=Math.max(hAt(p.x,p.z),WL-.3);
   if(IMPACT.has(p.k)){p.m.lookAt(p.x+p.vx,p.y+p.vy,p.z+p.vz);p.life-=dt;if(p.k=='rocket'){sp1(p.x,p.y,p.z,0,0,0,'#ffb040',.15,.12,'dust');if(R()<.8)sp1(p.x,p.y,p.z,0,.4,0,'#c8c8c8',.8,.16,'dust')}else if(R()<.7)sp1(p.x,p.y,p.z,0,.3,0,'#9a9a9a',.6,.1,'dust');
    if(p.y<=gy||p.life<=0||projHit(p)){scene.remove(p.m);boom(p.x,p.z,p.r,p.dmg);return false}}
   else if(p.y<=gy+.1){if(gy<WL-.25){p.rest=1;p.y=WL-.6;sp1(p.x,WL+.1,p.z,0,2,0,'#e8f4f8',.5,.12)}else if(Math.abs(p.vy)>3){p.vy=-p.vy*.3;p.vx*=.4;p.vz*=.4;p.y=gy+.1;snd(.04,.12,300)}else{p.rest=1;p.y=gy+.1}}
   p.m.rotation.x+=IMPACT.has(p.k)?0:dt*8}
  p.m.position.set(p.x,p.y,p.z);p.fuse-=dt;
  if(!IMPACT.has(p.k)&&p.fuse<=0){scene.remove(p.m);if(p.k=='grenade')boom(p.x,p.z,XPL.grenade.r,XPL.grenade.dmg);else flashbang(p.x,p.z);return false}return true});
 // mines go off under zombies and angry animals (not under the player who set them)
 const tn=performance.now()/1000;let mch=false;
 for(const o of S.mines||[]){const g=mineM.get(o);if(o.arm>0)o.arm-=dt;if(g)g.userData.dot.material=o.arm>0||(tn*2%1)<.5?XM.dot:XM.dotOff;if(o.arm>0)continue;
  for(const q of allT()){if(q.st=='dead'||q.st=='rise'||(q.animal&&!q.d.agg)||q.sea)continue;if(dist(q.x,q.z,o.x,o.z)<1.3){o.gone=1;break}}
  if(o.gone){mch=true;if(g)scene.remove(g);mineM.delete(o);boom(o.x,o.z,XPL.mine.r,XPL.mine.dmg)}}
 if(mch)S.mines=S.mines.filter(o=>!o.gone);
 for(const[o,g]of c4M)g.userData.dot.material=(tn*3%1)<.3?XM.dot:XM.dotOff;
 detQ=detQ.filter(d=>{d.t-=dt;if(d.t>0)return true;const g=c4M.get(d.o);if(g)scene.remove(g);c4M.delete(d.o);boom(d.o.x,d.o.z,XPL.c4.r,XPL.c4.dmg);return false});
 // the Gatling's barrels spin while firing
 const gt=pl&&pl.it&&pl.it.gatling;if(gt&&gt.visible){gSpin=inp.shoot&&curW()=='gatling'&&shotCd<.2?Math.min(40,gSpin+dt*90):Math.max(0,gSpin-dt*25);gt.userData.spin.rotation.z+=gSpin*dt}
 xpadT-=dt;if(xpadT<=0){xpadT=.25;const g=S.inv.grenade||0,s=S.inv.stun||0,c=(S.c4s||[]).length;
  $('bNade').classList.toggle('hide',!g);$('bNade').textContent='Lựu đạn '+g;$('bStun').classList.toggle('hide',!s);$('bStun').textContent='Choáng '+s;
  $('bDet').classList.toggle('hide',!c);$('bDet').textContent='Kích nổ C4 ('+c+')'}}
tap('bNade',()=>throwX('grenade'));tap('bStun',()=>throwX('stun'));tap('bDet',()=>detC4());
addEventListener('keydown',e=>{if(!running||paused||e.repeat||document.activeElement.tagName=='INPUT')return;if(e.code=='KeyG')throwX('grenade');else if(e.code=='KeyH')throwX('stun');else if(e.code=='KeyX')detC4()});

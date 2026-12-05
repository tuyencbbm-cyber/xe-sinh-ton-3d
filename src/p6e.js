
/* ---------- sea creatures: sharks and killer whales (each player sees their own, like wildlife) ---------- */
// dmg = a bite or ram on a swimmer, ram = armour a ram takes off a boat (before the boat's own armour factor)
const SEAK={shark:{n:'Cá mập',hp:90,cruise:3,dash:7.5,dmg:15,ram:10,len:3.4,reach:1.9,depth:.45,sense:38,agg:1,drop:[['fish',3,5],['meat',1,2]]},
 orca:{n:'Cá voi sát thủ',hp:260,cruise:4,dash:9.5,dmg:26,ram:24,len:6.6,reach:2.6,depth:.82,sense:50,agg:1,drop:[['meat',5,8],['fish',2,4]]}};
let seas=[],seaT=3,seaMT=0;const seaGeo={},slicks=[];
// deep open sea only: the shallows along the beach and the harbour are safe
const seaOK=(x,z)=>x>coastX(z)+12&&x<WS-3&&z>3&&z<WS-3&&!(x<PORT.x1+26&&z>PORT.z0-22&&z<PORT.z1+22)&&lowH(x,z)<WL-2.3;
function seaMsg(t,f){const n=performance.now();if(f||n-seaMT>4000){seaMT=n;msg(t)}}

/* models: merged geometry with vertex colours, cached per kind; the tail is its own piece so it can beat */
function seaCol(g,f){g=g.index?g.toNonIndexed():g;if(g.attributes.uv)g.deleteAttribute('uv');const p=g.attributes.position,a=new Float32Array(p.count*3),c=new T.Color();
 for(let i=0;i<p.count;i++){f(p.getX(i),p.getY(i),p.getZ(i),c);a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new T.BufferAttribute(a,3));return g}
const seaFlat=(g,col)=>{const c=new T.Color(col);return seaCol(g,(x,y,z,o)=>o.copy(c))};
// a body of revolution along z, nose at +z: radius R*t^a*(1-t)^b, never thinner than the tail stock
function seaBody(L,R,a,b,sx,sy){const pts=[],n=26,pk=Math.pow(a/(a+b),a)*Math.pow(b/(a+b),b);
 for(let i=0;i<=n;i++){const t=i/n;pts.push(new T.Vector2(Math.max(R*.12*(1-t),R*Math.pow(t,a)*Math.pow(1-t,b)/pk,.004),(t-.5)*L))}
 return new T.LatheGeometry(pts,20).rotateX(Math.PI/2).scale(sx,sy,1)}
// a flat fin from a 2D outline (x forward, y up), turned upright along the body
function seaFin(p,th){const s=new T.Shape();s.moveTo(p[0][0],p[0][1]);for(const q of p.slice(1))s.lineTo(q[0],q[1]);return new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:false}).translate(0,0,-th/2)}
const finUp=(p,th)=>seaFin(p,th).rotateY(-Math.PI/2);          // vertical fin, outline x -> body z
const finSide=(p,th)=>seaFin(p,th).rotateX(Math.PI/2);         // flat fin, outline x outward, y -> body z
function seaBuild(k){if(seaGeo[k])return seaGeo[k];const L=SEAK[k].len,b=[],t=[];let tz;
 if(k=='shark'){const top=new T.Color('#5d6d7b'),bel=new T.Color('#e9edf0'),G='#56636f';
  b.push(seaCol(seaBody(L,.36,1.1,.42,.85,1),(x,y,z,o)=>o.copy(top).lerp(bel,clamp((-.03-y)/.12,0,1))));
  b.push(seaFlat(finUp([[-.38,0],[.26,0],[-.34,.62],[-.42,.5]],.06).translate(0,.24,.12),G));                // dorsal fin
  b.push(seaFlat(finUp([[-.12,0],[.1,0],[-.12,.16]],.04).translate(0,.1,-1.05),G));
  b.push(seaFlat(finUp([[-.1,0],[.1,0],[-.1,-.13]],.04).translate(0,-.1,-1.0),G));
  for(const s of[1,-1]){const f=finSide([[0,0],[0,.34],[.62,-.26],[.5,-.3]],.04).rotateZ(s>0?-.32:Math.PI+.32);b.push(seaFlat(f.translate(s*.2,-.16,.55),G));
   b.push(seaFlat(new T.SphereGeometry(.042,8,6).translate(s*.25,.07,1.28),'#0c0d10'));
   for(let i=0;i<4;i++)b.push(seaFlat(new T.BoxGeometry(.02,.17,.025).translate(s*.3,-.01,.82+i*.07),'#47535e'))}
  b.push(seaFlat(new T.BoxGeometry(.2,.03,.16).translate(0,-.24,1.3),'#3a2228'));
  tz=-L/2+.08;                                                                                                 // tail: tall upper lobe
  t.push(seaFlat(finUp([[.18,-.06],[.18,.06],[-.62,.84],[-.7,.78],[-.3,0],[-.42,-.44],[-.3,-.46]],.05),G))}
 else{const blk=new T.Color('#121418'),wh=new T.Color('#eef0ee'),gr=new T.Color('#7a8188');
  b.push(seaCol(seaBody(L,.8,.8,.3,.9,1.02),(x,y,z,o)=>{
   const eye=((z-2.05)/.42)**2+((y-.26)/.15)**2<1&&Math.abs(x)>.35,flank=((z+.95)/.85)**2+((y+.18)/.3)**2<1&&Math.abs(x)>.3,
    belly=y<-.38&&z>-1.3&&z<2.9||z>2.5&&y<-.08;
   o.copy(eye||flank||belly?wh:y>.6&&z>-1&&z<-.15?gr:blk)}));
  b.push(seaFlat(finUp([[-.5,0],[.42,0],[-.24,1.62],[-.36,1.6]],.1).translate(0,.62,.15),'#121418'));       // tall dorsal fin
  for(const s of[1,-1])b.push(seaFlat(new T.SphereGeometry(.5,10,6).scale(1,.12,.6).rotateZ(-s*.5).rotateY(s*.35).translate(s*.82,-.42,1.45),'#121418'));
  tz=-L/2+.25;                                                                                                 // horizontal flukes
  for(const s of[1,-1])t.push(seaFlat(new T.SphereGeometry(.5,10,6).scale(1.3,.1,.55).rotateY(s*.42).translate(s*.55,0,-.32),'#121418'));
  t.push(seaFlat(new T.SphereGeometry(.2,8,6).scale(.7,.9,1.6).translate(0,0,.05),'#121418'))}
 return seaGeo[k]={b:mergeGeometries(b),t:mergeGeometries(t),tz}}
function addSea(k,x,z){const d=SEAK[k],G=seaBuild(k),g=new T.Group();g.rotation.order='YXZ';g.add(new T.Mesh(G.b,PMAT));
 const tl=new T.Group();tl.position.z=G.tz;tl.add(new T.Mesh(G.t,PMAT));g.add(tl);scene.add(g);
 const s={animal:1,sea:1,k,d,g,tail:tl,x,z,y:WL-d.depth,a:R()*6.28,hp:d.hp,st:'roam',t:0,tx:x,tz:z,ph:R()*6,cd:0,lg:0,dt:0,v:d.cruise,bl:5+R()*6,up:0,rl:0};
 g.position.set(x,s.y,z);seas.push(s);return s}
function spawnSea(k){const px=fx(),pz=fz(),live=seas.filter(s=>s.st!='dead');
 if(!k){if(!live.some(s=>s.k=='orca')&&(P.boat||P.swim)&&R()<.28)k='orca';else if(live.filter(s=>s.k=='shark').length<(mobile?2:3))k='shark';else return null}
 for(let i=0;i<16;i++){const a=R()*6.28,r=45+R()*40,x=px+Math.sin(a)*r,z=pz+Math.cos(a)*r;if(seaOK(x,z))return addSea(k,x,z)}return null}

/* blood in the water: a red stain that spreads and fades */
function slick(x,z,r){let s=slicks.find(o=>o.t<=0);
 if(!s){if(slicks.length>=6)s=slicks.reduce((a,b)=>a.t<b.t?a:b);else{const m=new T.Mesh(new T.CircleGeometry(1,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#8a0c10',transparent:true,opacity:.5,depthWrite:false}));m.renderOrder=2;scene.add(m);s={m,t:0,r:1};slicks.push(s)}}
 s.m.position.set(x,WL+.05,z);s.r=r;s.t=8;s.m.visible=true}
function seaBlood(x,z,n){for(let i=0;i<n;i++)sp1(x+(R()-.5),WL+.2,z+(R()-.5),(R()-.5)*3,1+R()*3,(R()-.5)*3,'#a3121a',.9,.13)}

function hurtSea(s,dmg,ax,az){if(s.st=='dead')return;s.hp-=dmg;ftext('-'+(dmg|0),s.x,WL+1.3,s.z,'#ff9a7a');seaBlood(s.x,s.z,6);if(R()<.4)slick(s.x,s.z,1.2);s.x+=ax*.1;s.z+=az*.1;
 if(s.hp<=0){s.st='dead';s.dt=0;snd(.3,.35,240);msg('Đã hạ '+s.d.n+'!');slick(s.x,s.z,s.k=='orca'?4:2.6);
  for(const[k,a,b]of s.d.drop)dropAt(s.x+(R()-.5)*3,s.z+(R()-.5)*3,k,a+(R()*(b-a+1)|0));return}
 if(s.hp<s.d.hp*.25&&!s.wf){s.wf=1;s.st='flee';s.t=9;return}
 if(s.st=='roam'||(s.st=='flee'&&!s.wf)){s.st=P.boat?'stalk':'hunt';s.t=P.boat?2:16}}

// a bite or a ram on a swimmer
function seaBite(s){const d=s.d,dm=Math.round(d.dmg*(S.tools.jacket?.85:1)),ram=s.k=='orca'&&R()<.5;S.hp-=dm;hurtT=.6;shake=Math.max(shake,s.k=='orca'?.5:.35);snd(.22,.6,ram?120:190);s.lg=.5;
 seaBlood(P.x,P.z,16);slick(P.x,P.z,1.5);P.x+=Math.sin(s.a)*(s.k=='orca'?1.5:.7);P.z+=Math.cos(s.a)*(s.k=='orca'?1.5:.7);
 ftext('-'+dm,P.x,WL+1.6,P.z,'#ff5a4a');seaMsg((s.k=='orca'?(ram?'Cá voi sát thủ húc trúng bạn!':'Cá voi sát thủ cắn!'):'Cá mập cắn!')+' -'+dm+' máu. Bơi vào chỗ nước nông!',1)}
// the nearest point on a boat's hull, in world space, and whether a point is touching it
function hullPt(B,x,z,pad){const c=Math.cos(B.a),s=Math.sin(B.a),dx=x-B.x,dz=z-B.z,lx=dx*c-dz*s,lz=dx*s+dz*c,hw=B.T.w/2+pad,hl=B.T.len/2+pad;
 const cx=clamp(lx,-hw,hw),cz=clamp(lz,-hl,hl);return{x:B.x+cx*c+cz*s,z:B.z-cx*s+cz*c,lx,lz,hw,hl,in:Math.abs(lx)<hw&&Math.abs(lz)<hl}}

function updSea(dt){
 for(const o of slicks)if(o.t>0){o.t-=dt;o.m.material.opacity=.5*Math.min(1,o.t/3);o.m.scale.setScalar(o.r*(1+(8-o.t)*.12));if(o.t<=0)o.m.visible=false}
 if(!S)return;const px=fx(),pz=fz(),B=P.boat,nearSea=px>coastX(pz)-60;
 seaT-=dt;if(seaT<=0){seaT=6;if(nearSea&&!deadT)spawnSea()}
 const swim=P.swim&&!B&&!P.inCar&&!deadT,onB=B&&!deadT?B:null;
 seas=seas.filter(s=>{const d=s.d,g=s.g,L=d.len;
  if(s.st=='dead'){s.dt+=dt;s.y+=(WL-.08-(s.dt>18?(s.dt-18)*.6:0)-s.y)*Math.min(1,dt*2);g.rotation.z=Math.min(Math.PI,s.dt*2.5);g.rotation.x*=.95;
   g.position.set(s.x,s.y,s.z);if(s.dt>26){scene.remove(g);return false}return true}
  const pd=dist(s.x,s.z,px,pz);if(pd>170){scene.remove(g);return false}
  s.t-=dt;s.cd-=dt;s.lg=Math.max(0,s.lg-dt);s.up=Math.max(0,s.up-dt);
  let tx=s.tx,tz=s.tz,sp=d.cruise,rise=0;
  if(s.st=='roam'){
   if(swim&&pd<d.sense){s.st='hunt';s.t=18;seaMsg(s.k=='orca'?'Cá voi sát thủ đang lao tới! Mau bơi vào bờ!':'Có vây cá mập đang lao tới! Mau bơi vào bờ!')}
   else if(onB&&pd<d.sense-4&&R()<dt*(s.k=='orca'?.12:.16)){s.st='stalk';s.t=4+R()*5;seaMsg(s.k=='orca'?'Cá voi sát thủ bám theo tàu!':'Có vây cá mập bám theo tàu!')}}
  if(s.st=='hunt'){if(!swim){s.st=onB?'stalk':'roam';s.t=4}else{tx=px;tz=pz;sp=pd>14?d.cruise*1.8:d.dash;rise=pd<10?.22:0;
   const hx=s.x+Math.sin(s.a)*L*.45,hz=s.z+Math.cos(s.a)*L*.45;
   if(s.cd<=0&&dist(hx,hz,px,pz)<d.reach){seaBite(s);s.st='pass';s.t=1.4+R();s.cd=2.4}
   else if(s.t<=0&&pd>d.sense+12)s.st='roam'}}
  else if(s.st=='pass'){tx=s.x+Math.sin(s.a)*10;tz=s.z+Math.cos(s.a)*10;sp=d.dash*.8;if(s.t<=0)s.st=swim?'hunt':'roam',s.t=16}
  else if(s.st=='stalk'){if(!onB){s.st=swim?'hunt':'roam';s.t=16}else{const r=onB.T.len/2+7,an=Math.atan2(s.x-onB.x,s.z-onB.z)+.55;
    tx=onB.x+Math.sin(an)*r;tz=onB.z+Math.cos(an)*r;sp=Math.max(d.cruise*1.4,Math.abs(onB.v)+2);
    if(pd>d.sense+25)s.st='roam';else if(s.t<=0){s.st='ram';s.t=7}}}
  else if(s.st=='ram'){if(!onB){s.st='roam'}else{const h=hullPt(onB,s.x,s.z,0);tx=h.x;tz=h.z;sp=d.dash;rise=.15;
    const hx=s.x+Math.sin(s.a)*L*.45,hz=s.z+Math.cos(s.a)*L*.45;
    if(hullPt(onB,hx,hz,.5).in){boatHit(onB,d.ram,Math.sin(s.a),Math.cos(s.a),d.n);s.lg=.5;s.st='flee';s.t=2.5+R()*2.5}
    else if(s.t<=0){s.st='stalk';s.t=3+R()*4}}}
  else if(s.st=='flee'){const fx_=onB?onB.x:px,fz_=onB?onB.z:pz;tx=s.x+(s.x-fx_);tz=s.z+(s.z-fz_);sp=d.cruise*(s.wf?2:1.6);
   if(s.t<=0){if(s.wf){s.st='roam';s.wf=s.hp<d.hp*.25?1:0}else if(onB&&pd<d.sense){s.st='stalk';s.t=3+R()*5}else if(swim&&pd<d.sense){s.st='hunt';s.t=16}else s.st='roam'}}
  if(s.st=='roam'){if(s.t<=0||dist(s.x,s.z,s.tx,s.tz)<4){s.t=6+R()*8;const toP=pd>30&&R()<.5;for(let i=0;i<6;i++){const a=toP?Math.atan2(px-s.x,pz-s.z)+(R()-.5)*1.2:R()*6.28,r=10+R()*25,x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r;
     if(seaOK(x,z)&&dist(x,z,px,pz)<120){s.tx=x;s.tz=z;break}}}tx=s.tx;tz=s.tz}
  // orcas come up to breathe
  if(s.k=='orca'){s.bl-=dt;if(s.bl<=0){s.bl=8+R()*7;s.up=1.6;if(pd<140){const hx=s.x+Math.sin(s.a)*L*.3,hz=s.z+Math.cos(s.a)*L*.3;
     for(let i=0;i<14;i++)sp1(hx+(R()-.5)*.3,WL+.6,hz+(R()-.5)*.3,(R()-.5)*1.2,5+R()*3,(R()-.5)*1.2,'#eef6fa',.9,.14);if(pd<60)snd(.4,.12,90)}}}
  // steer, keep to deep water
  const tr=s.k=='orca'?1.5:2.3,turn=clamp(angd(Math.atan2(tx-s.x,tz-s.z),s.a),-tr*dt,tr*dt);s.a+=turn;s.v+=(sp-s.v)*Math.min(1,dt*2);
  const nx=s.x+Math.sin(s.a)*s.v*dt,nz=s.z+Math.cos(s.a)*s.v*dt;
  if(seaOK(nx,nz)){s.x=nx;s.z=nz}else if(seaOK(s.x,nz))s.z=nz;else if(seaOK(nx,s.z))s.x=nx;else{s.v*=.5;s.a+=clamp(angd(Math.PI/2,s.a),-tr*dt*2,tr*dt*2);if(s.st=='roam')s.t=0}
  // slide off hulls unless ramming
  for(const Bt of FLEET){if(s.st=='ram'&&Bt===onB)continue;const h=hullPt(Bt,s.x,s.z,.5+L*.12);if(h.in){const c=Math.cos(Bt.a),sn=Math.sin(Bt.a),lx=h.lx<0?-h.hw:h.hw;s.x=Bt.x+lx*c+h.lz*sn;s.z=Bt.z-lx*sn+h.lz*c}}
  // pose: fin out of the water, nose up when lunging, the tail beats
  s.y+=(WL-d.depth+rise+(s.up>0?.32:0)-s.y)*Math.min(1,dt*3);s.ph+=dt*(1.6+s.v*1.3);s.rl+=(-turn/dt*.12-s.rl)*Math.min(1,dt*4);
  g.position.set(s.x,s.y,s.z);g.rotation.set(-s.lg*.9+(s.k=='orca'?Math.sin(s.ph*.5)*.03:0),s.a+(s.k=='shark'?Math.sin(s.ph)*.06:0),clamp(s.rl,-.35,.35));
  if(s.k=='shark')s.tail.rotation.y=Math.sin(s.ph)*.42;else s.tail.rotation.x=Math.sin(s.ph)*.32;
  if(s.st!='roam'&&R()<dt*s.v*.8)sp1(s.x+Math.sin(s.a)*L*.1,WL+.05,s.z+Math.cos(s.a)*L*.1,(R()-.5),.6+R(),(R()-.5),'#e8f4f8',.5,.09);
  return true})}
function clearSea(){for(const s of seas)scene.remove(s.g);seas=[];for(const o of slicks){o.t=0;o.m.visible=false}}

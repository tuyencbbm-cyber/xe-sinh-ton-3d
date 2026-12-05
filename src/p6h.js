/* ---------- swimming: strokes drawn on the bones (the rig has no swim clip), diving with a breath bar, the view under water,
   rings, splashes and bubbles, and the sunken crates that only open for a diver ---------- */
// w: how much of the swim pose shows (0 on land), c: crawling (moving), f: swimming fast, d: under water (a breaststroke),
// ph / bp: crawl and breaststroke phases, dv: diving wanted, dd: depth under the swimming line, oxy: breath left
const SWM={w:0,c:0,f:0,d:0,ph:0,bp:0,t:0,dv:0,dd:0,oxy:100,hid:false,hx:0,hz:0,ex:0,lk:0,rt:0,bt:0,tip:0,uw:false,hs:null,warn:0};
const SWB=['hips','spine','head','upperarml','upperarmr','lowerarml','lowerarmr','upperlegl','upperlegr','lowerlegl','lowerlegr','footl','footr','handl','handr'];
const _sa=new T.Quaternion(),_sb=new T.Quaternion(),_sc=new T.Quaternion(),_sd=new T.Quaternion(),_se=new T.Quaternion(),_sv=new T.Vector3();
const SAX=new T.Vector3(1,0,0),SAY=new T.Vector3(0,1,0),SAZ=new T.Vector3(0,0,1);
const qX=(q,a)=>q.setFromAxisAngle(SAX,a),qY=(q,a)=>q.setFromAxisAngle(SAY,a),qZ=(q,a)=>q.setFromAxisAngle(SAZ,a);
function swBones(c){return c.sb||(c.sb=SWB.reduce((o,n)=>(o[n]=c.m.getObjectByName(n),o),{}))}
// turn bone b by q, a rotation in the model's own frame (x: the body's left, y: up, z: ahead), w of the way
function turnB(c,b,q,w){if(!b)return;_sd.identity();for(let p=b.parent;p&&p!==c.m;p=p.parent)_sd.premultiply(p.quaternion);
 _se.copy(_sd).invert().multiply(q).multiply(_sd);_sd.identity().slerp(_se,w);b.quaternion.premultiply(_sd)}
// the mixer only writes a bone when its value changes, so the pose is taken off again (swimRestore, from updChar) before the next mixer update
function swimSave(c,B){if(!c.sw0){c.sw0=[];for(const n of SWB)if(B[n])c.sw0.push([B[n],new T.Quaternion()])}for(const[b,q]of c.sw0)q.copy(b.quaternion);c.swR=true}
function swimRestore(c){for(const[b,q]of c.sw0)b.quaternion.copy(q);c.swR=false}
// one frame of the stroke over what the mixer played (Idle): treading water when still, a front crawl when moving,
// a breaststroke under water; the hips tip the whole body toward the horizontal last
function swimPose(c,st){const w=st.w;if(w<.01)return;const B=swBones(c);swimSave(c,B);const dv=st.d,cr=Math.max(st.c,dv*.75),cw=st.c*(1-dv),ph=st.ph,t=st.t;
 const u=(st.bp/(2*Math.PI))%1,pull=u<.6?smooth(0,.6,u):1-smooth(.6,1,u),rb=u>.6?Math.sin((u-.6)/.4*Math.PI):0,kick=u>.55?smooth(.55,.95,u):1-smooth(0,.25,u);
 if(cw>.01)turnB(c,B.spine,qY(_sa,.3*Math.sin(ph)*cw),w);
 turnB(c,B.head,qX(_sa,-lerp(.12,1,cr)+.12*dv),w);
 for(const s of[1,-1]){const L=s>0,o=L?0:Math.PI,p=ph+o,rec=Math.max(0,Math.sin(p));
  // arms: sculling in front / the crawl's windmill (out to the side on the way back over the water) / the breaststroke's sweep
  qY(_sa,s*.38*Math.sin(t*3.3+o*.5)).multiply(qX(_sb,-.8)).multiply(qZ(_sc,-s*.4));
  qX(_sb,p-Math.PI).multiply(qZ(_sc,-s*(.74-.5*rec)));_sa.slerp(_sb,cw);
  if(dv>.01){qX(_sb,-.25*pull).multiply(qZ(_sc,s*lerp(2.36,.72,pull)));_sa.slerp(_sb,dv)}
  turnB(c,L?B.upperarml:B.upperarmr,_sa,w);
  const el=lerp(lerp(1.15,.25+1.1*rec,cw),.2+1.4*rb,dv),la=L?B.lowerarml:B.lowerarmr;if(la)la.quaternion.slerp(qZ(_sa,-s*el),w);   // the elbow bends about its own z
  // legs: an egg-beater / a flutter kick (three beats to an arm stroke) / a frog kick
  const tk=t*4.2+o,fk=ph*3+o;
  let fl=lerp(.55+.35*Math.sin(tk),.08+.28*Math.sin(fk),cw),kn=lerp(1+.45*Math.sin(tk+1.2),.15+.3*Math.max(0,Math.sin(fk+1)),cw);
  fl=lerp(fl,.15+.7*kick,dv);kn=lerp(kn,.2+1.6*kick,dv);
  qX(_sa,-fl).multiply(qZ(_sb,s*.35*kick*dv));turnB(c,L?B.upperlegl:B.upperlegr,_sa,w);
  const ll=L?B.lowerlegl:B.lowerlegr;if(ll)ll.quaternion.slerp(qX(_sa,kn),w);   // the knee bends about its own x
  turnB(c,L?B.footl:B.footr,qX(_sa,lerp(.1,.9,cr)),w)}
 turnB(c,B.hips,qX(_sa,lerp(.12+.04*Math.sin(t*2),1.28+.1*st.f,cr)+.12*dv),w)}
// where the model goes: the shoulders at the surface when treading, the back at the surface when crawling, deeper when diving;
// it moves back a little when lying flat so the chest, not the hips, is over the player's spot
function swimPlace(g,x,z,a,base,st,dd){const w=st.w,cr=Math.max(st.c,st.d*.75),bk=.42*cr*w,
 y=lerp(WL-1.02+.035*Math.sin(st.t*2.3),WL-.4+.025*Math.sin(st.ph*2),cr)-dd;
 g.position.set(x-Math.sin(a)*bk,lerp(base,y,w),z-Math.cos(a)*bk)}
function swimClock(st,on,sp,dt){const mv=on&&sp>.3;st.t+=dt;st.w+=((on?1:0)-st.w)*Math.min(1,dt*(on?4:6));
 st.c+=((mv?1:0)-st.c)*Math.min(1,dt*2.5);st.f+=((mv&&sp>2.6?1:0)-st.f)*Math.min(1,dt*2.5);
 st.ph+=dt*2*Math.PI*(mv?.42+.16*sp:.15);st.bp+=dt*2*Math.PI*(mv?.45+.12*sp:.22);st.d+=((st.dd>.5?1:0)-st.d)*Math.min(1,dt*3)}

/* rings on the surface and bubbles under it */
const rips=[],bubs=[],uwSheets=[];let ripI=0,bubI=0;
function swimFxInit(){const rg=new T.RingGeometry(.5,.62,30).rotateX(-Math.PI/2),bg=new T.SphereGeometry(.05,6,4);
 for(let i=0;i<14;i++){const m=new T.Mesh(rg,new T.MeshBasicMaterial({color:'#eef8fb',transparent:true,opacity:0,depthWrite:false}));m.visible=false;m.renderOrder=2;scene.add(m);rips.push({m,t:0,L:1,s:1})}
 for(let i=0;i<20;i++){const m=new T.Mesh(bg,new T.MeshBasicMaterial({color:'#d8f2f8',transparent:true,opacity:.7,depthWrite:false}));m.visible=false;scene.add(m);bubs.push({m,v:0,ph:0})}}
function ripple(x,z,s=1,L=1.4){if(!rips.length)swimFxInit();const r=rips[ripI=(ripI+1)%rips.length];r.t=0;r.L=L;r.s=s;r.m.position.set(x,WL+.03,z);r.m.visible=true}
function bubble(x,y,z,n=1){if(!bubs.length)swimFxInit();for(let i=0;i<n;i++){const b=bubs[bubI=(bubI+1)%bubs.length];b.m.position.set(x+(R()-.5)*.25,Math.min(WL-.1,y+(R()-.5)*.2),z+(R()-.5)*.25);b.v=.7+R()*.6;b.ph=R()*6;b.m.scale.setScalar(.6+R()*.9);b.m.visible=true}}
function updSwimFx(dt){for(const r of rips)if(r.m.visible){r.t+=dt;const k=r.t/r.L;if(k>=1){r.m.visible=false;continue}r.m.scale.setScalar(r.s*(1+k*3.2));r.m.material.opacity=.42*(1-k)*Math.min(1,k*6)}
 for(const b of bubs)if(b.m.visible){const p=b.m.position;p.y+=b.v*dt;b.ph+=dt*7;p.x+=Math.sin(b.ph)*.12*dt;if(p.y>=WL-.03){b.m.visible=false;if(R()<.25)ripple(p.x,p.z,.3,.7)}}}
function splashIn(x,z,n=12){ripple(x,z,1.4,1.6);for(let i=0;i<n;i++)sp1(x+(R()-.5)*.6,WL+.05,z+(R()-.5)*.6,(R()-.5)*2.4,2+R()*2.6,(R()-.5)*2.4,'#e8f4f8',.55,.08)}

/* the player in deep water: speed comes from the walking code, this does the rest */
const swGround=()=>P.under?rawH(P.x,P.z,false):hAt(P.x,P.z);
function toggleDive(){const s=SWM;if(s.dv){s.dv=0;return}
 if(WL-swGround()<2.2){msg('Nước nông quá, không lặn được');return}
 if(S.energy<=2){msg('Kiệt sức, không lặn nổi nữa');return}
 if(s.oxy<20){msg('Chưa lấy lại hơi, đợi chút đã');return}
 s.dv=1;splashIn(P.x,P.z,8);bubble(P.x,WL-.4,P.z,4);snd(.12,.22,240);
 if(!s.tip){s.tip=1;msg('Đang lặn: bấm Space / nút Nổi lên để ngoi lên. Coi chừng thanh dưỡng khí!')}}
function updSwim(dt){const s=SWM,on=P.swim&&!P.inCar&&!P.boat&&!P.mv&&!deadT;
 if(P.inCar||P.boat||P.mv)s.w=0;
 swimClock(s,on,P.spd,dt);if(!on)s.dv=0;
 const tg=s.dv?clamp(WL-swGround()-1.1,0,5.5):0;s.dd+=clamp(tg-s.dd,-dt*1.7,dt*1.3);if(!on&&s.w<.05)s.dd=0;
 s.hid=on&&s.dd>1.2;if(!s.hid){s.hx=P.x;s.hz=P.z}
 // breath: about half a minute under water, back in a few seconds at the surface; drowning hurts
 const under=on&&s.dd>.45;
 if(under){s.oxy=Math.max(0,s.oxy-dt*100/32);S.energy-=dt*.15;
  if(s.oxy<=0){S.hp-=dt*8;hurtT=Math.max(hurtT,.35);if(s.dv){s.dv=0;msg('Hết dưỡng khí! Đang ngoi lên...')}}
  else if(s.oxy<25&&!s.warn){s.warn=1;msg('Sắp hết hơi! Mau nổi lên')}}
 else{s.oxy=Math.min(100,s.oxy+dt*(on?22:40));if(s.oxy>40)s.warn=0}
 // an exhausted swimmer slips under
 if(on&&S.energy<=0){S.hp-=dt*1.6;hurtT=Math.max(hurtT,.2);s.dv=0;if((s.ex-=dt)<=0){s.ex=6;msg('Kiệt sức, sắp chết đuối! Bơi vào bờ hoặc trèo lên tàu')}}
 // rings and splashes at the surface, bubbles under it
 if(on){const mv=P.spd>.3,B=swBones(pl);
  if(s.dd<.35){if((s.rt-=dt)<=0){s.rt=mv?.38:1.1;ripple(P.x+Math.sin(P.a)*.4,P.z+Math.cos(P.a)*.4,mv?.9:1.1,mv?1.3:1.8)}
   if(mv&&s.c>.6){const k=Math.floor(s.ph/Math.PI);if(k!==s.lk){s.lk=k;const h=B[k%2?'handr':'handl'];if(h){h.getWorldPosition(_sv);for(let i=0;i<4;i++)sp1(_sv.x,WL+.05,_sv.z,(R()-.5)*1.2,1.2+R()*1.4,(R()-.5)*1.2,'#e8f4f8',.45,.07)}}
    if(R()<dt*(s.f>.5?14:7))sp1(P.x-Math.sin(P.a)*1+(R()-.5)*.4,WL+.04,P.z-Math.cos(P.a)*1+(R()-.5)*.4,(R()-.5)*.6,.8+R(),(R()-.5)*.6,'#eef6fa',.35,.06)}}
  else if((s.bt-=dt)<=0){s.bt=.45+R()*.4;if(B.head){B.head.getWorldPosition(_sv);bubble(_sv.x,_sv.y+.15,_sv.z,1+(R()*2|0))}}}
 updSwimFx(dt);
 const b=$('boxy'),sh=on&&(s.dd>.3||s.oxy<99);if(sh!==s.hs){s.hs=sh;b.classList.toggle('hide',!sh)}
 if(sh){bar('boxy',s.oxy,100);b.style.setProperty('--c',s.oxy<25?'#e0483a':'#5fd0e8')}}
// a sunken crate opens only for a diver down by it
const sunkReach=o=>P.swim&&SWM.dd>.6&&pl.g.position.y+.3-hAt(o.x,o.z)<2.3;

/* the view under water: a short blue-green fog, the surface's underside, a tint over the screen */
const UWC=new T.Color('#2a7488'),UWN=new T.Color('#0a2630'),UWS=new T.Color('#8cc9d6');
function uwView(da){const on=SWM.dd>.2&&camera.position.y<WL-.04&&!P.inCar&&!P.boat&&!P.mv;
 if(on){scene.fog.color.copy(UWN).lerp(UWC,da);scene.fog.near=.3;scene.fog.far=9+17*da;
  if(!scene.background||!scene.background.isColor)scene.background=new T.Color();scene.background.copy(scene.fog.color);
  for(const u of uwSheets)u.material.color.copy(UWS).multiplyScalar(.2+.8*da);moon.visible=false}
 if(on!==SWM.uw){SWM.uw=on;sky.visible=!on;stars.visible=!on;for(const u of uwSheets)u.visible=on;if(!on)scene.background=null;$('uw').classList.toggle('on',on)}}

/* other players in the water: the same stroke from what they send (sw: in deep water, dd: how deep) */
function peerSwim(p,s,dt,base){const st=p.sws||(p.sws={w:0,c:0,f:0,d:0,ph:0,bp:0,t:R()*9,dd:0,rt:0}),on=!!s.sw&&!s.in,sp=+s.sp||0;
 st.dd+=((on?clamp(+s.dd||0,0,6):0)-st.dd)*Math.min(1,dt*3);swimClock(st,on,sp,dt);if(st.w<.01)return false;
 swimPlace(p.c.g,p.x,p.z,p.a,base,st,st.dd);swimPose(p.c,st);
 if(on&&st.dd<.35&&(st.rt-=dt)<=0&&dist(p.x,p.z,fx(),fz())<60){st.rt=sp>.3?.45:1.2;ripple(p.x+Math.sin(p.a)*.4,p.z+Math.cos(p.a)*.4,.9,1.4)}
 return true}

/* sunken crates and the wreck on the sea bed */
function buildSunk(){const P_=[],M_=new T.Matrix4(),E_=new T.Euler(),Q_=new T.Quaternion(),V1=new T.Vector3(),V2=new T.Vector3(1,1,1);
 const put=(g,c,x,y,z,ry=0,rx=0,rz=0)=>{M_.compose(V1.set(x,y,z),Q_.setFromEuler(E_.set(rx,ry,rz,'YXZ')),V2);P_.push([g.applyMatrix4(M_),c])};
 const weed=(x,y,z,n,k)=>{for(let i=0;i<n;i++){const a=hash(k,i)*6.28,r=.5+hash(i,k)*.9,h=.6+hash(k+i,3)*1.1;put(new T.BoxGeometry(.06,h,.02).translate(0,h/2,0),i%2?'#3f6b3a':'#557a3c',x+Math.cos(a)*r,y,z+Math.sin(a)*r,a,(hash(i,k+1)-.5)*.5,(hash(k,i+2)-.5)*.5)}};
 for(const o of objs)if(o.sunk){const y=hAt(o.x,o.z),ry=hash(o.x|0,o.z|0)*6.28;
  if(o.ck=='wbox'){put(new T.BoxGeometry(1.1,.5,.7).translate(0,.25,0),'#5a4128',o.x,y,o.z,ry,0,.12);put(new T.CylinderGeometry(.35,.35,1.1,10,1,false,0,Math.PI).rotateZ(Math.PI/2).translate(0,.5,0),'#4a3520',o.x,y,o.z,ry,-.35,.12);
   for(const d of[-.35,.35])put(new T.BoxGeometry(.07,.88,.74).translate(d,.42,0),'#b8963a',o.x,y,o.z,ry,0,.12)}
  else{put(new T.BoxGeometry(1,.7,.72).translate(0,.35,0),'#6a5a3e',o.x,y,o.z,ry,.08,-.1);for(const d of[-.3,.3])put(new T.BoxGeometry(1.03,.08,.75).translate(0,.35+d,0),'#4a5a48',o.x,y,o.z,ry,.08,-.1)}
  weed(o.x,y,o.z,5,o.x|0)}
 // the wreck: an old wooden coaster on her side, half in the sand, her mast across the bottom
 {const a=WRK.a,y=hAt(WRK.x,WRK.z)-.55,L=22,sh=new T.Shape();sh.moveTo(-3,2.6);sh.lineTo(-2.7,.9);sh.lineTo(-1.5,0);sh.lineTo(1.5,0);sh.lineTo(2.7,.9);sh.lineTo(3,2.6);sh.lineTo(2.75,2.6);sh.lineTo(2.45,1);sh.lineTo(1.35,.25);sh.lineTo(-1.35,.25);sh.lineTo(-2.45,1);sh.lineTo(-2.75,2.6);sh.closePath();
  const hull=new T.ExtrudeGeometry(sh,{depth:L,bevelEnabled:false,steps:12}).translate(0,0,-L/2),pp=hull.attributes.position;
  for(let i=0;i<pp.count;i++){const z=pp.getZ(i),f=z>L*.18?1-Math.pow((z-L*.18)/(L*.32),2)*.92:z<-L*.38?.75:1;pp.setX(i,pp.getX(i)*f);if(z>L*.18)pp.setY(i,pp.getY(i)+Math.pow((z-L*.18)/(L*.32),2)*.9)}
  hull.computeVertexNormals();put(hull,'#4a3a2a',WRK.x,y,WRK.z,a,0,.42);
  for(let i=-4;i<=3;i++)if(i!=-1&&i!=2)put(new T.BoxGeometry(5.4,.22,.35).translate(0,2.35,i*2.3),i%2?'#3a2e22':'#4e3e2c',WRK.x,y,WRK.z,a,0,.42);
  for(let i=-3;i<=2;i++)put(new T.BoxGeometry(.3,2.4,.3).translate(-2.7,1.2,i*3),'#3e5a3a',WRK.x,y,WRK.z,a,0,.42);
  put(new T.CylinderGeometry(.22,.28,15,8).rotateZ(Math.PI/2),'#3e3226',WRK.x+Math.cos(a)*6+Math.sin(a)*2,hAt(WRK.x,WRK.z)+.2,WRK.z-Math.sin(a)*6+Math.cos(a)*2,a+.5);
  weed(WRK.x+Math.sin(a)*4,y+.5,WRK.z+Math.cos(a)*4,9,7);weed(WRK.x-Math.sin(a)*6,y+.5,WRK.z-Math.cos(a)*6,8,11)}
 const m=pmesh(P_);m.castShadow=false;scene.add(m)}

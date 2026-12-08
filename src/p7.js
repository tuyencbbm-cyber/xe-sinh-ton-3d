
/* ---------- render ---------- */
const sDir=new T.Vector3(),mDir=new T.Vector3(),cA=new T.Color(),cB=new T.Color();
const FOG={day:new T.Color('#b9d2e6'),dusk:new T.Color('#e9a77a'),night:new T.Color('#0c1426'),grey:new T.Color('#8c969e')};
let envKey='',envT=0;
function skyParams(){const t=S?S.time:10,da=S?dayAmt():1,wf=WX?(WX.type=='storm'?.38:WX.type=='rain'?.58:WX.type=='cloudy'?.8:1):1;
 const ang=(t-6)/12*Math.PI,el=Math.sin(ang)*68*Math.PI/180,az=Math.PI*.75+ang*.6;sDir.setFromSphericalCoords(1,Math.PI/2-el,az);
 const ma=((t+24-18.5)%24)/11*Math.PI;mDir.setFromSphericalCoords(1,Math.PI/2-Math.max(.15,Math.sin(ma)*1.1),az+Math.PI);
 return{t,da,wf,L:da*wf,dusk:clamp(1-Math.min(Math.abs(t-18.6),Math.abs(t-5.6))/1.3,0,1)}}
function setSky(u,p){const w=WX?WX.type:'clear';u.turbidity.value=w=='storm'?18:w=='rain'?12:w=='cloudy'?7:2.2;u.rayleigh.value=w=='clear'?2.1:.8;u.mieCoefficient.value=w=='clear'?.004:.012;u.mieDirectionalG.value=.82;u.sunPosition.value.copy(sDir)}
function updEnv(p,force){const key=(Math.round(p.t*4)/4)+(WX?WX.type:'');envT-=1;if(!force&&(key==envKey||envT>0))return;envKey=key;envT=20;
 setSky(envSky.material.uniforms,p);const rt=pmrem.fromScene(envSky.userData.scene,0,.1,1000);if(envRT)envRT.dispose();envRT=rt;scene.environment=rt.texture}
function applyQual(){const q=QL[qual];renderer.shadowMap.enabled=q.sh>0;sun.castShadow=q.sh>0;lightPool.forEach((l,i)=>l.visible=i<q.pl);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 if(q.sh){sun.shadow.mapSize.set(q.sh,q.sh);const c=sun.shadow.camera;c.left=c.bottom=-q.ext;c.right=c.top=q.ext;c.updateProjectionMatrix()}
 scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)});grassC.x=1e9;setupPost();layout()}
const FLC=['#ffffff','#f2a0c0','#ffe070','#c8a8ff','#ff9a7a'];
function updGrass(cx,cz){const GR=QL[qual].gr;for(const p of iGrass.parts.concat(iFlow.parts))p.im.visible=GR>0;if(!GR)return;
 if(dist(cx,cz,grassC.x,grassC.z)<6)return;grassC.x=cx;grassC.z=cz;const SP=1.5,n=Math.ceil(GR/SP),ox=Math.floor(cx/SP),oz=Math.floor(cz/SP);let gi=0,fi=0;
 const np=ponds.filter(p=>dist(p.x,p.z,cx,cz)<GR+30);const nl=LMK.filter(L=>L.k!='hoguom'&&L.k!='cauvang'&&dist(L.x,L.z,cx,cz)<GR+L.r);
 for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){const gx=ox+a,gz=oz+b,h=hash(gx,gz);if(h>.8)continue;const x=(gx+hash(gx+7,gz))*SP,z=(gz+hash(gx,gz+9))*SP;
  if(x<1||z<1||x>WS-1||z>WS-1||roadD(x,z)<10||(isNew(x,z)&&(x>coastX(z)-44||riverE(x,z)<3||inPort(x,z,2)||inBase(x,z,1)))||inStation(x,z,1)||(x>310&&x<361&&z>351&&z<359)||(inTown(x,z)&&inBld(x,z,-.6))||SCHOOLS.some(s=>s.town&&Math.abs(x-s.lot.x)<s.lot.hx&&Math.abs(z-s.lot.z)<s.lot.hz)||SHELLS.some(b=>Math.abs(x-b.x)<b.hx+.6&&Math.abs(z-b.z)<b.hz+.6)||inYard(x,z,-3)||inMine(x,z,-1.5)||np.some(p=>dist(x,z,p.x,p.z)<p.r+2.8)||nl.some(L=>dist(x,z,L.x,L.z)<L.r+4)||lmDeck(x,z)>-1e8)continue;const s=.6+hash(gz,gx)*.5,y=hAt(x,z);
  if(h<.045){iFlow.color(fi,FLC[(h*400|0)%5]);iFlow.set(fi++,x,y,z,h*60,s)}else{_c.setHSL(.23+hash(gx*3,gz)*.07,.5,.36+hash(gx,gz*3)*.2);for(const p of iGrass.parts)p.im.setColorAt(gi,_c);iGrass.set(gi++,x,y,z,h*40,s,0,0,.8+h*.6)}}
 for(const p of iGrass.parts){p.im.count=gi;if(p.im.instanceColor)p.im.instanceColor.needsUpdate=true}for(const p of iFlow.parts)p.im.count=fi}
const _q2=new T.Quaternion(),_e2=new T.Euler(0,0,0,'YXZ');
function render(dt){
 const p=skyParams(),{da,wf,L,dusk}=p,now=performance.now();
 setSky(sky.material.uniforms,p);updEnv(p);
 const sunUp=p.t>5.2&&p.t<18.8;
 if(sunUp){sun.position.copy(sDir).multiplyScalar(150);sun.color.setRGB(1,.92-dusk*.25,.82-dusk*.45);sun.intensity=(.25+2.3*Math.min(1,sDir.y*3))*wf}
 else{sun.position.copy(mDir).multiplyScalar(150);sun.color.set('#8fa8ff');sun.intensity=.95*(wf>.7?1:.55)}
 sun.position.add(_v.set(fx(),0,fz()));sun.target.position.set(fx(),0,fz());
 hemi.intensity=((.32+.04*L)+WX.flash*2)*(1-.5*tunDark);const bm=bloodNight();hemi.color.set(da>.4?'#d4e6ff':bm?'#b05050':'#5a6cb0');hemi.groundColor.set(da>.4?'#5a6a3a':'#141a24');
 scene.environmentIntensity=(.12+.38*L)*(1-.6*tunDark);vReflUpd(scene.environment,scene.environmentIntensity);
 cA.copy(FOG.night).lerp(FOG.day,da);if(dusk>0)cA.lerp(FOG.dusk,dusk*.55);if(wf<1)cA.lerp(cB.copy(FOG.grey).multiplyScalar(.2+.8*da),Math.min(1,(1-wf)*1.4));if(bm)cA.lerp(cB.set('#3a0606'),(1-da)*.85);if(WX.flash)cA.lerp(cB.set('#dfe6ff'),WX.flash*.6);
 scene.fog.color.copy(cA);scene.fog.near=da>.5?130*wf:10;scene.fog.far=Math.min(QL[qual].vd,(90+680*L)*(WX.type=='storm'?.7:1)+(1-da)*40);
 renderer.toneMappingExposure=.82+.04*da+WX.flash*.8;
 stars.material.opacity=(1-da)*(WX.type=='clear'?1:WX.type=='cloudy'?.3:0);stars.position.copy(camera.position);
 moon.visible=!sunUp||da<.6;moon.position.copy(mDir).multiplyScalar(800).add(camera.position);moon.material.opacity=(1-da)*(wf>.7?1:.25);moon.material.color.set(bm?'#ff5a40':'#ffffff');moon.scale.setScalar(bm?150:90);
 // clouds
 const ncl=WX.type=='clear'?10:WX.type=='cloudy'?20:28,cb=(.25+.75*Math.max(da,.05))*(WX.type=='storm'?.45:WX.type=='rain'?.65:1);for(const m of cloudMats)m.color.setScalar(cb);
 for(const c of clouds){c.x+=dt*(WX.type=='storm'?7:2.2);if(c.x>1500)c.x=-300;const I=iCloud[c.k],k=clouds.indexOf(c);k<ncl?I.set(c.i,c.x,c.y,c.z,c.ry,c.s,0,0,WX.type=='clear'?1:1.3):I.hide(c.i)}
 // glows & light pool
 const nightK=1-L,gv=nightK>.01;for(const g of glows){g.material.opacity=Math.min(.95,nightK*1.1);g.visible=gv}updCoast(dt,nightK);
 const fx0=fx(),fz0=fz(),src=lampSrc.concat(fires.map(f=>({x:f.x,y:f.y+1.2,z:f.z,f:1}))).map(s=>({s,d:dist(s.x,s.z,fx0,fz0)})).filter(o=>o.d<60).sort((a,b)=>a.d-b.d);
 lightPool.forEach((l,i)=>{const o=src[i];if(o){l.position.set(o.s.x,o.s.y,o.s.z);l.intensity=(o.s.f?26:18)*(o.s.f||o.s.tun?1:nightK)*(o.s.f?1+Math.sin(now/90+i)*.12:1);l.color.set(o.s.f?'#ff9a40':'#ffc880')}else l.intensity=0});
 for(let i=tracers.length-1;i>=0;i--){const t=tracers[i];t.t-=dt;if(t.t<=0){if(t.l){scene.remove(t.l);t.l.geometry.dispose()}if(t.s){scene.remove(t.s);glows.splice(glows.indexOf(t.s),1)}tracers.splice(i,1)}else if(t.s){t.s.material.opacity=1;t.s.visible=true}}
 // water & wet roads
 waterNM.offset.x+=dt*.02;waterNM.offset.y+=dt*.013;const wet=raining();for(const m of roadMat){m.roughness=wet?.25:.85}
 // vehicle
 {const fa=Math.sin(C.a),fc=Math.cos(C.a),VL=vt().len,hf=hAt(C.x+fa*1.6*VL,C.z+fc*1.6*VL),hb=hAt(C.x-fa*1.6*VL,C.z-fc*1.6*VL),hl=hAt(C.x+fc*1,C.z-fa*1),hr=hAt(C.x-fc*1,C.z+fa*1);
  VH.root.position.set(C.x,(hf+hb+hl+hr)/4,C.z);_e2.set(Math.atan2(hb-hf,3.2*VL),C.a,Math.atan2(hl-hr,2));VH.root.quaternion.setFromEuler(_e2);
  VH.spin+=C.v*dt/VH.wr;VH.wheels.forEach((w,i)=>{w.rotation.x=VH.spin;w.rotation.y=i<2?(P.inCar?(C.st||0)*.42:0):0});
  vanMods(VH,vanBits());if(!(P.inCar&&inp.shoot&&hasMod('mg'))){mgYaw*=Math.max(0,1-dt*1.5);VH.M.yaw.rotation.y=mgYaw}VH.LED.emissiveIntensity=S.furn.lights?2+nightK*3:0;
  VH.GL.emissiveIntensity=nightK*(P.inCar||Object.keys(S.furn).length?1.4:.2);VH.head.emissiveIntensity=P.inCar?.4+nightK*3:.1;VH.tail.emissiveIntensity=P.inCar?.15+nightK*1.6:.05;
  VH.spot.intensity=P.inCar?nightK*(S.furn.lights?90:55):0;VH.spot.distance=S.furn.lights?70:45;VH.marker.visible=!P.inCar;VH.marker.position.y=4.8+Math.sin(now/300)*.25}
 // flashlight: on by the clock, from 17:00 until 6:00 (and down in the mine's tunnels), whatever the weather
 const flOn=S.time>=17||S.time<6||tunDark>.5;
 if(!P.inCar&&flOn){const py=hAt(P.x,P.z);flash.position.set(P.x+Math.sin(P.a)*.3,py+1.6,P.z+Math.cos(P.a)*.3);flash.target.position.set(P.x+Math.sin(P.a)*8,py,P.z+Math.cos(P.a)*8);flash.intensity=Math.max(12,nightK*30)+(flashT>0?40:0)}else flash.intensity=0;
 // rain
 const rc=raining()&&tunDark<.5&&!SWM.uw?(WX.type=='storm'?RN:650):0;rain.visible=rc>0;
 if(rc){const pp=rainPos,wind=WX.type=='storm'?-4:-1.5,cx=camera.position.x,cz=camera.position.z,cy=camera.position.y;for(let i=0;i<rc;i++){const d=drops3[i];d.y-=dt*30;d.x+=wind*dt;if(d.y<-8){d.y=20+R()*4;d.x=(R()-.5)*60;d.z=(R()-.5)*60}const x=cx+d.x,z=cz+d.z,y=cy-6+d.y;pp[i*6]=x;pp[i*6+1]=y;pp[i*6+2]=z;pp[i*6+3]=x+wind*.05;pp[i*6+4]=y+.9;pp[i*6+5]=z}rainGeo.attributes.position.needsUpdate=true;rainGeo.setDrawRange(0,rc*2)}
 updGrass(fx(),fz());updFleet(dt);
 // camera
 if(P.inCar&&drag.t<=0&&Math.abs(C.v)>1.5)camYaw+=angd(C.a,camYaw)*Math.min(1,dt*2.2);
 if(P.boat&&drag.t<=0&&Math.abs(P.boat.v)>1.5)camYaw+=angd(P.boat.a,camYaw)*Math.min(1,dt*1.8);
 if(P.mv&&drag.t<=0&&(P.mv.air||Math.abs(P.mv.v)>1.5))camYaw+=angd(P.mv.a,camYaw)*Math.min(1,dt*(P.mv.air?2.6:2));
 if(!P.inCar&&P.act&&P.act!='dead'&&drag.t<=0&&!pcm)camYaw+=angd(P.a+.35,camYaw)*Math.min(1,dt*3);
 const tunC=!P.inCar&&!P.boat&&!P.mv&&inTun(P.x,P.z),swD=SWM.dd>.25&&!P.inCar&&!P.boat&&!P.mv,low=P.boat||P.under,gy=P.mv?P.mv.y:P.inCar?VH.root.position.y:P.boat?P.boat.y+P.boat.T.deck-.6:swD?pl.g.position.y+.35:low?Math.max(rawH(P.x,P.z,false),WL-1):Math.max(hAt(P.x,P.z),WL-1)+(P.fy||0)+(P.oy||0);let dd=P.mv?mvT(P.mv).cam[0]:P.inCar?12.5*Math.max(1,vt().len*.95):P.boat?P.boat.T.cam[0]:curB?3.2:tunC?5:swD?4.4:6;let hh=P.mv?mvT(P.mv).cam[1]:P.inCar?6:P.boat?(bridgeZone(P.x,P.z)?2.1:P.boat.T.cam[1]):curB?curB.H+6:tunC?2.5:swD?1.05:3.1;
 const lk=P.mv?2.4:P.inCar?1.9:swD?.2:1.35;
 {const pm=pcCam&&!P.inCar&&!P.boat&&!P.mv&&P.tur==null&&!swD&&!deadT?(curB?2:1):0;if(pm!=pcm){if(pm==2||pcm==2)camPit=0;pcm=pm;$('xh').classList.toggle('hide',!pm)}
  aimZ+=((pcm==1&&aimHold?1:0)-aimZ)*Math.min(1,dt*10)}
 if(pcm)pcCamera(gy,tunC);else{
 // vertical drag tilts the camera around the player: same distance, higher or lower angle; vehicles ease it back while moving
 if((P.inCar&&Math.abs(C.v)>1.5||P.boat&&Math.abs(P.boat.v)>1.5||P.mv&&(P.mv.air||Math.abs(P.mv.v)>1.5))&&drag.t<=0)camPit+=(0-camPit)*Math.min(1,dt*1.5);
 // inside a walk-in building the same drag tilts the view too: from straight down (the default) to eye level; the walls
 // below then pull the camera in, so it always stays in the room
 if(!curB&&camPit<-.55)camPit=-.55;   // stepping out of a building after looking around at eye level
 if(Math.abs(camPit)>.002){const h0=hh-lk,rr=curB?Math.min(7,Math.hypot(dd,h0)):Math.hypot(dd,h0),el=clamp(Math.atan2(h0,dd)+camPit,curB?.08:tunC||swD?-.15:-.25,curB?1.45:1.3);dd=rr*Math.cos(el);hh=lk+rr*Math.sin(el)}
 if(!P.boat&&!(P.mv&&P.mv.air)){const sx=Math.sin(camYaw),sz=Math.cos(camYaw);for(let t=curB?.5:1.5;t<dd;t+=curB?.25:.5){const px=fx()-sx*t,pz=fz()-sz*t,cy=lk+(hh-lk)*t/dd;let hit=false;near(px,pz,o=>{if(hit||curB&&o.t=='box'&&o.h&&o.h<cy-.3)return;if(o.t=='tree'&&!o.gone&&dist(px,pz,o.x,o.z)<o.r+.9)hit=true;else if(o.t=='clump'&&dist(px,pz,o.x,o.z)<o.r+.8)hit=true;else if(o.t=='box'&&Math.abs(px-o.x)<o.hx+.3&&Math.abs(pz-o.z)<o.hz+.3)hit=true});if(hit){dd=Math.max(2.2,t-.6);break}}}
 let tx=fx()-Math.sin(camYaw)*dd,tz=fz()-Math.cos(camYaw)*dd;
 if(curB&&curB.hx&&Math.abs(fx()-curB.x)<curB.hx+1&&Math.abs(fz()-curB.z)<curB.hz+1){const m=.45;tx=clamp(tx,curB.x-curB.hx+m,curB.x+curB.hx-m);tz=clamp(tz,curB.z-curB.hz+m,curB.z+curB.hz-m)}   // a ray out through a doorway still leaves the camera in the room
 const ty=Math.max(gy+hh,(low?lowH(tx,tz):hAt(tx,tz))+1.5);
 camera.position.x+=(tx-camera.position.x)*Math.min(1,dt*6);camera.position.z+=(tz-camera.position.z)*Math.min(1,dt*6);camera.position.y+=(ty-camera.position.y)*Math.min(1,dt*4);
 if(shake>0){camera.position.x+=(R()-.5)*shake;camera.position.y+=(R()-.5)*shake}
 camera.lookAt(fx(),gy+lk,fz());}

 // the roof is hidden while the camera looks down into a building; tilted below it, the ceiling comes back
 if(curB&&curB.mf)mfVis(curB,P.fy||0,camera.position.y-gy);
 else if(curB&&curB.rg)curB.rg.visible=camera.position.y<gy+curB.H-.3;
 const fv=baseFov()+(P.running&&!P.inCar?6:0)+(pcm==2?12:0)-aimZ*16;if(Math.abs(camera.fov-fv)>.05){camera.fov+=(fv-camera.fov)*Math.min(1,dt*5);camera.updateProjectionMatrix()}
 sky.position.copy(camera.position);
 updText(dt);tbar();uwView(da);updInst();farCull(dt);
 if(bloom){bloom.strength=.07+nightK*.4;composer.render()}else renderer.render(scene,camera);
 $('hurt').style.opacity=hurtT>0?hurtT:0;
}

/* ---------- screens & loop ---------- */
const pv=new T.Scene();const pvCam=new T.PerspectiveCamera(34,1,.1,60);let pvC=null,picking=false,pvT=null,pvF=0,pvAim=0,pvAimT=0,pvLY=0,pvTm=0;
let look=startLook('m'),pTab='face';
function pvSetup(){pv.background=new T.Color('#1d1a2c');pv.add(new T.HemisphereLight('#ffe8d0','#302840',1.5));const a=new T.DirectionalLight('#fff0dd',2.6);a.position.set(2,4,3);const b=new T.DirectionalLight('#7ab0ff',1.5);b.position.set(-3,2,-3);pv.add(a,b);
 const d=new T.Mesh(new T.CylinderGeometry(1.15,1.25,.14,48),STD('#ff7a1a',{roughness:.6}));d.position.y=-.07;pv.add(d);const r=new T.Mesh(new T.TorusGeometry(1.55,.02,6,64).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:'#ffb35a'}));pv.add(r)}
const ROWS={face:[['face','Gương mặt','sel'],['head','Cỡ đầu','sel'],['skin','Màu da','sw'],['hair','Kiểu tóc','sel'],['hairC','Màu tóc','sw'],['beard','Râu','sel']],
 wear:[['outfit','Bộ đồ','sel'],['outC','Màu đồ','sw'],['shirt','Áo','sel'],['shirtC','Màu áo','sw'],['pants','Quần, váy','sel'],['pantsC','Màu quần','sw'],['cape','Áo choàng','sel']],
 shoe:[['shoes','Giày dép','sel'],['shoesC','Màu giày','sw'],['hat','Mũ','sel']],
 acc:[['top','Trên đầu','sel'],['neck','Ở cổ','sel'],['eyes','Trên mặt','sel'],['back','Sau lưng','sel']]};
function pkRows(){$('pkRows').innerHTML=ROWS[pTab].filter(([k])=>!(k=='beard'&&look.g=='f')&&!(fashOn&&!fashShown(k))).map(([k,n,t])=>{const v=fashVal(look,k),pr=fashOn?fashCost(k,v):0;
 if(t=='sel'){const L=pkOpts(k),o=L.find(x=>x.id==v)||L[0];return`<div class="opt"><span>${n}</span><div class="sty"><button data-k="${k}" data-d="-1" aria-label="${n} trước">‹</button><b>${o.n}${pr?`<i class="pr">$${pr}</i>`:''}</b><button data-k="${k}" data-d="1" aria-label="${n} sau">›</button></div></div>`}
 return`<div class="opt"><span>${n}${pr?`<i class="pr">$${pr}</i>`:''}</span><div class="sw">${LK[k].map(c=>`<button data-k="${k}" data-c="${c||''}" class="${(look[k]||'')==(c||'')?'on':''}${c?'':' gc'}" style="${c?'background:'+c:''}" aria-label="${n}">${c?'':'Gốc'}</button>`).join('')}</div></div>`}).join('')||'<div class="opt"><span>Bộ đồ này đã có sẵn giày, mũ</span></div>';
 for(const b of $('ptab').children)b.classList.toggle('on',b.dataset.t==pTab);for(const b of $('pg').children)b.classList.toggle('on',b.dataset.g==look.g);if(fashOn)fashBtn()}
function pvBuild(cheer){clearTimeout(pvT);pvT=setTimeout(()=>{const rot=pvC?pvC.g.rotation.y:.35;if(pvC){pv.remove(pvC.g);pvC.mixer.stopAllAction()}pvC=buildLook(look);pv.add(pvC.g);pvC.g.rotation.y=rot;pvC.flap=2.2;if(cheer)oneA(pvC,'Cheer',{dur:1.6})},20)}
function showPick(){const a=NET.acct,n=$('pname');n.disabled=!!a;if(a)n.value=a.user;$('start').classList.add('hide');$('over').classList.add('hide');$('pick').classList.remove('hide');picking=true;pkRows();pvBuild(true)}
// the computer views. Over the shoulder: the camera sits behind the player and a little to the right, looking where the
// crosshair (the centre of the screen) points; it pulls in in front of trees and walls, and closer while aiming.
// First person in a building: the eyes at head height, the body hidden, the mouse looks around the room.
const _pcT=new T.Vector3();
function pcCamera(gy,tunC){const sx=Math.sin(camYaw),sz=Math.cos(camYaw),x=fx(),z=fz();
 if(pcm==2){const pit=clamp(camPit,-1.2,1.25),cp=Math.cos(pit),sp=Math.sin(pit),ey=gy+(P.sit?.95:1.5);
  camera.position.set(x+sx*.12,ey,z+sz*.12);_pcT.set(camera.position.x+sx*cp*10,ey-sp*10,camera.position.z+sz*cp*10)}
 else{const pit=clamp(camPit,tunC?-.35:-.6,tunC?.45:.85),cp=Math.cos(pit),sp=Math.sin(pit),rx=-Math.cos(camYaw),rz=Math.sin(camYaw),
   sh=.6+aimZ*.45,px=x+rx*sh,pz=z+rz*sh,py=gy+(P.sit?1.05:1.55)+aimZ*.2;let D=(tunC?2.6:3.4)-aimZ*.9;
  for(let t=.6;t<D;t+=.25){const qx=px-sx*t*cp,qz=pz-sz*t*cp,qy=py+sp*t;let hit=false;
   near(qx,qz,o=>{if(hit)return;if(o.t=='tree'&&!o.gone&&dist(qx,qz,o.x,o.z)<o.r+.5)hit=true;else if(o.t=='clump'&&dist(qx,qz,o.x,o.z)<o.r+.4)hit=true;
    else if(o.t=='box'&&Math.abs(qx-o.x)<o.hx+.25&&Math.abs(qz-o.z)<o.hz+.25&&!(o.h&&o.h<qy-gy-.2)&&!(Math.abs(x-o.x)<o.hx&&Math.abs(z-o.z)<o.hz))hit=true});if(hit){D=Math.max(.7,t-.35);break}}
  const cx=px-sx*D*cp,cz=pz-sz*D*cp;camera.position.set(cx,Math.max(py+D*sp,hAt(cx,cz)+.35),cz);_pcT.set(px+sx*cp*20,py-sp*20,pz+sz*cp*20)}
 if(shake>0){camera.position.x+=(R()-.5)*shake;camera.position.y+=(R()-.5)*shake}
 camera.lookAt(_pcT)}
function begin(){picking=false;document.body.classList.remove('off');['start','pick','over'].forEach(i=>$(i).classList.add('hide'));applyBtns();running=true;paused=false;update.n=undefined;camYaw=P.inCar?C.a:P.a;camPit=0;setTimeout(pcHint,1500);joyHome();camera.position.set(fx()-Math.sin(camYaw)*8,hAt(fx(),fz())+5,fz()-Math.cos(camYaw)*8);envKey='';hud(null);grassC.x=1e9;
 if(NET.want){if(NET.on)netSend({t:'look',look:S.char});else if(NET.authed)netHello();else netConnect()}
 msg(P.inCar?'Chào mừng trở lại, '+S.char.name+'!':'Trạm xăng ngay cạnh. Nói chuyện với chủ tiệm để mua bán.');tryLandscape()}
function gameOver(){running=false;document.body.classList.add('off');if(!TESTM){if(ACCG){accSave(null);accPush(true)}else store.del('xesinhton4');refreshLoad()}$('overTxt').textContent=`${S.char.name} sống sót ${S.day} ngày và hạ gục ${S.kills} zombie.`;$('over').classList.remove('hide')}
let last=0,rafT=0,frAcc=0;
function loop(t){requestAnimationFrame(loop);
 // frame cap: skip screen refreshes until a frame's worth of time has gathered (30 a second on a 60, 90 or 120 Hz screen)
 const iv=1000/fpsCap;frAcc+=Math.min(t-rafT,100);rafT=t;if(frAcc<iv-1.5)return;frAcc=Math.max(0,Math.min(frAcc-iv,iv));
 const dt=Math.min(.05,(t-last)/1000||0);last=t;const w0=performance.now();
 updAudio(dt);
 if(running){if(!paused&&!deadT)update(dt);if(deadT){deadT+=dt;updChar(pl,dt);if(deadT>2.4){deadT=0;gameOver()}}netFrame(dt);updTowns(dt);updNav(dt);drawCompass(dt);if(fashOn&&pvC)pvFrame(dt);else render(paused?0:dt);mmT-=dt;if(mmT<=0){mmT=.3;minimap()}}
 else if(picking&&pvC)pvFrame(dt);
 fpsTick(t,w0)}
function pvFrame(dt){{pvTm+=dt;const gy=pvC.g.rotation;if(drag.id!=null){gy.y-=camYaw-pvLY;pvAim=gy.y;pvAimT=3}else if(pvAimT>0){pvAimT-=dt;gy.y+=angd(pvAim,gy.y)*Math.min(1,dt*4)}else if(pTab=='face'){gy.y+=angd(Math.sin(pvTm*.7)*.35,gy.y)*Math.min(1,dt*2.5)}else gy.y+=dt*.35;pvLY=camYaw;if(!pvC.one)loopA(pvC,'Idle');updChar(pvC,dt);
  const fo=pTab=="face"?1:0;pvF+=(fo-pvF)*Math.min(1,dt*5);const ty=lerp(.9,1.3,pvF),dd=lerp(W<H?7.6:6.2,W<H?4.6:3.7,pvF);
  pvCam.aspect=W/H;pvCam.position.set(0,ty+lerp(.35,.12,pvF),dd);pvCam.lookAt(0,ty-(W<H?lerp(.55,.25,pvF):0),0);if(W>H)pvCam.setViewOffset(W,H,W*.21,0,W,H);else pvCam.clearViewOffset();pvCam.updateProjectionMatrix();renderer.render(pv,pvCam)}}
// on-screen counter (Cài đặt → Hiện số khung hình): frames drawn a second, and the game's own work per frame in ms (the graphics chip's time is not in it)
let fpsN=0,fpsW=0,fpsT0=0;
function fpsTick(t,w0){if(!fpsShow)return;fpsN++;fpsW+=performance.now()-w0;if(t-fpsT0>=500){const e=$('fpsI');e.classList.remove('hide');e.textContent=`${Math.round(fpsN*1000/(t-fpsT0))} FPS · ${(fpsW/fpsN).toFixed(1)} ms`;fpsN=fpsW=0;fpsT0=t}}
$('pg').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b||b.dataset.g==look.g)return;look=startLook(b.dataset.g);const n=$('pname');if(!n.disabled&&(n.value=='Minh'||n.value=='Lan'))n.value=look.g=='f'?'Lan':'Minh';pkRows();pvBuild(true)});
$('ptab').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;pTab=b.dataset.t;pkRows()});
$('pkRows').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;
 if(b.dataset.d){const L=pkOpts(k),i=L.findIndex(x=>x.id==fashVal(look,k)),id=L[(i+ +b.dataset.d+L.length)%L.length].id;if(k=='outfit'&&fashOn)setWear(look,id);else look[k]=id}else look[k]=b.dataset.c||null;
 if(k=='back'||k=='cape'){pvAim=Math.PI*.82;pvAimT=2.8}else if(pTab!='face'){pvAim=.2;pvAimT=2.4}
 pkRows();pvBuild(k=='top'||k=='back')});
$('bRand').onclick=()=>{if(fashOn){closeFash();return}const r=randLook(look.g,R,false);look=Object.assign(startLook(look.g),{head:look.head,face:r.face,skin:r.skin,hair:r.hair,hairC:r.hairC,beard:r.beard});pkRows();pvBuild(true)};
$('bNew').onclick=()=>{const a=NET.acct;if(a&&a.save&&!confirm('Chơi mới sẽ xóa tiến trình online của tài khoản '+a.user+'. Tiếp tục?'))return;au();tryLandscape();showPick()};
const accG=()=>{const a=NET.acct;ACCG=a?{k:a.k,user:a.user,srv:NET.want?NET.want.srv:''}:null};
$('bGo').onclick=()=>{if(fashOn){fashBuy();return}au();TESTM=false;accG();newGame(Object.assign({},look,{name:ACCG?ACCG.user:($('pname').value.trim()||'Bạn').slice(0,14)}));begin()};
$('bLoad').onclick=()=>{au();TESTM=false;accG();const a=NET.acct;if(load(a&&a.save)){if(a)S.char.name=a.user;begin()}else showPick()};
$('bAgain').onclick=()=>{showPick()};
// "Chạy thử": a play-alone test character holding everything in the game (all items, guns, tools, furniture, vans, mods,
// the tank and both planes parked beside the start); nothing it does is saved, so the real save stays as it was
$('bTest').onclick=()=>{au();tryLandscape();testGame();begin()};
// test vehicles: kind and the clear radius it needs; each goes to the nearest open, dry, flat ground around the start
const TESTMV=[['tank',6],['plane',8],['jet',9]];
function freeSpot(x0,z0,cl,taken){for(let r=10;r<160;r+=3)for(let i=0,n=Math.max(8,r*1.2|0);i<n;i++){const a=i/n*6.283,x=x0+Math.sin(a)*r,z=z0+Math.cos(a)*r;
 if(taken.some(([tx,tz,tr])=>dist(x,z,tx,tz)<tr+cl))continue;if(inBld(x,z,-cl)||inTun(x,z))continue;
 let ok=true;const h=hAt(x,z);if(h<WL+.4)continue;for(let k=0;k<8&&ok;k++){const b=k/8*6.283;if(Math.abs(hAt(x+Math.sin(b)*cl,z+Math.cos(b)*cl)-h)>1.2||hAt(x+Math.sin(b)*cl,z+Math.cos(b)*cl)<WL+.4)ok=false}if(!ok)continue;
 near(x,z,o=>{if(!ok||o.gone)return;if(o.hx!=null){if(Math.abs(x-o.x)<o.hx+cl&&Math.abs(z-o.z)<o.hz+cl)ok=false}else if(o.r!=null&&dist(x,z,o.x,o.z)<o.r+cl)ok=false});
 if(ok)return[x,z]}return[x0,z0]}
function testGame(){if(NET.want)netLeave();ACCG=null;TESTM=true;
 newGame(Object.assign({},look,{name:'Chạy thử'}));
 const big={ammo:300,shell:120,rammo:200,mgammo:999,mshell:40,tshell:40,rocket:40,grenade:20,stun:20,mine:20,c4:10,trap:20,flare:10,jerry:10,kit:10,medkit:20,bandage:20};
 for(const k in ITEMS)S.inv[k]=big[k]||99;
 for(const k of['axe','pick','rod','bat','jacket'].concat(GUNK))S.tools[k]=1;
 for(const f of FURN)S.furn[f.id]=1;for(const k of VTK)S.vans[k]=1;for(const m of MODS)S.mods[m.id]=1;
 S.money=99999;S.wpn='rifle';S.tank=100;S.food=S.water=S.energy=100;S.pee=0;
 buildVehicle(S.van);C.hp=carMax();C.fuel=fuelMax();
 const taken=[[P.x,P.z,3],[C.x,C.z,4]];for(const[k,cl]of TESTMV){const[x,z]=freeSpot(P.x,P.z,cl,taken);taken.push([x,z,cl]);mvGive(k,x,z)}}

addEventListener('visibilitychange',()=>{if(document.hidden&&running){save();accPush(true)}});
/* ---------- boot ---------- */
layout();
if(store.get('xesinhton4'))$('bLoad').classList.remove('hide');
loadAll(p=>{$('ldb').style.width=(p*100).toFixed(0)+'%';$('ldt').textContent='Đang tải mô hình 3D… '+(p*100|0)+'%'}).then(()=>{
 $('ldt').textContent='Đang dựng thế giới…';
 setTimeout(()=>{try{prepClips();buildItems();buildItems2();buildWorld();initParts();buildVehicle();mkNpcs();pvSetup();WX={type:'clear',t:90,flash:0,bolt:6};applyQual();updEnv(skyParams(),true);
  $('ld').classList.add('hide');for(const b of['bNew','bLoad','bOnline','bTest'])$(b).disabled=false;window.__ready=1;if(NET.openOnl)showOnline()}catch(e){$('ldt').textContent='Lỗi khi dựng thế giới: '+e.message;console.error(e)}},30)}).catch(e=>{$('ldt').textContent='Không tải được mô hình. Kiểm tra mạng rồi mở lại.';console.error(e)});
requestAnimationFrame(loop);

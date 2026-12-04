
/* ---------- stations & graveyards ---------- */
function rbox(w,h,d,c,x,y,z,par,o={}){const m=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(w,h,d)*.12),STD(c,o));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;par.add(m);return m}
const shopTex=()=>txtTex('TRẠM XĂNG','#c94f2c','#fff',256,64,34);
function buildStations(){
 const padT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#a9a498';g.fillRect(0,0,256,256);for(let i=0;i<3000;i++){const v=R()<.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${R()*.06})`;g.fillRect(R()*256,R()*256,2,2)}g.strokeStyle='rgba(90,86,80,.35)';g.lineWidth=2;for(let i=0;i<=256;i+=64){g.beginPath();g.moveTo(i,0);g.lineTo(i,256);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(256,i);g.stroke()}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(6,5);t.colorSpace=T.SRGBColorSpace;return t})();
 const padM=new T.MeshStandardMaterial({map:padT,roughness:.9}),sT=shopTex(),wcT=txtTex('WC','#2e5f9a','#fff',128,64,40);
 for(const s of stations){
  const pad=new T.Mesh(new T.BoxGeometry(56,.2,46),padM);pad.position.set(s.x,0,s.z);pad.receiveShadow=true;scene.add(pad);
  place('building_A',s.x+9,s.z+9,{s:6,ry:Math.PI,y:.1});objs.push({t:'box',x:s.x+9,z:s.z+9,hx:6.1,hz:6.1});
  place('tent',s.x-10,s.z-8,{s:14,y:.1});for(const[a,b]of[[-3.3,-3.3],[3.3,-3.3],[-3.3,3.3],[3.3,3.3]])objs.push({t:'post',x:s.x-10+a,z:s.z-8+b,r:.35});
  const g=new T.Group();g.position.set(s.x,0,s.z);scene.add(g);
  for(const px of[-12,-8]){rbox(.9,1.7,.7,'#2a9d8f',px,.95,-8,g);rbox(.95,.32,.75,'#ff7a1a',px,1.8,-8,g);rbox(.55,.38,.06,'#1e2830',px,1.35,-8.37,g,{roughness:.2});rbox(.12,.6,.12,'#2a2a2a',px+.42,1.1,-8.3,g);objs.push({t:'post',x:s.x+px,z:s.z-8,r:.6})}
  rbox(9,.25,2,'#d9d4c8',-10,.22,-8,g);
  rbox(2.4,2.7,2.4,'#5b86b8',21,1.45,-5,g);rbox(2.7,.22,2.7,'#3a5f8a',21,2.9,-5,g);rbox(.95,1.9,.06,'#e8e4da',21,1.05,-6.22,g);
  const w=new T.Mesh(new T.PlaneGeometry(1.1,.55),new T.MeshBasicMaterial({map:wcT}));w.position.set(21,2.35,-6.24);w.rotation.y=Math.PI;g.add(w);objs.push({t:'wc',x:s.x+21,z:s.z-5,r:1.4});
  rbox(.35,7.5,.35,'#555a60',-25,3.75,-13,g);const sg=new T.Mesh(new T.BoxGeometry(5.2,1.4,.25),[STD('#c94f2c'),STD('#c94f2c'),STD('#c94f2c'),STD('#c94f2c'),new T.MeshBasicMaterial({map:sT}),new T.MeshBasicMaterial({map:sT})]);sg.position.set(-25,7.2,-13);g.add(sg);objs.push({t:'post',x:s.x-25,z:s.z-13,r:.4});
  for(const[x,z,ry]of[[-27,-21,0],[24,-21,Math.PI]]){const l=place('streetlight',s.x+x,s.z+z,{s:6,ry,y:0});const b=META.streetlight.box;_v.set(b.max.x*6*.86,b.max.y*6*.93,0).applyAxisAngle(new T.Vector3(0,1,0),ry);glow(s.x+x+_v.x,_v.y,s.z+z+_v.z,4.5);objs.push({t:'post',x:s.x+x,z:s.z+z,r:.3})}
  glow(s.x-10,6.6,s.z-8,7,'#fff3d0');glow(s.x+9,3.6,s.z+2.6,4,'#ffe6b0',false);
  place('bench',s.x+3.5,s.z+1.6,{s:6,ry:Math.PI,y:.1});place('trash_A',s.x+6.5,s.z+1.6,{s:6,y:.1});place('hydrant',s.x-3,s.z+1.5,{s:6,y:.1});
  place('dumpster',s.x+21,s.z+13,{s:6,ry:-Math.PI/2,y:.1});objs.push({t:'box',x:s.x+21,z:s.z+13,hx:1.2,hz:1.9});
  place('crate_big',s.x+17,s.z+2.5,{s:7,ry:.4,y:.1});place('barrel',s.x+18.6,s.z+4.2,{s:7,y:.1});place('sack',s.x+16.6,s.z+4.4,{s:7,ry:1,y:.1});objs.push({t:'post',x:s.x+17.6,z:s.z+3.4,r:1.3});
  place('car_taxi',s.x-3,s.z+12,{s:5,ry:.35,y:.1});objs.push({t:'box',x:s.x-3,z:s.z+12,hx:1.6,hz:2.3});
 }
}
function buildYards(){
 for(const y of yards){
  place('crypt',y.x,y.z+8,{s:1.1,ry:Math.PI});objs.push({t:'box',x:y.x,z:y.z+8,hx:3.6,hz:4.6});
  const GR=['grave_A','grave_B','gravestone','gravemarker'];let k=0;
  for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){if(i==0)continue;const gx=y.x+i*4.2,gz=y.z-3-j*4.5,m=GR[(k++)%4];place(m,gx,gz,{s:m=='gravestone'||m=='gravemarker'?1.6:1,ry:Math.PI+(hash(i,j)-.5)*.3});objs.push({t:'post',x:gx,z:gz,r:.7})}
  for(let i=-3;i<=3;i++){if(Math.abs(i)<1)continue;const f=i%3==0?'hfence_broken':'hfence';place(f,y.x+i*4.2,y.z-17,{s:1});place('hfence',y.x+i*4.2,y.z+16,{s:1})}
  for(let j=-3;j<=3;j++){place(j%2?'hfence':'hfence_broken',y.x-15,y.z+j*4.6,{s:1,ry:Math.PI/2});place('hfence',y.x+15,y.z+j*4.6,{s:1,ry:Math.PI/2})}
  objs.push({t:'box',x:y.x-9,z:y.z-17,hx:6.3,hz:.3},{t:'box',x:y.x+9,z:y.z-17,hx:6.3,hz:.3},{t:'box',x:y.x,z:y.z+16,hx:15,hz:.3},{t:'box',x:y.x-15,z:y.z,hx:.3,hz:16},{t:'box',x:y.x+15,z:y.z,hx:.3,hz:16});
  for(const s of[-1,1]){place('lantern',y.x+s*3,y.z-17.8,{s:1.5});glow(y.x+s*3,1.1,y.z-17.8,3.4,'#ffc070')}
  for(const[a,b]of[[-11,9],[10,-12]]){place('dead_L',y.x+a,y.z+b,{s:1.2,ry:a});objs.push({t:'post',x:y.x+a,z:y.z+b,r:.4})}
  for(const[a,b]of[[-6,-15],[7,-14.5],[12,4]]){place('pumpkin_lit',y.x+a,y.z+b,{s:1.3,ry:R()*6});glow(y.x+a,.6,y.z+b,2.2,'#ff9a30',false)}
  place('skull',y.x+2,y.z-7,{s:1.2});place('ribcage',y.x-5,y.z-9,{s:1.2,ry:1});
 }
}

/* ---------- characters ---------- */
const CS_=.78,UPPER=new Set(['spine','chest','upperarml','lowerarml','wristl','handl','handslotl','upperarmr','lowerarmr','wristr','handr','handslotr','head']);
let SHOOT_ADD=null;
function prepClips(){const src=CLIP['1H_Ranged_Shoot'].clone();src.tracks=src.tracks.filter(t=>UPPER.has(t.name.split('.')[0]));SHOOT_ADD=T.AnimationUtils.makeClipAdditive(src,0,CLIP.Idle);SHOOT_ADD.name='shoot_add'}
const ITEMG={};
function buildItems(){
 ITEMG.axe=()=>LIB.axe.clone();
 ITEMG.pick=()=>{const g=new T.Group();const h=new T.Mesh(new T.CylinderGeometry(.045,.055,1.15,8),STD('#8a5a32'));h.position.y=.3;g.add(h);const b=new T.Mesh(new RoundedBoxGeometry(.16,.16,.2,2,.03),STD('#6a6e74',{metalness:.3}));b.position.y=.82;g.add(b);for(const s of[-1,1]){const c=new T.Mesh(new T.ConeGeometry(.07,.46,7),STD('#9aa0a6',{metalness:.4,roughness:.4}));c.rotation.z=-s*Math.PI/2*1.15;c.position.set(s*.3,.78,0);g.add(c)}g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g};
 ITEMG.knife=()=>{let g;if(LIB.dagger){g=LIB.dagger.clone()}else{g=new T.Group();const h=new T.Mesh(new T.CylinderGeometry(.04,.045,.2,8),STD('#5a3a22'));h.position.y=.02;g.add(h);const b=new T.Mesh(new T.BoxGeometry(.02,.32,.07),STD('#c9ced4',{metalness:.6,roughness:.3}));b.position.y=.3;g.add(b)}g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g};
 ITEMG.gun=()=>{const g=new T.Group();const body=new T.Mesh(new RoundedBoxGeometry(.13,.15,.5,2,.03),STD('#33363c',{metalness:.5,roughness:.35}));body.position.set(0,.16,.12);g.add(body);const sl=new T.Mesh(new RoundedBoxGeometry(.11,.06,.46,2,.02),STD('#4a4e56',{metalness:.6,roughness:.3}));sl.position.set(0,.25,.13);g.add(sl);const gr=new T.Mesh(new RoundedBoxGeometry(.11,.3,.14,2,.03),STD('#6a4630'));gr.position.set(0,0,-.04);gr.rotation.x=-.25;g.add(gr);g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.rotation.y=2.04;/* hand slot: +x points forward in the aim pose */return g};
}
function makeChar(type,{hat=true,zombie=false,items=false}={}){
 const m=SU.clone(CHR[type]);m.scale.setScalar(CS_);
 m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;if(!hat&&/Hat|Helmet|Hood_?$|_Hood$/.test(o.name))o.visible=false;if(/Eyes/.test(o.name)){o.material=o.material.clone();o.material.emissive=new T.Color('#ff5a2a');o.material.emissiveIntensity=2.5}}});
 const g=new T.Group();g.add(m);scene.add(g);
 const c={g,m,mixer:new T.AnimationMixer(m),acts:{},cur:null,curA:null,one:null,hand:m.getObjectByName('handslotr'),it:{}};
 if(items&&c.hand){for(const k of['axe','pick','gun','knife']){const it=ITEMG[k]();it.visible=false;c.hand.add(it);c.it[k]=it}addHandItems(c)}
 return c;
}
function act(c,n){return c.acts[n]||(c.acts[n]=c.mixer.clipAction(n=='shoot_add'?SHOOT_ADD:CLIP[n]))}
function loopA(c,n,ts=1,fade=.22){if(c.one)return;if(c.cur===n){c.curA.timeScale=ts;return}const a=act(c,n);a.enabled=true;a.setLoop(T.LoopRepeat,Infinity);a.reset();a.timeScale=ts;a.setEffectiveWeight(1);a.play();if(c.curA&&c.curA!==a)a.crossFadeFrom(c.curA,fade,false);c.cur=n;c.curA=a}
function oneA(c,n,{dur=0,fade=.14,hold=false,hitAt=null,onHit=null,onEnd=null}={}){if(c===pl&&NET.on)netEv({k:'a',an:n,dur});const a=act(c,n),cl=CLIP[n];a.enabled=true;a.reset();a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;a.timeScale=dur?cl.duration/dur:1;a.setEffectiveWeight(1);a.play();if(c.curA&&c.curA!==a)a.crossFadeFrom(c.curA,fade,false);c.cur='!'+n;c.curA=a;c.one={a,hitAt,onHit,onEnd,hold,hd:false,done:false}}
function updChar(c,dt){c.mixer.update(dt);if(c.anim&&c.anim.length)animAcc(c,performance.now()/1000);const o=c.one;if(!o)return;const a=o.a,p=a.time/a.getClip().duration;
 if(!o.hd&&o.hitAt!=null&&p>=o.hitAt){o.hd=true;o.onHit&&o.onHit()}
 if(!o.done&&(p>=.995||!a.isRunning())){o.done=true;const e=o.onEnd;if(!o.hold)c.one=null;e&&e()}}
function shootAnim(c){const a=act(c,'shoot_add');a.reset();a.setLoop(T.LoopOnce,1);a.clampWhenFinished=false;a.timeScale=1.9;a.setEffectiveWeight(1);a.play()}
function showItem(c,k){for(const n in c.it)c.it[n].visible=n===k}
function removeChar(c){scene.remove(c.g);c.mixer.stopAllAction()}

/* ---------- vehicle ---------- */
let VH=null;
function buildVehicle(){
 const root=new T.Group();scene.add(root);
 const tr=LIB.truck.clone();tr.scale.setScalar(5);tr.position.y=-META.truck.box.min.y*5;tr.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});root.add(tr);
 const wheels=['front_left','front_right','rear_left','rear_right'].map(n=>{const w=tr.getObjectByName('spacetruck_wheel_'+n);if(w)w.rotation.order='YXZ';return w}).filter(Boolean);
 const cp=new T.Group();root.add(cp);
 const cream='#efe6d0',teal='#2a9d8f';
 rbox(2.42,2.15,2.6,cream,0,2.25,-1.0,cp);rbox(2.36,.62,1.45,cream,0,3.02,.5,cp);
 rbox(2.46,.22,2.64,teal,0,1.62,-1.0,cp);rbox(2.46,.07,2.64,'#e07a2a',0,1.8,-1.0,cp);rbox(2.4,.16,1.47,teal,0,2.78,.5,cp);
 const GL=new T.MeshStandardMaterial({color:'#1c2a36',roughness:.1,metalness:.5,emissive:'#ffb35a',emissiveIntensity:0});
 const win=(w,h,d,x,y,z)=>{const m=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,.04),GL);m.position.set(x,y,z);cp.add(m)};
 for(const s of[-1,1]){win(.06,.62,1.1,s*1.22,2.55,-.85);win(.06,.4,.7,s*1.19,3.05,.55)}win(1.4,.32,.06,0,3.07,1.24);win(.7,.6,.06,.45,2.55,-2.31);
 rbox(.9,1.75,.06,shade(cream,.9),-.45,2.1,-2.32,cp);rbox(.08,.05,.18,'#c8ccd0',-.1,2.15,-2.37,cp);
 for(const s of[-1,1])rbox(.05,2.2,.05,'#8a8e94',s*.32+.75,2.3,-2.36,cp);for(let y=1.4;y<3.3;y+=.35)rbox(.68,.04,.04,'#8a8e94',.75,y,-2.36,cp);
 rbox(.7,.28,.7,'#d8d8d2',0,3.48,-1.4,cp);rbox(.16,.16,2.9,'#c84a2a',1.26,3.15,-.6,cp);
 const solar=new T.Group();cp.add(solar);{const s=LIB.solarpanel.clone();s.scale.setScalar(2.6);s.position.set(-.1,3.36,-.7);s.traverse(o=>{if(o.isMesh)o.castShadow=true});solar.add(s)}
 const armor=new T.Group();cp.add(armor);for(const s of[-1,1]){rbox(.1,.55,4.2,'#6b7178',s*1.3,1.05,-.1,armor,{metalness:.5,roughness:.45})}rbox(2.3,.42,.18,'#585e64',0,.8,2.35,armor,{metalness:.5,roughness:.45});for(const x of[-.7,0,.7])rbox(.1,.7,.12,'#585e64',x,1.05,2.37,armor,{metalness:.5});
 const LED=new T.MeshStandardMaterial({color:'#ffffff',emissive:'#eaf6ff',emissiveIntensity:0});const led=new T.Mesh(new RoundedBoxGeometry(1.5,.14,.14,2,.03),LED);led.position.set(0,3.33,1.23);cp.add(led);
 const head=new T.MeshStandardMaterial({color:'#fff6c8',emissive:'#fff2c0',emissiveIntensity:.2});for(const s of[-1,1]){const h=new T.Mesh(new T.CircleGeometry(.16,12),head);h.position.set(s*.78,.95,2.32);cp.add(h)}
 const spot=new T.SpotLight('#fff1cc',0,45,.5,.45,1.1);spot.position.set(0,1.4,2.4);spot.target.position.set(0,0,24);root.add(spot,spot.target);
 const marker=new T.Mesh(new T.ConeGeometry(.45,1,8),new T.MeshBasicMaterial({color:'#ff7a1a'}));marker.rotation.x=Math.PI;marker.position.y=4.6;root.add(marker);
 VH={root,tr,wheels,solar,armor,led,LED,GL,head,spot,marker,spin:0};
}

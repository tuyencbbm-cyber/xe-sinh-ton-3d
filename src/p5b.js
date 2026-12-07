
/* ---------- state ---------- */
let S,P,C,zs=[],drops=[],fires=[],comp=null,WX,pl=null,npcs=[],running=false,paused=false,tab='inv',camYaw=0,camPit=0,TESTM=false,busy=0,busy0=1,wcKind='';
let curTg=null,shotCd=0,actCd=0,zsp=0,flashT=0,hurtT=0,shake=0,hudT=0,mmT=0,saveT=0,aimT=0,gunT=0,deadT=0;
function mkNpcs(){for(const n of npcs)removeChar(n.c);npcs=[];const r=rng(77),pk=a=>a[r()*a.length|0];
 stations.forEach((s,i)=>{const look=randLook(r()<.5?'m':'f',r,false),c=buildLook(look);const sz=inSafe(s.x,s.z);npcs.push({name:KEEPN[i],kind:'keep',look,x:sz?s.x-3.5:s.x+9,z:sz?s.z-9:s.z+1.8,a:sz?-Math.PI/2:Math.PI,c,q:null,emo:3+r()*5})});
 // wanderers walk up and down the verge of a main road in the old lands
 const wc=[];for(const rd of ROADS)if(!rd.ring&&(rd.k=='M'||rd.k=='S'))for(let s=60;s<rd.len-60;s+=30){const[x,z]=roadPt(rd,s);if(x>40&&x<OLD-40&&z>40&&z<OLD-40&&!inRing(x,z,25)&&dist(x,z,SZ.x,SZ.z)>SZ.r+15)wc.push([rd,s])}
 for(let i=0;i<8;i++){const[rd,s]=wc[r()*wc.length|0];r();const side=r()<.5?-1:1,p=s+(r()-.5)*30,look=randLook(['m','f','f','m','m','f','m','f'][i],r,true),c=buildLook(look),lo=Math.max(25,p-45),hi=Math.min(rd.len-25,p+45);
  const n={name:WANN[i],kind:'wand',look,c,rd,off:side*(rd.hw+3.5),lo,hi,p:(lo+hi)/2,dir:1,x:0,z:0,a:0,q:null,emo:4+r()*6};wandPos(n);npcs.push(n)}
 npcs.push({name:'Lão Hắc',kind:'arms',look:Object.assign(randLook('m',r,false),{hat:'none',beard:'Barbarian'}),x:SZARM.x+2.4,z:SZARM.z-1.5,a:-Math.PI/2,q:null,emo:3},{name:'Anh Phát',kind:'cars',look:randLook('m',r,false),x:331,z:370.2,a:Math.PI,q:null,emo:5});
 npcs.push({name:'Chị Mai',kind:'fash',look:Object.assign(randLook('f',r,false),{face:'Blush',hair:'Mage',hairC:'#5a3520',outfit:'Mage',outC:'#c8457a',hat:'none',cape:'none',top:'flower',eyes:'glasses'}),x:SZFASH.x+6.2,z:SZFASH.z,a:-Math.PI/2,q:null,emo:4});
 for(const n of npcs)if(!n.c)n.c=buildLook(n.look);
 fashDolls();
 npcs.forEach(n=>{if(n.kind=='keep'||n.kind=='wand')newQuest(n)})}
// a wanderer's spot on the verge: arc length n.p along road n.rd, n.off to the side, facing the way it walks
function wandPos(n){const[x,z]=roadPt(n.rd,n.p),[dx,dz]=roadDir(n.rd,n.p);n.x=x+dz*n.off;n.z=z-dx*n.off;n.a=Math.atan2(dx*n.dir,dz*n.dir)}
function newQuest(n){n.q=Object.assign({},QUESTS[R()*QUESTS.length|0])}
function buildPlayer(){if(pl)removeChar(pl);pl=buildLook(S.char,{items:true});}
function newGame(ch){
 S={char:ch,hp:100,food:90,water:90,energy:100,pee:10,money:60,day:1,time:8,tank:0,inv:{bottle:2,can:1},tools:{},wpn:'knife',furn:{},kills:0,van:'van',vans:{van:1},mods:{}};
 P={x:RD+4.5,z:RD+56,a:Math.PI,inCar:false,jy:0,vy:0};C={x:RD,z:RD+60,a:Math.PI,v:0,vx:0,vz:0,fuel:40,hp:100};fires=[];reset(null);
}
function reset(cd){
 if(!VT[S.van])S.van='van';S.vans=S.vans||{van:1};S.vans[S.van]=1;S.mods=S.mods||{};if(!VH||VH.type!==S.van)buildVehicle(S.van);
 for(const q of zs)removeChar(q.c);zs=[];for(const d of drops)scene.remove(d.m);drops=[];
 for(const f of fires)if(f.m)scene.remove(f.m);for(const f of fires)makeFire(f);
 if(comp){removeChar(comp.c);comp=null}
 if(cd){const look=cd.look||randLook('m');const c=buildLook(look,{items:true});showItem(c,'gun');comp={name:cd.name,look,hp:cd.hp,x:P.x+2,z:P.z+2,a:0,cd:0,c}}
 clearAnims();clearSea();removeDrop();buildTraps();buildMil();initFleet();P.mv=null;buildMV();
 WX={type:'clear',t:90,flash:0,bolt:6};busy=0;P.act=null;P.sit=false;deadT=0;camYaw=P.inCar?C.a:P.a;buildPlayer();
 for(const o of objs)if(o.max){o.hp=o.max;o.gone=0;refresh(o)}
}
const carMax=()=>vt().hp+(S.furn.armor?100:0);
function save(){if(!S||S.hp<=0||TESTM)return;const d=JSON.stringify({S,P:P.boat?(P.boat.shore?{x:P.boat.shore[0],z:P.boat.shore[1],a:P.a,inCar:false}:{x:PORT.x1-4,z:clamp(P.boat.z,PORT.z0+4,PORT.z1-4),a:P.a,inCar:false}):{x:P.x,z:P.z,a:P.a,inCar:P.inCar},C,fires:fires.map(f=>({x:f.x,z:f.z,life:f.life})),comp:comp?{name:comp.name,look:comp.look,hp:comp.hp}:null});if(ACCG)accSave(d);else store.set('xesinhton4',d)}
function load(src){let raw;try{raw=src||store.get('xesinhton4');const d=JSON.parse(raw);if(!d||!d.S)return false;S=d.S;P=d.P;P.tur=null;C=d.C;fires=d.fires||[];if(!S.char.face)S.char=Object.assign({},LOOKDEF[S.char.g=='f'?'f':'m'],{name:S.char.name});if(!S.wpn){S.tools.gun=1;S.wpn='gun'}P.jy=0;P.vy=0;P.act=null;reset(d.comp);return true}catch(e){if(raw){console.error('Không đọc được bản lưu',e);try{store.set('xesinhton4_loi',raw)}catch(_){}}return false}}

/* ---------- audio ---------- */
let AC=null;
function au(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state=='suspended')AC.resume()}catch(e){AC=null}}
function snd(dur,vol,freq){if(!AC)return;try{const n=AC.sampleRate*dur|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(R()*2-1)*Math.pow(1-i/n,2.2);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=freq;g.gain.value=vol;s.connect(f);f.connect(g);g.connect(sndOut());s.start()}catch(e){}}

/* ---------- helpers ---------- */
let msgTO=0;function msg(t){const m=$('msg');m.textContent=t;m.classList.add('on');clearTimeout(msgTO);msgTO=setTimeout(()=>m.classList.remove('on'),2400)}
const curW=()=>GUNS[S.wpn]&&S.tools[S.wpn]?S.wpn:'knife',night=()=>S.time>=19.3||S.time<5.2,raining=()=>WX.type=='rain'||WX.type=='storm';
const fx=()=>P.inCar?C.x:P.x,fz=()=>P.inCar?C.z:P.z;
const nearFire=(x,z,d=9)=>fires.some(f=>dist(x,z,f.x,f.z)<d);
const nearCar=(d=5)=>P.inCar||dist(P.x,P.z,C.x,C.z)<d;
const add=(k,n)=>{S.inv[k]=(S.inv[k]||0)+n};
const nearShop=()=>stations.some(s=>dist(fx(),fz(),s.x,s.z)<34);
const fmtT=t=>String(t|0).padStart(2,'0')+':'+String((t%1)*60|0).padStart(2,'0');
const WNAME={clear:'Trời quang',cloudy:'Nhiều mây',rain:'Mưa',storm:'Giông bão'};
function dayAmt(){const t=S.time;if(t>=6.5&&t<18)return 1;if(t>=18&&t<20)return 1-(t-18)/2;if(t>=4.5&&t<6.5)return(t-4.5)/2;return 0}

/* ---------- particles, text, falling trees ---------- */
const PG=new T.BoxGeometry(1,1,1),DUSTG=new T.IcosahedronGeometry(.5,0),parts=[];let pI=0;
function initParts(){for(let i=0;i<160;i++){const m=new T.Mesh(PG,STD('#fff'));m.visible=false;scene.add(m);parts.push({m,l:0,L:1,vx:0,vy:0,vz:0,g:12,k:'',s:.1})}}
function sp1(x,y,z,vx,vy,vz,c,l,s,k='chip',sx=1,sy=1,sz=1){const p=parts[pI=(pI+1)%parts.length];p.m.material=STD(c,{roughness:.8});p.m.geometry=k=='dust'?DUSTG:PG;p.m.position.set(x,y,z);p.m.visible=true;p.m.scale.set(s*sx,s*sy,s*sz);p.m.rotation.set(R()*6,R()*6,R()*6);Object.assign(p,{vx,vy,vz,l,L:l,k,s,sx,sy,sz,g:k=='leaf'?1.4:k=='dust'?-1.2:k=='spark'?6:12,rx:(R()-.5)*12})}
function puff(x,y,z,c,n,sp=4){for(let i=0;i<n;i++){const a=R()*6.28,v=sp*R();sp1(x,y,z,Math.cos(a)*v,1+R()*sp,Math.sin(a)*v,c,.5+R()*.4,.13)}}
function chips(x,y,z,dx,dz,c,n){for(let i=0;i<n;i++){const v=2+R()*4;sp1(x,y+R()*.3,z,dx*v+(R()-.5)*3,2+R()*3.5,dz*v+(R()-.5)*3,c,.9+R()*.5,.07+R()*.07,'chip',1.6,.5,1)}}
function leaves(x,y,z,n,c,r=1.6){for(let i=0;i<n;i++)sp1(x+(R()-.5)*r*2,y+(R()-.5)*r,z+(R()-.5)*r*2,(R()-.5)*1.5,-.3-R()*.5,(R()-.5)*1.5,c,2+R()*1.5,.16,'leaf',1,.15,.7)}
function dust(x,y,z,n,c='#b8a888',r=.6){for(let i=0;i<n;i++)sp1(x+(R()-.5)*r,y,z+(R()-.5)*r,(R()-.5)*1.4,.25+R()*.5,(R()-.5)*1.4,c,.6+R()*.5,.16+R()*.12,'dust')}
function updParts(dt){for(const p of parts)if(p.l>0){p.l-=dt;if(p.l<=0){p.m.visible=false;continue}
 const m=p.m;p.vy-=p.g*dt;if(p.k=='leaf'){p.vx+=Math.sin(p.l*5+p.rx)*dt*2;p.vx*=.97;p.vz*=.97;p.vy=Math.max(p.vy,-1.1)}if(p.k=='dust'){p.vx*=.95;p.vz*=.95;const f=1+(1-p.l/p.L)*1.3;m.scale.setScalar(p.s*f*Math.min(1,p.l*2.5))}
 m.position.x+=p.vx*dt;m.position.y+=p.vy*dt;m.position.z+=p.vz*dt;m.rotation.x+=p.rx*dt;m.rotation.z+=p.rx*.7*dt;
 const gy=hAt(m.position.x,m.position.z)+.03;if(m.position.y<gy){m.position.y=gy;if(p.k=='chip'||p.k=='spark'){p.vy*=-.3;p.vx*=.5;p.vz*=.5;p.rx*=.5}else{p.vy=0;p.vx*=.8;p.vz*=.8}}
 if(p.k!='dust'&&p.l<.3)m.scale.set(p.s*p.sx*p.l/.3,p.s*p.sy*p.l/.3,p.s*p.sz*p.l/.3)}}
const ftx=[];
function ftext(t,x,y,z,c){const e=document.createElement('div');e.className='ft';e.textContent=t;e.style.color=c||'#fff';$('fx').appendChild(e);ftx.push({e,x,y,z,t:0})}
function updText(dt){for(let i=ftx.length-1;i>=0;i--){const f=ftx[i];f.t+=dt;_v.set(f.x,f.y+f.t*1.1,f.z).project(camera);if(f.t>1.3||_v.z>1){f.e.remove();ftx.splice(i,1);continue}f.e.style.transform=`translate(${(_v.x*.5+.5)*W}px,${(-_v.y*.5+.5)*H}px) translate(-50%,-50%) scale(${1+Math.max(0,.25-f.t)*1.6})`;f.e.style.opacity=Math.min(1,(1.3-f.t)*2.5)}}
const falls=[],TSC={tree_A:5.5,tree_B:5.5,leaf_A:1,leaf_B:1,pine_orange:1,pine_yellow:1.2};
function fell(o,dx,dz){const g=new T.Group();g.position.set(o.x,o.y-.2,o.z);const m=LIB[o.m].clone();m.scale.setScalar(TSC[o.m]*o.sc);m.rotation.y=o.ry;const mats=[];m.traverse(q=>{if(q.isMesh){q.castShadow=true;const c=q.material.userData.crown;if(c||o.m[0]!='l'){q.material=o.m[0]=='t'?windMat(q.material,0,1):q.material.clone();c?q.material.color.set(TREEC(o)):q.material.color.multiply(_c.set(TREEC(o)));mats.push(q.material)}}});g.add(m);scene.add(g);falls.push({g,mats,ax:new T.Vector3(dz,0,-dx).normalize(),t:0,dx,dz,o,land:0});snd(.6,.35,500)}
function updFalls(dt){for(let i=falls.length-1;i>=0;i--){const f=falls[i];f.t+=dt;const u=Math.min(1,f.t/1.1);f.g.quaternion.setFromAxisAngle(f.ax,u*u*1.5+(u>=1?Math.sin(Math.min(1,(f.t-1.1)*4)*3.14)*.04:0));
 if(u>=1&&!f.land){f.land=1;const o=f.o,h=5*o.sc,n=S.tools.axe?3:2;snd(.5,.8,160);shake=Math.max(shake,.3);const lx=o.x+f.dx*h,lz=o.z+f.dz*h,ly=hAt(lx,lz);dust(lx,ly+.2,lz,10,'#a89878',2.5);dust(o.x+f.dx*1.5,o.y+.2,o.z+f.dz*1.5,6,'#a89878',1.5);leaves(lx,ly+1.2,lz,12,o.m[0]=='p'?'#d07a3a':'#3f8a4a',2);add('wood',n);ftext('+'+n+' Gỗ',lx,ly+1.5,lz,'#f0c080')}
 if(f.t>2.9)f.g.position.y-=dt*1.6;if(f.t>4){scene.remove(f.g);f.mats.forEach(m=>m.dispose());falls.splice(i,1)}}}
function makeFire(f){const g=new T.Group();f.y=hAt(f.x,f.z);for(let k=0;k<8;k++){const a=k/8*6.28,s=new T.Mesh(new T.DodecahedronGeometry(.17,0),STD(k%2?'#8a8a84':'#767670',{flatShading:true}));s.position.set(Math.cos(a)*.62,.1,Math.sin(a)*.62);s.castShadow=true;g.add(s)}
 for(let k=0;k<3;k++){const l=new T.Mesh(new T.CylinderGeometry(.09,.09,1.1,6),STD('#5a4030'));l.rotation.set(Math.PI/2,k*1.05,0);l.position.y=.16;g.add(l)}
 const FM=new T.MeshStandardMaterial({color:'#ff8a2a',emissive:'#ff7a20',emissiveIntensity:2.2,transparent:true,opacity:.92}),FI=new T.MeshStandardMaterial({color:'#ffe07a',emissive:'#ffd060',emissiveIntensity:3});
 const fl=new T.Mesh(new T.ConeGeometry(.4,1.1,7),FM);fl.position.y=.62;g.add(fl);const fi=new T.Mesh(new T.ConeGeometry(.22,.75,6),FI);fi.position.y=.48;g.add(fi);g.position.set(f.x,f.y,f.z);scene.add(g);f.m=g;f.fl=fl;f.gl=glow(f.x,f.y+1,f.z,4,'#ffa040',false)}

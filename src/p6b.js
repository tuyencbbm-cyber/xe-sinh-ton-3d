
/* ---------- online multiplayer ---------- */
// Mỗi người tự mô phỏng nhân vật, chiếc xe và zombie quanh mình rồi gửi trạng thái cho người khác.
// Máy chủ giữ đồng hồ ngày/đêm và thời tiết chung cho cả phòng.
const NET={ws:null,id:0,on:false,want:null,fatal:false,room:'',peers:new Map(),rz:new Map(),rzl:[],stT:0,zsT:0,retry:0,zid:0,chatOpen:false};
const NETV=2;
const allZ=()=>NET.on&&NET.rzl.length?zs.concat(NET.rzl):zs;
const r2=v=>Math.round(v*100)/100;
const netDefaultSrv=()=>store.get('xs4_srv')||'';
function wsURL(s){s=(s||'').trim();if(!s)return(location.protocol=='https:'?'wss://':'ws://')+location.host+'/ws';
 if(/^https?:\/\//i.test(s))s=s.replace(/^http/i,'ws');else if(!/^wss?:\/\//i.test(s))s='wss://'+s;
 const u=new URL(s);if(u.pathname=='/'||!u.pathname)u.pathname='/ws';return u.toString()}
function netSend(m){if(NET.ws&&NET.ws.readyState==1)try{NET.ws.send(JSON.stringify(m))}catch(e){}}
function netEv(e){if(NET.on)netSend(Object.assign({t:'ev'},e))}
function netConnect(){
 if(!NET.want||NET.ws)return;let ws;
 try{ws=new WebSocket(wsURL(NET.want.srv))}catch(e){msg('Địa chỉ máy chủ không hợp lệ');NET.want=null;onlineUI();return}
 NET.ws=ws;NET.fatal=false;
 ws.onopen=()=>{NET.retry=0;netSend({t:'hello',v:NETV,room:NET.want.room,name:S?S.char.name:'Bạn',look:S?S.char:null})};
 ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}try{netMsg(m)}catch(x){console.error(x)}};
 ws.onclose=()=>{const was=NET.on;NET.ws=null;NET.on=false;netClear();onlineUI();
  if(NET.want&&!NET.fatal){if(running)msg(was?'Mất kết nối máy chủ, đang thử lại…':'Chưa kết nối được máy chủ, đang thử lại…');NET.retry=Math.min(30,(NET.retry||2)*1.6);setTimeout(netConnect,NET.retry*1000)}};
 ws.onerror=()=>{};
}
function netLeave(){NET.want=null;const w=NET.ws;NET.ws=null;NET.on=false;if(w)try{w.close()}catch(e){}netClear();onlineUI()}
function netClear(){for(const p of NET.peers.values())dropPeer(p);NET.peers.clear();for(const z of NET.rz.values())removeChar(z.c);NET.rz.clear();NET.rzl=[]}
function netMsg(m){
 if(m.t=='welcome'){NET.on=true;NET.id=m.id;NET.room=m.room;for(const p of m.players)addPeer(p);onlineUI();if(running)msg(`Đã vào phòng ${m.room}`+(m.players.length?` cùng ${m.players.length} người`:'. Gửi lời mời cho bạn bè trong Cài đặt'))}
 else if(m.t=='err'){NET.fatal=true;NET.want=null;msg(m.msg);onlineUI()}
 else if(m.t=='world')netWorld(m);
 else if(m.t=='join'){const old=NET.peers.get(m.id);if(old){dropPeer(old);NET.peers.delete(m.id)}addPeer(m);if(!old)chatLine(null,m.name+' đã vào phòng')}
 else if(m.t=='leave'){const p=NET.peers.get(m.id);if(p){chatLine(null,p.name+' đã rời phòng');dropPeer(p);NET.peers.delete(m.id)}dropOwnerZ(m.id)}
 else if(m.t=='st'){const p=NET.peers.get(m.id);if(p)p.s=m.s}
 else if(m.t=='zs')netZs(m.from,m.z);
 else if(m.t=='ev')netEvIn(m);
 else if(m.t=='chat')chatLine(m.name,m.text,m.from==NET.id);
 else if(m.t=='hitZ'){const q=zs.find(z=>z.id===m.id);if(q&&q.st!='dead')hurtZ(q,clamp(+m.dmg||0,0,60),clamp(+m.ax||0,-3,3),clamp(+m.az||0,-3,3),m.from)}
 else if(m.t=='dmg')netDmg(clamp(+m.n||0,0,40),m.from);
 else if(m.t=='kill'){if(!S)return;const n=clamp(m.n|0,0,20);S.kills++;S.money+=n;ftext('+$'+n,fx(),hAt(fx(),fz())+2.2,fz(),'#ffd84a')}
}
function netWorld(m){if(!S)return;
 let d=Math.abs(m.time-S.time);d=Math.min(d,24-d);if(d>.06||m.day!=S.day){S.time=m.time;S.day=m.day}
 WX.t=999;if(WX.type!=m.wx&&WXT_OK.has(m.wx)){WX.type=m.wx;if(running)msg(m.wx=='storm'?'Giông bão kéo đến! Tìm chỗ trú':WNAME[m.wx])}}
const WXT_OK=new Set(['clear','cloudy','rain','storm']);
function netDmg(n,from){if(!running||!S||S.hp<=0||deadT)return;
 if(P.inCar){C.hp-=S.furn.armor?2.5:6;shake=.15}
 else{S.hp-=n*(S.tools.jacket?.7:1);hurtT=.5;shake=.2;if(busy>0){busy=0;$('prog').classList.add('hide');msg('Bị tấn công! Chạy đi!');standUp()}if(!P.act&&!P.sit&&!pl.one)oneA(pl,'Hit_A',{dur:.35})}snd(.12,.3,700)}

/* peers */
const HEX=/^#[0-9a-f]{6}$/i;
function safeLook(l){const d=LOOKDEF[l&&l.g=='f'?'f':'m'],o=Object.assign({},d);if(!l)return o;
 for(const k of['face','hair','beard','outfit','hat','cape','top','back','eyes'])if(LK[k].some(x=>x.id===l[k]))o[k]=l[k];
 if(HEX.test(l.skin||''))o.skin=l.skin;if(HEX.test(l.hairC||''))o.hairC=l.hairC;o.outC=HEX.test(l.outC||'')?l.outC:null;return o}
function mkVan(){const r=VH.root.clone(true),rm=[];r.children[VH.root.children.indexOf(VH.marker)].visible=false;
 const cp=r.children[VH.root.children.indexOf(VH.solar.parent)],kid=o=>cp.children[VH.solar.parent.children.indexOf(o)],v={root:r,solar:kid(VH.solar),armor:kid(VH.armor),led:kid(VH.led)};
 r.traverse(o=>{if(o.isLight)rm.push(o)});rm.forEach(o=>o.parent.remove(o));scene.add(r);return v}
function addPeer(m){if(m.id==NET.id)return;const look=safeLook(m.look),c=buildLook(look,{items:true});c.g.visible=false;
 const tag=document.createElement('div');tag.className='nt';const nm=document.createElement('b');nm.textContent=m.name||'Bạn';const hb=document.createElement('i');hb.appendChild(document.createElement('u'));tag.append(nm,hb);$('fx').appendChild(tag);
 const p={id:m.id,name:m.name||'Bạn',look,c,van:mkVan(),tag,s:m.st||null,x:0,z:0,a:0,cx:0,cz:0,ca:0,init:false,an:''};NET.peers.set(m.id,p);return p}
function dropPeer(p){removeChar(p.c);scene.remove(p.van.root);p.tag.remove()}
function placeVan(root,x,z,a){const fa=Math.sin(a),fc=Math.cos(a),hf=hAt(x+fa*1.6,z+fc*1.6),hb=hAt(x-fa*1.6,z-fc*1.6),hl=hAt(x+fc,z-fa),hr=hAt(x-fc,z+fa);
 root.position.set(x,(hf+hb+hl+hr)/4,z);_e2.set(Math.atan2(hb-hf,3.2),a,Math.atan2(hl-hr,2));root.quaternion.setFromEuler(_e2)}
function vanPush(e,rad,x,z,a){const f=[Math.sin(a),Math.cos(a)];for(const k of[-1.4,0,1.4]){const cx=x+f[0]*k,cz=z+f[1]*k,d=dist(e.x,e.z,cx,cz),m=1.25+rad;if(d<m&&d>0){e.x=cx+(e.x-cx)/d*m;e.z=cz+(e.z-cz)/d*m}}}
function netPush(e,rad){if(!NET.on)return;for(const p of NET.peers.values())if(p.init)vanPush(e,rad,p.cx,p.cz,p.ca)}
const peerPos=p=>p.s.in?[p.cx,p.cz]:[p.x,p.z];
function updPeers(dt){const k=Math.min(1,dt*10),ox=fx(),oz=fz();
 for(const p of NET.peers.values()){const s=p.s,c=p.c;if(!s||typeof s.x!='number'){c.g.visible=false;p.van.root.visible=false;p.tag.style.display='none';continue}
  const car=Array.isArray(s.car)?s.car:[s.x,s.z,0];
  if(!p.init||dist(p.x,p.z,s.x,s.z)>25){p.x=s.x;p.z=s.z;p.a=s.a}else{p.x+=(s.x-p.x)*k;p.z+=(s.z-p.z)*k;p.a+=angd(s.a,p.a)*k}
  if(!p.init||dist(p.cx,p.cz,car[0],car[1])>25){p.cx=car[0];p.cz=car[1];p.ca=car[2]}else{p.cx+=(car[0]-p.cx)*k;p.cz+=(car[1]-p.cz)*k;p.ca+=angd(car[2],p.ca)*k}
  p.init=true;
  p.van.root.visible=true;placeVan(p.van.root,p.cx,p.cz,p.ca);const f=s.f|0;p.van.solar.visible=!!(f&1);p.van.armor.visible=!!(f&2);p.van.led.visible=!!(f&4);
  const vis=!s.in;c.g.visible=vis;
  if(vis){c.g.position.set(p.x,hAt(p.x,p.z)+(+s.y||0),p.z);c.g.rotation.y=p.a;
   if(s.an!=p.an){if(p.an=='d'||s.an=='d')c.one=null;if(s.an=='d')oneA(c,'Death_A',{hold:true,dur:1.1});p.an=s.an}
   if(!c.one){const sp=+s.sp||0;if(s.an=='s')loopA(c,'Sit_Floor_Idle');else if(s.an=='j')loopA(c,'Jump_Idle',1,.12);else if(s.an=='r')loopA(c,'Running_A',clamp(sp/4.6,.8,1.6));else if(s.an=='w')loopA(c,'Walking_A',clamp(sp/2.3,.6,1.7));else loopA(c,'Idle')}
   const w=['gun','axe','pick','bat','shotgun','rod'].includes(s.w)?s.w:'knife';if(c.it[w]&&!c.it[w].visible)showItem(c,w);
   if(dist(p.x,p.z,ox,oz)<120)updChar(c,dt)}
  const[tx,tz]=peerPos(p),d=dist(tx,tz,ox,oz);
  _v.set(tx,hAt(tx,tz)+(s.in?4.6:2.25+(+s.y||0)),tz).project(camera);
  if(_v.z>1||d>140){p.tag.style.display='none'}else{p.tag.style.display='';p.tag.style.transform=`translate(${(_v.x*.5+.5)*W}px,${(-_v.y*.5+.5)*H}px) translate(-50%,-100%)`;p.tag.lastChild.firstChild.style.width=clamp(+s.hp||0,0,100)+'%';p.tag.classList.toggle('dead',s.an=='d')}}}
function netEvIn(m){const p=NET.peers.get(m.from);if(!p||!p.s)return;const ok=n=>typeof n=='number'&&isFinite(n);
 if(m.k=='a'&&CLIP[m.an]&&!/^(Sit|Death)/.test(m.an)&&!p.s.in){if(/Melee/.test(m.an))showItem(p.c,'knife');oneA(p.c,m.an,{dur:clamp(+m.dur||0,0,3)});if(/Melee/.test(m.an)){const d=dist(p.x,p.z,fx(),fz());if(d<30)snd(.09,.16*(1-d/30),1800)}}
 else if(m.k=='s'&&[m.x1,m.y1,m.z1,m.x2,m.y2,m.z2].every(ok)){shootFx(m.x1,m.y1,m.z1,m.x2,m.y2,m.z2);if(m.p&&!p.s.in){showItem(p.c,'gun');shootAnim(p.c)}const d=dist(m.x1,m.z1,fx(),fz());if(d<60)snd(.14,.5*(1-d/60),2600)}}

/* zombies owned by others */
const ZST=['rise','walk','atk','hit','dead'];
function zLook(seed){const zr=rng(seed);return randLook(zr()<.5?'m':'f',zr,false)}
function netZs(owner,list){if(!Array.isArray(list))return;const now=performance.now();
 for(const e of list.slice(0,40)){if(!Array.isArray(e)||e.length<8)continue;const[id,seed,sk,x,z,a,st,run,br]=e;if(![id,seed,x,z,a].every(v=>typeof v=='number'&&isFinite(v)))continue;
  const key=owner+':'+id;let q=NET.rz.get(key);
  if(!q){const c=sk?makeChar(sk==1?'Skeleton_Minion':'Skeleton_Rogue'):buildLook(zLook(seed|0),{zombie:true});if(br)c.g.scale.setScalar(1.6);q={remote:true,owner,id,c,brute:!!br,sk:!!sk,run:!!run,x:x/10,z:z/10,a:a/100,y:hAt(x/10,z/10),st:'',tx:0,tz:0,ta:0,seen:0,hitCd:0};NET.rz.set(key,q)}
  q.tx=x/10;q.tz=z/10;q.ta=a/100;q.seen=now;const ns=ZST[st]||'walk';
  if(ns!=q.st){const c=q.c;q.st=ns;c.one=null;
   if(ns=='rise')oneA(c,'Spawn_Ground_Skeletons',{dur:2.2});else if(ns=='atk')oneA(c,Math.random()<.5?'Unarmed_Melee_Attack_Punch_A':'Unarmed_Melee_Attack_Punch_B',{dur:1});else if(ns=='hit')oneA(c,'Hit_A',{dur:.42});else if(ns=='dead'){q.dt=0;oneA(c,q.sk?'Death_C_Skeletons':'Death_A',{hold:true,dur:q.sk?1.5:1})}}}
 NET.rzl=[...NET.rz.values()]}
function dropOwnerZ(owner){for(const[k,q]of NET.rz)if(q.owner===owner){removeChar(q.c);NET.rz.delete(k)}NET.rzl=[...NET.rz.values()]}
function updRZ(dt){const now=performance.now(),k=Math.min(1,dt*9);let ch=false;
 for(const[key,q]of NET.rz){if(now-q.seen>1500){removeChar(q.c);NET.rz.delete(key);ch=true;continue}
  const mv=dist(q.x,q.z,q.tx,q.tz);if(mv>15){q.x=q.tx;q.z=q.tz}else{q.x+=(q.tx-q.x)*k;q.z+=(q.tz-q.z)*k}q.a+=angd(q.ta,q.a)*k;q.y=hAt(q.x,q.z);q.hitCd-=dt;
  let sink=0;if(q.st=='dead'){q.dt+=dt;if(q.dt>2.4)sink=(q.dt-2.4)*.7}
  if(q.st=='walk'&&!q.c.one)q.run?loopA(q.c,'Running_A',1):loopA(q.c,'Walking_D_Skeletons',1.2);
  q.c.g.position.set(q.x,q.y-sink,q.z);q.c.g.rotation.y=q.a;if(dist(q.x,q.z,fx(),fz())<120)updChar(q.c,dt)}
 if(ch)NET.rzl=[...NET.rz.values()]}

/* per-frame */
function netState(){const an=deadT||S.hp<=0?'d':P.sit?'s':P.jy>0?'j':P.spd>5.5?'r':P.spd>.3?'w':'i';
 return{x:r2(P.x),z:r2(P.z),a:r2(P.a),y:r2(P.jy||0),an,sp:r2(P.spd||0),w:P.act=='chop'?'axe':P.act=='mine'?'pick':P.act=='fish'?'rod':handItem(),in:P.inCar?1:0,car:[r2(C.x),r2(C.z),r2(C.a)],hp:Math.round(S.hp),f:(S.furn.solar?1:0)|(S.furn.armor?2:0)|(S.furn.lights?4:0)}}
function netFrame(dt){if(!NET.on||!S)return;
 NET.stT-=dt;if(NET.stT<=0){NET.stT=.1;netSend({t:'st',s:netState()})}
 NET.zsT-=dt;if(NET.zsT<=0){NET.zsT=.12;const l=[];for(const q of zs){if(q.st=='dead'&&q.dt>3)continue;l.push([q.id,q.seed,q.skT||0,Math.round(q.x*10),Math.round(q.z*10),Math.round(q.a*100),Math.max(0,ZST.indexOf(q.st)),q.run?1:0,q.brute?1:0])}if(l.length||NET.zsWas)netSend({t:'zs',z:l});NET.zsWas=l.length}
 updPeers(dt);updRZ(dt)}
const nearPeers=(r=70)=>{if(!NET.on)return 0;let n=0;for(const p of NET.peers.values())if(p.s&&p.init){const[x,z]=peerPos(p);if(dist(x,z,fx(),fz())<r)n++}return n};
// nearest living peer for a zombie at (x,z): [peer,x,z,d]
function zPeer(x,z){let b=null;if(!NET.on)return b;for(const p of NET.peers.values()){if(!p.s||!p.init||p.s.an=='d')continue;const[px,pz]=peerPos(p),d=dist(x,z,px,pz);if(d<70&&(!b||d<b[3]))b=[p,px,pz,d]}return b}
function tpTo(id){const p=NET.peers.get(id);if(!p||!p.init){msg('Chưa thấy vị trí của người này');return}if(deadT)return;
 const[x,z]=peerPos(p),a=p.s.in?p.ca:p.a,sx=Math.cos(a)*5,sz=-Math.sin(a)*5;
 C.x=clamp(x+sx,4,WS-4);C.z=clamp(z+sz,4,WS-4);C.a=a;C.v=C.vx=C.vz=0;collide(C,1.3);
 if(P.inCar){P.x=C.x;P.z=C.z}else{P.x=clamp(x-sx*.5,3,WS-3);P.z=clamp(z-sz*.5,3,WS-3);collide(P,.45)}
 P.sit=false;P.act=null;pl.one=null;grassC.x=1e9;camYaw=P.inCar?C.a:P.a;camera.position.set(fx()-Math.sin(camYaw)*8,hAt(fx(),fz())+5,fz()-Math.cos(camYaw)*8);
 if(comp){comp.x=P.x+1.5;comp.z=P.z+1.5}closeMenu();msg('Đã đến chỗ '+p.name)}
function inviteLink(){const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('phong',NET.want?NET.want.room:NET.room);if(NET.want&&NET.want.srv)u.searchParams.set('mc',NET.want.srv);return u.toString()}
async function copyInvite(){const t=inviteLink();try{await navigator.clipboard.writeText(t);msg('Đã chép đường dẫn mời. Gửi cho bạn bè nhé!')}catch(e){msg('Đường dẫn mời: '+t)}}

/* chat */
const chatLog=[];
function chatLine(name,text,mine){const el=$('chat'),d=document.createElement('div');if(name){const b=document.createElement('b');b.textContent=name+': ';if(mine)b.className='me';d.appendChild(b)}else d.className='sys';d.appendChild(document.createTextNode(text));el.appendChild(d);chatLog.push(d);
 while(chatLog.length>6)chatLog.shift().remove();setTimeout(()=>d.classList.add('old'),9000)}
function openChat(){if(!NET.on||!running)return;NET.chatOpen=true;for(const k in K)K[k]=0;$('chatF').classList.remove('hide');const i=$('chatIn');i.value='';i.focus()}
function closeChat(){NET.chatOpen=false;$('chatF').classList.add('hide');$('chatIn').blur()}
$('chatF').addEventListener('submit',e=>{e.preventDefault();const t=$('chatIn').value.trim();if(t)netSend({t:'chat',text:t.slice(0,120)});closeChat()});
$('chatIn').addEventListener('keydown',e=>{e.stopPropagation();if(e.key=='Escape')closeChat()});
$('chatIn').addEventListener('blur',()=>setTimeout(()=>{if(NET.chatOpen&&document.activeElement!=$('chatIn'))closeChat()},150));
$('bChat').onclick=()=>NET.chatOpen?closeChat():openChat();

/* lobby UI */
function onlineUI(){const w=NET.want;$('onChip').classList.toggle('hide',!w);if(w)$('onChipT').textContent=`Chơi trực tuyến · phòng ${w.room}`+(NET.on?' · đã kết nối':'');
 $('bChat').classList.toggle('hide',!NET.on)}
function showOnline(){$('start').classList.add('hide');$('onl').classList.remove('hide');$('oRoom').value=NET.want?NET.want.room:($('oRoom').value||randRoom());$('oSrv').value=NET.want?NET.want.srv:netDefaultSrv();$('oSt').textContent='';
 $('oSrvRow').classList.toggle('hide',!needSrv()&&!$('oSrv').value)}
const needSrv=()=>!/^https?:$/.test(location.protocol)||/github\.io$|claude|usercontent|playdrop/.test(location.hostname);
function randRoom(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=A[R()*A.length|0];return s}
$('bOnline').onclick=()=>{au();showOnline()};
$('oBack').onclick=()=>{$('onl').classList.add('hide');$('start').classList.remove('hide')};
$('oSrvShow').onclick=()=>$('oSrvRow').classList.remove('hide');
$('oNew').onclick=()=>{$('oRoom').value=randRoom()};
$('oGo').onclick=()=>{const room=$('oRoom').value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8),srv=$('oSrv').value.trim();
 if(!room){$('oSt').textContent='Nhập mã phòng (chữ và số)';return}
 if(needSrv()&&!srv){$('oSrvRow').classList.remove('hide');$('oSt').textContent='Trang này không có máy chủ riêng. Nhập địa chỉ máy chủ game (ví dụ ten-game.onrender.com)';return}
 try{wsURL(srv)}catch(e){$('oSt').textContent='Địa chỉ máy chủ không hợp lệ';return}
 store.set('xs4_srv',srv);NET.want={room,srv};NET.fatal=false;$('onl').classList.add('hide');$('start').classList.remove('hide');onlineUI()};
$('onChipX').onclick=()=>{netLeave()};
{const q=new URLSearchParams(location.search),r=q.get('phong');if(r){const room=r.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8),srv=(q.get('mc')||'').slice(0,200);if(room){NET.want={room,srv:srv||netDefaultSrv()};onlineUI()}}}

/* in-game settings section */
const escH=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function onlineSet(){let h=`<h3>Chơi trực tuyến</h3>`;
 if(NET.want){
  h+=`<div class="row"><div class="t"><b>Phòng ${escH(NET.want.room)}</b><small>${NET.on?`${NET.peers.size+1} người đang chơi. Gửi đường dẫn mời để bạn bè vào cùng phòng.`:'Đang kết nối máy chủ…'}</small></div><button class="btn o" data-a="inv8">Chép lời mời</button></div>`;
  for(const p of NET.peers.values()){const s=p.s;h+=`<div class="row"><div class="t"><b>${escH(p.name)}</b><small>${!s?'Đang vào game…':s.an=='d'?'Đã gục ngã':s.in?'Đang lái xe':'Máu '+(s.hp|0)}</small></div><button class="btn" data-a="tp:${p.id}" ${p.init?'':'disabled'}>Đến chỗ</button></div>`}
  h+=`<div class="row"><div class="t"><b>Rời phòng</b><small>Tiếp tục chơi một mình, giữ nguyên đồ đạc</small></div><button class="btn" data-a="leave">Rời phòng</button></div>`}
 else{h+=`<p class="note">Vào cùng một mã phòng để chơi chung thế giới với bạn bè: cùng ngày đêm, thời tiết và cùng đánh zombie. Đồ đạc của bạn vẫn giữ nguyên.</p>
  <div class="row"><div class="t"><b>Mã phòng</b></div><input id="sRoom" class="inp" maxlength="8" value="${escH(NET.sug||(NET.sug=randRoom()))}" aria-label="Mã phòng"></div>
  <div class="row ${needSrv()?'':'hide'}"><div class="t"><b>Máy chủ</b></div><input id="sSrv" class="inp" maxlength="200" placeholder="ten-game.onrender.com" value="${escH(netDefaultSrv())}" aria-label="Địa chỉ máy chủ"></div>
  <button class="btn o" data-a="join">Vào phòng</button>`}
 return h}
function showJoin(){const room=$('sRoom').value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8),srv=$('sSrv')?$('sSrv').value.trim():'';
 if(!room){msg('Nhập mã phòng (chữ và số)');return}if(needSrv()&&!srv){msg('Nhập địa chỉ máy chủ game');return}
 try{wsURL(srv)}catch(e){msg('Địa chỉ máy chủ không hợp lệ');return}
 store.set('xs4_srv',srv);NET.want={room,srv};NET.fatal=false;netConnect();onlineUI();renderMenu()}
// refresh the online list while the settings tab is open
setInterval(()=>{if(paused&&tab=='set'&&!$('menu').classList.contains('hide')&&document.activeElement.tagName!='INPUT'){const sc=$('mbody').scrollTop;renderMenu();$('mbody').scrollTop=sc}},2000);

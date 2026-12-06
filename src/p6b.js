
/* ---------- online multiplayer ---------- */
// Mọi người chơi chung một thế giới. Mỗi người tự mô phỏng nhân vật, chiếc xe và zombie quanh mình rồi gửi trạng thái;
// máy chủ chỉ chuyển cho người ở gần và đồng đội trong tổ đội, đồng thời giữ ngày/đêm và thời tiết chung.
const NET={ws:null,id:0,on:false,want:null,fatal:false,peers:new Map(),rz:new Map(),rzl:[],stT:0,zsT:0,retry:0,zid:0,chatOpen:false,count:0,max:50,pmax:8,party:null,inv:null,ch:'all',acct:null,pend:null,invL:null,openOnl:0};
const NETV=5;
const fresh=p=>p&&p.s&&p.init&&performance.now()-p.seen<3000;
const inParty=id=>!!NET.party&&NET.party.members.includes(id);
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
 ws.onopen=()=>{NET.retry=0;const a=NET.acct;if(a)netSend({t:'login',v:NETV,user:a.user,tok:a.tok});else if(NET.pend)netSend(Object.assign({v:NETV},NET.pend.m))};
 ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}try{netMsg(m)}catch(x){console.error(x)}};
 ws.onclose=()=>{const was=NET.on;NET.ws=null;NET.on=false;NET.authed=false;netClear();onlineUI();
  if(NET.want&&!NET.fatal){if(running)msg(was?'Mất kết nối máy chủ, đang thử lại…':'Chưa kết nối được máy chủ, đang thử lại…');else if(NET.pend)lobbySt('Chưa kết nối được máy chủ, đang thử lại…');NET.retry=Math.min(30,(NET.retry||2)*1.6);setTimeout(netConnect,NET.retry*1000)}};
 ws.onerror=()=>{};
}
function netLeave(){NET.want=null;NET.acct=null;NET.pend=null;NET.authed=false;const w=NET.ws;NET.ws=null;NET.on=false;if(w)try{w.close()}catch(e){}netClear();onlineUI();refreshLoad()}
function netHello(){if(!S||!NET.want)return;netSend({t:'hello',v:NETV,party:NET.want.party||'',look:S.char});NET.want.party=''}
function netClear(){fleetOffline();NET.party=null;hideInvite();for(const p of NET.peers.values())dropPeer(p);NET.peers.clear();for(const z of NET.rz.values())removeChar(z.c);NET.rz.clear();NET.rzl=[]}
function netMsg(m){
 if(m.t=='welcome'){NET.on=true;NET.id=m.id;NET.max=m.max||50;NET.pmax=m.partyMax||8;NET.count=m.players.length+1;for(const p of m.players)addPeer(p);onlineUI();if(running)msg('Đã vào thế giới chung'+(m.players.length?` cùng ${m.players.length} người khác`:'')+'. Lập tổ đội trong Cài đặt')}
 else if(m.t=='auth')netAuth(m);
 else if(m.t=='authErr')netAuthErr(m);
 else if(m.t=='pwOk'){msg('Đã đổi mật khẩu. Các máy khác đang đăng nhập tài khoản này đã bị đăng xuất');if(paused&&tab=='set')renderMenu()}
 else if(m.t=='info')msg(m.msg);
 else if(m.t=='err'){NET.fatal=true;NET.want=null;NET.pend=null;onlineUI();
  if(m.kick){NET.acct=null;store.del('xs4_accbakp');if(running&&ACCG){ACCG.dead=1;msg(m.msg+'. Đang quay về màn hình chính…');setTimeout(()=>location.reload(),3500);return}}
  if(running)msg(m.msg);else{lobbySt(m.msg);lobbyUI()}}
 else if(m.t=='world'){netWorld(m);if(m.n)NET.count=m.n}
 else if(m.t=='join'){const old=NET.peers.get(m.id);if(old){dropPeer(old);NET.peers.delete(m.id)}addPeer(m)}
 else if(m.t=='leave'){const p=NET.peers.get(m.id);if(p){if(inParty(m.id))chatLine(null,p.name+' đã thoát game');dropPeer(p);NET.peers.delete(m.id)}dropOwnerZ(m.id)}
 else if(m.t=='st'){const p=NET.peers.get(m.id);if(p){p.s=m.s;p.seen=performance.now()}}
 else if(m.t=='zs')netZs(m.from,m.z);
 else if(m.t=='boats')netBoats(m.b);
 else if(m.t=='bHull')netHull(m);
 else if(m.t=='md'){if(running&&S&&MD_SPOTS.some(([x,z])=>dist(x,z,+m.x,+m.z)<12)&&MVT[m.k])mdShow(m)}
 else if(m.t=='ev')netEvIn(m);
 else if(m.t=='chat')chatLine(m.name,m.text,m.from==NET.id,m.ch=='p');
 else if(m.t=='info'){msg(m.msg);chatLine(null,m.msg)}
 else if(m.t=='party'){const was=NET.party;NET.party=m.id?{id:m.id,code:String(m.code||''),leader:m.leader,members:Array.isArray(m.members)?m.members:[]}:null;
  if(!NET.party&&NET.ch=='p')NET.ch='all';if(NET.party&&!was&&running)msg('Đã vào tổ đội · mã '+NET.party.code);for(const p of NET.peers.values())p.tag.classList.toggle('pt',inParty(p.id));onlineUI();if(paused&&tab=='set')renderMenu()}
 else if(m.t=='pInvite')showInvite(m);
 else if(m.t=='hitZ'){const q=zs.find(z=>z.id===m.id);if(q&&q.st!='dead')hurtZ(q,clamp(+m.dmg||0,0,60),clamp(+m.ax||0,-3,3),clamp(+m.az||0,-3,3),m.from)}
 else if(m.t=='dmg')netDmg(clamp(+m.n||0,0,40),m.from);
 else if(m.t=='kill'){if(!S)return;const n=clamp(m.n|0,0,20);S.kills++;S.money+=n;ftext('+$'+n,fx(),hAt(fx(),fz())+2.2,fz(),'#ffd84a')}
}
/* party invites */
let invT=0;
function showInvite(m){NET.inv={party:m.party|0,name:String(m.name||'Ai đó').slice(0,14),n:m.n|0};$('pInvT').textContent=`${NET.inv.name} mời bạn vào tổ đội (${NET.inv.n}/${NET.pmax} người)`;$('pInv').classList.remove('hide');snd(.15,.3,1500);clearTimeout(invT);invT=setTimeout(()=>answerInvite(false,true),30000)}
function hideInvite(){NET.inv=null;$('pInv').classList.add('hide');clearTimeout(invT)}
function answerInvite(ok,silent){const v=NET.inv;hideInvite();if(!v)return;if(ok)netSend({t:'pAcc',party:v.party});else if(!silent)netSend({t:'pDec',party:v.party})}
$('pInvY').onclick=()=>answerInvite(true);$('pInvN').onclick=()=>answerInvite(false);
function netWorld(m){if(!S)return;
 let d=Math.abs(m.time-S.time);d=Math.min(d,24-d);if(d>.06||m.day!=S.day){S.time=m.time;S.day=m.day}
 WX.t=999;if(WX.type!=m.wx&&WXT_OK.has(m.wx)){WX.type=m.wx;if(running)msg(m.wx=='storm'?'Giông bão kéo đến! Tìm chỗ trú':WNAME[m.wx])}}
const WXT_OK=new Set(['clear','cloudy','rain','storm']);
function netDmg(n,from){if(!running||!S||S.hp<=0||deadT||P.safe)return;
 if(P.mv){if(!P.mv.air)mvHurt(P.mv,P.mv.k=='tank'?2:6);shake=.15}
 else if(P.inCar){C.hp-=(S.furn.armor?2.5:6)*(hasMod('cage')?.5:1);shake=.15}
 else{S.hp-=n*(S.tools.jacket?.7:1);hurtT=.5;shake=.2;if(busy>0){busy=0;$('prog').classList.add('hide');msg('Bị tấn công! Chạy đi!');standUp()}if(!P.act&&!P.sit&&!pl.one)oneA(pl,'Hit_A',{dur:.35})}snd(.12,.3,700)}

/* peers */
const HEX=/^#[0-9a-f]{6}$/i;
function safeLook(l){const d=LOOKDEF[l&&l.g=='f'?'f':'m'],o=Object.assign({},d);if(!l)return o;
 for(const k of['face','hair','beard','outfit','hat','cape','top','back','eyes','shirt','pants','shoes','neck'])if(LK[k].some(x=>x.id===l[k]))o[k]=l[k];
 for(const k of['shirtC','pantsC','shoesC'])if(HEX.test(l[k]||''))o[k]=l[k];
 if(l.uni=='swm'||l.uni=='swf'||UNI_SHOP.includes(l.uni)){o.uni=l.uni;o.outfit=UNI[l.uni].o;o.outC=null}if(HEX.test(l.skin||''))o.skin=l.skin;if(HEX.test(l.hairC||''))o.hairC=l.hairC;o.outC=HEX.test(l.outC||'')?l.outC:null;return o}
function mkVan(type){const v=mkVanModel(type,{own:false});scene.add(v.root);return v}
// a peer's model and van are built the first time it comes near, so a full server stays light
function addPeer(m){if(m.id==NET.id)return;const look=safeLook(m.look);
 const tag=document.createElement('div');tag.className='nt';tag.style.display='none';const nm=document.createElement('b');nm.textContent=m.name||'Bạn';const hb=document.createElement('i');hb.appendChild(document.createElement('u'));tag.append(nm,hb);$('fx').appendChild(tag);
 const p={id:m.id,name:m.name||'Bạn',look,c:null,van:null,tag,s:null,seen:0,x:0,z:0,a:0,cx:0,cz:0,ca:0,init:false,an:''};tag.classList.toggle('pt',inParty(m.id));NET.peers.set(m.id,p);return p}
function peerVis(p){if(!p.c){p.c=buildLook(p.look,{items:true});p.van=mkVan(p.s&&p.s.vt)}}
function dropPeer(p){if(p.c){removeChar(p.c);scene.remove(p.van.root)}if(p.mvm){scene.remove(p.mvm.root);p.mvm=null}p.tag.remove()}
function placeVan(root,x,z,a,L=1){const fa=Math.sin(a),fc=Math.cos(a),hf=hAt(x+fa*1.6*L,z+fc*1.6*L),hb=hAt(x-fa*1.6*L,z-fc*1.6*L),hl=hAt(x+fc,z-fa),hr=hAt(x-fc,z+fa);
 root.position.set(x,(hf+hb+hl+hr)/4,z);_e2.set(Math.atan2(hb-hf,3.2*L),a,Math.atan2(hl-hr,2));root.quaternion.setFromEuler(_e2)}
function vanPush(e,rad,x,z,a){const f=[Math.sin(a),Math.cos(a)];for(const k of[-1.4,0,1.4]){const cx=x+f[0]*k,cz=z+f[1]*k,d=dist(e.x,e.z,cx,cz),m=1.25+rad;if(d<m&&d>0){e.x=cx+(e.x-cx)/d*m;e.z=cz+(e.z-cz)/d*m}}}
function netPush(e,rad){if(!NET.on)return;for(const p of NET.peers.values())if(fresh(p))vanPush(e,rad,p.cx,p.cz,p.ca)}
const peerPos=p=>p.s.in?[p.cx,p.cz]:[p.x,p.z];
function updPeers(dt){const k=Math.min(1,dt*10),ox=fx(),oz=fz();
 const now=performance.now();
 for(const p of NET.peers.values()){const s=p.s;if(!s||typeof s.x!='number'||now-p.seen>3000){if(p.c){p.c.g.visible=false;p.van.root.visible=false}if(p.mvm)p.mvm.root.visible=false;p.tag.style.display='none';p.init=false;continue}
  peerVis(p);const c=p.c;
  const car=Array.isArray(s.car)?s.car:[s.x,s.z,0];
  if(!p.init||dist(p.x,p.z,s.x,s.z)>25){p.x=s.x;p.z=s.z;p.a=s.a}else{p.x+=(s.x-p.x)*k;p.z+=(s.z-p.z)*k;p.a+=angd(s.a,p.a)*k}
  if(!p.init||dist(p.cx,p.cz,car[0],car[1])>25){p.cx=car[0];p.cz=car[1];p.ca=car[2]}else{p.cx+=(car[0]-p.cx)*k;p.cz+=(car[1]-p.cz)*k;p.ca+=angd(car[2],p.ca)*k}
  p.init=true;
  p.van.root.visible=true;placeVan(p.van.root,p.cx,p.cz,p.ca,VT[s.vt]?VT[s.vt].len:1);const vtp=VT[s.vt]?s.vt:'van';if(p.van.type!==vtp){scene.remove(p.van.root);p.van=mkVan(vtp)}vanMods(p.van,s.f|0);
  const pb=peerBoat(p),rb=!!pb;
  const pm=peerMV(p,k),vis=!s.in&&!pm;c.g.visible=vis;
  if(vis){if(rb){const[sx,sy,sz]=seatPos(pb,s.bt[4]|0);c.g.position.set(sx,sy,sz)}else c.g.position.set(p.x,Math.max(hAt(p.x,p.z),WL-1.2)+(+s.y||0),p.z);c.g.rotation.y=p.a;
   if(s.an!=p.an){if(p.an=='d'||s.an=='d')c.one=null;if(s.an=='d')oneA(c,'Death_A',{hold:true,dur:1.1});p.an=s.an}
   if(!c.one){const sp=+s.sp||0;if(s.an=='s'||rb)loopA(c,'Sit_Floor_Idle');else if(s.sw&&s.an!='j')loopA(c,'Idle');else if(s.an=='j')loopA(c,'Jump_Idle',1,.12);else if(s.an=='r')loopA(c,'Running_A',clamp(sp/4.6,.8,1.6));else if(s.an=='w')loopA(c,'Walking_A',clamp(sp/2.3,.6,1.7));else loopA(c,'Idle')}
   const w=['gun','axe','pick','bat','shotgun','rod','smg','rifle','sniper','gatling','mortar'].includes(s.w)?s.w:'knife';if(s.sw&&!rb)showItem(c,null);else if(c.it[w]&&!c.it[w].visible)showItem(c,w);
   if(dist(p.x,p.z,ox,oz)<120){updChar(c,dt);if(!rb)peerSwim(p,s,dt,Math.max(hAt(p.x,p.z),WL-1.2)+(+s.y||0))}}
  const[tx,tz]=peerPos(p),d=dist(tx,tz,ox,oz);
  _v.set(tx,Array.isArray(s.mv)?(+s.mv[2]||0)+4.8:Math.max(hAt(tx,tz),s.in?-99:WL-1.2)+(s.in?4.6:2.25+(+s.y||0)),tz).project(camera);
  if(_v.z>1||d>140){p.tag.style.display='none'}else{p.tag.style.display='';p.tag.style.transform=`translate(${(_v.x*.5+.5)*W}px,${(-_v.y*.5+.5)*H}px) translate(-50%,-100%)`;p.tag.lastChild.firstChild.style.width=clamp(+s.hp||0,0,100)+'%';p.tag.classList.toggle('dead',s.an=='d')}}}
function netEvIn(m){const p=NET.peers.get(m.from);if(!p||!p.s||!p.c)return;const ok=n=>typeof n=='number'&&isFinite(n);
 if(m.k=='a'&&CLIP[m.an]&&!/^(Sit|Death)/.test(m.an)&&!p.s.in){if(/Melee/.test(m.an))showItem(p.c,'knife');oneA(p.c,m.an,{dur:clamp(+m.dur||0,0,3)});if(/Melee/.test(m.an)){const d=dist(p.x,p.z,fx(),fz());if(d<30)snd(.09,.16*(1-d/30),1800)}}
 else if(m.k=='bm'&&ok(m.x)&&ok(m.z)&&ok(m.r))boomFx(m.x,m.z,clamp(m.r,2,9));
 else if(m.k=='fl'&&ok(m.x)&&ok(m.z))flashFx(m.x,m.z);
 else if(m.k=='s'&&[m.x1,m.y1,m.z1,m.x2,m.y2,m.z2].every(ok)){shootFx(m.x1,m.y1,m.z1,m.x2,m.y2,m.z2);if(m.p&&!p.s.in){showItem(p.c,'gun');shootAnim(p.c)}const now=performance.now();if(now-(p.shT||0)>45){p.shT=now;const s=p.s,mk=Array.isArray(s.mv)?MVK[s.mv[0]]:null;
  gunSnd(m.p?(GSND[s.w]?s.w:'gun'):mk=='tank'&&dist(m.x1,m.z1,m.x2,m.z2)<1.5?'tank':'mg',m.x1,m.z1)}}}

/* zombies owned by others */
const ZST=['rise','walk','atk','hit','dead'];
function zLook(seed){const zr=rng(seed);return randLook(zr()<.5?'m':'f',zr,false)}
function netZs(owner,list){if(!Array.isArray(list))return;const now=performance.now();
 for(const e of list.slice(0,40)){if(!Array.isArray(e)||e.length<8)continue;const[id,seed,sk,x,z,a,st,run,br]=e;if(![id,seed,x,z,a].every(v=>typeof v=='number'&&isFinite(v)))continue;
  const key=owner+':'+id;let q=NET.rz.get(key);
  if(!q){const c=sk?makeChar(sk==1?'Skeleton_Minion':'Skeleton_Rogue'):buildLook(UNIK[br-2]?uniLook(UNIK[br-2],seed|0):zLook(seed|0),{zombie:true});if(br==1)c.g.scale.setScalar(1.6);q={remote:true,owner,id,c,brute:br==1,sol:br==2?1:0,uni:UNIK[br-2]||0,sk:!!sk,run:!!run,x:x/10,z:z/10,a:a/100,y:hAt(x/10,z/10),st:'',tx:0,tz:0,ta:0,seen:0,hitCd:0};NET.rz.set(key,q)}
  q.tx=x/10;q.tz=z/10;q.ta=a/100;q.fy=typeof e[9]=='number'&&isFinite(e[9])?clamp(e[9]/10,0,60):0;q.seen=now;const ns=ZST[st]||'walk';
  if(ns!=q.st){const c=q.c;q.st=ns;c.one=null;
   if(ns=='rise')oneA(c,'Spawn_Ground_Skeletons',{dur:2.2});else if(ns=='atk')oneA(c,Math.random()<.5?'Unarmed_Melee_Attack_Punch_A':'Unarmed_Melee_Attack_Punch_B',{dur:1});else if(ns=='hit')oneA(c,'Hit_A',{dur:.42});else if(ns=='dead'){q.dt=0;oneA(c,q.sk?'Death_C_Skeletons':'Death_A',{hold:true,dur:q.sk?1.5:1})}}}
 NET.rzl=[...NET.rz.values()]}
function dropOwnerZ(owner){for(const[k,q]of NET.rz)if(q.owner===owner){removeChar(q.c);NET.rz.delete(k)}NET.rzl=[...NET.rz.values()]}
function updRZ(dt){const now=performance.now(),k=Math.min(1,dt*9);let ch=false;
 for(const[key,q]of NET.rz){if(now-q.seen>1500){removeChar(q.c);NET.rz.delete(key);ch=true;continue}
  const mv=dist(q.x,q.z,q.tx,q.tz);if(mv>15){q.x=q.tx;q.z=q.tz}else{q.x+=(q.tx-q.x)*k;q.z+=(q.tz-q.z)*k}q.a+=angd(q.ta,q.a)*k;q.y=hAt(q.x,q.z)+(q.fy||0);q.hitCd-=dt;
  let sink=0;if(q.st=='dead'){q.dt+=dt;if(q.dt>2.4)sink=(q.dt-2.4)*.7}
  if(q.st=='walk'&&!q.c.one)q.run?loopA(q.c,'Running_A',1):loopA(q.c,'Walking_D_Skeletons',1.2);
  q.c.g.position.set(q.x,q.y-sink,q.z);q.c.g.rotation.y=q.a;if(dist(q.x,q.z,fx(),fz())<120)updChar(q.c,dt)}
 if(ch)NET.rzl=[...NET.rz.values()]}

/* per-frame */
function netState(){const an=deadT||S.hp<=0?'d':P.sit?'s':P.jy>0?'j':P.spd>5.5?'r':P.spd>.3?'w':'i';
 return{x:r2(P.x),z:r2(P.z),a:r2(P.a),y:r2((P.jy||0)+(P.fy||0)),an,sp:r2(P.spd||0),w:P.act=='chop'?'axe':P.act=='mine'?'pick':P.act=='fish'?'rod':handItem(),in:P.inCar?1:0,car:[r2(C.x),r2(C.z),r2(C.a)],hp:Math.round(S.hp),f:vanBits(),vt:S.van,bt:boatNetState(),mv:mvNet(),sw:P.swim?1:0,dd:P.swim?r2(SWM.dd):0}}
function netFrame(dt){if(!NET.on||!S)return;
 NET.stT-=dt;if(NET.stT<=0){NET.stT=.1;netSend({t:'st',s:netState()})}
 NET.zsT-=dt;if(NET.zsT<=0){NET.zsT=.12;const l=[];for(const q of zs){if(q.st=='dead'&&q.dt>3)continue;l.push([q.id,q.seed,q.skT||0,Math.round(q.x*10),Math.round(q.z*10),Math.round(q.a*100),Math.max(0,ZST.indexOf(q.st)),q.run?1:0,q.brute?1:q.uni?2+UNIK.indexOf(q.uni):0,Math.round((q.fy||0)*10)])}if(l.length||NET.zsWas)netSend({t:'zs',z:l});NET.zsWas=l.length}
 updPeers(dt);updRZ(dt)}
const nearPeers=(r=70)=>{if(!NET.on)return 0;let n=0;for(const p of NET.peers.values())if(fresh(p)){const[x,z]=peerPos(p);if(dist(x,z,fx(),fz())<r)n++}return n};
// nearest living peer for a zombie at (x,z): [peer,x,z,d]
function zPeer(x,z){let b=null;if(!NET.on)return b;for(const p of NET.peers.values()){if(!fresh(p)||p.s.an=='d')continue;const[px,pz]=peerPos(p),d=dist(x,z,px,pz);if(d<70&&(!b||d<b[3]))b=[p,px,pz,d]}return b}
function tpTo(id){const p=NET.peers.get(id);if(!inParty(id)){msg('Chỉ đến chỗ được đồng đội trong tổ đội');return}if(!fresh(p)){msg('Chưa thấy vị trí của người này');return}if(deadT)return;
 const[x,z]=peerPos(p),a=p.s.in?p.ca:p.a,sx=Math.cos(a)*5,sz=-Math.sin(a)*5;
 C.x=clamp(x+sx,4,WS-4);C.z=clamp(z+sz,4,WS-4);C.a=a;C.v=C.vx=C.vz=0;collide(C,1.3);
 if(P.inCar){P.x=C.x;P.z=C.z}else{P.x=clamp(x-sx*.5,3,WS-3);P.z=clamp(z-sz*.5,3,WS-3);collide(P,.45)}
 P.sit=false;P.act=null;pl.one=null;grassC.x=1e9;camYaw=P.inCar?C.a:P.a;camPit=0;camera.position.set(fx()-Math.sin(camYaw)*8,hAt(fx(),fz())+5,fz()-Math.cos(camYaw)*8);
 if(comp){comp.x=P.x+1.5;comp.z=P.z+1.5}closeMenu();msg('Đã đến chỗ '+p.name)}
function inviteLink(){const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('doi',NET.party?NET.party.code:'');if(NET.want&&NET.want.srv)u.searchParams.set('mc',NET.want.srv);return u.toString()}
async function copyInvite(){if(!NET.party){netSend({t:'pNew'});msg('Đang lập tổ đội, bấm Chép lời mời lần nữa');return}const t=inviteLink();try{await navigator.clipboard.writeText(t);msg('Đã chép đường dẫn mời vào tổ đội. Gửi cho bạn bè nhé!')}catch(e){msg('Đường dẫn mời: '+t)}}

/* chat */
const chatLog=[];
function chatLine(name,text,mine,pt){const el=$('chat'),d=document.createElement('div');if(pt)d.className='pt';if(name){const b=document.createElement('b');b.textContent=(pt?'[Tổ đội] ':'')+name+': ';if(mine)b.className='me';d.appendChild(b)}else d.className='sys';d.appendChild(document.createTextNode(text));el.appendChild(d);chatLog.push(d);
 while(chatLog.length>6)chatLog.shift().remove();setTimeout(()=>d.classList.add('old'),9000)}
function chatCh(){const p=NET.ch=='p'&&NET.party;$('chatCh').textContent=p?'Tổ đội':'Tất cả';$('chatCh').classList.toggle('pt',!!p);$('chatIn').placeholder=p?'Nhắn cho tổ đội…':'Nhắn cho mọi người…'}
function openChat(){if(!NET.on||!running)return;NET.chatOpen=true;for(const k in K)K[k]=0;if(!NET.party)NET.ch='all';chatCh();$('chatF').classList.remove('hide');const i=$('chatIn');i.value='';i.focus()}
$('chatCh').addEventListener('pointerdown',e=>e.preventDefault());
$('chatCh').onclick=e=>{e.preventDefault();if(!NET.party){msg('Lập hoặc vào tổ đội để nhắn riêng');return}NET.ch=NET.ch=='p'?'all':'p';chatCh();$('chatIn').focus()};
function closeChat(){NET.chatOpen=false;$('chatF').classList.add('hide');$('chatIn').blur()}
$('chatF').addEventListener('submit',e=>{e.preventDefault();const t=$('chatIn').value.trim();if(t)netSend({t:'chat',ch:NET.ch=='p'&&NET.party?'p':'all',text:t.slice(0,120)});closeChat()});
$('chatIn').addEventListener('keydown',e=>{e.stopPropagation();if(e.key=='Escape')closeChat()});
$('chatIn').addEventListener('blur',()=>setTimeout(()=>{if(NET.chatOpen&&document.activeElement!=$('chatIn'))closeChat()},150));
$('bChat').onclick=()=>NET.chatOpen?closeChat():openChat();

/* accounts: online play needs one; the progress of an online game is kept on the server */
let ACCG=null;     // the account the running game belongs to {k,user}; null = a game alone on this device
const accKey=u=>String(u||'').normalize('NFC').toLowerCase();
const accMem=()=>{try{return JSON.parse(store.get('xs4_acc')||'null')}catch(e){return null}};   // "ghi nhớ đăng nhập" {srv,user,tok}
const ACS={d:null,dirty:false,t:0,tm:0};
// a copy of the last online save stays on this device; xs4_accbakp marks it as not yet on the server
const accBak=()=>{try{const b=JSON.parse(store.get('xs4_accbak')||'null');return b&&store.get('xs4_accbakp')?b:null}catch(e){return null}};
function accSave(d){if(!ACCG||ACCG.dead)return;const a=NET.acct;if(a&&a.k==ACCG.k)a.save=d;
 ACS.d=d;ACS.dirty=true;store.set('xs4_accbak',JSON.stringify({k:ACCG.k,s:ACCG.srv,d}));store.set('xs4_accbakp','1');accPush(false)}
function accPush(force){const a=NET.acct;if(!ACS.dirty||!a||!ACCG||ACCG.dead||a.k!=ACCG.k||!NET.ws||NET.ws.readyState!=1)return;
 const now=Date.now();if(!force&&now-ACS.t<20000){if(!ACS.tm)ACS.tm=setTimeout(()=>{ACS.tm=0;accPush(true)},20000-(now-ACS.t));return}
 netSend({t:'save',d:ACS.d});ACS.t=now;ACS.dirty=false;store.del('xs4_accbakp')}
function netAuth(m){const re=!!NET.acct,p=NET.pend,srv=NET.want?NET.want.srv:'';NET.pend=null;NET.authed=true;
 if(re)NET.acct.tok=m.tok;else NET.acct={user:m.user,k:accKey(m.user),tok:m.tok,save:m.save,isNew:m.isNew,rem:p?p.rem:true};
 const a=NET.acct;if(a.rem)store.set('xs4_acc',JSON.stringify({srv,user:a.user,tok:a.tok}));
 const b=accBak();if(!re&&b&&b.k==a.k&&b.s==srv)a.save=b.d;    // played here while the server could not be reached
 if(running){netHello();accPush(true)}else if(re){onlineUI();refreshLoad()}else lobbyDone()}
function netAuthErr(m){if(m.pw){msg(m.msg);return}
 const p=NET.pend;NET.pend=null;
 if(NET.acct&&!p){NET.fatal=true;NET.want=null;NET.acct=null;const w=NET.ws;if(w)try{w.close()}catch(e){}store.del('xs4_acc');onlineUI();
  if(running)msg(m.msg+'. Tiến trình vẫn giữ trên máy này, vào Cài đặt để đăng nhập lại');else{refreshLoad();lobbySt(m.msg)}return}
 if(p&&p.m.tok){store.del('xs4_acc');OQX=1}
 lobbySt(m.msg);lobbyUI()}
function refreshLoad(){const a=NET.acct;$('bLoad').classList.toggle('hide',!((a&&a.save)||store.get('xesinhton4')))}

/* lobby UI */
let OM='login',OQX=0;
const lobbySt=(t,ok)=>{const e=$('oSt');e.textContent=t||'';e.classList.toggle('ok',!!ok)};
function onlineUI(){const a=NET.acct,w=NET.want,on=!!(a&&w);$('onChip').classList.toggle('hide',!on);if(on)$('onChipT').textContent='Online · '+a.user+(w.party?' · tổ đội '+w.party:'');
 $('bOnline').classList.toggle('hide',on);$('bChat').classList.toggle('hide',!NET.on)}
function lobbyUI(){const mm=accMem(),srv=$('oSrv').value.trim(),q=!!(mm&&mm.srv==srv&&!OQX),busy=!!NET.pend,reg=OM=='reg';
 $('oQuick').classList.toggle('hide',!q);$('oForm').classList.toggle('hide',q);if(q)$('oQuickU').textContent=mm.user;
 for(const b of $('oTab').children)b.classList.toggle('on',b.dataset.m==OM);
 for(const i of['oUserH','oPassH','oPass2R'])$(i).classList.toggle('hide',!reg);$('oPass').autocomplete=reg?'new-password':'current-password';
 $('oGo').classList.toggle('hide',q);$('oGo').disabled=$('oQuickB').disabled=busy;$('oGo').textContent=busy?'Đang kết nối…':reg?'Tạo tài khoản':'Đăng nhập'}
function showOnline(){$('start').classList.add('hide');$('onl').classList.remove('hide');const iv=NET.invL;NET.invL=null;
 $('oParty').value=iv?iv.party:($('oParty').value||'');$('oSrv').value=iv&&iv.srv?iv.srv:netDefaultSrv();lobbySt('');OQX=0;
 const mm=accMem();if(mm&&!$('oUser').value)$('oUser').value=mm.user;
 $('oSrvRow').classList.toggle('hide',!needSrv()&&!$('oSrv').value);lobbyUI()}
function lobbyDone(){$('onl').classList.add('hide');$('start').classList.remove('hide');lobbySt('');$('oPass').value=$('oPass2').value='';onlineUI();refreshLoad()}
const needSrv=()=>!/^https?:$/.test(location.protocol)||/github\.io$|claude|usercontent/.test(location.hostname);
const cleanCode=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);
function randRoom(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=A[R()*A.length|0];return s}
function lobbySrv(){const srv=$('oSrv').value.trim();
 if(needSrv()&&!srv){$('oSrvRow').classList.remove('hide');lobbySt('Trang này không có máy chủ riêng. Nhập địa chỉ máy chủ game (ví dụ ten-game.onrender.com)');return null}
 try{wsURL(srv)}catch(e){lobbySt('Địa chỉ máy chủ không hợp lệ');return null}return srv}
function accGo(m,rem,srv){const party=cleanCode($('oParty').value);store.set('xs4_srv',srv);
 if(NET.want&&NET.want.srv!=srv)netLeave();
 NET.want={party,srv};NET.fatal=false;NET.pend={m,rem};lobbySt('Đang kết nối máy chủ…',1);lobbyUI();const p=NET.pend;
 setTimeout(()=>{if(NET.pend===p&&!NET.on)lobbySt('Đang chờ máy chủ… máy chủ miễn phí có thể mất tới 1 phút để khởi động',1)},5000);
 if(NET.ws&&NET.ws.readyState==1)netSend(Object.assign({v:NETV},m));else netConnect()}
$('bOnline').onclick=()=>{au();showOnline()};
$('oBack').onclick=()=>{if(!NET.acct&&NET.want)netLeave();$('onl').classList.add('hide');$('start').classList.remove('hide')};
$('oSrvShow').onclick=()=>$('oSrvRow').classList.remove('hide');
$('oSrv').oninput=()=>lobbyUI();
$('oTab').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;OM=b.dataset.m;lobbySt('');lobbyUI()};
$('oQuickX').onclick=()=>{OQX=1;lobbySt('');lobbyUI();$('oUser').focus()};
$('oQuickB').onclick=()=>{const mm=accMem(),srv=lobbySrv();if(!mm||srv==null||NET.pend)return;accGo({t:'login',user:mm.user,tok:mm.tok},true,srv)};
$('oF').onsubmit=e=>{e.preventDefault();if(NET.pend)return;const srv=lobbySrv();if(srv==null)return;
 const user=$('oUser').value.trim().normalize('NFC'),pass=$('oPass').value,reg=OM=='reg';
 if(!user){lobbySt('Nhập tên tài khoản');return}
 if(reg&&!/^[\p{L}\p{N}_.]{3,14}$/u.test(user)){lobbySt('Tên tài khoản dài 3–14 ký tự, chỉ gồm chữ, số, dấu chấm hoặc gạch dưới, không có dấu cách');return}
 if(pass.length<6){lobbySt(reg?'Mật khẩu ít nhất 6 ký tự':'Nhập mật khẩu');return}
 if(reg&&pass!=$('oPass2').value){lobbySt('Hai lần nhập mật khẩu chưa giống nhau');return}
 accGo({t:reg?'reg':'login',user,pass},$('oRem').checked,srv)};
$('onChipX').onclick=()=>{netLeave()};
{const q=new URLSearchParams(location.search),d=q.get('doi');
 if(d!=null){NET.invL={party:cleanCode(d),srv:(q.get('mc')||'').slice(0,200)};NET.openOnl=1}
 if(q.get('dn')){NET.openOnl=1;q.delete('dn');try{history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:'')+location.hash)}catch(e){}}}
// leave an online game: everything is saved first, then the page goes back to the start screen
function accHome(t,dn){NET.want=null;if(t)msg(t);setTimeout(()=>{const u=new URL(location.href);u.searchParams.delete('doi');u.searchParams.delete('mc');if(dn)u.searchParams.set('dn','1');location.replace(u.toString())},t?700:250)}
function accAct(a){
 if(a=='acpw'){const o=$('sPw0').value,n=$('sPw1').value;if(!o){msg('Nhập mật khẩu hiện tại');return}if(n.length<6){msg('Mật khẩu mới ít nhất 6 ký tự');return}
  if(!NET.on){msg('Chưa kết nối máy chủ');return}netSend({t:'pw',old:o,pass:n});$('sPw0').value=$('sPw1').value='';msg('Đang đổi mật khẩu…')}
 else if(a=='acout'){save();accPush(true);netSend({t:'logout'});store.del('xs4_acc');if(ACCG)ACCG.dead=1;accHome('Đã đăng xuất')}
 else if(a=='acquit'){save();accPush(true);accHome()}
 else if(a=='acre'){save();accHome(null,1)}}

/* in-game settings section */
const escH=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function peerSt(p){const s=p.s;if(!fresh(p))return'Ở xa';if(s.an=='d')return'Đã gục ngã';const[x,z]=peerPos(p),d=dist(x,z,fx(),fz());return(s.in?'Đang lái xe':'Máu '+(s.hp|0))+' · cách '+fmtD(d)}
function onlineSet(){let h=`<h3>Chơi trực tuyến</h3>`;
 if(NET.want){
  const a=NET.acct,quit=ACCG?'acquit':'leave';
  if(!NET.on)return h+`<div class="row"><div class="t"><b>Thế giới chung</b><small>Đang kết nối máy chủ…</small></div><button class="btn" data-a="${quit}">${ACCG?'Về màn hình chính':'Chơi một mình'}</button></div>`;
  const pt=NET.party,lead=pt&&pt.leader==NET.id;
  h+=`<div class="row"><div class="t"><b>Thế giới chung · ${NET.count}/${NET.max} người online</b><small>Mọi người chơi trên cùng một bản đồ, chung ngày đêm và thời tiết.</small></div><button class="btn" data-a="${quit}">Thoát</button></div>`;
  if(a)h+=`<div class="row"><div class="t"><b>Tài khoản ${escH(a.user)}</b><small>Tiến trình được lưu trên máy chủ: đăng nhập ở máy khác vẫn chơi tiếp được</small></div><button class="btn" data-a="acout">Đăng xuất</button></div>
   <div class="row"><div class="t"><b>Đổi mật khẩu</b><small>Các máy khác đang đăng nhập tài khoản này sẽ bị đăng xuất</small></div><input id="sPw0" class="inp" type="password" maxlength="64" autocomplete="current-password" placeholder="Mật khẩu hiện tại" aria-label="Mật khẩu hiện tại"><input id="sPw1" class="inp" type="password" maxlength="64" autocomplete="new-password" placeholder="Mật khẩu mới" aria-label="Mật khẩu mới"><button class="btn" data-a="acpw">Đổi</button></div>`;
  h+=`<h3>Tổ đội ${pt?`(${pt.members.length}/${NET.pmax}) · mã ${escH(pt.code)}`:''}</h3>`;
  if(pt){h+=`<div class="row"><div class="t"><b>Mời bạn bè</b><small>Gửi đường dẫn mời, hoặc bạn bè nhập mã ${escH(pt.code)} khi vào thế giới.</small></div><button class="btn o" data-a="inv8">Chép lời mời</button></div>`;
   for(const id of pt.members){if(id==NET.id){h+=`<div class="row"><div class="t"><b>${escH(S.char.name)} (bạn)${lead?' ★ Đội trưởng':''}</b><small>Máu ${S.hp|0}</small></div></div>`;continue}
    const p=NET.peers.get(id);if(!p)continue;h+=`<div class="row"><div class="t"><b>${escH(p.name)}${pt.leader==id?' ★ Đội trưởng':''}</b><small>${peerSt(p)}</small></div><button class="btn" data-a="tp:${id}" ${fresh(p)?'':'disabled'}>Đến chỗ</button>${lead?`<button class="btn" data-a="pkick:${id}">Mời ra</button>`:''}</div>`}
   h+=`<div class="row"><div class="t"><b>Rời tổ đội</b><small>Vẫn ở trong thế giới chung</small></div><button class="btn" data-a="pleave">Rời tổ đội</button></div>`}
  else h+=`<p class="note">Lập tổ đội tối đa ${NET.pmax} người: đồng đội luôn hiện trên bản đồ, có kênh chat riêng và có thể dịch chuyển đến chỗ nhau.</p>
   <div class="row"><div class="t"><b>Lập tổ đội mới</b><small>Bạn làm đội trưởng</small></div><button class="btn o" data-a="pnew">Lập tổ đội</button></div>
   <div class="row"><div class="t"><b>Vào tổ đội bằng mã</b></div><input id="sParty" class="inp" maxlength="8" placeholder="Mã tổ đội" aria-label="Mã tổ đội"><button class="btn" data-a="pjoin">Vào</button></div>`;
  const near=[...NET.peers.values()].filter(p=>!inParty(p.id)&&fresh(p)).map(p=>[p,dist(...peerPos(p),fx(),fz())]).sort((a,b)=>a[1]-b[1]).slice(0,8);
  if(!pt||pt.members.length<NET.pmax){h+=`<h3>Người chơi gần bạn</h3>`;if(!near.length)h+=`<p class="note">Chưa có ai ở gần. Gửi đường dẫn mời để bạn bè vào cùng tổ đội.</p>`;
   for(const[p,d]of near)h+=`<div class="row"><div class="t"><b>${escH(p.name)}</b><small>Cách ${fmtD(d)}</small></div><button class="btn o" data-a="pinv:${p.id}">Mời vào tổ</button></div>`}}
 else if(ACCG)h+=`<div class="row"><div class="t"><b>Tài khoản ${escH(ACCG.user)} · mất kết nối</b><small>Tiến trình đang lưu trên máy này và sẽ được gửi lên máy chủ khi bạn đăng nhập lại</small></div><button class="btn o" data-a="acre">Đăng nhập lại</button></div>`;
 else h+=`<p class="note">Vào thế giới chung với mọi người chơi khác: cùng bản đồ, ngày đêm, thời tiết và cùng đánh zombie. Lập tổ đội tối đa 8 người với bạn bè. Chơi online cần tài khoản và có tiến trình riêng, lưu trên máy chủ; ván chơi một mình này vẫn được giữ trên máy.</p>
  <button class="btn o" data-a="join">Đăng nhập để chơi online</button>`;
 return h}
function showJoin(){save();accHome(null,1)}
function partyAct(a,k){if(a=='pnew')netSend({t:'pNew'});else if(a=='pjoin'){const c=cleanCode($('sParty').value);if(!c){msg('Nhập mã tổ đội');return}netSend({t:'pJoin',code:c})}
 else if(a=='pinv')netSend({t:'pInv',to:+k});else if(a=='pleave')netSend({t:'pLeave'});else if(a=='pkick')netSend({t:'pKick',id:+k})}
// refresh the online list while the settings tab is open
setInterval(()=>{if(paused&&tab=='set'&&!$('menu').classList.contains('hide')&&document.activeElement.tagName!='INPUT'&&!($('sPw0')&&($('sPw0').value||$('sPw1').value))){const sc=$('mbody').scrollTop;renderMenu();$('mbody').scrollTop=sc}},2000);

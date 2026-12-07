
/* ---------- input ---------- */
const K={},inp={shoot:0,act:0,tap:0},joy={on:false,id:null,ox:0,oy:0,x:0,y:0},drag={id:null,x:0,y:0,t:0};
addEventListener('keydown',e=>{if(!running||document.activeElement.tagName=='INPUT')return;if(NET.on&&!paused&&(e.code=='Enter'||e.code=='KeyT')){e.preventDefault();openChat();return}if(!NET.on&&!paused&&e.code=='Enter'&&!e.repeat){e.preventDefault();msg('Chat chỉ dùng khi chơi trực tuyến (nút Chơi trực tuyến ở màn hình chính)');return}K[e.code]=1;if(e.ctrlKey&&!paused)e.preventDefault();if((e.code=='ControlLeft'||e.code=='ControlRight')&&!e.repeat&&!P.sit)toggleSit();/* hold Ctrl to sit, let go to stand */if(e.code=='Space'){e.preventDefault();if(!e.repeat)jump()}if(e.code=='KeyJ'||e.code=='KeyK')inp.shoot=1;if(e.code=='KeyQ')swapW();if(e.code=='KeyE')inp.act=1;if(e.code=='KeyF')toggleCar();if(e.code=='KeyV')wc();if(e.code=='KeyC'&&!e.ctrlKey)toggleSit();if(e.code=='KeyR'&&!paused)startReload();if(e.code=='CapsLock')toggleRun();if(e.code=='KeyM'&&!paused)toggleBig(!bigOpen);if(e.code=='KeyI'||e.code=='Tab'){e.preventDefault();toggleMenu()}if(e.code=='Escape'){if(bigOpen)toggleBig(false);else if(!$('dlg').classList.contains('hide'))closeDlg();else if(paused)toggleMenu()}});
addEventListener('keyup',e=>{K[e.code]=0;if((e.code=='ControlLeft'||e.code=='ControlRight')&&running&&!paused&&P.sit&&!K.ControlLeft&&!K.ControlRight)standUp();if(e.code=='KeyJ'||e.code=='KeyK')inp.shoot=0;if(e.code=='KeyE')inp.act=0});
const jz=$('jz'),jb=$('joy'),kn=$('knob');
function joyHome(){jb.style.left='96px';jb.style.top=(jz.clientHeight-96)+'px';kn.style.transform=''}
jz.addEventListener('pointerdown',e=>{au();const[x,y]=toApp(e);joy.on=true;joy.id=e.pointerId;joy.ox=x;joy.oy=y;joy.x=joy.y=0;jb.style.left=(x-jz.offsetLeft)+'px';jb.style.top=(y-jz.offsetTop)+'px';try{jz.setPointerCapture(e.pointerId)}catch(_){}});
jz.addEventListener('pointermove',e=>{if(!joy.on||e.pointerId!==joy.id)return;const[x,y]=toApp(e);let dx=x-joy.ox,dy=y-joy.oy;const m=Math.hypot(dx,dy),mx=52;if(m>mx){dx*=mx/m;dy*=mx/m}joy.x=dx/mx;joy.y=dy/mx;kn.style.transform=`translate(${dx}px,${dy}px)`});
const jend=e=>{if(e.pointerId!==joy.id)return;joy.on=false;joy.x=joy.y=0;joyHome()};
jz.addEventListener('pointerup',jend);jz.addEventListener('pointercancel',jend);
// mouse on a computer: hold the left button to fire (dragging with it still turns the camera, so you aim as you shoot),
// drag with the right button to look around without firing; no fire message in the green zone, just the camera
// Ctrl sits, and Ctrl+W (which a page cannot block) would close the tab: ask first while a game is on
addEventListener('beforeunload',e=>{if(running&&!deadT){e.preventDefault();e.returnValue=''}});
// the left button: a click fires one shot (even one shorter than a frame, or during the gun's cool-down); held past
// .22 s it fires on and on until let go
let mShoot=0,mT=0;const mUp=()=>{if(mShoot){mShoot=0;inp.shoot=0}};
cv.addEventListener('contextmenu',e=>e.preventDefault());addEventListener('mouseup',e=>{if(e.button===0)mUp();else if(e.button===2)aimHold=0});addEventListener('blur',mUp);
// on a computer with the over-the-shoulder view, a click locks the mouse to the game: moving it then turns the view (no drag
// needed), the left button fires, the right one aims; Esc frees it. If the page may not lock the mouse, dragging still turns.
// pcm: 0 = the usual camera (phone, the classic setting, a vehicle), 1 = over the shoulder, 2 = first person in a building
let pcm=0,aimHold=0,aimZ=0,lockFail=false;
const locked=()=>document.pointerLockElement===cv;
const pcHint=()=>{if(pcCam&&!lockFail&&running&&!paused)msg('Bấm chuột vào màn hình để xoay góc nhìn bằng chuột · Esc để nhả chuột')};
function pcLock(){try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{lockFail=true})}catch(_){lockFail=true}}
document.addEventListener('pointerlockerror',()=>{lockFail=true});
document.addEventListener('pointerlockchange',()=>{mFresh=true;if(!locked()){mUp();aimHold=0;if(running&&!paused&&!deadT)pcHint()}});
// browsers can report one huge jump right after the mouse is locked: skip the first move and any jump that size
let mFresh=true;
document.addEventListener('mousemove',e=>{if(!locked()||paused)return;if(mFresh||Math.abs(e.movementX)>300||Math.abs(e.movementY)>300){mFresh=false;return}camYaw-=e.movementX*.0022*pcSens;camPit=clamp(camPit+e.movementY*.0018*pcSens,pcm==2?-1.2:-.6,pcm==2?1.25:.85);drag.t=1.5});
setInterval(()=>{if((paused||!running)&&locked())document.exitPointerLock()},200);
// the buttons go by mouse events: a second button pressed while one is held gives no new pointerdown
let mSkip=false;
cv.addEventListener('mousedown',e=>{if(mSkip){mSkip=false;return}if(!running||paused||NET.chatOpen)return;   /* a click while typing only closes the chat */if(e.button===2&&pcm)aimHold=1;if(e.button===0&&!P.safe){mShoot=1;mT=performance.now();inp.tap=1}});
cv.addEventListener('pointerdown',e=>{au();mSkip=false;
 if(e.pointerType=='mouse'&&pcCam&&!lockFail&&running&&!paused&&!locked()&&e.button===0){pcLock();mSkip=true;return}   // this click only takes the mouse
 drag.id=e.pointerId;[drag.x,drag.y]=toApp(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==drag.id||locked())return;const[x,y]=toApp(e);camYaw-=(x-drag.x)*.008;camPit=clamp(camPit+(y-drag.y)*.006,pcm==2?-1.2:curB?-1.3:-.55,pcm==2?1.25:.9);drag.x=x;drag.y=y;drag.t=1.5});
const dend=e=>{if(e.pointerId===drag.id)drag.id=null};cv.addEventListener('pointerup',dend);cv.addEventListener('pointercancel',dend);
function hold(el,k){el.addEventListener('pointerdown',e=>{e.preventDefault();au();inp[k]=1});['pointerup','pointerleave','pointercancel'].forEach(t=>el.addEventListener(t,()=>inp[k]=0))}
hold($('bShoot'),'shoot');hold($('bAct'),'act');
const tap=(id,f)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();au();f()});
tap('bRel',()=>{if(running&&!paused)startReload()});
tap('bCar',()=>toggleCar());tap('bMenu',()=>toggleMenu());tap('bWC',()=>wc());tap('bRun',()=>toggleRun());tap('bSit',()=>toggleSit());tap('bJump',()=>jump());tap('bWpn',()=>swapW());

/* ---------- car & stances ---------- */
function toggleCar(){
 if(!running||paused||busy>0||deadT)return;
 if(P.boat){leaveBoat();return}
 if(P.mv){leaveMV();return}
 {const nv=!P.inCar&&!(dist(P.x,P.z,C.x,C.z)<4)&&!nearBoat()&&nearMV();if(nv){enterMV(nv);return}}
 {const nb=nearBoat();if(!P.inCar&&nb&&!(dist(P.x,P.z,C.x,C.z)<4)){boardBoat(nb);return}}
 if(P.inCar){if(Math.abs(C.v)>3){msg('Dừng xe lại đã!');return}P.inCar=false;P.x=C.x+Math.cos(C.a)*2.4;P.z=C.z-Math.sin(C.a)*2.4;P.a=C.a;if(comp){comp.x=C.x-Math.cos(C.a)*2.4;comp.z=C.z+Math.sin(C.a)*2.4}snd(.15,.3,500);return}
 if(dist(P.x,P.z,C.x,C.z)>5){msg('Đến gần xe để lên xe');return}
 if(C.hp<=0){msg('Xe hỏng nặng! Dùng bộ sửa chữa trước');return}
 P.sit=false;P.act=null;P.jy=0;P.vy=0;pl.one=null;showItem(pl,null);P.inCar=true;snd(.15,.3,500);
}
function standUp(){if(!P.sit||P.act=='stand')return;P.act='stand';oneA(pl,'Sit_Floor_StandUp',{dur:.85,onEnd:()=>{P.sit=false;P.act=null}})}
function toggleSit(){if(!running||paused||P.inCar||P.boat||P.mv||busy>0||deadT||P.jy>0)return;if(P.sit){standUp();return}if(P.act)return;P.sit=true;P.run=false;P.act='sitdown';oneA(pl,'Sit_Floor_Down',{dur:.8,hold:true,onEnd:()=>{pl.one=null;P.act=null}});msg('Ngồi nghỉ: hồi năng lượng'+(nearFire(P.x,P.z)?' nhanh (cạnh lửa trại)':''))}
function jump(){if(!running||paused||P.inCar||P.boat||P.mv||busy>0||deadT||P.jy>0||P.vy>0)return;if(P.swim){if(!P.act)toggleDive();return}if(P.sit){standUp();return}if(P.act)return;if(S.energy<3){msg('Mệt quá, không nhảy nổi');return}
 P.vy=6.4;P.jy=.001;S.energy-=.8;pl.one=null;oneA(pl,'Jump_Start',{dur:.2,onEnd:()=>{pl.one=null}});snd(.08,.18,700)}
function swapW(){if(!running||paused)return;const L=['knife'].concat(GUNK.filter(k=>S.tools[k]));if(L.length<2){msg('Chưa có súng. Mua ở trạm xăng hoặc cửa hàng vũ khí trong Vùng Xanh');return}S.wpn=L[(L.indexOf(curW())+1)%L.length];if(!P.act&&!P.inCar)showItem(pl,handItem());msg('Cầm '+WPN_N[handItem()].toLowerCase());snd(.05,.2,3000)}
let meleeI=0;
function melee(){const t=allT().filter(q=>q.st!='dead'&&dist(P.x,P.z,q.x,q.z)<3.2&&mfSame(q,P)).sort((a,b)=>dist(P.x,P.z,a.x,a.z)-dist(P.x,P.z,b.x,b.z))[0];if(t)P.a=Math.atan2(t.x-P.x,t.z-P.z);
 const an=['1H_Melee_Attack_Slice_Diagonal','1H_Melee_Attack_Stab','1H_Melee_Attack_Slice_Horizontal'][meleeI++%3];
 P.act='melee';showItem(pl,S.tools.bat?'bat':'knife');S.energy-=.25;snd(.09,.16,1800);
 oneA(pl,an,{dur:.52,hitAt:.42,onHit:()=>{let n=0;for(const q of allT()){if(q.st=='dead'||!mfSame(q,P))continue;const d=dist(P.x,P.z,q.x,q.z);if(d>2.15)continue;const a=Math.atan2(q.x-P.x,q.z-P.z);if(d>.9&&Math.abs(angd(a,P.a))>1.2)continue;hurtZ(q,(20+R()*10)*(S.tools.bat?1.5:1),Math.sin(a)*2.4,Math.cos(a)*2.4);n++}if(n){snd(.1,.45,420);shake=Math.max(shake,.1)}},onEnd:()=>{P.act=null}})}
function toggleRun(){if(!running||paused)return;P.run=!P.run;if(P.run&&P.sit)standUp();msg(P.run?'Chế độ chạy: BẬT':'Chế độ chạy: TẮT')}

/* ---------- actions ---------- */
function target(){
 if(P.inCar||P.boat||P.mv)return null;let best=null,bd=1e9;
 // in deep water only a sunken crate below can be reached
 if(P.swim){near(P.x,P.z,o=>{if(!o.sunk||o.gone)return;const d=dist(P.x,P.z,o.x,o.z)-o.r;if(d<2.2&&d<bd){bd=d;best=o}});return best}
 for(const n of npcs)if(n.c.g.visible){const d=dist(P.x,P.z,n.x,n.z);if(d<2.8&&d<bd){bd=d;best=n}}
 if(best)return best;
 if(AD&&AD.landed&&!AD.open&&dist(P.x,P.z,AD.x,AD.z)<2.8)return AD;
 if(MD&&MD.landed&&!MD.open&&dist(P.x,P.z,MD.x,MD.z)<3.2)return MD;
 near(P.x,P.z,o=>{if(o.gone||o.sunk||!LABEL[o.t]||!mfSame(o,P))return;if(o.lake&&hAt(P.x,P.z)>.45)return;   // Hồ Gươm: from the shore, not the island or the temple
 const d=dist(P.x,P.z,o.x,o.z)-(o.r||0);const lim=o.t=='pond'?1.8:o.t=='tree'?1.5:1.9;if(d<lim&&d<bd){bd=d;best=o}});
 return best;
}
const LABEL={tree:'Chặt cây',rock:'Đập đá',ore:'Đào quặng',bush:'Hái quả',wreck:'Lục xe hỏng',pond:'Uống nước',wc:'Nhà vệ sinh',drop:'Mở thùng tiếp tế',mdrop:'Mở hòm thính',cont:'Lục đồ',hgate:'Nhà riêng',hfridge:'Tủ lạnh',hstove:'Bếp ga',hbed:'Giường',hmg:'Súng máy'};
function doAct(o){
 if(P.inCar){openMenu('van');return}
 if(P.boat){boatAct();return}
 if(P.mv){mvAct();return}
 if(P.act=='fish'){stopFish('Thu cần câu');return}
 if(P.tur!=null){homeLeave();return}
 if(!o||P.act||deadT)return;
 if(P.sit){standUp();return}
 if(o.sunk&&!sunkReach(o)){msg('Bấm Space / nút Lặn để lặn xuống đáy rồi mới lục được');return}
 P.a=Math.atan2(o.x-P.x,o.z-P.z);
 if(o.kind){talk(o);return}
 if(o.home){homeAct(o);return}
 if(o.t=='wc'){wc();return}
 S.energy-=.6;const end=()=>{P.act=null;showItem(pl,null)},H=t=>()=>hit(o,t);
 if(o.t=='tree'){P.act='chop';if(S.tools.axe){showItem(pl,'axe');oneA(pl,'1H_Melee_Attack_Chop',{dur:.75,hitAt:.48,onHit:H('chop'),onEnd:end})}else{showItem(pl,null);oneA(pl,'Unarmed_Melee_Attack_Punch_A',{dur:.7,hitAt:.42,onHit:H('chop'),onEnd:end})}}
 else if(o.t=='rock'||o.t=='ore'){const h=H(o.t=='ore'?'ore':'mine');P.act='mine';if(S.tools.pick){showItem(pl,'pick');oneA(pl,'2H_Melee_Attack_Chop',{dur:.95,hitAt:.5,onHit:h,onEnd:end})}else{showItem(pl,null);oneA(pl,'Unarmed_Melee_Attack_Punch_B',{dur:.8,hitAt:.5,onHit:h,onEnd:end})}}
 else if(o.t=='bush'){P.act='pick';oneA(pl,'PickUp',{dur:1,hitAt:.5,onHit:H('pick'),onEnd:end})}
 else if(o.t=='wreck'){P.act='loot';oneA(pl,'Interact',{dur:1.1,hitAt:.65,onHit:H('loot'),onEnd:end})}
 else if(o.t=='cont'){P.act='loot';oneA(pl,'Interact',{dur:1,hitAt:.6,onHit:()=>lootCont(o),onEnd:end})}
 else if(o.t=='drop'){P.act='loot';oneA(pl,'Interact',{dur:1.2,hitAt:.6,onHit:openDrop,onEnd:end})}
 else if(o.t=='mdrop'){P.act='loot';oneA(pl,'Interact',{dur:1.4,hitAt:.7,onHit:mdOpen,onEnd:end})}
 else if(o.t=='pond'&&S.tools.rod&&(S.water>=70||o.sea))startFish(o);
 else if(o.t=='pond'&&o.sea){msg('Nước biển mặn, không uống được. Có cần câu thì câu cá biển được');P.act=null}
 else if(o.t=='pond'){P.act='drink';oneA(pl,'PickUp',{dur:1.1,hitAt:.6,onHit:H('drink'),onEnd:end})}
}
function hit(o,type){
 if(o.gone)return;
 const dl=Math.hypot(P.x-o.x,P.z-o.z)||1,dx=(P.x-o.x)/dl,dz=(P.z-o.z)/dl,y=o.y||0;
 if(type=='chop'){o.hp-=S.tools.axe?2:1;o.shk=.45;add('wood',1);snd(.1,.5,650);snd(.03,.25,3500);shake=Math.max(shake,.07);
  chips(o.x+dx*.5,y+1+R()*.3,o.z+dz*.5,dx,dz,'#d6a46a',8);leaves(o.x,y+4*o.sc,o.z,5,o.m[0]=='p'?'#d07a3a':o.m[0]=='l'?TREEC(o):'#3f8a4a');ftext('+1 Gỗ',o.x,y+2.4,o.z,'#f0c080');
  if(o.hp<=0){o.gone=100;fell(o,-dx,-dz)}refresh(o)}
 else if(type=='mine'){o.hp-=S.tools.pick?2:1;add('stone',1);snd(.06,.5,2200);snd(.12,.3,500);shake=Math.max(shake,.08);
  chips(o.x+dx*o.r*.8,y+.6*o.sc,o.z+dz*o.r*.8,dx,dz,'#a8aaa4',7);for(let i=0;i<5;i++)sp1(o.x+dx*o.r*.8,y+.6,o.z+dz*o.r*.8,(R()-.5)*5,2+R()*3,(R()-.5)*5,'#ffd27a',.35,.045,'spark');dust(o.x+dx*o.r,y+.3,o.z+dz*o.r,3,'#c8c8c0');ftext('+1 Đá',o.x,y+1.8,o.z,'#d8dce0');
  if(o.hp<=0){o.gone=140;add('stone',2);for(let i=0;i<12;i++){const a=R()*6.28,v=2+R()*4;sp1(o.x,y+.5,o.z,Math.cos(a)*v,2+R()*4,Math.sin(a)*v,R()<.5?'#9a9a94':'#86887f',1.4,.16+R()*.14)}dust(o.x,y+.3,o.z,8,'#bdbdb5',1.5);snd(.4,.6,300);ftext('+2 Đá',o.x,y+1.4,o.z,'#d8dce0')}refresh(o)}
 else if(type=='ore')mineOre(o,dx,dz);
 else if(type=='pick'){const n=2+(R()*2|0);add('berry',n);o.gone=70;refresh(o);for(let i=0;i<9;i++)sp1(o.x+(R()-.5),y+.8,o.z+(R()-.5),(R()-.5)*2,2+R()*2,(R()-.5)*2,'#c42c5a',.8,.09);leaves(o.x,y+1,o.z,4,'#4a8040',.8);snd(.08,.25,1800);ftext('+'+n+' Quả mọng',o.x,y+1.6,o.z,'#ff8ab0')}
 else if(type=='loot'){o.gone=320;refresh(o);const g=[];const sc=1+(R()*3|0);add('scrap',sc);g.push(sc+' sắt vụn');if(R()<.6){const c=1+(R()*2|0);add('cloth',c);g.push(c+' vải')}if(R()<.5){const a=3+(R()*6|0);add('ammo',a);g.push(a+' đạn')}if(R()<.35){add('can',1);g.push('đồ hộp')}if(R()<.3){add('bottle',1);g.push('chai nước')}const m=5+(R()*20|0);S.money+=m;g.push('$'+m);
  msg('Tìm được: '+g.join(', '));chips(o.x+dx*1.2,y+1,o.z+dz*1.2,dx,dz,'#8a8a8a',6);dust(o.x+dx,y+.8,o.z+dz,4,'#9a8a7a');snd(.25,.4,900);snd(.08,.3,3000);ftext('+'+sc+' Sắt vụn  +$'+m,o.x,y+2,o.z,'#e8e8e8')}
 else if(type=='drink'){const py=hAt(P.x,P.z);for(let i=0;i<12;i++)sp1(P.x-dx*.9+(R()-.5)*.5,-.2,P.z-dz*.9+(R()-.5)*.5,(R()-.5)*1.5,1.5+R()*2,(R()-.5)*1.5,'#8ac8f0',.6,.06);snd(.2,.25,700);
  if(S.water<96){S.water=Math.min(100,S.water+22);S.pee=Math.min(100,S.pee+8);ftext('+22 Nước',P.x,py+2.2,P.z,'#7ac0ff')}else{add('bottle',1);ftext('+1 Chai nước',P.x,py+2.2,P.z,'#7ac0ff')}}
}
function wcSpot(){
 if(P.inCar)return S.furn.toilet?'van':null;
 if(S.furn.toilet&&dist(P.x,P.z,C.x,C.z)<5)return'van';
 let s=null;near(P.x,P.z,o=>{const d=dist(P.x,P.z,o.x,o.z)-(o.r||0);if(o.t=='wc'&&d<2.4)s='wc';else if(!s&&(o.t=='bush'||o.t=='tree'&&!o.gone)&&d<2.4)s='bush'});return s;
}
function wc(){
 if(!running||paused||busy>0||P.act||deadT)return;
 const s=wcSpot();
 if(!s){msg(P.inCar?'Xe chưa có toilet mini':'Tìm bụi cây, nhà vệ sinh trạm xăng, hoặc dùng toilet trong xe');return}
 if(S.pee<10){msg('Chưa cần đi vệ sinh');return}
 if(s=='van'&&!P.inCar){P.inCar=true}
 busy=s=='bush'?3.5:2.5;busy0=busy;wcKind=s;
 if(s=='bush'){P.sit=true;oneA(pl,'Sit_Floor_Down',{dur:.7,hold:true,onEnd:()=>{pl.one=null}})}
 msg(s=='bush'?'Đi vệ sinh sau bụi cây... coi chừng zombie':s=='wc'?(homeAt(P.x,P.z,0)?'Vào nhà vệ sinh...':'Vào nhà vệ sinh trạm xăng...'):'Dùng toilet mini trong xe...');
}
function useItem(k){
 const it=ITEMS[k];if(!(S.inv[k]>0))return;
 if(it.place&&XPL[k]){closeMenu();useExpl(k);return}
 if(it.place){if(k=='trap'){if(!placeTrap())return;closeMenu()}else{if(AD&&!AD.open){msg('Đang có một thùng tiếp tế chưa mở');return}closeMenu();spawnDrop(true)}S.inv[k]--;return}
 {const fm=it.car&&!P.inCar&&!P.boat?(P.mv||nearMV()):null;if(fm){if(mvItem(fm,k,it))S.inv[k]--;return}}
 const fb=it.car&&!P.inCar?(P.boat||nearBoat(3)):null;
 if(fb&&it.car=='hp'){if(fb.h>=fb.T.hp-1){msg('Giáp tàu còn nguyên');return}const n=Math.round(Math.min(fb.T.hp-fb.h,Math.max(45,fb.T.hp*.4)));boatHull(fb,n);snd(.3,.3,500);S.inv[k]--;msg('Đã vá thân tàu: +'+n+' giáp');return}
 else if(fb){if(fb.T.row){msg('Thuyền chèo tay, không cần xăng');return}if(fb.f>=fb.T.fuel-1){msg('Bình xăng tàu đã đầy');return}fb.f=Math.min(fb.T.fuel,fb.f+20)}
 else if(it.car){if(!nearCar()){msg('Phải ở gần xe hoặc thuyền');return}if(it.car=='fuel')C.fuel=Math.min(fuelMax(),C.fuel+20);else C.hp=Math.min(carMax(),Math.max(0,C.hp)+45)}
 else{if(k=='bottle'&&S.water>=99){msg('Bạn không khát');return}const us=Object.keys(it.u||{});if(us.length&&us.every(s=>S[s]>=99)){msg('Chưa cần dùng '+it.n.toLowerCase()+' lúc này');return}for(const s in it.u)S[s]=Math.min(100,S[s]+it.u[s])}
 S.inv[k]--;msg(it.raw?'Đau bụng quá! Lần sau nên nướng chín trên lửa trại':it.v+': '+it.n);if(it.raw){hurtT=.3}
}
function canReq(q){if(q=='stove')return homeStove();if(q=='heat')return nearFire(fx(),fz(),10)||(nearCar()&&S.furn.stove)||homeStove();if(q=='bench')return nearCar()&&S.furn.bench;return true}
const hasNeed=n=>Object.keys(n).every(k=>(S.inv[k]||0)>=n[k]);
function craft(id){
 const r=RECIPES.find(x=>x.id==id);if(!r||!hasNeed(r.need)||(r.tool&&S.tools[id])||(r.req&&!canReq(r.req)))return;
 if(id=='fire'&&P.inCar){msg('Xuống xe để đốt lửa trại');return}
 for(const k in r.need)S.inv[k]-=r.need[k];
 if(r.tool)S.tools[id]=1;else if(id=='fire'){const f={x:P.x+Math.sin(P.a)*2,z:P.z+Math.cos(P.a)*2,life:300};makeFire(f);fires.push(f);closeMenu()}else for(const k in r.give)add(k,r.give[k]);
 msg('Đã chế: '+r.n);
}
function sleep(){
 if(!S.furn.bed){msg('Cần mua giường trước');return}
 if(!nearCar()){msg('Phải ở trong hoặc cạnh xe');return}
 if(zs.some(q=>q.st!='dead'&&dist(fx(),fz(),q.x,q.z)<25)){msg('Không ngủ được, zombie đang ở gần!');return}
 if(NET.on)msg('Chơi trực tuyến: thời gian là chung nên giấc ngủ chỉ hồi sức, không tua nhanh');else if(S.time>=17){S.day++;S.time=6.5}else if(S.time<6)S.time=6.5;else S.time+=3;
 S.energy=100;S.food=Math.max(5,S.food-22);S.water=Math.max(5,S.water-26);S.pee=Math.min(100,S.pee+30);S.hp=Math.min(100,S.hp+15);
 for(const q of zs)removeChar(q.c);zs=[];P.inCar=true;P.sit=false;
 closeMenu();if(!NET.on)msg('Một giấc ngon lành. Ngày '+S.day+', '+fmtT(S.time));save();
}

/* ---------- dialog ---------- */
let dN=null;
function talk(n){dN=n;paused=true;inp.shoot=inp.act=0;n.a=Math.atan2(P.x-n.x,P.z-n.z);n.c.g.rotation.y=n.a;oneA(n.c,'Interact',{dur:1});updChar(n.c,.016);
 dlg(n.kind=='keep'?`Chào ${S.char.name}! Ở đây có xăng, đồ ăn, đạn và đồ nội thất cho xe.`:n.kind=='arms'?`Hàng nóng đủ loại đây ${S.char.name}: súng lục, tiểu liên, súng săn, súng trường, súng bắn tỉa và đạn. Trong Vùng Xanh cấm bắn, ra ngoài hẵng thử nhé!`:n.kind=='fash'?`Chào ${S.char.name}! Ghé thử đồ đi em: đồ thợ săn, áo giáp hiệp sĩ, áo choàng pháp sư, quân phục rằn ri, mũ, áo choàng, kính, vòng hoa, cánh thiên thần... Mua một lần, lúc nào thay lại cũng miễn phí.`:n.kind=='cars'?`Đại lý xe nhà di động đây! Có xe bán tải cắm trại, xe địa hình 4x4, xe buýt nhà. Độ xe thì có cản húc zombie, súng máy trên nóc, lưới thép, tăng áp, bình xăng phụ.`:`Mình là ${n.name}. Đang lang thang tìm chỗ an toàn...`)}
function dlg(t){const n=dN,q=n.q;let o='';
 if(n.kind=='keep')o+=`<button class="btn o" data-d="shop">Mua bán và nội thất</button>`;if(n.kind=='arms')o+=`<button class="btn o" data-d="arms">Xem súng và đạn</button>`;if(n.kind=='cars')o+=`<button class="btn o" data-d="cars">Xem xe và độ xe</button>`;if(n.kind=='fash')o+=`<button class="btn o" data-d="fash">Thử quần áo và phụ kiện</button>`;
 if(q)o+=`<button class="btn" data-d="q">Nhờ việc gì không?</button>`;
 if(n.kind=='wand'){o+=`<button class="btn" data-d="tip">Có kinh nghiệm gì không?</button>`;if(!comp)o+=`<button class="btn" data-d="hire" ${S.money>=100?'':'disabled'}>Rủ đi cùng làm đồng đội ($100)</button>`}
 o+=`<button class="btn" data-d="bye" style="background:#3a4452">Tạm biệt</button>`;
 $('dlg').innerHTML=`<h4>${n.name}</h4><p>${t}</p><div class="opts">${o}</div>`;$('dlg').classList.remove('hide')}
function closeDlg(){$('dlg').classList.add('hide');paused=false;dN=null;fridgeH=null;stoveH=null}
$('dlg').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b||b.disabled||!dN)return;const d=b.dataset.d,n=dN,q=n.q;
 if(d=='bye')closeDlg();
 else if(d=='shop'){closeDlg();openMenu('shop')}else if(d=='arms'||d=='cars'){closeDlg();openMenu(d)}else if(d=='fash'){closeDlg();openFash()}
 else if(d=='tip')dlg(TIPS[R()*TIPS.length|0]);
 else if(d=='q'){const nd=Object.entries(q.need).map(([k,v])=>`${v} ${ITEMS[k].n.toLowerCase()} (có ${S.inv[k]||0})`).join(', '),rw=Object.entries(q.rw).map(([k,v])=>k=='money'?'$'+v:v+' '+ITEMS[k].n.toLowerCase()).join(' + ');
  $('dlg').innerHTML=`<h4>${n.name}</h4><p>${q.t}<br><small style="color:#a3acb5">Cần: ${nd}. Thưởng: ${rw}</small></p><div class="opts"><button class="btn o" data-d="give" ${hasNeed(q.need)?'':'disabled'}>Giao đồ</button><button class="btn" data-d="back" style="background:#3a4452">Để sau</button></div>`}
 else if(d=='back')dlg('Ừ, khi nào có thì ghé nhé.');
 else if(d=='give'){if(!hasNeed(q.need))return;for(const k in q.need)S.inv[k]-=q.need[k];for(const k in q.rw)k=='money'?S.money+=q.rw[k]:add(k,q.rw[k]);newQuest(n);snd(.1,.2,2400);oneA(n.c,'Cheer',{dur:1.4});dlg('Cảm ơn nhiều lắm! Đây là phần công của bạn.')}
 else if(d=='hire'){if(comp||S.money<100)return;S.money-=100;removeChar(n.c);npcs.splice(npcs.indexOf(n),1);const c=buildLook(n.look,{items:true});showItem(c,'gun');comp={name:n.name,look:n.look,hp:100,x:n.x,z:n.z,a:0,cd:0,c};closeDlg();msg(n.name+' đã nhập hội! Đồng đội sẽ bắn zombie giúp bạn')}
});

/* ---------- your own button layout (Cài đặt → Sắp xếp nút bấm) ----------
   Each moved button keeps its centre as a share of the screen's width and height, and a size, saved apart for a
   landscape and a portrait screen. A moved button stays inside its own group (so its look is unchanged) but is placed
   from that group's bottom edge, and from its right edge (left edge for the left group), which do not move when other
   buttons of the group appear or hide. */
var CTRL=['bShoot','bAct','bJump','bCar','bMenu','bWC','bRun','bSit','bWpn','bRel','bChat','bNade','bStun','bDet','bMsl'];
var BLAY={},edSel=null,edDrag=null,editing=false;
const blKey=()=>'xs4_btn_'+(W>H?'land':'port');
function applyBtns(){try{BLAY=JSON.parse(store.get(blKey())||'{}')||{}}catch(e){BLAY={}}for(const id of CTRL)placeBtn(id)}
function placeBtn(id){const el=$(id),o=BLAY[id],st=el.style;
 if(!o){st.position=st.left=st.top=st.right=st.bottom=st.translate=st.scale='';return}
 const par=el.parentElement;st.position='absolute';st.top='auto';st.bottom=(par.offsetTop+par.offsetHeight-o.y*H)+'px';
 if(par.id=='lpad'){st.right='auto';st.left=(o.x*W-par.offsetLeft)+'px';st.translate='-50% 50%'}
 else{st.left='auto';st.right=(par.offsetLeft+par.offsetWidth-o.x*W)+'px';st.translate='50% 50%'}
 st.scale=o.s&&o.s!=1?String(o.s):''}
function edSelect(id){if(edSel)$(edSel).classList.remove('sel');edSel=id;if(id)$(id).classList.add('sel')}
function startEdit(){if(!running)return;closeMenu();editing=true;paused=true;inp.shoot=inp.act=0;document.body.classList.add('edit');$('edBar').classList.remove('hide');applyBtns();edSelect(null)}
function endEdit(){editing=false;edDrag=null;edSelect(null);document.body.classList.remove('edit');$('edBar').classList.add('hide');paused=false;applyBtns()}
const edSave=()=>{if(Object.keys(BLAY).length)store.set(blKey(),JSON.stringify(BLAY));else store.del(blKey())};
function edCentre(el){const r=el.getBoundingClientRect();return toApp({clientX:r.left+r.width/2,clientY:r.top+r.height/2})}
// while editing, a touch on a control moves it and never reaches the control's own handlers
addEventListener('pointerdown',e=>{if(!editing)return;const b=e.target.closest&&e.target.closest('button');if(!b||!CTRL.includes(b.id))return;
 e.preventDefault();e.stopPropagation();const[px,py]=toApp(e),[cx,cy]=edCentre(b);edDrag={id:b.id,pid:e.pointerId,dx:cx-px,dy:cy-py};edSelect(b.id)},true);
addEventListener('pointermove',e=>{if(!editing||!edDrag||e.pointerId!==edDrag.pid)return;e.preventDefault();e.stopPropagation();const[px,py]=toApp(e),o=BLAY[edDrag.id]||{s:1};
 BLAY[edDrag.id]={x:clamp((px+edDrag.dx)/W,.03,.97),y:clamp((py+edDrag.dy)/H,.04,.96),s:o.s||1};placeBtn(edDrag.id)},true);
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(!editing)return;if(edDrag&&e.pointerId===edDrag.pid){edDrag=null;edSave()}
 const b=e.target.closest&&e.target.closest('button');if(b&&CTRL.includes(b.id)){e.preventDefault();e.stopPropagation()}},true);
addEventListener('click',e=>{if(!editing)return;const b=e.target.closest&&e.target.closest('button');if(b&&CTRL.includes(b.id)){e.preventDefault();e.stopPropagation()}},true);
function edSize(d){if(!edSel){msg('Chạm vào một nút trước');return}const el=$(edSel);let o=BLAY[edSel];
 if(!o){const[x,y]=edCentre(el);o={x:x/W,y:y/H,s:1}}o.s=clamp(Math.round(((o.s||1)+d)*10)/10,.6,1.6);BLAY[edSel]=o;placeBtn(edSel);edSave()}
$('edM').onclick=()=>edSize(-.1);$('edP').onclick=()=>edSize(.1);
$('edR').onclick=()=>{BLAY={};store.del(blKey());for(const id of CTRL)placeBtn(id);edSelect(null);msg('Đã đưa nút bấm về chỗ mặc định')};
$('edOk').onclick=()=>{endEdit();msg('Đã lưu cách sắp xếp nút bấm')};

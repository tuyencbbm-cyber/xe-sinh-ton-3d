/* ---------- the fleet: the whole map has just 7 boats, all moored at the sea port (1 military patrol boat, 2 big boats, 4 speedboats).
   Online they are shared: the server says who drives each one; others may ride along as passengers. Positions are not saved. ---------- */
const BT={
 mil:{n:'Tàu tuần tra quân sự',hp:200,arm:.7,len:13,w:3.6,spd:17,acc:4.2,turn:.85,fuel:80,eco:1.5,tall:1,draft:1.1,deck:1.2,mg:1,cam:[14,6.5],
  seats:[[0,1.2,-1.3],[-1,1.2,-4],[1,1.2,-4],[0,1.2,-5.2]]},
 big:{n:'Tàu lớn',hp:130,arm:.9,len:11,w:3.8,spd:11,acc:2.6,turn:.7,fuel:70,eco:1.3,tall:1,draft:1.1,deck:1.3,cam:[14,6.5],
  seats:[[0,1.3,-1.5],[-1.1,1.3,-4.2],[1.1,1.3,-4.2],[0,1.3,-4.6],[-1.1,1.3,2.3],[1.1,1.3,2.3],[-1.1,1.3,3.7],[1.1,1.3,3.7]]},
 cano:{n:'Ca nô',hp:70,arm:1.1,len:5,w:2,spd:15,acc:5,turn:1.3,fuel:30,eco:1,draft:.55,deck:.62,cam:[9,4.2],seats:[[0,.62,-.75],[0,.62,1.7]]},
 row:{n:'Thuyền chèo',hp:45,arm:1.3,len:4.2,w:1.6,spd:5.2,acc:2.4,turn:1.15,fuel:1,eco:0,draft:.3,deck:.2,cam:[8,3.8],row:1,seats:[[0,.2,-.2],[0,.2,1.25]]}};
// rowboats: a few floating at the water's edge along the beach, parallel to the shore. No fuel: you row, and rowing tires you
const ROWZ=[300,560,1210,1330];
function rowHome(z){const c=coastX(z);let x=c+1;while(x<c+20&&lowH(x,z)>WL-.4)x+=.25;return[x+1.2,z,0]}
// moored stern-to along the quay, bows pointing out to sea
const FLEET=[['mil','#6a7078',1752],['big','#2a6a9a',1740],['big','#c8402e',1728],['cano','#c8402e',1716],['cano','#e8b830',1710],['cano','#3a8a5a',1704],['cano','#2a6a9a',1698]]
   .concat(ROWZ.map((z,j)=>['row',['#8a5a32','#6a7a4a','#9a3a2e','#2a5a7a'][j],z,rowHome(z)]))
 .map(([k,col,z,hm],i)=>{const T_=BT[k];return{i,k,T:T_,col,home:hm||[PORT.x1+2.4+T_.len/2,z,Math.PI/2],shore:hm?[coastX(z)-2.5,z]:null,op:0,x:0,z:0,a:0,f:T_.fuel,h:T_.hp,v:0,vx:0,vz:0,st:0,by:0,y:WL,root:null,tur:null,muz:null,tx:0,tz:0,ta:0}});
const meId=()=>NET.on?NET.id:-1;
function boatHomeSet(B){[B.x,B.z,B.a]=B.home;B.tx=B.x;B.tz=B.z;B.ta=B.a;B.f=B.T.fuel;B.h=B.T.hp;B.v=B.vx=B.vz=0}
/* models: forward is +z, the hull's waterline near y=0 */
function canoModel(col){const L=[],a=(g,c)=>L.push([g,c]);
 a(new T.BoxGeometry(2,.8,4.2).translate(0,.25,-.3),'#f2f0ea');
 a(new T.ConeGeometry(1.17,1.9,4).rotateY(Math.PI/4).scale(1,1,.85).rotateX(Math.PI/2).scale(1,.75,1).translate(0,.3,2.75),'#f2f0ea');
 a(new T.BoxGeometry(2.04,.14,4.24).translate(0,.42,-.3),col);a(new T.BoxGeometry(1.7,.04,3.8).translate(0,.66,-.35),'#8a6a46');
 for(const s of[-1,1])a(new T.BoxGeometry(.1,.12,4.2).translate(s*.98,.71,-.3),'#e4e0d6');
 a(new T.BoxGeometry(.7,.55,.45).translate(0,.95,.75),'#3a3e44');a(new T.BoxGeometry(1.5,.45,.06).rotateX(-.45).translate(0,1.38,.98),'#9ad0e8');a(new T.TorusGeometry(.16,.04,5,10).translate(0,1.3,.6),'#2a2c30');
 a(new T.BoxGeometry(1,.32,.6).translate(0,.82,-.75),col);a(new T.BoxGeometry(1,.5,.14).translate(0,1.05,-1.02),col);
 a(new T.BoxGeometry(.42,.75,.5).translate(0,1.0,-2.62),'#2a2c30');a(new T.BoxGeometry(.48,.3,.6).translate(0,1.45,-2.62),col);a(new T.BoxGeometry(.12,.9,.2).translate(0,.35,-2.7),'#3a3e44');
 return L}
function hullParts(a,w,len,h,col,deckC,stripe){const hl=len-2.4;a(new T.BoxGeometry(w,h,hl).translate(0,h/2-.4,-1.2),col);
 a(new T.ConeGeometry(w*.585,2.6,4).rotateY(Math.PI/4).scale(1,1,.9).rotateX(Math.PI/2).scale(1,h/w*1.3,1).translate(0,h/2-.45,hl/2-1.2+1.3),col);
 a(new T.BoxGeometry(w+.04,.18,hl+.04).translate(0,h-.62,-1.2),stripe);a(new T.BoxGeometry(w-.3,.06,hl-.2).translate(0,h-.38,-1.2),deckC);
 for(const s of[-1,1])a(new T.BoxGeometry(.12,.35,hl).translate(s*(w/2-.06),h-.2,-1.2),col)}
function bigModel(col){const L=[],a=(g,c)=>L.push([g,c]);hullParts(a,3.8,11,1.7,col,'#8a6a46','#f4efe4');
 a(new T.BoxGeometry(3,2.3,3.2).translate(0,2.45,-.6),'#f4efe4');a(new T.BoxGeometry(3.3,.25,3.6).translate(0,3.7,-.6),col);
 for(const s of[-1,1])a(new T.BoxGeometry(.06,.8,2.4).translate(s*1.52,2.8,-.6),'#2a3a4a');a(new T.BoxGeometry(2.4,.8,.06).translate(0,2.8,1.02),'#2a3a4a');
 a(new T.CylinderGeometry(.08,.1,4,6).translate(0,5.6,-.6),'#d8dadc');a(new T.BoxGeometry(1.4,.08,.08).translate(0,6.6,-.6),'#d8dadc');
 for(const z of[2.3,3.7])for(const s of[-1,1])a(new T.BoxGeometry(.9,.4,1).translate(s*1.1,1.5,z),'#7a5a3a');for(const s of[-1,1])a(new T.BoxGeometry(.9,.4,1).translate(s*1.1,1.5,-4.2),'#7a5a3a');
 for(const s of[-1,1])a(new T.TorusGeometry(.35,.08,6,12).rotateY(Math.PI/2).translate(s*1.95,1.6,-2.6),'#e8502a');
 return L}
function milModel(col){const L=[],a=(g,c)=>L.push([g,c]);hullParts(a,3.6,13,1.6,col,'#5a6066','#3a3e44');
 a(new T.BoxGeometry(2.8,2.2,3.4).translate(0,2.3,-1.1),col);a(new T.BoxGeometry(3,.25,3.8).translate(0,3.5,-1.1),'#545a62');
 a(new T.BoxGeometry(2.4,.7,.06).rotateX(-.25).translate(0,2.9,.62),'#2a3a4a');for(const s of[-1,1])a(new T.BoxGeometry(.06,.7,2.2).translate(s*1.41,2.9,-1.1),'#2a3a4a');
 a(new T.CylinderGeometry(.07,.09,3.4,6).translate(0,5.2,-1.6),'#3a3e44');a(new T.BoxGeometry(1.6,.18,.3).translate(0,5.8,-1.6),'#2a2c30');a(new T.BoxGeometry(.2,.6,.2).translate(.5,6.8,-1.6),'#2a2c30');
 a(new T.BoxGeometry(2.2,.5,1.2).translate(0,1.45,-5.4),'#3a3e44');for(const s of[-1,1])a(new T.BoxGeometry(.5,.7,1.4).translate(s*1.2,1.55,-3.2),'#4a5058');
 a(new T.CylinderGeometry(.55,.65,.5,10).translate(0,1.45,3.4),'#3a3e44');
 return L}
function rowModel(col){const L=[],a=(g,c)=>L.push([g,c]),wd='#8a6440';
 a(new T.BoxGeometry(1.5,.5,3.1).translate(0,.15,-.35),col);a(new T.ConeGeometry(.88,1.3,4).rotateY(Math.PI/4).scale(1,1,.85).rotateX(Math.PI/2).scale(1,.55,1).translate(0,.2,1.85),col);
 a(new T.BoxGeometry(1.3,.04,3).translate(0,.2,-.35),wd);for(const s of[-1,1])a(new T.BoxGeometry(.08,.1,3.1).translate(s*.75,.43,-.35),'#5a3e26');a(new T.BoxGeometry(1.5,.1,.08).translate(0,.43,-1.9),'#5a3e26');
 for(const z of[-1.5,.15,1.15])a(new T.BoxGeometry(1.36,.06,.32).translate(0,.36,z),wd);for(const s of[-1,1])a(new T.BoxGeometry(.06,.14,.06).translate(s*.76,.52,.15),'#3a3e44');
 a(new T.BoxGeometry(1.52,.06,3.12).translate(0,-.02,-.35),'#f2f0ea');return L}
function oarModel(){const L=[[new T.CylinderGeometry(.035,.035,2.5,6).rotateZ(Math.PI/2).translate(1.05,0,0),'#c8a070'],[new T.BoxGeometry(.6,.03,.2).translate(2.1,0,0),'#c8a070']];return pmesh(L)}
function fleetModel(B){const g=new T.Group(),m=pmesh(B.k=='row'?rowModel(B.col):B.k=='cano'?canoModel(B.col):B.k=='big'?bigModel(B.col):milModel(B.col));m.castShadow=true;g.add(m);
 if(B.k=='row'){B.oars=[-1,1].map(s=>{const o=new T.Group();o.position.set(s*.76,.55,.15);const m=oarModel();m.scale.x=s;o.add(m);g.add(o);return o})}
 if(B.k=='mil'){const tu=new T.Group();tu.position.set(0,1.75,3.4);g.add(tu);const tm=pmesh([[new T.BoxGeometry(.5,.45,.9).translate(0,.25,0),'#2a2c30'],[new T.CylinderGeometry(.06,.08,1.6,8).rotateX(Math.PI/2).translate(0,.32,1.2),'#1e2024'],
   [new T.BoxGeometry(1,.7,.08).translate(0,.45,-.45),'#4a5058'],[new T.BoxGeometry(.3,.2,.3).translate(.32,.2,-.1),'#5a6a3a']]);tu.add(tm);const mz=new T.Object3D();mz.position.set(0,.32,2.05);tu.add(mz);B.tur=tu;B.muz=mz;
  const nb=new T.MeshBasicMaterial({map:txtTex('TQ-01','#6a7078','#f4efe4',256,96,60),side:T.DoubleSide});for(const s of[-1,1]){const n=new T.Mesh(new T.PlaneGeometry(1.6,.6),nb);n.position.set(s*1.82,.65,1.8);n.rotation.y=s*Math.PI/2;g.add(n)}}
 return g}
function initFleet(){const me=meId();for(const B of FLEET){if(!B.root){B.root=fleetModel(B);scene.add(B.root);boatHomeSet(B)}
  if(!B.by||B.by===me){if(B.by===me&&NET.on)netSend({t:'bFree',i:B.i,x:r2(B.x),z:r2(B.z),a:r2(B.a),f:Math.round(B.f),h:Math.round(B.h)});B.by=0;if(!NET.on)boatHomeSet(B)}}P.boat=null;P.seat=0}
const seatPos=(B,s)=>{const q=B.T.seats[s]||B.T.seats[0],c=Math.cos(B.a),n=Math.sin(B.a);return[B.x+q[0]*c+q[2]*n,B.y+q[1],B.z-q[0]*n+q[2]*c]};
// distance from a point to a boat's centre line
function hullD(B,x,z){const h=B.T.len/2-.4,fx=Math.sin(B.a),fz=Math.cos(B.a),t=clamp((x-B.x)*fx+(z-B.z)*fz,-h,h);return dist(x,z,B.x+fx*t,B.z+fz*t)}
function nearBoat(d=3.2){if(P.inCar||P.boat||!S)return null;let best=null,bd=1e9;for(const B of FLEET){const e=hullD(B,P.x,P.z)-B.T.w/2;if(e<d&&e<bd){bd=e;best=B}}return best}
// anything a hull may not enter: shallow water, the quay, the pier, bridge piers (tall boats: the whole bridge), other boats
function boatBlocked(B,x,z){const T_=B.T;if(lowH(x,z)>WL-T_.draft)return 'shallow';if(T_.tall&&bridgeZone(x,z))return 'bridge';
 if(inPort(x,z,1.9))return 'hit';if(Math.abs(z-PIER.z)<PIER.hw+T_.w/2&&x>PIER.x0-1&&x<PIER.x1+T_.w/2)return 'hit';
 for(const p of BPIERS)if(dist(x,z,p.x,p.z)<p.r+T_.w/2)return 'hit';for(const f of FBOATS)if(dist(x,z,f.b.x,f.b.z)<2+T_.w/2)return 'hit';
 for(const o of FLEET)if(o!==B&&hullD(o,x,z)<o.T.w/2+T_.w/2-.3)return 'hit';return null}
const WHY={shallow:'Nước cạn! Tàu không vào được. Sát bờ thì bấm "Lên bờ"',bridge:'Tàu quá cao, không chui qua gầm cầu được. Chỉ ca nô đi được trên sông'};
function boatPhys(B,dt,th,st){const T_=B.T;if((B.f<=0&&!T_.row)||B.h<=0)th=0;
 if(T_.row&&th&&P.boat===B){S.energy=Math.max(0,S.energy-dt*.2*Math.abs(th));if(S.energy<=0&&!boatPhys.ne){boatPhys.ne=1;msg('Kiệt sức, chèo không nổi nữa! Nghỉ hoặc ăn uống để hồi sức');setTimeout(()=>boatPhys.ne=0,6000)}}
 if(B.h<=0&&!boatPhys.nh){boatPhys.nh=1;msg('Tàu thủng nặng, chết máy! Dùng bộ sửa chữa (Túi đồ) để vá, hoặc bơi vào bờ');setTimeout(()=>boatPhys.nh=0,6000)}
 const vmax=T_.spd*(B.h<T_.hp*.35?.55+.45*B.h/(T_.hp*.35):1)*(T_.row&&P.boat===B&&S.energy<=0?.35:1);
 if(th)B.v+=th*(th>0?T_.acc:T_.acc*.8)*dt;B.v-=B.v*(th?.22:.6)*dt;if(B.v>vmax)B.v=vmax;if(B.v<-4)B.v=-4;
 B.a+=st*dt*T_.turn*clamp((Math.abs(B.v)+1.2)/6,0,1)*(B.v<-.3?-1:1);B.st=st;
 const fx=Math.sin(B.a),fz=Math.cos(B.a),g=Math.min(1,(B.k=='cano'||B.k=='row'?2.4:1.6)*dt);B.vx+=(fx*B.v-B.vx)*g;B.vz+=(fz*B.v-B.vz)*g;
 const ox=B.x,oz=B.z;B.x=clamp(B.x+B.vx*dt,3,WS+120);B.z=clamp(B.z+B.vz*dt,3,WS-3);
 let why=null;const h=T_.len/2,sx=Math.sin(B.a),sz=Math.cos(B.a),hw=T_.w/2;
 for(const[k,l]of[[-h+.6,0],[0,0],[h-.4,0],[0,hw],[0,-hw],[-h+1,hw],[-h+1,-hw]]){const x=B.x+sx*k+sz*l,z=B.z+sz*k-sx*l;why=l?(inPort(x,z,1.6)||lowH(x,z)>WL-.3?'hit':null):boatBlocked(B,x,z);if(why)break}
 if(why){B.x=ox;B.z=oz;const sp=Math.hypot(B.vx,B.vz);B.v*=-.25;B.vx*=-.25;B.vz*=-.25;if(sp>4){snd(.2,.4,300);shake=.2}
  if(WHY[why]&&!boatPhys.wm){boatPhys.wm=1;msg(WHY[why]);setTimeout(()=>boatPhys.wm=0,5000)}}
 B.f=Math.max(0,B.f-(Math.abs(B.v)*dt*.01+(th?.004*dt:0))*T_.eco);
 if(B.f<=0&&th&&!boatPhys.nf){boatPhys.nf=1;msg('Tàu hết xăng! Đổ ở trạm xăng tàu của cảng, hoặc dùng can xăng');setTimeout(()=>boatPhys.nf=0,4000)}}
// joystick / keys to throttle and steering, the same feel as the van
function driveIn(kb,wdx,wdz,a,v){let th=0,st=0;
 if(kb){th=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0);st=(K.KeyA||K.ArrowLeft?1:0)-(K.KeyD||K.ArrowRight?1:0)}
 else{const m=Math.hypot(wdx,wdz);if(m>.2){const ta=Math.atan2(wdx,wdz),d=angd(ta,a);if(Math.abs(d)<2.2||v>4){th=Math.min(1,m);st=clamp(d*2,-1,1)}else{th=-Math.min(1,m)*.8;st=clamp(-angd(ta,a+Math.PI)*2,-1,1)}}}
 return[th,st]}
// seats taken by other players riding this boat
function seatsTaken(B){const u=new Set();for(const p of NET.peers.values()){const b=p.s&&p.s.bt;if(Array.isArray(b)&&b[0]===B.i&&performance.now()-p.seen<3000)u.add(b[4]|0)}return u}
function sit(B,s){if(P.act=='fish')stopFish('Thu cần câu');P.sit=false;P.act=null;P.jy=0;P.vy=0;pl.one=null;showItem(pl,null);P.boat=B;P.seat=s;P.swim=P.wade=false;P.x=B.x;P.z=B.z;snd(.15,.3,420);
 if(s==0){B.by=meId();if(B.T.row)msg('Chèo thuyền: chạy chậm, không cần xăng nhưng tốn sức. Đi được cả sông, sát bờ thì bấm "Lên bờ"');else if(B.f<=0)msg(B.T.n+' hết xăng! Đổ ở trạm xăng tàu của cảng');else msg('Lái '+B.T.n.toLowerCase()+(B.T.mg?'. Bấm Súng máy để bắn':'')+(B.T.tall?'. Tàu cao, không qua gầm cầu được':'')+'. Sát bờ hoặc cảng thì bấm "Lên bờ"')}
 else msg('Ngồi ghế khách trên '+B.T.n.toLowerCase()+'. Bấm "Lên bờ" khi tàu cập bến')}
function boardBoat(B){if(!B)return;const me=meId();
 if(B.by&&B.by!==me){const u=seatsTaken(B);let s=-1;for(let k=1;k<B.T.seats.length;k++)if(!u.has(k)){s=k;break}if(s<0){msg(B.T.n+' đã kín chỗ');return}sit(B,s);return}
 if(!NET.on){sit(B,0);return}
 netSend({t:'bClaim',i:B.i});NET.bPend={i:B.i,t:performance.now()};msg('Đang lên tàu...')}
function leaveBoat(){const B=P.boat;if(!B)return;if(P.seat==0&&Math.abs(B.v)>3){msg('Giảm tốc đã!');return}
 const pts=[];for(let r=B.T.w/2+.8;r<=B.T.len/2+5;r+=.7)for(let i=0;i<32;i++){const an=i/32*Math.PI*2,x=B.x+Math.sin(an)*r,z=B.z+Math.cos(an)*r;if(hullD(B,x,z)>B.T.w/2+.6&&hullD(B,x,z)<B.T.w/2+6)pts.push([hullD(B,x,z),x,z])}
 pts.sort((p,q)=>p[0]-q[0]);
 for(const[,x,z]of pts){
  if(bridgeZone(x,z)||hAt(x,z)<WL+.05)continue;const e={x,z};let bad=false;near(x,z,o=>{if(!bad&&solid(o)&&pushOut(e,.45,o))bad=true});if(bad)continue;
  if(P.seat==0){B.by=0;B.v=B.vx=B.vz=0;if(NET.on)netSend({t:'bFree',i:B.i,x:r2(B.x),z:r2(B.z),a:r2(B.a),f:Math.round(B.f),h:Math.round(B.h)})}
  P.boat=null;P.seat=0;P.x=x;P.z=z;P.a=Math.atan2(x-B.x,z-B.z);snd(.15,.3,500);return}
 msg('Xa bờ quá! Lái sát bờ hoặc cảng rồi lên bờ')}
const atPump=B=>!!B&&dist(B.x,B.z,PL.pump.x+6,PL.pump.z)<B.T.len/2+14;
function boatAct(){const B=P.boat;if(P.act=='fish'){stopFish('Thu cần câu');return}if(P.act)return;
 if(P.seat==0&&atPump(B)&&B.f<B.T.fuel-1){const need=B.T.fuel-B.f,cost=Math.ceil(need*.5);if(S.money<=0){msg('Không đủ tiền đổ xăng tàu ($'+cost+')');return}
  const pay=Math.min(cost,S.money),add=Math.min(need,pay/.5);S.money-=pay;B.f+=add;snd(.3,.3,600);msg('Đổ '+Math.round(add)+' lít xăng tàu: -$'+pay);return}
 if(P.seat==0&&atPump(B)&&B.h<B.T.hp-1){const need=B.T.hp-B.h,cost=Math.ceil(need*.4);if(S.money<=0){msg('Không đủ tiền sửa tàu ($'+cost+')');return}
  const pay=Math.min(cost,S.money),add=Math.min(need,pay/.4);S.money-=pay;B.h+=add;snd(.3,.3,500);msg('Sửa tàu: +'+Math.round(add)+' giáp, -$'+pay);return}
 if(!S.tools.rod){msg('Cần có cần câu để câu cá từ tàu');return}if(Math.abs(B.v)>2){msg('Dừng tàu lại rồi mới câu');return}
 const a=B.a+Math.PI/2;startFish({x:P.x+Math.sin(a)*(B.T.w/2+2),z:P.z+Math.cos(a)*(B.T.w/2+2)})}
const boatActLabel=()=>{const B=P.boat;return P.seat==0&&atPump(B)&&B.f<B.T.fuel-1?'Đổ xăng tàu':P.seat==0&&atPump(B)&&B.h<B.T.hp-1?'Sửa tàu':S.tools.rod?'Câu cá':'Hành động'};
// the patrol boat's machine gun
const _bmz=new T.Vector3();let bmgYaw=0;
function fireBoatMG(){const B=P.boat;if(!(S.inv.mgammo>0)){msg('Hết đạn súng máy! Lục ở căn cứ quân sự, mua ở Vùng Xanh hoặc chế bằng bàn thợ');shotCd=1;return}
 let tz=null,bd=34;for(const q of allT()){if(q.st=='dead'||(q.animal&&!q.d.agg))continue;const d=dist(B.x,B.z,q.x,q.z);if(d<bd){bd=d;tz=q}}
 const a=tz?Math.atan2(tz.x-B.x,tz.z-B.z):B.a+bmgYaw;bmgYaw=clamp(angd(a,B.a),-2.3,2.3);B.tur.rotation.y=bmgYaw;B.muz.updateWorldMatrix(true,false);_bmz.setFromMatrixPosition(B.muz.matrixWorld);
 if(tz&&R()<.85)hurtZ(tz,16,Math.sin(a)*.6,Math.cos(a)*.6);
 const ex=tz?tz.x:_bmz.x+Math.sin(a)*30,ez=tz?tz.z:_bmz.z+Math.cos(a)*30,ey=tz?tz.y+1.1:_bmz.y;shootFx(_bmz.x,_bmz.y,_bmz.z,ex,ey,ez);
 netEv({k:'s',p:0,x1:r2(_bmz.x),y1:r2(_bmz.y),z1:r2(_bmz.z),x2:r2(ex),y2:r2(ey),z2:r2(ez)});
 S.inv.mgammo--;shotCd=.11;flashT=.04;snd(.08,.42,1900);shake=Math.max(shake,.05)}
const boatMG=()=>!!(P.boat&&P.seat==0&&P.boat.T.mg);
function placeBoat(B,t){const r=B.root,wr=B.h<=0?1:B.h<B.T.hp*.35?.35:0;r.position.set(B.x,WL-.12-wr*.4+Math.sin(t*1.6+B.x*.3)*.05*(B.k=='cano'||B.k=='row'?1:.6),B.z);r.rotation.set(0,B.a,0);
 r.rotateX(-clamp(B.v*.012,-.05,.14)+Math.sin(t*1.3+B.z)*.012-wr*.05);r.rotateZ(Math.sin(t*1.1+B.x)*.02-B.st*.05+wr*.09);B.y=r.position.y}
function updFleet(dt){const t=performance.now()/1000,me=meId(),k=Math.min(1,dt*8);
 if(NET.bPend&&performance.now()-NET.bPend.t>4000){NET.bPend=null;msg('Không lên được tàu, thử lại nhé')}
 for(const B of FLEET){if(!B.root)continue;
  if(B.by&&B.by!==me){const ox=B.x,oz=B.z;B.x+=(B.tx-B.x)*k;B.z+=(B.tz-B.z)*k;B.a+=angd(B.ta,B.a)*k;B.v=dt>0?Math.hypot(B.x-ox,B.z-oz)/dt:0;B.st=0}
  else if(!(P.boat===B&&P.seat==0)){B.v-=B.v*Math.min(1,dt*1.5);B.vx-=B.vx*Math.min(1,dt*1.5);B.vz-=B.vz*Math.min(1,dt*1.5);B.st=0}
  placeBoat(B,t);
  if(B.oars){const mv=Math.abs(B.v)>.25||Math.abs(B.st)>.1;B.op=mv?B.op+dt*(3.2+Math.abs(B.v)*.4):B.op;const sw=mv?Math.sin(B.op)*.55:0,lf=mv?.12+Math.cos(B.op)*.14:.28;
   B.oars.forEach((o,j)=>{const s=j?1:-1;o.rotation.set(0,s*(sw+.15),s*(-lf))})}
  if(B.h<B.T.hp*.35&&R()<dt*(B.h<=0?5:2.5)){const h=B.T.len/2-1,bx=B.x-Math.sin(B.a)*h,bz=B.z-Math.cos(B.a)*h;sp1(bx,B.y+1.2,bz,(R()-.5)*.5,1+R(),(R()-.5)*.5,B.h<=0?'#3a3a3a':'#6a6a6a',1.3,.1,'dust')}
  if(Math.abs(B.v)>3&&R()<dt*Math.abs(B.v)*1.6){const h=B.T.len/2+.4,bx=B.x-Math.sin(B.a)*h,bz=B.z-Math.cos(B.a)*h;sp1(bx+(R()-.5)*B.T.w*.6,WL,bz+(R()-.5)*B.T.w*.6,(R()-.5)*1.5,1+R()*1.5,(R()-.5)*1.5,'#e8f4f8',.6,.09)}}
 // a passenger whose driver stepped off takes the wheel
 const B=P.boat;if(B&&P.seat>0&&!B.by){if(!NET.on){P.seat=0;B.by=me}else if(!NET.bPend){netSend({t:'bClaim',i:B.i});NET.bPend={i:B.i,t:performance.now(),take:1}}}}
/* network: the server's list of boats, [x,z,a,f,by] each, or null = at home */
function netBoats(list){if(!Array.isArray(list))return;const me=meId();
 FLEET.forEach((B,i)=>{const d=list[i],by=Array.isArray(d)?(d[4]|0):0;
  if(P.boat===B&&P.seat==0&&by!==me&&!NET.bPend){if(by)P.seat=1;else{netSend({t:'bClaim',i});NET.bPend={i,t:performance.now(),take:1}}}
  B.by=by;if(by===me)return;
  if(Array.isArray(d)&&[d[0],d[1],d[2]].every(n=>typeof n=='number'&&isFinite(n))){B.tx=d[0];B.tz=d[1];B.ta=d[2];if(typeof d[3]=='number')B.f=clamp(d[3],0,B.T.fuel);if(typeof d[5]=='number')B.h=clamp(d[5],0,B.T.hp);if(!by&&P.boat!==B){B.x=B.tx;B.z=B.tz;B.a=B.ta}}
  else if(!by&&P.boat!==B){boatHomeSet(B);if(Array.isArray(d)&&typeof d[5]=='number')B.h=clamp(d[5],0,B.T.hp)}});
 const pd=NET.bPend;if(pd){const B=FLEET[pd.i];if(B&&B.by===me){NET.bPend=null;if(P.boat===B)P.seat=0;else sit(B,0)}else if(B&&B.by){NET.bPend=null;if(!pd.take)boardBoat(B)}}}
// a peer driving a boat moves it between the server's updates
function peerBoat(p){const b=p.s&&p.s.bt;if(!Array.isArray(b))return null;const B=FLEET[b[0]|0];if(!B||![b[1],b[2],b[3]].every(n=>typeof n=='number'&&isFinite(n)))return null;
 if((b[4]|0)==0&&B.by===p.id){B.tx=b[1];B.tz=b[2];B.ta=b[3];if(typeof b[5]=='number')B.f=clamp(b[5],0,B.T.fuel);if(typeof b[6]=='number')B.h=clamp(b[6],0,B.T.hp)}return B}
const boatNetState=()=>P.boat?[P.boat.i,r2(P.boat.x),r2(P.boat.z),r2(P.boat.a),P.seat|0,Math.round(P.boat.f),Math.round(P.boat.h)]:0;
// the boat's armour: whoever drives it keeps the number; a passenger, or someone fixing a boat nobody drives, asks through the server
const boatMine=B=>!NET.on||B.by===meId();
function boatHull(B,d){if(boatMine(B))B.h=clamp(B.h+d,0,B.T.hp);else{if(d>0||!B.by)B.h=clamp(B.h+d,0,B.T.hp);netSend({t:'bHull',i:B.i,d:Math.round(d),h:Math.round(B.h)})}}
// a shark or killer whale rams the hull: armour lost, the boat is shoved
function boatHit(B,n,ax,az,who){n=Math.max(1,Math.round(n*B.T.arm));const was=B.h;boatHull(B,-n);
 if(boatMine(B)){const k=B.k=='row'?3.6:B.k=='cano'?3:B.k=='big'?1.6:1.2;B.vx+=ax*k*n/10;B.vz+=az*k*n/10;B.a+=(R()-.5)*.012*n/B.T.arm}
 shake=Math.max(shake,B.k=='cano'||B.k=='row'?.45:.3);snd(.35,.55,130);ftext('-'+n+' giáp',B.x,B.y+2.2,B.z,'#ffb04a');
 for(let i=0;i<14;i++)sp1(B.x-ax*B.T.w*.5+(R()-.5),WL+.1,B.z-az*B.T.w*.5+(R()-.5),(R()-.5)*3,2+R()*3,(R()-.5)*3,'#e8f4f8',.8,.12);
 if(boatMine(B)&&was>0&&B.h<=0)msg('Tàu thủng nặng, chết máy! Dùng bộ sửa chữa (Túi đồ) để vá, hoặc bơi vào bờ');else msg(who+' húc tàu! -'+n+' giáp');}
// the server passes on what a passenger's sea creatures did, or a repair
function netHull(m){const B=FLEET[m.i|0];if(!B||typeof m.d!='number'||!isFinite(m.d)||!boatMine(B))return;const was=B.h;B.h=clamp(B.h+m.d,0,B.T.hp);
 if(m.d<0&&P.boat===B){shake=Math.max(shake,.3);snd(.3,.5,140);if(was>0&&B.h<=0)msg('Tàu thủng nặng, chết máy! Dùng bộ sửa chữa (Túi đồ) để vá, hoặc bơi vào bờ')}}
// connection lost: boats others were driving stop where they are; the one I drive stays mine
function fleetOffline(){for(const B of FLEET){if(P.boat===B&&(P.seat==0||!B.by||B.by!==-1)){B.by=-1;P.seat=0}else if(B.by)B.by=0}NET.bPend=null}

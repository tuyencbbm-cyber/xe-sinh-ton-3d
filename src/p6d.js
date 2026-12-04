/* ---------- motorboats: every player owns one, moored by the pier; it runs on the rivers and the sea ---------- */
const BOATF=30,BOAT={v:0,vx:0,vz:0,st:0,root:null,y:WL};
function boatModel(col='#2a6a9a'){const L=[],a=(g,c)=>L.push([g,c]);
 a(new T.BoxGeometry(2,.8,4.2).translate(0,.25,-.3),'#f2f0ea');
 a(new T.ConeGeometry(1.17,1.9,4).rotateY(Math.PI/4).scale(1,1,.85).rotateX(Math.PI/2).scale(1,.75,1).translate(0,.3,2.75),'#f2f0ea');
 a(new T.BoxGeometry(2.04,.14,4.24).translate(0,.42,-.3),col);
 a(new T.BoxGeometry(1.7,.04,3.8).translate(0,.66,-.35),'#8a6a46');
 for(const s of[-1,1])a(new T.BoxGeometry(.1,.12,4.2).translate(s*.98,.71,-.3),'#e4e0d6');
 a(new T.BoxGeometry(.7,.55,.45).translate(0,.95,.75),'#3a3e44');a(new T.BoxGeometry(1.5,.45,.06).rotateX(-.45).translate(0,1.38,.98),'#9ad0e8');
 a(new T.TorusGeometry(.16,.04,5,10).translate(0,1.3,.6),'#2a2c30');
 a(new T.BoxGeometry(1,.32,.6).translate(0,.82,-.75),col);a(new T.BoxGeometry(1,.5,.14).translate(0,1.05,-1.02),col);
 a(new T.BoxGeometry(.42,.75,.5).translate(0,1.0,-2.62),'#2a2c30');a(new T.BoxGeometry(.48,.3,.6).translate(0,1.45,-2.62),col);a(new T.BoxGeometry(.12,.9,.2).translate(0,.35,-2.7),'#3a3e44');
 const m=pmesh(L);m.castShadow=true;const g=new T.Group();g.add(m);return g}
function boatHome(){const k=R()*4|0;return{x:PIER.x0+62+(k%2)*12,z:PIER.z+(k<2?-1:1)*6.8,a:Math.PI/2,f:BOATF}}
function initBoat(){if(!S.bt||typeof S.bt.x!='number'||!isFinite(S.bt.x))S.bt=boatHome();if(typeof S.bt.f!='number')S.bt.f=BOATF;
 if(!BOAT.root){BOAT.root=boatModel('#c8402e');scene.add(BOAT.root)}BOAT.v=BOAT.vx=BOAT.vz=0}
const nearBoat=(d=4.5)=>!P.inCar&&!P.boat&&S.bt&&dist(P.x,P.z,S.bt.x,S.bt.z)<d;
// anything a hull may not enter: shallow water, the pier, bridge piers, moored boats
function boatBlocked(x,z){if(lowH(x,z)>WL-.55)return 'shallow';if(Math.abs(z-PIER.z)<PIER.hw+.9&&x>PIER.x0-1&&x<PIER.x1+.9)return 'hit';
 for(const p of BPIERS)if(dist(x,z,p.x,p.z)<p.r+.9)return 'hit';for(const f of FBOATS)if(dist(x,z,f.b.x,f.b.z)<2.4)return 'hit';return null}
function boatPhys(dt,th,st){const B=BOAT,s=S.bt;if(s.f<=0)th=0;
 if(th)B.v+=th*(th>0?5:4)*dt;B.v-=B.v*(th?.25:.7)*dt;if(B.v>14)B.v=14;if(B.v<-4)B.v=-4;
 s.a+=st*dt*1.3*clamp((Math.abs(B.v)+1.2)/6,0,1)*(B.v<-.3?-1:1);B.st=st;
 const fx=Math.sin(s.a),fz=Math.cos(s.a),g=Math.min(1,2.4*dt);B.vx+=(fx*B.v-B.vx)*g;B.vz+=(fz*B.v-B.vz)*g;
 const ox=s.x,oz=s.z;s.x=clamp(s.x+B.vx*dt,3,WS+120);s.z=clamp(s.z+B.vz*dt,3,WS-3);
 let why=null;for(const k of[-2.4,0,2.6]){why=boatBlocked(s.x+Math.sin(s.a)*k,s.z+Math.cos(s.a)*k);if(why)break}
 if(why){s.x=ox;s.z=oz;const sp=Math.hypot(B.vx,B.vz);B.v*=-.25;B.vx*=-.25;B.vz*=-.25;if(sp>4){snd(.2,.4,300);shake=.2}
  if(why=='shallow'&&!boatPhys.wm){boatPhys.wm=1;msg('Nước cạn! Thuyền không lên bờ được. Bấm "Lên bờ" để xuống');setTimeout(()=>boatPhys.wm=0,5000)}}
 s.f=Math.max(0,s.f-(Math.abs(B.v)*dt*.01+(th?.004*dt:0)));
 if(s.f<=0&&th&&!boatPhys.nf){boatPhys.nf=1;msg('Thuyền hết xăng! Dùng can xăng để đổ');setTimeout(()=>boatPhys.nf=0,4000)}}
// joystick / keys to throttle and steering, the same feel as the van
function driveIn(kb,wdx,wdz,a,v){let th=0,st=0;
 if(kb){th=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0);st=(K.KeyA||K.ArrowLeft?1:0)-(K.KeyD||K.ArrowRight?1:0)}
 else{const m=Math.hypot(wdx,wdz);if(m>.2){const ta=Math.atan2(wdx,wdz),d=angd(ta,a);if(Math.abs(d)<2.2||v>4){th=Math.min(1,m);st=clamp(d*2,-1,1)}else{th=-Math.min(1,m)*.8;st=clamp(-angd(ta,a+Math.PI)*2,-1,1)}}}
 return[th,st]}
function boardBoat(){if(S.bt.f<=0)msg('Thuyền hết xăng! Dùng can xăng khi đứng gần thuyền');
 if(P.act=='fish')stopFish('Thu cần câu');P.sit=false;P.act=null;P.jy=0;P.vy=0;pl.one=null;showItem(pl,null);P.boat=true;P.swim=P.wade=false;BOAT.v=BOAT.vx=BOAT.vz=0;P.x=S.bt.x;P.z=S.bt.z;snd(.15,.3,420);
 if(!S.btTip){S.btTip=1;msg('Lên xuồng máy: lái như lái xe. Có cần câu thì bấm Hành động để câu cá. Sát bờ hoặc cầu tàu thì bấm "Lên bờ"')}}
function leaveBoat(){if(Math.abs(BOAT.v)>3){msg('Giảm tốc đã!');return}const s=S.bt;
 for(let r=2.2;r<=7;r+=.8)for(let i=0;i<24;i++){const an=s.a+Math.PI/2+i/24*Math.PI*2,x=s.x+Math.sin(an)*r,z=s.z+Math.cos(an)*r;
  if(bridgeZone(x,z)||hAt(x,z)<WL+.05)continue;const e={x,z};let bad=false;near(x,z,o=>{if(!bad&&solid(o)&&pushOut(e,.45,o))bad=true});if(bad)continue;
  P.boat=false;P.x=x;P.z=z;P.a=Math.atan2(x-s.x,z-s.z);BOAT.v=BOAT.vx=BOAT.vz=0;snd(.15,.3,500);return}
 msg('Xa bờ quá! Lái sát bờ hoặc cầu tàu rồi lên bờ')}
function boatAct(){if(P.act=='fish'){stopFish('Thu cần câu');return}if(P.act)return;
 if(!S.tools.rod){msg('Cần có cần câu để câu cá từ thuyền');return}if(Math.abs(BOAT.v)>2){msg('Dừng thuyền lại rồi mới câu');return}
 const a=S.bt.a+Math.PI/2;startFish({x:P.x+Math.sin(a)*3,z:P.z+Math.cos(a)*3})}
function placeBoat(root,x,z,a,v,st,t){root.position.set(x,WL-.12+Math.sin(t*1.6+x*.3)*.05,z);root.rotation.set(0,a,0);root.rotateX(-clamp(v*.012,-.05,.16)+Math.sin(t*1.3+z)*.015);root.rotateZ(Math.sin(t*1.1+x)*.025-st*.06)}
function updBoat(dt){const s=S.bt;if(!s||!BOAT.root)return;const t=performance.now()/1000,B=BOAT;
 if(!P.boat){B.v-=B.v*Math.min(1,dt*1.5);B.vx-=B.vx*Math.min(1,dt*1.5);B.vz-=B.vz*Math.min(1,dt*1.5)}
 placeBoat(B.root,s.x,s.z,s.a,B.v,B.st*(P.boat?1:0),t);B.y=B.root.position.y;
 if(Math.abs(B.v)>3&&R()<dt*Math.abs(B.v)*1.6){const bx=s.x-Math.sin(s.a)*2.9,bz=s.z-Math.cos(s.a)*2.9;sp1(bx+(R()-.5)*1.2,WL,bz+(R()-.5)*1.2,(R()-.5)*1.5,1+R()*1.5,(R()-.5)*1.5,'#e8f4f8',.6,.09)}}
// where the driver sits
const boatSeat=()=>{const s=S.bt;return[s.x-Math.sin(s.a)*.75,BOAT.y+.62,s.z-Math.cos(s.a)*.75]};
// other players' boats
function updPeerBoat(p,dt){const s=p.s,b=s&&Array.isArray(s.bt)?s.bt:null;
 if(!b||![b[0],b[1],b[2]].every(n=>typeof n=='number'&&isFinite(n))){if(p.boat)p.boat.visible=false;return}
 if(!p.boat){p.boat=boatModel('#2a6a9a');scene.add(p.boat)}p.boat.visible=true;const k=Math.min(1,dt*10);
 if(!p.bi||dist(p.bx,p.bz,b[0],b[1])>25){p.bx=b[0];p.bz=b[1];p.ba=b[2];p.bi=1}else{p.bx+=(b[0]-p.bx)*k;p.bz+=(b[1]-p.bz)*k;p.ba+=angd(b[2],p.ba)*k}
 placeBoat(p.boat,p.bx,p.bz,p.ba,0,0,performance.now()/1000)}

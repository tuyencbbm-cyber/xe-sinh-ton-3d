/* ---------- the military vehicle (VT.mil, model VB.mil in p4v.js): radar, roof rockets ----------
   While you drive it, the minimap turns into a radar screen: a green beam sweeps round, zombies light up as it
   passes them, the count and the nearest one are read out under it, and red markers float over the nearest
   zombies in the world (seen through walls). Its rocket pods fire at the thickest knot of zombies the radar sees. */
const RAD_R=150,MSL_MIN=12;
const radOn=()=>!!(S&&P.inCar&&S.van=='mil'&&VH&&VH.type=='mil');
let mslCd=0,mslSide=0,radWarnT=0,radMk=null,radBtnT=0;
const _mslV=new T.Vector3();
// the best target: the most zombies within 6.5 m of it (brutes count more), not too close to the van
function mslTarget(){const zl=allT().filter(q=>q.st!='dead'&&!(q.animal&&!q.d.agg)&&(q.fy||0)<1);let best=null,bs=-1e9;
 for(const q of zl){const d=dist(C.x,C.z,q.x,q.z);if(d<MSL_MIN||d>RAD_R*.8)continue;let s=0;for(const o of zl)if(dist(q.x,q.z,o.x,o.z)<6.5)s++;if(q.brute)s+=2;s-=d/250;if(s>bs){bs=s;best=q}}
 return best}
function fireMsl(){if(!running||paused||!radOn())return;
 if(P.safe){msg('Vùng Xanh: cấm dùng vũ khí ở đây');return}
 if(mslCd>0)return;
 if(!(S.inv.rocket>0)){msg('Hết tên lửa! Mua thêm ở cửa hàng vũ khí Lão Hắc trong Vùng Xanh');return}
 const t=mslTarget();if(!t){msg('Rada chưa thấy mục tiêu (cách xe '+MSL_MIN+'–'+(RAD_R*.8)+' m)');return}
 const pods=VH.pods||[];mslSide=(mslSide+1)%Math.max(1,pods.length);
 // from the pod's muzzle (van space, turned by the van's heading)
 const[px,py,pz]=pods[mslSide]||[0,3.2,0],ca=Math.cos(C.a),sa=Math.sin(C.a);_mslV.set(C.x+px*ca+pz*sa,hAt(C.x,C.z)+py+.1,C.z-px*sa+pz*ca);
 const d=Math.hypot(t.x-_mslV.x,t.z-_mslV.z);
 launch('rocket',_mslV.x,_mslV.y,_mslV.z,t.x,t.z,.4+d/55,{dmg:160,r:6,g:20,ty:(t.y||hAt(t.x,t.z))+.5});
 S.inv.rocket--;mslCd=.6;gunSnd('rocket');updMslBtn()}
function updMslBtn(){const b=$('bMsl');if(!b)return;const on=radOn();b.classList.toggle('hide',!on);b.lastChild.textContent=S?S.inv.rocket||0:0}
tap('bMsl',fireMsl);
addEventListener('keydown',e=>{if(!running||paused||e.repeat||document.activeElement.tagName=='INPUT')return;if(e.code=='KeyB')fireMsl()});
function updRadar(dt){mslCd-=dt;
 for(const[g,root]of RADARS)if(root.parent&&root.visible)g.rotation.y+=dt*2.4;
 if((radBtnT-=dt)<=0){radBtnT=.25;updMslBtn()}
 const on=radOn();
 if(!radMk){radMk=new T.InstancedMesh(new T.ConeGeometry(.32,.7,4).rotateX(Math.PI),new T.MeshBasicMaterial({color:'#ff3a2a',depthTest:false,transparent:true,opacity:.85}),24);radMk.renderOrder=999;radMk.frustumCulled=false;radMk.count=0;scene.add(radMk)}
 if(!on){radMk.count=0;return}
 // markers over the nearest zombies, and a warning when a brute comes close
 const zl=[];for(const q of allZ())if(q.st!='dead'){const d=dist(C.x,C.z,q.x,q.z);if(d<80)zl.push([d,q])}zl.sort((a,b)=>a[0]-b[0]);
 const t=performance.now()/1000;let n=0;
 for(const[d,q]of zl){if(n>=24)break;const s=q.brute?1.5:1;_m.compose(_p.set(q.x,(q.y||0)+(q.brute?3.6:2.6)+Math.sin(t*4+q.x)*.15,q.z),_q.setFromEuler(_e.set(0,t*2,0)),_s.set(s,s,s));radMk.setMatrixAt(n++,_m)}
 radMk.count=n;radMk.instanceMatrix.needsUpdate=true;
 radWarnT-=dt;const br=zl.find(([d,q])=>q.brute&&d<45);if(br&&radWarnT<=0){radWarnT=10;msg('⚠ Rada: zombie khổng lồ cách xe '+Math.round(br[0])+' m')}}
// the radar screen, drawn over the minimap (M: world to minimap, R: its radius in pixels)
function radarMM(g,M,R,inV){const t=performance.now()/1000,sw=(t*2.4)%6.2832;
 g.save();g.translate(R,R);g.fillStyle='rgba(10,60,30,.28)';g.beginPath();g.arc(0,0,R,0,6.283);g.fill();
 g.strokeStyle='rgba(110,255,150,.35)';g.lineWidth=1;for(const f of[.33,.66])  {g.beginPath();g.arc(0,0,(R-4)*f,0,6.283);g.stroke()}
 g.beginPath();g.moveTo(-R,0);g.lineTo(R,0);g.moveTo(0,-R);g.lineTo(0,R);g.strokeStyle='rgba(110,255,150,.18)';g.stroke();
 for(let i=0;i<14;i++){g.fillStyle=`rgba(90,255,140,${.3*(1-i/14)})`;g.beginPath();g.moveTo(0,0);g.arc(0,0,R,sw-(i+1)*.07,sw-i*.07);g.closePath();g.fill()}
 g.strokeStyle='rgba(150,255,180,.95)';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(sw)*R,Math.sin(sw)*R);g.stroke();g.restore();
 let cnt=0,dn=1e9,brute=0;
 for(const q of allZ()){if(q.st=='dead'||!inV(q.x,q.z))continue;cnt++;const d=dist(C.x,C.z,q.x,q.z);if(d<dn)dn=d;if(q.brute)brute++;
  const[a,b]=M(q.x,q.z),ph=Math.atan2(b-R,a-R),age=((sw-ph)%6.2832+6.2832)%6.2832/6.2832;
  g.globalAlpha=Math.max(.3,1-age*.9);mmDot(g,a,b,(q.brute?5.6:4.2)*(age<.05?1.5:1),q.brute?'#ff2a10':'#ff5a3a');
  if(age<.12){g.globalAlpha=1-age/.12;g.strokeStyle='#ff8a6a';g.lineWidth=1.2;g.beginPath();g.arc(a,b,3+age*60,0,6.283);g.stroke()}}
 g.globalAlpha=1;
 // the readout at the bottom of the screen: how many, how near (the minimap shows at about 0.4 scale)
 const W=R*2,txt=cnt?cnt+' · '+Math.round(dn)+'m':'0';g.font='900 30px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
 const tw=g.measureText(txt).width+40;g.fillStyle='rgba(6,30,14,.78)';g.beginPath();g.roundRect(R-tw/2,W-56,tw,38,19);g.fill();
 g.fillStyle=brute?'#ff8a6a':cnt?'#9affb8':'#cfe8d4';g.fillText('◉ '+txt,R,W-36)}

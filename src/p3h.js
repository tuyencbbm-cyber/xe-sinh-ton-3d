
/* ---------- multi-floor buildings, drawn: the towns' tower blocks above their lobby, and the three schools
   (their floors, stairs, colliders and loot are laid out in p2.js; the walking rules are mfY / mfStep / mfNav there) ---------- */
// boxes in a building's local frame (u along its street, n away from it) and a parts list for pmesh
function mfKit(W,ax){const P=[],GL=[],GLL=[];
 const LB=(u0,u1,y0,y1,n0,n1,c,L=P)=>{if(u1-u0<.005||n1-n0<.005||y1-y0<.005)return;const[x,z]=W((u0+u1)/2,(n0+n1)/2),su=u1-u0,sn=n1-n0,g=new T.BoxGeometry(ax==0?su:sn,y1-y0,ax==0?sn:su).translate(x,(y0+y1)/2,z);L===P?P.push([g,c]):L.push(g)};
 // a wall along u (al 'u', across n0..n1) or along n, from a0 to a1, y0..y1, with openings [a,b,sill,head,glass?]
 const wall=(al,a0,a1,c0,c1,y0,y1,ops,col,fr='#3a3e44',lit=()=>false)=>{const B=(a,b,ya,yb,cc)=>al=='u'?LB(a,b,ya,yb,c0,c1,cc):LB(c0,c1,ya,yb,a,b,cc);let a=a0;
  for(const[p,q,s,h,gl]of ops.slice().sort((x,y)=>x[0]-y[0])){B(a,p,y0,y1,col);if(s>0)B(p,q,y0,y0+s,col);if(h<y1-y0)B(p,q,y0+h,y1,col);
   if(gl){const m=(c0+c1)/2,L=lit()?GLL:GL;al=='u'?LB(p,q,y0+s,y0+h,m-.03,m+.03,0,L):LB(m-.03,m+.03,y0+s,y0+h,p,q,0,L);
    const ft=.06;for(const[pa,pb,ya,yb]of[[p,q,y0+s-ft,y0+s],[p,q,y0+h,y0+h+ft],[p,p+ft,y0+s,y0+h],[q-ft,q,y0+s,y0+h],[(p+q)/2-.025,(p+q)/2+.025,y0+s,y0+h]])al=='u'?LB(pa,pb,ya,yb,m-.05,m+.05,fr):LB(m-.05,m+.05,ya,yb,pa,pb,fr)}
   a=q}B(a,a1,y0,y1,col)};
 const rail=(al,a0,a1,c,y,h=1,col='#6a6e76')=>{const B=(a,b,ya,yb)=>al=='u'?LB(a,b,ya,yb,c-.03,c+.03,col):LB(c-.03,c+.03,ya,yb,a,b,col);B(a0,a1,y+h-.05,y+h);B(a0,a1,y+.45,y+.49);
  const k=Math.max(1,Math.round((a1-a0)/.9));for(let i=0;i<=k;i++){const a=a0+(a1-a0)*i/k;B(a-.03,a+.03,y,y+h)}};
 const meshes=(g,cast=true)=>{for(const m of pmeshes(P))g.add(m);if(GL.length){const m=new T.Mesh(mergeGeometries(GL),GLASS);m.castShadow=cast;g.add(m)}if(GLL.length){const m=new T.Mesh(mergeGeometries(GLL),GLASSL);g.add(m)}P.length=GL.length=GLL.length=0};
 return{P,GL,GLL,LB,wall,rail,meshes,add:(g,c)=>P.push([g,c])}}
// a flight of stairs: k (rising from level k), on strip i of the local frame, along u from a0 to a1 (n across c0..c1), or along n
function mfFlight(K,k,i,al,a0,a1,c0,c1,fh,col='#b6b0a4',rails=[]){const N=16,dl=(a1-a0)/N;
 for(let j=0;j<N;j++){const p=i?a1-(j+1)*dl:a0+j*dl,q=p+dl,top=(k+(j+1)/N)*fh;
  al=='u'?K.LB(p,q,k*fh,top,c0,c1,j&1?col:shade(col,.92)):K.LB(c0,c1,k*fh,top,p,q,j&1?col:shade(col,.92));
  for(const c of rails)al=='u'?K.LB(p,q,top+.86,top+.92,c-.03,c+.03,'#5a5e66'):K.LB(c-.03,c+.03,top+.86,top+.92,p,q,'#5a5e66')}}
// a slab at height y with a hole (u0,u1,n0,n1) or none
function mfSlab(K,U0,U1,N0,N1,y,col,hole){if(!hole){K.LB(U0,U1,y-.2,y+.1,N0,N1,col);return}const[a,b,c,d]=hole;
 K.LB(U0,a,y-.2,y+.1,N0,N1,col);K.LB(b,U1,y-.2,y+.1,N0,N1,col);K.LB(a,b,y-.2,y+.1,N0,c,col);K.LB(a,b,y-.2,y+.1,d,N1,col)}

// which floors show: from outside the whole building; inside, the floors up to yours, and the one above while the camera
// is tilted under its ceiling. Coming onto a floor may wake its zombies
function mfVis(b,fy,camDy){if(!b.fg)return;const M=b.mf;
 if(fy==null){if(b.ext){b.ext.visible=true;for(const g of b.fg)if(g)g.visible=false}else for(const g of b.fg)if(g)g.visible=true;if(b.rg)b.rg.visible=true;b.lastV=-1;return}
 const V=clamp(Math.floor(fy/M.fh+.5),0,M.nf),up=camDy!=null&&camDy<(V+1)*M.fh-fy-.3?V+1:V;
 if(b.ext)b.ext.visible=false;for(let k=1;k<b.fg.length;k++)if(b.fg[k])b.fg[k].visible=k<=up;if(b.rg)b.rg.visible=up>=M.nf;
 if(V!==b.lastV){b.lastV=V;if(V>0)mfFloorZ(b,V)}}
// somewhere to stand on level lv, away from the stairs
function mfSpot(b,lv,r){for(let t=0;t<12;t++){let x,z;
  if(b.sch){const[r0,r1]=b.rooms[r()*4|0];[x,z]=b.W(r0+1.6+r()*(r1-r0-2.6),37+r()*6)}else[x,z]=b.W(-6.6+r()*6,-5+r()*7);
  if(b.mf.st.some(S=>S&&inStrip(S,x,z))||dist(x,z,P.x,P.z)<4.5)continue;return{x,z,fy:lv*b.mf.fh}}return null}
function mfFloorZ(b,lv){if(b.home)return;const now=performance.now()/1000;b.zT=b.zT||{};if((b.zT[lv]||0)>now||lv>=b.mf.nf+(b.mf.roof?1:0))return;b.zT[lv]=now+240;
 if(R()>(night()?.75:.5))return;const n=1+(R()<(b.sch?.5:.3)?1:0);for(let i=0;i<n;i++){const s=mfSpot(b,lv,R);if(s)spawnZ(s,0)}
 msg('Có tiếng động trên tầng này... cẩn thận!')}
// walking into a school
function mfEnter(b){const now=performance.now()/1000;b.amb=b.amb||0;if(b.amb>now)return;b.amb=now+240;b.zT={};
 if(R()>(night()?.6:.4))return;const n=1+(R()<.5?1:0);for(let i=0;i<n;i++){const s=mfSpot(b,0,R);if(s)spawnZ(s,0)}msg('Có tiếng động trong trường học... cẩn thận!')}

/* ===== a tower block: everything above the lobby (the lobby itself is a town building, p3b.js) ===== */
const TWN={apt:['CHUNG CƯ HOA SEN','CHUNG CƯ SAO MAI','CHUNG CƯ BÌNH MINH','CHUNG CƯ AN PHÚ','CHUNG CƯ HẠNH PHÚC'],office:['CAO ỐC VIỆT TIẾN','CAO ỐC THÀNH CÔNG','CAO ỐC PHÚ QUÝ'],hotel:['KHÁCH SẠN HOA MAI','KHÁCH SẠN NGỌC LAN','KHÁCH SẠN THIÊN NGA']};
function towerUp(b,bg,rg){const M=b.mf,fh=M.fh,nf=M.nf,hw=b.w/2,hd=b.d/2,sty=b.tw.sty,W=b.W,ax=b.ax,th=.3,seed=Math.round(b.x*13+b.z*7);
 const wc=b.wall,tc=sty=='office'?'#4a5260':'#7a7268',fc=sty=='office'?'#c0c2c4':sty=='hotel'?'#8a4a40':'#b08a62',ofc=sty=='office';
 const ww=ofc?2.1:1.4,s0=ofc?.45:.9,s1=ofc?2.75:2.3,bays=L=>Math.max(2,Math.round(L/2.65));
 const ops=(a0,a1,lr,door)=>{const n=bays(a1-a0),bw=(a1-a0)/n,o=[];for(let i=0;i<n;i++){const c=a0+bw*(i+.5);if(door&&Math.abs(c)<1.6)continue;o.push([c-ww/2,c+ww/2,s0,s1,1])}return o};
 // the outside of floor k (walls with their windows, the slab's band, balconies) into kit K
 const shell=(K,k)=>{const y0=k*fh,r=rng(seed+k*101),lit=()=>r()<.35;
  K.wall('u',-hw,hw,-hd,-hd+th,y0,y0+fh,ops(-hw,hw),wc,'#3a3e44',lit);K.wall('u',-hw,hw,hd-th,hd,y0,y0+fh,ops(-hw,hw),wc,'#3a3e44',lit);
  K.wall('n',-hd,hd,-hw,-hw+th,y0,y0+fh,ops(-hd,hd),wc,'#3a3e44',lit);K.wall('n',-hd,hd,hw-th,hw,y0,y0+fh,ops(-hd,hd),wc,'#3a3e44',lit);
  K.LB(-hw-.08,hw+.08,y0-.2,y0+.12,-hd-.08,-hd+.1,tc);K.LB(-hw-.08,hw+.08,y0-.2,y0+.12,hd-.1,hd+.08,tc);K.LB(-hw-.08,-hw+.1,y0-.2,y0+.12,-hd,hd,tc);K.LB(hw-.1,hw+.08,y0-.2,y0+.12,-hd,hd,tc);
  for(const[u,n]of[[-hw,-hd],[hw,-hd],[-hw,hd],[hw,hd]])K.LB(u-.2,u+.2,y0,y0+fh,n-.2,n+.2,tc);
  if(!ofc){   // balconies on the street side: a slab, a parapet (flats) or a glass rail (hotel); the flats hang their air conditioners on the side
   for(const s of[-1,1]){const a=s*4.2-2.2,bb=s*4.2+2.2;K.LB(a,bb,y0-.12,y0+.1,-hd-1.2,-hd,tc);
    if(sty=='hotel'){K.LB(a,bb,y0+.1,y0+1,-hd-1.18,-hd-1.12,0,K.GL);K.LB(a,bb,y0+.95,y0+1.02,-hd-1.2,-hd-1.1,'#c8ccd2')}
    else{K.LB(a,bb,y0+.1,y0+1,-hd-1.2,-hd-1.08,wc);K.LB(a,a+.12,y0+.1,y0+1,-hd-1.2,-hd,wc);K.LB(bb-.12,bb,y0+.1,y0+1,-hd-1.2,-hd,wc)}}
   if(sty=='apt'&&k%2==1)K.LB(hw,hw+.45,y0+1.6,y0+2.2,-2.2,-1.2,'#e8e8e4')}
  else for(let i=0;i<4;i++)K.LB(-hw-.04,hw+.04,y0+s1+.1+i*.12,y0+s1+.16+i*.12,-hd-.06,-hd,'#5a6270')};   // the offices' sun louvres
 // the inside of floor k (k>=1): its slab (the hole over the flight arriving from below), the stairs up, the divider, railings, lifts
 const sA=[3.4,4.8],sB=[4.8,6.2],strip=i=>i?sB:sA;
 const inside=(K,k)=>{const y0=k*fh,h=strip((k-1)&1);
  mfSlab(K,-hw+th,hw-th,-hd+th,hd-th,y0,fc,[1,6.2,h[0],h[1]]);
  // the railings round the stairwell: the side and the far end of the hole
  if(((k-1)&1)==0){K.rail('u',1,6.2,3.38,y0+.1);K.rail('n',3.4,4.8,1,y0+.1)}else K.rail('n',4.8,6.2,6.2,y0+.1)};
 const stairs=(K,k)=>{if(k>=nf+1)return;const i=k&1,s=strip(i);if(k<nf)mfFlight(K,k,i,'u',1,6.2,s[0]+.03,s[1]-.03,fh,'#b6b0a4',i?[]:[3.45]);
  K.LB(1,6.2,k*fh+(k?.1:.15),(k+1)*fh-.2,4.77,4.83,shade(wc,.9));   // the wall between the two flights
  // the lifts on the back wall
  K.LB(-4.5,-1.3,k*fh+.1,k*fh+2.5,hd-th-.06,hd-th,'#4a4e56');for(const u of[-3.7,-2.1])K.LB(u-.7,u+.7,k*fh+.12,k*fh+2.3,hd-th-.09,hd-th-.05,'#a8acb4');K.LB(-2.98,-2.82,k*fh+2.32,k*fh+2.44,hd-th-.1,hd-th-.06,'#e0a030')};
 // the upper floors from outside, merged
 b.fg=[null];b.ext=new T.Group();bg.add(b.ext);const E=mfKit(W,ax);for(let k=1;k<nf;k++)shell(E,k);E.meshes(b.ext);
 // each floor on its own, for when you are inside
 for(let k=1;k<nf;k++){const g=new T.Group(),K=mfKit(W,ax);shell(K,k);inside(K,k);stairs(K,k);K.meshes(g);g.visible=false;bg.add(g);b.fg[k]=g}
 // the lobby: the first flight, the closet under the second, the mailboxes, a canopy over the door, the name
 {const K=mfKit(W,ax);stairs(K,0);K.LB(1,6.2,.15,fh-.2,4.85,6.2-th,shade(wc,.82));K.LB(3,4.2,.15,2.1,4.83,4.86,'#7a5a3a');
  if(sty!='hotel'){K.LB(-hw+th,-hw+th+.3,.5,2.1,-.9,1.7,'#9aa0a8');for(let a=0;a<6;a++)for(let c=0;c<4;c++)K.LB(-hw+th+.29,-hw+th+.31,.6+c*.38,.9+c*.38,-.82+a*.42,-.52+a*.42,'#6a7078')}
  K.LB(-2.6,2.6,2.6,2.74,-hd-1.5,-hd,'#3a3e44');for(const u of[-2.4,2.4])K.LB(u-.05,u+.05,0,2.6,-hd-1.45,-hd-1.35,'#3a3e44');
  K.meshes(bg)}
 {const nm=TWN[sty][Math.abs(seed)%TWN[sty].length],[x,z]=W(0,-hd-.04),[x2,z2]=W(0,-hd-1),sg=new T.Mesh(new T.PlaneGeometry(7,.8),new T.MeshBasicMaterial({map:txtTex(nm,ofc?'#1f3a5a':sty=='hotel'?'#5a1f2a':'#2a5a3a','#fff',768,88,52)}));
  sg.position.set(x,3,z);sg.lookAt(x2,3,z2);bg.add(sg);b.twName=nm;
  if(sty=='hotel'){const[x,z]=W(-hw+th+.06,2.4),[x2,z2]=W(0,2.4),s2=new T.Mesh(new T.PlaneGeometry(1.04,.44),new T.MeshBasicMaterial({map:txtTex('LỄ TÂN','#e8e2d4','#5a3a26',256,108,64)}));s2.position.set(x,2.77,z);s2.lookAt(x2,2.77,z2);bg.add(s2)}}
 // the roof: its slab with the top flight's hole, a parapet, water tanks, the fans of the air conditioning, an aerial (they collide up there)
 {const K=mfKit(W,ax),y=nf*fh,h=strip((nf-1)&1);mfSlab(K,-hw,hw,-hd,hd,y,'#8a8c8e',[1,6.2,h[0],h[1]]);
  for(const[a,bb,c,d]of[[-hw,hw,-hd,-hd+.25],[-hw,hw,hd-.25,hd],[-hw,-hw+.25,-hd,hd],[hw-.25,hw,-hd,hd]])K.LB(a,bb,y,y+1.1,c,d,tc);
  if(((nf-1)&1)==0){K.rail('u',1,6.2,3.38,y+.1);K.rail('n',3.4,4.8,1,y+.1)}else K.rail('n',4.8,6.2,6.2,y+.1);
  // the stair head: a little hut over the last flight's landing
  const hut=((nf-1)&1)==0;if(hut){K.LB(6.2,6.36,y+.1,y+2.2,3.2,3.36,tc);K.LB(hw-.41,hw-.25,y+.1,y+2.2,3.2,3.36,tc);K.LB(6.2,hw-.25,y+2.2,y+2.6,3.2,3.4,tc);K.LB(6.2,hw-.25,y+2.5,y+2.7,3.2,hd-.25,tc)}
  for(const u of[-5,-2.6]){K.LB(u-.7,u+.7,y+.1,y+.9,1.6,3.4,'#6a6e76');const[x,z]=W(u,2.5);K.add(new T.CylinderGeometry(.85,.85,1.6,16).translate(x,y+1.7,z),'#d8dde2')}
  for(const u of[2.8,5])K.LB(u-.8,u+.8,y+.1,y+1,-4.2,-2.8,'#c8ccd0');
  {const[x,z]=W(hw-.8,-hd+.8);K.add(new T.CylinderGeometry(.05,.07,6,6).translate(x,y+3,z),'#8a8e96');for(let i=0;i<3;i++)K.LB(hw-1.4,hw-.2,y+4+i*.7,y+4.05+i*.7,-hd+.75,-hd+.85,'#8a8e96')}
  K.meshes(rg);
  const P0=b.box(-6.2,-1.4,1.6,3.4),P1=b.box(2,5.8,-4.2,-2.8);b.obsR=[];   // (the stair hut is open to the roof in front, on two posts)
  for(const q of[P0,P1]){const o=Object.assign({t:'box',fur:1,h:2,fy:y},q);objs.push(o);b.obsR.push(o)}}
 mfVis(b,null)}

/* ===== the schools: a walled yard with the flag and trees, a two-storey yellow block with a red roof ===== */
function buildSchools(){for(const sc of SCHOOLS){
 const W=sc.W,ax=sc.ax,{fh,B0,B1,F0,F1,CW,LU,N0,N1,rooms}=sc,th=.3,YW='#f0cd5c',TR='#f6f2e6',BL='#2f62a8',r=rng(Math.round(sc.x*3+sc.z));
 const g=new T.Group();scene.add(g);sc.g=g;const K=mfKit(W,ax),LB=K.LB;
 // the yard: paving, flower beds along the fence, the fence (a low wall, railings, pillars), the gate with the school's name
 LB(.3,LU-.3,0,.07,N0+.3,N1-.3,'#c8c3b6');for(const[a,bb]of[[.3,LU/2-3.4],[LU/2+3.4,LU-.3]])LB(a,bb,0,.22,N0+.3,N0+1.4,'#5a8a3a');
 const fenceRun=(al,a0,a1,c)=>{const B=(a,b,ya,yb,cc,w=.12)=>al=='u'?LB(a,b,ya,yb,c-w,c+w,cc):LB(c-w,c+w,ya,yb,a,b,cc);B(a0,a1,0,.6,YW);B(a0,a1,.6,.66,TR,.14);B(a0,a1,1.55,1.62,'#3a4a5a',.04);
  for(let a=a0+.2;a<a1;a+=.4)B(a-.02,a+.02,.66,1.58,'#3a4a5a',.02);for(let a=a0;a<=a1+.01;a+=4)B(a-.2,a+.2,0,1.85,TR,.2)};
 fenceRun('u',0,LU/2-3,N0+.12);fenceRun('u',LU/2+3,LU,N0+.12);fenceRun('n',N0,N1,.12);fenceRun('n',N0,N1,LU-.12);fenceRun('u',0,LU,N1-.12);
 for(const s of[-1,1]){const u=LU/2+s*3.25;LB(u-.35,u+.35,0,3.9,N0-.25,N0+.5,TR);LB(u-.4,u+.4,3.9,4.1,N0-.3,N0+.55,'#b5452e')}
 LB(LU/2-3.6,LU/2+3.6,3.25,3.85,N0+.02,N0+.22,'#b5452e');
 {const[x,z]=W(LU/2,N0-.02),[x2,z2]=W(LU/2,N0-1),s=new T.Mesh(new T.PlaneGeometry(6.6,.56),new T.MeshBasicMaterial({map:txtTex(sc.name,'#b5452e','#ffe27a',1024,88,54)}));s.position.set(x,3.55,z);s.lookAt(x2,3.55,z2);g.add(s)}
 // the flag: a stepped base, the pole, the red flag with its yellow star
 {const[x,z]=sc.flag;LB(LU/2-1.3,LU/2+1.3,0,.25,23.7,26.3,TR);LB(LU/2-.8,LU/2+.8,.25,.5,24.2,25.8,'#d8d0c0');K.add(new T.CylinderGeometry(.06,.09,10,8).translate(x,5.5,z),'#c8ccd2');
  const c=document.createElement('canvas');c.width=192;c.height=128;const q=c.getContext('2d');q.fillStyle='#da251d';q.fillRect(0,0,192,128);q.fillStyle='#ffde00';q.beginPath();
  for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i&1?17:42;q.lineTo(96+Math.cos(a)*rr,64+Math.sin(a)*rr)}q.fill();const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;
  const f=new T.Mesh(new T.PlaneGeometry(2.1,1.4),new T.MeshStandardMaterial({map:tx,side:T.DoubleSide,roughness:.9}));const[x2,z2]=W(LU/2+1.1,25);f.position.set(x2,9.7,z2);if(ax==1)f.rotation.y=Math.PI/2;g.add(f)}
 // trees in round white planters, benches, the bicycle shed
 for(const[x,z]of sc.trees){K.add(new T.CylinderGeometry(1.1,1.15,.45,20).translate(x,.22,z),TR);K.add(new T.CylinderGeometry(.95,.95,.06,20).translate(x,.44,z),'#4a3a2a');K.add(new T.CylinderGeometry(.18,.26,3.2,8).translate(x,1.8,z),'#6a4a32');
  for(const[a,b,c,s,col]of[[0,4.2,0,1.9,'#3f7a3a'],[.9,3.8,.5,1.4,'#4a8a40'],[-.8,3.9,-.4,1.5,'#356a32'],[.2,5,-.3,1.3,'#4a8a40']])K.add(new T.IcosahedronGeometry(s,1).translate(x+a,b,z+c),col)}
 for(const[u,n]of[[18,30],[34,30]]){LB(u-1,u+1,.42,.5,n-.25,n+.25,'#9a6a3a');for(const s of[-1,1])LB(u+s*.85-.06,u+s*.85+.06,0,.42,n-.22,n+.22,'#4a4e56')}
 {for(const[u,n]of[[1.1,14.1],[3.5,14.1],[1.1,27.9],[3.5,27.9]])LB(u-.06,u+.06,0,2.3,n-.06,n+.06,'#4a5a5a');LB(.9,3.8,2.3,2.42,13.9,28.1,'#3a7a5a');
  for(let i=0;i<9;i++){const n=15+i*1.45,col=['#c83a2a','#2a6ac8','#e0c030','#3a9a4a'][i%4];LB(1.25,2.35,.62,.66,n-.03,n+.03,col);LB(1.3,1.36,.3,.95,n-.03,n+.03,col);
   for(const u of[1.3,2.3]){const[x,z]=W(u,n),wh=new T.TorusGeometry(.33,.035,6,16);if(ax==1)wh.rotateY(Math.PI/2);K.add(wh.translate(x,.36,z),'#2a2a2a')}}}
 // the block, ground floor: floors, the veranda's step, walls with windows and doors, the columns
 LB(B0,B1,0,.15,F0,F1,'#d2c9b6');LB(B0-.2,B1+.2,0,.15,F0-.7,F0,'#b8b0a0');
 const lit=()=>false;
 const storey=(y0,up)=>{const win=(a,b)=>[a,b,.9,2.3,1];
  K.wall('u',B0,B1,F1-th,F1,y0,y0+fh,[win(6.5,8.5)].concat(...rooms.map(([a,b])=>[win(a+1.8,a+3.8),win(b-3.8,b-1.8)])),YW,BL,lit);
  K.wall('n',F0,F1,B0,B0+th,y0,y0+fh,[win(38.5,40.5)],YW,BL,lit);K.wall('n',F0,F1,B1-th,B1,y0,y0+fh,[win(38.5,40.5)],YW,BL,lit);
  for(let i=0;i<4;i++){const[a,b]=rooms[i],[d0,d1]=sc.doors[i];K.wall('u',a,b,CW-.12,CW+.12,y0,y0+fh,[[d0,d1,0,2.3,0],win(d1+.8,d1+2.6),...(i<3?[win(b-3.2,b-1.4)]:[])],YW,BL,lit);
   LB(d0,d0+.05,y0+.02,y0+2.25,CW+.12,CW+1,'#7a4a2a')}
  for(const u of[11,21,31,41])LB(u-.12,u+.12,y0,y0+fh,CW,F1-th,YW);
  for(const[x,z]of sc.cols)K.add(new T.CylinderGeometry(.2,.22,fh,12).translate(x,y0+fh/2,z),TR);
  // inside: blackboards, the teachers' platforms, ceiling fans, the furniture of this storey
  for(let i=0;i<3;i++){const a=rooms[i][0];LB(a+.12,a+.16,y0+1,y0+2.2,37.6,41.6,'#2e5a3e');LB(a+.12,a+.2,y0+.94,y0+1,37.5,41.7,'#7a5a3a');LB(a+.12,a+.2,y0+2.2,y0+2.28,37.5,41.7,'#7a5a3a')}
  for(const[a,b]of rooms){const[x,z]=W((a+b)/2,40);K.add(new T.CylinderGeometry(.02,.02,.5,4).translate(x,y0+fh-.25,z),'#8a8e96');LB((a+b)/2-.7,(a+b)/2+.7,y0+fh-.52,y0+fh-.49,39.93,40.07,'#e8e8e4');LB((a+b)/2-.07,(a+b)/2+.07,y0+fh-.52,y0+fh-.49,39.3,40.7,'#e8e8e4')}
  const fl=up?1:0,BKC=['#c83a2a','#2a6ac8','#e0c030','#3a9a4a','#8a4ac8','#e07a30'];
  for(const f of sc.f){if(f.fl!=fl)continue;const{u0,u1,n0,n1,h}=f,y=y0+(up?.1:.15);
   if(f.kind=='sdesk'){LB(u0,u1,y+h-.05,y+h,n0,n1,'#c89a62');LB(u0+.04,u0+.08,y,y+h-.05,n0+.05,n1-.05,'#8a8e96');LB(u0+.04,u1-.04,y+.3,y+h-.05,n0+.04,n0+.08,'#a87a4a');LB(u0+.04,u1-.04,y+.3,y+h-.05,n1-.08,n1-.04,'#a87a4a');
    LB(u1+.2,u1+.5,y+.42,y+.47,n0+.05,n1-.05,'#a8784a');for(const n of[n0+.15,n1-.15])LB(u1+.32,u1+.38,y,y+.42,n-.03,n+.03,'#6a6e76')}
   else if(f.kind=='stage')LB(u0,u1,y,y+h,n0,n1,'#9a7a52');
   else if(f.kind=='tdesk'){LB(u0,u1,y+.2+h-.05,y+.2+h,n0,n1,'#7a4a2a');LB(u0+.05,u1-.05,y+.2,y+.2+h-.05,n0+.05,n1-.05,'#8a5a32')}
   else if(f.kind=='cab'||f.kind=='file'||f.kind=='medcab'){const c=f.kind=='cab'?'#9a6a3a':f.kind=='file'?'#8a9098':'#eeeeea';LB(u0,u1,y,y+h,n0,n1,c);
    if(f.kind=='medcab'){LB(u0-.02,u0,y+1.1,y+1.5,(n0+n1)/2-.06,(n0+n1)/2+.06,'#d82a2a');LB(u0-.02,u0,y+1.24,y+1.36,(n0+n1)/2-.2,(n0+n1)/2+.2,'#d82a2a')}
    else for(let i=1;i<4;i++)LB(u0-.01,u1+.01,y+h*i/4-.01,y+h*i/4+.01,n0-.01,n1+.01,shade(c,.7))}
   else if(f.kind=='books'){LB(u0,u1,y,y+h,n0,n1,'#7a5232');for(let s=0;s<4;s++){const yy=y+.1+s*.48;for(let n=n0+.08;n<n1-.1;){const w=.05+r()*.06,hh=.22+r()*.14;LB(u0+.05,u1-.05,yy,yy+hh,n,n+w,BKC[r()*6|0]);n+=w+.01}}}
   else if(f.kind=='table'){LB(u0,u1,y+h-.05,y+h,n0,n1,'#b08050');for(const[a,b]of[[u0+.1,n0+.1],[u1-.1,n0+.1],[u0+.1,n1-.1],[u1-.1,n1-.1]])LB(a-.04,a+.04,y,y+h-.05,b-.04,b+.04,'#6a4a2a');
    for(let u=u0+.6;u<u1-.3;u+=1.1)for(const n of[n0-.35,n1+.35])LB(u-.22,u+.22,y+.42,y+.47,n-.2,n+.2,'#5a6470')}
   else if(f.kind=='hdesk'){LB(u0,u1,y+h-.06,y+h,n0,n1,'#5a3420');LB(u0+.05,u1-.05,y,y+h-.06,n0+.05,n1-.05,'#6a4026')}
   else LB(u0,u1,y+h-.08,y+h,n0,n1,'#8a6a4a')}};
 storey(0,false);
 // the stairs and their rails; the hall's notice board
 mfFlight(K,0,0,'n',37,42.3,5.23,6.77,fh,'#b6b0a4',[5.26,6.74]);LB(B0+th,B0+th+.04,1.2,2.2,38,41,'#c8a878');for(let i=0;i<6;i++)LB(B0+th+.03,B0+th+.05,1.35+(i%2)*.4,1.7+(i%2)*.4,38.2+i*.45,38.55+i*.45,'#f4f2ea');
 K.meshes(g);
 // the upper storey (hidden from inside the ground floor): its slab, the balcony along the veranda, the same rooms; the beam under the eaves with the motto
 {const g1=new T.Group();g.add(g1);sc.fg=[null,g1];mfSlab(K,B0,B1,F0,F1,fh,'#d2c9b6',[5.2,6.8,37,42.3]);storey(fh,true);
  K.rail('n',37,42.3,5.18,fh+.1);K.rail('n',37,42.3,6.82,fh+.1);K.rail('u',5.2,6.8,36.98,fh+.1);
  LB(B0,B1,fh+.1,fh+.6,F0,F0+.2,YW);K.rail('u',B0,B1,F0+.1,fh+.55,.45,TR);LB(B0-.1,B1+.1,2*fh-.55,2*fh,F0-.15,F0+.2,TR);
  K.meshes(g1);
  const[x,z]=W((B0+B1)/2,F0-.17),[x2,z2]=W((B0+B1)/2,F0-1),s=new T.Mesh(new T.PlaneGeometry(13,.5),new T.MeshBasicMaterial({map:txtTex('TIÊN HỌC LỄ · HẬU HỌC VĂN',TR,'#c8302a',1024,40,30)}));s.position.set(x,2*fh-.28,z);s.lookAt(x2,2*fh-.28,z2);g1.add(s)}
 // the roof: red tiles over a gable, a ridge
 {const rg=new T.Group();g.add(rg);sc.rg=rg;const dep=F1-F0+1.6,hi=2.6,s=new T.Shape();s.moveTo(-dep/2,0);s.lineTo(dep/2,0);s.lineTo(0,hi);s.lineTo(-dep/2,0);
  const len=B1-B0+1.4,geo=new T.ExtrudeGeometry(s,{depth:len,bevelEnabled:false});geo.translate(0,0,-len/2);if(ax==0)geo.rotateY(Math.PI/2);const[x,z]=W((B0+B1)/2,(F0+F1)/2);geo.translate(x,2*fh,z);
  const m=new T.Mesh(geo,STD('#b5452e',{flatShading:true}));m.castShadow=true;m.receiveShadow=true;rg.add(m);
  const K2=mfKit(W,ax);K2.LB(B0-.7,B1+.7,2*fh+hi-.08,2*fh+hi+.1,(F0+F1)/2-.15,(F0+F1)/2+.15,'#8a2e1e');K2.LB(B0-.7,B1+.7,2*fh-.1,2*fh+.05,F0-.8,F1+.8,'#e8e0d0');K2.meshes(rg)}
 // lamps at the gate
 for(const s of[-1,1]){const[x,z]=W(LU/2+s*3.25,N0+.1);glow(x,4.4,z,2.2,'#fff0d0',s>0)}
 mfVis(sc,null)}}

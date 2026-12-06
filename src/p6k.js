/* ---------- private houses (layout and colliders in p2.js): five one-storey houses with a flat roof, $500,000 each ----------
   A barbed-wire fence keeps zombies out of the lot; its gate opens only for the owner (on foot or driving). Inside, stairs along
   the left wall climb through a hatch onto the roof, where a machine gun stands in a ring of sandbags: manned from behind it,
   it fires at the nearest zombie in 55 m. The owner can also sleep in the bedroom. Built in the house's own frame (u = x,
   v = z), the group turned by the lot's angle */
const HOMEP=500000,HOMEN=['Nhà Bờ Sông','Nhà Bờ Sông 2','Nhà Đồng Đông','Nhà Đồng Đông 2','Nhà Cửa Suối'];
let homeBuy={H:null,t:0},homeTex=null;
// chain-link mesh: diamonds on a clear ground
function homeLinkTex(){if(homeTex)return homeTex;const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d');q.strokeStyle='#c8ccd0';q.lineWidth=3;
 q.beginPath();q.moveTo(0,32);q.lineTo(32,0);q.lineTo(64,32);q.lineTo(32,64);q.closePath();q.moveTo(-32,32);q.lineTo(0,0);q.moveTo(64,0);q.lineTo(96,32);q.stroke();
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return homeTex=t}
function buildHomes(){const LW=(u,v)=>[u,v];
 for(const H of HOMES){const FH=H.fh,g=new T.Group();g.position.set(H.x,H.h,H.z);g.rotation.y=H.a;scene.add(g);H.g=g;
  const K=mfKit(LW,0),LB=K.LB,WALL='#f1dfae',TRIM='#f7f3ea',WIN='#2f5a3c',FLOOR='#cdbb9c',WOOD='#8a5a3a',INW='#f3ead4';
  // the yard: a gravel path from the gate to the door, a hedge and a banana plant, the concrete apron round the house
  LB(.4,1.8,0,.04,-1,9.85,'#bdb6a8');LB(-5.6,5.6,0,.03,-8.6,-.4,'#b8b2a4');
  for(const u of[-9,-6.5,6.5,9]){LB(u-.9,u+.9,0,.55,7.6,8.6,'#3f7a3a')}
  for(const[u,v]of[[-9.5,-4],[9.3,-6]]){K.add(new T.CylinderGeometry(.09,.12,1.8,6).translate(u,.9,v),'#6a7a3a');for(let i=0;i<5;i++){const a=i*1.26;K.add(new T.BoxGeometry(.25,.03,1.3).rotateX(-.5).rotateY(a).translate(u+Math.sin(a)*.5,1.8,v+Math.cos(a)*.5),'#5a9a3a')}}
  // the house: a plinth, the floor, the walls (windows with green frames), the door step
  LB(-5.1,5.1,-.3,.06,-8.1,-.9,'#9a958a');LB(-4.75,4.75,.06,.08,-7.75,-1.25,FLOOR);LB(.4,1.8,0,.14,-.9,-.35,'#a8a090');
  K.wall('u',-5,5,-1.25,-1,0,FH,[[.55,1.65,0,2.2,0],[-3.1,-1.3,.9,2.1,1],[2.5,4.2,.9,2.1,1]],WALL,WIN);
  K.wall('u',-5,5,-8,-7.75,0,FH,[[-2.4,-.6,1,2.1,1],[3,4.4,1,2.1,1]],WALL,WIN);
  K.wall('n',-8,-1,-5,-4.75,0,FH,[[-5.4,-4.4,1.5,2.3,1]],WALL,WIN);K.wall('n',-8,-1,4.75,5,0,FH,[[-7,-5.6,1,2.1,1],[-3.6,-2.2,1,2.1,1]],WALL,WIN);
  LB(-5.05,5.05,FH-.25,FH,-1.05,-.95,TRIM);LB(.45,.55,0,2.3,-1.06,-.94,TRIM);LB(1.65,1.75,0,2.3,-1.06,-.94,TRIM);LB(.45,1.75,2.2,2.3,-1.06,-.94,TRIM);
  LB(.55,.6,.08,2.2,-2.3,-1.25,'#7a4a2a');   // the door, swung open
  for(const[a,b]of[[-3.1,-1.3],[2.5,4.2]])LB(a-.05,b+.05,.82,.9,-.95,-.75,TRIM);
  // inside: the bedroom's partition, the bed, the wardrobe; the living room's sofa, the altar shelf, the TV; the kitchen and its table
  K.wall('n',-8,-4.4,1.1,1.3,0,FH,[],INW);K.wall('u',1.1,5,-4.5,-4.3,0,FH,[[1.4,2.4,0,2.2,0]],INW);
  LB(2.95,4.85,0,.35,-7.75,-5.6,WOOD);LB(3,4.8,.35,.55,-7.7,-5.65,'#f4f0e8');LB(3,4.8,.55,.6,-6.9,-5.65,'#c84a5a');LB(3.2,3.85,.55,.7,-7.65,-7.25,'#ffffff');LB(3.95,4.6,.55,.7,-7.65,-7.25,'#ffffff');LB(2.95,4.85,0,1,-7.75,-7.68,'#6a4028');
  LB(4.15,4.75,0,2,-5.5,-4.5,'#9a6a3a');LB(4.11,4.15,.9,1.2,-5.05,-5.01,'#d8c070');LB(4.11,4.15,.9,1.2,-4.99,-4.95,'#d8c070');
  // the bathroom in the bedroom's back-left corner: tiled, a toilet, a basin under a mirror, a shower, a bucket and a towel
  K.wall('u',2.35,2.95,-6,-5.85,0,FH,[],INW);K.wall('n',-7.75,-6,2.8,2.95,0,FH,[],INW);LB(1.3,2.35,2.2,FH,-6,-5.85,INW);
  {const TL='#cfe3e8',TF='#9fb4bc';LB(1.3,2.8,.08,.1,-7.75,-6,TF);LB(1.3,2.8,.1,1.5,-7.75,-7.72,TL);LB(1.3,1.33,.1,1.5,-7.75,-6,TL);LB(2.77,2.8,.1,1.5,-7.75,-6,TL);
   LB(1.45,1.95,.1,.95,-7.72,-7.5,'#f4f4f4');LB(1.55,1.85,.1,.42,-7.5,-7.05,'#eeeeee');LB(1.5,1.9,.42,.47,-7.5,-6.95,'#ffffff');LB(1.62,1.68,.95,1,-7.65,-7.57,'#b8c0c8');
   LB(2.25,2.75,.82,.9,-7.72,-7.32,'#ffffff');LB(2.44,2.56,.1,.82,-7.7,-7.5,'#e8eaec');LB(2.46,2.54,.9,1.02,-7.7,-7.62,'#a8b0b8');LB(2.28,2.72,1.2,1.75,-7.72,-7.7,'#bcd6e0');
   LB(2.72,2.76,.9,2.1,-6.42,-6.38,'#a8b0b8');LB(2.5,2.76,2.06,2.1,-6.52,-6.28,'#b8c0c8');LB(2.48,2.58,.1,.11,-6.45,-6.35,'#555');
   K.add(new T.CylinderGeometry(.18,.15,.34,10).translate(2.35,.27,-6.6),'#3a7ad8');LB(1.3,1.34,1.1,1.6,-6.85,-6.35,'#e85a7a')}
  LB(-2.6,-.2,0,.45,-7.75,-7,'#5a7a9a');LB(-2.6,-.2,.45,.95,-7.75,-7.5,'#4a6a8a');LB(-2.6,-2.35,.45,.7,-7.75,-7,'#4a6a8a');LB(-.45,-.2,.45,.7,-7.75,-7,'#4a6a8a');
  LB(-2.1,-.7,.4,.45,-5.9,-5.1,WOOD);for(const[a,b]of[[-2,-5.8],[-.8,-5.8],[-2,-5.2],[-.8,-5.2]])LB(a-.03,a+.03,0,.4,b-.03,b+.03,'#5a3a22');
  LB(-1.8,-1,1.6,1.66,-7.75,-7.45,'#8a2a1a');LB(-1.6,-1.2,1.66,1.9,-7.7,-7.6,'#c83a2a');LB(-1.45,-1.35,1.66,1.78,-7.55,-7.48,'#d8b040');
  LB(-2.2,-.6,0,.5,-1.65,-1.3,WOOD);LB(-2,-.8,.55,1.2,-1.5,-1.44,'#15171a');
  LB(4.25,4.75,0,.9,-3.55,-1.3,'#d8d0c0');LB(4.2,4.75,.9,.95,-3.58,-1.25,'#5a5e64');LB(4.3,4.7,.95,.97,-3.3,-2.85,'#222');LB(4.3,4.7,.95,.97,-2.6,-2.15,'#222');
  // the gas stove: burner rings, knobs on the counter's face, a pot on one ring and a pan on the other; blue flames while you cook
  for(const v of[-3.075,-2.375]){K.add(new T.TorusGeometry(.1,.015,6,16).rotateX(Math.PI/2).translate(4.5,.985,v),'#444');LB(4.21,4.25,.8,.86,v-.04,v+.04,'#2a2a2a')}
  K.add(new T.CylinderGeometry(.17,.15,.22,14).translate(4.5,1.13,-3.075),'#b8bcc0');K.add(new T.CylinderGeometry(.18,.18,.02,14).translate(4.5,1.25,-3.075),'#9aa0a6');K.add(new T.SphereGeometry(.03,6,4).translate(4.5,1.28,-3.075),'#333');
  K.add(new T.CylinderGeometry(.16,.13,.05,14).translate(4.5,1.04,-2.375),'#2e3034');LB(4.05,4.35,1.045,1.065,-2.395,-2.355,'#3a2a1a');
  {const fm=new T.MeshBasicMaterial({color:'#5ab4ff',transparent:true,opacity:.85,depthWrite:false}),fl=new T.Group();for(const v of[-3.075,-2.375]){const m=new T.Mesh(new T.CylinderGeometry(.13,.08,.08,14,1,true),fm);m.position.set(4.5,1.02,v);fl.add(m)}fl.visible=false;g.add(fl);H.flm=fl;H.cookT=0}
  LB(4.1,4.75,.08,1.85,-4.28,-3.62,'#eef2f4');LB(4.08,4.1,1.24,1.27,-4.26,-3.64,'#b8bec4');LB(4.04,4.08,.85,1.15,-3.76,-3.72,'#8a9096');LB(4.04,4.08,1.35,1.6,-3.76,-3.72,'#8a9096');
  LB(2.2,3.4,.72,.77,-3.3,-2.3,'#a8784a');for(const[a,b]of[[2.3,-3.2],[3.3,-3.2],[2.3,-2.4],[3.3,-2.4]])LB(a-.03,a+.03,0,.72,b-.03,b+.03,'#6a4a2a');
  for(const[a,b]of[[1.85,-2.8],[3.75,-2.8]])LB(a-.18,a+.18,0,.45,b-.18,b+.18,'#7a5232');
  // the stairs up to the hatch, their railing on the open side
  mfFlight(K,0,1,'n',-7.2,-1.6,-4.75,-3.65,FH,'#b8b2a6',[-3.68]);
  // the fence: concrete posts every 2.4 m, chain link, three strands of barbed wire, a coil of razor wire along the top
  const runs=[['u',-12,-2.2,10],['u',2.2,12,10],['u',-12,12,-10],['n',-10,10,-12],['n',-10,10,12]],lm=new T.MeshStandardMaterial({map:homeLinkTex(),transparent:true,alphaTest:.35,side:T.DoubleSide,roughness:.6,metalness:.4});
  for(const[al,a0,a1,c]of runs){const L=a1-a0,n=Math.max(1,Math.round(L/2.4)),B=(a,b,ya,yb,w,col)=>al=='u'?LB(a,b,ya,yb,c-w,c+w,col):LB(c-w,c+w,ya,yb,a,b,col);
   for(let i=0;i<=n;i++){const a=a0+L*i/n;B(a-.08,a+.08,0,2.55,.08,'#9a9a94');B(a-.04,a+.04,2.55,2.95,.03,'#6a6e74')}
   for(const y of[.15,1.9,2.2,2.5])B(a0,a1,y,y+.025,.012,'#5a5e64');
   const pg=new T.PlaneGeometry(L,1.8);pg.attributes.uv.array.forEach((v,i,ar)=>{ar[i]=i%2?v*1.8/.45:v*L/.45});pg.translate(0,1.05,0);if(al=='n')pg.rotateY(Math.PI/2);
   const lk=new T.Mesh(pg,lm);al=='u'?lk.position.set((a0+a1)/2,0,c):lk.position.set(c,0,(a0+a1)/2);g.add(lk);
   for(let a=a0+.18;a<a1;a+=.36){const t=new T.TorusGeometry(.26,.014,4,10);if(al=='u')t.rotateY(Math.PI/2);al=='u'?t.translate(a,2.85,c):t.translate(c,2.85,a);K.add(t,'#8a9098')}}
  // the gate: thick posts, two leaves of steel frame and mesh, hinged on the posts (they open inwards for the owner)
  for(const s of[-1,1]){LB(s*2.2-.15,s*2.2+.15,0,2.8,9.78,10.08,'#7a7e84');const lf=new T.Group();lf.position.set(s*2.2,0,9.93);g.add(lf);H['gl'+(s<0?'L':'R')]=lf;
   const K2=mfKit(LW,0),w=2.15;for(const[a,b,ya,yb]of[[0,w,2.25,2.32],[0,w,.1,.17],[0,.07,.1,2.32],[w-.07,w,.1,2.32],[0,w,1.2,1.25]])K2.LB(s<0?a:-b,s<0?b:-a,ya,yb,-.035,.035,'#4a5058');
   K2.meshes(lf);const pg=new T.PlaneGeometry(w,2.1);pg.attributes.uv.array.forEach((v,i,ar)=>{ar[i]=i%2?v*2.1/.45:v*w/.45});const m=new T.Mesh(pg,lm);m.position.set(-s*w/2,1.2,0);lf.add(m)}
  // the sign beside the gate
  {const sg=new T.Mesh(new T.PlaneGeometry(2.6,.9),new T.MeshBasicMaterial({map:txtTex('NHÀ BÁN · $500.000','#c8302a','#ffffff',768,260,64)}));sg.position.set(4.2,1.6,10.1);g.add(sg);H.signM=sg;H.own=false}
  K.meshes(g);
  // the roof (hidden while the camera looks down into the house): the slab with its hatch, the parapet, the railing round the hatch,
  // the water tank, the machine gun in its ring of sandbags
  {const rg=new T.Group();g.add(rg);H.b.rg=rg;const R=mfKit(LW,0);
   mfSlab(R,-5,5,-8,-1,FH,'#cfc8b8',[-4.8,-3.6,-7.3,-1.5]);R.LB(-4.75,4.75,FH-.21,FH-.2,-7.75,-1.25,'#f4f0e6');
   for(const[u0,u1,v0,v1]of[[-5.1,5.1,-1.1,-.9],[-5.1,5.1,-8.1,-7.9],[-5.1,-4.9,-8,-1],[4.9,5.1,-8,-1]]){R.LB(u0,u1,FH+.1,FH+1,v0,v1,WALL);R.LB(u0-.03,u1+.03,FH+1,FH+1.06,v0-.03,v1+.03,TRIM)}
   R.rail('n',-6.3,-1.5,-3.52,FH+.1,1);R.rail('u',-4.75,-3.52,-1.45,FH+.1,1);
   for(const[a,b]of[[2.85,-6.15],[3.95,-6.15],[2.85,-7.05],[3.95,-7.05]])R.LB(a-.05,a+.05,FH+.1,FH+.7,b-.05,b+.05,'#6a6e74');R.LB(2.7,4.1,FH+.7,FH+.78,-7.2,-6,'#6a6e74');
   R.add(new T.CylinderGeometry(.62,.62,1.5,20).translate(3.4,FH+1.53,-6.6),'#d4d9de');R.add(new T.SphereGeometry(.62,20,8,0,6.29,0,1.2).scale(1,.35,1).translate(3.4,FH+2.28,-6.6),'#c4c9ce');
   for(let i=0;i<11;i++){const a=-1.9+i*.38,u=1+Math.sin(a)*1.25,v=-2.4+Math.cos(a)*1.25;for(const y of[.22,.5])R.add(new T.SphereGeometry(.3,8,5).scale(1.25,.5,.75).rotateY(a+(y>.3?.15:0)).translate(u,FH+.1+y-.05,v),y>.3?'#b8a478':'#a8946a')}
   R.meshes(rg);
   // the gun: a tripod, the receiver with its shield, barrel and ammunition box, on a mount that turns
   const mg=new T.Group();mg.position.set(1,FH+.1,-2.4);rg.add(mg);const tp=mfKit(LW,0);for(let i=0;i<3;i++){const a=i*2.09+.5;tp.add(new T.CylinderGeometry(.03,.03,1.05,5).rotateX(.38).rotateY(a).translate(Math.sin(a)*.18,.48,Math.cos(a)*.18),'#3a3e44')}
   tp.add(new T.CylinderGeometry(.06,.06,.25,8).translate(0,.95,0),'#3a3e44');tp.meshes(mg);
   const yaw=new T.Group();yaw.position.y=1.05;mg.add(yaw);H.mgY=yaw;const yk=mfKit(LW,0);
   yk.LB(-.09,.09,-.07,.12,-.45,.35,'#2e3236');yk.add(new T.CylinderGeometry(.035,.04,.9,8).rotateX(Math.PI/2).translate(0,.04,.78),'#25282c');yk.add(new T.CylinderGeometry(.055,.055,.28,8).rotateX(Math.PI/2).translate(0,.04,.48),'#3a3e42');
   yk.LB(-.42,.42,-.05,.42,.22,.25,'#4a5a42');yk.LB(.09,.3,-.12,.08,-.2,.08,'#5a6a3a');yk.LB(-.03,.03,-.3,-.07,-.42,-.36,'#2e3236');yk.meshes(yaw);
   const muz=new T.Object3D();muz.position.set(0,.04,1.25);yaw.add(muz);H.muz=muz}
  // lamps: over the door, on the gate posts
  for(const[u,v,y,s]of[[1.1,-.85,2.55,1.4],[-2.35,10.1,2.9,1.6],[2.35,10.1,2.9,1.6]]){const[x,z]=H.W(u,v);glow(x,H.h+y,z,s,'#fff0d0',false)}
  {const[x,z]=H.W(-.5,-4.5);glow(x,H.h+FH-.35,z,1.6,'#fff2d8',false)}
  H.b.g=g;H.gate0=0;H.mgA=0;mfVis(H.b,null)}}
// someone outside a lot that the target is inside (or the other way round): the fence is between them
function homeFenced(q,tx,tz){if(!HOMES.length)return false;return homeAt(tx,tz,.2)!==homeAt(q.x,q.z,.2)}
// a zombie (or anything) that got inside a lot is put back outside its fence, through the nearest side
function homePush(e,m=.45){const H=homeAt(e.x,e.z,m);if(!H)return;const dx=e.x-H.x,dz=e.z-H.z,px=H.lhx+m-Math.abs(dx),pz=H.lhz+m-Math.abs(dz);
 if(px<pz)e.x=H.x+Math.sign(dx||1)*(H.lhx+m);else e.z=H.z+Math.sign(dz||1)*(H.lhz+m)}
const homeName=H=>HOMEN[H.id]||'Nhà riêng';
function homeLabel(o){const H=o.home,own=homeOwn(H);
 if(o.t=='hgate')return own?'Nhà của bạn':'Mua nhà $500.000';if(o.t=='hbed')return own?'Ngủ':'Giường';if(o.t=='hfridge')return own?'Mở tủ lạnh':'Tủ lạnh';if(o.t=='hstove')return own?'Nấu ăn':'Bếp ga';return own?'Dùng súng máy':'Súng máy'}
function homeAct(o){const H=o.home,own=homeOwn(H);
 if(o.t=='hgate'){
  if(own){msg(homeName(H)+' là nhà của bạn: cổng tự mở khi bạn tới gần (đi bộ hoặc lái xe). Cầu thang trong nhà dẫn lên mái có súng máy');return}
  if(S.money<HOMEP){msg('Cần $'+HOMEP.toLocaleString('vi-VN')+' để mua '+homeName(H)+' (bạn có $'+Math.floor(S.money).toLocaleString('vi-VN')+')');return}
  const now=performance.now();if(homeBuy.H===H&&now<homeBuy.t-4300)return;if(homeBuy.H!==H||now>homeBuy.t){homeBuy={H,t:now+5000};msg('Mua '+homeName(H)+' giá $500.000? Bấm lần nữa để xác nhận');return}
  homeBuy={H:null,t:0};S.money-=HOMEP;S.homes=S.homes||{};S.homes[H.id]=1;add('mgammo',300);
  msg('Đã mua '+homeName(H)+'! Cổng mở cho bạn, súng máy trên mái được tặng 300 viên đạn');snd(.3,.3,700);snd(.5,.25,1100);save();return}
 if(!own){msg('Nhà này chưa phải của bạn: mua ở cổng, giá $500.000');return}
 if(o.t=='hbed'){homeSleep(H);return}
 if(o.t=='hfridge'){fridgeOpen(H);return}
 if(o.t=='hstove'){stoveOpen(H);return}
 homeMan(H)}
// the fridge: each house keeps its own store (S.hstore[id]); open it to put things in from your bag or take them out
let fridgeH=null;
const fridgeOf=H=>{S.hstore=S.hstore||{};return S.hstore[H.id]=S.hstore[H.id]||{}};
function fridgeOpen(H){fridgeH=H;paused=true;inp.shoot=inp.act=0;fridgeDraw()}
function fridgeDraw(){const H=fridgeH;if(!H)return;const F=fridgeOf(H),nm=k=>(ICO[k]||'📦')+' '+((ITEMS[k]&&ITEMS[k].n)||k),
  row=(k,n,w)=>`<div class="fr"><span>${nm(k)} <b>${n}</b></span><button class="btn" data-f="${w}:${k}:1">${w=='put'?'Cất':'Lấy'} 1</button><button class="btn" data-f="${w}:${k}:a">${w=='put'?'Cất':'Lấy'} hết</button></div>`,
  bag=Object.keys(S.inv).filter(k=>S.inv[k]>0&&ITEMS[k]),box=Object.keys(F).filter(k=>F[k]>0);
 $('dlg').innerHTML=`<h4>🧊 Tủ lạnh · ${homeName(H)}</h4><div class="frw"><div><p>Trong tủ</p>${box.map(k=>row(k,F[k],'get')).join('')||'<i>Tủ trống</i>'}</div><div><p>Túi đồ của bạn</p>${bag.map(k=>row(k,S.inv[k],'put')).join('')||'<i>Túi trống</i>'}</div></div>`
  +`<div class="opts" style="margin-top:8px">${box.length?'<button class="btn" data-f="getall">Lấy hết mọi thứ ra</button>':''}<button class="btn" data-f="bye" style="background:#3a4452">Đóng tủ</button></div>`;
 $('dlg').classList.remove('hide')}
$('dlg').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b||!fridgeH)return;const d=b.dataset.f,F=fridgeOf(fridgeH);
 if(d=='bye'){closeDlg();return}
 if(d=='getall'){for(const k in F){if(F[k]>0)add(k,F[k]);delete F[k]}}
 else{const[w,k,q]=d.split(':'),from=w=='put'?S.inv:F,to=w=='put'?F:S.inv,n=Math.min(from[k]||0,q=='a'?1e9:1);if(n>0){from[k]-=n;to[k]=(to[k]||0)+n;if(!(from[k]>0)){if(from===F)delete F[k];else from[k]=0}}}
 snd(.06,.08,500);save();fridgeDraw()});
// the kitchen stove: anything that needs heat (soup, grilled meat and fish) and the two dishes only a kitchen makes;
// the ingredients come from your bag first, then from the house's fridge, the dish goes into your bag
let stoveH=null;
const homeStove=()=>!P.inCar&&!P.boat&&!(P.fy>.5)&&HOMES.some(H=>H.stove&&homeOwn(H)&&dist(P.x,P.z,H.stove.x,H.stove.z)<3);
const stoveHas=(H,k)=>(S.inv[k]||0)+((S.hstore&&S.hstore[H.id]&&S.hstore[H.id][k])||0);
function stoveOpen(H){stoveH=H;paused=true;inp.shoot=inp.act=0;stoveDraw()}
function stoveDraw(){const H=stoveH;if(!H)return;
 const rs=RECIPES.filter(r=>r.req=='heat'||r.req=='stove'),max=r=>Math.min(...Object.keys(r.need).map(k=>Math.floor(stoveHas(H,k)/r.need[k])));
 const row=r=>{const m=max(r),nd=Object.keys(r.need).map(k=>`<span class="${stoveHas(H,k)>=r.need[k]?'ok':'no'}">${ITEMS[k].n} ${stoveHas(H,k)}/${r.need[k]}</span>`).join(' · '),gk=Object.keys(r.give)[0];
  return `<div class="fr ck"><span>${ICO[gk]||'🍽️'} <b>${r.n}</b><small>${nd}</small></span><button class="btn" data-c="${r.id}:1" ${m>0?'':'disabled'}>Nấu 1</button><button class="btn" data-c="${r.id}:a" ${m>1?'':'disabled'}>Nấu hết${m>1?' ('+m+')':''}</button></div>`};
 $('dlg').innerHTML=`<h4>🍳 Bếp ga · ${homeName(H)}</h4><p style="font-size:13px;color:#9fb0c0">Nguyên liệu lấy từ túi đồ trước, thiếu thì lấy trong tủ lạnh. Món nấu xong bỏ vào túi.</p><div class="frw one">${rs.map(row).join('')}</div>`
  +`<div class="opts" style="margin-top:8px"><button class="btn" data-c="bye" style="background:#3a4452">Tắt bếp</button></div>`;
 $('dlg').classList.remove('hide')}
function stoveCook(H,id,n){const r=RECIPES.find(x=>x.id==id);if(!r)return 0;const F=fridgeOf(H);let made=0;
 for(;made<n&&Object.keys(r.need).every(k=>stoveHas(H,k)>=r.need[k]);made++){
  for(const k in r.need){let q=r.need[k];const a=Math.min(q,S.inv[k]||0);S.inv[k]=(S.inv[k]||0)-a;q-=a;if(q>0){F[k]-=q;if(!(F[k]>0))delete F[k]}}
  for(const k in r.give)add(k,r.give[k])}
 return made}
$('dlg').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b||b.disabled||!stoveH)return;const d=b.dataset.c,H=stoveH;
 if(d=='bye'){closeDlg();return}
 const[id,q]=d.split(':'),n=stoveCook(H,id,q=='a'?999:1);
 if(n>0){const r=RECIPES.find(x=>x.id==id);H.cookT=Math.max(H.cookT,4);H.flm.visible=true;snd(.6,.18,900);snd(.25,.12,2400);msg('Đã nấu '+n+' '+r.n.toLowerCase()+'. Món nấu xong nằm trong túi đồ');save()}
 stoveDraw()});
function homeSleep(H){
 if(allZ().some(q=>q.st!='dead'&&homeAt(q.x,q.z,1)===H)){msg('Không ngủ được, có zombie trong sân!');return}
 if(NET.on)msg('Chơi trực tuyến: thời gian là chung nên giấc ngủ chỉ hồi sức, không tua nhanh');else if(S.time>=17){S.day++;S.time=6.5}else if(S.time<6)S.time=6.5;else S.time+=3;
 S.energy=100;S.food=Math.max(5,S.food-22);S.water=Math.max(5,S.water-26);S.pee=Math.min(100,S.pee+30);S.hp=Math.min(100,S.hp+25);
 for(const q of zs)removeChar(q.c);zs=[];P.sit=false;
 if(!NET.on)msg('Ngủ một giấc ngon lành trong '+homeName(H)+'. Ngày '+S.day+', '+fmtT(S.time));save()}
// manning the roof gun: stand behind it, it turns with your shots
function homeMan(H){if(P.tur!=null){homeLeave();return}P.tur=H.id;P.sit=false;P.x=H.seat[0];P.z=H.seat[1];P.fy=H.fh;showItem(pl,null);
 msg('Đang dùng súng máy: bấm Bắn để nhả đạn, súng tự ngắm zombie gần nhất trong 55 m. Đi đi để rời súng')}
function homeLeave(){if(P.tur==null)return;P.tur=null;msg('Đã rời súng máy')}
const _hm=new T.Vector3();
function fireHomeMG(){const H=HOMES[P.tur];if(!H)return;if(!(S.inv.mgammo>0)){msg('Hết đạn súng máy! Mua ở cửa hàng vũ khí Vùng Xanh hoặc chế bằng bàn thợ');shotCd=1;return}
 const[gx,gz]=H.W(1,-2.4),ns=nearSeen(allT(),gx,gz,55,q=>!(q.animal&&!q.d.agg)&&!(q.fy>.5)?2:0),tz=ns&&ns[1];
 const a=tz?Math.atan2(tz.x-gx,tz.z-gz):P.a;H.mgA=a;P.a=a;H.mgY.rotation.y=a-H.a;H.g.updateMatrixWorld(true);H.muz.getWorldPosition(_hm);
 if(tz&&R()<.85)hurtZ(tz,18,Math.sin(a)*.7,Math.cos(a)*.7);
 const[ex,ez]=tz?[tz.x,tz.z]:[_hm.x+Math.sin(a)*45,_hm.z+Math.cos(a)*45],ey=tz?tz.y+1.1:_hm.y-1.5;shootFx(_hm.x,_hm.y,_hm.z,ex,ey,ez);
 netEv({k:'s',p:0,x1:r2(_hm.x),y1:r2(_hm.y),z1:r2(_hm.z),x2:r2(ex),y2:r2(ey),z2:r2(ez)});
 S.inv.mgammo--;shotCd=.09;flashT=.04;gunSnd('mg');shake=Math.max(shake,.05)}
// each frame: who sees the houses, the gates, the signs, the gunner kept at his post
function updHomes(dt){if(!HOMES.length||!S)return;const cx=camera.position.x,cz=camera.position.z;
 for(const H of HOMES){if(!H.g)continue;const v=dist(H.x,H.z,cx,cz)<(mobile?200:300);if(H.g.visible!=v)H.g.visible=v;
  const own=homeOwn(H);if(own!==H.own){H.own=own;H.signM.material.map=txtTex(own?'NHÀ CỦA BẠN':'NHÀ BÁN · $500.000',own?'#2f7a3f':'#c8302a','#ffffff',768,260,64);H.signM.material.needsUpdate=true}
  if(!v)continue;
  const[gx,gz]=H.W(0,10),near_=own&&dist(P.inCar?C.x:P.x,P.inCar?C.z:P.z,gx,gz)<(P.inCar?11:6);H.gate0+=((near_?1:0)-H.gate0)*Math.min(1,dt*3);
  H.glL.rotation.y=H.gate0*1.45;H.glR.rotation.y=-H.gate0*1.45;
  if(H.cookT>0){H.cookT-=dt;H.flm.visible=H.cookT>0;const k=1+Math.sin(performance.now()/60)*.15;H.flm.children.forEach(m=>m.scale.set(1,k,1))}
  if(P.tur!==H.id)H.mgY.rotation.y+=(Math.sin(performance.now()/2600+H.id)*.5-H.mgY.rotation.y)*Math.min(1,dt*.8)}
 if(P.tur!=null){const H=HOMES[P.tur];if(!H||P.inCar||P.boat||P.mv||deadT||!homeOwn(H)){P.tur=null;return}P.x=H.seat[0];P.z=H.seat[1];P.fy=H.fh;P.a=H.mgY.rotation.y+H.a}}

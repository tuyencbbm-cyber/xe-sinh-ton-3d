/* ---------- the sea port and the military base: meshes (layout and colliders are in p2.js) ---------- */
// roofs of walk-in buildings: one group per building, hidden while you are inside (updTowns)
const SHRP=new Map(),shRA=sh=>(g,c)=>{let L=SHRP.get(sh);if(!L)SHRP.set(sh,L=[]);L.push([g,c])};
function shGroups(f){for(const sh of SHELLS){if(sh.rg||!f(sh))continue;const g=new T.Group();for(const m of pmeshes(SHRP.get(sh)||[]))g.add(m);scene.add(g);sh.rg=g}}
function buildPortBase(){
 const P=[],add=(g,c)=>P.push([g,c]),B=(w,h,d,x,y,z,c)=>add(new T.BoxGeometry(w,h,d).translate(x,y,z),c),CYL=(r0,r1,h,x,y,z,c,s=10)=>add(new T.CylinderGeometry(r0,r1,h,s).translate(x,y,z),c);
 const sign=(t,bg,fg,w,h,x,y,z,ry,px=1024)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:txtTex(t,bg,fg,px,Math.round(px*h/w),Math.round(px*h/w*.55)),side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m};
 // gable roof: ridge along z (rz) or along x
 const roof=(cx,cz,hx,hz,y,h,c,rz,to=add)=>{const a=(rz?hx:hz)+.6,th=Math.atan2(h,a),s=Math.hypot(a,h)+.1,L=(rz?hz:hx)*2+1.2;
  for(const sd of[-1,1]){const g=rz?new T.BoxGeometry(s,.25,L).rotateZ(-sd*th).translate(cx+sd*a/2,y+h/2,cz):new T.BoxGeometry(L,.25,s).rotateX(sd*th).translate(cx,y+h/2,cz+sd*a/2);to(g,c)}};
 // walk-in buildings (SHELLS, p2.js): walls from their colliders, lintels over the doors; the roof goes in its own group so it can hide while you are inside
 const RA=shRA,RB=(sh,w,h,d,x,y,z,c)=>RA(sh)(new T.BoxGeometry(w,h,d).translate(x,y,z),c);
 const shellW=(sh,y,c,fl,fy=.03)=>{for(const w of sh.segs)B(w.hx*2,sh.H,w.hz*2,w.x,y+sh.H/2,w.z,c);for(const g of sh.gaps)if(g.dh<sh.H)B(g.hx*2,sh.H-g.dh,g.hz*2,g.x,y+(sh.H+g.dh)/2,g.z,c);if(fl)B(sh.hx*2-.2,.06,sh.hz*2-.2,sh.x,y+fy,sh.z,fl)};
 const gr=rng(SEED+779),CART=['#b08a5a','#c09a6a','#a07a4a','#d8d0b8','#8a6a46','#5a7a9a','#9a3a2e'];
 /* ===== port ===== */
 const Q=PORT,y0=Q.y,qw=Q.x1-Q.x0,qd=Q.z1-Q.z0,qx=(Q.x0+Q.x1)/2,qz=(Q.z0+Q.z1)/2;
 B(qw,9,qd,qx,y0-4.5,qz,'#a9a69d');B(.5,.02,qd,Q.x1-.6,y0+.01,qz,'#e8c23a');B(qw-4,.02,.3,qx+1,y0+.01,1680,'#e8e4da');
 for(let z=Q.z0+4;z<Q.z1-2;z+=8)B(.5,1.1,1.6,Q.x1+.25,y0-.6,z,'#22252a');
 for(let z=Q.z0+8;z<Q.z1-4;z+=10){CYL(.28,.34,.55,Q.x1-1.4,y0+.28,z,'#3a3e44',8);CYL(.36,.36,.1,Q.x1-1.4,y0+.6,z,'#3a3e44',8)}
 for(let z=Q.z0+15;z<Q.z1;z+=30){CYL(.09,.12,8,Q.x1-3,y0+4,z,'#4a4e54',6);B(1.2,.12,.4,Q.x1-2.5,y0+8,z,'#4a4e54');glow(Q.x1-2,y0+7.8,z,4)}
 // warehouses
 const rack=(x,z,hx,hz)=>{for(let u=-hz;u<=hz+.01;u+=hz/3)for(const sd of[-1,1])B(.1,5,.1,x+sd*(hx-.05),y0+2.5,z+u,'#2a5a9a');
  for(const h of[.15,1.8,3.45]){for(const sd of[-1,1])B(.08,.12,hz*2,x+sd*(hx-.05),y0+h,z,'#e8902a');B(hx*2-.1,.04,hz*2,x,y0+h+.08,z,'#9a9a94');
   for(let u=-hz+.7;u<hz-.5;u+=1.25){if(gr()<.18)continue;const hh=.4+gr()*.9;B(hx*2*.8,hh,.95+gr()*.2,x,y0+h+.1+hh/2,z+u,CART[gr()*CART.length|0])}}};
 PL.sheds.forEach((s,i)=>{shellW(s.sh,y0,'#7f8f9c','#8f8c84');
  for(let z=s.z-s.hz+1.5;z<s.z+s.hz;z+=3)for(const sd of[-1,1])if(!(sd>0&&Math.abs(z-s.z)<5.4))B(.12,s.h-.4,.25,s.x+sd*(s.hx+.06),y0+s.h/2,z,'#71808c');
  for(let x=s.x-s.hx+1.5;x<s.x+s.hx;x+=3)for(const sd of[-1,1])B(.25,s.h-.4,.12,x,y0+s.h/2,s.z+sd*(s.hz+.06),'#71808c');
  roof(s.x,s.z,s.hx,s.hz,y0+s.h,3,'#5a6670',true,RA(s.sh));for(const dz of[-5.1,5.1])B(.3,7,.25,s.x+s.hx+.1,y0+3.5,s.z+dz,'#e8b830');B(.3,.3,10.4,s.x+s.hx+.1,y0+7.1,s.z,'#e8b830');B(.6,.6,10,s.x+s.hx-.4,y0+7.5,s.z,'#4a5660');
  for(const dz of[-1,1]){rack(s.x-s.hx+1.1,s.z+dz*8.75,.7,7.25);rack(s.x-2.4,s.z+dz*8.75,1.2,7.25)}
  for(const[x,z,n]of s.pal){B(1.5,.14,1.2,x,y0+.07,z,'#8a6a46');for(let k=0;k<n;k++)B(1.4,.88,1.1,x,y0+.59+k*.9,z,CART[gr()*CART.length|0])}
  for(const dz of[-10,0,10])RB(s.sh,.5,.15,1.4,s.x-2,y0+s.h-.4,s.z+dz,'#f4efe4');sign('KHO '+(i+1),'#1f3a5a','#fff',6,1.4,s.x+s.hx+.12,y0+8.2,s.z,Math.PI/2,512)});
 // container stacks
 const CC=['#c8402e','#2a6a9a','#e8a23a','#3a8a5a','#8a3a8a','#d8d4c8','#2a8a8a','#a0522d'],cr=rng(SEED+778);
 const openCtr=(x,z,sg,c)=>{const sh=SHELLS.find(q=>q.ctr&&q.x==x&&q.z==z),y=y0;B(6.1,.1,2.45,x,y+.05,z,'#5a4a3a');
  for(const sd of[-1,1]){B(6.1,2.5,.06,x,y+1.3,z+sd*1.195,c);for(let r=-2.4;r<=2.4;r+=.6)B(.08,2.3,.04,x+r,y+1.3,z+sd*1.24,c)}
  B(.12,2.56,2.52,x-sg*3.02,y+1.3,z,'#3a3e44');for(const h of[.09,2.5])B(.12,.18,2.52,x+sg*3.02,y+h,z,'#3a3e44');for(const sd of[-1,1])B(.12,2.56,.14,x+sg*3.02,y+1.3,z+sd*1.19,'#3a3e44');
  for(const sd of[-1,1]){B(1.2,2.4,.06,x+sg*3.65,y+1.3,z+sd*1.3,c);for(const t of[-.3,.3])B(.04,2.2,.1,x+sg*(3.65+t),y+1.3,z+sd*1.3,'#3a3e44')}
  for(const sd of[-1,1])B(.8,.7,.8,x-sg*2.5,y+.45,z+sd*.72,CART[gr()*CART.length|0]);B(.7,.5,.7,x-sg*2.5,y+1.05,z+.5,CART[gr()*CART.length|0]);
  if(sh)RB(sh,6.1,.1,2.45,x,y+2.55,z,c)};
 for(const b of PL.blocks){let i=0;for(const[ci,dx]of[[0,-7],[1,0],[2,7]])for(let w=0;w<6;w++){const n=b.st[i++],z=b.z-6.75+w*2.7,op=b.open.some(q=>q.c==ci&&q.w==w);for(let k=0;k<n;k++){const c=CC[cr()*CC.length|0],y=y0+1.3+k*2.6;
   if(op){openCtr(b.x+dx,z,dx>0?1:-1,c);continue}B(6.1,2.5,2.45,b.x+dx,y,z,c);for(const e of[-1,1])B(.12,2.56,2.52,b.x+dx+e*3.02,y,z,'#3a3e44');for(let r=-2.4;r<=2.4;r+=.6)B(.08,2.3,2.5,b.x+dx+r,y,z,c)}}}
 // loot pallets beside the stacks
 for(const o of objs)if(o.t=='cont'&&o.ck=='ctn'){const y=hAt(o.x,o.z);B(1.6,.15,1.2,o.x,y+.08,o.z,'#8a6a46');B(.7,.6,.55,o.x-.38,y+.45,o.z-.25,'#b08a5a');B(.7,.6,.55,o.x+.38,y+.45,o.z+.2,'#a07a4a');B(.6,.5,.5,o.x,y+1,o.z,'#c09a6a')}
 // gantry cranes reaching over the water
 for(const c of PL.cranes){const H=24;for(const dx of[-8,8])for(const dz of[-5,5])B(.9,H,.9,c.x+dx,y0+H/2,c.z+dz,'#e8b830');
  for(const dx of[-8,8])B(.9,.9,11,c.x+dx,y0+H,c.z,'#e8b830');for(const dz of[-5,5]){B(62,1.2,1,c.x+12,y0+H+1,c.z+dz,'#e8b830');for(let x=c.x-18;x<c.x+42;x+=4)B(.3,1.1,.3,x,y0+H+1,c.z+dz,'#c89820')}
  B(3,2.6,3,c.x+20,y0+H-1.4,c.z,'#3a3e44');B(2.2,1.2,.1,c.x+20,y0+H-1.2,c.z-1.52,'#9ad0e8');CYL(.04,.04,14,c.x+20,y0+H-9.6,c.z,'#2a2c30',4);B(1,.8,.6,c.x+20,y0+H-17,c.z,'#c8402e');
  for(const dx of[-8,8])for(const dz of[-5,5])B(1.4,.6,1.6,c.x+dx,y0+.3,c.z+dz,'#3a3e44')}
 // harbour office and the boat fuel pump
 {const o=PL.office,sh=o.sh;shellW(sh,y0,'#eae6dc','#b8b2a8');for(const sd of[-1,1]){B(o.hx*2+.1,.5,.06,o.x,y0+o.h*.52,o.z+sd*(o.hz+.03),'#2a6a9a');B(.06,.5,o.hz*2+.1,o.x+sd*(o.hx+.03),y0+o.h*.52,o.z,'#2a6a9a')}
  RB(sh,o.hx*2+.6,.3,o.hz*2+.6,o.x,y0+o.h+.15,o.z,'#5a6670');RB(sh,o.hx*2-.4,.12,o.hz*2-.4,o.x,y0+3.5,o.z,'#d8d4c8');
  for(const fl of[1.9,5.2])for(let x=o.x-o.hx+1.6;x<o.x+o.hx;x+=2.4)for(const sd of[-1,1])if(!(sd<0&&fl<3&&Math.abs(x-o.x)<1.6))B(1.4,1.2,.08,x,y0+fl,o.z+sd*(o.hz+.02),'#2a3a4a');
  for(const sd of[-1,1])B(.12,2.5,.12,o.x+sd*.86,y0+1.25,o.z-o.hz-.03,'#4a3a2a');B(1.84,.12,.12,o.x,y0+2.46,o.z-o.hz-.03,'#4a3a2a');B(.05,2.3,1.5,o.x-.78,y0+1.15,o.z-o.hz+1.05,'#4a3a2a');
  B(4.4,1,.7,o.x-3.4,y0+.5,o.z-1.4,'#7a6a5a');B(4.5,.06,.8,o.x-3.4,y0+1.03,o.z-1.4,'#d8d4c8');B(.7,1.6,2.4,o.x+6.35,y0+.8,o.z,'#8a9098');for(const h of[.4,.8,1.2])B(.02,.02,2.2,o.x+5.99,y0+h,o.z,'#4a4e54');
  sign('CẢNG BIỂN','#1f3a5a','#fff',8,1.3,o.x,y0+o.h+1.2,o.z-o.hz-.2,Math.PI,1024);CYL(.05,.05,4,o.x+o.hx-1,y0+o.h+2,o.z,'#3a3e44',5)}
 {const p=PL.pump;B(.9,1.8,.6,p.x,y0+.9,p.z,'#c8402e');B(.95,.4,.65,p.x,y0+1.7,p.z,'#f4efe4');CYL(.05,.05,3.45,p.x-1.2,y0+1.72,p.z,'#3a3e44',5);
  sign('XĂNG TÀU','#c8402e','#fff',2.4,.7,p.x-1.2,y0+3.8,p.z,Math.PI/2,512)}
 // gate on the land side
 {const g=PL.gate;for(const dz of[-9,9])B(.6,6,.6,g.x,y0+3,g.z+dz,'#3a3e44');B(.5,.6,18.8,g.x,y0+6,g.z,'#2a6a9a');sign('CẢNG BIỂN · BẾN TÀU','#2a6a9a','#fff',14,1.2,g.x-.3,y0+5,g.z,-Math.PI/2)}
 // the steel wall: corrugated panels between posts, a top rail and a strand of barbed wire
 for(const[x0,z0,x1,z1]of PWALL){const al=z0==z1,L=al?x1-x0:z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,P_=(t,w,h,d,y,c)=>al?B(w,h,d,x0+t,y,z0,c):B(d,h,w,x0,y,z0+t,c);
  P_(L/2,L,4.2,.16,y0+1.35,'#7d8a94');P_(L/2,L,.16,.36,y0+3.42,'#56626b');P_(L/2,L,.04,.04,y0+4.05,'#3a3e44');
  for(let t=.5;t<L;t+=1)for(const sd of[-1,1])al?B(.3,3.3,.06,x0+t,y0+1.65,z0+sd*.1,'#6f7c86'):B(.06,3.3,.3,x0+sd*.1,y0+1.65,z0+t,'#6f7c86');
  for(let t=0;t<=L+.01;t+=L/Math.ceil(L/4)){P_(t,.34,4.6,.34,y0+1.55,'#4c5860');P_(t,.06,.7,.06,y0+3.85,'#3a3e44')}}
 sign('BẾN QUÂN SỰ','#3a4a2a','#ffd23a',5,1,Q.x1-6,y0+2.8,Q.z1-30,Math.PI/2,512);for(const dz of[-1.5,1.5])B(.12,3.2,.12,Q.x1-6.1,y0+1.6,Q.z1-30+dz,'#3a3e44');
 /* ===== military base ===== */
 const M=BASE,my=M.y,mx=(M.x0+M.x1)/2,mz=(M.z0+M.z1)/2,ol='#5a6440',ol2='#4a5236',con='#a7a397';
 B(M.x1-M.x0,.16,M.z1-M.z0,mx,my+.04,mz,'#8a8676');B(M.x1-1400,.02,10,(1400+M.x1)/2,my+.13,M.gz,'#9a978e');B(10,.02,150,1400,my+.13,1680,'#9a978e');
 const wall=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),cx=(x0+x1)/2,cz=(z0+z1)/2,al=z0==z1;B(al?L:.6,3.4,al?.6:L,cx,my+1.7,cz,con);B(al?L:.7,.2,al?.7:L,cx,my+3.45,cz,'#8a877c');
  for(let t=.75;t<L;t+=1.5){const x=al?x0+t:x0,z=al?z0:z0+t;add(new T.TorusGeometry(.3,.03,4,8).rotateY(al?0:Math.PI/2).translate(x,my+3.85,z),'#5a5e62')}
  for(let t=0;t<=L;t+=5){const x=al?x0+t:x0,z=al?z0:z0+t;B(.08,.9,.08,x,my+3.9,z,'#3a3e44')}};
 const g0=M.gz-8,g1=M.gz+8;wall(M.x0,M.z0,M.x1,M.z0);wall(M.x0,M.z1,M.x1,M.z1);wall(M.x0,M.z0,M.x0,M.z1);wall(M.x1,M.z0,M.x1,g0);wall(M.x1,g1,M.x1,M.z1);
 for(const z of[g0,g1])B(1.6,6.5,1.6,M.x1,my+3.25,z,'#7a7668');B(.5,.6,17.6,M.x1,my+6.2,M.gz,'#3a3e44');sign('CĂN CỨ QUÂN SỰ · KHU VỰC CẤM','#7a1a14','#fff',15,1.3,M.x1+.3,my+5.2,M.gz,Math.PI/2);
 {const b=BL.booth,sh=b.sh;shellW(sh,my,'#e8e4da','#9a968a',.15);RB(sh,3.4,.25,3.4,b.x,my+2.9,b.z,ol2);B(.08,1,2,b.x+1.52,my+1.8,b.z,'#2a3a4a');
  for(let i=0;i<8;i++)add(new T.BoxGeometry(.18,1.1,.18).translate(0,.55+i*1.1,0).rotateX(.3).translate(M.x1-1.2,my+1.1,g0+1.6),i%2?'#f4efe4':'#c8302a');B(.5,1.1,.5,M.x1-1.2,my+.55,g0+1.6,'#3a3e44')}
 // sandbags
 const bags=(x,z,r,a0,a1)=>{for(let a=a0;a<a1;a+=.42/r)for(let k=0;k<3;k++){const xx=x+Math.sin(a)*r,zz=z+Math.cos(a)*r;add(new T.BoxGeometry(.8,.32,.45).rotateY(a+Math.PI/2).translate(xx,my+.2+k*.3,zz),k%2?'#a89870':'#988a64')}};
 bags(M.x1-6,g0-4,3,-1,2.2);bags(M.x1-6,g1+4,3,.9,4.2);
 // watchtowers
 for(const[x,z]of BL.towers){for(const dx of[-1.6,1.6])for(const dz of[-1.6,1.6])B(.3,7.2,.3,x+dx,my+3.6,z+dz,'#6a5a40');B(4.4,.3,4.4,x,my+7.2,z,'#7a6a4a');
  for(const s of[-1,1]){B(4.4,1.1,.12,x,my+7.9,z+s*2.15,ol);B(.12,1.1,4.4,x+s*2.15,my+7.9,z,ol)}for(const dx of[-2,2])for(const dz of[-2,2])B(.12,2.4,.12,x+dx,my+9.2,z+dz,'#6a5a40');
  add(new T.ConeGeometry(3.6,1.6,4).rotateY(Math.PI/4).translate(x,my+11.2,z),ol2);for(let k=0;k<11;k++)B(.9,.06,.06,x,my+.5+k*.65,z+1.75,'#6a5a40');CYL(.25,.35,.5,x+1.6,my+8.7,z+1.6,'#2a2c30',8);glow(x+1.6,my+8.9,z+1.6,3);bags(x,z,3.2,0,6.28)}
 // barracks
 BL.barracks.forEach((b,i)=>{const sh=b.sh;shellW(sh,my,ol,'#7a7466',.15);roof(b.x,b.z,14,5,my+4.4,1.8,'#3e4430',false,RA(sh));RB(sh,28,.1,10,b.x,my+4.4,b.z,'#8a8a78');
  for(let x=b.x-12;x<=b.x+12;x+=3)for(const sd of[-1,1])if(!(sd>0&&Math.abs(Math.abs(x-b.x)-10)<1.8))B(1.4,1,.08,x,my+2.6,b.z+sd*5.02,'#2a3a2a');
  for(const dx of[-10,10]){for(const sd of[-1,1])B(.12,2.42,.12,b.x+dx+sd*.86,my+1.21,b.z+5.04,'#3a2a1a');B(1.84,.12,.12,b.x+dx,my+2.36,b.z+5.04,'#3a2a1a');B(.05,2.25,1.5,b.x+dx-.78,my+1.28,b.z+3.95,'#3a2a1a')}
  for(const[x,z]of b.bunks){const pw=z<b.z?-1:1;for(const a of[-1,1])for(const c of[-1,1])B(.06,1.9,.06,x+a*.45,my+1.1,z+c*1,'#3a3e44');
   for(const h of[.45,1.55]){B(.94,.08,2.06,x,my+h,z,'#3a3e44');B(.86,.14,1.9,x,my+h+.11,z,'#7a7a5a');B(.6,.1,.32,x,my+h+.22,z+pw*.72,'#e8e4da');B(.88,.05,1,x,my+h+.2,z-pw*.4,'#4a5236')}}sign('DOANH TRẠI '+(i+1),ol2,'#f4efe4',4,.7,b.x,my+3.7,b.z+5.08,0,512)});
 for(const o of objs)if(o.t=='cont'&&o.ck=='mlocker'){const y=hAt(o.x,o.z);B(1,2,.6,o.x,y+1,o.z,'#6a7470');B(.04,1.8,.04,o.x,y+1,o.z+.31,'#3a3e44')}
 // headquarters with a flag
 {const o=BL.hq,sh=o.sh;shellW(sh,my,'#b8b2a0','#8a8478',.15);RB(sh,o.hx*2+.4,.4,o.hz*2+.4,o.x,my+o.h,o.z,'#8a877c');RB(sh,o.hx*2-.4,.15,o.hz*2-.4,o.x,my+4,o.z,'#d8d4c8');
  for(const fl of[1.9,5.5])for(let x=o.x-o.hx+1.5;x<o.x+o.hx;x+=2.6)if(!(fl<3&&Math.abs(x-o.x)<2))B(1.5,1.3,.08,x,my+fl,o.z+o.hz+.02,'#2a3a4a');
  for(const sd of[-1,1])B(.14,2.9,.14,o.x+sd*1.27,my+1.45,o.z+o.hz+.04,'#3a2a1a');B(2.68,.14,.14,o.x,my+2.86,o.z+o.hz+.04,'#3a2a1a');
  B(4.8,.85,2.4,o.x,my+.58,o.z-1,'#4a3a2a');B(5.2,.1,2.8,o.x,my+1.05,o.z-1,'#5a4a3a');B(4.6,.02,2.2,o.x,my+1.11,o.z-1,'#7a9a6a');for(const[a,c]of[[-1.2,.4],[.8,-.5],[1.6,.6],[-.3,-.2]])B(.18,.12,.18,o.x+a,my+1.18,o.z-1+c,a>0?'#c8302a':'#2a5a9a');
  B(.7,2.2,4.4,o.x-11.3,my+1.25,o.z-2,'#5a5e62');for(const h of[.6,1.3,2])for(const dz of[-1.4,0,1.3])B(.5,.4,.8,o.x-11.25,my+h+.2,o.z-2+dz,CART[gr()*CART.length|0]);B(4,.3,2,o.x,my+3,o.z+o.hz+1,ol2);sign('SỞ CHỈ HUY','#3a4a2a','#ffd23a',6,1,o.x,my+3.9,o.z+o.hz+.12,0,768);CYL(.06,.06,6,o.x+o.hx-2,my+o.h+3,o.z-o.hz+2,'#3a3e44',5);
  const fx=o.x-o.hx-3,fz=o.z+o.hz+3;CYL(.08,.1,11,fx,my+5.5,fz,'#d8dadc',8);const c=document.createElement('canvas');c.width=256;c.height=160;const g=c.getContext('2d');g.fillStyle='#4a5a32';g.fillRect(0,0,256,160);g.fillStyle='#3a4826';for(let i=0;i<14;i++){g.beginPath();g.arc(R()*256,R()*160,10+R()*18,0,7);g.fill()}
  g.strokeStyle='#f4efe4';g.lineWidth=10;g.beginPath();g.arc(128,80,40,0,7);g.stroke();g.fillStyle='#f4efe4';g.fillRect(122,48,12,64);g.fillRect(96,74,64,12);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  const f=new T.Mesh(new T.PlaneGeometry(2.6,1.6).translate(1.3,0,0),new T.MeshStandardMaterial({map:t,side:T.DoubleSide,roughness:.8}));f.position.set(fx,my+10.1,fz);f.userData.ry=0;f.userData.ph=3;scene.add(f);SZFLAGS.push(f);objs.push({t:'post',x:fx,z:fz,r:.3})}
 // garage: open front
 {const o=BL.garage,sh=o.sh;shellW(sh,my,ol,'#6a675e',.15);RB(sh,o.hx*2+.8,.3,o.hz*2+.8,o.x,my+o.h,o.z,ol2);
  B(4,.85,.9,o.x-5,my+.58,o.z-o.hz+.75,'#6a5a40');B(4.1,.08,1,o.x-5,my+1.04,o.z-o.hz+.75,'#4a4a4a');B(4,1.4,.05,o.x-5,my+2.1,o.z-o.hz+.33,'#8a7a5a');for(let k=0;k<7;k++)B(.06,.4+gr()*.3,.04,o.x-6.6+k*.5,my+2.1,o.z-o.hz+.37,'#3a3e44');
  for(const dz of[-5.4,-3.9]){CYL(.42,.42,1.15,o.x+8.4,my+.73,o.z+dz,'#2a5a3a',12);CYL(.43,.43,.05,o.x+8.4,my+1.06,o.z+dz,'#1e3e2a',12)}
  for(let k=0;k<4;k++)add(new T.TorusGeometry(.36,.14,6,12).rotateX(Math.PI/2).translate(o.x-8.6,my+.3+k*.28,o.z+4.6),'#1e2024');B(2.6,.01,1.8,o.x+2,my+.2,o.z+1,'#3e3c36')}
 // helipad and a helicopter
 {const h=BL.heli,y=my+.16;CYL(9,9,.08,h.x,y+.04,h.z,'#7a7a74',32);add(new T.TorusGeometry(8,.25,4,48).rotateX(Math.PI/2).translate(h.x,y+.09,h.z),'#e8c23a');
  for(const dx of[-2.2,2.2])B(.8,.04,6,h.x+dx+6,y+.1,h.z,'#f4efe4');B(3.6,.04,.8,h.x+6,y+.1,h.z,'#f4efe4');
  const hx=h.x,hz=h.z,c='#4f5a3a';B(2.4,2.2,4.6,hx,y+1.9,hz,c);add(new T.SphereGeometry(1.25,10,8).scale(1,.9,1.3).translate(hx,y+1.9,hz+2.4),'#6a8aa0');add(new T.ConeGeometry(1.1,2,8).rotateX(-Math.PI/2).translate(hx,y+2.1,hz-3.2),c);
  B(.5,.6,6,hx,y+2.5,hz-6.6,c);B(.15,2,1.2,hx+.3,y+3.2,hz-9.4,c);for(let k=0;k<3;k++)B(.12,.9,.1,hx+.4,y+3.3,hz-9.4,'#2a2c30');CYL(.15,.15,.6,hx,y+3.3,hz,'#2a2c30',6);
  for(const a of[.4,.4+Math.PI*2/3,.4+Math.PI*4/3])add(new T.BoxGeometry(.4,.06,8.5).translate(0,0,4.25).rotateY(a).translate(hx,y+3.65,hz),'#2a2c30');
  for(const dx of[-1.3,1.3]){B(.12,.12,4.6,hx+dx,y+.18,hz,'#2a2c30');for(const dz of[-1.2,1.2])B(.1,.8,.1,hx+dx*.85,y+.6,hz+dz,'#2a2c30')}}
 // trucks, tank, tents, ammo crates
 for(const[x,z]of BL.trucks){const y=my+.16;B(2.4,1.1,5.6,x,y+1.15,z+.3,ol2);B(2.3,1.8,2,x,y+1.9,z-2.6,ol);B(2.2,.8,.06,x,y+2.3,z-3.62,'#6a8aa0');
  B(2.5,1.5,3.9,x,y+2.45,z+1.1,'#6a7448');for(const dz of[-.8,1.1,3])B(2.56,.08,.12,x,y+3.2,z+dz,'#4a5236');
  for(const dz of[-2.6,.4,2.2])for(const sd of[-1,1])add(new T.CylinderGeometry(.5,.5,.35,12).rotateZ(Math.PI/2).translate(x+sd*1.15,y+.5,z+dz),'#1e2024')}
 {const t=BL.tank,y=my+.16,c='#5a6440';B(3.6,1.1,6.6,t.x,y+1.1,t.z,c);for(const sd of[-1,1]){B(.9,1.1,7,t.x+sd*1.95,y+.6,t.z,'#2a2c30');for(let dz=-3;dz<=3;dz+=1.2)add(new T.CylinderGeometry(.42,.42,.95,10).rotateZ(Math.PI/2).translate(t.x+sd*1.95,y+.55,t.z+dz),'#3a3e44')}
  B(2.6,.9,3,t.x,y+2.1,t.z+.3,c);add(new T.CylinderGeometry(.14,.18,4.6,8).rotateX(Math.PI/2).translate(t.x,y+2.15,t.z-3.4),'#3a3e44');CYL(.35,.35,.3,t.x+.6,y+2.7,t.z+.6,'#3a3e44',8)}
 for(const sh of SHELLS)if(sh.tent){const{x,z}=sh,y=my+.16,end=(pts,dz)=>add(new T.ExtrudeGeometry(new T.Shape(pts.map(([a,b])=>new T.Vector2(a,b))),{depth:.06,bevelEnabled:false}).translate(x,y,z+dz),'#5f6a40');
  roof(x,z,2.35,3.4,y,3.6,'#6a7448',true,RA(sh));end([[-2.95,0],[2.95,0],[0,3.6]],-4.03);end([[-2.95,0],[-.8,0],[-.8,2],[.8,2],[.8,0],[2.95,0],[0,3.6]],3.97);
  add(new T.CylinderGeometry(.13,.13,1.8,8).rotateZ(Math.PI/2).translate(x,y+2.12,z+4.1),'#55603a');
  B(5.4,.03,7.6,x,y+.02,z,'#4a4e3a');for(const sd of[-1,1]){const cx=x+sd*1.75,cz=z-1.2;B(.8,.05,1.95,cx,y+.42,cz,'#3a3e44');B(.74,.06,1.9,cx,y+.47,cz,'#7a7a5a');B(.7,.08,1,cx,y+.53,cz+.4,'#5a6440');for(const a of[-1,1])for(const c of[-1,1])B(.05,.42,.05,cx+a*.36,y+.21,cz+c*.9,'#3a3e44')}
  B(.25,.35,.25,x+1.75,y+.18,z+1.2,'#c8a83a')}
 for(const o of objs)if(o.t=='cont'&&(o.ck=='mammo'||o.ck=='marms')){const y=hAt(o.x,o.z),lg=o.ck=='marms';B(lg?1.7:1.1,.65,lg?.6:.75,o.x,y+.33,o.z,lg?'#3e4a2e':'#55603c');B(lg?1.72:1.12,.12,lg?.62:.77,o.x,y+.45,o.z,'#c8a83a')}
 for(const[x,z]of[[1380,1605],[1470,1640],[1360,1690],[1470,1745],[1330,1760]]){CYL(.1,.14,9,x,my+4.5,z,'#4a4e54',6);B(1.6,.5,.5,x,my+9,z,'#3a3e44');glow(x,my+8.8,z,4.5)}
 const inB=o=>o.x>BASE.x0&&o.x<BASE.x1&&o.z>BASE.z0&&o.z<BASE.z1,yb=o=>hAt(o.x,o.z)+(inB(o)?.18:0);
 for(const o of objs){if(o.t!='cont')continue;const{x,z}=o,k=o.ck;let y;
  if(k=='pdesk'||k=='mdesk'){y=yb(o);const al=o.r<.5,w=k=='mdesk'?1.8:1.6,d=k=='mdesk'?.9:.8,W=al?d:w,D=al?w:d,c=k=='mdesk'?'#4a3a2a':'#8a6a46';
   B(W,.08,D,x,y+.76,z,c);for(const sd of[-1,1])al?B(D==w?d-.04:.06,.74,.06,x,y+.37,z+sd*(w/2-.05),shade(c,.8)):B(.06,.74,d-.04,x+sd*(w/2-.05),y+.37,z,shade(c,.8));
   B(al?.5:.5,.5,al?.5:.6,x+(al?0:.45),y+.45,z+(al?.4:0),shade(c,.9));B(.3,.01,.4,x-(al?0:.3),y+.81,z,'#f4efe4');
   if(k=='mdesk'){B(.5,.34,.05,x+.3,y+1.02,z-.25,'#1e2024');B(.08,.16,.08,x+.3,y+.88,z-.25,'#1e2024');CYL(.04,.04,.35,x-.6,y+.97,z-.2,'#2a5a3a',6);B(.16,.1,.16,x-.6,y+1.16,z-.2,'#3a7a4a')}}
  else if(k=='msafe'){y=yb(o);B(.9,1.1,.8,x,y+.55,z,'#3a3e44');add(new T.CylinderGeometry(.11,.11,.05,12).rotateX(Math.PI/2).translate(x-.12,y+.72,z+.42),'#c8c4b8');B(.28,.05,.05,x+.18,y+.55,z+.42,'#c8c4b8')}
  else if(k=='mtent'){y=yb(o);B(.5,.6,.32,x,y+.3,z,'#4a5236');B(.52,.14,.34,x,y+.6,z,'#3e4430');add(new T.CylinderGeometry(.12,.12,.56,8).rotateZ(Math.PI/2).translate(x,y+.77,z),'#6a7448')}
  else if(k=='whs'){y=yb(o);B(1.2,.14,1,x,y+.07,z,'#8a6a46');B(1.1,.8,.9,x,y+.55,z,'#c8c0a8');B(.5,.4,.4,x+.2,y+1.15,z-.1,'#b08a5a')}
  else if(k=='ctnx'){y=yb(o);B(.9,.7,.9,x,y+.45,z,'#8a6a3a');B(.94,.06,.94,x,y+.83,z,'#6a4e2a');for(const t of[-.25,.25])B(.92,.06,.04,x,y+.45+t,z+.45,'#6a4e2a')}
  else if(k=='mtoolb'&&inB(o)){y=yb(o);B(.9,.8,.5,x,y+.4,z,'#b8322a');B(.92,.06,.52,x,y+.83,z,'#2a2c30');for(const h of[.25,.5])B(.8,.02,.02,x,y+h,z+.26,'#2a2c30')}}
 for(const m of pmeshes(P))scene.add(m);
 shGroups(sh=>!sh.mine&&!sh.lm)}

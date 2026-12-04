/* ---------- the sea port and the military base: meshes (layout and colliders are in p2.js) ---------- */
function buildPortBase(){
 const P=[],add=(g,c)=>P.push([g,c]),B=(w,h,d,x,y,z,c)=>add(new T.BoxGeometry(w,h,d).translate(x,y,z),c),CYL=(r0,r1,h,x,y,z,c,s=10)=>add(new T.CylinderGeometry(r0,r1,h,s).translate(x,y,z),c);
 const sign=(t,bg,fg,w,h,x,y,z,ry,px=1024)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:txtTex(t,bg,fg,px,Math.round(px*h/w),Math.round(px*h/w*.55)),side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m};
 // gable roof: ridge along z (rz) or along x
 const roof=(cx,cz,hx,hz,y,h,c,rz)=>{const a=(rz?hx:hz)+.6,th=Math.atan2(h,a),s=Math.hypot(a,h)+.1,L=(rz?hz:hx)*2+1.2;
  for(const sd of[-1,1]){const g=rz?new T.BoxGeometry(s,.25,L).rotateZ(-sd*th).translate(cx+sd*a/2,y+h/2,cz):new T.BoxGeometry(L,.25,s).rotateX(sd*th).translate(cx,y+h/2,cz+sd*a/2);add(g,c)}};
 /* ===== port ===== */
 const Q=PORT,y0=Q.y,qw=Q.x1-Q.x0,qd=Q.z1-Q.z0,qx=(Q.x0+Q.x1)/2,qz=(Q.z0+Q.z1)/2;
 B(qw,9,qd,qx,y0-4.5,qz,'#a9a69d');B(.5,.02,qd,Q.x1-.6,y0+.01,qz,'#e8c23a');B(qw-4,.02,.3,qx+1,y0+.01,1680,'#e8e4da');
 for(let z=Q.z0+4;z<Q.z1-2;z+=8)B(.5,1.1,1.6,Q.x1+.25,y0-.6,z,'#22252a');
 for(let z=Q.z0+8;z<Q.z1-4;z+=10){CYL(.28,.34,.55,Q.x1-1.4,y0+.28,z,'#3a3e44',8);CYL(.36,.36,.1,Q.x1-1.4,y0+.6,z,'#3a3e44',8)}
 for(let z=Q.z0+15;z<Q.z1;z+=30){CYL(.09,.12,8,Q.x1-3,y0+4,z,'#4a4e54',6);B(1.2,.12,.4,Q.x1-2.5,y0+8,z,'#4a4e54');glow(Q.x1-2,y0+7.8,z,4)}
 // warehouses
 PL.sheds.forEach((s,i)=>{B(s.hx*2,s.h,s.hz*2,s.x,y0+s.h/2,s.z,'#7f8f9c');for(let z=s.z-s.hz+1.5;z<s.z+s.hz;z+=3)B(s.hx*2+.08,s.h-.4,.12,s.x,y0+s.h/2,z,'#71808c');
  roof(s.x,s.z,s.hx,s.hz,y0+s.h,3,'#5a6670',true);B(.2,7,12,s.x+s.hx+.05,y0+3.5,s.z,'#4a5660');sign('KHO '+(i+1),'#1f3a5a','#fff',6,1.4,s.x+s.hx+.12,y0+8.2,s.z,Math.PI/2,512)});
 // container stacks
 const CC=['#c8402e','#2a6a9a','#e8a23a','#3a8a5a','#8a3a8a','#d8d4c8','#2a8a8a','#a0522d'],cr=rng(SEED+778);
 for(const b of PL.blocks){let i=0;for(const dx of[-7,0,7])for(let w=0;w<6;w++){const n=b.st[i++],z=b.z-6.75+w*2.7;for(let k=0;k<n;k++){const c=CC[cr()*CC.length|0],y=y0+1.3+k*2.6;
   B(6.1,2.5,2.45,b.x+dx,y,z,c);for(const e of[-1,1])B(.12,2.56,2.52,b.x+dx+e*3.02,y,z,'#3a3e44');for(let r=-2.4;r<=2.4;r+=.6)B(.08,2.3,2.5,b.x+dx+r,y,z,c)}}}
 // loot pallets beside the stacks
 for(const o of objs)if(o.t=='cont'&&o.ck=='ctn'){const y=hAt(o.x,o.z);B(1.6,.15,1.2,o.x,y+.08,o.z,'#8a6a46');B(.7,.6,.55,o.x-.38,y+.45,o.z-.25,'#b08a5a');B(.7,.6,.55,o.x+.38,y+.45,o.z+.2,'#a07a4a');B(.6,.5,.5,o.x,y+1,o.z,'#c09a6a')}
 // gantry cranes reaching over the water
 for(const c of PL.cranes){const H=24;for(const dx of[-8,8])for(const dz of[-5,5])B(.9,H,.9,c.x+dx,y0+H/2,c.z+dz,'#e8b830');
  for(const dx of[-8,8])B(.9,.9,11,c.x+dx,y0+H,c.z,'#e8b830');for(const dz of[-5,5]){B(62,1.2,1,c.x+12,y0+H+1,c.z+dz,'#e8b830');for(let x=c.x-18;x<c.x+42;x+=4)B(.3,1.1,.3,x,y0+H+1,c.z+dz,'#c89820')}
  B(3,2.6,3,c.x+20,y0+H-1.4,c.z,'#3a3e44');B(2.2,1.2,.1,c.x+20,y0+H-1.2,c.z-1.52,'#9ad0e8');CYL(.04,.04,14,c.x+20,y0+H-9.6,c.z,'#2a2c30',4);B(1,.8,.6,c.x+20,y0+H-17,c.z,'#c8402e');
  for(const dx of[-8,8])for(const dz of[-5,5])B(1.4,.6,1.6,c.x+dx,y0+.3,c.z+dz,'#3a3e44')}
 // harbour office and the boat fuel pump
 {const o=PL.office;B(o.hx*2,o.h,o.hz*2,o.x,y0+o.h/2,o.z,'#eae6dc');B(o.hx*2+.1,.5,o.hz*2+.1,o.x,y0+o.h*.52,o.z,'#2a6a9a');B(o.hx*2+.6,.3,o.hz*2+.6,o.x,y0+o.h+.15,o.z,'#5a6670');
  for(const fl of[1.9,5.2])for(let x=o.x-o.hx+1.6;x<o.x+o.hx;x+=2.4)for(const sd of[-1,1])B(1.4,1.2,.08,x,y0+fl,o.z+sd*(o.hz+.02),'#2a3a4a');B(1.4,2.3,.08,o.x,y0+1.15,o.z-o.hz-.03,'#4a3a2a');
  sign('CẢNG BIỂN','#1f3a5a','#fff',8,1.3,o.x,y0+o.h+1.2,o.z-o.hz-.2,Math.PI,1024);CYL(.05,.05,4,o.x+o.hx-1,y0+o.h+2,o.z,'#3a3e44',5)}
 {const p=PL.pump;B(.9,1.8,.6,p.x,y0+.9,p.z,'#c8402e');B(.95,.4,.65,p.x,y0+1.7,p.z,'#f4efe4');CYL(.05,.05,3.6,p.x-1.2,y0+1.8,p.z,'#3a3e44',5);
  sign('XĂNG TÀU','#c8402e','#fff',2.4,.7,p.x-1.2,y0+3.8,p.z,Math.PI/2,512)}
 // gate on the land side
 {const g=PL.gate;for(const dz of[-9,9])B(.6,6,.6,g.x,y0+3,g.z+dz,'#3a3e44');B(.5,.6,18.8,g.x,y0+6,g.z,'#2a6a9a');sign('CẢNG BIỂN · BẾN TÀU','#2a6a9a','#fff',14,1.2,g.x-.3,y0+5,g.z,-Math.PI/2)}
 sign('BẾN QUÂN SỰ','#3a4a2a','#ffd23a',5,1,Q.x1-6,y0+2.8,Q.z1-30,Math.PI/2,512);for(const dz of[-1.5,1.5])B(.12,2.6,.12,Q.x1-6,y0+1.3,Q.z1-30+dz,'#3a3e44');
 /* ===== military base ===== */
 const M=BASE,my=M.y,mx=(M.x0+M.x1)/2,mz=(M.z0+M.z1)/2,ol='#5a6440',ol2='#4a5236',con='#a7a397';
 B(M.x1-M.x0,.16,M.z1-M.z0,mx,my+.04,mz,'#8a8676');B(M.x1-1400,.02,10,(1400+M.x1)/2,my+.13,M.gz,'#9a978e');B(10,.02,150,1400,my+.13,1680,'#9a978e');
 const wall=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),cx=(x0+x1)/2,cz=(z0+z1)/2,al=z0==z1;B(al?L:.6,3.4,al?.6:L,cx,my+1.7,cz,con);B(al?L:.7,.2,al?.7:L,cx,my+3.45,cz,'#8a877c');
  for(let t=.75;t<L;t+=1.5){const x=al?x0+t:x0,z=al?z0:z0+t;add(new T.TorusGeometry(.3,.03,4,8).rotateY(al?0:Math.PI/2).translate(x,my+3.85,z),'#5a5e62')}
  for(let t=0;t<=L;t+=5){const x=al?x0+t:x0,z=al?z0:z0+t;B(.08,.9,.08,x,my+3.9,z,'#3a3e44')}};
 const g0=M.gz-8,g1=M.gz+8;wall(M.x0,M.z0,M.x1,M.z0);wall(M.x0,M.z1,M.x1,M.z1);wall(M.x0,M.z0,M.x0,M.z1);wall(M.x1,M.z0,M.x1,g0);wall(M.x1,g1,M.x1,M.z1);
 for(const z of[g0,g1])B(1.6,6.5,1.6,M.x1,my+3.25,z,'#7a7668');B(.5,.6,17.6,M.x1,my+6.2,M.gz,'#3a3e44');sign('CĂN CỨ QUÂN SỰ · KHU VỰC CẤM','#7a1a14','#fff',15,1.3,M.x1+.3,my+5.2,M.gz,Math.PI/2);
 {const b=BL.booth;B(3,2.8,3,b.x,my+1.4,b.z,'#e8e4da');B(3.4,.25,3.4,b.x,my+2.9,b.z,ol2);B(2,1,.08,b.x+1.52,my+1.8,b.z,'#2a3a4a');
  for(let i=0;i<8;i++)add(new T.BoxGeometry(.18,1.1,.18).translate(0,.55+i*1.1,0).rotateX(.3).translate(M.x1-1.2,my+1.1,g0+1.6),i%2?'#f4efe4':'#c8302a');B(.5,1.1,.5,M.x1-1.2,my+.55,g0+1.6,'#3a3e44')}
 // sandbags
 const bags=(x,z,r,a0,a1)=>{for(let a=a0;a<a1;a+=.42/r)for(let k=0;k<3;k++){const xx=x+Math.sin(a)*r,zz=z+Math.cos(a)*r;add(new T.BoxGeometry(.8,.32,.45).rotateY(a+Math.PI/2).translate(xx,my+.2+k*.3,zz),k%2?'#a89870':'#988a64')}};
 bags(M.x1-6,g0-4,3,-1,2.2);bags(M.x1-6,g1+4,3,.9,4.2);
 // watchtowers
 for(const[x,z]of BL.towers){for(const dx of[-1.6,1.6])for(const dz of[-1.6,1.6])B(.3,7.2,.3,x+dx,my+3.6,z+dz,'#6a5a40');B(4.4,.3,4.4,x,my+7.2,z,'#7a6a4a');
  for(const s of[-1,1]){B(4.4,1.1,.12,x,my+7.9,z+s*2.15,ol);B(.12,1.1,4.4,x+s*2.15,my+7.9,z,ol)}for(const dx of[-2,2])for(const dz of[-2,2])B(.12,2.4,.12,x+dx,my+9.2,z+dz,'#6a5a40');
  add(new T.ConeGeometry(3.6,1.6,4).rotateY(Math.PI/4).translate(x,my+11.2,z),ol2);for(let k=0;k<11;k++)B(.9,.06,.06,x,my+.5+k*.65,z+1.75,'#6a5a40');CYL(.25,.35,.5,x+1.6,my+8.7,z+1.6,'#2a2c30',8);glow(x+1.6,my+8.9,z+1.6,3);bags(x,z,3.2,0,6.28)}
 // barracks
 BL.barracks.forEach((b,i)=>{B(28,4.4,10,b.x,my+2.2,b.z,ol);roof(b.x,b.z,14,5,my+4.4,1.8,'#3e4430',false);for(let x=b.x-12;x<=b.x+12;x+=3)for(const sd of[-1,1])B(1.4,1,.08,x,my+2.6,b.z+sd*5.02,'#2a3a2a');
  for(const dx of[-8,8])B(1.4,2.3,.1,b.x+dx+(dx>0?2:-2),my+1.15,b.z+5.05,'#3a2a1a');sign('DOANH TRẠI '+(i+1),ol2,'#f4efe4',4,.7,b.x,my+3.7,b.z+5.08,0,512)});
 for(const o of objs)if(o.t=='cont'&&o.ck=='mlocker'){const y=hAt(o.x,o.z);B(1,2,.6,o.x,y+1,o.z,'#6a7470');B(.04,1.8,.04,o.x,y+1,o.z+.31,'#3a3e44')}
 // headquarters with a flag
 {const o=BL.hq;B(o.hx*2,o.h,o.hz*2,o.x,my+o.h/2,o.z,'#b8b2a0');B(o.hx*2+.4,.4,o.hz*2+.4,o.x,my+o.h,o.z,'#8a877c');for(const fl of[1.9,5.5])for(let x=o.x-o.hx+1.5;x<o.x+o.hx;x+=2.6)B(1.5,1.3,.08,x,my+fl,o.z+o.hz+.02,'#2a3a4a');
  B(3,2.8,.1,o.x,my+1.4,o.z+o.hz+.05,'#3a2a1a');B(4,.3,2,o.x,my+3,o.z+o.hz+1,ol2);sign('SỞ CHỈ HUY','#3a4a2a','#ffd23a',6,1,o.x,my+3.9,o.z+o.hz+.12,0,768);CYL(.06,.06,6,o.x+o.hx-2,my+o.h+3,o.z-o.hz+2,'#3a3e44',5);
  const fx=o.x-o.hx-3,fz=o.z+o.hz+3;CYL(.08,.1,11,fx,my+5.5,fz,'#d8dadc',8);const c=document.createElement('canvas');c.width=256;c.height=160;const g=c.getContext('2d');g.fillStyle='#4a5a32';g.fillRect(0,0,256,160);g.fillStyle='#3a4826';for(let i=0;i<14;i++){g.beginPath();g.arc(R()*256,R()*160,10+R()*18,0,7);g.fill()}
  g.strokeStyle='#f4efe4';g.lineWidth=10;g.beginPath();g.arc(128,80,40,0,7);g.stroke();g.fillStyle='#f4efe4';g.fillRect(122,48,12,64);g.fillRect(96,74,64,12);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  const f=new T.Mesh(new T.PlaneGeometry(2.6,1.6).translate(1.3,0,0),new T.MeshStandardMaterial({map:t,side:T.DoubleSide,roughness:.8}));f.position.set(fx,my+10.1,fz);f.userData.ry=0;f.userData.ph=3;scene.add(f);SZFLAGS.push(f);objs.push({t:'post',x:fx,z:fz,r:.3})}
 // garage: open front
 {const o=BL.garage;B(o.hx*2,o.h,.3,o.x,my+o.h/2,o.z-o.hz,ol);for(const sd of[-1,1])B(.3,o.h,o.hz*2,o.x+sd*o.hx,my+o.h/2,o.z,ol);B(o.hx*2+.8,.3,o.hz*2+.8,o.x,my+o.h,o.z,ol2)}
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
 for(const[x,z]of BL.tents){const y=my+.16;add(new T.CylinderGeometry(3.4,3.4,8,3).rotateX(Math.PI/2).rotateZ(Math.PI).scale(1,.75,1).translate(x,y+1.7,z),'#6a7448');B(1.4,1.8,.06,x,y+.9,z+4.02,'#3a3a2a')}
 for(const o of objs)if(o.t=='cont'&&(o.ck=='mammo'||o.ck=='marms')){const y=hAt(o.x,o.z),lg=o.ck=='marms';B(lg?1.7:1.1,.65,lg?.6:.75,o.x,y+.33,o.z,lg?'#3e4a2e':'#55603c');B(lg?1.72:1.12,.12,lg?.62:.77,o.x,y+.45,o.z,'#c8a83a')}
 for(const[x,z]of[[1380,1605],[1470,1640],[1360,1690],[1470,1745],[1330,1760]]){CYL(.1,.14,9,x,my+4.5,z,'#4a4e54',6);B(1.6,.5,.5,x,my+9,z,'#3a3e44');glow(x,my+8.8,z,4.5)}
 const all=pmesh(P);all.castShadow=true;all.receiveShadow=true;scene.add(all)}

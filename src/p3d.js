/* ---------- new lands: bridges, pier, lighthouse, palms, boats, beach ---------- */
let LHB=null;const FBOATS=[];
function buildCoast(){
 const P=[],add=(g,c)=>P.push([g,c]),B=(w,h,d,x,y,z,c,ry=0)=>add(new T.BoxGeometry(w,h,d).rotateY(ry).translate(x,y,z),c),CYL=(r0,r1,h,x,y,z,c,s=10)=>add(new T.CylinderGeometry(r0,r1,h,s).translate(x,y,z),c);
 // bridges: an arched concrete deck in short tilted pieces, parapets, girders, piers standing in the water
 for(const b of bridges){const at=(u,n)=>b.ax?[b.c+n,u]:[u,b.c+n];
  const seg=(u0,u1,n,w,h,dy,c)=>{const y0=bridgeY(b,u0),y1=bridgeY(b,u1),L=Math.hypot(u1-u0,y1-y0)+.06,s=Math.atan2(y1-y0,u1-u0),[x,z]=at((u0+u1)/2,n),y=(y0+y1)/2+dy;
   const g=b.ax?new T.BoxGeometry(w,h,L).rotateX(-s):new T.BoxGeometry(L,h,w).rotateZ(s);add(g.translate(x,y,z),c)};
  for(let u=b.a;u<b.b-.01;u+=2){const u1=Math.min(b.b,u+2);seg(u,u1,0,20.6,.9,-.47,'#9a968c');
   for(const sd of[-1,1]){seg(u,u1,sd*10.1,.4,1,.45,'#cfcbc0');seg(u,u1,sd*10.1,.55,.14,1.0,'#8a8680');seg(u,u1,sd*5.5,1.2,1.3,-1.5,'#86827a')}}
  for(let u=b.a+3;u<=b.b;u+=24){const sd=((u-b.a)/24|0)%2?1:-1,[x,z]=at(u,sd*10.1),y=bridgeY(b,u);CYL(.07,.09,4.6,x,y+3.3,z,'#4a4e54',6);glow(x,y+5.5,z,3.2)}}
 for(const p of BPIERS){const top=BH-2.15,bot=-5.5;CYL(.8,.95,top-bot,p.x,(top+bot)/2,p.z,'#8e8a82')}
 // the pier: a ramp, then a plank deck on posts with rails
 {const p=PIER,dl=p.x1-p.x0-5,dm=(p.x0+5+p.x1)/2;
  B(dl,.25,p.hw*2,dm,p.y-.13,p.z,'#8a6a46');for(let x=p.x0+5.4;x<p.x1;x+=.9)B(.08,.02,p.hw*2-.1,x,p.y,p.z,'#6e5236');
  const r=new T.BoxGeometry(5.3,.22,p.hw*2).rotateZ(Math.atan2(p.y,5)).translate(p.x0+2.6,p.y/2-.1,p.z);add(r,'#8a6a46');
  for(let x=p.x0+6;x<=p.x1;x+=4)for(const sd of[-1,1]){const h=p.y+1-(-4.5);CYL(.16,.18,h,x,-4.5+h/2,p.z+sd*(p.hw+.05),'#5a4630',7)}
  for(const sd of[-1,1])B(p.x1-p.x0-6,.1,.1,(p.x0+6+p.x1)/2,p.y+.95,p.z+sd*(p.hw+.05),'#6e5236');
  CYL(.08,.1,3.4,p.x1-.6,p.y+1.7,p.z+p.hw-.3,'#3a3e44',6);glow(p.x1-.6,p.y+3.5,p.z+p.hw-.3,3)}
 // lighthouse with red and white bands
 {const{x,z}=LH,y=hAt(x,z);for(let i=0;i<10;i++){const r0=3.1-i*.08,r1=3.1-(i+1)*.08;CYL(r1,r0,2,x,y+1+i*2,z,i%2?'#c8302a':'#f4f2ec',18)}
  CYL(3.3,3.3,.3,x,y+20.15,z,'#3a3e44',18);for(let k=0;k<16;k++){const a=k/16*Math.PI*2;CYL(.05,.05,1,x+Math.cos(a)*3.15,y+20.8,z+Math.sin(a)*3.15,'#3a3e44',4)}
  CYL(1.7,1.7,.3,x,y+20.45,z,'#2a2c30',14);add(new T.ConeGeometry(2,1.6,14).translate(x,y+23.9,z),'#c8302a');B(1.2,2.2,.3,x,y+1.1,z-3.05,'#5a3a22');
  const lm=new T.Mesh(new T.CylinderGeometry(1.4,1.4,2.4,14),new T.MeshStandardMaterial({color:'#fff6c8',emissive:'#ffe08a',emissiveIntensity:.3,transparent:true,opacity:.75}));lm.position.set(x,y+21.8,z);scene.add(lm);
  const bm=new T.MeshBasicMaterial({color:'#fff2b0',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),beam=new T.Group();beam.position.set(x,y+21.8,z);
  for(const s of[-1,1]){const c=new T.Mesh(new T.ConeGeometry(4,70,16,1,true).translate(0,-35,0).rotateZ(s*Math.PI/2),bm);beam.add(c)}scene.add(beam);
  LHB={beam,bm,lm,g:glow(x,y+21.8,z,9,'#fff0b0',false)}}
 // palm trees: curved trunk, drooping fronds, coconuts
 for(const p of palms){let px=p.x,py=p.y-.2,pz=p.z;const dx=Math.cos(p.ry),dz=Math.sin(p.ry),n=7,sl=p.h/n;
  for(let i=0;i<n;i++){const t=i/n,off=p.lean*t*t*p.h*.5;const x=p.x+dx*off,z=p.z+dz*off;CYL(.2-t*.06,.24-t*.06,sl+.05,x,py+sl/2,z,i%2?'#8a6a48':'#7a5c3e',7);py+=sl;px=x;pz=z}
  for(let k=0;k<8;k++){const a=k/8*Math.PI*2+p.ry,f=new T.ConeGeometry(.42,3.4,3).scale(1,1,.18).translate(0,1.7,0).rotateZ(-1.15-hash(k,p.x|0)*.35).rotateY(a).translate(px,py,pz);add(f,k%2?'#3e8a34':'#4fa03e')}
  for(let k=0;k<3;k++){const a=k*2.1+p.ry;add(new T.SphereGeometry(.17,6,5).translate(px+Math.cos(a)*.3,py-.25,pz+Math.sin(a)*.3),'#6a4a28')}}
 // beach umbrellas and loungers near the towns by the sea
 {const rr=rng(SEED+515);for(let k=0;k<26;k++){const z=60+rr()*(WS-120),x=coastX(z)-18-rr()*14;if(roadD(x,z)<12||Math.abs(z-PIER.z)<14||inPort(x,z,10)||palms.some(p=>dist(x,z,p.x,p.z)<3))continue;const y=hAt(x,z),c=['#e8402a','#2a8ad8','#f0c03a','#3ab06a'][k%4];
  CYL(.05,.05,2.4,x,y+1.2,z,'#e8e4da',6);add(new T.ConeGeometry(1.6,.6,10).translate(x,y+2.5,z),c);B(.7,.15,1.9,x+1.2,y+.3,z+.2,'#f4efe4',.3);B(.7,.15,1.9,x-1.2,y+.3,z-.3,c,-.2)}}
 // boats on the sand (lootable) and moored at the pier (they bob)
 const boat=(b,list)=>{const L=[],a=(g,c)=>L.push([g,c]);a(new T.BoxGeometry(1.7,.7,3.4).translate(0,.35,-.2),b.c);a(new T.ConeGeometry(.98,1.6,4).rotateY(Math.PI/4).scale(1,1,.85).rotateX(Math.PI/2).scale(1,.7,1).translate(0,.4,2.2),b.c);
  a(new T.BoxGeometry(1.5,.08,3.2).translate(0,.62,-.2),'#7a5a3a');a(new T.BoxGeometry(1.74,.1,3.44).translate(0,.72,-.2),'#f4efe4');a(new T.BoxGeometry(1.5,.08,.35).translate(0,.75,.4),'#8a6a46');a(new T.CylinderGeometry(.04,.04,2.6,5).rotateZ(1.3).translate(.2,.85,-.6),'#8a6a46');
  return L};
 for(const b of boats){const L=boat(b);if(b.fl){const m=pmesh(L);m.position.set(b.x,b.y,b.z);m.rotation.y=b.ry;scene.add(m);FBOATS.push({m,b});continue}
  for(const[g,c]of L)add(g.rotateZ(.08).rotateY(b.ry).translate(b.x,b.y+.05,b.z),c)}
 for(const m of pmeshes(P))scene.add(m)}
function updCoast(dt,nk){if(!LHB)return;const t=performance.now()/1000;LHB.beam.rotation.y=t*.6;LHB.bm.opacity=nk*.22;LHB.lm.material.emissiveIntensity=.3+nk*2.5;LHB.g.material.opacity=nk;
 for(const f of FBOATS){f.m.position.y=f.b.y+Math.sin(t*1.3+f.b.x)*.08;f.m.rotation.z=Math.sin(t*1.1+f.b.z)*.05}}

/* ---------- the mine: limestone peaks, the tunnel inside the biggest one, the yard (layout and colliders in p2.js) ---------- */
const OREI={},tunGlows=[];let tunDark=0;
// covered tunnel cells (their north-west corners), for spawning miners in the dark
const TCELLS=[];for(const[key,k]of TUN)if(k>1){const i=key%1000;TCELLS.push([i*2,(key-i)/1000*2])}
function buildMine(){
 const P=[],add=(g,c)=>P.push([g,c]),B=(w,h,d,x,y,z,c)=>add(new T.BoxGeometry(w,h,d).translate(x,y,z),c),CYL=(r0,r1,h,x,y,z,c,s=10)=>add(new T.CylinderGeometry(r0,r1,h,s).translate(x,y,z),c);
 const my=MINE.y,M=MINE,r=rng(SEED+1313);
 const sign=(t,bg,fg,w,h,x,y,z,ry,px=1024)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:txtTex(t,bg,fg,px,Math.round(px*h/w),Math.round(px*h/w*.55)),side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m};
 const roof=(cx,cz,hx,hz,y,h,c,rz,to=add)=>{const a=(rz?hx:hz)+.6,th=Math.atan2(h,a),s=Math.hypot(a,h)+.1,L=(rz?hz:hx)*2+1.2;
  for(const sd of[-1,1]){const g=rz?new T.BoxGeometry(s,.25,L).rotateZ(-sd*th).translate(cx+sd*a/2,y+h/2,cz):new T.BoxGeometry(L,.25,s).rotateX(sd*th).translate(cx,y+h/2,cz+sd*a/2);to(g,c)}};
 const RA=shRA,RB=(sh,w,h,d,x,y,z,c)=>RA(sh)(new T.BoxGeometry(w,h,d).translate(x,y,z),c),shOf=o=>SHELLS.find(q=>q.mine&&q.x==o.x&&q.z==o.z);
 const shellW=(sh,c,fl)=>{const y=my;for(const w of sh.segs)B(w.hx*2,sh.H,w.hz*2,w.x,y+sh.H/2,w.z,c);for(const g of sh.gaps)if(g.dh<sh.H)B(g.hx*2,sh.H-g.dh,g.hz*2,g.x,y+(sh.H+g.dh)/2,g.z,c);if(fl)B(sh.hx*2-.2,.06,sh.hz*2-.2,sh.x,y+.05,sh.z,fl)};
 // a quad from (ax,az) to (bx,bz) between heights ya0..ya1 at a and yb0..yb1 at b, its front towards (nx,nz) (nx,nz=0,±1 or ±1,0; ny for floors/ceilings)
 const quad=(pts,nx,ny,nz,c)=>{const g=new T.BufferGeometry(),p=pts;
  const ux=p[1][0]-p[0][0],uy=p[1][1]-p[0][1],uz=p[1][2]-p[0][2],vx=p[2][0]-p[0][0],vy=p[2][1]-p[0][1],vz=p[2][2]-p[0][2],cx=uy*vz-uz*vy,cy=uz*vx-ux*vz,cz=ux*vy-uy*vx;
  const o=cx*nx+cy*ny+cz*nz<0?[0,2,1,1,2,3]:[0,1,2,2,1,3],a=[];for(const i of o)a.push(...p[i]);
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(a),3));g.computeVertexNormals();add(g,c)};
 const wall=(ax,az,bx,bz,ya0,ya1,yb0,yb1,nx,nz,c)=>quad([[ax,ya0,az],[bx,yb0,bz],[ax,ya1,az],[bx,yb1,bz]],nx,0,nz,c);
 const HY=(x,z)=>my-.35+hillH(x,z);   // the rock surface, as the peaks' mesh has it

 /* ===== the peaks: one height grid with 2 m cells; the open cutting at the tunnel mouth is left out ===== */
 {const X0=24,Z0=1566,NX=84,NZ=105,W=NX+1,hv=new Float32Array(W*(NZ+1));
  for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++)hv[j*W+i]=hillH(X0+i*2,Z0+j*2);
  const lime=new T.Color('#a7a294'),lime2=new T.Color('#837e72'),wet=new T.Color('#57544c'),moss=new T.Color('#66764a'),grs=new T.Color('#4f7c34'),grs2=new T.Color('#345a28'),scr=new T.Color('#86806f'),c=new T.Color(),VC=new Map();
  const vc=(i,j)=>{const k=j*W+i;if(VC.has(k))return VC.get(k);const h=hv[k],x=X0+i*2,z=Z0+j*2,gx=(hv[j*W+Math.min(NX,i+1)]-hv[j*W+Math.max(0,i-1)])/4,gz=(hv[Math.min(NZ,j+1)*W+i]-hv[Math.max(0,j-1)*W+i])/4,s=Math.hypot(gx,gz);
   c.copy(lime).lerp(lime2,vnoise(x*1.6,z*1.6,4));if(vnoise(x*2.2+40,z*2.2,3)>.66)c.lerp(wet,.6);c.lerp(moss,smooth(.55,.75,vnoise(x*.7+90,z*.7+h*.4,8))*.45);
   if(h>2.5&&s<1.1)c.lerp(vnoise(x,z,11)>.48?grs:grs2,smooth(1.1,.45,s)*(.75+.25*vnoise(x+9,z,5)));
   if(h<2.2)c.lerp(scr,smooth(2.2,.4,h)*.75);
   const v=[x,my-.35+h,z,c.r,c.g,c.b];VC.set(k,v);return v};
  const pos=[],col=[];
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=hv[j*W+i],b=hv[j*W+i+1],d=hv[(j+1)*W+i],e=hv[(j+1)*W+i+1];if(a<=0&&b<=0&&d<=0&&e<=0)continue;
   if(tunK(X0+i*2+1,Z0+j*2+1)==1)continue;
   const v00=vc(i,j),v10=vc(i+1,j),v01=vc(i,j+1),v11=vc(i+1,j+1);for(const v of[v00,v01,v10,v10,v01,v11]){pos.push(v[0],v[1],v[2]);col.push(v[3],v[4],v[5])}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(col),3));g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true}));m.castShadow=true;m.receiveShadow=true;scene.add(m);
  // trees on the gentler tops
  const spots=[];for(let k=0;k<900&&spots.length<46;k++){const x=X0+4+r()*(NX*2-8),z=Z0+4+r()*(NZ*2-8),h=hillH(x,z),s=Math.hypot(hillH(x+1.5,z)-hillH(x-1.5,z),hillH(x,z+1.5)-hillH(x,z-1.5))/3;
   if(h>7&&s<.55&&!spots.some(p=>dist(x,z,p[0],p[1])<6))spots.push([x,z,my-.5+h])}
  const pines=spots.filter((p,i)=>i%3!=0),broad=spots.filter((p,i)=>i%3==0),IP=new Inst('pine_yellow',pines.length,{scale:1.2,cull:1e9}),IB=new Inst('tree_B',broad.length,{scale:5.5,cull:1e9,mat:s=>windMat(s,.035,1)});
  pines.forEach((p,i)=>IP.set(i,p[0],p[2],p[1],r()*6.28,.8+r()*.5));broad.forEach((p,i)=>IB.set(i,p[0],p[2],p[1],r()*6.28,.7+r()*.4))}

 /* ===== the tunnel: walls, roof, floor, timber sets, lamps ===== */
 const rk=['#6d675b','#625d52','#58534a','#736c5f'],RF=[];
 for(const[key,k]of TUN){const i=key%1000,j=(key-i)/1000,x=i*2,z=j*2;
  quad([[x,my+.09,z],[x+2,my+.09,z],[x,my+.09,z+2],[x+2,my+.09,z+2]],0,1,0,k>1?'#4b463e':'#6a6458');
  if(k>1)quad([[x,my+k,z],[x+2,my+k,z],[x,my+k,z+2],[x+2,my+k,z+2]],0,-1,0,'#3c3832');
  for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const nk=TUN.get((j+dj)*1000+i+di)||0,c=rk[(i*3+j*5+di+dj*2&3)];
   // the ends of this cell's edge on that side
   const[ax,az,bx,bz]=di>0?[x+2,z,x+2,z+2]:di<0?[x,z,x,z+2]:dj>0?[x,z+2,x+2,z+2]:[x,z,x+2,z];
   if(!nk){if(k==1&&di==1)continue;   // the mouth
    if(k>1)wall(ax,az,bx,bz,my,my+k,my,my+k,-di,-dj,c);
    else{const ya=HY(ax,az),yb=HY(bx,bz);if(ya>my+.05||yb>my+.05){wall(ax,az,bx,bz,my,Math.max(my,ya),my,Math.max(my,yb),-di,-dj,c);RF.push([ax,az,bx,bz,my,ya,yb,-di,-dj])}}}
   else if(k>1&&nk==1){wall(ax,az,bx,bz,my+k,HY(ax,az),my+k,HY(bx,bz),di,dj,'#7d786c');RF.push([ax,az,bx,bz,my+k,HY(ax,az),HY(bx,bz),di,dj])}   // rock face above the portal
   else if(k>1&&nk>1&&nk<k)wall(ax,az,bx,bz,my+nk,my+k,my+nk,my+k,-di,-dj,c)}}           // a step in the roof
 // break up the cutting's sheer faces: blocky rock lumps set into them, moss and ferns along the top edge
 for(const[ax,az,bx,bz,y0,ya,yb,nx,nz]of RF){const portal=y0>my+.5;
  for(const t of[.25,.75]){const x=ax+(bx-ax)*t,z=az+(bz-az)*t,top=ya+(yb-ya)*t;
   for(let y=y0+.5;y<top-.2;y+=(portal?1.7:1.15)+r()*.6){const sz=.55+r()*.65;if(portal&&(y-sz*.6<y0||r()<.3))continue;const g=new T.DodecahedronGeometry(sz,0);g.rotateY(r()*6.28).scale(nx?.5:1.2,.6+r()*.4,nx?1.2:.5)
    const out=sz*(.15+r()*.25),c=top-y<1.3&&r()<.6?'#6f8050':r()<.3?rk[r()*4|0]:['#8e9188','#979a91','#83867d','#7c7f77'][r()*4|0];add(g.translate(x+nx*out+(r()-.5)*.5*nz,y,z+nz*out+(r()-.5)*.5*nx),c)}
   add(new T.DodecahedronGeometry(.6+r()*.4,0).scale(1.3,.5,1.3).translate(x+nx*.2,top-.1,z+nz*.2),r()<.5?'#4f6a36':'#5f7a40')}}
 // timber sets: posts at the walls with a cap across, every 4 m; lamps hang from every second cap
 const wood='#6f5034',wood2='#5a3f28',lamps=[];
 for(let x=116;x<156;x+=4){const ty=my+4.4;for(const z of[1676.22,1683.78])B(.34,4.4,.34,x,my+2.2,z,wood);B(.4,.38,8,x,ty-.2,1680,wood2);if(x%8==0)lamps.push([x,ty-.55,1680])}
 for(let z=1686;z<1712;z+=4){const ty=my+4;for(const x of[128.22,135.78])B(.34,4,.34,x,my+2,z,wood);B(8,.38,.4,132,ty-.2,z,wood2);if(z%8==6)lamps.push([132,ty-.55,z])}
 for(let z=1640;z<1664;z+=4){const ty=my+4;for(const x of[98.22,105.78])B(.34,4,.34,x,my+2,z,wood);B(8,.38,.4,102,ty-.2,z,wood2);if(z%8==0)lamps.push([102,ty-.55,z])}
 for(const[x,z]of[[90,1672],[90,1690],[106,1672],[106,1690]])lamps.push([x,my+6-.6,z]);
 // the portal: a heavy frame and its board; the cutting's walls stay bare rock
 for(const z of[1676.45,1683.55])B(.7,5.1,.7,156.4,my+2.55,z,wood2);B(.9,.9,9.4,156.4,my+5.1,1680,wood2);for(const s of[-1,1])add(new T.BoxGeometry(.3,2.2,.3).rotateX(s*.7).translate(156.6,my+4.2,1680+s*3.1),wood);
 sign('HẦM MỎ SỐ 1','#2a2622','#ffd23a',5,1.1,156.95,my+6.2,1680,Math.PI/2,768);
 sign('NGUY HIỂM · ĐÁ LỞ','#f2c81e','#1a1a1a',3.4,.8,166.8,my+2.2,1671.2,Math.PI/2,768);for(const dz of[-1.3,1.3])B(.1,2.6,.1,166.68,my+1.3,1671.2+dz,'#4a4e54');
 // chamber: two rock pillars left standing, rubble in the corners
 for(const z of[1671,1689]){add(new T.CylinderGeometry(1.5,1.85,6,7).translate(98,my+3,z),'#6a645a');add(new T.CylinderGeometry(1.95,1.95,.4,7).translate(98,my+.2,z),'#57524a')}
 for(const[x,z,s]of[[84.5,1666.5,1.4],[112,1696,1.2],[84.5,1696,1],[112,1666.5,1.1],[104.5,1640.5,.8]])add(new T.DodecahedronGeometry(s,0).scale(1.4,.55,1.2).translate(x,my+.25,z),'#5a554c');
 // lamps: a bulb, a glow that shows day and night, and a light from the pool while you are near
 const BULB=new T.MeshBasicMaterial({color:'#ffe2a0'}),bulbG=new T.SphereGeometry(.13,8,6);
 for(const[x,y,z]of lamps){const b=new T.Mesh(bulbG,BULB);b.position.set(x,y,z);scene.add(b);B(.04,.4,.04,x,y+.25,z,'#1a1a1a');
  const sp=new T.Sprite(new T.SpriteMaterial({map:GLOWT,color:'#ffd59a',blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.8}));sp.position.set(x,y,z);sp.scale.set(2.4,2.4,1);scene.add(sp);tunGlows.push(sp);lampSrc.push({x,y:y-.2,z,c:'#ffc880',tun:1})}
 // cable along the roof
 B(40,.05,.05,136,my+4.32,1678.4,'#1c1c1c');B(.05,.05,24,129.6,my+3.92,1698,'#1c1c1c');B(.05,.05,24,99.6,my+3.92,1651,'#1c1c1c');
 // rails from the chamber out across the yard to a buffer stop
 {const[x0,x1]=ML.rail,ry=my+.24;for(const z of[1679.42,1680.58])B(x1-x0,.12,.09,(x0+x1)/2,ry,z,'#5a5450');for(let x=x0+.4;x<x1;x+=1.15)B(.24,.09,1.7,x,my+.13,1680,'#4a3a2a');
  B(.7,.9,2,x1+.6,my+.45,1680,'#6a4a2e');B(.72,.2,2.02,x1+.6,my+.75,1680,'#c8302a')}
 // mine carts
 for(const[x,z]of ML.carts){const y=my+.24;add(new T.CylinderGeometry(1.15,.85,1,4,1).rotateY(Math.PI/4).scale(1,1,.62).translate(x,y+.95,z),'#4a4e52');B(1.72,.08,1.06,x,y+1.44,z,'#3a3d40');
  for(const dx of[-.55,.55])for(const s of[-1,1])add(new T.CylinderGeometry(.26,.26,.12,10).rotateX(Math.PI/2).translate(x+dx,y+.3,z+s*.58),'#2a2a2c');
  if((x+z)%3<2)add(new T.DodecahedronGeometry(.62,0).scale(1.25,.42,.75).translate(x,y+1.42,z),x<150?'#3a3632':'#7a4a32')}
 // ore veins: rock lumps flecked with iron or gold, one instanced mesh per kind
 for(const k of['iron','gold']){const g=new T.IcosahedronGeometry(1,1).toNonIndexed(),p=g.attributes.position,n=p.count,cl=new Float32Array(n*3),c=new T.Color(),base=new T.Color('#5a554c'),fl=new T.Color(k=='gold'?'#f0c83a':'#b4582c'),fl2=new T.Color(k=='gold'?'#fff0a0':'#d47a40');
  for(let i=0;i<n;i+=3){c.copy(base).multiplyScalar(.85+r()*.3);if(r()<(k=='gold'?.3:.36))c.copy(r()<.5?fl:fl2);for(let q=0;q<3;q++)cl.set([c.r,c.g,c.b],(i+q)*3)}
  // a lumpy shape: push each corner in or out by a fixed amount per direction (the same for faces that share it)
  for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.78+hash(Math.round(x*50)+200,Math.round(y*50)*31+Math.round(z*50))*.42;p.setXYZ(i,x*f*1.15,y*f*.85,z*f)}
  g.setAttribute('color',new T.BufferAttribute(cl,3));g.computeVertexNormals();
  const L=ML.ore.filter(o=>o.k==k);OREI[k]=new Inst([{geo:g,mat:new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:k=='gold'?.35:.15,flatShading:true})}],L.length,{cull:150});
  L.forEach((o,i)=>{o.i=i;refresh(o)})}

 /* ===== the yard ===== */
 // gravel ground: a painted texture (about 22 cm a pixel) with haul roads and their wheel ruts, puddles, coal dust, rust, oil stains
 {const W=M.x1-M.x0,H=M.z1-M.z0,S=1024,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d'),X=x=>(x-M.x0)/W*S,Z=z=>(z-M.z0)/H*S,k=S/W;
  g.fillStyle='#6c675a';g.fillRect(0,0,S,S);
  for(let i=0;i<900;i++){const x=r()*S,z=r()*S,R=(2+r()*9)*k,gr=g.createRadialGradient(x,z,0,x,z,R),c=['104,99,86','96,91,80','114,108,94','90,85,75'][r()*4|0];gr.addColorStop(0,'rgba('+c+',.45)');gr.addColorStop(1,'rgba('+c+',0)');g.fillStyle=gr;g.fillRect(x-R,z-R,2*R,2*R)}
  g.globalAlpha=.5;for(let i=0;i<90000;i++){const v=r();g.fillStyle=v<.45?'#5e594d':v<.85?'#797366':'#4e4a42';g.fillRect(r()*S,r()*S,1,1)}g.globalAlpha=1;
  const spot=(x,z,R,c,a)=>{const gr=g.createRadialGradient(X(x),Z(z),0,X(x),Z(z),R*k);gr.addColorStop(0,'rgba('+c+','+a+')');gr.addColorStop(1,'rgba('+c+',0)');g.fillStyle=gr;g.beginPath();g.arc(X(x),Z(z),R*k,0,6.283);g.fill()};
  spot(ML.piles[0][0],ML.piles[0][1],20,'40,40,42',.85);spot(ML.piles[1][0],ML.piles[1][1],16,'132,82,52',.7);spot(ML.piles[2][0],ML.piles[2][1],14,'160,154,140',.6);spot(ML.exc.x,ML.exc.z,9,'48,47,46',.5);
  // haul roads: compacted lighter track, two pairs of ruts, wet ruts darker
  const roads=[[[266,1690],[222,1690],[150,1690]],[[222,1690],[222,1652],[204,1626]],[[222,1652],[240,1646]],[[222,1652],[222,1600],[236,1598]],[[204,1626],[160,1584],[134,1566],[80,1560]],[[222,1690],[222,1728],[200,1730]],[[222,1728],[238,1734]]];
  const path=(pts,w,col)=>{g.strokeStyle=col;g.lineWidth=w*k;g.lineCap=g.lineJoin='round';g.beginPath();pts.forEach(([x,z],i)=>i?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));g.stroke()};
  const off=(pts,d)=>pts.map(([x,z],i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;return[x-dz/L*d,z+dx/L*d]});
  for(const R of roads){path(R,7.5,'rgba(128,118,98,.55)');path(R,5.2,'rgba(140,130,108,.5)')}
  for(const R of roads)for(const d of[-2.1,-.5,.5,2.1]){path(off(R,d),.45,'rgba(62,57,48,.6)');path(off(R,d+.12),.18,'rgba(40,37,32,.45)')}
  // the rail bed: ballast darker along the track
  g.fillStyle='rgba(70,64,56,.6)';g.fillRect(X(ML.rail[0]),Z(M.gz-2.2),X(ML.rail[1])-X(ML.rail[0]),4.4*k);
  // oil stains by the trucks and the generator, puddles in the ruts (the water itself is a mesh)
  for(const[x,z,R]of[[ML.dump.x,ML.dump.z-2,2.2],[ML.dump.x+.5,ML.dump.z+2,1.4],[228,1604,1.8],[222,1722,2],[ML.exc.x+1,ML.exc.z,1.6],[150,1574,1.5]])spot(x,z,R,'22,20,18',.75);
  const PUD=[[222,1672,2.2,1.1],[223.5,1661,1.6,.8],[205,1690,2.4,1],[176,1691,1.8,.9],[222,1712,1.5,.9],[214,1641,1.7,.8],[160,1586,2,1],[252,1690,1.4,.7]];
  for(const[x,z,a,b2]of PUD){g.fillStyle='rgba(66,61,52,.55)';g.beginPath();g.ellipse(X(x),Z(z),(a+.9)*k,(b2+.7)*k,0,0,6.283);g.fill();g.fillStyle='rgba(54,50,43,.7)';g.beginPath();g.ellipse(X(x),Z(z),(a+.35)*k,(b2+.3)*k,0,0,6.283);g.fill()}
  const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
  const gg=new T.PlaneGeometry(W,H).rotateX(-Math.PI/2).translate((M.x0+M.x1)/2,my+.06,(M.z0+M.z1)/2);
  const m=new T.Mesh(gg,new T.MeshStandardMaterial({map:tx,roughness:.97}));m.receiveShadow=true;scene.add(m);
  const wm=new T.MeshStandardMaterial({color:'#4a4a42',roughness:.12,metalness:.1,transparent:true,opacity:.78});
  for(const[x,z,a,b2]of PUD){const sh=new T.Shape();for(let i=0;i<=24;i++){const t=i/24*6.283,R=.8+r()*.3+.12*Math.sin(t*3+x);i?sh.lineTo(Math.cos(t)*R,Math.sin(t)*R):sh.moveTo(Math.cos(t)*R,Math.sin(t)*R)}const q=new T.Mesh(new T.ShapeGeometry(sh).rotateX(-Math.PI/2),wm);q.scale.set(a,1,b2);q.position.set(x,my+.075,z);q.receiveShadow=true;scene.add(q)}}
 // fence: posts, rails, chain-link panels, a strand of barbed wire; left out where the rock is the wall
 {const pan=[],cv=document.createElement('canvas');cv.width=cv.height=64;const cg=cv.getContext('2d');cg.strokeStyle='rgba(190,196,200,.95)';cg.lineWidth=2.2;
  for(let k=-64;k<128;k+=16){cg.beginPath();cg.moveTo(k,0);cg.lineTo(k+64,64);cg.moveTo(k+64,0);cg.lineTo(k,64);cg.stroke()}
  const tx=new T.CanvasTexture(cv);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.colorSpace=T.SRGBColorSpace;
  const run=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/3),ux=(x1-x0)/L,uz=(z1-z0)/L;
   for(let i=0;i<n;i++){const xa=x0+ux*i*3,za=z0+uz*i*3,xb=xa+ux*3,zb=za+uz*3,xm=(xa+xb)/2,zm=(za+zb)/2;if(hillH(xm,zm)>.5)continue;
    B(.1,2.5,.1,xa,my+1.25,za,'#7a8086');add(new T.BoxGeometry(ux?3:.06,.06,uz?3:.06).translate(xm,my+2.42,zm),'#7a8086');
    for(let s=0;s<3;s++)add(new T.BoxGeometry(ux?3:.02,.02,uz?3:.02).translate(xm,my+2.62+s*.14,zm),'#55585c');
    const pg=new T.PlaneGeometry(3,2.3);const uv=pg.attributes.uv;for(let q=0;q<uv.count;q++)uv.setXY(q,uv.getX(q)*3/1.1,uv.getY(q)*2.3/1.1);pg.rotateY(ux?0:Math.PI/2).translate(xm,my+1.2,zm);pan.push(pg)}};
  run(M.x0,M.z0,M.x1,M.z0);run(M.x0,M.z1,M.x1,M.z1);run(M.x0,M.z0,M.x0,M.z1);run(M.x1,M.z0,M.x1,M.gz-9);run(M.x1,M.gz+9,M.x1,M.z1);
  const pm=new T.Mesh(mergeGeometries(pan),new T.MeshStandardMaterial({map:tx,transparent:true,alphaTest:.4,side:T.DoubleSide,roughness:.6,metalness:.3}));pm.castShadow=true;scene.add(pm)}
 // gate
 {const x=M.x1,z=M.gz;for(const dz of[-9,9]){B(1.2,5.2,1.2,x,my+2.6,z+dz,'#8a8a84');B(1.4,.3,1.4,x,my+5.3,z+dz,'#6a6a64')}B(.5,.7,19.2,x,my+5,z,'#3a3e44');
  sign('KHU HẦM MỎ · CẤM PHẬN SỰ','#2a2622','#ffd23a',13,1.3,x+.28,my+4,z,Math.PI/2);
  for(let k=0;k<5;k++)B(.08,2.2,.08,x-1.2,my+1.1,z-9.8-k*1.9,'#5a5e62');B(.1,.1,8.4,x-1.2,my+2.2,z-13.6,'#5a5e62');B(.1,.1,8.4,x-1.2,my+.3,z-13.6,'#5a5e62')}
 // headframe over the shaft, struts and cables to the hoist house
 {const{x,z}=ML.head,H=20,st='#8a4630',st2='#6e3826';
  for(const dx of[-3,3])for(const dz of[-3,3])B(.45,H,.45,x+dx,my+H/2,z+dz,st);
  for(let y=4;y<=H;y+=4){for(const s of[-3,3]){B(6.4,.28,.28,x,my+y,z+s,st2);B(.28,.28,6.4,x+s,my+y,z,st2)}
   for(const s of[-3,3]){add(new T.BoxGeometry(.16,5.6,.16).rotateZ(.79).translate(x,my+y-2,z+s),st2);add(new T.BoxGeometry(.16,5.6,.16).rotateX(.79).translate(x+s,my+y-2,z),st2)}}
  B(7.6,.35,7.6,x,my+H+.18,z,'#4a4e52');for(const dx of[-3.6,3.6])B(.08,1.1,7.6,x+dx,my+H+.9,z,'#9a9a94');
  for(const dz of[-1.3,1.3]){add(new T.TorusGeometry(2.1,.17,6,26).translate(x,my+H+2.6,z+dz),'#3a3e44');add(new T.CylinderGeometry(.3,.3,.5,10).rotateX(Math.PI/2).translate(x,my+H+2.6,z+dz),'#2a2c30');
   for(let k=0;k<6;k++)add(new T.BoxGeometry(.1,4.1,.1).rotateZ(k*Math.PI/6).translate(x,my+H+2.6,z+dz),'#3a3e44')}
  for(const dz of[-1.2,1.2])B(.4,2.9,.4,x,my+H+1.4,z+dz*2.4,st2);
  for(const dz of[-3,3]){const L=Math.hypot(15,H-1),a=Math.atan2(15,H-1);add(new T.BoxGeometry(.5,L,.5).rotateZ(a).translate(x+3+7.5,my+(H-1)/2,z+dz),st)}
  for(const dz of[-1.3,1.3]){const ax=x+.5,ay=my+H+4.7,bx=ML.hoist.x-6,by=my+5.2,L=Math.hypot(bx-ax,by-ay);add(new T.CylinderGeometry(.04,.04,L,4).rotateZ(Math.PI/2-Math.atan2(ay-by,bx-ax)).translate((ax+bx)/2,(ay+by)/2,z+dz),'#1e1e20')}
  B(9,.4,9,x,my+.2,z,'#9a968c');B(3.8,.03,3.8,x,my+.41,z,'#0c0c0c');B(2.3,2.6,2.3,x,my+1.7,z,'#5e646a');B(2.4,.12,2.4,x,my+3.05,z,'#3a3e44');
  for(const s of[-1,1]){B(4.4,.06,.06,x,my+1.4,z+s*2.2,'#e8c23a');B(.06,.06,4.4,x+s*2.2,my+1.4,z,'#e8c23a')}}
 // hoist house, office, shed, powder magazine
 {const o=ML.hoist,sh=shOf(o);shellW(sh,'#8f4b37','#6a625a');roof(o.x,o.z,o.hx,o.hz,my+o.h,2.4,'#4e3a30',false,RA(sh));
  for(const dz of[-2.5,2.5])B(.08,1.4,1.8,o.x-o.hx-.03,my+3.6,o.z+dz,'#2a3a4a');for(const sd of[-1,1])B(.2,3.2,.2,o.x+o.hx+.03,my+1.6,o.z+sd*1.3,'#3a2e26');B(.2,.2,2.8,o.x+o.hx+.03,my+3.15,o.z,'#3a2e26');
  B(3.2,.5,4.4,o.x-1.5,my+.25,o.z,'#4a4e52');add(new T.CylinderGeometry(1,1,3.4,16).rotateX(Math.PI/2).translate(o.x-1.5,my+1.55,o.z),'#5a3a2a');for(const dz of[-1.75,1.75])add(new T.CylinderGeometry(1.25,1.25,.12,16).rotateX(Math.PI/2).translate(o.x-1.5,my+1.55,o.z+dz),'#3a3e44');
  B(.9,.9,.9,o.x+1.2,my+.45,o.z-3.6,'#2f5a8a');B(.3,1.3,.1,o.x+1.2,my+1.3,o.z-4.6,'#c8402e');
  sign('NHÀ TỜI','#2a2622','#fff',4,.9,o.x-o.hx-.1,my+5.3,o.z,-Math.PI/2,512)}
 {const o=ML.office,sh=shOf(o);shellW(sh,'#d9d1bc','#a8a090');for(const sd of[-1,1]){B(o.hx*2+.08,.5,.05,o.x,my+o.h-.6,o.z+sd*(o.hz+.03),'#2a6a9a');B(.05,.5,o.hz*2+.08,o.x+sd*(o.hx+.03),my+o.h-.6,o.z,'#2a6a9a')}RB(sh,o.hx*2+.7,.3,o.hz*2+.7,o.x,my+o.h+.15,o.z,'#6a6e72');
  for(let x=o.x-o.hx+2;x<o.x+o.hx-1;x+=3)if(Math.abs(x-o.x-3)>1.8)B(1.6,1.2,.08,x,my+2.3,o.z-o.hz-.03,'#2a3a4a');
  for(const sd of[-1,1])B(.12,2.42,.12,o.x+3+sd*.76,my+1.21,o.z-o.hz-.03,'#4a3a2a');B(1.64,.12,.12,o.x+3,my+2.36,o.z-o.hz-.03,'#4a3a2a');B(.05,2.25,1.3,o.x+2.32,my+1.15,o.z-o.hz+.95,'#4a3a2a');
  B(2.2,.08,.9,o.x-5,my+.76,o.z-1.6,'#8a6a46');for(const a of[-1,1])for(const c of[-1,1])B(.06,.74,.06,o.x-5+a*1,my+.37,o.z-1.6+c*.38,'#5a4a36');for(const a of[-1,1])B(.45,.45,.45,o.x-5+a*.6,my+.23,o.z-.8,'#3a3e44');
  sign('VĂN PHÒNG MỎ','#2a6a9a','#fff',5.5,.9,o.x,my+o.h+.9,o.z-o.hz-.25,Math.PI,768);
  for(const dx of[-3.5,1]){const x=o.x+dx,z=o.z+o.hz-.75;B(1.7,1.9,.55,x,my+.95,z,'#7d8a94');for(const s of[-.42,0,.42])B(.02,1.6,.02,x+s,my+1,z-.28,'#55606a')}
  {const x=o.x-6,z=o.z+o.hz-.55;B(.9,1.1,.35,x,my+1.3,z,'#f2f2ee');B(.5,.14,.02,x,my+1.4,z-.18,'#d02a2a');B(.14,.5,.02,x,my+1.4,z-.18,'#d02a2a')}}
 {const o=ML.shed,sh=shOf(o);shellW(sh,'#6f7f8b','#7a776e');for(let x=o.x-o.hx+.75;x<o.x+o.hx;x+=1.5)for(const sd of[-1,1])if(!(sd<0&&Math.abs(x-o.x)<3.7))B(.14,o.h-.3,.1,x,my+o.h/2,o.z+sd*(o.hz+.05),'#63727d');
  roof(o.x,o.z,o.hx,o.hz,my+o.h,2.6,'#4f5f6a',false,RA(sh));for(const sd of[-1,1])B(.25,5.4,.22,o.x+sd*3.6,my+2.7,o.z-o.hz-.05,'#e8b830');B(7.45,.25,.22,o.x,my+5.45,o.z-o.hz-.05,'#e8b830');B(7,.5,.5,o.x,my+5.75,o.z-o.hz+.35,'#2e3338');
  B(1.1,2.2,8,o.x-o.hx+.9,my+1.1,o.z+1,'#6a5a40');for(const h of[.5,1.25,2])for(let dz=-3.2;dz<4;dz+=1.6)B(.8,.45,1.1,o.x-o.hx+.9,my+h+.25,o.z+1+dz,['#8a6a46','#b0a080','#5a6a7a','#9a3a2e'][r()*4|0]);
  for(const[dx,dz]of[[-.6,-.8],[.6,-.8],[-.6,.8],[.6,.8]])B(1.15,1.25,1.5,o.x+5.5+dx,my+.63,o.z+3+dz,'#8a6a3a');sign('NHÀ KHO','#2a2622','#fff',4,.9,o.x,my+6,o.z-o.hz-.13,Math.PI,512);
  for(const dx of[-5,1]){const x=o.x+dx,z=o.z+o.hz-.8;B(1.15,.72,.62,x,my+.36,z,'#b83a2a');B(1.17,.08,.64,x,my+.74,z,'#2a2a2c')}
  for(const[dx,c]of[[-8,'#2f5a8a'],[-7.2,'#b8402a'],[-7.6,'#2f5a8a']])CYL(.3,.3,.9,o.x+dx,my+.45,o.z-o.hz-1.6-(dx+8)*1.2,c,12)}
 {const o=ML.mag,sh=shOf(o);shellW(sh,'#a5a197','#8a867c');RA(sh)(new T.CylinderGeometry(o.hz+.6,o.hz+.6,o.hx*2+1,12,1,false,0,Math.PI).rotateZ(Math.PI/2).rotateX(-Math.PI/2).scale(1,.45,1).translate(o.x,my+o.h,o.z),'#5f6e3e');
  for(const sd of[-1,1])B(.14,2.2,.14,o.x-1.6+sd*.77,my+1.1,o.z+o.hz+.04,'#5a5e62');B(1.68,.14,.14,o.x-1.6,my+2.14,o.z+o.hz+.04,'#5a5e62');B(.06,2.05,1.35,o.x-2.36,my+1.03,o.z+o.hz+.75,'#5a5e62');
  for(const[dx,dz,k]of[[-.6,-.45,0],[.6,-.45,0],[-.6,.45,0],[.6,.45,0],[0,0,1]]){const y=my+(k?1.42:.35);B(1.1,.7,.8,o.x+2.3+dx,y,o.z-1.6+(k?0:dz),'#8a6a3a');B(1.12,.12,.82,o.x+2.3+dx,y+.1,o.z-1.6+(k?0:dz),'#c8302a')}sign('KHO THUỐC NỔ · CẤM LỬA','#c8302a','#fff',4.6,.7,o.x+1.5,my+2.2,o.z+o.hz+.08,0,768);
  {const x=o.x+1.4,z=o.z+.6;B(.9,.6,.6,x,my+.3,z,'#8a6a3a');B(.92,.12,.62,x,my+.45,z,'#c8302a')}}
 // ore bin over the rails
 {const{x,z}=ML.bin;for(const dx of[-3.6,3.6])for(const dz of[-3.2,3.2])B(.5,6.2,.5,x+dx,my+3.1,z+dz,wood2);B(8.4,3.4,7.6,x,my+7.9,z,'#6e4f33');for(let k=-3.6;k<=3.6;k+=1.2)B(.12,3.3,7.7,x+k,my+7.9,z,'#5c4129');
  add(new T.CylinderGeometry(4.6,.9,2.4,4).rotateY(Math.PI/4).scale(1,1,.9).translate(x,my+5.1,z),'#5c4129');B(1.2,.12,2.2,x,my+3.75,z,'#4a4e52');
  for(const dx of[-3.6,3.6])for(const s of[-1,1])add(new T.BoxGeometry(.16,8.9,.16).rotateX(s*.8).translate(x+dx,my+3.1,z),wood)}
 // excavator at the coal heap, dump truck by the bin
 {const{x,z}=ML.exc,y=my,yl='#e8b52a';for(const s of[-1,1]){B(5.2,1,.9,x,y+.5,z+s*1.45,'#2a2a2c');for(let k=-2;k<=2;k++)add(new T.CylinderGeometry(.42,.42,.92,10).rotateX(Math.PI/2).translate(x+k*1.05,y+.5,z+s*1.45),'#3a3a3c')}
  B(1.8,.5,1.8,x,y+1.25,z,'#3a3a3c');B(4.2,1.4,3,x+.4,y+2.2,z,yl);B(1.7,1.6,1.4,x-.9,y+3.6,z-.75,yl);B(1.72,1,1.42,x-.9,y+3.8,z-.75,'#2a3a4a');B(1.6,1.6,3,x+2.4,y+2.5,z,'#c89a22');
  const seg=(ax,ay,bx,by,w,c)=>{const L=Math.hypot(bx-ax,by-ay);add(new T.BoxGeometry(L,w,w*.9).rotateZ(Math.atan2(by-ay,bx-ax)).translate((ax+bx)/2,(ay+by)/2,z+.4),c)};
  seg(x-1,y+2.7,x-5.6,y+6.2,.7,yl);seg(x-5.6,y+6.2,x-8.4,y+2.4,.55,yl);B(1.4,1,1.5,x-8.7,y+1.9,z+.4,'#5a5a5c')}
 {const{x,z}=ML.dump,y=my,yl='#e0a82a';B(3,1.1,9.4,x,y+1.55,z,'#3a3a3c');B(3.2,2.4,2.4,x,y+3,z-3.4,yl);B(3.22,1,2.42,x,y+3.5,z-3.4,'#2a3a4a');
  add(new T.BoxGeometry(3.4,1.8,6.2).rotateX(-.12).translate(x,y+3.25,z+1.4),'#c8901e');add(new T.BoxGeometry(3,1.2,5.6).rotateX(-.12).translate(x,y+3.8,z+1.3),'#3a3632');
  for(const dz of[-3.4,.4,2.8])for(const s of[-1,1])add(new T.CylinderGeometry(1.05,1.05,.8,14).rotateZ(Math.PI/2).translate(x+s*1.55,y+1.05,z+dz),'#1e1e20')}
 // heaps: coal, iron ore, gravel; stockpiles with concave flanks, a ragged foot, and a face dug out where the excavator works
 for(const[x,z,rr,h,k]of ML.piles){const g=new T.CylinderGeometry(rr*.1,rr,h,36,7).translate(0,h/2,0),p=g.attributes.position,ea=Math.atan2(ML.exc.z-z,ML.exc.x-x);
  for(let i=0;i<p.count;i++){const px=p.getX(i),py=p.getY(i),pz=p.getZ(i),t=py/h,a=Math.atan2(pz,px);let f=1-.14*Math.sin(Math.PI*t);
   if(py>.02&&py<h-.02)f*=1+(vnoise(x+px*1.1,z+pz*1.1,3)-.5)*.42+(vnoise(x+px*.4,z+pz*.4,9)-.5)*.25;
   if(k=='coal'){const d=Math.abs(Math.atan2(Math.sin(a-ea),Math.cos(a-ea)));if(d<.7)f*=1-.32*(1-d/.7)*Math.sin(Math.PI*Math.min(1,t*1.3))}
   p.setXYZ(i,px*f*(k=='coal'?1.3:1.1),py*(1+(py<h-.02?(vnoise(x+px,z+pz,2)-.5)*.12:0)),pz*f)}
  g.translate(x,my,z);add(g,k=='coal'?'#26282c':k=='iron'?'#8a5236':'#a09a8c');
  for(let i=0;i<14;i++){const a=r()*6.28,d=rr*(.85+r()*.45);add(new T.DodecahedronGeometry(.25+r()*.4,0).translate(x+Math.cos(a)*d*(k=='coal'?1.3:1.1),my+.12,z+Math.sin(a)*d),k=='coal'?'#202226':k=='iron'?'#7a4a30':'#8e887a')}}
 // timber props stacked by the mouth (the crates beside them are the loot)
 for(const[x,z]of[[170,1670],[170,1691]]){for(let k=0;k<6;k++)add(new T.CylinderGeometry(.18,.18,3.2,8).rotateX(Math.PI/2).translate(x+1.4+(k%3)*.4,my+.2+(k/3|0)*.36,z),wood);B(1,.8,.8,x,my+.4,z,'#8a6a46')}
 // floodlights
 for(const[x,z]of ML.lamps){CYL(.12,.16,11,x,my+5.5,z,'#4a4e54',6);B(2.4,.16,.16,x,my+11,z,'#3a3e44');for(const dx of[-.9,0,.9]){B(.5,.4,.3,x+dx,my+10.75,z,'#2a2c30');glow(x+dx,my+10.5,z,3.2)}}
 // ---- yard plant (layout and colliders: MEQ in p2.js) ----
 const beam=(ax,ay,az,bx,by,bz,w,h,c)=>{const dx=bx-ax,dy=by-ay,dz=bz-az,L=Math.hypot(dx,dy,dz);add(new T.BoxGeometry(w,h,L).rotateX(-Math.atan2(dy,Math.hypot(dx,dz))).rotateY(Math.atan2(dx,dz)).translate((ax+bx)/2,(ay+by)/2,(az+bz)/2),c)};
 const steel='#5d646b',rustc='#7a4a2e',ylw='#d9a326';
 // crusher: steel frame on a concrete pad, feed hopper on top, jaw crusher body and motor, walkway with rails, conveyor up over the iron heap
 {const{x,z}=MEQ.crush,y=my;B(6.4,.3,5.6,x,y+.15,z,'#8d8a82');
  for(const dx of[-2.6,2.6])for(const dz of[-2.2,2.2]){B(.3,4.2,.3,x+dx,y+2.4,z+dz,steel);}for(const dz of[-2.2,2.2])beam(x-2.6,y+.4,z+dz,x+2.6,y+4,z+dz,.18,.18,steel);
  B(5.6,.25,4.8,x,y+4.4,z,'#4c5258');B(2.8,2.2,2.4,x,y+1.4,z+.3,'#c48a22');B(2.9,.4,2.5,x,y+2.6,z+.3,'#a8741c');B(1.2,1,1.2,x+2,y+1,z+1.2,'#2f5a8a');CYL(.5,.5,.3,x+1.2,y+1.6,z+1.2,'#2a2a2c',16);
  add(new T.CylinderGeometry(2.2,.8,2.4,4,1,true).rotateY(Math.PI/4).translate(x,y+5.8,z+.3),'#6a5038');add(new T.CylinderGeometry(2.25,.85,2.4,4).rotateY(Math.PI/4).scale(.98,.98,.98).translate(x,y+5.8,z+.3),'#7a5a3a');
  B(3,.12,1.6,x+.5,y+4.62,z-1.9,'#3a3e44');for(const sd of[-1,1])B(.06,1,.06,x+.5+sd*1.45,y+5.1,z-2.65,'#e0c040');B(2.95,.06,.06,x+.5,y+5.6,z-2.65,'#e0c040');
  for(let k=0;k<4;k++)B(.9,.12,.3,x+2.9,y+.3+k*1.05,z-1.4+k*.25,'#3a3e44');
  const[ax,az,ay,bx,bz,by]=MEQ.conv;for(const sd of[-.55,.55])beam(ax+sd,y+ay,az,bx+sd,y+by,bz,.12,.35,steel);beam(ax,y+ay+.12,az,bx,y+by+.12,bz,.9,.06,'#25262a');
  beam(ax,y+ay+.32,az,bx,y+by+.32,bz,1.3,.04,'#8a8f94');
  for(const t of[.42,.86]){const px=ax+(bx-ax)*t,pz=az+(bz-az)*t,py=y+ay+(by-ay)*t;for(const sd of[-.5,.5])B(.2,py-y,.2,px+sd,y+(py-y)/2,pz,steel);beam(px-.5,y+.6,pz,px+.5,py-.3,pz,.1,.1,steel)}
  CYL(.4,.4,1.2,bx,y+by+.1,bz-.3,'#2a2a2c',12);add(new T.CylinderGeometry(.35,.35,1.2,12).rotateZ(Math.PI/2).translate(bx,y+by,bz-.2),'#3a3a3c');
  sign('TRẠM NGHIỀN','#2a2622','#f0c040',3.6,.7,x,y+4.9,z+2.45,0,512)}
 // water tower: four braced legs, riveted tank with a cone lid, ladder, down pipe
 {const{x,z}=MEQ.tower,y=my,H=8;for(const dx of[-1.8,1.8])for(const dz of[-1.8,1.8])beam(x+dx,y,z+dz,x+dx*.75,y+H,z+dz*.75,.22,.22,steel);
  for(const h of[2.6,5.3])for(const[a,b,c2,d]of[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]]){const s0=1.8-h/H*.45,s1=1.8-(h+2.6)/H*.45;beam(x+a*s0,y+h-2.6+.3,z+b*s0,x+c2*s1,y+h,z+d*s1,.08,.08,steel)}
  B(3.4,.2,3.4,x,y+H+.1,z,'#4c5258');CYL(2.1,2.1,3.4,x,y+H+1.9,z,'#6f7f86',20);for(const h of[.9,1.9,2.9])CYL(2.13,2.13,.08,x,y+H+.2+h,z,'#5a686e',20);
  add(new T.ConeGeometry(2.25,1,20).translate(x,y+H+4.1,z),'#58666c');CYL(.12,.12,H+.3,x+.6,y+(H+.3)/2,z+1.5,'#4a5054',8);
  for(const s of[-.25,.25])B(.06,H+3.4,.06,x+s,y+(H+3.4)/2,z-2.2,steel);for(let h=.5;h<H+3.4;h+=.4)B(.5,.04,.04,x,y+h,z-2.2,steel);sign('NƯỚC','#2f5a8a','#fff',1.8,.5,x+2.14,y+H+2,z,Math.PI/2,256)}
 // generator set: skid, enclosure with louvres, exhaust stack with a cap, cable to the hoist house
 {const{x,z}=MEQ.gen,y=my;B(6.2,.25,2.8,x,y+.13,z,'#3a3e44');B(5.6,2.2,2.3,x,y+1.35,z,'#3f6b4a');B(5.66,.12,2.36,x,y+2.5,z,'#2f5038');
  for(let k=0;k<7;k++)for(const sd of[-1,1])B(.5,.06,.02,x-2.2+k*.7,y+1.6,z+sd*1.16,'#2a4a33');for(let k=0;k<6;k++)B(.03,1.5,1.8,x+2.81,y+1.3,z-.9+k*.36,'#2a4a33');
  CYL(.16,.16,1.8,x-1.8,y+3.4,z+.5,'#3a3a3c',10);CYL(.24,.24,.12,x-1.8,y+4.32,z+.5,'#2a2a2c',10);B(.8,.5,.06,x+1,y+1.3,z-1.18,'#d8d4c8');
  sign('MÁY PHÁT ĐIỆN','#e8c030','#222',2.6,.45,x,y+2,z-1.18,Math.PI,512);for(let t=0;t<6;t++)B(.14,.08,1.1,x+3.6+t*1.1,y+.06,z-1.6-t*.9,'#1a1a1c')}
 // diesel tank: horizontal tank on saddles in a bund, ladder, a pump island with hose
 {const{x,z}=MEQ.fuel,y=my;B(7.4,.5,3.4,x,y+.25,z,'#8d8a82');B(7,.06,3,x,y+.48,z,'#3a3a3a');
  for(const dx of[-2,2])B(.4,1,2.2,x+dx,y+.98,z,'#4a4e54');add(new T.CylinderGeometry(1.3,1.3,6,20).rotateZ(Math.PI/2).translate(x,y+2.6,z),'#c9c4b6');
  for(const dx of[-3,3])add(new T.SphereGeometry(1.3,16,10,0,Math.PI*2,0,Math.PI/2).scale(1,.3,1).rotateZ(-Math.sign(dx)*Math.PI/2).translate(x+dx,y+2.6,z),'#c9c4b6');
  for(const dx of[-2.6,2.6])add(new T.CylinderGeometry(1.33,1.33,.12,20).rotateZ(Math.PI/2).translate(x+dx,y+2.6,z),'#a8a396');CYL(.3,.3,.5,x+1,y+4.05,z,'#8a8578',12);
  sign('DẦU DIESEL - CẤM LỬA','#c8302a','#fff',4,.55,x,y+2.6,z-1.31,Math.PI,768);
  {const px=x-5,pz=z;B(1.4,.25,1.4,px,y+.13,pz,'#8d8a82');B(.7,1.6,.5,px,y+1.05,pz,'#d8d4c8');B(.72,.5,.52,px,y+1.55,pz,'#c8302a');B(.4,.3,.02,px,y+1.2,pz-.26,'#1a2a2a');
   add(new T.TorusGeometry(.35,.04,6,14,Math.PI*1.4).rotateY(Math.PI/2).translate(px+.38,y+1,pz),'#1a1a1a')}}
 // shipping containers: corrugated sides, door end with lock bars, corner castings; one stacked across the two
 {const cols=['#2f5f8a','#b0402e','#6a7a3a'];MEQ.cont.forEach(([x,z,up,ry],i)=>{const y=my+(up?2.59:0),c=cols[i%3],g=[];
   g.push(new T.BoxGeometry(6.06,2.59,2.44).translate(0,1.3,0));for(let k=-2.85;k<=2.86;k+=.3)for(const sd of[-1,1])g.push(new T.BoxGeometry(.14,2.3,.06).translate(k,1.3,sd*1.23));
   for(let k=-1;k<=1;k+=.3)g.push(new T.BoxGeometry(.04,2.3,.1).translate(3.04,1.3,k));for(const sd of[-.6,-.2,.2,.6])g.push(new T.BoxGeometry(.05,2.4,.05).translate(3.08,1.3,sd));
   for(const a of[-1,1])for(const b of[-1,1])for(const h of[.08,2.51])g.push(new T.BoxGeometry(.2,.16,.2).translate(a*2.95,h,b*1.14));
   for(const q of g)add(q.rotateY(up?Math.PI/2+.08:ry).translate(x,y,z),c)});
  for(const[x,z]of[[160,1598],[160,1605]])B(2.2,.4,2.2,x+2.6,my+.2,z-1.6,'#7a5a3a')}
 // wheel loader: articulated, rear engine body, cab with glass, big lugged tyres, lift arms and a lowered bucket
 {const{x,z,ry}=MEQ.loader,y=my,G=[],q=(g,c)=>G.push([g,c]),bx=(w,h,d,px,py,pz,c)=>q(new T.BoxGeometry(w,h,d).translate(px,py,pz),c),yl='#e0a82a';
  bx(3.4,1.5,2.2,-1.6,1.9,0,yl);bx(1.2,1.3,2.3,-3.3,1.8,0,'#c89220');for(let k=0;k<5;k++)bx(.05,.9,2,-3.92,1.8,-.8+k*.4,'#2a2a2c');bx(.9,.9,.08,-1,2.2,1.11,'#2a2a2c');
  bx(1.7,1.6,1.8,-.7,3.45,0,yl);bx(1.6,1.3,1.82,-.65,3.5,0,'#2a3a4a');bx(1.9,.12,2,-.7,4.3,0,'#c89220');q(new T.CylinderGeometry(.1,.1,1,8).translate(-2.8,3.1,.6),'#2a2a2c');
  bx(2.4,1.1,1.7,1.2,1.6,0,yl);for(const sd of[-1,1]){q(new T.BoxGeometry(3.2,.35,.3).rotateZ(-.35).translate(2.7,2.2,sd*.75),yl)}q(new T.BoxGeometry(.3,1.2,.3).rotateZ(.4).translate(2.4,2.6,0),'#c89220');
  bx(1.1,.1,2.9,4.35,.3,0,'#b8861c');for(const sd of[-1,1])bx(1.1,1,.1,4.35,.8,sd*1.4,'#b8861c');bx(.12,1.1,2.9,3.85,.85,0,'#b8861c');bx(.5,.12,2.9,4.85,.25,0,'#8a8f94');for(let k=-1.2;k<=1.21;k+=.4)bx(.2,.12,.1,5.15,.22,k,'#8a8f94');bx(.15,1,2.9,3.85,1.2,0,'#b8861c');
  for(const wx of[-2.2,1.5])for(const sd of[-1,1]){q(new T.CylinderGeometry(.85,.85,.7,18).rotateX(Math.PI/2).translate(wx,.85,sd*1.2),'#1c1c1e');q(new T.CylinderGeometry(.45,.45,.72,12).rotateX(Math.PI/2).translate(wx,.85,sd*1.2),'#c89220');
   for(let a=0;a<12;a++){const t=a/12*6.283;q(new T.BoxGeometry(.18,.12,.72).translate(0,.86,0).rotateZ(t).translate(wx,.85,sd*1.2),'#1a1a1a')}}
  for(const[g,c]of G)add(g.rotateY(ry).translate(x,y,z),c)}
 // oil drums (one on its side), a stack of worn haul-truck tyres, a pallet
 {const{x,z}=MEQ.drums,y=my;[[0,0,'#2f5a8a'],[.62,.1,'#b8402a'],[.3,.6,'#2f5a8a'],[-.4,.55,'#4a6a3a'],[-.55,-.3,'#7a4a2e']].forEach(([dx,dz,c])=>{CYL(.29,.29,.88,x+dx,y+.44,z+dz,c,14);for(const h of[.3,.6])CYL(.3,.3,.04,x+dx,y+h,z+dz,c,14);CYL(.27,.27,.02,x+dx,y+.89,z+dz,'#3a3a3a',14)});
  add(new T.CylinderGeometry(.29,.29,.88,14).rotateZ(Math.PI/2).rotateY(.6).translate(x+1.4,y+.3,z-.6),'#7a4a2e');B(1.2,.14,1,x-1.4,y+.07,z+.4,'#8a6a46')}
 {const{x,z}=MEQ.tyres,y=my;for(let k=0;k<3;k++)add(new T.TorusGeometry(.95,.42,10,20).rotateX(Math.PI/2).translate(x+k*.08,y+.42+k*.84,z+(k%2)*.1),'#1e1e20');
  add(new T.TorusGeometry(.95,.42,10,20).rotateY(.5).translate(x+2.4,y+1.37,z-1.2),'#222224')}
 // gate signs: a 5 km/h limit and a yellow trucks-turning warning, on posts
 {const{x,z}=MEQ.signs,y=my,cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');g.fillStyle='#fff';g.beginPath();g.arc(128,128,124,0,6.283);g.fill();g.fillStyle='#d42a22';g.beginPath();g.arc(128,128,124,0,6.283);g.moveTo(220,128);g.arc(128,128,92,0,6.283);g.fill('evenodd');
  g.fillStyle='#111';g.font='900 120px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('5',128,120);g.font='700 30px sans-serif';g.fillText('km/h',128,190);const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.CircleGeometry(.45,28),new T.MeshBasicMaterial({map:tx,side:T.DoubleSide}));m.position.set(x,y+2.2,z);m.rotation.y=Math.PI/2;scene.add(m);B(.08,2.2,.08,x-.06,y+1.1,z,'#8a8f94');
  sign('XE TẢI RA VÀO','#f0c020','#111',2.4,.5,x,y+2.1,z+3,Math.PI/2,512);for(const s of[-.9,.9])B(.08,2.4,.08,x-.06,y+1.2,z+3+s,'#8a8f94')}
 for(const m of pmeshes(P))scene.add(m);shGroups(sh=>sh.mine)}

/* ore veins: hits give stone, iron gives scrap, gold now and then a gold nugget; a worked-out vein shows again later */
function mineOre(o,dx,dz){const gd=o.k=='gold',d=S.tools.pick?2:1,y=o.y||0;o.hp-=d;add('stone',1);const g=['+1 Đá'];
 if(R()<(gd?.2:.4)*d){const k=gd?'gold':'scrap';add(k,1);g.push('+1 '+ITEMS[k].n)}
 snd(.06,.5,2400);snd(.12,.3,450);shake=Math.max(shake,.08);
 const hx=o.x+dx*o.r*.8,hz=o.z+dz*o.r*.8;chips(hx,y+.6,hz,dx,dz,gd?'#e8c040':'#b0603a',8);for(let i=0;i<6;i++)sp1(hx,y+.6,hz,(R()-.5)*5,2+R()*3,(R()-.5)*5,gd?'#ffe27a':'#ffb070',.35,.045,'spark');dust(o.x+dx*o.r,y+.3,o.z+dz*o.r,3,'#a8a49a');
 if(o.hp<=0){o.gone=480;const k=gd?'gold':'scrap',n=gd?1:2;add(k,n);g.push('+'+n+' '+ITEMS[k].n);snd(.4,.6,300);dust(o.x,y+.3,o.z,8,'#bdb5a5',1.5);
  for(let i=0;i<12;i++){const a=R()*6.28,v=2+R()*4;sp1(o.x,y+.5,o.z,Math.cos(a)*v,2+R()*4,Math.sin(a)*v,R()<.4?(gd?'#e8c040':'#a4532e'):'#6a655a',1.4,.16+R()*.14)}
  msg(gd?'Mạch quặng vàng đã cạn. Một thời gian nữa sẽ lộ mạch mới':'Mạch quặng sắt đã cạn. Một thời gian nữa sẽ lộ mạch mới')}
 ftext(g.join('  '),o.x,y+1.8,o.z,gd?'#ffd84a':'#e8b090');refresh(o)}

/* miners: the tunnel is dark, so they wait in there by day and come out into the yard at night */
let mineT=0,mineWas=false;
function updMine(dt){const x=fx(),z=fz(),inM=inMine(x,z,30)&&!deadT;
 const camIn=inTun(camera.position.x,camera.position.z)||inTun(x,z)&&!P.inCar;tunDark+=((camIn?1:0)-tunDark)*Math.min(1,dt*2.5);
 if(inM&&!mineWas&&inMine(x,z,4))msg('KHU HẦM MỎ: zombie thợ mỏ lẩn trong hầm tối. Đào mạch quặng sắt, quặng vàng; lục tủ đồ, nhà kho, xe goòng, kho thuốc nổ');
 if(inMine(x,z,4))mineWas=true;else if(!inM)mineWas=false;
 if(!inM)return;mineT-=dt;const n=zs.filter(q=>q.uni=='min'&&q.st!='dead').length;
 if(mineT<=0&&n<(mobile?3:5)+Math.min(3,S.day>>1)){mineT=4;for(let k=0;k<8;k++){let px,pz;
  if(!night()||R()<.35){const c=TCELLS[R()*TCELLS.length|0];px=c[0]+.5+R();pz=c[1]+.5+R()}else{px=172+R()*86;pz=MINE.z0+8+R()*(MINE.z1-MINE.z0-16)}
  if(dist(px,pz,x,z)>14&&!inHill(px,pz)){spawnZ({x:px,z:pz},'min');break}}}}

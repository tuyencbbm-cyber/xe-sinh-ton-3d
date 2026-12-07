
/* ---------- road meshes: curved ribbons per road class, kerbs, junction aprons, roundabout islands, dead-end barricades ---------- */
// texture across the road (u 0..1 = one edge to the other) and 24 m along it (v)
function roadTex(k){const c=document.createElement('canvas'),W=c.width=128,H=c.height=512,g=c.getContext('2d');
 g.fillStyle={M:'#46484d',S:'#4b4d51',L:'#545558',D:'#8b7b5f',JM:'#484a4f',JS:'#4d4f53'}[k];g.fillRect(0,0,W,H);
 if(k=='D'){for(let i=0;i<2600;i++){const v=80+R()*130|0;g.fillStyle=`rgba(${v},${v-10},${v-28},${.25+R()*.45})`;g.fillRect(R()*W,R()*H,1+R()*2.6,1+R()*2.6)}
  for(const x of[36,92]){const gr=g.createLinearGradient(x-15,0,x+15,0);gr.addColorStop(0,'rgba(58,46,30,0)');gr.addColorStop(.5,'rgba(58,46,30,.42)');gr.addColorStop(1,'rgba(58,46,30,0)');g.fillStyle=gr;g.fillRect(x-15,0,30,H)}
  for(const[x0,x1]of[[0,16],[W,W-16]]){const gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,'rgba(84,112,52,.85)');gr.addColorStop(1,'rgba(84,112,52,0)');g.fillStyle=gr;g.fillRect(Math.min(x0,x1),0,16,H)}
  for(let i=0;i<260;i++){g.fillStyle=`rgba(${70+R()*30|0},${100+R()*40|0},${40+R()*20|0},.6)`;g.fillRect(56+R()*16,R()*H,1.5,3+R()*4)}}
 else{for(let i=0;i<4000;i++){const v=R()<.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${R()*.07})`;g.fillRect(R()*W,R()*H,2,2)}
  g.strokeStyle='rgba(20,20,22,.35)';g.lineWidth=1.5;for(let i=0;i<(k=='L'?11:6);i++){g.beginPath();let x=R()*W,y=R()*H;g.moveTo(x,y);for(let j=0;j<5;j++){x+=(R()-.5)*30;y+=(R()-.5)*30;g.lineTo(x,y)}g.stroke()}
  if(k=='M'){g.fillStyle='#f0d050';g.fillRect(59,0,10,256);g.fillStyle='#e8e8e0';g.fillRect(8,0,5,H);g.fillRect(115,0,5,H)}
  else if(k=='S'){g.fillStyle='#ecebe4';g.fillRect(61,0,6,150);g.fillRect(61,256,6,150);g.fillRect(6,0,5,H);g.fillRect(117,0,5,H)}
  else if(k=='L'){for(let i=0;i<7;i++){const v=R()<.5?62:96;g.fillStyle=`rgba(${v},${v},${v+4},.3)`;g.fillRect(12+R()*80,R()*H,14+R()*30,20+R()*60)}
   for(const[x0,x1]of[[0,14],[W,W-14]]){const gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,'rgba(96,88,70,.9)');gr.addColorStop(1,'rgba(96,88,70,0)');g.fillStyle=gr;g.fillRect(Math.min(x0,x1),0,14,H)}}}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;return t}
// height a road surface lies at: the bridge deck, otherwise the (flattened) ground
// the raised sidewalks (top 0.11 m above the road) as quads in an 8 m grid, so people walking on them stand on top
const KG=new Map(),KC=8;
function kerbAdd(q){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let k=0;k<8;k+=2){x0=Math.min(x0,q[k]);x1=Math.max(x1,q[k]);z0=Math.min(z0,q[k+1]);z1=Math.max(z1,q[k+1])}
 for(let i=Math.floor(x0/KC);i<=Math.floor(x1/KC);i++)for(let j=Math.floor(z0/KC);j<=Math.floor(z1/KC);j++){const k=i*4096+j;let L=KG.get(k);if(!L)KG.set(k,L=[]);L.push(q)}}
function kerbAt(x,z){const L=KG.get(Math.floor(x/KC)*4096+Math.floor(z/KC));if(!L)return 0;
 for(const q of L){let pos=0,neg=0;for(let k=0;k<8;k+=2){const ax=q[k],az=q[k+1],bx=q[(k+2)%8],bz=q[(k+3)%8],c=(bx-ax)*(z-az)-(bz-az)*(x-ax);if(c>0)pos++;else if(c<0)neg++}if(!pos||!neg)return .11}return 0}
const roadY=(x,z)=>{const b=bridgeAt(x,z);return b?bridgeY(b,b.ax?z:x):hAt(x,z)};
// a road's centre line cut into short pieces (finely over bridges so the deck follows the arch)
function roadPts(rd){const out=[rd.pts[0]];for(let i=0;i<rd.pts.length-1;i++){const[ax,az]=rd.pts[i],[bx,bz]=rd.pts[i+1],L=dist(ax,az,bx,bz);
 let fine=false;for(const b of bridges)if(b.rd==rd){const u0=b.ax?Math.min(az,bz):Math.min(ax,bx),u1=b.ax?Math.max(az,bz):Math.max(ax,bx),on=b.ax?Math.abs(ax-b.c)<.1&&Math.abs(bx-b.c)<.1:Math.abs(az-b.c)<.1&&Math.abs(bz-b.c)<.1;if(on&&u1>b.a-2&&u0<b.b+2)fine=true}
 const n=Math.max(1,Math.ceil(L/(fine?1.5:8)));for(let k=1;k<=n;k++)out.push([lerp(ax,bx,k/n),lerp(az,bz,k/n)])}return out}
// is (x,z) on some other road's asphalt (m: extra margin)?
function onOther(x,z,rd,m=0){const i=Math.floor((x+RCO)/RCS),j=Math.floor((z+RCO)/RCS);if(i<0||j<0||i>=RCN||j>=RCN)return false;
 for(const s of RCELL[j*RCN+i]){if(s.rd==rd)continue;const dx=s.bx-s.ax,dz=s.bz-s.az,t=clamp(((x-s.ax)*dx+(z-s.az)*dz)/(dx*dx+dz*dz||1e-9),0,1);if(Math.hypot(x-s.ax-dx*t,z-s.az-dz*t)<s.hw+m)return true}return false}
function buildRoadMeshes(){
 const ribs={M:[],S:[],L:[],D:[]},kerb=[],OFF={M:.035,S:.04,L:.045,D:.05};
 for(const rd of ROADS){const pts=roadPts(rd),n=pts.length,ring=!!rd.ring,hw=rd.hw,off=OFF[rd.k];
  // normals: (tz,-tx) of the direction through each point (wrapping round on a ring)
  const N=pts.map((p,i)=>{const a=pts[i>0?i-1:ring?n-2:0],b=pts[i<n-1?i+1:ring?1:n-1];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;return[tz/l,-tx/l]});
  {const pos=[],uv=[],idx=[];let s=0;
   for(let i=0;i<n;i++){if(i)s+=dist(...pts[i-1],...pts[i]);const[x0,z0]=pts[i],[nx,nz]=N[i];
    for(const sd of[-1,1]){const x=x0+nx*hw*sd,z=z0+nz*hw*sd;pos.push(x,roadY(x,z)+off,z);uv.push(sd<0?0:1,s/24)}
    if(i<n-1)idx.push(i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();ribs[rd.k].push(g)}
  // kerbs and sidewalks on highways and provincial roads: cut where another road comes in, and on a roundabout's island side
  if(RCL[rd.k].kerb)for(const sd of[-1,1]){let run=[];
   const flush=()=>{if(run.length>1){for(let i=0;i<run.length-1;i++){const[a0,b0,c0,d0]=run[i],[a1,b1,c1,d1]=run[i+1];kerbAdd([a0,b0,c0,d0,c1,d1,a1,b1])}const pos=[],idx=[];for(let i=0;i<run.length;i++){const[xi,zi,xo,zo,yi,yo]=run[i],b=i*4;pos.push(xi,yi+off,zi,xi,yi+.11,zi,xo,yo+.11,zo,xo,yo-.15,zo);
      if(i<run.length-1)for(const[a,c]of[[0,1],[1,2],[2,3]]){const p=b+a,q=b+c,p2=p+4,q2=q+4;sd>0?idx.push(p,p2,q,q,p2,q2):idx.push(p,q,p2,q,q2,p2)}}
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();kerb.push(g)}run=[]};
   for(let i=0;i<n;i++){const[x0,z0]=pts[i],[nx,nz]=N[i],xi=x0+nx*hw*sd,zi=z0+nz*hw*sd,xo=x0+nx*(hw+2.2)*sd,zo=z0+nz*(hw+2.2)*sd;
    let cut=onOther(xo,zo,rd,.6)||onOther(xi,zi,rd,.6)||RNODES.some(N_=>N_.deg>2&&dist(N_.x,N_.z,x0,z0)<N_.hw+hw+3);
    if(ring&&dist(xo,zo,rd.ring.x,rd.ring.z)<rd.ring.r)cut=true;
    if(cut)flush();else run.push([xi,zi,xo,zo,roadY(xi,zi),roadY(xo,zo)])}flush()}}
 for(const k in ribs)if(ribs[k].length){const t=roadTex(k),m=new T.MeshStandardMaterial({map:t,roughness:k=='D'?.97:.85});if(k!='D')roadMat.push(m);
  const mesh=new T.Mesh(mergeGeometries(ribs[k]),m);mesh.receiveShadow=true;scene.add(mesh)}
 if(kerb.length){const m=new T.Mesh(mergeGeometries(kerb),STD('#a39e92',{roughness:.9}));m.receiveShadow=true;scene.add(m)}
 // junction aprons: plain asphalt over the meeting roads, so their lines stop at the junction
 // (the colour of the ring's asphalt on a roundabout, else of the widest road)
 {const G={JM:[],JS:[]};for(const N_ of RNODES)if(N_.deg>2){const r=N_.hw+1,g=new T.CircleGeometry(r,32).rotateX(-Math.PI/2),p=g.attributes.position,uv=g.attributes.uv,rr=[...N_.rds].find(o=>o.ring);
   for(let i=0;i<p.count;i++){const x=p.getX(i)+N_.x,z=p.getZ(i)+N_.z;p.setXYZ(i,x,roadY(x,z)+.06,z);uv.setXY(i,x/14,z/24)}G[(rr?rr.k:N_.hw>6?'M':'S')=='M'?'JM':'JS'].push(g)}
  for(const k in G)if(G[k].length){const m=new T.MeshStandardMaterial({map:roadTex(k),roughness:.85});roadMat.push(m);const mesh=new T.Mesh(mergeGeometries(G[k]),m);mesh.receiveShadow=true;scene.add(mesh)}}
 roundabouts();roadBlocks()}
// the roundabouts' islands: a kerbed lawn, an obelisk and flower beds in the middle one, an anchor and palms at the coast
function roundabouts(){const P_=[],put=(g,c)=>P_.push([g,c]);
 for(const g of RINGS){const rI=g.r-RCL[g.k].hw-.4,y=hAt(g.x,g.z);
  put(new T.CylinderGeometry(rI+.35,rI+.45,.3,72).translate(g.x,y+.1,g.z),'#c9c4b8');put(new T.CylinderGeometry(rI,rI,.34,72).translate(g.x,y+.12,g.z),'#5e8a3c');
  if(g.id=='R1'){put(bx(7,.5,7,g.x,y+.5,g.z),'#b8b2a4');put(bx(5,.6,5,g.x,y+1.05,g.z),'#c8c2b4');put(bx(3.2,1.4,3.2,g.x,y+2,g.z),'#a8a294');
   put(new T.CylinderGeometry(.5,1.05,10,4,1).rotateY(Math.PI/4).translate(g.x,y+7.7,g.z),'#d8d2c4');put(new T.ConeGeometry(.55,1.1,4).rotateY(Math.PI/4).translate(g.x,y+13.25,g.z),'#e0b840');
   for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4,x=g.x+Math.sin(a)*8.5,z=g.z+Math.cos(a)*8.5;put(bx(4.6,.5,1.6,0,0,0).rotateY(a+Math.PI/2).translate(x,y+.45,z),'#8a6a4a');
    for(let j=0;j<7;j++){const u=(j-3)*.6;put(new T.SphereGeometry(.32,7,5).translate(x+Math.cos(a)*u,y+.85,z-Math.sin(a)*u),['#e8402a','#f0c03a','#e86aa0','#ffffff'][(j+k)%4])}}
   for(const s of[-1,1])glow(g.x+s*2.6,y+1.6,g.z,3.4,'#ffe6b0',false)}
  else{put(bx(4.2,.6,4.2,g.x,y+.55,g.z),'#b8b2a4');put(bx(.5,5.2,.5,g.x,y+3.45,g.z),'#3a4a5c');put(new T.TorusGeometry(.55,.14,8,18).translate(g.x,y+6.6,g.z),'#3a4a5c');
   put(bx(3,.32,.32,g.x,y+5.4,g.z),'#3a4a5c');put(new T.TorusGeometry(1.6,.2,8,20,Math.PI).rotateZ(Math.PI).translate(g.x,y+2.6,g.z),'#3a4a5c');
   for(const s of[-1,1])put(new T.ConeGeometry(.42,.8,4).rotateZ(-s*.6).translate(g.x+s*1.62,y+2.75,g.z),'#3a4a5c')}}
 for(const m of pmeshes(P_))scene.add(m)}
// a striped barricade with a "dead end" board where a road stops at a river bank (its bridge is gone); all of them in two meshes
function roadBlocks(){const E=roadEnds();if(!E.length)return;const P_=[],S_=[],M_=new T.Matrix4();
 for(const e of E){M_.makeRotationY(Math.atan2(e.dx,e.dz)).setPosition(e.x,hAt(e.x,e.z),e.z);const put=(geo,c)=>P_.push([geo.applyMatrix4(M_),c]),nb=Math.max(3,Math.round(e.w*2/1.6)),half=nb*.8;
  for(const s of[-1,1]){put(new T.BoxGeometry(.24,1.35,.24).translate(s*(half+.3),.67,0),'#55585c');put(new T.BoxGeometry(.9,.12,.55).translate(s*(half+.3),.06,0),'#3e4044')}
  for(let i=0;i<nb;i++)for(const[yy,o]of[[1.05,0],[.55,1]])put(new T.BoxGeometry(1.6,.34,.1).translate(-half+.8+i*1.6,yy,0),(i+o)%2?'#f2f0ea':'#d23a2c');
  put(new T.BoxGeometry(.12,.5,.05).translate(0,1.45,0),'#55585c');put(new T.BoxGeometry(2.7,.74,.06).translate(0,1.62,0),'#3e4044');
  for(const s of[1,-1])S_.push(new T.PlaneGeometry(2.56,.62).rotateY(s>0?0:Math.PI).translate(0,1.62,s*.035).applyMatrix4(M_))}
 for(const m of pmeshes(P_))scene.add(m);
 const sg=new T.Mesh(mergeGeometries(S_),new T.MeshStandardMaterial({map:txtTex('ĐƯỜNG CỤT','#c8302a','#ffffff',256,64,38),roughness:.7}));sg.receiveShadow=true;scene.add(sg)}

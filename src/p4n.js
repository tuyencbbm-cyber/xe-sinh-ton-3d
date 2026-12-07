/* ---------- the new body: round, smooth, made here ----------
   Each part is a sum of smooth shapes (signed distance: negative inside), blended where they meet, and turned into a mesh on a
   grid (surface nets): every grid cell the surface passes through gives a point, neighbours joined into quads, each point then
   pulled onto the true surface and lit by its true normal, so even a coarse mesh shades as if round.
   The parts stand on the pack's skeleton (the same bones, the same rest pose, arms out), so every animation still plays.
   Arms and legs are their own closed meshes, hung from a ball at the shoulder and the hip, as a doll's are. */
const sdS=(x,y,z,cx,cy,cz,r)=>Math.hypot(x-cx,y-cy,z-cz)-r;
// an ellipsoid (near enough to a true distance at the surface)
const sdE=(x,y,z,cx,cy,cz,a,b,c)=>{const X=(x-cx)/a,Y=(y-cy)/b,Z=(z-cz)/c,k0=Math.hypot(X,Y,Z),k1=Math.hypot(X/a,Y/b,Z/c);return k1<1e-9?-Math.min(a,b,c):k0*(k0-1)/k1};
// a cone with round ends: radius ra at a, rb at b
function sdRC(x,y,z,ax,ay,az,bx,by,bz,ra,rb){const bax=bx-ax,bay=by-ay,baz=bz-az,pax=x-ax,pay=y-ay,paz=z-az,l2=bax*bax+bay*bay+baz*baz,rr=ra-rb,a2=l2-rr*rr,il2=1/l2;
 const yy=pax*bax+pay*bay+paz*baz,z0=yy-l2,qx=pax*l2-bax*yy,qy=pay*l2-bay*yy,qz=paz*l2-baz*yy,x2=qx*qx+qy*qy+qz*qz,y2=yy*yy*l2,z2=z0*z0*l2,k=Math.sign(rr)*rr*rr*x2;
 if(Math.sign(z0)*a2*z2>k)return Math.sqrt(x2+z2)*il2-rb;if(Math.sign(yy)*a2*y2<k)return Math.sqrt(x2+y2)*il2-ra;return(Math.sqrt(x2*a2*il2)+yy*rr)*il2-ra}
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
// the mesh of the surface f=0 inside the box lo..hi, cell size h
function sNets(f,lo,hi,h){const nx=Math.ceil((hi[0]-lo[0])/h)+1,ny=Math.ceil((hi[1]-lo[1])/h)+1,nz=Math.ceil((hi[2]-lo[2])/h)+1,F=new Float32Array(nx*ny*nz),id=(i,j,k)=>(k*ny+j)*nx+i;
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[id(i,j,k)]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);
 const V=new Int32Array(nx*ny*nz).fill(-1),P=[],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const c=[];let m=0;for(let q=0;q<8;q++){const v=F[id(i+(q&1),j+(q>>1&1),k+(q>>2&1))];c.push(v);if(v<0)m|=1<<q}
  if(!m||m==255)continue;let sx=0,sy=0,sz=0,n=0;for(const[a,b]of E){if((c[a]<0)==(c[b]<0))continue;const t=c[a]/(c[a]-c[b]);
   sx+=(a&1)+((b&1)-(a&1))*t;sy+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;sz+=(a>>2&1)+((b>>2&1)-(a>>2&1))*t;n++}
  V[id(i,j,k)]=P.length/3;P.push(lo[0]+(i+sx/n)*h,lo[1]+(j+sy/n)*h,lo[2]+(k+sz/n)*h)}
 const I=[],quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;if(fl)I.push(a,b,c,a,c,d);else I.push(a,c,b,a,d,c)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=F[id(i,j,k)]<0;
  if(i<nx-1&&s!=(F[id(i+1,j,k)]<0))quad(V[id(i,j-1,k-1)],V[id(i,j,k-1)],V[id(i,j,k)],V[id(i,j-1,k)],s);
  if(j<ny-1&&s!=(F[id(i,j+1,k)]<0))quad(V[id(i-1,j,k-1)],V[id(i-1,j,k)],V[id(i,j,k)],V[id(i,j,k-1)],s);
  if(k<nz-1&&s!=(F[id(i,j,k+1)]<0))quad(V[id(i-1,j-1,k)],V[id(i,j-1,k)],V[id(i,j,k)],V[id(i-1,j,k)],s)}
 // onto the true surface, and the true normal
 const N=new Float32Array(P.length),e=h*.1;
 for(let v=0;v<P.length;v+=3){let x=P[v],y=P[v+1],z=P[v+2];for(let it=0;it<3;it++){const d=f(x,y,z),gx=f(x+e,y,z)-f(x-e,y,z),gy=f(x,y+e,z)-f(x,y-e,z),gz=f(x,y,z+e)-f(x,y,z-e),g2=(gx*gx+gy*gy+gz*gz)/(4*e*e);
   if(g2<1e-8)break;const s=d/g2/(2*e);x-=gx*s;y-=gy*s;z-=gz*s}
  const gx=f(x+e,y,z)-f(x-e,y,z),gy=f(x,y+e,z)-f(x,y-e,z),gz=f(x,y,z+e)-f(x,y,z-e),l=Math.hypot(gx,gy,gz)||1;P[v]=x;P[v+1]=y;P[v+2]=z;N[v]=gx/l;N[v+1]=gy/l;N[v+2]=gz/l}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setIndex(I);return g}
/* the shapes, in the rest pose's frame (y up from the soles, the character facing +z, the left arm out along +x) */
const NBODY={
 Body:(fe)=>(x,y,z)=>{const ax=Math.abs(x);
  let d=sdE(x,y,z,0,.52,-.01,fe?.3:.28,.15,fe?.24:.24);   // the pelvis
  d=smin(d,sdE(x,y,z,0,.72,.0,fe?.26:.3,.25,fe?.245:.275),.12);   // the belly
  d=smin(d,sdE(x,y,z,0,.97,-.01,fe?.28:.33,.2,fe?.235:.265),.12);   // the chest
  d=smin(d,sdS(ax,y,z,.205,1.095,0,fe?.11:.125),.09);   // a ball at each shoulder, the arm turning in it
  d=smin(d,sdRC(x,y,z,0,1.05,-.02,0,1.32,-.02,.12,.095),.06);   // the neck
  if(fe)d=smin(d,sdE(ax,y,z,.1,.975,.17,.1,.095,.085),.05);
  return d},
 Arm:(fe)=>(x,y,z)=>{const r=fe?.92:1;
  let d=sdRC(x,y,z,.2,1.107,0,.7,1.107,0,.112*r,.082*r);
  d=smin(d,sdE(x,y,z,.8,1.104,.004,.098*r,.092*r,.078*r),.05);   // the hand, a soft mitten
  d=smin(d,sdRC(x,y,z,.755,1.12,.04,.795,1.128,.105,.04*r,.034*r),.03);   // its thumb
  return d},
 Leg:(fe)=>(x,y,z)=>{const r=fe?.94:1;
  let d=sdRC(x,y,z,.165,.5,0,.168,.15,-.005,.14*r,.1*r);
  d=smin(d,Math.max(sdE(x,y,z,.168,.07,.05,.1*r,.085,.165),-y),.06);   // the foot, flat underneath
  return d}};
const NBOX={Body:[[-.42,.28,-.34],[.42,1.36,.36],.045],Arm:[[.06,.96,-.14],[.94,1.26,.18],.036],Leg:[[0,-.02,-.16],[.32,.68,.26],.036]};
// which bones move each point, and how much
function nWeights(part,x,y,z){const W=[],add=(b,w)=>{if(w>1e-3)W.push([b,w])},ss=smooth;
 if(part=='Body'){const a=ss(.56,.7,y),b=ss(.86,1.0,y),c=ss(1.17,1.27,y);add('hips',1-a);add('spine',a*(1-b));add('chest',a*b*(1-c));add('head',a*b*c)}
 else if(part=='Arm'){const s='l',e=ss(.4,.5,x),w=ss(.67,.73,x);add('upperarm'+s,1-e);add('lowerarm'+s,e*(1-w));add('hand'+s,e*w)}
 else{const s='l',k=ss(.33,.25,y),f=ss(.2,.12,y),t=ss(.1,.17,z)*f;add('upperleg'+s,1-k);add('lowerleg'+s,k*(1-f));add('foot'+s,k*f*(1-t));add('toes'+s,k*f*t)}
 W.sort((a,b)=>b[1]-a[1]);const top=W.slice(0,4),s=top.reduce((m,q)=>m+q[1],0);return top.map(q=>[q[0],q[1]/s])}
const NGEO={},NBASE={};
function nBase(part,fe){const k=part+(fe?'f':'m');if(NBASE[k])return NBASE[k];const B=NBOX[part];return NBASE[k]=sNets(NBODY[part](fe),B[0],B[1],B[2])}
// the bones as the pack's parts list them, and each one's rest pose undone, in the character's frame
let NBN=null;
function nBones(){if(NBN)return NBN;const src=partOf('Rogue','Rogue_Body'),R=CHR.Rogue;R.updateMatrixWorld(true);const inv=R.matrixWorld.clone().invert();
 return NBN={names:src.skeleton.bones.map(b=>b.name),inv:src.skeleton.bones.map(b=>new T.Matrix4().multiplyMatrices(inv,b.matrixWorld).invert())}}
/* the part for outfit o: the shape above, its texture coordinates taken from the pack's own part nearest each point (so the
   outfits and uniforms keep their colours where they were), and the clothes' pattern coordinates as the pack's rogue had them */
function nPart(o,P,g,bare){const fe=g=='f',k=o+'|'+P+'|'+g+(bare?'|b':'');if(NGEO[k])return NGEO[k];const kind=P.replace(/Left|Right/,''),right=/Right/.test(P),B=nBase(kind,fe),n=B.attributes.position.count;
 const geo=new T.BufferGeometry(),pos=new Float32Array(n*3),nor=new Float32Array(n*3),bp=B.attributes.position,bn=B.attributes.normal,fx=right?-1:1;
 for(let i=0;i<n;i++){pos[i*3]=bp.getX(i)*fx;pos[i*3+1]=bp.getY(i);pos[i*3+2]=bp.getZ(i);nor[i*3]=bn.getX(i)*fx;nor[i*3+1]=bn.getY(i);nor[i*3+2]=bn.getZ(i)}
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(nor,3));
 const I=Array.from(B.index.array);if(right)for(let t=0;t<I.length;t+=3){const q=I[t+1];I[t+1]=I[t+2];I[t+2]=q}geo.setIndex(I);
 const NB=nBones(),si=new Uint16Array(n*4),sw=new Float32Array(n*4),side=right?'r':'l';
 for(let i=0;i<n;i++){const w=nWeights(kind,bp.getX(i),bp.getY(i),bp.getZ(i));w.forEach(([b,v],q)=>{const nm=kind=='Body'?b:b.slice(0,-1)+side;si[i*4+q]=Math.max(0,NB.names.indexOf(nm));sw[i*4+q]=v})}
 geo.setAttribute('skinIndex',new T.BufferAttribute(si,4));geo.setAttribute('skinWeight',new T.BufferAttribute(sw,4));
 // texture: the nearest point of the pack's part
 const src=partOf(o,o+'_'+P)||partOf('Rogue','Rogue_'+P),M=partM(src===partOf('Rogue','Rogue_'+P)?'Rogue':o,src.name,kind=='Body'?'spine':kind=='Arm'?'upperarm'+side:'upperleg'+side),
  sp=src.geometry.attributes.position,suv=src.geometry.attributes.uv,m=sp.count,S=new Float32Array(m*3),v=new T.Vector3(),uv=new Float32Array(n*2);
 for(let j=0;j<m;j++){v.fromBufferAttribute(sp,j).applyMatrix4(M);S[j*3]=v.x;S[j*3+1]=v.y;S[j*3+2]=v.z}
 if(bare)for(let i=0;i<n;i++){uv[i*2]=suv.getX(0);uv[i*2+1]=suv.getY(0)}
 else{/* the nearest point facing the same way, of the part's main pieces only: a buckle or a pouch standing off the old body
   would otherwise print itself on the new one */
  const sn=src.geometry.attributes.normal,NM=new T.Matrix3().getNormalMatrix(M),SN=new Float32Array(m*3),ok=nMain(src.geometry);
  for(let j=0;j<m;j++){v.fromBufferAttribute(sn,j).applyMatrix3(NM).normalize();SN[j*3]=v.x;SN[j*3+1]=v.y;SN[j*3+2]=v.z}
  for(let i=0;i<n;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];let b=0,bd=1e9;for(let j=0;j<m;j++){if(!ok[j])continue;const dx=S[j*3]-x,dy=S[j*3+1]-y,dz=S[j*3+2]-z,
    d=dx*dx+dy*dy+dz*dz+.004*(1-(SN[j*3]*nor[i*3]+SN[j*3+1]*nor[i*3+1]+SN[j*3+2]*nor[i*3+2]));if(d<bd){bd=d;b=j}}uv[i*2]=suv.getX(b);uv[i*2+1]=suv.getY(b)}}
 if(!bare){/* specks smoothed away: each point takes the square of the texture most of its neighbours are in (twice over) */
  const nb=Array.from({length:n},()=>[]);for(let t=0;t<I.length;t+=3)for(let e=0;e<3;e++){const p=I[t+e],q=I[t+(e+1)%3];nb[p].push(q);nb[q].push(p)}
  const cl=i=>(Math.min(7,uv[i*2]*8|0))*4+Math.min(3,uv[i*2+1]*4|0);
  for(let it=0;it<2;it++){const nu=uv.slice();for(let i=0;i<n;i++){const c={};let best=cl(i),bc=0;c[best]=1;for(const j of nb[i]){const k=cl(j);c[k]=(c[k]||0)+1}
    for(const k in c)if(c[k]>bc){bc=c[k];best=+k}if(best!=cl(i)){const j=nb[i].find(j=>cl(j)==best);nu[i*2]=uv[j*2];nu[i*2+1]=uv[j*2+1]}}uv.set(nu)}}
 let UV=uv,POS=pos,NOR=nor,SI=si,SW=sw;
 if(!bare){/* a triangle whose corners fell in different squares of the texture would draw every square between them in
   streaks: it takes its first corner's square whole, the other corners copied with that corner's coordinates */
  const cell=i=>Math.min(7,uv[i*2]*8|0)+','+Math.min(3,uv[i*2+1]*4|0),ex=[],sx=I.slice();
  for(let t=0;t<sx.length;t+=3){const c0=cell(sx[t]);for(let q=1;q<3;q++){const j=sx[t+q];if(cell(j)!=c0){ex.push([j,sx[t]]);sx[t+q]=n+ex.length-1}}}
  if(ex.length){const N2=n+ex.length,grow=(A,k,Ty)=>{const B=new Ty(N2*k);B.set(A);ex.forEach(([j],e)=>{for(let c=0;c<k;c++)B[(n+e)*k+c]=A[j*k+c]});return B};
   POS=grow(pos,3,Float32Array);NOR=grow(nor,3,Float32Array);SI=grow(si,4,Uint16Array);SW=grow(sw,4,Float32Array);UV=grow(uv,2,Float32Array);
   ex.forEach(([,o],e)=>{UV[(n+e)*2]=uv[o*2];UV[(n+e)*2+1]=uv[o*2+1]});
   geo.setAttribute('position',new T.BufferAttribute(POS,3));geo.setAttribute('normal',new T.BufferAttribute(NOR,3));geo.setAttribute('skinIndex',new T.BufferAttribute(SI,4));geo.setAttribute('skinWeight',new T.BufferAttribute(SW,4));geo.setIndex(sx)}}
 geo.setAttribute('uv',new T.BufferAttribute(UV,2));
 // the clothes' coordinates: as uniUP gives them for the rogue's part
 const rp=partOf('Rogue','Rogue_'+P),RM=partM('Rogue',rp.name,kind=='Body'?'spine':kind=='Arm'?'upperarm'+side:'upperleg'+side).clone().invert();rp.updateWorldMatrix(true,false);
 const nn=POS.length/3,up=new Float32Array(nn*3);for(let i=0;i<nn;i++){v.set(POS[i*3],POS[i*3+1],POS[i*3+2]).applyMatrix4(RM).applyMatrix4(rp.matrixWorld);up[i*3]=v.x*fx;up[i*3+1]=v.y;up[i*3+2]=v.z}
 geo.setAttribute('aUP',new T.BufferAttribute(up,3));geo.computeBoundingSphere();return NGEO[k]=geo}
// which points of a part belong to its big pieces (each piece joined by shared corners; the small ones, under an eighth, left out)
function nMain(g){const a=g.attributes.position,n=a.count,ix=g.index,key=i=>a.getX(i).toFixed(4)+','+a.getY(i).toFixed(4)+','+a.getZ(i).toFixed(4),id=new Int32Array(n),mp={};let N=0;
 for(let i=0;i<n;i++){const k=key(i);if(mp[k]==null)mp[k]=N++;id[i]=mp[k]}const par=[...Array(N).keys()],f=x=>par[x]==x?x:(par[x]=f(par[x]));
 const c=ix?ix.count:n,I=t=>ix?ix.getX(t):t;for(let t=0;t<c;t+=3){const A=f(id[I(t)]);par[f(id[I(t+1)])]=A;par[f(id[I(t+2)])]=A}
 const cnt={};for(let i=0;i<n;i++){const r=f(id[i]);cnt[r]=(cnt[r]||0)+1}return Array.from(id,(_,i)=>cnt[f(id[i])]>=n/8)}
// a part made here, skinned to this character's bones
function nSkin(base,bones,geo,mat,name){const NB=nBones(),m=new T.SkinnedMesh(geo,mat);m.name=name;base.add(m);base.updateMatrixWorld(true);
 m.bind(new T.Skeleton(NB.names.map(b=>bones[b]),NB.inv),new T.Matrix4());m.castShadow=true;skinCull(m);return m}
/* ---------- the new head ----------
   One round head (a big skull, a softer jaw, ears, a small nose), and on it, as their own little meshes laid on its surface:
   the eyes (dark, with two glints), the brows, the mouth, and for some faces a mark. Each base face its own eyes, brows and
   mouth; the other faces of the list (FACEV) reshape those. */
const NFACE={Knight:{eye:[1,1],brow:[0,1,0],mo:{t:'open',w:.115,s:.035,o:.065},jaw:1,nose:1},
 Mage:{eye:[1,.84],brow:[.12,.9,0],mo:{t:'line',w:.085,s:.004},jaw:.97,nose:1},
 Rogue:{eye:[1.08,1.08],brow:[-.04,.85,.01],mo:{t:'line',w:.08,s:.028},jaw:.96,nose:.9},
 Barbarian:{eye:[.9,.92],brow:[.1,1.35,-.01],mo:{t:'smirk',w:.1,s:.03},jaw:1.06,nose:1.25}};
function nFaceP(face){const V=FACEV[face],B=NFACE[V?V.b:face]||NFACE.Knight;if(!V)return B;
 return Object.assign({},B,{eye:V.eye?[B.eye[0]*V.eye[0],B.eye[1]*V.eye[1]]:B.eye,brow:V.brow||B.brow,mk:V.mk})}
function nHeadF(fe,F){const jw=F.jaw*(fe?.95:1),ns=F.nose*(fe?.72:1);
 const h0=(x,y,z)=>smin(sdE(x,y,z,0,1.75,0,.54,.49,.5),sdE(x,y,z,0,1.5,.06,.43*jw,.27,.42),.2),zn=surfZ(h0,0,1.545);
 return(x,y,z)=>{const ax=Math.abs(x);let d=h0(x,y,z);
  d=smin(d,sdE(ax,y,z,.525,1.63,-.02,.065,.115,.085),.05);   // the ears
  return smin(d,sdE(x,y,z,0,1.545,zn,.05*ns,.046*ns,.05*ns),.045)}}   // the nose
// where the surface is, looking at the face from in front
function surfZ(f,x,y){let z=1;for(let i=0;i<80;i++){const d=f(x,y,z);if(d<4e-4)break;z-=d*.8}return z}
function sNorm(f,x,y,z){const e=1e-3;return new T.Vector3(f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)).normalize()}
// a little mesh builder: shapes added with a placement and a colour, all in one geometry
function nMerge(){const P=[],N=[],C=[],I=[],v=new T.Vector3(),nm=new T.Matrix3(),col=new T.Color();
 return{add(g,m,c){g=g.index?g:g;const a=g.attributes.position,n=g.attributes.normal,o=P.length/3;nm.getNormalMatrix(m);col.set(c);
   for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(col.r,col.g,col.b)}
   if(g.index)for(const i of g.index.array)I.push(o+i);else for(let i=0;i<a.count;i++)I.push(o+i)},
  raw(p,n,c,ix){const o=P.length/3;col.set(c);for(let i=0;i<p.length;i++){P.push(p[i].x,p[i].y,p[i].z);N.push(n[i].x,n[i].y,n[i].z);C.push(col.r,col.g,col.b)}for(const i of ix)I.push(o+i)},
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g}}}
// a tube through points, each with its own radius (round, closed at the ends)
function tubeG(pts,rad,seg=7){const P=[],N=[],I=[],n=pts.length,t=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),up=new T.Vector3(0,1,0);
 for(let i=0;i<n;i++){t.subVectors(pts[Math.min(n-1,i+1)],pts[Math.max(0,i-1)]).normalize();a.crossVectors(t,Math.abs(t.y)>.9?new T.Vector3(1,0,0):up).normalize();b.crossVectors(t,a);
  for(let k=0;k<seg;k++){const q=k/seg*Math.PI*2,c=Math.cos(q),s=Math.sin(q),nx=a.x*c+b.x*s,ny=a.y*c+b.y*s,nz=a.z*c+b.z*s;P.push(new T.Vector3(pts[i].x+nx*rad[i],pts[i].y+ny*rad[i],pts[i].z+nz*rad[i]));N.push(new T.Vector3(nx,ny,nz))}}
 for(let i=0;i<n-1;i++)for(let k=0;k<seg;k++){const p=i*seg+k,q=i*seg+(k+1)%seg;I.push(p,q,p+seg,q,q+seg,p+seg)}
 for(const[e,d]of[[0,-1],[n-1,1]]){const c=P.length;t.subVectors(pts[e],pts[e-d]||pts[e+(d<0?1:-1)]).normalize();if(d<0)t.negate();P.push(pts[e].clone());N.push(t.clone().multiplyScalar(d<0?-1:1));
  for(let k=0;k<seg;k++){const p=e*seg+k,q=e*seg+(k+1)%seg;if(d<0)I.push(c,p,q);else I.push(c,q,p)}}
 return{p:P,n:N,i:I}}
const NHEAD={};
function nHead(fe,face){const k=(fe?'f':'m')+face;if(NHEAD[k])return NHEAD[k];const F=nFaceP(face),f=nHeadF(fe,F);
 const head=sNets(f,[-.66,1.16,-.56],[.66,2.3,.62],.046);
 const S=(x,y,dz=0)=>{const z=surfZ(f,x,y),n=sNorm(f,x,y,z);return{p:new T.Vector3(x,y,z).addScaledVector(n,dz),n}};
 const M=nMerge(),BR=nMerge(),q=new T.Quaternion(),Z=new T.Vector3(0,0,1),m4=new T.Matrix4(),sph=new T.SphereGeometry(1,12,8);
 const blob=(x,y,r,c,dz,lx=0,ly=0)=>{const s=S(x,y,0);q.setFromUnitVectors(Z,s.n);m4.compose(s.p.clone().addScaledVector(s.n,dz),q,new T.Vector3(...r));if(lx||ly)m4.multiply(new T.Matrix4().makeTranslation(lx,ly,0));M.add(sph,m4,c)};
 // the eyes: dark ovals set into the face, a big glint and a small one up to one side
 const[ew,eh]=F.eye,ex=.2,ey=1.635,a=.07*ew,b=.094*eh,dep=.03;
 for(const s of[-1,1]){const c=S(s*ex,ey,0);q.setFromUnitVectors(Z,c.n);const base=c.p.clone().addScaledVector(c.n,-.006);
  m4.compose(base,q,new T.Vector3(a,b,dep));M.add(sph,m4,'#1c1410');
  for(const[gx,gy,gr]of[[-.38,.38,.3],[.32,-.4,.14]]){const lx=gx*a,ly=gy*b,lz=dep*Math.sqrt(Math.max(0,1-gx*gx-gy*gy))+.002;
   m4.compose(base.clone().add(new T.Vector3(lx,ly,lz).applyQuaternion(q)),q,new T.Vector3(gr*a,gr*a,gr*a*.4));M.add(sph,m4,'#ffffff')}
  if(fe){// a dark lash line along the top of each eye, flicked out at the corner
   const pts=[],rad=[];for(let i=0;i<=8;i++){const t=i/8,ang=Math.PI*(.62-.6*t);let p=S(s*(ex+Math.cos(ang)*a*1.08),ey+Math.sin(ang)*b*1.06,.006).p;if(t>.85){p.x+=s*.012*(t-.85)/.15*2;p.y+=.02*(t-.85)/.15}pts.push(p);rad.push(.009+.004*t)}
   const tb=tubeG(pts,rad,5);M.raw(tb.p,tb.n,'#140e0c',tb.i)}}
 // the brows: a tapering stroke over each eye, laid on the skin
 const[bt,bth,bl]=F.brow;for(const s of[-1,1]){const pts=[],rad=[];for(let i=0;i<=10;i++){const t=i/10,x=s*(.085+t*.235),y=1.795+bl+(eh-1)*.05+bt*.07*(.5-t)*2*.5+(fe?.032:.02)*Math.sin(Math.PI*t);
   pts.push(S(x,y,.012).p);rad.push(bth*(fe?.011:.019)*(1.05-.35*t)*Math.min(1,.35+t*4,.35+(1-t)*4))}
  const tb=tubeG(pts,rad,6);BR.raw(tb.p,tb.n,'#ffffff',tb.i)}
 // the mouth
 const mo=F.mo,ym=1.405,lip=fe?'#c25a62':'#5a2a24',W=mo.w*(fe?.85:1),top=x=>ym+mo.s*(x/W)**2+(mo.t=='smirk'?.018*x/W:0);
 if(mo.t=='open'){const n=12,P=[],N=[],I=[],C=[[0,'#6a1e22'],[.28,'#f4efe6']];
  for(const[f0,c]of C){P.length=N.length=I.length=0;for(let i=0;i<=n;i++){const x=-W+2*W*i/n,u=x/W,y0=top(x),y1=y0-mo.o*(1-u*u)*(f0?f0:1),y2=f0?y0:y0;
    const A=S(x,y2,.004+(f0?.001:0)),B=S(x,y1,.004+(f0?.001:0));P.push(A.p,B.p);N.push(A.n,B.n)}
   for(let i=0;i<n;i++){const p=i*2;I.push(p,p+1,p+2,p+2,p+1,p+3)}M.raw(P,N,c,I)}}
 else{const pts=[],rad=[];for(let i=0;i<=10;i++){const x=-W+2*W*i/10;pts.push(S(x,top(x),.006).p);rad.push((fe?.014:.011)*(1-.45*Math.abs(x/W)**2))}const tb=tubeG(pts,rad,6);M.raw(tb.p,tb.n,lip,tb.i)}
 // marks
 const blush=fe||F.mk=='blush';if(blush)for(const s of[-1,1])blob(s*.3,1.49,[.075,.042,.01],fe&&F.mk!='blush'?'#f0a39a':'#f08585',.002);
 if(F.mk=='freckle')for(const s of[-1,1])for(const[dx,dy]of[[0,0],[.05,.02],[-.04,.025],[.02,-.035],[-.05,-.02],[.06,-.025]])blob(s*(.3+dx),1.52+dy,[.011,.011,.004],'#a0603c',.001);
 if(F.mk=='mole')blob(.16,1.44,[.014,.014,.006],'#2a1a14',.002);
 if(F.mk=='scar'){const pts=[],rad=[];for(let i=0;i<=8;i++){const t=i/8;pts.push(S(-.27+.12*t,1.86-.3*t,.004).p);rad.push(.011)}const tb=tubeG(pts,rad,5);M.raw(tb.p,tb.n,'#c98a7c',tb.i);
  for(const t of[.25,.5,.75]){const c=S(-.27+.12*t,1.86-.3*t,.006);q.setFromUnitVectors(Z,c.n);m4.compose(c.p,q,new T.Vector3(.035,.006,.004));m4.multiply(new T.Matrix4().makeRotationZ(.4));M.add(sph,m4,'#b07a6c')}}
 return NHEAD[k]={head:nRigid(head),feat:nRigid(M.geo()),brow:nRigid(BR.geo())}}
// all on the head bone
function nRigid(g){const n=g.attributes.position.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4),h=nBones().names.indexOf('head');for(let i=0;i<n;i++){si[i*4]=h;sw[i*4]=1}
 g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));g.computeBoundingSphere();return g}
// the head's skin: the colour the body's skin comes out as (its texture is written byte for byte, read as sRGB)
const NMAT={};
function nSkinMat(skin,zom){const k='s'+skin+zom;if(NMAT[k])return NMAT[k];const h={};skinC(skin,zom).getHSL(h);const c=new T.Color().setHSL(h.h,h.s*(zom?1:.95),clamp(h.l*.97,0,1));
 const m=srcMat('Rogue').clone();m.map=null;m.color=new T.Color().setRGB(c.r,c.g,c.b,T.SRGBColorSpace);return NMAT[k]=m}
function nFeatMat(){return NMAT.f||(NMAT.f=new T.MeshStandardMaterial({vertexColors:true,roughness:.42}))}
function nHairMat(c){const k='h'+c;return NMAT[k]||(NMAT[k]=new T.MeshStandardMaterial({color:c,roughness:.78}))}
const HEADSC={L:1,M:.88,S:.76};
/* ---------- hair and beard: shells over the head ----------
   The head's own surface pushed out (thicker on top), kept above a hairline, a strand groove in its light, and each style's
   own volumes (a quiff, a bun, a braid, sideburns) blended on */
const NHR={};
// the triangles deep inside the head (where the hair's cut passes through it) are never seen: dropped, and the points they alone used
function nHidden(g,H){const p=g.attributes.position,I=g.index.array,keep=[],c=new T.Vector3();
 for(let t=0;t<I.length;t+=3){c.set(0,0,0);for(let q=0;q<3;q++)c.x+=p.getX(I[t+q])/3,c.y+=p.getY(I[t+q])/3,c.z+=p.getZ(I[t+q])/3;if(H(c.x,c.y,c.z)>-.012)keep.push(I[t],I[t+1],I[t+2])}
 const map=new Int32Array(p.count).fill(-1),P=[],N=[],nr=g.attributes.normal;let k=0;for(const i of keep)if(map[i]<0){map[i]=k++;P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(nr.getX(i),nr.getY(i),nr.getZ(i))}
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setIndex(keep.map(i=>map[i]));return o}
function nHeadBase(fe){const jw=fe?.95:1;return(x,y,z)=>smin(sdE(x,y,z,0,1.75,0,.54,.49,.5),sdE(x,y,z,0,1.5,.06,.43*jw,.27,.42),.2)}
const smax=(a,b,k)=>-smin(-a,-b,k);
function nHairF(st,fe){const H=nHeadBase(fe),ss=smooth;
 /* a cap of hair: the head's surface pushed out by t, above a hairline yl (the forehead's line yf(x) in front, the nape yn at the
    back, the ears' tops ys at the sides), thinner near its edge, its edge rounded */
 const cap=(x,y,z,t,yf,yn,ys)=>{const w=ss(-.15,.3,z),ear=ss(.3,.46,Math.abs(x))*ss(-.3,-.05,z)*(1-ss(.1,.3,z)),yl=Math.max(yn+(yf-yn)*w,ear*ys),e=y-yl;
  t*=.65+.35*ss(0,.16,e);return smax(H(x,y,z)-t-.005*Math.sin(Math.atan2(x,z)*26+y*3),-e,.025)};
 const shell=(d,x,y,z,a,b)=>Math.max(d,-H(x,y,z)-a,H(x,y,z)-b);   // a lock lying on the head, between a below and b above its surface
 if(st=='Knight')return(x,y,z)=>{const ax=Math.abs(x);let d=cap(x,y,z,.035+.045*ss(1.9,2.2,y)-.012*ss(.3,.5,ax),1.95+.02*Math.cos(x*16)-.03*ss(.2,.4,ax),1.4,1.74);
  return smin(d,sdE(x,y,z,.04,2.19,.3,.27,.1,.16),.07)};   // the front swept up into a quiff
 if(st=='Mage')return(x,y,z)=>{const ax=Math.abs(x);let d=cap(x,y,z,.03+.02*ss(1.95,2.2,y),1.98-.06*ss(.25,.45,ax),1.45,1.75);
  d=smin(d,sdS(x,y,z,0,2.02,-.52,.17),.07);return Math.min(d,sdE(x,y,z,0,1.93,-.45,.13,.045,.07))};   // the bun, and its band
 if(st=='Rogue')return(x,y,z)=>{const ax=Math.abs(x);let d=cap(x,y,z,.035+.02*ss(1.95,2.2,y),1.83+.1*ss(-.35,.35,x)+.015*Math.sin(x*34),1.3,1.62);
  d=smin(d,Math.max(sdE(x,y,z,0,1.48,-.3,.5,.36,.28),-z-.05),.1);   // down the back of the head
  d=smin(d,shell(sdE(ax,y,z,.46,1.58,.14,.08,.22,.12),x,y,z,.02,.05),.04);   // a lock in front of each ear
  for(let i=0;i<5;i++){const yy=1.3-i*.085,s=.075-i*.006;d=smin(d,sdE(x,y,z,0,yy,-.47-i*.01,s,s*.75,s*.8),.025)}   // the braid
  return smin(d,sdS(x,y,z,0,.86,-.5,.035),.04)};
 // short and close, with sideburns down in front of the ears
 return(x,y,z)=>{const ax=Math.abs(x);let d=cap(x,y,z,.03+.015*ss(1.95,2.2,y),1.94+.015*Math.cos(x*20),1.42,1.74);
  return smin(d,shell(sdE(ax,y,z,.47,1.6,.1,.06,.16,.1),x,y,z,.02,.035),.03)}}
function nHair(st,fe){const k=st+fe;if(NHR[k])return NHR[k];return NHR[k]=nRigid(nHidden(sNets(nHairF(st,fe),[-.7,.75,-.78],[.7,2.42,.66],.036),nHeadBase(fe)))}
// a full beard over the jaw, open at the mouth
function nBeard(){if(NHR.beard)return NHR.beard;const H=nHeadBase(false),ss=smooth;
 const f=(x,y,z)=>{const ax=Math.abs(x),t=.035+.025*ss(1.42,1.25,y)+.004*Math.sin(x*60+y*20);
  let d=smax(H(x,y,z)-t,y-(1.5+.12*ss(.22,.44,ax)),.03);d=smax(d,-z-.05,.03);
  d=smax(d,-sdE(x,y,z,0,1.4,.5,.1,.04,.3),.02);   // the mouth
  return smin(d,Math.max(sdE(x,y,z,0,1.452,surfZ(H,0,1.45),.13,.032,.05),-H(x,y,z)-.01),.02)};   // the moustache
 return NHR.beard=nRigid(nHidden(sNets(f,[-.66,1.0,-.3],[.66,1.75,.7],.034),H))}
// the pack's hood, a little larger, so the round head stays inside it
const NGROW={};
function nGrow(c,name,k=1.15){const key=c+name;if(NGROW[key])return NGROW[key];const src=partOf(c,name),M=partM(c,name),Mi=M.clone().invert(),g=src.geometry.clone(),a=g.attributes.position,f=new Float32Array(a.count*3),v=new T.Vector3(),C=new T.Vector3(0,1.72,-.02);
 for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(M).sub(C).multiplyScalar(k).add(C).applyMatrix4(Mi);f[i*3]=v.x;f[i*3+1]=v.y;f[i*3+2]=v.z}g.setAttribute('position',new T.BufferAttribute(f,3));return NGROW[key]=g}
// the hats made here were set on the pack's square heads: the round one narrows sooner, so the wide ones sit a little lower
const HATDY={fedora:.1,cowboy:.1,sunhat:.1,straw:.1,bucket:.08,boonie:.08,beret:.06,coi:.03,nonla:.04};

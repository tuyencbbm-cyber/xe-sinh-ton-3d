
/* ---------- scene build ---------- */
const _m=new T.Matrix4(),_m2=new T.Matrix4(),_q=new T.Quaternion(),_p=new T.Vector3(),_s=new T.Vector3(),_e=new T.Euler(),_c=new T.Color(),_v=new T.Vector3();
const ZERO=new T.Matrix4().makeScale(0,0,0),WIND={value:0};
const MC={};const STD=(c,o={})=>{const k=c+JSON.stringify(o);return MC[k]||(MC[k]=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.75},o)))};
function windMat(src,amp,g){const m=src.clone();m.onBeforeCompile=sh=>{sh.uniforms.uTime=WIND;sh.vertexShader='uniform float uTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
vec4 wp0=instanceMatrix*vec4(0.,0.,0.,1.);
#else
vec4 wp0=vec4(0.);
#endif
float sw=sin(uTime*1.7+wp0.x*.21+wp0.z*.17)*${amp.toFixed(3)}*max(position.y,0.);
transformed.x+=sw;transformed.z+=sw*.6;`);if(g)sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+GREEN)};m.customProgramCacheKey=()=>'wind'+amp+(g?'g':'');return m}
// the cone trees' palette is a bright teal: pulled toward a softer leaf green (their brown trunks only warm up a little)
const GREEN='diffuseColor.rgb=vec3(diffuseColor.r*.95+diffuseColor.g*.16,diffuseColor.g*.9+diffuseColor.r*.04,diffuseColor.b*.42+diffuseColor.g*.03);';
function partsOf(name){const root=LIB[name];root.updateMatrixWorld(true);const out=[];root.traverse(o=>{if(o.isMesh)out.push({geo:o.geometry,mat:o.material,m:o.matrixWorld.clone()})});return out}
/* instanced props. With a cull radius (cull) only the instances near the camera are handed to the GPU, and the
   shadow pass gets a second copy holding just those that can throw a shadow into the sun's shadow box: before this
   every tree, bush and berry on the map was drawn each frame, twice */
const CULLED=[],shL=new T.Vector3();let shX=1e9,shZ=1e9,shE=0;
const upR=(a,s,n)=>{a.addUpdateRange(s,n);a.needsUpdate=true};
class Inst{
 constructor(src,n,{scale=1,cast=true,recv=true,lift=0,mat=null,colors=false,cull=0}={}){this.n=Math.max(1,n);this.base=scale;this.lift=lift;this.cull=cull;
  const parts=typeof src=='string'?partsOf(src):src;
  this.parts=parts.map(p=>{const mt=mat?mat(p.mat):p.mat,im=new T.InstancedMesh(p.geo,mt,this.n);im.castShadow=cast&&!cull;im.receiveShadow=recv;im.frustumCulled=false;for(let i=0;i<this.n;i++)im.setMatrixAt(i,ZERO);if(colors&&!p.nc){_c.set('#fff');for(let i=0;i<this.n;i++)im.setColorAt(i,_c)}scene.add(im);
   const o={im,m:p.m||new T.Matrix4()};
   if(cull){im.count=0;o.M=new Float32Array(this.n*16);if(colors&&!p.nc)o.C=new Float32Array(this.n*3).fill(1);
    // shadow-only copy: it draws nothing in the main pass (count 0) and its casters in the shadow pass
    if(cast){const sh=new T.InstancedMesh(p.geo,mt,this.n);sh.castShadow=true;sh.receiveShadow=false;sh.frustumCulled=false;sh.count=sh.k=0;sh.onBeforeShadow=()=>{sh.count=sh.k};sh.onAfterShadow=()=>{sh.count=0};scene.add(sh);o.sh=sh}}
   return o});
  if(cull){const N=this.n;let R=0;for(const p of this.parts){const g=p.im.geometry;if(!g.boundingSphere)g.computeBoundingSphere();_v.copy(g.boundingSphere.center).applyMatrix4(p.m);R=Math.max(R,_v.length()+g.boundingSphere.radius*p.m.getMaxScaleOnAxis())}
   // per instance: x, y, z and its radius; on: shown; sl/ss: its slot in the main and the shadow copy (-1: not there)
   this.R=R*scale;this.P=new Float32Array(N*4);this.on=new Uint8Array(N);this.sl=new Int32Array(N).fill(-1);this.ss=new Int32Array(N).fill(-1);this.cx=this.cz=1e9;this.cr=0;this.dirty=this.sdirty=true;this.shad=cast;CULLED.push(this)}}
 set(i,x,y,z,ry=0,s=1,rx=0,rz=0,sy=1){_e.set(rx,ry,rz);_q.setFromEuler(_e);const k=s*this.base;_p.set(x,y+this.lift*k,z);_s.set(k,k*sy,k);_m.compose(_p,_q,_s);
  if(this.cull){const P=this.P,j=i*4,a=this.sl[i],b=this.ss[i];P[j]=x;P[j+1]=_p.y;P[j+2]=z;P[j+3]=this.R*s*Math.max(1,sy);this.on[i]=1;
   for(const p of this.parts){_m2.multiplyMatrices(_m,p.m);_m2.toArray(p.M,i*16);if(a>=0){_m2.toArray(p.im.instanceMatrix.array,a*16);upR(p.im.instanceMatrix,a*16,16)}if(b>=0&&p.sh){_m2.toArray(p.sh.instanceMatrix.array,b*16);upR(p.sh.instanceMatrix,b*16,16)}}
   if(a<0){const dx=x-this.cx,dz=z-this.cz,rr=this.cr+P[j+3];if(dx*dx+dz*dz<rr*rr)this.dirty=true}
   if(b<0&&this.shad&&Math.hypot(x-shX,z-shZ)<300)this.sdirty=true;return}
  for(const p of this.parts){_m2.multiplyMatrices(_m,p.m);p.im.setMatrixAt(i,_m2);p.im.instanceMatrix.needsUpdate=true}}
 hide(i){if(this.cull){if(!this.on[i])return;this.on[i]=0;const a=this.sl[i],b=this.ss[i];for(const p of this.parts){if(a>=0){ZERO.toArray(p.im.instanceMatrix.array,a*16);upR(p.im.instanceMatrix,a*16,16)}if(b>=0&&p.sh){ZERO.toArray(p.sh.instanceMatrix.array,b*16);upR(p.sh.instanceMatrix,b*16,16)}}return}
  for(const p of this.parts){p.im.setMatrixAt(i,ZERO);p.im.instanceMatrix.needsUpdate=true}}
 color(i,c){_c.set(c);if(this.cull){const a=this.sl[i];for(const p of this.parts){if(p.C)_c.toArray(p.C,i*3);if(a>=0&&p.im.instanceColor){_c.toArray(p.im.instanceColor.array,a*3);upR(p.im.instanceColor,a*3,3)}}return}
  for(const p of this.parts)if(p.im.instanceColor){p.im.setColorAt(i,_c);p.im.instanceColor.needsUpdate=true}}
 // the main copy: every shown instance within r of (cx,cz)
 build(cx,cz,r){this.cx=cx;this.cz=cz;this.cr=r;this.dirty=false;const P=this.P,on=this.on,sl=this.sl;let k=0;
  for(let i=0;i<this.n;i++){sl[i]=-1;if(!on[i])continue;const j=i*4,dx=P[j]-cx,dz=P[j+2]-cz,rr=r+P[j+3];if(dx*dx+dz*dz>rr*rr)continue;sl[i]=k;
   for(const p of this.parts){const d=p.im.instanceMatrix.array,M=p.M,o=i*16,w=k*16;for(let q=0;q<16;q++)d[w+q]=M[o+q];if(p.C){const dc=p.im.instanceColor.array,C=p.C;dc[k*3]=C[i*3];dc[k*3+1]=C[i*3+1];dc[k*3+2]=C[i*3+2]}}k++}
  for(const p of this.parts){p.im.count=k;const a=p.im.instanceMatrix;a.clearUpdateRanges();upR(a,0,Math.max(16,k*16));if(p.C){const c=p.im.instanceColor;c.clearUpdateRanges();upR(c,0,Math.max(3,k*3))}}}
 // the shadow copy: every shown instance near the shadow camera's axis (through (cx,0,cz) along L), as far as the box reaches
 buildSh(cx,cz,L,R0){this.sdirty=false;const P=this.P,on=this.on,ss=this.ss;let k=0;
  for(let i=0;i<this.n;i++){ss[i]=-1;if(!on[i])continue;const j=i*4,r=P[j+3],vx=P[j]-cx,vy=P[j+1],vz=P[j+2]-cz,t=vx*L.x+vy*L.y+vz*L.z,rr=R0+r;
   if(t>150+r||t<-250-r||vx*vx+vy*vy+vz*vz-t*t>rr*rr)continue;ss[i]=k;
   for(const p of this.parts)if(p.sh){const d=p.sh.instanceMatrix.array,M=p.M,o=i*16,w=k*16;for(let q=0;q<16;q++)d[w+q]=M[o+q]}k++}
  for(const p of this.parts)if(p.sh){p.sh.k=k;const a=p.sh.instanceMatrix;a.clearUpdateRanges();upR(a,0,Math.max(16,k*16))}}
}
// once a frame, before drawing: the main copies follow the camera (radius: their own, at most a bit past the fog),
// the shadow copies follow the sun's shadow box (moved 2.5 m, or the light turned about 0.75 degrees)
function updInst(){const q=QL[qual],vr=scene.fog.far*1.4,cx=camera.position.x,cz=camera.position.z,sh=q.sh>0&&sun.castShadow;let shM=false;
 if(sh){const t=sun.target.position;_v.copy(sun.position).sub(t).normalize();if(Math.hypot(t.x-shX,t.z-shZ)>2.5||_v.dot(shL)<.99991||shE!=q.ext){shX=t.x;shZ=t.z;shL.copy(_v);shE=q.ext;shM=true}}
 const R0=q.ext*1.415+6;
 for(const I of CULLED){const r=Math.min(I.cull,vr);if(I.dirty||Math.abs(r*1.06-I.cr)>r*.06||Math.hypot(cx-I.cx,cz-I.cz)>r*.06)I.build(cx,cz,r*1.06);
  if(sh&&I.shad&&(shM||I.sdirty))I.buildSh(shX,shZ,shL,R0)}}
// meshes and glows past the fog, and characters past QL.cr, go off the camera's layer (layer 1, which nothing looks at): they then skip the frustum test, the draw
// and the shadow pass. The whole scene is looked at every 0.4 s (or at once after a jump), so new things are picked up
// (also at once when the fog lifts, e.g. coming up from a dive, or the quality changes)
let farT=0,farX=1e9,farZ=1e9,farV=0,farC=0;const _sp=new T.Sphere();
function farCull(dt){const cx=camera.position.x,cz=camera.position.z,vr=scene.fog.far*1.4+20,cr=QL[qual].cr;farT-=dt;
 if(farT>0&&Math.hypot(cx-farX,cz-farZ)<25&&vr<farV*1.1&&cr==farC)return;farT=.4;farX=cx;farZ=cz;farV=vr;farC=cr;
 // a character (its root carries userData.chr) goes as one, with what it wears and holds
 const walk=o=>{if(o.userData.chr){const e=o.matrixWorld.elements,m=Math.hypot(e[12]-cx,e[14]-cz)>cr?2:1;o.traverse(q=>{if(q.isMesh)q.layers.mask=m});return}
  // what the fog does not hide (the moon, clouds: material.fog false) is never cut by distance either
  if(((o.isMesh&&!o.isInstancedMesh)||o.isSprite)&&o.material.fog!==false){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();_sp.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);o.layers.mask=Math.hypot(_sp.center.x-cx,_sp.center.z-cz)-_sp.radius>vr?2:1}
  for(const c of o.children)walk(c)};
 walk(scene)}
function place(name,x,z,{s=1,ry=0,y=null,cast=true,recv=true,lift=true}={}){const o=LIB[name].clone();o.scale.setScalar(s);o.rotation.y=ry;o.position.set(x,(y==null?hAt(x,z):y)+(lift?-META[name].box.min.y*s:0),z);o.traverse(q=>{if(q.isMesh){q.castShadow=cast;q.receiveShadow=recv}});scene.add(o);return o}
function txtTex(t,bg,fg,w=256,h=64,fs=34){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font=`900 ${fs}px "Be Vietnam Pro",sans-serif`;{const tw=g.measureText(t).width;if(tw>w*.92){fs=Math.floor(fs*w*.92/tw);g.font=`900 ${fs}px "Be Vietnam Pro",sans-serif`}}g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2+2);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;return tx}
function glowTex(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,240,200,1)');gr.addColorStop(.25,'rgba(255,200,120,.55)');gr.addColorStop(1,'rgba(255,160,60,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const GLOWT=glowTex(),glows=[],lampSrc=[];
function glow(x,y,z,s=3,c='#ffd59a',light=true){const sp=new T.Sprite(new T.SpriteMaterial({map:GLOWT,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));sp.position.set(x,y,z);sp.scale.set(s,s,1);scene.add(sp);glows.push(sp);if(light)lampSrc.push({x,y,z,c});return sp}

let sun,hemi,sky,envSky,pmrem,envRT=null,stars,moon,flash,lightPool=[],iCloud=[],clouds=[],water=[],waterNM,rain,rainGeo,rainPos,drops3,grassC={x:1e9,z:1e9},iGrass,iFlow,TREES={},STUMP={},ROCKS={},WRECK={},iBush,iBerry,iClump;
const RN=1400;
/* broadleaf trees (procedural, low poly): leaf_A has a round crown, leaf_B a tiered, spreading one (the shape of
   bàng and phượng). The crown is lit in grey steps and takes its colour per tree from the instance colour (TREEC),
   so the same model gives green trees and, now and then, a flowering phượng or bằng lăng; the trunk keeps its own. */
const LEAFP={};
function mkLeafTrees(){
 const jit=(g,a,sd)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=Math.round(x*97)*7+Math.round(y*89)*13+Math.round(z*83)+sd;p.setXYZ(i,x+(hash(k,1)-.5)*a,y+(hash(k,2)-.5)*a,z+(hash(k,3)-.5)*a)}};
 // one crown blob: a jittered icosahedron or dodecahedron, flat lit, darker underneath and at its bottom, each face a little different
 const blob=(det,r,x,y,z,sx,sy,sz,sd,lo=.5)=>{let g=det?new T.IcosahedronGeometry(r,1):new T.DodecahedronGeometry(r,0);g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');jit(g,r*.28,sd);g.scale(sx,sy,sz);g.translate(x,y,z);
  const p=g.attributes.position,n=p.count,c=new Float32Array(n*3);for(let f=0;f<n;f+=3){const fy=(p.getY(f)+p.getY(f+1)+p.getY(f+2))/3,t=Math.min(1,Math.max(0,(fy-(y-r*sy))/(2*r*sy))),v=(lo+(1-lo)*t)*(.9+hash(f,sd)*.2);for(let k=0;k<3;k++)c.set([v,v,v*.96],(f+k)*3)}
  g.setAttribute('color',new T.BufferAttribute(c,3));return g};
 const wood=(rb,rt,h,x0,y0,z0,rx,rz,seg,sd,bend=0)=>{let g=new T.CylinderGeometry(rt,rb,h,seg,bend?2:1,true);g=g.toNonIndexed();g.deleteAttribute('uv');const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const t=p.getY(i)/h+.5;p.setX(i,p.getX(i)+Math.sin(t*Math.PI)*bend)}g.translate(0,h/2,0);g.rotateZ(rz);g.rotateX(rx);g.translate(x0,y0,z0);
  const n=p.count,c=new Float32Array(n*3),A=new T.Color('#5a3f2c'),B=new T.Color('#86644a');for(let f=0;f<n;f+=3){const v=.92+hash(f,sd)*.16,t=Math.min(1,Math.max(0,(p.getY(f)-y0)/4));for(let k=0;k<3;k++)c.set([(A.r+(B.r-A.r)*t)*v,(A.g+(B.g-A.g)*t)*v,(A.b+(B.b-A.b)*t)*v],(f+k)*3)}
  g.setAttribute('color',new T.BufferAttribute(c,3));return g};
 const bark=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true}),leaf=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,flatShading:true});leaf.userData.crown=1;
 const D={
  leaf_A:{w:[wood(.3,.17,3.2,0,0,0,0,0,6,1,.12),wood(.11,.06,1.5,.1,2.3,0,0,-.85,5,2),wood(.1,.05,1.3,-.05,2.6,.05,.75,.5,5,3)],
   c:[blob(0,1.9,0,4.35,0,1.08,.84,1.02,11),blob(0,1.25,1.35,3.75,.35,1,.85,1,12),blob(0,1.2,-1.2,3.85,-.55,1,.85,1,13),blob(0,1.1,.15,3.6,-1.35,1,.8,1,14),blob(0,1.05,-.35,5.35,.4,1,.8,1,15,.62),blob(0,.95,-.45,3.5,1.25,1,.8,1,16)]},
  leaf_B:{w:[wood(.32,.16,3.6,0,0,0,0,0,6,4,-.15),wood(.12,.06,2,.05,2.5,0,0,-.95,5,5,.1),wood(.11,.05,1.9,0,2.8,0,.95,.6,5,6),wood(.1,.05,1.6,0,3.1,0,-.9,.3,5,7)],
   c:[blob(0,2.6,0,3.95,0,1.02,.34,1,21,.42),blob(0,1.35,1.75,3.75,.6,1,.42,1.05,22,.42),blob(0,1.3,-1.7,3.85,-.4,1,.42,1,23,.42),blob(0,1.8,.2,5,.1,1,.4,1,24,.45),blob(0,1.05,-.3,5.75,-.2,1,.55,1,25,.55)]}};
 for(const m in D){const w=mergeGeometries(D[m].w),c=mergeGeometries(D[m].c);LEAFP[m]=[{geo:w,mat:bark,nc:1},{geo:c,mat:leaf}];
  const g=new T.Group();g.name=m;g.add(new T.Mesh(w,bark),new T.Mesh(c,leaf.clone()));g.children[1].material.color.set('#5f9a40');LIB[m]=g;g.updateMatrixWorld(true);const b=new T.Box3().setFromObject(g);META[m]={box:b,size:b.getSize(new T.Vector3())}}}
// per-tree colour: broadleaf crowns get a green from a small range (and 1 in 14 is in flower), the old cone trees are
// pulled from teal toward green, pines only change a little in brightness
const LEAFC=['#5f9a40','#6aa544','#4f8c3a','#77a94a','#5a9248','#82ad45'],FLOWER={leaf_B:['#d8452c','#e0632e'],leaf_A:['#9f7fc8','#e6c23c']};
function TREEC(o){if(o.tc)return o.tc;const h=hash(o.x*7|0,o.z*7|0),h2=hash(o.z*5|0,o.x*3|0),c=new T.Color();
 if(o.m[0]=='l'){const f=FLOWER[o.m];c.set(h<.07?f[h2<.6?0:1]:LEAFC[h2*LEAFC.length|0]).multiplyScalar(.92+h*.16)}
 else if(o.m[0]=='p')c.setRGB(1,1,1).multiplyScalar(.88+h*.2);
 else{c.setRGB(1,1,.92).multiplyScalar(.84+h*.24);c.r*=.9+h2*.22}
 return o.tc='#'+c.getHexString()}
/* The ground mesh samples the height map every 6-9 m and draws flat triangles in between, while hAt reads a 2 m grid:
   on steep ground (the Cầu Vàng mountain, river banks) the two parted by up to a few metres, so people, zombies and
   cars sank into the slope or hung above it. Once the mesh is built, the 2 m grid takes the mesh's own surface, except
   where something is walked on that the mesh does not draw (bridges, the pier, the port, landmark decks). Everything
   placed on the ground from here on (roads, props, characters, vehicles) then stands on what is drawn. */
function terrFit(p,N,SZ){const st=SZ/N,W=N+1,o=WS/2-SZ/2,walk=(x,z)=>lmDeck(x,z)>-1e8||bridgeAt(x,z)||onPier(x,z)||inPort(x,z,1.5);const lift=[...palms,...deco].map(q=>hAt(q.x,q.z));
 const bad=new Uint8Array(W*W);for(let iz=0;iz<W;iz++)for(let ix=0;ix<W;ix++){const x=o+ix*st,z=o+iz*st;if(x>-st&&z>-st&&x<WS+st&&z<WS+st&&walk(x,z))bad[iz*W+ix]=1}
 for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const x=i*2,z=j*2,gx=(x-o)/st,gz=(z-o)/st,ix=Math.min(N-1,gx|0),iz=Math.min(N-1,gz|0),fx=gx-ix,fz=gz-iz,A=iz*W+ix,B=A+W,C=B+1,D=A+1;
  if(bad[A]|bad[B]|bad[C]|bad[D]||walk(x,z))continue;const a=p.getY(A),b=p.getY(B),c=p.getY(C),d=p.getY(D);HGR[j*HN+i]=fx+fz<=1?a+(d-a)*fx+(b-a)*fz:c+(b-c)*(1-fx)+(d-c)*(1-fz)}
 for(const o of objs)if(o.t=='tree'||o.t=='rock'||o.t=='bush')o.y=hAt(o.x,o.z);[...palms,...deco].forEach((q,i)=>{if(q.y!=null)q.y+=hAt(q.x,q.z)-lift[i]})}
function buildWorld(){
 // lights & sky
 hemi=new T.HemisphereLight('#d6e8ff','#5a6a3a',.35);sun=new T.DirectionalLight('#fff4e0',2.6);scene.add(hemi,sun,sun.target);
 sun.castShadow=true;sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;sun.shadow.camera.near=1;sun.shadow.camera.far=400;
 // the sky goes after everything solid: it sits at the far plane, so only the pixels nothing covers pay for its shader
 sky=new Sky();sky.scale.setScalar(1200);sky.renderOrder=1;scene.add(sky);
 envSky=new Sky();envSky.scale.setScalar(100);const es=new T.Scene();es.add(envSky);envSky.userData.scene=es;
 pmrem=new T.PMREMGenerator(renderer);
 flash=new T.SpotLight('#ffe8c0',0,26,.55,.5,1.2);scene.add(flash,flash.target);
 for(let i=0;i<4;i++){const l=new T.PointLight('#ffb060',0,24,1.6);scene.add(l);lightPool.push(l)}
 // stars & moon
 {const n=900,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=R()*6.28,y=.06+R()*.94,r=Math.sqrt(1-y*y);p.set([Math.cos(a)*r*900,y*900,Math.sin(a)*r*900],i*3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));stars=new T.Points(g,new T.PointsMaterial({color:'#fff',size:mobile?1.7:2.1,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));stars.frustumCulled=false;scene.add(stars)}
 {const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,10,64,64,64);gr.addColorStop(0,'rgba(240,244,255,1)');gr.addColorStop(.32,'rgba(225,232,255,1)');gr.addColorStop(.38,'rgba(170,190,255,.35)');gr.addColorStop(1,'rgba(120,150,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);g.fillStyle='rgba(180,186,205,.55)';for(const[x,y,r]of[[54,52,7],[72,70,9],[60,78,5],[76,50,4]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;moon=new T.Sprite(new T.SpriteMaterial({map:t,fog:false,depthWrite:false,transparent:true}));moon.scale.set(90,90,1);scene.add(moon)}
 // terrain
 {const SZ=WS+900,N=mobile?310:430,gg=new T.PlaneGeometry(SZ,SZ,N,N);gg.rotateX(-Math.PI/2);const p=gg.attributes.position,col=new Float32Array(p.count*3),c=new T.Color();
  const cMt=new T.Color('#7f7d6c'),cMt2=new T.Color('#5d6a46'),c1=new T.Color('#24561a'),c2=new T.Color('#4a8226'),cd=new T.Color('#7a8034'),cr=new T.Color('#8f7a58'),cs=new T.Color('#d8c690'),co=new T.Color('#8a9a50'),cdk=new T.Color('#3e6a2c');
  for(let i=0;i<p.count;i++){const x=p.getX(i)+WS/2,z=p.getZ(i)+WS/2,h=x>=0&&z>=0&&x<=WS&&z<=WS&&!isNew(x,z)&&lmDeck(x,z)<-1e8?hAt(x,z):rawH(x,z,false);p.setY(i,h);
   const n=vnoise(x,z,52)*.6+vnoise(x,z,13)*.4;c.copy(c1).lerp(c2,n);const dn=vnoise(x+500,z,80);if(dn>.6)c.lerp(cd,(dn-.6)*2);
   const fo=vnoise(x+50,z-90,170);if(fo>.55)c.lerp(cdk,(fo-.55)*1.8);
   const rd=roadD(x,z);if(x>-5&&z>-5&&x<WS+5&&z<WS+5&&rd<14)c.lerp(cr,clamp((14-rd)/5,0,1)*.9);
   if(inStation(x,z,3))c.lerp(cr,.6);if(inYard(x,z,2))c.lerp(new T.Color('#6a6a48'),.5);
   if(h<-.15)c.lerp(cs,clamp(-h*1.4,0,1));if(x>OLD){const sb=x-coastX(z);if(sb>-50)c.lerp(cs,smooth(-50,-26,sb)*.9)}if(isNew(x,z)&&riverE(x,z)<4)c.lerp(cs,.55);
   {const m=lmMtnH(x,z);if(m>4)c.lerp(vnoise(x,z,9)>.4?cMt:cMt2,smooth(4,18,m)*.85)}
   if(x<0||z<0||z>WS)c.lerp(co,.5);
   col.set([c.r,c.g,c.b],i*3)}
  gg.setAttribute('color',new T.BufferAttribute(col,3));gg.computeVertexNormals();terrFit(p,N,SZ);
  const tc=document.createElement('canvas');tc.width=tc.height=256;const g=tc.getContext('2d');g.fillStyle='#cfcfcf';g.fillRect(0,0,256,256);
  for(let i=0;i<5000;i++){const v=200+R()*55|0;g.fillStyle=`rgb(${v},${v},${v})`;const x=R()*256,y=R()*256;g.fillRect(x,y,1+R()*2,3+R()*5)}
  for(let i=0;i<220;i++){const v=150+R()*40|0;g.fillStyle=`rgba(${v},${v+10},${v-20},.6)`;g.beginPath();g.arc(R()*256,R()*256,1+R()*3,0,7);g.fill()}
  const tx=new T.CanvasTexture(tc);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(SZ/7,SZ/7);tx.anisotropy=8;tx.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(gg,new T.MeshStandardMaterial({vertexColors:true,map:tx,roughness:.96}));m.position.set(WS/2,0,WS/2);m.receiveShadow=true;scene.add(m)}
 // roads, kerbs, junctions, roundabouts (p3r.js)
 buildRoadMeshes();
 // water
 {const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),im=g.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const a=Math.sin(x/128*6.28*3+Math.sin(y/128*6.28*2)*1.5)*.5,b=Math.cos(y/128*6.28*4+Math.sin(x/128*6.28)*1.2)*.5,i=(y*128+x)*4;im.data[i]=128+a*60;im.data[i+1]=128+b*60;im.data[i+2]=255;im.data[i+3]=255}g.putImageData(im,0,0);waterNM=new T.CanvasTexture(c);waterNM.wrapS=waterNM.wrapT=T.RepeatWrapping;waterNM.repeat.set(3,3)}
 const WM=new T.MeshStandardMaterial({color:'#3a7f9e',roughness:.06,metalness:.1,transparent:true,opacity:.86,normalMap:waterNM,normalScale:new T.Vector2(.25,.25)});
 // one water sheet over the new lands: it shows wherever the ground dips below the water level (river, sea)
 // (and its underside, seen only by a diver)
 const UWM=new T.MeshBasicMaterial({color:'#8cc9d6',transparent:true,opacity:.9,side:T.BackSide});
 for(const[x0,x1,z0,z1]of[[OLD-10,WS+900,-900,WS+900],[-900,OLD-10,OLD-10,WS+900]]){const m=new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0).rotateX(-Math.PI/2),WM);m.position.set((x0+x1)/2,WL,(z0+z1)/2);m.receiveShadow=true;scene.add(m);
  const u=new T.Mesh(m.geometry,UWM);u.position.copy(m.position);u.visible=false;scene.add(u);uwSheets.push(u)}
 for(const p of ponds){const m=new T.Mesh(new T.CircleGeometry(p.r+2.2,40).rotateX(-Math.PI/2),WM);m.position.set(p.x,-.32,p.z);m.receiveShadow=true;scene.add(m)}
 const lily=new Inst('lily_A',ponds.length*4,{scale:6,cast:false,cull:150});let li=0;for(const p of ponds)for(let k=0;k<4;k++){const a=k*1.7+p.x,r=p.r*(.3+hash(k,p.x|0)*.55);lily.set(li++,p.x+Math.cos(a)*r,-.3,p.z+Math.sin(a)*r,a,1+hash(p.z|0,k)*.6)}
 // trees, stumps, rocks, wrecks
 mkLeafTrees();const TS={tree_A:5.5,tree_B:5.5,leaf_A:1,leaf_B:1,pine_orange:1,pine_yellow:1.2},TW={};
 for(const m in TS){TREES[m]=new Inst(LEAFP[m]||m,CNT[m]||0,{scale:TS[m],cull:1e9,colors:true,mat:s=>TW[s.uuid]||(TW[s.uuid]=windMat(s,m[0]=='p'?.006:m[0]=='l'?.03:.035,m[0]=='t'))})}
 STUMP=new Inst('stump_A',objs.filter(o=>o.t=='tree').length,{scale:5,cull:180});
 for(const m of ROCKM)ROCKS[m]=new Inst(m,CNT[m]||0,{scale:m=='rock_E'?5:6,cull:240});
 for(const m of CARM)WRECK[m]=new Inst(wkParts(m,true),CNT[m]||0,{colors:true,cull:320});
 iClump=new Inst('trees_cluster',deco.length,{scale:1,cull:1e9,mat:s=>windMat(s,.02,1)});deco.forEach((d,i)=>iClump.set(i,d.x,d.y-.3,d.z,d.ry,d.s));
 // berry bush (procedural)
 {const bp=[];const add=(r,x,y,z,c)=>bp.push({g:new T.IcosahedronGeometry(r,1),c,p:[x,y,z]});add(.8,0,.55,0,'#3f7a38');add(.6,.5,.45,.25,'#4c8a40');add(.58,-.45,.42,-.22,'#36702f');add(.5,.1,.95,-.1,'#4f9243');add(.45,-.2,.4,.5,'#3d7634');
  const geos=bp.map(b=>{const g=b.g.index?b.g.toNonIndexed():b.g;g.translate(...b.p);const n=g.attributes.position.count,c=new T.Color(b.c),a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g});
  iBush=new Inst([{geo:mergeGeometries(geos),mat:null}],CNT.bush||0,{cull:150,mat:()=>windMat(new T.MeshStandardMaterial({vertexColors:true,roughness:.85,flatShading:true}),.04)});
  iBerry=new Inst([{geo:new T.SphereGeometry(.12,8,6),mat:null}],(CNT.bush||0)*6,{cast:false,cull:50,mat:()=>STD('#c42c5a',{roughness:.35})})}
 for(const o of objs)refresh(o);
 // clouds
 for(const k of['cloud_big','cloud_small']){const mt=src=>{const m=src.clone();m.fog=false;m.transparent=true;m.opacity=.95;cloudMats.push(m);return m};iCloud.push(new Inst(k,14,{scale:1,cast:false,recv:false,mat:mt}))}
 for(let i=0;i<28;i++)clouds.push({x:R()*(WS+600)-300,z:R()*(WS+600)-300,y:120+R()*60,s:10+R()*10,ry:R()*6,k:i%2,i:i>>1});
 // rain
 rainPos=new Float32Array(RN*6);rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(rainPos,3));
 rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:'#b8c8dc',transparent:true,opacity:.45}));rain.frustumCulled=false;scene.add(rain);
 drops3=Array.from({length:RN},()=>({x:(R()-.5)*60,y:R()*26,z:(R()-.5)*60}));
 // grass
 {const bl=[];for(let k=0;k<5;k++){const g=new T.ConeGeometry(.045,.5+k*.05,3);g.translate(0,.25+k*.025,0);g.rotateZ((k-2)*.18);g.rotateY(k*1.3);g.translate((k-2)*.05,0,(k%2-.5)*.08);const n=g.attributes.position.count,a=new Float32Array(n*3),p=g.attributes.position;for(let i=0;i<n;i++){const t=p.getY(i)/.6;a.set([.35+t*.45,.55+t*.4,.22+t*.15],i*3)}g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');bl.push(g)}
  const GM=windMat(new T.MeshStandardMaterial({vertexColors:true,roughness:.9}),.22),MAX=Math.ceil(QL.hi.gr*2/1.5+1)**2;
  iGrass=new Inst([{geo:mergeGeometries(bl),mat:null}],MAX,{cast:false,mat:()=>GM,colors:true});
  const fl=[new T.CylinderGeometry(.012,.012,.38,4).translate(0,.19,0),new T.IcosahedronGeometry(.08,0).scale(1,.5,1).translate(0,.4,0),new T.SphereGeometry(.03,5,4).translate(0,.43,0)],fc=['#3a6a2a','#ffffff','#f2c84b'];
  fl.forEach((g,i)=>{const gg=g.index?g.toNonIndexed():g;fl[i]=gg;const n=gg.attributes.position.count,c=new T.Color(fc[i]),a=new Float32Array(n*3);for(let k=0;k<n;k++)a.set([c.r,c.g,c.b],k*3);gg.setAttribute('color',new T.BufferAttribute(a,3));gg.deleteAttribute('uv')});
  iFlow=new Inst([{geo:mergeGeometries(fl),mat:null}],MAX,{cast:false,mat:()=>windMat(new T.MeshStandardMaterial({vertexColors:true,roughness:.7}),.2),colors:true})}
 buildStations();buildYards();buildTowns();buildSafe();buildCoast();buildPortBase();buildMine();buildLandmarks();buildHomes();buildSunk();
 for(const o of objs)gAdd(o);
}
const roadMat=[],cloudMats=[];
function refresh(o){
 if(o.t=='tree'){const I=TREES[o.m],sh=o.shk?Math.sin(o.shk*45)*o.shk*.25:0;if(!o.si&&o.si!==0)o.si=stumpN++;
  if(o.gone){I.hide(o.i);STUMP.set(o.si,o.x,o.y,o.z,o.ry,o.sc*(o.m[0]=='p'?1.2:1),0,0,.6)}else{I.color(o.i,TREEC(o));I.set(o.i,o.x,o.y-.2,o.z,o.ry,o.sc,sh,sh*.6);STUMP.hide(o.si)}}
 else if(o.t=='rock'){const f=.55+.45*Math.max(0,o.hp)/o.max;o.rh=instDim(ROCKS[o.m],o.m).H*o.sc;o.gone?ROCKS[o.m].hide(o.i):ROCKS[o.m].set(o.i,o.x,o.y-.1,o.z,o.ry,o.sc*f)}
 else if(o.t=='bush'){iBush.set(o.i,o.x,o.y,o.z,o.ry,o.sc);for(let k=0;k<6;k++){const a=o.ry+k*1.05,r=.7+(k%2)*.15;o.gone?iBerry.hide(o.i*6+k):iBerry.set(o.i*6+k,o.x+Math.cos(a)*r*o.sc,o.y+(.45+k%3*.28)*o.sc,o.z+Math.sin(a)*r*o.sc,0,1)}}
 else if(o.t=='ore'){const I=OREI[o.k];if(I){const f=.55+.45*Math.max(0,o.hp)/o.max;o.gone?I.hide(o.i):I.set(o.i,o.x,o.y+.22,o.z,o.ry,o.sc*f)}}
 else if(o.t=='wreck'){const I=WRECK[o.m];o.wd=instDim(I,'w'+o.m);I.color(o.i,o.gone?'#6a625a':wkColor(o.m,o.i,1));I.set(o.i,o.x,o.y,o.z,o.ry,1,(hash(o.i,3)-.5)*.08,(hash(o.i,5)-.5)*.1)}
}
let stumpN=0;

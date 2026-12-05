
/* ---------- scene build ---------- */
const _m=new T.Matrix4(),_m2=new T.Matrix4(),_q=new T.Quaternion(),_p=new T.Vector3(),_s=new T.Vector3(),_e=new T.Euler(),_c=new T.Color(),_v=new T.Vector3();
const ZERO=new T.Matrix4().makeScale(0,0,0),WIND={value:0};
const MC={};const STD=(c,o={})=>{const k=c+JSON.stringify(o);return MC[k]||(MC[k]=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.75},o)))};
function windMat(src,amp){const m=src.clone();m.onBeforeCompile=sh=>{sh.uniforms.uTime=WIND;sh.vertexShader='uniform float uTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
vec4 wp0=instanceMatrix*vec4(0.,0.,0.,1.);
#else
vec4 wp0=vec4(0.);
#endif
float sw=sin(uTime*1.7+wp0.x*.21+wp0.z*.17)*${amp.toFixed(3)}*max(position.y,0.);
transformed.x+=sw;transformed.z+=sw*.6;`)};m.customProgramCacheKey=()=>'wind'+amp;return m}
function partsOf(name){const root=LIB[name];root.updateMatrixWorld(true);const out=[];root.traverse(o=>{if(o.isMesh)out.push({geo:o.geometry,mat:o.material,m:o.matrixWorld.clone()})});return out}
class Inst{
 constructor(src,n,{scale=1,cast=true,recv=true,lift=0,mat=null,colors=false}={}){this.n=Math.max(1,n);this.base=scale;this.lift=lift;
  const parts=typeof src=='string'?partsOf(src):src;
  this.parts=parts.map(p=>{const im=new T.InstancedMesh(p.geo,mat?mat(p.mat):p.mat,this.n);im.castShadow=cast;im.receiveShadow=recv;im.frustumCulled=false;for(let i=0;i<this.n;i++)im.setMatrixAt(i,ZERO);if(colors){_c.set('#fff');for(let i=0;i<this.n;i++)im.setColorAt(i,_c)}scene.add(im);return{im,m:p.m||new T.Matrix4()}})}
 set(i,x,y,z,ry=0,s=1,rx=0,rz=0,sy=1){_e.set(rx,ry,rz);_q.setFromEuler(_e);const k=s*this.base;_p.set(x,y+this.lift*k,z);_s.set(k,k*sy,k);_m.compose(_p,_q,_s);for(const p of this.parts){_m2.multiplyMatrices(_m,p.m);p.im.setMatrixAt(i,_m2);p.im.instanceMatrix.needsUpdate=true}}
 hide(i){for(const p of this.parts){p.im.setMatrixAt(i,ZERO);p.im.instanceMatrix.needsUpdate=true}}
 color(i,c){_c.set(c);for(const p of this.parts){p.im.setColorAt(i,_c);p.im.instanceColor.needsUpdate=true}}
}
function place(name,x,z,{s=1,ry=0,y=null,cast=true,recv=true,lift=true}={}){const o=LIB[name].clone();o.scale.setScalar(s);o.rotation.y=ry;o.position.set(x,(y==null?hAt(x,z):y)+(lift?-META[name].box.min.y*s:0),z);o.traverse(q=>{if(q.isMesh){q.castShadow=cast;q.receiveShadow=recv}});scene.add(o);return o}
function txtTex(t,bg,fg,w=256,h=64,fs=34){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font=`900 ${fs}px "Be Vietnam Pro",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2+2);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;return tx}
// a striped barricade with a "dead end" board where a road stops at a river bank (its bridge is gone); all of them in two meshes
function roadBlocks(){if(!RGAP.length)return;const P_=[],S_=[],M_=new T.Matrix4();
 for(const g of RGAP)for(const u of[g.a-1.4,g.b+1.4]){const x=g.ax?g.c:u,z=g.ax?u:g.c;M_.makeRotationY(g.ax?0:Math.PI/2).setPosition(x,hAt(x,z),z);
  const put=(geo,c)=>P_.push([geo.applyMatrix4(M_),c]);
  for(const s of[-1,1]){put(new T.BoxGeometry(.24,1.35,.24).translate(s*6.7,.67,0),'#55585c');put(new T.BoxGeometry(.9,.12,.55).translate(s*6.7,.06,0),'#3e4044')}
  for(let i=0;i<8;i++)for(const[yy,o]of[[1.05,0],[.55,1]])put(new T.BoxGeometry(1.6,.34,.1).translate(-5.6+i*1.6,yy,0),(i+o)%2?'#f2f0ea':'#d23a2c');
  put(new T.BoxGeometry(.12,.5,.12).translate(0,1.45,0),'#55585c');put(new T.BoxGeometry(2.7,.74,.06).translate(0,1.62,0),'#3e4044');
  for(const s of[1,-1])S_.push(new T.PlaneGeometry(2.56,.62).rotateY(s>0?0:Math.PI).translate(0,1.62,s*.035).applyMatrix4(M_))}
 const m=pmesh(P_);scene.add(m);
 const sg=new T.Mesh(mergeGeometries(S_),new T.MeshStandardMaterial({map:txtTex('ĐƯỜNG CỤT','#c8302a','#ffffff',256,64,38),roughness:.7}));sg.receiveShadow=true;scene.add(sg)}
function glowTex(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,240,200,1)');gr.addColorStop(.25,'rgba(255,200,120,.55)');gr.addColorStop(1,'rgba(255,160,60,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const GLOWT=glowTex(),glows=[],lampSrc=[];
function glow(x,y,z,s=3,c='#ffd59a',light=true){const sp=new T.Sprite(new T.SpriteMaterial({map:GLOWT,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));sp.position.set(x,y,z);sp.scale.set(s,s,1);scene.add(sp);glows.push(sp);if(light)lampSrc.push({x,y,z,c});return sp}

let sun,hemi,sky,envSky,pmrem,envRT=null,stars,moon,flash,lightPool=[],iCloud=[],clouds=[],water=[],waterNM,rain,rainGeo,rainPos,drops3,grassC={x:1e9,z:1e9},iGrass,iFlow,TREES={},STUMP={},ROCKS={},WRECK={},iBush,iBerry,iClump;
const RN=1400;
function buildWorld(){
 // lights & sky
 hemi=new T.HemisphereLight('#d6e8ff','#5a6a3a',.35);sun=new T.DirectionalLight('#fff4e0',2.6);scene.add(hemi,sun,sun.target);
 sun.castShadow=true;sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;sun.shadow.camera.near=1;sun.shadow.camera.far=400;
 sky=new Sky();sky.scale.setScalar(1200);scene.add(sky);
 envSky=new Sky();envSky.scale.setScalar(100);const es=new T.Scene();es.add(envSky);envSky.userData.scene=es;
 pmrem=new T.PMREMGenerator(renderer);
 flash=new T.SpotLight('#ffe8c0',0,26,.55,.5,1.2);scene.add(flash,flash.target);
 for(let i=0;i<4;i++){const l=new T.PointLight('#ffb060',0,24,1.6);scene.add(l);lightPool.push(l)}
 // stars & moon
 {const n=900,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=R()*6.28,y=.06+R()*.94,r=Math.sqrt(1-y*y);p.set([Math.cos(a)*r*900,y*900,Math.sin(a)*r*900],i*3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));stars=new T.Points(g,new T.PointsMaterial({color:'#fff',size:mobile?1.7:2.1,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));stars.frustumCulled=false;scene.add(stars)}
 {const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,10,64,64,64);gr.addColorStop(0,'rgba(240,244,255,1)');gr.addColorStop(.32,'rgba(225,232,255,1)');gr.addColorStop(.38,'rgba(170,190,255,.35)');gr.addColorStop(1,'rgba(120,150,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);g.fillStyle='rgba(180,186,205,.55)';for(const[x,y,r]of[[54,52,7],[72,70,9],[60,78,5],[76,50,4]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;moon=new T.Sprite(new T.SpriteMaterial({map:t,fog:false,depthWrite:false,transparent:true}));moon.scale.set(90,90,1);scene.add(moon)}
 // terrain
 {const SZ=WS+900,N=mobile?310:430,gg=new T.PlaneGeometry(SZ,SZ,N,N);gg.rotateX(-Math.PI/2);const p=gg.attributes.position,col=new Float32Array(p.count*3),c=new T.Color();
  const c1=new T.Color('#24561a'),c2=new T.Color('#4a8226'),cd=new T.Color('#7a8034'),cr=new T.Color('#8f7a58'),cs=new T.Color('#d8c690'),co=new T.Color('#8a9a50'),cdk=new T.Color('#3e6a2c');
  for(let i=0;i<p.count;i++){const x=p.getX(i)+WS/2,z=p.getZ(i)+WS/2,h=x>=0&&z>=0&&x<=WS&&z<=WS&&!isNew(x,z)?hAt(x,z):rawH(x,z,false);p.setY(i,h);
   const n=vnoise(x,z,52)*.6+vnoise(x,z,13)*.4;c.copy(c1).lerp(c2,n);const dn=vnoise(x+500,z,80);if(dn>.6)c.lerp(cd,(dn-.6)*2);
   const fo=vnoise(x+50,z-90,170);if(fo>.55)c.lerp(cdk,(fo-.55)*1.8);
   const rd=roadD(x,z);if(x>-5&&z>-5&&x<WS+5&&z<WS+5&&rd<14)c.lerp(cr,clamp((14-rd)/5,0,1)*.9);
   if(inStation(x,z,3))c.lerp(cr,.6);if(inYard(x,z,2))c.lerp(new T.Color('#6a6a48'),.5);
   if(h<-.15)c.lerp(cs,clamp(-h*1.4,0,1));if(x>OLD){const sb=x-coastX(z);if(sb>-50)c.lerp(cs,smooth(-50,-26,sb)*.9)}if(isNew(x,z)&&riverE(x,z)<4)c.lerp(cs,.55);
   if(x<0||z<0||z>WS)c.lerp(co,.5);
   col.set([c.r,c.g,c.b],i*3)}
  gg.setAttribute('color',new T.BufferAttribute(col,3));gg.computeVertexNormals();
  const tc=document.createElement('canvas');tc.width=tc.height=256;const g=tc.getContext('2d');g.fillStyle='#cfcfcf';g.fillRect(0,0,256,256);
  for(let i=0;i<5000;i++){const v=200+R()*55|0;g.fillStyle=`rgb(${v},${v},${v})`;const x=R()*256,y=R()*256;g.fillRect(x,y,1+R()*2,3+R()*5)}
  for(let i=0;i<220;i++){const v=150+R()*40|0;g.fillStyle=`rgba(${v},${v+10},${v-20},.6)`;g.beginPath();g.arc(R()*256,R()*256,1+R()*3,0,7);g.fill()}
  const tx=new T.CanvasTexture(tc);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(SZ/7,SZ/7);tx.anisotropy=8;tx.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(gg,new T.MeshStandardMaterial({vertexColors:true,map:tx,roughness:.96}));m.position.set(WS/2,0,WS/2);m.receiveShadow=true;scene.add(m)}
 // roads + sidewalks
 {const rt=hz=>{const c=document.createElement('canvas');c.width=hz?512:128;c.height=hz?128:512;const g=c.getContext('2d');g.fillStyle='#46484d';g.fillRect(0,0,c.width,c.height);
   for(let i=0;i<4000;i++){const v=R()<.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${R()*.07})`;g.fillRect(R()*c.width,R()*c.height,2,2)}
   g.strokeStyle='rgba(20,20,22,.35)';g.lineWidth=1.5;for(let i=0;i<6;i++){g.beginPath();let x=R()*c.width,y=R()*c.height;g.moveTo(x,y);for(let k=0;k<5;k++){x+=(R()-.5)*30;y+=(R()-.5)*30;g.lineTo(x,y)}g.stroke()}
   g.fillStyle='#f0d050';hz?g.fillRect(0,59,256,10):g.fillRect(59,0,10,256);g.fillStyle='#e8e8e0';if(hz){g.fillRect(0,8,512,5);g.fillRect(0,115,512,5)}else{g.fillRect(8,0,5,512);g.fillRect(115,0,5,512)}
   const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;return t};
  const tv=rt(0),th=rt(1);tv.repeat.set(1,WS/24);th.repeat.set(WS/24,1);
  roadMat.push(new T.MeshStandardMaterial({map:tv,roughness:.85}),new T.MeshStandardMaterial({map:th,roughness:.85}));const sw=STD('#a39e92',{roughness:.9});
  // a road is laid in pieces: flat stretches, and bridge stretches finely cut so they follow the arch
  // (stretches whose bridge is gone are left out: the road stops at the bank)
  const pieces=(ax,c,u0,u1)=>{const out=[];for(const[r0,r1]of roadRuns(ax,c,u0,u1)){const bl=bridges.filter(b=>b.ax==ax&&b.c==c&&b.b>r0&&b.a<r1).sort((p,q)=>p.a-q.a);let u=r0;
   for(const b of bl){if(b.a>u)out.push([u,b.a,Math.max(1,Math.ceil((b.a-u)/30))]);out.push([Math.max(u,b.a),b.b,Math.ceil((b.b-Math.max(u,b.a))/1.5)]);u=b.b}
   if(u<r1)out.push([u,r1,Math.max(1,Math.ceil((r1-u)/30))])}return out};
  const bend=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+bridgeH(p.getX(i),p.getZ(i)));g.computeVertexNormals();return g};
  const lay=(ax,c,u0,u1,mat,y,uv)=>{const G=[],SW=[];for(const[a,b,n]of pieces(ax,c,u0,u1)){const L=b-a,m=(a+b)/2;
    const g=new T.PlaneGeometry(15,L,1,n).rotateX(-Math.PI/2);if(!ax)g.rotateY(Math.PI/2);g.translate(ax?c:m,y,ax?m:c);
    const p=g.attributes.position,t=g.attributes.uv;for(let i=0;i<p.count;i++){const[uu,vv]=uv(p.getX(i),p.getZ(i));t.setXY(i,uu,vv)}G.push(bend(g));
    for(const s of[-1,1]){const w=new T.BoxGeometry(2.2,.16,L,1,1,n);if(!ax)w.rotateY(Math.PI/2);w.translate(ax?c+s*8.6:m,y-.005,ax?m:c+s*8.6);SW.push(bend(w))}}
   const r=new T.Mesh(mergeGeometries(G),mat);r.receiveShadow=true;scene.add(r);const w=new T.Mesh(mergeGeometries(SW),sw);w.receiveShadow=true;scene.add(w)};
  for(let k=0;k<=NXR;k++)lay(1,k*RD,-15,WS+15,roadMat[0],.035,(x,z)=>[(x-k*RD+7.5)/15,(z+15)/(WS+30)]);
  for(let k=0;k<=WS/RD;k++){const xe=roadEnd(k*RD),L=xe+15,t=th.clone();t.repeat.set(L/24,1);t.needsUpdate=true;const m=new T.MeshStandardMaterial({map:t,roughness:.85});roadMat.push(m);
   lay(0,k*RD,xe-L,xe,m,.045,(x,z)=>[(x-xe+L)/L,(z-k*RD+7.5)/15])}
  roadBlocks()}
 // water
 {const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),im=g.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const a=Math.sin(x/128*6.28*3+Math.sin(y/128*6.28*2)*1.5)*.5,b=Math.cos(y/128*6.28*4+Math.sin(x/128*6.28)*1.2)*.5,i=(y*128+x)*4;im.data[i]=128+a*60;im.data[i+1]=128+b*60;im.data[i+2]=255;im.data[i+3]=255}g.putImageData(im,0,0);waterNM=new T.CanvasTexture(c);waterNM.wrapS=waterNM.wrapT=T.RepeatWrapping;waterNM.repeat.set(3,3)}
 const WM=new T.MeshStandardMaterial({color:'#3a7f9e',roughness:.06,metalness:.1,transparent:true,opacity:.86,normalMap:waterNM,normalScale:new T.Vector2(.25,.25)});
 // one water sheet over the new lands: it shows wherever the ground dips below the water level (river, sea)
 // (and its underside, seen only by a diver)
 const UWM=new T.MeshBasicMaterial({color:'#8cc9d6',transparent:true,opacity:.9,side:T.BackSide});
 for(const[x0,x1,z0,z1]of[[OLD-10,WS+900,-900,WS+900],[-900,OLD-10,OLD-10,WS+900]]){const m=new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0).rotateX(-Math.PI/2),WM);m.position.set((x0+x1)/2,WL,(z0+z1)/2);m.receiveShadow=true;scene.add(m);
  const u=new T.Mesh(m.geometry,UWM);u.position.copy(m.position);u.visible=false;scene.add(u);uwSheets.push(u)}
 for(const p of ponds){const m=new T.Mesh(new T.CircleGeometry(p.r+2.2,40).rotateX(-Math.PI/2),WM);m.position.set(p.x,-.32,p.z);m.receiveShadow=true;scene.add(m)}
 const lily=new Inst('lily_A',ponds.length*4,{scale:6,cast:false});let li=0;for(const p of ponds)for(let k=0;k<4;k++){const a=k*1.7+p.x,r=p.r*(.3+hash(k,p.x|0)*.55);lily.set(li++,p.x+Math.cos(a)*r,-.3,p.z+Math.sin(a)*r,a,1+hash(p.z|0,k)*.6)}
 // trees, stumps, rocks, wrecks
 const TS={tree_A:5.5,tree_B:5.5,pine_orange:1,pine_yellow:1.2},TW={};
 for(const m in TS){TREES[m]=new Inst(m,CNT[m]||0,{scale:TS[m],mat:s=>TW[s.uuid]||(TW[s.uuid]=windMat(s,m[0]=='p'?.006:.035))})}
 STUMP=new Inst('stump_A',objs.filter(o=>o.t=='tree').length,{scale:5});
 for(const m of ROCKM)ROCKS[m]=new Inst(m,CNT[m]||0,{scale:m=='rock_E'?5:6});
 for(const m of CARM)WRECK[m]=new Inst(m,CNT[m]||0,{scale:5,lift:-META[m].box.min.y,colors:true});
 iClump=new Inst('trees_cluster',deco.length,{scale:1,mat:s=>windMat(s,.02)});deco.forEach((d,i)=>iClump.set(i,d.x,d.y-.3,d.z,d.ry,d.s));
 // berry bush (procedural)
 {const bp=[];const add=(r,x,y,z,c)=>bp.push({g:new T.IcosahedronGeometry(r,1),c,p:[x,y,z]});add(.8,0,.55,0,'#3f7a38');add(.6,.5,.45,.25,'#4c8a40');add(.58,-.45,.42,-.22,'#36702f');add(.5,.1,.95,-.1,'#4f9243');add(.45,-.2,.4,.5,'#3d7634');
  const geos=bp.map(b=>{const g=b.g.index?b.g.toNonIndexed():b.g;g.translate(...b.p);const n=g.attributes.position.count,c=new T.Color(b.c),a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g});
  iBush=new Inst([{geo:mergeGeometries(geos),mat:null}],CNT.bush||0,{mat:()=>windMat(new T.MeshStandardMaterial({vertexColors:true,roughness:.85,flatShading:true}),.04)});
  iBerry=new Inst([{geo:new T.SphereGeometry(.12,8,6),mat:null}],(CNT.bush||0)*6,{cast:false,mat:()=>STD('#c42c5a',{roughness:.35})})}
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
 buildStations();buildYards();buildTowns();buildSafe();buildCoast();buildPortBase();buildMine();buildSunk();
 for(const o of objs)gAdd(o);
}
const roadMat=[],cloudMats=[];
const CANT=['#ffffff','#e8f4d8','#f8f0c8','#dcecd0'],WRC=['#d07a50','#9ab0b8','#c0584a','#e0d0a0','#7a98a8'];
function refresh(o){
 if(o.t=='tree'){const I=TREES[o.m],sh=o.shk?Math.sin(o.shk*45)*o.shk*.25:0;if(!o.si&&o.si!==0)o.si=stumpN++;
  if(o.gone){I.hide(o.i);STUMP.set(o.si,o.x,o.y,o.z,o.ry,o.sc*(o.m[0]=='p'?1.2:1),0,0,.6)}else{I.set(o.i,o.x,o.y-.2,o.z,o.ry,o.sc,sh,sh*.6);STUMP.hide(o.si)}}
 else if(o.t=='rock'){const f=.55+.45*Math.max(0,o.hp)/o.max;o.gone?ROCKS[o.m].hide(o.i):ROCKS[o.m].set(o.i,o.x,o.y-.1,o.z,o.ry,o.sc*f)}
 else if(o.t=='bush'){iBush.set(o.i,o.x,o.y,o.z,o.ry,o.sc);for(let k=0;k<6;k++){const a=o.ry+k*1.05,r=.7+(k%2)*.15;o.gone?iBerry.hide(o.i*6+k):iBerry.set(o.i*6+k,o.x+Math.cos(a)*r*o.sc,o.y+(.45+k%3*.28)*o.sc,o.z+Math.sin(a)*r*o.sc,0,1)}}
 else if(o.t=='ore'){const I=OREI[o.k];if(I){const f=.55+.45*Math.max(0,o.hp)/o.max;o.gone?I.hide(o.i):I.set(o.i,o.x,o.y+.22,o.z,o.ry,o.sc*f)}}
 else if(o.t=='wreck'){const I=WRECK[o.m];I.color(o.i,o.gone?'#6a625a':WRC[(o.x*7|0)%5]);I.set(o.i,o.x,o.y,o.z,o.ry,1,(hash(o.i,3)-.5)*.08,(hash(o.i,5)-.5)*.1)}
}
let stumpN=0;

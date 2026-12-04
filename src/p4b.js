
/* ---------- character looks (modular) ---------- */
const LK={
 face:[{id:'Knight',n:'Hiền lành'},{id:'Mage',n:'Lạnh lùng'},{id:'Rogue',n:'Dịu dàng'},{id:'Barbarian',n:'Từng trải'}],
 hair:[{id:'Knight',n:'Ngắn vuốt'},{id:'Mage',n:'Búi sau'},{id:'Rogue',n:'Dài tết'},{id:'Barbarian',n:'Hói hai bên'},{id:'none',n:'Trọc'}],
 beard:[{id:'none',n:'Không'},{id:'Barbarian',n:'Râu quai nón'}],
 outfit:[{id:'Knight',n:'Hiệp sĩ'},{id:'Barbarian',n:'Chiến binh'},{id:'Mage',n:'Pháp sư'},{id:'Rogue',n:'Thợ săn'}],
 hat:[{id:'none',n:'Không'},{id:'Hood',n:'Mũ trùm'},{id:'Mage',n:'Mũ phù thủy'},{id:'Knight',n:'Mũ sắt'},{id:'Barbarian',n:'Mũ gấu'}],
 cape:[{id:'none',n:'Không'},{id:'Knight',n:'Đỏ thắm'},{id:'Mage',n:'Tím hồng'},{id:'Rogue',n:'Xanh lá'},{id:'Barbarian',n:'Nâu da'}],
 top:[{id:'none',n:'Không'},{id:'halo',n:'Hào quang'},{id:'flower',n:'Vòng hoa'},{id:'crown',n:'Vương miện'},{id:'horns',n:'Sừng quỷ'},{id:'cat',n:'Tai mèo'}],
 back:[{id:'none',n:'Không'},{id:'angel',n:'Cánh thiên thần'},{id:'devil',n:'Cánh ác quỷ'},{id:'fairy',n:'Cánh tiên'},{id:'bag',n:'Ba lô'}],
 eyes:[{id:'none',n:'Không'},{id:'glasses',n:'Kính tròn'},{id:'shades',n:'Kính râm'},{id:'patch',n:'Bịt mắt'},{id:'blush',n:'Má hồng'}],
 skin:['#f8dcc2','#eebd98','#d29a70','#a06a44','#7c5236'],
 hairC:['#2a1d16','#5a3520','#9a5a2a','#e0b060','#ece6da','#c8382a','#7a4ad8','#3a8ad8','#ec74b0','#3aa86a'],
 outC:[null,'#c8452e','#2f6fbf','#2a9d6f','#8a4fc0','#e0a020','#3a3a42']};
const LOOKDEF={m:{g:'m',face:'Knight',skin:'#eebd98',hair:'Knight',hairC:'#2a1d16',beard:'none',outfit:'Barbarian',outC:null,hat:'none',cape:'none',top:'none',back:'none',eyes:'none'},
 f:{g:'f',face:'Rogue',skin:'#f8dcc2',hair:'Rogue',hairC:'#5a3520',beard:'none',outfit:'Rogue',outC:null,hat:'none',cape:'none',top:'none',back:'none',eyes:'none'}};
function randLook(g,r=R,fancy=true){const p=a=>a[r()*a.length|0],L=Object.assign({},LOOKDEF[g]);L.face=g=='f'?p(['Rogue','Rogue','Mage','Knight']):p(['Knight','Mage','Barbarian']);L.skin=p(LK.skin);L.hair=g=='f'?p(['Rogue','Rogue','Mage','Knight']):p(['Knight','Mage','Barbarian','none','Knight']);L.hairC=p(LK.hairC.slice(0,5).concat(r()<.3?LK.hairC:[]));L.beard=g=='m'&&r()<.35?'Barbarian':'none';L.outfit=p(LK.outfit).id;L.outC=r()<.5?null:p(LK.outC);L.hat=r()<.35?p(LK.hat).id:'none';L.cape=r()<.3?p(LK.cape).id:'none';
 if(fancy){L.top=r()<.2?p(LK.top).id:'none';L.back=r()<.15?p(LK.back).id:'none';L.eyes=r()<.25?p(LK.eyes).id:'none'}return L}
// textures
const TEXC={},HUE={};
function srcMat(c){let m=null;CHR[c].traverse(o=>{if(o.isMesh&&!m)m=o.material});return m}
function texCanvas(c){const img=srcMat(c).map.image,cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');g.drawImage(img,0,0,256,256);return cv}
function mainHue(c){if(HUE[c]!=null)return HUE[c];const cv=texCanvas(c),d=cv.getContext('2d').getImageData(0,0,256,256).data,bins=new Array(24).fill(0),col=new T.Color(),hsl={};let body=null,any=null;CHR[c].traverse(o=>{if(o.isMesh){if(/_Body$/.test(o.name))body=o;else if(/_Hood$/.test(o.name)||!any)any=o}});body=body||any;
 const uv=body.geometry.attributes.uv;for(let i=0;i<uv.count;i++){const x=Math.min(255,uv.getX(i)*256|0),y=Math.min(255,uv.getY(i)*256|0);if(x<32&&y<64)continue;const k=(y*256+x)*4;col.setRGB(d[k]/255,d[k+1]/255,d[k+2]/255);col.getHSL(hsl);if(hsl.s>.28&&hsl.l>.15&&hsl.l<.85)bins[hsl.h*24|0]++}
 let b=0;for(let i=1;i<24;i++)if(bins[i]>bins[b])b=i;return HUE[c]=(b+.5)/24}
function mkTex(cv,ref){const t=new T.CanvasTexture(cv);t.flipY=ref.flipY;t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;return t}
function bodyMat(c,skin,outC,zom){const k=[c,skin,outC,zom].join('|');if(TEXC[k])return TEXC[k];const src=srcMat(c),cv=texCanvas(c),g=cv.getContext('2d'),im=g.getImageData(0,0,256,256),p=im.data,col=new T.Color(),hsl={},sk=new T.Color(zom?'#8fae76':skin),skh={};sk.getHSL(skh);
 const mh=outC?mainHue(c):0,th=outC?new T.Color(outC).getHSL({}):null;
 for(let i=0;i<p.length;i+=4){const px=(i>>2)&255,py=(i>>2)>>8;col.setRGB(p[i]/255,p[i+1]/255,p[i+2]/255);col.getHSL(hsl);
  if(px<32&&py<64){col.setHSL(skh.h,skh.s*(zom?1:.95),clamp(skh.l*(.62+.5*hsl.l),0,1))}
  else{if(th&&hsl.s>.2){let dh=Math.abs(hsl.h-mh);dh=Math.min(dh,1-dh);if(dh<.075)col.setHSL(th.h,Math.max(.25,Math.min(th.s,hsl.s+.15)),clamp(hsl.l*(.55+th.l),0,.95))}
   if(zom){col.getHSL(hsl);col.setHSL(hsl.h,hsl.s*.45,hsl.l*.72)}}
  p[i]=col.r*255;p[i+1]=col.g*255;p[i+2]=col.b*255}
 g.putImageData(im,0,0);const m=src.clone();m.map=mkTex(cv,src.map);return TEXC[k]=m}
function hairMat(c,hc){const k='h|'+c+'|'+hc;if(TEXC[k])return TEXC[k];const src=srcMat(c),cv=texCanvas(c),g=cv.getContext('2d'),im=g.getImageData(0,0,256,256),p=im.data,col=new T.Color(),hsl={};let mx=0;
 for(let i=0;i<p.length;i+=4){const px=(i>>2)&255;if(px>=32&&px<64){col.setRGB(p[i]/255,p[i+1]/255,p[i+2]/255);col.getHSL(hsl);mx=Math.max(mx,hsl.l)}}
 for(let i=0;i<p.length;i+=4){col.setRGB(p[i]/255,p[i+1]/255,p[i+2]/255);col.getHSL(hsl);const v=clamp(.5+.5*hsl.l/(mx||1),0,1);p[i]=p[i+1]=p[i+2]=v*255}
 g.putImageData(im,0,0);const m=src.clone();m.map=mkTex(cv,src.map);m.color=new T.Color(hc);return TEXC[k]=m}
// accessories (model units, built at rest pose)
function accMesh(type,L){const g=new T.Group(),S_=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.5},o)),add=(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;g.add(m);return m};
 if(type=='halo'){add(new T.TorusGeometry(.36,.045,10,40),S_('#ffd860',{emissive:'#ffc840',emissiveIntensity:1.8,metalness:.3,roughness:.3}),0,2.5,-.05,Math.PI/2);g.userData.bob=1}
 else if(type=='flower'){add(new T.TorusGeometry(.5,.035,6,30),S_('#4a8a3a'),0,2.0,-.02,Math.PI/2-.12);const fc=['#ff7aa8','#ffd84a','#ffffff','#b48aff','#ff9a5a'];for(let i=0;i<10;i++){const a=i/10*6.28,x=Math.cos(a)*.5,z=Math.sin(a)*.5-.02,y=2.0+Math.sin(a)*.06;add(new T.IcosahedronGeometry(.075,0),S_(fc[i%5]),x,y+.03,z);add(new T.SphereGeometry(.035,6,4),S_('#ffd23a'),x,y+.08,z)}}
 else if(type=='crown'){const gold=S_('#f2c44a',{metalness:.85,roughness:.25,emissive:'#3a2a00'});add(new T.CylinderGeometry(.34,.37,.2,12,1,true),Object.assign(gold.clone(),{side:T.DoubleSide}),0,2.2,0);for(let i=0;i<6;i++){const a=i/6*6.28;add(new T.ConeGeometry(.07,.18,5),gold,Math.cos(a)*.35,2.38,Math.sin(a)*.35)}for(let i=0;i<3;i++){const a=Math.PI/2+(i-1)*.7;add(new T.OctahedronGeometry(.055),S_(['#e0304a','#3a7ae0','#30c070'][i],{metalness:.2,roughness:.1,emissive:['#600010','#102060','#105020'][i]}),Math.cos(a)*.37,2.2,Math.sin(a)*.37)}}
 else if(type=='horns'){for(const s of[-1,1]){const h=add(new T.ConeGeometry(.085,.46,8),S_('#5a1a22',{roughness:.4}),s*.33,2.12,.02,0,0,-s*.55);const t=add(new T.ConeGeometry(.05,.2,8),S_('#2a0a10'),s*.46,2.33,.02,0,0,-s*.9)}}
 else if(type=='cat'){for(const s of[-1,1]){add(new T.ConeGeometry(.17,.34,4),S_(L.hairC,{roughness:.8}),s*.3,2.12,0,0,Math.PI/4,-s*.25);add(new T.ConeGeometry(.1,.22,4),S_('#f0a0b8'),s*.3,2.1,.06,0,Math.PI/4,-s*.25)}}
 else if(type=='glasses'||type=='shades'){const fr=S_('#2a2a30',{metalness:.5,roughness:.3});for(const s of[-1,1]){add(new T.TorusGeometry(.12,.017,6,20),fr,s*.19,1.66,.54);if(type=='shades')add(new T.CircleGeometry(.12,20),S_('#101418',{metalness:.6,roughness:.1}),s*.19,1.66,.535);add(new T.CylinderGeometry(.012,.012,.42,5),fr,s*.33,1.69,.33,Math.PI/2)}add(new T.CylinderGeometry(.012,.012,.14,5),fr,0,1.69,.545,0,0,Math.PI/2)}
 else if(type=='patch'){add(new T.CircleGeometry(.13,16),S_('#151515'),.19,1.66,.54);add(new T.TorusGeometry(.56,.015,4,30),S_('#151515'),0,1.78,0,Math.PI/2+.25)}
 else if(type=='blush'){const m=S_('#ff7a8a',{transparent:true,opacity:.45,roughness:1});for(const s of[-1,1]){const d=add(new T.CircleGeometry(.08,14),m,s*.3,1.52,.47,0,s*.45);d.scale.set(1.3,.75,1);d.castShadow=false}}
 else if(type=='angel'||type=='devil'||type=='fairy'){for(const s of[-1,1]){const w=new T.Group();w.position.set(s*.16,1.05,-.36);g.add(w);w.userData.wing=s;
   if(type=='angel'){const m=S_('#f7f5ef',{roughness:.7}),m2=S_('#dfe8f4',{roughness:.7});for(let i=0;i<7;i++){const a=.25+i*.2,len=.62-i*.045,f=new T.Mesh(new T.SphereGeometry(1,10,6),i%2?m2:m);f.scale.set(.09,len,.035);f.position.set(s*Math.sin(a)*(len*.9+.05),Math.cos(a)*len*.9-.05+.12,-.05-i*.01);f.rotation.z=-s*a;f.castShadow=true;w.add(f)}const c=new T.Mesh(new T.SphereGeometry(1,8,6),m);c.scale.set(.2,.16,.06);c.position.set(s*.14,.18,-.04);w.add(c)}
   else if(type=='devil'){const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(.25,.5);sh.lineTo(.85,.62);sh.quadraticCurveTo(.78,.35,.9,.1);sh.quadraticCurveTo(.68,.18,.62,-.08);sh.quadraticCurveTo(.45,.05,.36,-.22);sh.quadraticCurveTo(.2,-.05,0,0);const geo=new T.ShapeGeometry(sh,6);const mm=new T.Mesh(geo,S_('#5a1a30',{side:T.DoubleSide,roughness:.6}));mm.scale.set(s,1,1);w.add(mm);for(const[x,y]of[[.85,.62],[.9,.1],[.62,-.08],[.36,-.22]]){const b=new T.Mesh(new T.CylinderGeometry(.018,.025,Math.hypot(x-.22,y-.48),5),S_('#2a0a14'));b.position.set(s*(x+.22)/2,(y+.48)/2,.01);b.rotation.z=Math.atan2(-(x-.22)*s,y-.48);w.add(b)}}
   else{const cols=['#7ae0f0','#f09ad8'];for(const[k,sx,sy,yy,rot]of[[0,.42,.3,.28,.5],[1,.3,.22,-.08,-.4]]){const sh=new T.Shape();sh.absellipse(0,0,sx,sy,0,6.283);const mm=new T.Mesh(new T.ShapeGeometry(sh,16),S_(cols[k],{transparent:true,opacity:.62,side:T.DoubleSide,emissive:cols[k],emissiveIntensity:.45,roughness:.2,depthWrite:false}));mm.position.set(s*sx*.95,yy,0);mm.rotation.z=s*rot;w.add(mm)}}}}
 else if(type=='bag'){const b=new T.Mesh(new RoundedBoxGeometry(.5,.56,.28,2,.06),S_('#8a5a32',{roughness:.85}));b.position.set(0,.95,-.46);g.add(b);const f=new T.Mesh(new RoundedBoxGeometry(.46,.18,.3,2,.05),S_('#6a4224'));f.position.set(0,1.18,-.46);g.add(f);const r=new T.Mesh(new T.CylinderGeometry(.08,.08,.5,8),S_('#3a6a8a'));r.rotation.z=Math.PI/2;r.position.set(0,1.3,-.46);g.add(r)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
function attachAcc(base,bone,acc){const bm=new T.Matrix4().copy(base.matrixWorld).invert().multiply(bone.matrixWorld),inv=bm.clone().invert();const p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();inv.decompose(p,q,s);acc.applyMatrix4(inv);bone.add(acc)}
function partOf(c,name){let m=null;CHR[c].traverse(o=>{if(o.name===name)m=o});return m}
function buildLook(L,{zombie=false,items=false}={}){
 const base=SU.clone(CHR.Rogue);const rm=[];base.traverse(o=>{if(o.isMesh)rm.push(o)});rm.forEach(o=>o.parent.remove(o));
 base.updateMatrixWorld(true);const bones={};base.traverse(o=>{if(o.isBone)bones[o.name]=o});
 const skin=(c,name,mat)=>{const src=partOf(c,name);if(!src||!src.isSkinnedMesh)return null;const m=new T.SkinnedMesh(src.geometry,mat||src.material);m.name=name;m.position.copy(src.position);m.quaternion.copy(src.quaternion);m.scale.copy(src.scale);(base.getObjectByName(src.parent.name)||base).add(m);m.bind(new T.Skeleton(src.skeleton.bones.map(b=>bones[b.name]),src.skeleton.boneInverses),src.bindMatrix);m.castShadow=true;m.frustumCulled=false;return m};
 const rigid=(c,name)=>{const src=partOf(c,name);if(!src)return null;const m=src.clone();m.castShadow=true;const par=bones[src.parent.name]||base;par.add(m);return m};
 const o=L.outfit,bm=bodyMat(o,L.skin,L.outC,zombie);
 for(const p of['Body','ArmLeft','ArmRight','LegLeft','LegRight'])skin(o,o+'_'+p,bm);
 skin(L.face,L.face+'_Face',bodyMat(L.face,L.skin,null,zombie));
 const hc=zombie?'#6a6a60':L.hairC;skin(L.face,L.face+'_Brows',hairMat(L.face,hc));
 const hideHair=L.hat=='Knight'||L.hat=='Barbarian'||L.hat=='Hood';
 if(L.hair!='none'&&!hideHair)skin(L.hair,L.hair+'_Hair',hairMat(L.hair,hc));
 if(L.beard!='none')skin(L.beard,L.beard+'_Beard',hairMat(L.beard,hc));
 if(L.hat=='Hood'){skin('Rogue_Hooded','Rogue_Hooded_Hood',L.outC?bodyMat('Rogue_Hooded',L.skin,L.outC,zombie):null);skin('Rogue_Hooded','Rogue_Hooded_HoodFringe',hairMat('Rogue_Hooded',hc))}
 else if(L.hat!='none')rigid(L.hat,L.hat+(L.hat=='Knight'?'_Helmet':'_Hat'));
 if(L.cape!='none')rigid(L.cape,L.cape+'_Cape');
 const anim=[];
 if(!zombie){if(L.top!='none'){const a=accMesh(L.top,L);attachAcc(base,bones.head,a);if(a.userData.bob)anim.push({o:a,t:'bob',y:a.position.y})}
  if(L.eyes!='none')attachAcc(base,bones.head,accMesh(L.eyes,L));
  if(L.back!='none'){const a=accMesh(L.back,L);attachAcc(base,bones.chest,a);a.traverse(w=>{if(w.userData.wing)anim.push({o:w,t:'wing',s:w.userData.wing,ry:w.rotation.y})})}}
 base.scale.setScalar(CS_);const g=new T.Group();g.add(base);scene.add(g);
 const c={g,m:base,mixer:new T.AnimationMixer(base),acts:{},cur:null,curA:null,one:null,hand:bones.handslotr,it:{},anim,look:L};
 if(items&&c.hand){for(const k of['axe','pick','gun','knife']){const it=ITEMG[k]();it.visible=false;c.hand.add(it);c.it[k]=it}addHandItems(c);}
 return c}
function animAcc(c,t){for(const a of c.anim){if(a.t=='bob')a.o.position.y=a.y+Math.sin(t*2.2)*.03;else{a.o.rotation.y=a.ry-a.s*(.25+Math.sin(t*(c.flap||3))*.35)}}}

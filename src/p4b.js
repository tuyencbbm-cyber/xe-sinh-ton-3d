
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
// a new character starts with only this on (male: board shorts and flip-flops; female: bra, briefs and flip-flops)
const startLook=g=>Object.assign({},LOOKDEF[g],{uni:g=='f'?'swf':'swm',outfit:UNI[g=='f'?'swf':'swm'].o,outC:null,hat:'none',cape:'none',top:'none',back:'none',eyes:'none'});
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
 const skin=(c,name,mat)=>{const src=partOf(c,name);if(!src||!src.isSkinnedMesh)return null;const m=new T.SkinnedMesh(src.geometry,mat||src.material);m.name=name;m.position.copy(src.position);m.quaternion.copy(src.quaternion);m.scale.copy(src.scale);(base.getObjectByName(src.parent.name)||base).add(m);m.bind(new T.Skeleton(src.skeleton.bones.map(b=>bones[b.name]),src.skeleton.boneInverses),src.bindMatrix);m.castShadow=true;skinCull(m);return m};
 const rigid=(c,name)=>{const src=partOf(c,name);if(!src)return null;const m=src.clone();m.castShadow=true;const par=bones[src.parent.name]||base;par.add(m);return m};
 const o=L.outfit,U=L.uni&&UNI[L.uni],bm=U?null:bodyMat(o,L.skin,L.outC,zombie);
 for(const p of['Body','ArmLeft','ArmRight','LegLeft','LegRight']){if(U)uniUP(o,p);skin(o,o+'_'+p,U?uniMat(L.uni,o,p,L.skin,zombie):bm)}
 skin(L.face,L.face+'_Face',bodyMat(L.face,L.skin,null,zombie));
 const hc=zombie?'#6a6a60':L.hairC;skin(L.face,L.face+'_Brows',hairMat(L.face,hc));
 const hideHair=L.uhat||L.hat=='Knight'||L.hat=='Barbarian'||L.hat=='Hood';
 if(L.hair!='none'&&!hideHair)skin(L.hair,L.hair+'_Hair',hairMat(L.hair,hc));
 if(L.beard!='none')skin(L.beard,L.beard+'_Beard',hairMat(L.beard,hc));
 if(L.hat=='Hood'){skin('Rogue_Hooded','Rogue_Hooded_Hood',L.outC?bodyMat('Rogue_Hooded',L.skin,L.outC,zombie):null);skin('Rogue_Hooded','Rogue_Hooded_HoodFringe',hairMat('Rogue_Hooded',hc))}
 else if(L.hat!='none')rigid(L.hat,L.hat+(L.hat=='Knight'?'_Helmet':'_Hat'));
 if(L.cape!='none')rigid(L.cape,L.cape+'_Cape');
 const anim=[];if(U)for(const[bn,a]of uniAcc(L))if(bones[bn])attachAcc(base,bones[bn],a);
 if(!zombie){if(L.top!='none'){const a=accMesh(L.top,L);attachAcc(base,bones.head,a);if(a.userData.bob)anim.push({o:a,t:'bob',y:a.position.y})}
  if(L.eyes!='none')attachAcc(base,bones.head,accMesh(L.eyes,L));
  if(L.back!='none'){const a=accMesh(L.back,L);attachAcc(base,bones.chest,a);a.traverse(w=>{if(w.userData.wing)anim.push({o:w,t:'wing',s:w.userData.wing,ry:w.rotation.y})})}}
 base.scale.setScalar(CS_);const g=new T.Group();g.add(base);g.userData.chr=1;scene.add(g);
 const c={g,m:base,mixer:new T.AnimationMixer(base),acts:{},cur:null,curA:null,one:null,hand:bones.handslotr,it:{},anim,look:L};
 if(items&&c.hand){for(const k of['axe','pick','gun','knife']){const it=ITEMG[k]();it.visible=false;c.hand.add(it);c.it[k]=it}addHandItems(c);}
 return c}
function animAcc(c,t){for(const a of c.anim){if(a.t=='bob')a.o.position.y=a.y+Math.sin(t*2.2)*.03;else{a.o.rotation.y=a.ry-a.s*(.25+Math.sin(t*(c.flap||3))*.35)}}}
/* ---------- zombie uniforms: soldiers in camo, police in uniform and cap, doctors in white coats ---------- */
// per outfit part, atlas cell "col,row" -> [new colour, flag]; flag s = bare skin, p = cloth that takes the pattern (camo or blood)
const UNIK=['sol','pol','med','min'],UNI={
 sol:{o:'Rogue',pat:0,
  Body:{'0,1':['#6b7347','p'],'1,1':['#6b7347','p'],'7,1':['#6b7347','p'],'6,0':['#2c2b26'],'5,0':['#2c2b26'],'3,0':['#4a4a40']},
  Arm:{'0,1':['#6b7347','p'],'1,1':['#6b7347','p'],'5,0':['#6b7347','p'],'5,2':['#262521']},
  Leg:{'7,1':['#6b7347','p'],'0,0':['#6b7347','p'],'3,2':['#23211d']}},
 pol:{o:'Rogue',
  Body:{'0,1':['#8a9a5c'],'1,1':['#8a9a5c'],'7,1':['#8a9a5c'],'6,0':['#2a2622'],'5,0':['#2a2622'],'3,0':['#d0a43c']},
  Arm:{'0,1':['#8a9a5c'],'1,1':[0,'s'],'5,0':['#b8322c'],'5,2':[0,'s']},
  Leg:{'7,1':['#4b5633'],'0,0':['#4b5633'],'3,2':['#1e1c1a']}},
 med:{o:'Mage',pat:1,
  Body:{'0,1':['#eef0ec','p'],'3,0':['#e6eae6','p'],'4,0':['#eef0ec','p'],'5,0':['#e2e6e2','p'],'7,1':['#8cb8c8'],'2,2':['#4a7aa8'],'0,2':['#c4c8c4']},
  Arm:{'0,1':['#eef0ec','p'],'4,0':['#e6eae6','p'],'7,2':[0,'s']},
  Leg:{'7,1':['#7fb2bc'],'3,2':['#b8c4c8']}},
 swm:{o:'Rogue',bare:1,pat:{Body:2,Leg:3}},
 swf:{o:'Rogue',bare:1,pat:{Body:4,Leg:5}},
 min:{o:'Rogue',pat:1,
  Body:{'0,1':['#e8742a'],'1,1':['#e8742a'],'7,1':['#e8742a'],'6,0':['#2a2622'],'5,0':['#2a2622'],'3,0':['#d8dcd0']},
  Arm:{'0,1':['#2c3a50'],'1,1':[0,'s'],'5,0':['#2c3a50'],'5,2':['#3a3632']},
  Leg:{'7,1':['#2c3a50'],'0,0':['#2c3a50'],'3,2':['#3a2a1c']}}};
function uniMat(k,o,part,skin,zom){const P=part.replace(/Left|Right/,''),key=['u',k,o,P,zom?'z':skin].join('|');if(TEXC[key])return TEXC[key];
 const spec=UNI[k][P]||{},src=srcMat(o),cv=texCanvas(o),g=cv.getContext('2d'),im=g.getImageData(0,0,256,256),p=im.data,col=new T.Color(),hsl={},sk=new T.Color(zom?'#8fae76':skin),skh={},tc={},mean={};sk.getHSL(skh);
 // each new colour keeps the cell's shading: lightness moves around the new colour as it did around the cell's mean
 for(const c in spec){const[cx,cy]=c.split(',').map(Number);let s=0;for(let y=cy*64;y<cy*64+64;y++)for(let x=cx*32;x<cx*32+32;x++){const i=(y*256+x)*4;col.setRGB(p[i]/255,p[i+1]/255,p[i+2]/255);s+=col.getHSL(hsl).l}
  mean[c]=s/2048;if(spec[c][0])tc[c]=new T.Color(spec[c][0]).getHSL({},T.SRGBColorSpace)}
 for(let i=0;i<p.length;i+=4){const px=(i>>2)&255,py=(i>>2)>>8,c=(px>>5)+','+(py>>6),s=spec[c];col.setRGB(p[i]/255,p[i+1]/255,p[i+2]/255);col.getHSL(hsl);
  if(UNI[k].bare){col.setHSL(skh.h,skh.s*(zom?1:.95),clamp(skh.l*(.62+.5*hsl.l),0,1));p[i+3]=254}
  else if(s?s[1]=='s':px<32&&py<64)col.setHSL(skh.h,skh.s*(zom?1:.95),clamp(skh.l*(.62+.5*hsl.l),0,1));
  else if(s){const t=tc[c];col.setHSL(t.h,t.s*(zom?.85:1),clamp((t.l+(hsl.l-mean[c])*.8)*(zom?.92:1),.03,.96));if(s[1]=='p')p[i+3]=254}
  else if(zom)col.setHSL(hsl.h,hsl.s*.45,hsl.l*.72);
  p[i]=col.r*255;p[i+1]=col.g*255;p[i+2]=col.b*255}
 g.putImageData(im,0,0);const m=src.clone();m.map=mkTex(cv,src.map);const pt=UNI[k].pat,pm=typeof pt=='object'?pt[P]:pt;if(pm!=null)uniPat(m,pm,0);return TEXC[key]=m}
// patterns drawn in the shader from the bind-pose position, so they stay on the cloth: camo blotches or dried blood
const UNI_GLSL=`uniform float uPM,uAll;varying vec3 vUP;
#define SWB -.3
#define SWL .25
#define SFB -.42
#define SFR0 .2
#define SFR1 .55
#define SFL .72
#define FFS -.84
#define FFT -.58
float uh3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float un3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(uh3(i),uh3(i+vec3(1,0,0)),f.x),mix(uh3(i+vec3(0,1,0)),uh3(i+vec3(1,1,0)),f.x),f.y),mix(mix(uh3(i+vec3(0,0,1)),uh3(i+vec3(1,0,1)),f.x),mix(uh3(i+vec3(0,1,1)),uh3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float uf3(vec3 p){return un3(p)*.65+un3(p*2.13+7.1)*.35;}
`;
function uniPat(m,mode,acc){m.onBeforeCompile=sh=>{sh.uniforms.uPM={value:mode};sh.uniforms.uAll={value:acc?1:0};
 sh.vertexShader=(acc?'varying vec3 vUP;\n':'attribute vec3 aUP;varying vec3 vUP;\n')+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvUP='+(acc?'position':'aUP')+';');
 sh.fragmentShader=UNI_GLSL+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float pm=uAll;
 #ifdef USE_MAP
 pm=max(pm,1.-step(.998,sampledDiffuseColor.a));
 #endif
 if(pm>.5){float L=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
  if(uPM>1.5){vec3 c=diffuseColor.rgb,p=vUP;float k=clamp(L/.45,.7,1.25);
   vec3 sh=vec3(.11,.32,.62),st=vec3(.95,.82,.3),un=vec3(.62,.12,.28),fl=uPM>4.5?vec3(.85,.22,.45):vec3(.08,.3,.85),fs=vec3(.92,.92,.9);
   if(uPM<2.5){if(p.y<SWB)c=(abs(p.x)>.82&&abs(p.x)<.9?st:sh)*k;}
   else if(uPM<3.5){if(p.y>SWL)c=(abs(p.x-.0)>.36&&abs(p.x)<.42?st:sh)*k;}
   else if(uPM<4.5){if(p.y<SFB||(p.y>SFR0&&p.y<SFR1&&p.z>-.9))c=un*k;}
   else{if(p.y>SFL)c=un*k;}
   if(uPM>2.5&&uPM<3.5||uPM>4.5){if(p.y<FFS)c=fl*k;else if(p.y<FFT&&p.z>.05&&abs(p.x+p.z*.0)<.07)c=fs*k;else if(p.y<FFT&&p.y>FFT-.09&&p.z>-.1)c=fs*k;}
   diffuseColor.rgb=c;}
  else if(uPM<.5){vec3 q=vUP*vec3(7.,5.,7.),c=diffuseColor.rgb;float sh=L/.13;
   if(uf3(q)>.55)c=vec3(.044,.069,.023)*sh;if(uf3(q*1.3+vec3(3.1,1.7,5.3))>.6)c=vec3(.11,.069,.032)*sh;if(uf3(q*2.1+vec3(8.2,4.4,1.9))>.68)c=vec3(.013,.013,.01)*sh;diffuseColor.rgb=c;}
  else{float n=uf3(vUP*vec3(3.2,2.4,3.2)),d=un3(vec3(vUP.x*16.,vUP.y*1.3,vUP.z*16.)),b=max(smoothstep(.69,.73,n),smoothstep(.8,.84,n*.62+d*.5));
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.2,.012,.01),vec3(.08,.022,.012),un3(vUP*9.))*(.6+.4*L/.75),b*.94);}}`)};
 m.customProgramCacheKey=()=>'unipat2'+(acc?1:0)}
// the pattern needs each vertex's real bind-pose position (the meshes are stored quantized)
function uniUP(o,part){const src=partOf(o,o+'_'+part);if(!src||src.geometry.attributes.aUP)return;src.updateWorldMatrix(true,false);
 const pos=src.geometry.attributes.position,a=new Float32Array(pos.count*3),v=new T.Vector3();for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(src.matrixWorld);a[i*3]=v.x;a[i*3+1]=v.y;a[i*3+2]=v.z}
 src.geometry.setAttribute('aUP',new T.BufferAttribute(a,3))}
// helmet, vest, police cap, surgical mask...: shared geometry and materials, many zombies wear them
const UGEO={},UMAT={};
const ugeo=(k,f)=>UGEO[k]||(UGEO[k]=f()),umat=(c,o={},pat)=>{const k=c+JSON.stringify(o)+(pat!=null?'p'+pat:'');if(UMAT[k])return UMAT[k];const m=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));if(pat!=null)uniPat(m,pat,1);return UMAT[k]=m};
function uniAcc(L){const out=[],a=L.ua||{},k=L.uni,grp=()=>new T.Group(),
 add=(g,geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;g.add(m);return m};
 if(k=='sol'){
  if(a.hel){const g=grp(),cm=umat('#5c6640',{},0),dk=umat('#2a2824');add(g,ugeo('helD',()=>new T.SphereGeometry(.62,18,9,0,Math.PI*2,0,Math.PI/2).scale(1,.8,1.04)),cm,0,1.74,.02);
   add(g,ugeo('helR',()=>new T.CylinderGeometry(.64,.66,.07,22)),cm,0,1.75,.02);for(const s of[-1,1])add(g,ugeo('helS',()=>new T.BoxGeometry(.04,.3,.06)),dk,s*.57,1.6,.08);out.push(['head',g])}
  if(a.vest){const g=grp(),vm=umat('#4a5233',{roughness:.95}),pm=umat('#3c4329',{roughness:.95});add(g,ugeo('vest',()=>new RoundedBoxGeometry(.76,.46,.74,2,.08)),vm,0,.97,.02);
   for(const x of[-.2,0,.2])add(g,ugeo('vpch',()=>new RoundedBoxGeometry(.17,.15,.08,1,.03)),pm,x,.84,.4);for(const s of[-1,1])add(g,ugeo('vstr',()=>new T.BoxGeometry(.11,.05,.68)),vm,s*.17,1.21,.02);out.push(['chest',g])}}
 else if(k=='pol'){
  if(a.cap){const g=grp(),ol=umat('#6f8048'),rd=umat('#b02a28'),bk=umat('#18181a',{roughness:.4}),gd=umat('#e8c048',{metalness:.6,roughness:.35});
   add(g,ugeo('kpB',()=>new T.CylinderGeometry(.55,.55,.15,24)),rd,0,1.93,.02);add(g,ugeo('kpC',()=>new T.CylinderGeometry(.66,.56,.2,24)),ol,0,2.1,.02);
   add(g,ugeo('kpV',()=>new T.CylinderGeometry(.4,.4,.035,20,1,false,-Math.PI/2,Math.PI).scale(1,1,.75)),bk,0,1.88,.3,.28);
   add(g,ugeo('kpG',()=>new T.CylinderGeometry(.1,.1,.03,16).rotateX(Math.PI/2)),gd,0,2.04,.6);add(g,ugeo('kpS',()=>new T.BoxGeometry(.62,.035,.03)),gd,0,1.9,.56);out.push(['head',g])}
  {const g=grp();add(g,ugeo('pBdg',()=>new T.BoxGeometry(.11,.13,.03)),umat('#e0b844',{metalness:.6,roughness:.35}),-.15,1.02,.33);out.push(['chest',g])}}
 else if(k=='med'){
  if(a.mask){const g=grp();add(g,ugeo('mask',()=>new T.CylinderGeometry(.53,.49,.3,16,1,true,-1.05,2.1)),umat('#a8d4de',{side:T.DoubleSide}),0,1.43,.04);out.push(['head',g])}
  if(a.cap=='sur'){const g=grp();add(g,ugeo('scap',()=>new T.SphereGeometry(.58,16,8,0,Math.PI*2,0,Math.PI/2).scale(1,.72,1.02)),umat('#8cc4d2'),0,1.82,0);out.push(['head',g])}
  else if(a.cap=='nurse'){const g=grp(),w=umat('#f2f2ee'),r=umat('#d02a2a');add(g,ugeo('ncap',()=>new T.BoxGeometry(.56,.17,.32)),w,0,2.16,.12,-.35);add(g,ugeo('ncx',()=>new T.BoxGeometry(.14,.04,.02)),r,0,2.19,.29,-.35);add(g,ugeo('ncy',()=>new T.BoxGeometry(.04,.14,.02)),r,0,2.19,.29,-.35);out.push(['head',g])}
  if(a.stet){const g=grp(),t=umat('#2c2e32',{roughness:.5});for(const s of[-1,1])add(g,ugeo('stT',()=>new T.CylinderGeometry(.018,.018,.32,6)),t,s*.15,1.07,.33,.25,0,s*.3);
   add(g,ugeo('stD',()=>new T.CylinderGeometry(.06,.06,.03,12).rotateX(Math.PI/2)),umat('#c8ccd0',{metalness:.7,roughness:.3}),.1,.92,.37);out.push(['chest',g])}}
 else if(k=='min'){
  if(a.hard){const g=grp(),hm=umat(a.hard,{roughness:.45});add(g,ugeo('hhD',()=>new T.SphereGeometry(.6,18,9,0,Math.PI*2,0,Math.PI/2).scale(1,.76,1.05)),hm,0,1.75,.02);
   add(g,ugeo('hhB',()=>new T.CylinderGeometry(.64,.66,.05,22).scale(1,1,1.1)),hm,0,1.76,.05);add(g,ugeo('hhR',()=>new T.BoxGeometry(.09,.07,1)),hm,0,2.2,.02);
   if(a.lamp){add(g,ugeo('hlB',()=>new T.CylinderGeometry(.075,.085,.12,12).rotateX(Math.PI/2)),umat('#3a3a3c'),0,1.96,.6);add(g,ugeo('hlL',()=>new T.CircleGeometry(.058,12)),umat('#ffe08a',{emissive:'#ffd060',emissiveIntensity:1.2}),0,1.96,.665)}
   out.push(['head',g])}
  if(a.band){const g=grp(),bm=umat('#e4e8dc',{roughness:.35,metalness:.3});for(const y of[.9,1.08])add(g,ugeo('mbnd',()=>new RoundedBoxGeometry(.8,.06,.78,1,.03)),bm,0,y,.02);
   for(const s of[-1,1])add(g,ugeo('mbst',()=>new T.BoxGeometry(.07,.36,.06)),bm,s*.2,1.02,.39);out.push(['chest',g])}}
 return out}
// a uniform look for a zombie, all of it from the seed so other players see the same
function uniLook(k,seed){const L=zLook(seed),r=rng(seed+911);L.uni=k;L.outfit=UNI[k].o;L.outC=null;L.cape='none';L.hat='none';const a=L.ua={};
 if(k=='sol'){a.hel=1;a.vest=r()<.7}else if(k=='pol')a.cap=r()<.9;else if(k=='min'){a.hard=r()<.92?(r()<.7?'#f2c21e':'#f4f4ee'):0;a.lamp=a.hard&&r()<.8;a.band=r()<.85}else{a.mask=r()<.55;a.stet=r()<.5;const c=r();a.cap=c<.3?'sur':L.g=='f'&&c<.65?'nurse':0}
 L.uhat=!!(a.hel||a.hard||(k=='pol'&&a.cap)||a.cap=='sur');return L}


/* ---------- character looks (modular) ---------- */
const LK={
 face:[{id:'Knight',n:'Hiền lành'},{id:'Mage',n:'Lạnh lùng'},{id:'Rogue',n:'Dịu dàng'},{id:'Barbarian',n:'Từng trải'},{id:'Wide',n:'Ngây thơ'},{id:'Blush',n:'Đáng yêu'},{id:'Freckle',n:'Tàn nhang'},{id:'Mole',n:'Nốt ruồi duyên'},
  {id:'Sleepy',n:'Mơ màng'},{id:'Worry',n:'Hay lo'},{id:'Grumpy',n:'Cau có'},{id:'Bold',n:'Cương nghị'},{id:'Scar',n:'Vết sẹo'}],
 hair:[{id:'Knight',n:'Ngắn vuốt'},{id:'Mage',n:'Búi sau'},{id:'Rogue',n:'Dài tết'},{id:'Barbarian',n:'Tóc mai'},{id:'none',n:'Trọc'}],
 beard:[{id:'none',n:'Không'},{id:'Barbarian',n:'Râu quai nón'}],
 outfit:[{id:'Knight',n:'Hiệp sĩ'},{id:'Barbarian',n:'Chiến binh'},{id:'Mage',n:'Pháp sư'},{id:'Rogue',n:'Thợ săn'}],
 hat:[{id:'none',n:'Không'},{id:'Hood',n:'Mũ trùm'},{id:'Mage',n:'Mũ phù thủy'},{id:'Knight',n:'Mũ sắt'},{id:'Barbarian',n:'Mũ gấu'},{id:'nonla',n:'Nón lá'},{id:'cap',n:'Mũ lưỡi trai'},{id:'helmet',n:'Mũ bảo hiểm'},
  {id:'beanie',n:'Mũ len'},{id:'coi',n:'Mũ cối'},{id:'bucket',n:'Mũ tai bèo'},{id:'straw',n:'Mũ rơm'},{id:'fedora',n:'Mũ phớt'},{id:'cowboy',n:'Mũ cao bồi'},{id:'boonie',n:'Mũ rằn ri'},{id:'beret',n:'Mũ nồi'},{id:'sunhat',n:'Mũ vành rộng'}],
 // clothes painted on the body (the plain outfit): a top, a bottom, shoes, each in its own colour
 shirt:[{id:'none',n:'Không'},{id:'bra',n:'Áo bra'},{id:'tank',n:'Áo ba lỗ'},{id:'tee',n:'Áo thun'},{id:'shirt',n:'Sơ mi'},{id:'jersey',n:'Áo bóng đá'},{id:'sweater',n:'Áo len sọc'},{id:'hoodie',n:'Áo hoodie'},{id:'jacket',n:'Áo khoác'},{id:'dress',n:'Váy liền'},{id:'aodai',n:'Áo dài'},
  {id:'crop',n:'Áo croptop'},{id:'cami',n:'Áo hai dây'},{id:'turtle',n:'Áo len cổ lọ'},{id:'blouse',n:'Áo sơ mi bèo'},{id:'party',n:'Váy xòe liền'},{id:'gown',n:'Đầm dạ hội'},{id:'princess',n:'Váy công chúa'}],
 pants:[{id:'board',n:'Quần đùi'},{id:'brief',n:'Quần chip'},{id:'short',n:'Quần short jean'},{id:'sport',n:'Quần thể thao'},{id:'jeans',n:'Quần jean'},{id:'trouser',n:'Quần tây'},{id:'skirt',n:'Chân váy ngắn'},{id:'lskirt',n:'Váy dài'},
  {id:'flare',n:'Chân váy xòe'},{id:'pleat',n:'Chân váy xếp ly'},{id:'tutu',n:'Váy tutu'},{id:'maxi',n:'Váy maxi'}],
 shoes:[{id:'bare',n:'Chân trần'},{id:'flip',n:'Dép tông'},{id:'sandal',n:'Dép quai hậu'},{id:'sneak',n:'Giày thể thao'},{id:'leather',n:'Giày da'},{id:'boots',n:'Giày bốt'},{id:'rain',n:'Ủng cao su'},{id:'heels',n:'Giày cao gót'},{id:'flats',n:'Giày búp bê'}],
 neck:[{id:'none',n:'Không'},{id:'scarf',n:'Khăn quàng đỏ'},{id:'tie',n:'Cà vạt'},{id:'bow',n:'Nơ cổ'},{id:'chain',n:'Dây chuyền vàng'},{id:'phones',n:'Tai nghe'},{id:'medal',n:'Huy chương'},{id:'pearl',n:'Vòng ngọc trai'}],
 cape:[{id:'none',n:'Không'},{id:'Knight',n:'Đỏ thắm'},{id:'Mage',n:'Tím hồng'},{id:'Rogue',n:'Xanh lá'},{id:'Barbarian',n:'Nâu da'}],
 top:[{id:'none',n:'Không'},{id:'halo',n:'Hào quang'},{id:'flower',n:'Vòng hoa'},{id:'crown',n:'Vương miện'},{id:'horns',n:'Sừng quỷ'},{id:'cat',n:'Tai mèo'},{id:'hbow',n:'Nơ cài tóc'},{id:'hband',n:'Bờm tóc'},{id:'tiara',n:'Vương miện nhỏ'}],
 back:[{id:'none',n:'Không'},{id:'angel',n:'Cánh thiên thần'},{id:'devil',n:'Cánh ác quỷ'},{id:'fairy',n:'Cánh tiên'},{id:'bag',n:'Ba lô'},{id:'school',n:'Cặp sách'},{id:'guitar',n:'Đàn ghi-ta'},{id:'sword',n:'Thanh kiếm'},{id:'purse',n:'Túi xách'}],
 eyes:[{id:'none',n:'Không'},{id:'glasses',n:'Kính tròn'},{id:'shades',n:'Kính râm'},{id:'patch',n:'Bịt mắt'},{id:'blush',n:'Má hồng'},{id:'mask',n:'Khẩu trang'},{id:'cateye',n:'Kính mắt mèo'}],
 skin:['#f8dcc2','#f1c9a5','#eebd98','#e0b088','#d29a70','#b98258','#a06a44','#7c5236','#5e3c26','#45291a'],
 hairC:['#2a1d16','#5a3520','#9a5a2a','#e0b060','#ece6da','#0d0d10','#c0622a','#c9b08a','#f4ecc8','#8a8a90','#c8382a','#7a1a30','#7a4ad8','#b89ae8','#3a8ad8','#1fb5b0','#ec74b0','#3aa86a'],
 outC:[null,'#c8452e','#2f6fbf','#2a9d6f','#8a4fc0','#e0a020','#3a3a42']};
LK.shirtC=LK.pantsC=LK.shoesC=[null,'#f4f4f0','#2a2a30','#c8302a','#e86a2a','#f2c21e','#3aa86a','#2f6fbf','#1f3a6a','#8a4fc0','#ec74b0','#8a5a32','#b8a888'];
// the pieces as the shader knows them, and each one's own colour ("Gốc")
const CL_T={none:0,bra:1,tank:2,tee:3,shirt:4,hoodie:5,aodai:6,sweater:7,jersey:8,jacket:9,dress:10,crop:11,cami:12,turtle:13,blouse:14,gown:15,party:16,princess:17},
 CL_B={board:1,brief:2,short:3,jeans:4,trouser:5,skirt:6,lskirt:7,sport:8,flare:9,pleat:10,tutu:11,maxi:12},
 CL_F={bare:0,flip:1,sneak:2,boots:3,sandal:4,leather:5,rain:6,heels:7,flats:8},
 CL_C={bra:'#ce6191',tank:'#f4f4f0',tee:'#f4f4f0',shirt:'#dfe8f4',hoodie:'#4a4a52',aodai:'#f4f0f8',sweater:'#c8302a',jersey:'#c8302a',jacket:'#2a2a30',dress:'#ec74b0',
  board:'#5d99ce',brief:'#ce6191',short:'#7a9ac8',jeans:'#34507e',trouser:'#b8a888',skirt:'#2a2a30',lskirt:'#8a4fc0',sport:'#2a2a30',sandal:'#8a5a32',sneak:'#f4f4f0',leather:'#3a2418',boots:'#6a4428',rain:'#f2c21e',
 crop:'#f29ab8',cami:'#f4e6d8',turtle:'#8a5a3a',blouse:'#f8f0f4',gown:'#7a1a40',party:'#5ab0e8',princess:'#f2a0c8',
 flare:'#e8506a',pleat:'#2a3a6a',tutu:'#f6b4cc',maxi:'#e8d0a0',heels:'#c8202a',flats:'#f0c8d0'};
// what a plain-outfit character has on: what was picked, else what a new one starts in
function clothes(L){const f=L.g=='f',sh=CL_T[L.shirt]!=null?L.shirt:f?'bra':'none',pa=CL_B[L.pants]?L.pants:f?'brief':'board',so=CL_F[L.shoes]!=null?L.shoes:'flip',
  col=(v,d)=>new T.Color(v||d),fc=so=='flip'?(f?'#ee82b3':'#4f95ee'):CL_C[so]||'#888888',t=col(L.shirtC,CL_C[sh]||'#888888'),b=col(L.pantsC,CL_C[pa]),s=col(L.shoesC,fc);
 return{t:[t.r,t.g,t.b,CL_T[sh]],b:[b.r,b.g,b.b,CL_B[pa]],s:[s.r,s.g,s.b,CL_F[so]],k:[sh,L.shirtC,pa,L.pantsC,so,L.shoesC].join(',')}}
const LOOKDEF={m:{g:'m',face:'Knight',skin:'#eebd98',hair:'Knight',hairC:'#2a1d16',beard:'none',outfit:'Barbarian',outC:null,hat:'none',cape:'none',top:'none',back:'none',eyes:'none'},
 f:{g:'f',face:'Rogue',skin:'#f8dcc2',hair:'Rogue',hairC:'#5a3520',beard:'none',outfit:'Rogue',outC:null,hat:'none',cape:'none',top:'none',back:'none',eyes:'none'}};
// a new character starts with only this on (male: board shorts and flip-flops; female: bra, briefs and flip-flops)
const startLook=g=>Object.assign({},LOOKDEF[g],{uni:g=='f'?'swf':'swm',outfit:UNI[g=='f'?'swf':'swm'].o,outC:null,hat:'none',cape:'none',top:'none',back:'none',eyes:'none',neck:'none'});
function randLook(g,r=R,fancy=true){const p=a=>a[r()*a.length|0],L=Object.assign({},LOOKDEF[g]);L.face=g=='f'?p(['Rogue','Rogue','Mage','Knight','Wide','Blush','Freckle','Mole','Sleepy','Worry']):p(['Knight','Mage','Barbarian','Knight','Freckle','Sleepy','Worry','Grumpy','Bold','Scar']);L.skin=p(LK.skin);L.hair=g=='f'?p(['Rogue','Rogue','Mage','Knight']):p(['Knight','Mage','Barbarian','none','Knight']);L.hairC=p(LK.hairC.slice(0,10).concat(r()<.3?LK.hairC:[]));L.beard=g=='m'&&r()<.35?'Barbarian':'none';L.outfit=p(LK.outfit).id;L.outC=r()<.5?null:p(LK.outC);L.hat=r()<.35?p(LK.hat).id:'none';L.cape=r()<.3?p(LK.cape).id:'none';
 if(fancy){L.top=r()<.2?p(LK.top).id:'none';L.back=r()<.15?p(LK.back).id:'none';L.eyes=r()<.25?p(LK.eyes).id:'none'}return L}
// textures
// the skin colour as the swatch shows it: the atlas is written byte for byte, so the colour is taken as stored, not turned linear (that made every skin darker and redder than its swatch)
const skinC=(s,zom)=>zom?new T.Color('#8fae76'):new T.Color().setStyle(s,T.LinearSRGBColorSpace);
const TEXC={},HUE={};
function srcMat(c){let m=null;CHR[c].traverse(o=>{if(o.isMesh&&!m)m=o.material});return m}
function texCanvas(c){const img=srcMat(c).map.image,cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');g.drawImage(img,0,0,256,256);return cv}
function mainHue(c){if(HUE[c]!=null)return HUE[c];const cv=texCanvas(c),d=cv.getContext('2d').getImageData(0,0,256,256).data,bins=new Array(24).fill(0),col=new T.Color(),hsl={};let body=null,any=null;CHR[c].traverse(o=>{if(o.isMesh){if(/_Body$/.test(o.name))body=o;else if(/_Hood$/.test(o.name)||!any)any=o}});body=body||any;
 const uv=body.geometry.attributes.uv;for(let i=0;i<uv.count;i++){const x=Math.min(255,uv.getX(i)*256|0),y=Math.min(255,uv.getY(i)*256|0);if(x<32&&y<64)continue;const k=(y*256+x)*4;col.setRGB(d[k]/255,d[k+1]/255,d[k+2]/255);col.getHSL(hsl);if(hsl.s>.28&&hsl.l>.15&&hsl.l<.85)bins[hsl.h*24|0]++}
 let b=0;for(let i=1;i<24;i++)if(bins[i]>bins[b])b=i;return HUE[c]=(b+.5)/24}
function mkTex(cv,ref){const t=new T.CanvasTexture(cv);t.flipY=ref.flipY;t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;return t}
// even: the skin's light and shade kept only faintly (the barbarian's face takes its jaw from the light end of the skin square, so the chin looked pale)
function bodyMat(c,skin,outC,zom,even){const k=[c,skin,outC,zom,even?1:''].join('|');if(TEXC[k])return TEXC[k];const src=srcMat(c),cv=texCanvas(c),g=cv.getContext('2d'),im=g.getImageData(0,0,256,256),p=im.data,col=new T.Color(),hsl={},sk=skinC(skin,zom),skh={};sk.getHSL(skh);
 let ml=0;if(even){for(let y=0;y<64;y++)for(let x=0;x<32;x++){const i=(y*256+x)*4;col.setRGB(p[i]/255,p[i+1]/255,p[i+2]/255);ml+=col.getHSL(hsl).l}ml/=2048}
 const mh=outC?mainHue(c):0,th=outC?new T.Color(outC).getHSL({}):null;
 for(let i=0;i<p.length;i+=4){const px=(i>>2)&255,py=(i>>2)>>8;col.setRGB(p[i]/255,p[i+1]/255,p[i+2]/255);col.getHSL(hsl);
  if(px<32&&py<64){const l=even?ml+(hsl.l-ml)*.2:hsl.l;col.setHSL(skh.h,skh.s*(zom?1:.95),clamp(skh.l*(.62+.5*l),0,1))}
  else{if(th&&hsl.s>.2){let dh=Math.abs(hsl.h-mh);dh=Math.min(dh,1-dh);if(dh<.075)col.setHSL(th.h,Math.max(.25,Math.min(th.s,hsl.s+.15)),clamp(hsl.l*(.55+th.l),0,.95))}
   if(zom){col.getHSL(hsl);col.setHSL(hsl.h,hsl.s*.45,hsl.l*.72)}}
  p[i]=col.r*255;p[i+1]=col.g*255;p[i+2]=col.b*255}
 g.putImageData(im,0,0);const m=src.clone();m.map=mkTex(cv,src.map);return TEXC[k]=m}
function hairMat(c,hc){const k='h|'+c+'|'+hc;if(TEXC[k])return TEXC[k];const src=srcMat(c),cv=texCanvas(c),g=cv.getContext('2d'),im=g.getImageData(0,0,256,256),p=im.data,col=new T.Color(),hsl={};let mx=0;
 for(let i=0;i<p.length;i+=4){const px=(i>>2)&255;if(px>=32&&px<64){col.setRGB(p[i]/255,p[i+1]/255,p[i+2]/255);col.getHSL(hsl);mx=Math.max(mx,hsl.l)}}
 for(let i=0;i<p.length;i+=4){col.setRGB(p[i]/255,p[i+1]/255,p[i+2]/255);col.getHSL(hsl);const v=clamp(.5+.5*hsl.l/(mx||1),0,1);p[i]=p[i+1]=p[i+2]=v*255}
 g.putImageData(im,0,0);const m=src.clone();m.map=mkTex(cv,src.map);m.color=new T.Color(hc);return TEXC[k]=m}
/* more faces: a head of the pack with its eyes and brows reshaped, and a mark painted on.
   eye: [width, height] of the eyes; brow: [tilt (+ frown, - worried), thickness, lift]; mk: a mark on the skin */
const FACEV={Wide:{b:'Rogue',eye:[1.32,1.36],brow:[-.08,1,.05]},Blush:{b:'Rogue',eye:[1.16,1.2],mk:'blush'},Freckle:{b:'Knight',mk:'freckle'},Mole:{b:'Mage',mk:'mole',eye:[1.06,1.1]},
 Sleepy:{b:'Mage',eye:[1.05,.42],brow:[-.06,1,-.02]},Worry:{b:'Mage',brow:[-.36,.95,-.12],eye:[1,.9]},Grumpy:{b:'Knight',eye:[1,.72],brow:[.34,1.15,-.03]},
 Bold:{b:'Knight',brow:[.1,1.45,0]},Scar:{b:'Knight',mk:'scar',brow:[.16,1.1,0],eye:[1,.85]}};
const faceB=f=>FACEV[f]?FACEV[f].b:f,FGEO={};
// in the head's own units: the eyes are the bits textured from the black cell; the brows are their own mesh, a left and a right
// geometry copied with plain float positions (the stored ones are packed), and a reshape applied about each side's middle
const fltG=g=>{g=g.clone();const a=g.attributes.position,n=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){n[i*3]=a.getX(i);n[i*3+1]=a.getY(i);n[i*3+2]=a.getZ(i)}g.setAttribute('position',new T.BufferAttribute(n,3));return g};
const sideG=(g,pick,fn)=>{const a=g.attributes.position;for(const s of[-1,1]){const ix=[];let cx=0,cy=0,cz=0;for(let i=0;i<a.count;i++)if(Math.sign(a.getX(i))==s&&pick(i)){ix.push(i);cx+=a.getX(i);cy+=a.getY(i);cz+=a.getZ(i)}
  if(!ix.length)continue;cx/=ix.length;cy/=ix.length;cz/=ix.length;for(const i of ix){const[x,y,z]=fn(a.getX(i)-cx,a.getY(i)-cy,a.getZ(i)-cz,s);a.setXYZ(i,cx+x,cy+y,cz+z)}}a.needsUpdate=true};
/* faces and hair of different heroes: every face is as wide and starts as low (y 1.216, .543 model units per packed unit), but their tops differ,
   and each hair fits the top of its own hero's face. A face taller than the hair worn has its crown pressed down under the hair (unseen there),
   so no scalp shows through. Women get finer brows. */
const FTOP={Knight:1.999,Mage:1.894,Rogue:1.867,Barbarian:2.186},HTOP={Knight:1.999,Mage:1.894,Rogue:1.867},FFIT={};
function fitFace(geo,fb,hair,key){const t=HTOP[hair];if(!t||FTOP[fb]<=t+.004)return geo;const k=key+'|'+hair;if(FFIT[k])return FFIT[k];
 const g=fltG(geo),a=g.attributes.position;let lo=1e9;for(let i=0;i<a.count;i++)lo=Math.min(lo,a.getY(i));const S=.543,y0=1.8,kk=(t-.012-y0)/(FTOP[fb]-y0);
 const nar=fb=='Barbarian'&&HWIDE[hair];for(let i=0;i<a.count;i++){const y=1.216+(a.getY(i)-lo)*S;if(nar&&y>1.7){const f=1-.09*Math.min(1,(y-1.7)/.1);a.setX(i,a.getX(i)*f);if(a.getZ(i)>0)a.setZ(i,a.getZ(i)*f)}if(y>y0)a.setY(i,lo+(y0+(y-y0)*kk-1.216)/S)}return FFIT[k]=g}   // under the rogue's and mage's hair his broad brow is drawn in a little   // normals kept: worked out anew they broke at the seams into light streaks
// the mage's and rogue's brows carry two stray strands that only blend into their own fringe: kept are the pieces of some size
const BCLEAN=new Map();
function cleanBrows(geo){if(BCLEAN.has(geo))return BCLEAN.get(geo);const a=geo.attributes.position,ix=geo.index,n=ix?ix.count:a.count,I=j=>ix?ix.getX(j):j,par=[...Array(a.count).keys()],f=i=>par[i]==i?i:(par[i]=f(par[i]));
 const km={};for(let i=0;i<a.count;i++){const k=a.getX(i).toFixed(3)+','+a.getY(i).toFixed(3)+','+a.getZ(i).toFixed(3);if(km[k]!=null)par[f(i)]=f(km[k]);else km[k]=i}
 for(let t=0;t<n;t+=3){par[f(I(t+1))]=f(I(t));par[f(I(t+2))]=f(I(t))}const cnt={};for(let t=0;t<n;t+=3)cnt[f(I(t))]=(cnt[f(I(t))]||0)+1;
 let g=geo;if(Object.values(cnt).some(c=>c<20)){const keep=[];for(let t=0;t<n;t+=3)if(cnt[f(I(t))]>=20)keep.push(I(t),I(t+1),I(t+2));g=geo.clone();g.setIndex(keep)}
 g=capHoles(g);BCLEAN.set(geo,g);return g}
// the brows' ends are left open where they sank into the head they were made for: on a rounder brow that open end showed the skin through it. Each open rim gets a lid
function capHoles(geo){const g=fltG(geo);if(!g.index){const I=[];for(let i=0;i<g.attributes.position.count;i++)I.push(i);g.setIndex(I)}const a=g.attributes.position,ix=g.index,key=i=>a.getX(i).toFixed(4)+','+a.getY(i).toFixed(4)+','+a.getZ(i).toFixed(4),id={},rep=[],vid=i=>{const k=key(i);if(id[k]==null){id[k]=rep.length;rep.push(i)}return id[k]},E={};
 for(let t=0;t<ix.count;t+=3){const v=[vid(ix.getX(t)),vid(ix.getX(t+1)),vid(ix.getX(t+2))];for(let k=0;k<3;k++){const p=v[k],q=v[(k+1)%3],e=p<q?p+'_'+q:q+'_'+p;E[e]=(E[e]||0)+1}}
 const adj={};for(const e in E)if(E[e]==1){const[p,q]=e.split('_').map(Number);(adj[p]=adj[p]||[]).push(q);(adj[q]=adj[q]||[]).push(p)}
 const loops=[],seen=new Set();for(const s0 in adj){let cur=+s0,pr=-1;if(seen.has(cur))continue;const l=[];while(cur!=null&&!seen.has(cur)){seen.add(cur);l.push(cur);const nx=adj[cur].find(w=>w!=pr&&!seen.has(w));pr=cur;cur=nx}if(l.length>2)loops.push(l)}
 if(!loops.length)return geo;const nv=a.count,add=loops.length,out=new T.BufferGeometry();
 for(const nm in g.attributes){const A=g.attributes[nm],k=A.itemSize,int=nm=='skinIndex',B=new (int?Uint16Array:Float32Array)((nv+add)*k),get=(i,c)=>A[['getX','getY','getZ','getW'][c]](i);for(let i=0;i<nv;i++)for(let c=0;c<k;c++)B[i*k+c]=get(i,c);loops.forEach((l,j)=>{const s=rep[l[0]];for(let c=0;c<k;c++)B[(nv+j)*k+c]=get(s,c);
   if(nm=='position'){const m=[0,0,0];for(const w of l){m[0]+=a.getX(rep[w]);m[1]+=a.getY(rep[w]);m[2]+=a.getZ(rep[w])}for(let c=0;c<3;c++)B[(nv+j)*3+c]=m[c]/l.length}});out.setAttribute(nm,new T.BufferAttribute(B,k))}
 const I=Array.from(ix.array);loops.forEach((l,j)=>{for(let q=0;q<l.length;q++)I.push(nv+j,rep[l[q]],rep[l[(q+1)%l.length]])});out.setIndex(I);return out}
const BTHIN={};
function thinBrows(f,geo){if(BTHIN[f])return BTHIN[f];const g=fltG(geo),bb=faceB(f)=='Barbarian';sideG(g,()=>true,bb?(x,y,z)=>[x*.84,y*.42+.07*(1-Math.min(1,(x/.42)**2)),z]:(x,y,z)=>[x*.96,y*.6,z]);return BTHIN[f]=g}   // his heavy block brows, on a woman, made thin and arched
// on a woman the barbarian's broad nose is made smaller: drawn in toward its root, so it stays joined to the face
const FNOSE=new Map();
function femNose(g){if(FNOSE.has(g))return FNOSE.get(g);const o=fltG(g),a=o.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);if(Math.abs(x)>.34||y>-.08||y<-.66)continue;const w=clamp((z-.68)/.12,0,1);if(!w)continue;
  const f=(k)=>1-(1-k)*w;a.setXYZ(i,x*f(.68),-.38+(y+.38)*f(.8),.68+(z-.68)*f(.62))}FNOSE.set(g,o);return o}
function eyeC(fg){const uv=fg.attributes.uv,fa=fg.attributes.position,E=[[0,0,0],[0,0,0]],n=[0,0];
 for(let i=0;i<fa.count;i++)if(uv.getX(i)>.25&&uv.getX(i)<.375){const k=fa.getX(i)<0?0:1;n[k]++;E[k][0]+=fa.getX(i);E[k][1]+=fa.getY(i);E[k][2]+=fa.getZ(i)}
 for(const k of[0,1])for(const j of[0,1,2])E[k][j]/=n[k]||1;return E}
// a woman's face: lashes flicked up at the outer corner of each eye, and softly tinted lips
const FEM={},BEARD={};
// the beard let out a little, so that it lies over the closed chin instead of sinking into it
function beardGeo(b){if(BEARD[b])return BEARD[b];const g=fltG(partOf(b,b+'_Beard').geometry);g.computeBoundingBox();const c=g.boundingBox.getCenter(new T.Vector3()),a=g.attributes.position,K=1.1;
 for(let i=0;i<a.count;i++)a.setXYZ(i,c.x+(a.getX(i)-c.x)*K,a.getY(i),c.z+(a.getZ(i)-c.z)*K);return BEARD[b]=g}
function femGeo(f){if(FEM[f]!==undefined)return FEM[f];const B=faceB(f),fs=partOf(B,B+'_Face'),fg=FACEV[f]?faceGeo(f).face:fltG(fs.geometry),E=eyeC(fg),bone=fs.geometry.attributes.skinIndex.getX(0);
 return FEM[f]=[faceMarks('lash',fg,E,bone,FACEV[f]&&FACEV[f].eye),faceMarks('lips',fg,E,bone)].filter(Boolean)}
function faceGeo(f){if(FGEO[f])return FGEO[f];const V=FACEV[f],B=V.b,fs=partOf(B,B+'_Face'),bs=partOf(B,B+'_Brows'),out={};
 const flt=g=>{g=g.clone();const a=g.attributes.position,n=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){n[i*3]=a.getX(i);n[i*3+1]=a.getY(i);n[i*3+2]=a.getZ(i)}g.setAttribute('position',new T.BufferAttribute(n,3));return g};
 const side=(g,pick,fn)=>{const a=g.attributes.position;for(const s of[-1,1]){const ix=[];let cx=0,cy=0,cz=0;for(let i=0;i<a.count;i++)if(Math.sign(a.getX(i))==s&&pick(i)){ix.push(i);cx+=a.getX(i);cy+=a.getY(i);cz+=a.getZ(i)}
  if(!ix.length)continue;cx/=ix.length;cy/=ix.length;cz/=ix.length;for(const i of ix){const[x,y,z]=fn(a.getX(i)-cx,a.getY(i)-cy,a.getZ(i)-cz,s);a.setXYZ(i,cx+x,cy+y,cz+z)}}a.needsUpdate=true};
 const fg=flt(fs.geometry),uv=fg.attributes.uv,isEye=i=>uv.getX(i)>.25&&uv.getX(i)<.375,fa=fg.attributes.position;
 // where the eyes sit (before reshaping): the marks are placed from them
 const E=eyeC(fg);
 if(V.eye){const[sx,sy]=V.eye,sz=Math.max(sx,sy);side(fg,isEye,(x,y,z)=>[x*sx,y*sy,z*Math.max(1,sz)+(sz-1)*.06])}
 out.face=fg;
 if(V.brow&&bs){const[t,th,ly]=V.brow,bg=flt(bs.geometry);side(bg,()=>true,(x,y,z,s)=>{const a=t*s,c=Math.cos(a),n=Math.sin(a);y*=th;return[x*c-y*n,x*n+y*c+ly,z]});out.brows=bg}
 if(V.mk)out.mk=faceMarks(V.mk,fg,E,fs.geometry.attributes.skinIndex.getX(0));
 return FGEO[f]=out}
// the marks: small flat dots laid onto the skin where a ray from the front meets it, in one mesh skinned to the head
function faceMarks(k,fg,E,bone,es){const d=Math.abs(E[1][0]-E[0][0]),ey=(E[0][1]+E[1][1])/2,ez=Math.max(E[0][2],E[1][2]),ray=new T.Raycaster(),hm=new T.Mesh(fg),gs=[],R=rng(k.length*977+13);
 const dot=(x,y,r,sx=1,sy=1,rot=0)=>{ray.set(new T.Vector3(x,y,ez+5),new T.Vector3(0,0,-1));const h=ray.intersectObject(hm)[0];if(!h)return;const n=h.face.normal.clone();
  const g=new T.CircleGeometry(r,10);g.scale(sx,sy,1);g.rotateZ(rot);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),n));const p=h.point.addScaledVector(n,d*.012);g.translate(p.x,p.y,p.z);g.deleteAttribute('uv');gs.push(g)};
 const line=(x0,y0,x1,y1,w)=>{const L=Math.hypot(x1-x0,y1-y0),n=Math.ceil(L/(w*.7)),a=Math.atan2(y1-y0,x1-x0);for(let i=0;i<=n;i++)dot(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,w,1.6,.6,a)};
 let col='#8a4e2e',op=1;
 if(k=='freckle'){col='#9a5a36';for(const s of[0,1]){const cx=E[s][0]*1.05,cy=ey-d*.3;for(let i=0;i<7;i++){const a=R()*6.28,r=Math.sqrt(R())*d*.13;dot(cx+Math.cos(a)*r*1.3,cy+Math.sin(a)*r*.8,d*(.016+R()*.008))}}
  for(let i=0;i<4;i++)dot((R()-.5)*d*.22,ey-d*.2+(R()-.5)*d*.06,d*.014)}
 else if(k=='blush'){col='#ff6a86';op=.5;for(const s of[0,1])dot(E[s][0]*1.12,ey-d*.3,d*.15,1.25,.7)}
 else if(k=='mole'){col='#2e1a12';dot(E[1][0]*1.18,ey-d*.36,d*.032)}
 else if(k=='lash'){col='#141010';const sx=es?es[0]:1,sy=es?es[1]:1;for(const s of[0,1]){const o=s?1:-1,x0=E[s][0]+o*d*.13*sx,y0=ey+d*.15*sy;for(let i=0;i<3;i++){const a=.35+i*.4;line(x0-o*i*d*.035,y0+i*d*.01,x0-o*i*d*.035+o*Math.cos(a)*d*.08,y0+i*d*.01+Math.sin(a)*d*.08,d*.012)}}}
 else if(k=='lips'){col='#d86a78';op=.75;dot(0,ey-d*.52,d*.12,1,.32)}
 else if(k=='scar'){col='#b8584e';const x0=E[0][0],w=d*.022;line(x0+d*.12,ey+d*.42,x0-d*.1,ey-d*.4,w);for(let i=0;i<3;i++){const t=.25+i*.25,cx=x0+d*.12+(-d*.22)*t,cy=ey+d*.42-d*.82*t;line(cx-d*.07,cy-d*.02,cx+d*.07,cy+d*.02,w*.7)}}
 if(!gs.length)return null;const g=mergeGeometries(gs),n=g.attributes.position.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){si[i*4]=bone;sw[i*4]=1}
 g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));
 g.userData.mat=new T.MeshStandardMaterial({color:col,roughness:.9,transparent:op<1,opacity:op,depthWrite:op>=1,polygonOffset:true,polygonOffsetFactor:-2});return g}
// hats made here (the others are the pack's own models); the ones that sit low hide the hair
const PHAT=new Set(['nonla','cap','helmet','beanie','coi','bucket','straw','fedora','cowboy','boonie','beret','sunhat']),HATHIDE=new Set(['helmet','beanie','coi','bucket','cap','fedora','boonie']);
// accessories (model units, built at rest pose)
function accMesh(type,L){const g=new T.Group(),S_=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.5},o)),add=(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;g.add(m);return m};
 if(type=='halo'){add(new T.TorusGeometry(.36,.045,10,40),S_('#ffd860',{emissive:'#ffc840',emissiveIntensity:1.8,metalness:.3,roughness:.3}),0,2.5,-.05,Math.PI/2);g.userData.bob=1}
 else if(type=='flower'){add(new T.TorusGeometry(.5,.035,6,30),S_('#4a8a3a'),0,2.0,-.02,Math.PI/2-.12);const fc=['#ff7aa8','#ffd84a','#ffffff','#b48aff','#ff9a5a'];for(let i=0;i<10;i++){const a=i/10*6.28,x=Math.cos(a)*.5,z=Math.sin(a)*.5-.02,y=2.0+Math.sin(a)*.06;add(new T.IcosahedronGeometry(.075,0),S_(fc[i%5]),x,y+.03,z);add(new T.SphereGeometry(.035,6,4),S_('#ffd23a'),x,y+.08,z)}}
 else if(type=='crown'){const gold=S_('#f2c44a',{metalness:.85,roughness:.25,emissive:'#3a2a00'});add(new T.CylinderGeometry(.34,.37,.2,12,1,true),Object.assign(gold.clone(),{side:T.DoubleSide}),0,2.2,0);for(let i=0;i<6;i++){const a=i/6*6.28;add(new T.ConeGeometry(.07,.18,5),gold,Math.cos(a)*.35,2.38,Math.sin(a)*.35)}for(let i=0;i<3;i++){const a=Math.PI/2+(i-1)*.7;add(new T.OctahedronGeometry(.055),S_(['#e0304a','#3a7ae0','#30c070'][i],{metalness:.2,roughness:.1,emissive:['#600010','#102060','#105020'][i]}),Math.cos(a)*.37,2.2,Math.sin(a)*.37)}}
 else if(type=='horns'){for(const s of[-1,1]){const h=add(new T.ConeGeometry(.085,.46,8),S_('#5a1a22',{roughness:.4}),s*.33,2.12,.02,0,0,-s*.55);const t=add(new T.ConeGeometry(.05,.2,8),S_('#2a0a10'),s*.46,2.33,.02,0,0,-s*.9)}}
 else if(type=='cat'){for(const s of[-1,1]){add(new T.ConeGeometry(.17,.34,4),S_(L.hairC,{roughness:.8}),s*.3,2.12,0,0,Math.PI/4,-s*.25);add(new T.ConeGeometry(.1,.22,4),S_('#f0a0b8'),s*.3,2.1,.06,0,Math.PI/4,-s*.25)}}
 else if(type=='hbow'){const m=S_('#e8407a',{roughness:.5});for(const s of[-1,1])add(new T.ConeGeometry(.15,.3,4),m,.32+s*.14,2.18,.12,0,0,s*Math.PI/2+.4);add(new T.SphereGeometry(.07,10,8),m,.32,2.2,.13)}
 else if(type=='hband'){add(new T.TorusGeometry(.56,.04,8,30,Math.PI),S_('#e8407a',{roughness:.4}),0,1.6,.12,-.3).scale.set(1.16,1,1);for(let i=0;i<3;i++)add(new T.SphereGeometry(.05,8,6),S_('#f4f4f0'),-.3+i*.3,2.08-Math.abs(i-1)*.1,.3)}
 else if(type=='tiara'){const sv=S_('#e8eaf0',{metalness:.9,roughness:.2});add(new T.TorusGeometry(.5,.025,6,24,Math.PI*.8).rotateZ(Math.PI*.1).rotateX(Math.PI/2),sv,0,2.06,0);
  for(let i=-2;i<=2;i++){const a=Math.PI/2+i*.25;add(new T.ConeGeometry(.04,.14-Math.abs(i)*.03,4),sv,Math.cos(a)*.5,2.13-Math.abs(i)*.015,Math.sin(a)*.5)}add(new T.OctahedronGeometry(.055),S_('#7ab8f8',{metalness:.2,roughness:.05,emissive:'#204a80'}),0,2.16,.51)}
 else if(type=='pearl'){const pm=S_('#f6f2ea',{roughness:.2,metalness:.15}),gr=new T.Group();gr.position.set(0,1.2,.06);gr.rotation.x=.45;g.add(gr);for(let i=0;i<24;i++){const a=i/24*6.283,m=new T.Mesh(new T.SphereGeometry(.035,8,6),pm);m.position.set(Math.cos(a)*.3,0,Math.sin(a)*.3);gr.add(m)}}
 else if(type=='cateye'){const fr=S_('#c8306a',{roughness:.3});for(const s of[-1,1]){add(new T.TorusGeometry(.12,.024,6,20),fr,s*.19,1.66,.54).scale.set(1.1,.85,1);add(new T.ConeGeometry(.04,.12,4),fr,s*.31,1.75,.53,0,0,-s*.9);add(new T.CylinderGeometry(.014,.014,.42,5),fr,s*.33,1.69,.33,Math.PI/2)}add(new T.CylinderGeometry(.014,.014,.14,5),fr,0,1.69,.545,0,0,Math.PI/2)}
 else if(type=='purse'){const m=S_('#c8456a',{roughness:.45}),st=S_('#2a2a30',{roughness:.4});add(new RoundedBoxGeometry(.32,.26,.14,2,.05),m,.56,.84,.04);add(new T.BoxGeometry(.33,.06,.15),S_('#8a2a48'),.56,.93,.04);
  add(new T.SphereGeometry(.03,8,6),S_('#f2c44a',{metalness:.8,roughness:.3}),.56,.9,.12);add(new T.TorusGeometry(.1,.018,6,16,Math.PI),st,.56,.97,.04)}
 else if(type=='glasses'||type=='shades'){const fr=S_('#2a2a30',{metalness:.5,roughness:.3});for(const s of[-1,1]){add(new T.TorusGeometry(.12,.017,6,20),fr,s*.19,1.66,.54);if(type=='shades')add(new T.CircleGeometry(.12,20),S_('#101418',{metalness:.6,roughness:.1}),s*.19,1.66,.535);add(new T.CylinderGeometry(.012,.012,.42,5),fr,s*.33,1.69,.33,Math.PI/2)}add(new T.CylinderGeometry(.012,.012,.14,5),fr,0,1.69,.545,0,0,Math.PI/2)}
 else if(type=='patch'){add(new T.CircleGeometry(.13,16),S_('#151515'),.19,1.66,.54);add(new T.TorusGeometry(.56,.015,4,30),S_('#151515'),0,1.78,0,Math.PI/2+.25)}
 else if(type=='blush'){const m=S_('#ff7a8a',{transparent:true,opacity:.45,roughness:1});for(const s of[-1,1]){const d=add(new T.CircleGeometry(.08,14),m,s*.3,1.52,.47,0,s*.45);d.scale.set(1.3,.75,1);d.castShadow=false}}
 else if(type=='angel'||type=='devil'||type=='fairy'){for(const s of[-1,1]){const w=new T.Group();w.position.set(s*.16,1.05,-.36);g.add(w);w.userData.wing=s;
   if(type=='angel'){const m=S_('#f7f5ef',{roughness:.7}),m2=S_('#dfe8f4',{roughness:.7});for(let i=0;i<7;i++){const a=.25+i*.2,len=.62-i*.045,f=new T.Mesh(new T.SphereGeometry(1,10,6),i%2?m2:m);f.scale.set(.09,len,.035);f.position.set(s*Math.sin(a)*(len*.9+.05),Math.cos(a)*len*.9-.05+.12,-.05-i*.01);f.rotation.z=-s*a;f.castShadow=true;w.add(f)}const c=new T.Mesh(new T.SphereGeometry(1,8,6),m);c.scale.set(.2,.16,.06);c.position.set(s*.14,.18,-.04);w.add(c)}
   else if(type=='devil'){const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(.25,.5);sh.lineTo(.85,.62);sh.quadraticCurveTo(.78,.35,.9,.1);sh.quadraticCurveTo(.68,.18,.62,-.08);sh.quadraticCurveTo(.45,.05,.36,-.22);sh.quadraticCurveTo(.2,-.05,0,0);const geo=new T.ShapeGeometry(sh,6);const mm=new T.Mesh(geo,S_('#5a1a30',{side:T.DoubleSide,roughness:.6}));mm.scale.set(s,1,1);w.add(mm);for(const[x,y]of[[.85,.62],[.9,.1],[.62,-.08],[.36,-.22]]){const b=new T.Mesh(new T.CylinderGeometry(.018,.025,Math.hypot(x-.22,y-.48),5),S_('#2a0a14'));b.position.set(s*(x+.22)/2,(y+.48)/2,.01);b.rotation.z=Math.atan2(-(x-.22)*s,y-.48);w.add(b)}}
   else{const cols=['#7ae0f0','#f09ad8'];for(const[k,sx,sy,yy,rot]of[[0,.42,.3,.28,.5],[1,.3,.22,-.08,-.4]]){const sh=new T.Shape();sh.absellipse(0,0,sx,sy,0,6.283);const mm=new T.Mesh(new T.ShapeGeometry(sh,16),S_(cols[k],{transparent:true,opacity:.62,side:T.DoubleSide,emissive:cols[k],emissiveIntensity:.45,roughness:.2,depthWrite:false}));mm.position.set(s*sx*.95,yy,0);mm.rotation.z=s*rot;w.add(mm)}}}}
 else if(type=='bag'){const b=new T.Mesh(new RoundedBoxGeometry(.5,.56,.28,2,.06),S_('#8a5a32',{roughness:.85}));b.position.set(0,.95,-.46);g.add(b);const f=new T.Mesh(new RoundedBoxGeometry(.46,.18,.3,2,.05),S_('#6a4224'));f.position.set(0,1.18,-.46);g.add(f);const r=new T.Mesh(new T.CylinderGeometry(.08,.08,.5,8),S_('#3a6a8a'));r.rotation.z=Math.PI/2;r.position.set(0,1.3,-.46);g.add(r)}
 // ----- hats (the head is about a ball of .58 round (0,1.72,0), the face forward at z .55) -----
 else if(PHAT.has(type)){const dome=(r,sy,y,c,o={})=>{const m=add(new T.SphereGeometry(r,24,12,0,6.283,0,Math.PI/2),S_(c,o),0,y,0);m.scale.set(1,sy,1.04);return m},
   lathe=(pts,y,c,o={})=>add(new T.LatheGeometry(pts.map(([a,b])=>new T.Vector2(a,b)),32),S_(c,Object.assign({side:T.DoubleSide},o)),0,y,0);
  if(type=='nonla'){add(new T.ConeGeometry(.98,.62,28,1,true),S_('#e8d49a',{side:T.DoubleSide,roughness:.9}),0,2.24,0);for(let i=1;i<5;i++)add(new T.TorusGeometry(.98*i/5,.008,4,28),S_('#c8b478'),0,2.55-.62*i/5,0,Math.PI/2);
   add(new T.TorusGeometry(.98,.018,5,32),S_('#c8b478'),0,1.94,0,Math.PI/2);for(const s of[-1,1])add(new T.CylinderGeometry(.018,.018,.55,5),S_('#c8457a'),s*.5,1.62,.2,.35,0,s*.25)}
  else if(type=='cap'){const c=L.shirtC||'#c8302a';dome(.62,.82,1.8,c);add(new T.CylinderGeometry(.44,.44,.05,20,1,false,-Math.PI/2,Math.PI),S_(c),0,1.83,.4,.22).scale.set(1,1,1.2);add(new T.SphereGeometry(.05,8,6),S_('#ffffff'),0,2.31,0)}
  else if(type=='helmet'){dome(.67,.9,1.74,'#e8402a',{roughness:.3});add(new T.TorusGeometry(.66,.03,6,40),S_('#2a2a30'),0,1.75,0,Math.PI/2);
   add(new T.CylinderGeometry(.5,.5,.025,20,1,false,-Math.PI/2.6,Math.PI/1.3),S_('#2a2a30'),0,1.8,.36);for(const s of[-1,1])add(new T.BoxGeometry(.03,.5,.04),S_('#2a2a30'),s*.52,1.5,.12)}
  else if(type=='beanie'){const c=L.shirtC||'#3a6a8a';dome(.63,.98,1.74,c,{roughness:.95});add(new T.CylinderGeometry(.65,.65,.2,24,1,true),S_(c,{side:T.DoubleSide,roughness:.95}),0,1.8,0);add(new T.IcosahedronGeometry(.13,1),S_('#f4f4f0',{roughness:1}),0,2.38,0)}
  else if(type=='coi'){dome(.68,.86,1.8,'#7a7a4a',{roughness:.7});lathe([[.6,0],[.86,-.07],[.9,-.1]],1.82,'#6a6a3e');add(new T.CylinderGeometry(.08,.08,.05,10),S_('#6a6a3e'),0,2.38,0);
   add(new T.CircleGeometry(.09,16),S_('#c8302a'),0,2.05,.64,-.35);add(new T.CircleGeometry(.05,5),S_('#f2c21e'),0,2.05,.645,-.35)}
  else if(type=='bucket'){add(new T.CylinderGeometry(.5,.62,.36,24),S_('#5a6640',{roughness:.9}),0,2.04,0);lathe([[.6,0],[.82,-.12],[.9,-.2]],1.88,'#4e5a36',{roughness:.9})}
  else if(type=='straw'){add(new T.CylinderGeometry(.48,.54,.3,22),S_('#e6c87a',{roughness:.95}),0,2.12,0);add(new T.CylinderGeometry(.545,.55,.08,22),S_('#c8302a'),0,2.02,0);lathe([[.54,0],[.95,0],[1.02,.04]],1.98,'#dcbe6e',{roughness:.95})}
  else if(type=='boonie'){const cm=camoMat(L);add(new T.CylinderGeometry(.5,.62,.36,24),cm,0,2.04,0);add(new T.LatheGeometry([[.6,0],[.84,-.1],[.92,-.18]].map(([a,b])=>new T.Vector2(a,b)),32),camoMat(L,1),0,1.88,0);for(const s of[-1,1])add(new T.CylinderGeometry(.012,.012,.5,5),S_('#2a2824'),s*.56,1.62,.06,0,0,s*.1)}
  else if(type=='beret'){const c=L.shirtC||'#7a1a30';add(new T.SphereGeometry(.62,22,10),S_(c,{roughness:.95}),.1,2.06,-.02,0,0,-.22).scale.set(1,.3,1);add(new T.TorusGeometry(.56,.04,6,28),S_('#1e1e22',{roughness:.8}),0,1.96,0,Math.PI/2);add(new T.CylinderGeometry(.07,.07,.02,12),S_('#f2c44a',{metalness:.85,roughness:.25}),-.3,2.04,.48,Math.PI/2-.3,0,.4)}
  else if(type=='sunhat'){add(new T.CylinderGeometry(.44,.5,.3,22),S_('#efe0c0',{roughness:.95}),0,2.12,0);add(new T.CylinderGeometry(.505,.51,.1,22),S_('#e87aa0'),0,2.02,0);
   lathe([[.5,0],[1.0,-.04],[1.14,-.16]],1.98,'#efe0c0',{roughness:.95});for(let i=0;i<5;i++){const a=i/5*6.28;add(new T.SphereGeometry(.05,8,6),S_('#ffffff'),.5+Math.cos(a)*.07,2.05,.15+Math.sin(a)*.07)}add(new T.SphereGeometry(.04,8,6),S_('#f2c21e'),.5,2.06,.15)}
  else if(type=='fedora'){add(new T.CylinderGeometry(.42,.52,.42,22),S_('#4a4a52',{roughness:.7}),0,2.16,0);add(new T.CylinderGeometry(.525,.53,.09,22),S_('#1e1e22'),0,2.0,0);lathe([[.52,0],[.82,.02],[.86,.06]],1.96,'#4a4a52',{roughness:.7})}
  else{add(new T.CylinderGeometry(.42,.5,.5,22),S_('#8a5a32',{roughness:.8}),0,2.2,0);add(new T.CylinderGeometry(.505,.51,.08,22),S_('#3a2418'),0,2.0,0);lathe([[.5,0],[.8,.0],[.98,.18],[1.02,.26]],1.96,'#8a5a32',{roughness:.8})}}
 // ----- round the neck (on the chest; the collar is at about y 1.22, the chest's front at z .34) -----
 else if(type=='scarf'){const m=S_('#d0202a',{roughness:.9});add(new T.TorusGeometry(.3,.07,8,24),m,0,1.24,.02,Math.PI/2);const a=add(new T.BoxGeometry(.12,.36,.03),m,.06,1.06,.36,.12,0,.25);const b=add(new T.BoxGeometry(.12,.3,.03),m,-.05,1.08,.37,.1,0,-.3)}
 else if(type=='tie'){const c=S_('#1f3a6a',{roughness:.6});add(new T.BoxGeometry(.11,.1,.06),c,0,1.18,.34);add(new T.CylinderGeometry(.075,.02,.42,4),c,0,.94,.37,0,Math.PI/4).scale.set(1,1,.35);add(new T.TorusGeometry(.29,.02,4,24),S_('#f4f4f0'),0,1.23,.02,Math.PI/2)}
 else if(type=='bow'){const c=S_('#c8302a',{roughness:.5});for(const s of[-1,1])add(new T.ConeGeometry(.08,.17,4),c,s*.09,1.18,.35,0,0,s*Math.PI/2);add(new T.SphereGeometry(.04,8,6),c,0,1.18,.37)}
 else if(type=='chain'){const g2=S_('#f2c44a',{metalness:.9,roughness:.25,emissive:'#3a2a00'});add(new T.TorusGeometry(.3,.022,6,30),g2,0,1.2,.06,Math.PI/2+.45);add(new T.OctahedronGeometry(.07),g2,0,1.0,.36)}
 else if(type=='phones'){const k=S_('#2a2a30',{roughness:.4});add(new T.TorusGeometry(.34,.035,6,24,Math.PI),k,0,1.2,.02,Math.PI/2+.2,0,0);for(const s of[-1,1])add(new T.CylinderGeometry(.11,.11,.08,16),S_(s<0?'#c8302a':'#2a2a30',{roughness:.4}),s*.34,1.18,.08,0,0,Math.PI/2)}
 else if(type=='medal'){add(new T.BoxGeometry(.09,.3,.02),S_('#c8302a'),0,1.08,.36,-.08);add(new T.CylinderGeometry(.1,.1,.025,16),S_('#f2c44a',{metalness:.85,roughness:.25,emissive:'#3a2a00'}),0,.9,.375,Math.PI/2-.08);add(new T.TorusGeometry(.29,.015,4,24),S_('#c8302a'),0,1.22,.03,Math.PI/2+.3)}
 // ----- on the face -----
 else if(type=='mask'){const m=S_('#cfe6f2',{roughness:.95,side:T.DoubleSide});add(new T.CylinderGeometry(.57,.57,.27,20,1,true,-.85,1.7),m,0,1.5,-.02);for(const s of[-1,1])add(new T.BoxGeometry(.012,.012,.5),S_('#e8f2f8'),s*.46,1.56,.05,0,s*.25,0)}
 // ----- on the back (the back is at about z -.32) -----
 else if(type=='school'){const b=new T.Mesh(new RoundedBoxGeometry(.56,.6,.22,2,.05),S_('#c8302a',{roughness:.7}));b.position.set(0,.95,-.44);g.add(b);const f=new T.Mesh(new RoundedBoxGeometry(.4,.26,.06,2,.03),S_('#1f3a6a'));f.position.set(0,.88,-.57);g.add(f);
  for(const s of[-1,1]){const st=new T.Mesh(new T.BoxGeometry(.07,.6,.04),S_('#2a2a30'));st.position.set(s*.18,1.0,.0);g.add(st)}}
 else if(type=='guitar'){const w=S_('#b8742a',{roughness:.5}),gr=new T.Group();gr.position.set(0,.9,-.42);gr.rotation.z=.6;g.add(gr);
  for(const[r,y]of[[.24,0],[.18,.3]]){const m=new T.Mesh(new T.CylinderGeometry(r,r,.12,20),w);m.rotation.x=Math.PI/2;m.position.y=y;gr.add(m)}
  const h=new T.Mesh(new T.CircleGeometry(.07,14),S_('#1e1408'));h.position.set(0,.1,-.065);h.rotation.y=Math.PI;gr.add(h);const n=new T.Mesh(new T.BoxGeometry(.07,.62,.05),S_('#5a3a22'));n.position.y=.72;gr.add(n);
  const hd=new T.Mesh(new T.BoxGeometry(.1,.14,.05),S_('#2a1a10'));hd.position.y=1.08;gr.add(hd);const st=new T.Mesh(new T.BoxGeometry(.04,.9,.02),S_('#2a2a30'));st.position.set(0,.2,.1);st.rotation.z=-1.2;gr.add(st)}
 else if(type=='sword'){const gr=new T.Group();gr.position.set(0,1.0,-.4);gr.rotation.z=-.7;g.add(gr);const sc=new T.Mesh(new T.BoxGeometry(.09,1.0,.05),S_('#2a2a30',{roughness:.4}));gr.add(sc);
  const gd=new T.Mesh(new T.BoxGeometry(.24,.04,.08),S_('#c8a24a',{metalness:.8,roughness:.3}));gd.position.y=.52;gr.add(gd);const hl=new T.Mesh(new T.CylinderGeometry(.035,.035,.3,8),S_('#8a2a2a'));hl.position.y=.69;gr.add(hl);
  const pm=new T.Mesh(new T.SphereGeometry(.05,8,6),S_('#c8a24a',{metalness:.8,roughness:.3}));pm.position.y=.86;gr.add(pm)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
function attachAcc(base,bone,acc){const bm=new T.Matrix4().copy(base.matrixWorld).invert().multiply(bone.matrixWorld),inv=bm.clone().invert();const p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();inv.decompose(p,q,s);acc.applyMatrix4(inv);bone.add(acc)}
function partOf(c,name){let m=null;CHR[c].traverse(o=>{if(o.name===name)m=o});if(m&&name=='Barbarian_Face'&&!m.userData.jaw){m.userData.jaw=1;m.userData.open=m.geometry;m.geometry=barbJaw(m.geometry)}return m}
/* the barbarian's head is open below the nose, where his beard sat: without one the inside of the back of the head showed through as a pale chin.
   The hole's rim is found (edges used by one triangle only) and closed with a rounded patch of skin from the cheeks down to the chin rim. */
function barbJaw(geo){const P=geo.attributes.position,ix=geo.index,key=i=>Math.round(P.getX(i)*500)+','+Math.round(P.getY(i)*500)+','+Math.round(P.getZ(i)*500),id={},rep=[];
 const vid=i=>{const k=key(i);if(id[k]==null){id[k]=rep.length;rep.push(i)}return id[k]},E={};
 for(let t=0;t<ix.count;t+=3){const v=[vid(ix.getX(t)),vid(ix.getX(t+1)),vid(ix.getX(t+2))];for(let k=0;k<3;k++){const a=v[k],c=v[(k+1)%3],e=a<c?a+'_'+c:c+'_'+a;E[e]=(E[e]||0)+1}}
 const adj={};for(const e in E)if(E[e]==1){const[a,c]=e.split('_').map(Number);(adj[a]=adj[a]||[]).push(c);(adj[c]=adj[c]||[]).push(a)}
 const V=w=>new T.Vector3().fromBufferAttribute(P,rep[w]),seen=new Set();let L=null;
 for(const s0 in adj){const s=+s0;if(seen.has(s))continue;const l=[];let cur=s,pr=-1;while(cur!=null&&!seen.has(cur)){seen.add(cur);l.push(cur);const nx=adj[cur].find(n=>n!=pr&&!seen.has(n));pr=cur;cur=nx}
  if(l.length>16&&Math.min(...l.map(w=>V(w).y))<-.6&&(!L||l.length>L.length))L=l}
 if(!L)return geo;const pts=L.map(V);let iL=0,iR=0;pts.forEach((q,i)=>{if(q.x<pts[iL].x)iL=i;if(q.x>pts[iR].x)iR=i});
 const walk=d=>{const r=[];for(let i=iL;;i=(i+d+pts.length)%pts.length){r.push(pts[i]);if(i==iR)break}return r},a1=walk(1),a2=walk(-1);
 const yAt=a=>a.reduce((m,q)=>m+q.y,0)/a.length,up=yAt(a1)>yAt(a2)?a1:a2,lo=up==a1?a2:a1;
 const rs=(a,n)=>{const d=[0];for(let i=1;i<a.length;i++)d.push(d[i-1]+a[i].distanceTo(a[i-1]));const o=[];for(let j=0;j<=n;j++){const t=d[d.length-1]*j/n;let i=1;while(i<a.length-1&&d[i]<t)i++;o.push(a[i-1].clone().lerp(a[i],(t-d[i-1])/Math.max(1e-6,d[i]-d[i-1])))}return o};
 const N=24,M=6,U=rs(up,N),D=rs(lo,N),C=new T.Vector3(0,-.25,-.15),src=rep[L.reduce((b,w)=>V(w).z>V(b).z?w:b,L[0])],nv=P.count,add=(N+1)*(M+1),grid=[];
 for(let j=0;j<=N;j++)for(let r=0;r<=M;r++){const t=r/M,q=U[j].clone().lerp(D[j],t),ch=U[j].distanceTo(D[j]);q.add(q.clone().sub(C).normalize().multiplyScalar(.28*ch*Math.sin(Math.PI*t)));grid.push(q)}
 const g=new T.BufferGeometry();for(const nm in geo.attributes){const A=geo.attributes[nm],gc=(i,c)=>A[['getX','getY','getZ','getW'][c]](i),B=new T.BufferAttribute(new Float32Array((nv+add)*A.itemSize),A.itemSize);for(let i=0;i<nv;i++)for(let c=0;c<A.itemSize;c++)B.array[i*A.itemSize+c]=gc(i,c);
  for(let v=0;v<add;v++){const o=nv+v;if(nm=='position')B.setXYZ(o,grid[v].x,grid[v].y,grid[v].z);else for(let c=0;c<A.itemSize;c++)B.array[o*A.itemSize+c]=gc(src,c)}g.setAttribute(nm,B)}
 const I=Array.from(ix.array),tri=[];for(let j=0;j<N;j++)for(let r=0;r<M;r++){const a=nv+j*(M+1)+r,b=a+1,c=a+M+1,d=c+1;tri.push([a,c,b],[b,c,d])}
 const e1=new T.Vector3(),e2=new T.Vector3();for(const[a,b,c]of tri){const pa=grid[a-nv],nn=e1.subVectors(grid[b-nv],pa).cross(e2.subVectors(grid[c-nv],pa));if(nn.dot(pa.clone().sub(C))<0)I.push(a,c,b);else I.push(a,b,c)}
 g.setIndex(I);const tmp=new T.BufferGeometry();tmp.setAttribute('position',new T.BufferAttribute(new Float32Array(grid.flatMap(q=>[q.x,q.y,q.z])),3));tmp.setIndex(I.slice(ix.count).map(i=>i-nv));tmp.computeVertexNormals();
 const Nn=g.attributes.normal,tn=tmp.attributes.normal;for(let v=0;v<add;v++)Nn.setXYZ(nv+v,tn.getX(v),tn.getY(v),tn.getZ(v));
 g.morphAttributes=geo.morphAttributes;g.boundingBox=geo.boundingBox;g.boundingSphere=geo.boundingSphere;return g}
function buildLook(L,{zombie=false,items=false}={}){
 const base=SU.clone(CHR.Rogue);const rm=[];base.traverse(o=>{if(o.isMesh)rm.push(o)});rm.forEach(o=>o.parent.remove(o));
 base.updateMatrixWorld(true);const bones={};base.traverse(o=>{if(o.isBone)bones[o.name]=o});
 const skin=(c,name,mat,geo)=>{const src=partOf(c,name);if(!src||!src.isSkinnedMesh)return null;const m=new T.SkinnedMesh(geo||src.geometry,mat||src.material);m.name=name;m.position.copy(src.position);m.quaternion.copy(src.quaternion);m.scale.copy(src.scale);(base.getObjectByName(src.parent.name)||base).add(m);m.bind(new T.Skeleton(src.skeleton.bones.map(b=>bones[b.name]),src.skeleton.boneInverses),src.bindMatrix);m.castShadow=true;skinCull(m);return m};
 const rigid=(c,name)=>{const src=partOf(c,name);if(!src)return null;const m=src.clone();m.castShadow=true;const par=bones[src.parent.name]||base;par.add(m);return m};
 const o=L.outfit,U=L.uni&&UNI[L.uni],bm=U?null:bodyMat(o,L.skin,L.outC,zombie);
 for(const p of['Body','ArmLeft','ArmRight','LegLeft','LegRight']){if(U)uniUP(o,p);skin(o,o+'_'+p,U?uniMat(L.uni,o,p,L.skin,zombie,U.bare?clothes(L):U.cam||null):bm,U&&U.bare&&!/Leg/.test(p)&&bareGeo(o,p)||undefined)}
 const FB=faceB(L.face),FG=FACEV[L.face]?faceGeo(L.face):{};
 const hideHair=(L.ua?L.uhat:U&&U.hh)||L.hat=='Knight'||L.hat=='Barbarian'||L.hat=='Hood'||HATHIDE.has(L.hat),SKG=FB!='Barbarian'&&(L.hair=='none'||L.hair=='Barbarian'||hideHair||L.hair!=FB)?skullGeo(hideHair?null:L.hair,FB):null;
 let FCG=fitFace(FG.face||partOf(FB,FB+'_Face').geometry,FB,L.hair,L.face);if(FB=='Barbarian'&&L.g=='f')FCG=femNose(FCG);skin(FB,FB+'_Face',bodyMat(FB,L.skin,null,zombie,FB=='Barbarian'),SKG?skullShade(FCG,SKG,FB):FCG);   // the chin closed even under a beard: open, it showed a hole through the jaw from the side // a beard covers the open chin as it was made to
 if(FG.mk){const m=skin(FB,FB+'_Face',FG.mk.userData.mat,FG.mk);m.castShadow=false}
 if(L.g=='f'&&!zombie)for(const g of femGeo(L.face)){const m=skin(FB,FB+'_Face',g.userData.mat,g);m.castShadow=false}
 const hc=zombie?'#6a6a60':L.hairC;{const bg=cleanBrows(FG.brows||partOf(FB,FB+'_Brows').geometry);skin(FB,FB+'_Brows',browMat(hairMat(FB,hc)),L.g=='f'?thinBrows(L.face,bg):bg)}
 const uhh=L.ua?L.uhat:U&&U.hh;
 if(L.hair!='none'&&!hideHair)skin(L.hair,L.hair+'_Hair',hairMat(L.hair,hc),FB=='Barbarian'&&HWIDE[L.hair]?wideHair(L.hair):L.hair=='Barbarian'?burnHair(FB!='Barbarian'?narrowHair(FB):partOf('Barbarian','Barbarian_Hair').geometry,FCG,FB,SKG):undefined);
 // the other heads are open at the back, closed by their own hair: with no hair, or another hero's, a closed head goes inside
 if(SKG)skin('Barbarian','Barbarian_Face',skullMat(bodyMat(FB,L.skin,null,zombie)),SKG);   // only that head is closed at the back: a little smaller, inside, it fills the bald head
 if(L.beard!='none'&&!(U&&U.nobeard))skin(L.beard,L.beard+'_Beard',hairMat(L.beard,hc),beardGeo(L.beard));
 if(uhh&&!L.ua);else if(L.hat=='Hood'){skin('Rogue_Hooded','Rogue_Hooded_Hood',L.outC?bodyMat('Rogue_Hooded',L.skin,L.outC,zombie):null);skin('Rogue_Hooded','Rogue_Hooded_HoodFringe',hairMat('Rogue_Hooded',hc))}
 else if(PHAT.has(L.hat)){if(bones.head)attachAcc(base,bones.head,accMesh(L.hat,L))}
 else if(L.hat!='none')rigid(L.hat,L.hat+(L.hat=='Knight'?'_Helmet':'_Hat'));
 if(L.cape!='none'&&!(U&&U.nocape))rigid(L.cape,L.cape+'_Cape');
 const anim=[];if(U)for(const[bn,a]of uniAcc(L))if(bones[bn])attachAcc(base,bones[bn],a);
 if(U&&U.bare&&!zombie){const sk=skirtOf(L);if(sk&&bones.hips)attachAcc(base,bones.hips,skirtMesh(...sk));
  if(L.shoes=='heels')for(const s of['footl','footr'])if(bones[s]){const p=new T.Vector3();bones[s].getWorldPosition(p);base.worldToLocal(p);const h=new T.Group();h.add(heelMesh(L.shoesC||CL_C.heels));h.position.set(p.x,0,p.z);attachAcc(base,bones[s],h)}}
 if(!zombie){if(L.top!='none'){const a=accMesh(L.top,L);attachAcc(base,bones.head,a);if(a.userData.bob)anim.push({o:a,t:'bob',y:a.position.y})}
  if(L.eyes!='none')attachAcc(base,bones.head,accMesh(L.eyes,L));
  if(L.neck&&L.neck!='none'&&bones.chest)attachAcc(base,bones.chest,accMesh(L.neck,L));
  if(L.back!='none'){const a=accMesh(L.back,L);attachAcc(base,bones.chest,a);a.traverse(w=>{if(w.userData.wing)anim.push({o:w,t:'wing',s:w.userData.wing,ry:w.rotation.y})})}}
 base.scale.setScalar(CS_);const g=new T.Group();g.add(base);g.userData.chr=1;scene.add(g);
 const c={g,m:base,mixer:new T.AnimationMixer(base),acts:{},cur:null,curA:null,one:null,hand:bones.handslotr,it:{},anim,look:L};
 if(items&&c.hand){for(const k of['axe','pick','gun','knife']){const it=ITEMG[k]();it.visible=false;c.hand.add(it);c.it[k]=it}addHandItems(c);}
 return c}
// skirts that stand out from the body (painted ones cannot flare): on the hips bone, from the waist (y .64) down
const SKIRTT={party:1,gown:1,princess:1},SKIRTB={flare:1,pleat:1,tutu:1,maxi:1};
function skirtOf(L){if(SKIRTT[L.shirt])return[L.shirt,L.shirtC||CL_C[L.shirt]];if(SKIRTB[L.pants])return[L.pants,L.pantsC||CL_C[L.pants]];return null}
const SKG={};
function skirtGeo(type){if(SKG[type])return SKG[type];const P={flare:[[.5,.66],[.55,.58],[.68,.42],[.75,.32],[.73,.3]],party:[[.5,.66],[.55,.58],[.68,.42],[.75,.32],[.73,.3]],
  pleat:[[.5,.66],[.55,.58],[.62,.42],[.67,.32],[.65,.3]],sailor:[[.5,.66],[.55,.58],[.62,.42],[.67,.32],[.65,.3]],maxi:[[.5,.66],[.56,.5],[.62,.2],[.66,.05],[.64,.04]],
  gown:[[.5,.66],[.55,.5],[.68,.25],[.86,.05],[.84,.04]],princess:[[.5,.68],[.62,.56],[.86,.4],[1.02,.18],[1.08,.05],[1.05,.04]],bride:[[.5,.68],[.62,.56],[.88,.4],[1.04,.18],[1.12,.05],[1.09,.04]]}[type];
 const g=new T.LatheGeometry(P.map(([a,b])=>new T.Vector2(a,b)),48);
 if(type=='pleat'||type=='sailor'){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=(.66-y)/.36,f=1+.07*k*Math.cos(Math.atan2(z,x)*18);p.setXYZ(i,x*f,y,z*f)}}
 g.scale(1,1,.86);g.translate(0,0,.02);g.computeVertexNormals();return SKG[type]=g}
function skirtMesh(type,c){const g=new T.Group(),m=new T.MeshStandardMaterial({color:c,roughness:.75,side:T.DoubleSide}),add=geo=>{const s=new T.Mesh(geo,m);s.castShadow=true;g.add(s);return s};
 if(type=='tutu'){for(let i=0;i<3;i++){const k='tutu'+i;add(SKG[k]||(SKG[k]=new T.LatheGeometry([[.48,.62-i*.05],[.8+i*.07,.52-i*.07],[.84+i*.07,.48-i*.07]].map(([a,b])=>new T.Vector2(a,b)),40).scale(1,1,.86).translate(0,0,.02)))}}
 else add(skirtGeo(type));
 // a waistband hides where the skirt meets the body
 add(SKG.band||(SKG.band=new T.CylinderGeometry(.505,.505,.07,40,1,true).scale(1,1,.86).translate(0,.65,.02)));return g}
// a high heel behind each foot, standing on the ground
let HEELG=null;
function heelMesh(c){HEELG=HEELG||new T.CylinderGeometry(.05,.025,.16,10).translate(0,.08,-.17);const m=new T.Mesh(HEELG,new T.MeshStandardMaterial({color:c,roughness:.35}));m.castShadow=true;return m}
// the barbarian's face is broader than the rogue's and the mage's: their fringe is pulled out a little so his forehead stays under it
const HWIDE={Rogue:[1.03,1.06],Mage:[1.03,1.06]},WHAIR={};
function wideHair(h){if(WHAIR[h])return WHAIR[h];const g=fltG(partOf(h,h+'_Hair').geometry),a=g.attributes.position,[sx,sz]=HWIDE[h];
 for(let i=0;i<a.count;i++){a.setX(i,a.getX(i)*sx);if(a.getZ(i)>0)a.setZ(i,a.getZ(i)*sz)}return WHAIR[h]=g}
// the barbarian's sideburns sit on his broad cheeks: on a narrower face they stood out as black blocks, so they are drawn in to its cheeks
const NHAIR={};function narrowHair(fb){if(NHAIR[fb])return NHAIR[fb];const g=fltG(partOf('Barbarian','Barbarian_Hair').geometry),a=g.attributes.position,k=fb=='Rogue'?.74:.84;for(let i=0;i<a.count;i++){a.setX(i,a.getX(i)*k);a.setZ(i,a.getZ(i)*k)}return NHAIR[fb]=g}
// the sideburns lay mostly inside the cheeks, the closed jaw over them: only black slivers showed. Each point is lifted out onto the cheek worn, just above it
const BURN=new WeakMap(),PARTM={};
// a part's points as they sit on the rest pose (each part is stored in its own packed space; all hang off the head bone)
function partM(c,name,bone='head'){const k=c+'|'+name+'|'+bone;if(PARTM[k])return PARTM[k];const m=partOf(c,name),sk=m.skeleton,hi=Math.max(0,sk.bones.findIndex(b=>b.name==bone));CHR[c].updateMatrixWorld(true);
 return PARTM[k]=new T.Matrix4().copy(CHR[c].matrixWorld).invert().multiply(sk.bones[hi].matrixWorld).multiply(sk.boneInverses[hi])}
// each triangle cut in four, n times over (non-indexed): a flat patch laid on a round cheek needs points inside it, not only on its rim
function tessG(g,n){let G=g.index?g.toNonIndexed():g;for(let l=0;l<n;l++){const o=new T.BufferGeometry(),cnt=G.attributes.position.count;
 for(const nm in G.attributes){const A=G.attributes[nm],k=A.itemSize,int=nm=='skinIndex',B=new (int?A.array.constructor:Float32Array)(cnt*4*k),get=(i,c)=>A[['getX','getY','getZ','getW'][c]](i);
  for(let t=0;t<cnt;t+=3){const v=[0,1,2].map(q=>[...Array(k).keys()].map(c=>get(t+q,c))),m=(a,b)=>int?v[a]:v[a].map((x,c)=>(x+v[b][c])/2),m01=m(0,1),m12=m(1,2),m20=m(2,0);
   [[v[0],m01,m20],[m01,v[1],m12],[m20,m12,v[2]],[m01,m12,m20]].forEach((tr,j)=>tr.forEach((w,q)=>B.set(w,((t/3*4+j)*3+q)*k)))}
  o.setAttribute(nm,new T.BufferAttribute(B,k))}G=o}return G}
function burnHair(hg,fg,fb,sg){let M=BURN.get(fg);if(!M)BURN.set(fg,M=new Map());const mk=sg?hg.uuid+sg.uuid:hg;if(M.has(mk))return M.get(mk);
 // the small bits by the temples were only ever meant to stay inside the head: dropped
 let g=fltG(hg);{const a=g.attributes.position,ix=g.index,par=[...Array(a.count).keys()],f=i=>par[i]==i?i:(par[i]=f(par[i])),km={};for(let i=0;i<a.count;i++){const k=a.getX(i).toFixed(3)+','+a.getY(i).toFixed(3)+','+a.getZ(i).toFixed(3);if(km[k]!=null)par[f(i)]=f(km[k]);else km[k]=i}
  for(let t=0;t<ix.count;t+=3){par[f(ix.getX(t+1))]=f(ix.getX(t));par[f(ix.getX(t+2))]=f(ix.getX(t))}const n={};for(let i=0;i<a.count;i++)n[f(i)]=(n[f(i)]||0)+1;
  const I=[];for(let t=0;t<ix.count;t+=3)if(n[f(ix.getX(t))]>12)I.push(ix.getX(t),ix.getX(t+1),ix.getX(t+2));g.setIndex(I)}
 g=tessG(g,2);const a=g.attributes.position,Mh=partM('Barbarian','Barbarian_Hair'),Mi=Mh.clone().invert(),v=new T.Vector3(),d=new T.Vector3(),hb=new T.Box3();
 for(let i=0;i<a.count;i++)hb.expandByPoint(v.fromBufferAttribute(a,i).applyMatrix4(Mh));hb.expandByScalar(.15);
 // only the triangles of the face (and skull) about the sideburns are tried: the rest are far off
 const near=(geo,M)=>{const w=fltG(geo).applyMatrix4(M),P=w.attributes.position,ix=w.index,n=ix?ix.count:P.count,I=j=>ix?ix.getX(j):j,o=[],A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),tb=new T.Box3();
  for(let t=0;t<n;t+=3){A.fromBufferAttribute(P,I(t));B.fromBufferAttribute(P,I(t+1));C.fromBufferAttribute(P,I(t+2));tb.makeEmpty();tb.expandByPoint(A);tb.expandByPoint(B);tb.expandByPoint(C);if(tb.intersectsBox(hb))o.push(A.x,A.y,A.z,B.x,B.y,B.z,C.x,C.y,C.z)}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(o,3));return q};
 const fw=fltG(fg).applyMatrix4(partM(fb,fb+'_Face')),mat=new T.MeshBasicMaterial({side:T.DoubleSide}),tg=[new T.Mesh(near(fg,partM(fb,fb+'_Face')),mat)];if(sg)tg.push(new T.Mesh(near(sg,partM('Barbarian','Barbarian_Face')),mat));
 fw.computeBoundingBox();const c=fw.boundingBox.getCenter(new T.Vector3()),rc=new T.Raycaster(),done=new Map();
 for(let i=0;i<a.count;i++){const k=a.getX(i).toFixed(4)+','+a.getY(i).toFixed(4)+','+a.getZ(i).toFixed(4);let r2=done.get(k);
  if(r2===undefined){r2=null;v.fromBufferAttribute(a,i).applyMatrix4(Mh);d.subVectors(v,c);const r=d.length();if(r>1e-4){d.divideScalar(r);rc.set(c,d);rc.far=r+.12;
    const h=rc.intersectObjects(tg,false);if(h.length){const rf=h[h.length-1].distance+.008;if(r<rf){v.copy(c).addScaledVector(d,rf).applyMatrix4(Mi);r2=[v.x,v.y,v.z]}}}done.set(k,r2)}
  if(r2)a.setXYZ(i,r2[0],r2[1],r2[2])}
 g.computeVertexNormals();M.set(mk,g);return g}
// brows are open shells: from the side, drawn one-sided, they looked like hollow frames
const BRM=new Map();function browMat(m){if(!BRM.has(m)){const c=m.clone();c.side=T.DoubleSide;BRM.set(m,c)}return BRM.get(m)}
// the closed head, shrunk about its middle so it stays behind the face worn (without the patched chin, which would poke through it)
const SKULL={};
function skullGeo(hair,fb){const k=(hair||'-')+'|'+fb;if(SKULL[k])return SKULL[k];const g=fltG(fitFace(partOf('Barbarian','Barbarian_Face').geometry,'Barbarian',hair,'skull'));g.computeBoundingBox();const c=g.boundingBox.getCenter(new T.Vector3());
 {const k=fb=='Knight'?.985:.95;g.translate(-c.x,-c.y,-c.z).scale(k,k,k).translate(c.x,c.y,c.z)}
 {const p=g.attributes.position,y0=g.boundingBox.min.y,h=g.boundingBox.max.y-y0,K=.14;for(let i=0;i<p.count;i++){if(p.getZ(i)<c.z)continue;const t=clamp((c.y-p.getY(i))/(c.y-y0),0,1),f=1-K*t;p.setX(i,c.x+(p.getX(i)-c.x)*f);p.setZ(i,c.z+(p.getZ(i)-c.z)*f)}}   // its jaw drawn in: it poked out at the cheeks of the narrower faces
 {const p=g.attributes.position,C=new T.Vector3(0,-.25,-.15),v=new T.Vector3(),PK=fb=='Rogue'?1:.85;for(let i=partOf('Barbarian','Barbarian_Face').userData.open.attributes.position.count;i<p.count;i++){v.fromBufferAttribute(p,i).sub(C).multiplyScalar(PK).add(C);p.setXYZ(i,v.x,v.y,v.z)}}   // the patch that closes his chin, drawn in: it has to fill the gap below the ear, not reach the cheeks of the face worn (the rogue's face is open there and narrow below: his is left whole)
 const a=g.attributes.position;   // its own nose and eyes would poke through the face worn: pressed flat behind it (cut away, they left holes that showed as dark slits by the brows)
 for(let i=0;i<a.count;i++){const y=a.getY(i);if(a.getZ(i)>.4&&y<.2&&y>-.7&&Math.abs(a.getX(i))<.85)a.setZ(i,.4)}a.needsUpdate=true;
 // one skin colour all over, the worn face's middle tone: where it shows (between the ear and the face, under another's fringe) it matches
 if(fb){const fg=partOf(fb,fb+'_Face').geometry,fp=fg.attributes.position,fu=fg.attributes.uv;let U=0,V=0,nn=0;for(let i=0;i<fp.count;i++){const u=fu.getX(i),v=fu.getY(i);if(!(u<.125&&(v<.25||v>.75)))continue;U+=u;V+=v;nn++}U/=nn||1;V/=nn||1;
  const uv=new Float32Array(a.count*2);for(let i=0;i<a.count;i++){uv[i*2]=U;uv[i*2+1]=V}g.setAttribute('uv',new T.BufferAttribute(uv,2))}
 return SKULL[k]=smoothN(g)}
// normals worked out anew from the shape as it now stands, shared by every copy of a point: drawn in and pressed flat, the old ones lit patches of it as if still the barbarian's cheeks and nose
function smoothN(g){const a=g.attributes.position,ix=g.index,key=i=>a.getX(i).toFixed(4)+','+a.getY(i).toFixed(4)+','+a.getZ(i).toFixed(4),id=new Int32Array(a.count),m={},acc=[];
 for(let i=0;i<a.count;i++){const k=key(i);if(m[k]==null){m[k]=acc.length;acc.push(new T.Vector3())}id[i]=m[k]}
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),n=new T.Vector3(),cnt=ix?ix.count:a.count,I=j=>ix?ix.getX(j):j;
 for(let t=0;t<cnt;t+=3){const i0=I(t),i1=I(t+1),i2=I(t+2);A.fromBufferAttribute(a,i0);B.fromBufferAttribute(a,i1);C.fromBufferAttribute(a,i2);n.subVectors(C,B).cross(A.clone().sub(B));acc[id[i0]].add(n);acc[id[i1]].add(n);acc[id[i2]].add(n)}
 const N=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){const v=acc[id[i]].clone().normalize();N[i*3]=v.x;N[i*3+1]=v.y;N[i*3+2]=v.z}g.setAttribute('normal',new T.BufferAttribute(N,3));return g}
// where the face worn lies close over the skull (its sides by the ears, its brow under a bald crown) it takes the skull's normals: lit alike, the seam between the two no longer shows as a bright flat panel or a ridge
const SKSH=new WeakMap();
function skullShade(fg,sg,fb){let C=SKSH.get(fg);if(!C)SKSH.set(fg,C=new Map());if(C.has(sg))return C.get(sg);
 const Mf=partM(fb,fb+'_Face'),Ms=partM('Barbarian','Barbarian_Face'),Nf=new T.Matrix3().getNormalMatrix(Mf),Nfi=Nf.clone().invert();
 const sw=sg.clone().applyMatrix4(Ms),sm=new T.Mesh(sw,new T.MeshBasicMaterial({side:T.DoubleSide}));sw.computeBoundingBox();const c=sw.boundingBox.getCenter(new T.Vector3());
 const g=fg.clone(),a=g.attributes.position,n0=g.attributes.normal,nn=new Float32Array(a.count*3),rc=new T.Raycaster(),v=new T.Vector3(),d=new T.Vector3(),n=new T.Vector3(),bc=new T.Vector3(),tr=new T.Triangle(),SN=sw.attributes.normal;
 for(let i=0;i<a.count;i++){n.fromBufferAttribute(n0,i);v.fromBufferAttribute(a,i).applyMatrix4(Mf);d.subVectors(v,c);const r=d.length();
  if(r>1e-4){d.divideScalar(r);rc.set(c,d);rc.far=r+.2;const h=rc.intersectObject(sm,false);const q=h.length&&h[h.length-1];
   if(q&&Math.abs(q.distance-r)<.09){const f=q.face;tr.setFromAttributeAndIndices(sw.attributes.position,f.a,f.b,f.c);tr.getBarycoord(q.point,bc);
    const sn=new T.Vector3().fromBufferAttribute(SN,f.a).multiplyScalar(bc.x).addScaledVector(new T.Vector3().fromBufferAttribute(SN,f.b),bc.y).addScaledVector(new T.Vector3().fromBufferAttribute(SN,f.c),bc.z).normalize();
    const w=clamp(1-(Math.abs(q.distance-r)-.05)/.04,0,1),fn=n.clone().applyMatrix3(Nf).normalize();n.copy(fn.lerp(sn,w).normalize().applyMatrix3(Nfi).normalize())}}
  nn[i*3]=n.x;nn[i*3+1]=n.y;nn[i*3+2]=n.z}
 g.setAttribute('normal',new T.BufferAttribute(nn,3));C.set(sg,g);return g}
// it is drawn a little deeper than it lies, so wherever it grazes the face worn the face wins and no patches of it show
const SKMAT=new Map();function skullMat(m){if(!SKMAT.has(m)){const c=m.clone();c.polygonOffset=true;c.polygonOffsetFactor=4;c.polygonOffsetUnits=24;SKMAT.set(m,c)}return SKMAT.get(m)}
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
 swm:{o:'Rogue',bare:1,pat:{Body:2,Arm:3,Leg:4}},
 swf:{o:'Rogue',bare:1,pat:{Body:2,Arm:3,Leg:4}},
 min:{o:'Rogue',pat:1,
  Body:{'0,1':['#e8742a'],'1,1':['#e8742a'],'7,1':['#e8742a'],'6,0':['#2a2622'],'5,0':['#2a2622'],'3,0':['#d8dcd0']},
  Arm:{'0,1':['#2c3a50'],'1,1':[0,'s'],'5,0':['#2c3a50'],'5,2':['#3a3632']},
  Leg:{'7,1':['#2c3a50'],'0,0':['#2c3a50'],'3,2':['#3a2a1c']}}};
// more camo, sold at the fashion shop: the soldier's cut in other colours, the blotches drawn in the colours given
// (style 0 blotches, 1 digital squares, 2 tiger stripes); the shader gets them as linear colours and the base's lightness
const CAMO={solD:['Rằn ri sa mạc','#c4aa7c',['#9a7a4e','#6e5236','#e2d0a6'],0],solU:['Rằn ri đô thị','#8c8e92',['#4c4e54','#c6c8cc','#232429'],0],
 solS:['Rằn ri tuyết','#e4e8ec',['#b0b8c2','#848c98','#fafafc'],0],solG:['Rằn ri kỹ thuật số','#5c6c42',['#3a4a28','#867e56','#1e2418'],1],solT:['Rằn ri vằn hổ','#7c8250',['#26281a','#4a4c2c','#141410'],2]};
const lin3=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},lum3=a=>.2126*a[0]+.7152*a[1]+.0722*a[2];
for(const k in CAMO){const[,b,c,st]=CAMO[k];UNI[k]=JSON.parse(JSON.stringify(UNI.sol).split('#6b7347').join(b));UNI[k].cam={t:[...lin3(c[0]),st],b:[...lin3(c[1]),0],s:[...lin3(c[2]),lum3(lin3(b))*.82],k}}
// a camo hat in the camo of the suit worn (the woodland one otherwise)
const CAMM={};
function camoMat(L,ds){const u=UNI[L.uni||''],cam=u&&u.cam||null,b=cam?CAMO[L.uni][1]:'#5c6640',key=(cam?L.uni:'sol')+(ds?1:0);if(CAMM[key])return CAMM[key];
 const m=new T.MeshStandardMaterial({color:b,roughness:.9,side:ds?T.DoubleSide:T.FrontSide});uniPat(m,0,1,cam&&Object.assign({},cam,{s:[...cam.s.slice(0,3),lum3(lin3(b))]}));return CAMM[key]=m}
// costumes: whole suits recoloured from the hunter's, each with its own pieces (uniAcc); hh: the suit has its own headgear
const SUIT=(main,o)=>{const m=[main];const r={o:'Rogue',Body:{'0,1':m,'1,1':m,'7,1':m,'6,0':[o.belt],'5,0':[o.belt],'3,0':[o.trim||o.belt]},
  Arm:{'0,1':m,'1,1':m,'5,0':[o.cuff||main],'5,2':o.hand=='s'?[0,'s']:[o.hand]},Leg:{'7,1':[o.leg||main],'0,0':[o.leg||main],'3,2':[o.boot]}};return Object.assign(r,o.x||{})};
Object.assign(UNI,{
 noel:SUIT('#c8202a',{belt:'#18181a',trim:'#e8c048',cuff:'#f4f2ec',hand:'#f4f2ec',boot:'#18181a',x:{hh:1,nobeard:1}}),
 astro:SUIT('#eceef0',{belt:'#8a8e94',trim:'#2a5aa8',cuff:'#2a5aa8',hand:'#c8ccd0',boot:'#d4d8dc',x:{hh:1,nobeard:1,nocape:1}}),
 ninja:SUIT('#1c1c22',{belt:'#a01c22',trim:'#2a2a30',hand:'#24242a',boot:'#2a2a30',x:{hh:1,nobeard:1}}),
 hero:SUIT('#2a4ad0',{belt:'#f2c21e',trim:'#d02a2a',cuff:'#d02a2a',hand:'#d02a2a',boot:'#d02a2a',x:{nocape:1}}),
 fire:SUIT('#2c3444',{belt:'#18181a',trim:'#e8e04a',cuff:'#e8e04a',hand:'#4a3422',boot:'#18181a',x:{hh:1}}),
 chef:SUIT('#f4f4f0',{belt:'#e8e8e2',trim:'#2a2a2e',hand:'s',leg:'#3a3a42',boot:'#18181a',x:{hh:1}})});
Object.assign(UNI,{bride:SUIT('#f8f6f0',{belt:'#f0ece4',trim:'#e8d8b0',hand:'#f8f6f0',boot:'#f0ece4',x:{nocape:1}}),
 sailor:SUIT('#f4f4f0',{belt:'#1f2a4a',trim:'#c8202a',cuff:'#1f2a4a',hand:'s',leg:'#1f2a4a',boot:'#18181a'})});
UNI.med.ua={stet:1};UNI.min.ua={hard:'#f2c21e',lamp:1,band:1};UNI.min.hh=1;
// what a player may wear (zombies wear UNIK); the shop lists them (p5f.js)
const UNI_SHOP=['sol','pol','med','min','noel','astro','ninja','hero','fire','chef','bride','sailor'].concat(Object.keys(CAMO));
function uniMat(k,o,part,skin,zom,cl){const P=part.replace(/Left|Right/,''),key=['u',k,o,P,zom?'z':skin,cl?cl.k:''].join('|');if(TEXC[key])return TEXC[key];
 const spec=UNI[k][P]||{},src=srcMat(o),cv=texCanvas(o),g=cv.getContext('2d'),im=g.getImageData(0,0,256,256),p=im.data,col=new T.Color(),hsl={},sk=skinC(skin,zom),skh={},tc={},mean={};sk.getHSL(skh);
 // each new colour keeps the cell's shading: lightness moves around the new colour as it did around the cell's mean
 for(const c in spec){const[cx,cy]=c.split(',').map(Number);let s=0;for(let y=cy*64;y<cy*64+64;y++)for(let x=cx*32;x<cx*32+32;x++){const i=(y*256+x)*4;col.setRGB(p[i]/255,p[i+1]/255,p[i+2]/255);s+=col.getHSL(hsl).l}
  mean[c]=s/2048;if(spec[c][0])tc[c]=new T.Color(spec[c][0]).getHSL({},T.SRGBColorSpace)}
 for(let i=0;i<p.length;i+=4){const px=(i>>2)&255,py=(i>>2)>>8,c=(px>>5)+','+(py>>6),s=spec[c];col.setRGB(p[i]/255,p[i+1]/255,p[i+2]/255);col.getHSL(hsl);
  if(UNI[k].bare){col.setHSL(skh.h,skh.s*(zom?1:.95),clamp(skh.l*(.97+.16*(hsl.l-.5)),0,1));p[i+3]=254}// all skin, the shading of the clothes it replaces only faintly kept, so it matches the face
  else if(s?s[1]=='s':px<32&&py<64)col.setHSL(skh.h,skh.s*(zom?1:.95),clamp(skh.l*(.62+.5*hsl.l),0,1));
  else if(s){const t=tc[c];col.setHSL(t.h,t.s*(zom?.85:1),clamp((t.l+(hsl.l-mean[c])*.8)*(zom?.92:1),.03,.96));if(s[1]=='p')p[i+3]=254}
  else if(zom)col.setHSL(hsl.h,hsl.s*.45,hsl.l*.72);
  p[i]=col.r*255;p[i+1]=col.g*255;p[i+2]=col.b*255}
 g.putImageData(im,0,0);const m=src.clone();m.map=mkTex(cv,src.map);const pt=UNI[k].pat,pm=typeof pt=='object'?pt[P]:pt;if(pm!=null)uniPat(m,pm,0,cl);return TEXC[key]=m}
// patterns drawn in the shader from the bind-pose position, so they stay on the cloth: camo blotches or dried blood
const UNI_GLSL=`uniform float uPM,uAll;uniform vec4 uTop,uBot,uShoe;varying vec3 vUP;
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
function uniPat(m,mode,acc,cl){const v4=a=>new T.Vector4(...(a||[0,0,0,0]));m.onBeforeCompile=sh=>{sh.uniforms.uPM={value:mode};sh.uniforms.uAll={value:acc?1:0};sh.uniforms.uTop={value:v4(cl&&cl.t)};sh.uniforms.uBot={value:v4(cl&&cl.b)};sh.uniforms.uShoe={value:v4(cl&&cl.s)};
 sh.vertexShader=(acc?'varying vec3 vUP;\n':'attribute vec3 aUP;varying vec3 vUP;\n')+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvUP='+(acc?'position':'aUP')+';');
 sh.fragmentShader=UNI_GLSL+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float pm=uAll;
 #ifdef USE_MAP
 pm=max(pm,1.-step(.998,sampledDiffuseColor.a));
 #endif
 if(pm>.5){float L=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
  if(uPM>1.5){vec3 c=diffuseColor.rgb,p=vUP;float k=clamp(L/.45,.7,1.25),tt=uTop.w,bt=uBot.w,ft=uShoe.w;
   vec3 tc=uTop.rgb*k,bc=uBot.rgb*k,fc=uShoe.rgb*k,wh=vec3(.88)*k,tr=bt<1.5?vec3(.95,.82,.3)*k:mix(uBot.rgb,vec3(.9),.6)*k;
   bool ao=tt>5.5&&tt<6.5,dr=tt>9.5&&tt<10.5||tt>14.5;
   if(uPM<2.5){ // body: y from the hips (-1) to the neck (1), z forward
    if(bt>.5&&p.y<(bt>1.5&&bt<2.5?SFB:SWB)){c=bc;if(bt<1.5&&abs(p.x)>.82&&abs(p.x)<.9)c=tr;if(bt>3.5&&bt<5.5&&p.y>SWB-.09)c=bc*.62;}
    if(tt>.5&&tt<1.5){if(p.y>SFR0&&p.y<SFR1&&p.z>-.9)c=tc;}
    else if(tt>1.5){bool on=p.y>(ao||dr?-2.:tt>10.5&&tt<11.5?.12:-.4),cut=tt<2.5||tt>9.5&&tt<10.5||tt>14.5&&tt<15.5||tt>16.5;
     if(cut&&(abs(p.x)>.52&&p.y>.3||p.y>.7&&abs(p.x)<.42&&p.z>0.))on=false;
     if(tt>11.5&&tt<12.5&&(abs(p.x)>.4&&p.y>.25||p.y>.55&&abs(p.x)<.33))on=false;   // two thin straps
     if(on){c=tc;
      if(tt>3.5&&tt<4.5){if(p.z>.45&&abs(p.x)<.035)c=tc*.7;if(p.y>.84)c=mix(tc,wh,.45);}
      else if(tt>4.5&&tt<5.5){if(p.z>.35&&abs(p.x)<.46&&p.y>-.36&&p.y<-.04)c=tc*.8;if(p.z>.35&&abs(abs(p.x)-.14)<.025&&p.y>.4&&p.y<.82)c=wh;}
      else if(ao){if(p.y>.8)c=tc*.82;if(un3(vUP*vec3(9.,7.,9.))>.78)c=mix(tc,vec3(.95,.75,.3)*k,.7);}
      else if(tt>6.5&&tt<7.5){if(fract(p.y*3.2)<.5)c=mix(tc,wh,.8);}
      else if(tt>7.5&&tt<8.5){if(abs(fract(p.x*2.)-.5)<.17)c=wh;if(p.y>.82)c=wh;}
      else if(tt>8.5&&tt<9.5){if(p.z>.3&&abs(p.x)<.13)c=vec3(.9)*k;else if(p.z>.3&&abs(abs(p.x)-.14)<.025)c=tc*.55;}
      else if(tt>10.5&&tt<11.5){if(p.y<.2)c=tc*.82;}
      else if(tt>11.5&&tt<12.5){if(p.y>.45&&p.y<.55)c=mix(tc,wh,.6);}
      else if(tt>12.5&&tt<13.5){if(fract(p.x*9.)<.5)c=tc*.9;if(p.y>.8)c=tc*.8;}
      else if(tt>13.5&&tt<14.5){if(p.y>.78)c=mix(tc,wh,.55);if(p.z>.4&&abs(p.x)<.04&&fract(p.y*6.)<.3)c=wh;}
      else if(tt>14.5){if(p.y>-.2&&p.y<-.08)c=tt>16.5?mix(tc,wh,.7):tc*.65;if(tt<15.5&&un3(vUP*18.)>.86)c=mix(tc,wh,.4);}
      else if(dr){if(p.y>-.2&&p.y<-.1)c=tc*.7;}}}}
   else if(uPM<3.5){ // arms: x from the shoulder (-1) to the hand (1)
    float sl=(tt>3.5&&tt<7.5||tt>8.5&&tt<9.5||tt>12.5&&tt<14.5)?.42:(tt>2.5&&tt<3.5||tt>7.5&&tt<8.5||tt>10.5&&tt<11.5)?-.42:tt>15.5?-.55:-9.;
    if(p.x<sl){c=tc;if(tt>6.5&&tt<7.5&&fract(p.x*3.)<.5)c=mix(tc,wh,.8);if((tt>4.5&&tt<5.5||tt>6.5&&tt<7.5)&&p.x>sl-.12)c=tc*.75;if(tt>7.5&&tt<8.5&&p.x>sl-.1)c=wh;if(tt>16.5&&p.x>sl-.1)c=mix(tc,wh,.7);if(tt>13.5&&tt<14.5&&p.x>sl-.08)c=mix(tc,wh,.55);}}
   else{ // legs: y from the sole (-1) to the hip (1)
    if(bt>.5){float lo=bt>8.5?.6:bt<1.5?SWL:bt<2.5?SFL:bt<3.5?.1:bt<5.5||bt>7.5?-.55:bt<6.5?.05:-.5;
     if(p.y>lo){c=bc;if(bt<1.5&&abs(p.x)>.36&&abs(p.x)<.42)c=tr;if(bt>3.5&&bt<4.5&&p.x>.36)c=bc*.75;if(bt>2.5&&bt<3.5&&p.y<lo+.07)c=mix(bc,wh,.45);
      if(bt>4.5&&bt<5.5&&p.z>.5&&abs(p.x)<.03)c=bc*.75;if(bt>7.5&&bt<8.5&&(abs(p.x-.31)<.025||abs(p.x-.39)<.025))c=wh;}}
    if(ao&&p.y>-.3&&abs(p.z)>.22)c=tc;if(dr&&p.y>-.05)c=tc;
    if(ft>.5&&ft<1.5){if(p.y<FFS)c=fc;else if(p.y<FFT&&p.z>.05&&abs(p.x)<.07)c=wh;else if(p.y<FFT&&p.y>FFT-.09&&p.z>-.1)c=wh;}
    else if(ft>1.5&&ft<2.5){if(p.y<FFT){c=fc;if(p.y<-.92)c=wh;else if(p.z>.42&&p.y<-.8)c=wh*.95;else if(p.z>.2&&abs(p.x)<.1&&p.y>-.8&&fract(p.y*22.)<.5)c=wh;}}
    else if(ft>2.5&&ft<3.5){if(p.y<-.3){c=fc;if(p.y<-.92)c=fc*.35;else if(p.y>-.38)c=fc*.72;}}
    else if(ft>3.5&&ft<4.5){if(p.y<-.92||p.y<FFT&&(abs(p.y+.7)<.04||abs(p.y+.84)<.035&&p.z>-.25))c=fc;}
    else if(ft>4.5&&ft<5.5){if(p.y<FFT){c=fc;if(p.y<-.92)c=fc*.35;}}
    else if(ft>5.5&&ft<6.5){if(p.y<-.15){c=fc;if(p.y<-.92)c=fc*.45;}}
    else if(ft>6.5&&ft<7.5){if(p.y<-.92||p.y<FFT&&(p.z>.12||p.y<-.8)||abs(p.y+.62)<.03){c=fc;if(p.y<-.94)c=fc*.3;}}
    else if(ft>7.5){if(p.y<-.92||p.y<-.8&&p.z>-.3){c=fc;if(p.y<-.94)c=fc*.5;else if(p.z>.45&&abs(p.x)<.07&&p.y>-.86)c=mix(fc,wh,.6);}}}
   diffuseColor.rgb=c;}
  else if(uPM<.5){vec3 q=vUP*vec3(7.,5.,7.),c=diffuseColor.rgb;bool cu=uShoe.w>0.;float sh=L/(cu?uShoe.w:.13),st=uTop.w;
   vec3 c1=cu?uTop.rgb:vec3(.044,.069,.023),c2=cu?uBot.rgb:vec3(.11,.069,.032),c3=cu?uShoe.rgb:vec3(.013,.013,.01);
   if(st>1.5){q=vUP*vec3(2.4,11.,2.4);if(uf3(q)>.56)c=c1*sh;if(uf3(q*1.15+vec3(3.1,1.7,5.3))>.63)c=c3*sh;}   // tiger stripes
   else{if(st>.5)q=floor(vUP*vec3(17.,12.,17.))*vec3(7./17.,5./12.,7./17.);   // digital: the blotches in squares
    if(uf3(q)>.55)c=c1*sh;if(uf3(q*1.3+vec3(3.1,1.7,5.3))>.6)c=c2*sh;if(uf3(q*2.1+vec3(8.2,4.4,1.9))>.68)c=c3*sh;}
   diffuseColor.rgb=c;}
  else{float n=uf3(vUP*vec3(3.2,2.4,3.2)),d=un3(vec3(vUP.x*16.,vUP.y*1.3,vUP.z*16.)),b=max(smoothstep(.69,.73,n),smoothstep(.8,.84,n*.62+d*.5));
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.2,.012,.01),vec3(.08,.022,.012),un3(vUP*9.))*(.6+.4*L/.75),b*.94);}}`)};
 m.customProgramCacheKey=()=>'unipat4'+(acc?1:0)}
// the pattern needs each vertex's real bind-pose position (the meshes are stored quantized)
function uniUP(o,part,g){const src=partOf(o,o+'_'+part);if(!src)return;g=g||src.geometry;if(g.attributes.aUP)return;src.updateWorldMatrix(true,false);
 const pos=g.attributes.position,a=new Float32Array(pos.count*3),v=new T.Vector3(),fx=/Right/.test(part)?-1:1;for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(src.matrixWorld);a[i*3]=v.x*fx;a[i*3+1]=v.y;a[i*3+2]=v.z}
 g.setAttribute('aUP',new T.BufferAttribute(a,3))}
/* bare skin on the rogue's clothed body: his collar, the yoke over the shoulders, the cuffs on his sleeves and a button showed
   as ridges and steps painted skin. Smoothed away for the bare outfits (Taubin: each point to its neighbours' mean, then a
   little back out, so the body keeps its size), in the rest pose's true proportions, the trunks and the hands left as made */
const BAREG={};
function bareGeo(o,part){const k=o+'|'+part;if(BAREG[k]!==undefined)return BAREG[k];const src=partOf(o,o+'_'+part);if(!src)return BAREG[k]=null;
 const arm=/Arm/.test(part),M=partM(o,o+'_'+part,arm?(/Left/.test(part)?'upperarml':'upperarmr'):'spine'),Mi=M.clone().invert(),g=fltG(src.geometry),a=g.attributes.position,n=a.count;
 const key=i=>a.getX(i).toFixed(4)+','+a.getY(i).toFixed(4)+','+a.getZ(i).toFixed(4),id=new Int32Array(n),rep=[],m={};for(let i=0;i<n;i++){const q=key(i);if(m[q]==null){m[q]=rep.length;rep.push(i)}id[i]=m[q]}
 const N=rep.length,P=new Float32Array(N*3),v=new T.Vector3();for(let j=0;j<N;j++){v.fromBufferAttribute(a,rep[j]).applyMatrix4(M);P[j*3]=v.x;P[j*3+1]=v.y;P[j*3+2]=v.z}
 const nb=Array.from({length:N},()=>new Set()),ix=g.index,c=ix?ix.count:n,I=t=>ix?ix.getX(t):t;
 for(let t=0;t<c;t+=3){const p=[id[I(t)],id[I(t+1)],id[I(t+2)]];for(let e=0;e<3;e++){const u=p[e],w=p[(e+1)%3];if(u!=w){nb[u].add(w);nb[w].add(u)}}}
 // how much each point may move: the body above the trunks, the arm short of the hand
 const W=new Float32Array(N);let y0=1e9,y1=-1e9;for(let j=0;j<N;j++){y0=Math.min(y0,P[j*3+1]);y1=Math.max(y1,P[j*3+1])}
 const si=g.attributes.skinIndex,sw=g.attributes.skinWeight,bn=src.skeleton.bones;
 for(let j=0;j<N;j++){const i=rep[j];if(arm){let hw=0;for(let q=0;q<4;q++)if(/^hand/.test(bn[si.getComponent(i,q)].name))hw+=sw.getComponent(i,q);W[j]=clamp(1-hw*1.6,0,1)}
  else W[j]=smooth(.4,.5,(P[j*3+1]-y0)/(y1-y0))}
 const Q=new Float32Array(N*3),step=f=>{for(let j=0;j<N;j++){const L=nb[j];if(!L.size||!W[j]){Q[j*3]=P[j*3];Q[j*3+1]=P[j*3+1];Q[j*3+2]=P[j*3+2];continue}let sx=0,sy=0,sz=0;for(const u of L){sx+=P[u*3];sy+=P[u*3+1];sz+=P[u*3+2]}
  const k=f*W[j];Q[j*3]=P[j*3]+k*(sx/L.size-P[j*3]);Q[j*3+1]=P[j*3+1]+k*(sy/L.size-P[j*3+1]);Q[j*3+2]=P[j*3+2]+k*(sz/L.size-P[j*3+2])}P.set(Q)};
 for(let it=0;it<BAREIT;it++){step(.5);step(-.53)}
 for(let i=0;i<n;i++){const j=id[i];v.set(P[j*3],P[j*3+1],P[j*3+2]).applyMatrix4(Mi);a.setXYZ(i,v.x,v.y,v.z)}
 smoothN(g);g.deleteAttribute('aUP');uniUP(o,part,g);return BAREG[k]=g}
let BAREIT=40;
// helmet, vest, police cap, surgical mask...: shared geometry and materials, many zombies wear them
const UGEO={},UMAT={};
const ugeo=(k,f)=>UGEO[k]||(UGEO[k]=f()),umat=(c,o={},pat)=>{const k=c+JSON.stringify(o)+(pat!=null?'p'+pat:'');if(UMAT[k])return UMAT[k];const m=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));if(pat!=null)uniPat(m,pat,1);return UMAT[k]=m};
function uniAcc(L){const out=[],k=L.uni,a=L.ua||UNI[k].ua||{},grp=()=>new T.Group(),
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
 else if(k=='noel'){const w=umat('#f6f4ee',{roughness:1}),r=umat('#c8202a',{roughness:.9});
  {const g=grp();add(g,ugeo('snHat',()=>new T.ConeGeometry(.56,.8,20)),r,.1,2.28,-.02,0,0,-.45);add(g,ugeo('snBand',()=>new T.TorusGeometry(.6,.1,8,28)),w,0,1.95,0,Math.PI/2);
   add(g,ugeo('snPom',()=>new T.IcosahedronGeometry(.13,1)),w,.32,2.62,-.02);
   add(g,ugeo('snBeard',()=>new T.SphereGeometry(1,18,12).scale(.46,.34,.26)),w,0,1.27,.34);for(const s of[-1,1])add(g,ugeo('snMus',()=>new T.SphereGeometry(1,10,8).scale(.15,.065,.07)),w,s*.12,1.49,.55,0,0,s*.3);
   for(const s of[-1,1])add(g,ugeo('snSide',()=>new T.SphereGeometry(1,10,8).scale(.12,.26,.18)),w,s*.42,1.5,.22);out.push(['head',g])}
  {const g=grp();add(g,ugeo('snHem',()=>new RoundedBoxGeometry(.84,.12,.82,1,.05)),w,0,.76,.02);add(g,ugeo('snStrip',()=>new T.BoxGeometry(.13,.42,.05)),w,0,.98,.38);
   add(g,ugeo('snCol',()=>new T.TorusGeometry(.31,.08,8,24)),w,0,1.23,.02,Math.PI/2);out.push(['chest',g])}}
 else if(k=='astro'){const sh=umat('#f2f4f6',{roughness:.35,side:T.DoubleSide}),gl=umat('#7aa8d8',{transparent:true,opacity:.28,roughness:.05,metalness:.6,depthWrite:false,side:T.DoubleSide}),gy=umat('#9a9ea6',{roughness:.4,metalness:.4}),bl=umat('#2a5aa8');
  {const g=grp(),R=.76,W=.95,y=1.74;add(g,ugeo('asB',()=>new T.SphereGeometry(R,24,14,Math.PI/2+W,Math.PI*2-2*W,0,2.3)),sh,0,y,.02);
   add(g,ugeo('asT',()=>new T.SphereGeometry(R,12,6,Math.PI/2-W,2*W,0,1)),sh,0,y,.02);add(g,ugeo('asD',()=>new T.SphereGeometry(R,12,4,Math.PI/2-W,2*W,1.95,.35)),sh,0,y,.02);
   add(g,ugeo('asV',()=>new T.SphereGeometry(R-.01,14,8,Math.PI/2-W,2*W,1,.95)),gl,0,y,.02);add(g,ugeo('asRim',()=>new T.TorusGeometry(.56,.07,8,30)),gy,0,1.23,.02,Math.PI/2);out.push(['head',g])}
  {const g=grp();add(g,ugeo('asPk',()=>new RoundedBoxGeometry(.74,.82,.34,2,.08)),sh,0,1.0,-.52);for(const s of[-1,1])add(g,ugeo('asTk',()=>new T.CylinderGeometry(.09,.09,.7,12)),gy,s*.22,1.0,-.72);
   add(g,ugeo('asPn',()=>new T.BoxGeometry(.3,.2,.04)),bl,-.12,1.02,.39);for(let i=0;i<3;i++)add(g,ugeo('asBt',()=>new T.CylinderGeometry(.03,.03,.03,8).rotateX(Math.PI/2)),umat(['#d02a2a','#f2c21e','#3aa86a'][i]),.1+i*.08,1.02,.41);out.push(['chest',g])}}
 else if(k=='ninja'){const b=umat('#1c1c22',{roughness:.95,side:T.DoubleSide}),r=umat('#a01c22',{roughness:.9});
  {const g=grp();add(g,ugeo('njTop',()=>new T.SphereGeometry(.62,20,10,0,Math.PI*2,0,Math.PI/2).scale(1,.92,1.05)),b,0,1.76,.01);add(g,ugeo('njLow',()=>new T.CylinderGeometry(.6,.6,.34,22,1,true)),b,0,1.45,.01);
   add(g,ugeo('njBk',()=>new T.CylinderGeometry(.615,.615,.2,16,1,true,Math.PI/2,Math.PI)),b,0,1.7,.01);add(g,ugeo('njBand',()=>new T.TorusGeometry(.63,.05,6,30)),r,0,1.86,.01,Math.PI/2);
   for(const s of[-1,1])add(g,ugeo('njTail',()=>new T.BoxGeometry(.08,.42,.025)),r,s*.08,1.64,-.66,.25,0,s*.3);out.push(['head',g])}}
 else if(k=='hero'){const r=umat('#c8202a',{roughness:.7,side:T.DoubleSide}),y=umat('#f2c21e',{roughness:.5});
  {const g=grp(),cp=new T.Group();cp.position.set(0,1.2,-.38);cp.rotation.x=.2;g.add(cp);
   add(cp,ugeo('hrCape',()=>{const s=new T.Shape();s.moveTo(-.36,0);s.lineTo(.36,0);s.quadraticCurveTo(.5,-.6,.58,-1.2);s.quadraticCurveTo(0,-1.1,-.58,-1.2);s.quadraticCurveTo(-.5,-.6,-.36,0);return new T.ShapeGeometry(s,8)}),r);
   for(const s of[-1,1])add(g,ugeo('hrClasp',()=>new T.CylinderGeometry(.06,.06,.03,12).rotateX(Math.PI/2)),y,s*.27,1.18,.3);
   add(g,ugeo('hrEm',()=>new T.CircleGeometry(.17,6)),y,0,1.0,.395);
   add(g,ugeo('hrBolt',()=>{const s=new T.Shape();s.moveTo(.03,.13);s.lineTo(-.07,-.01);s.lineTo(0,-.01);s.lineTo(-.04,-.13);s.lineTo(.07,.03);s.lineTo(0,.03);s.lineTo(.03,.13);return new T.ShapeGeometry(s)}),r,0,1.0,.4);out.push(['chest',g])}}
 else if(k=='fire'){const rd=umat('#c8202a',{roughness:.35}),yb=umat('#eef05a',{roughness:.3,emissive:'#5a5a10'}),gd=umat('#e8c048',{metalness:.7,roughness:.3}),gy=umat('#b8bcc4',{metalness:.6,roughness:.3});
  {const g=grp();add(g,ugeo('ffD',()=>new T.SphereGeometry(.64,20,10,0,Math.PI*2,0,Math.PI/2).scale(1,.9,1.06)),rd,0,1.76,.02);
   add(g,ugeo('ffBr',()=>new T.LatheGeometry([[.62,0],[.86,-.06],[.92,-.12]].map(([a,b])=>new T.Vector2(a,b)),28).scale(1,1,1.18).translate(0,0,-.1)),umat('#c8202a',{roughness:.35,side:T.DoubleSide}),0,1.8,.02);
   add(g,ugeo('ffCm',()=>new T.BoxGeometry(.09,.09,1.1)),rd,0,2.3,.02);add(g,ugeo('ffBd',()=>new T.CylinderGeometry(.17,.12,.26,6).rotateX(Math.PI/2).scale(1,1,.15)),gd,0,2.02,.66,-.35);out.push(['head',g])}
  {const g=grp();for(const y of[.84,1.06])add(g,ugeo('ffBand',()=>new RoundedBoxGeometry(.82,.07,.8,1,.03)),yb,0,y,.02);
   add(g,ugeo('ffTank',()=>new T.CylinderGeometry(.15,.15,.72,14)),gy,0,1.0,-.5);add(g,ugeo('ffVal',()=>new T.CylinderGeometry(.05,.05,.12,8)),umat('#2a2a30'),0,1.42,-.5);out.push(['chest',g])}}
 else if(k=='chef'){const w=umat('#fafaf6',{roughness:.95}),r=umat('#d02a2a',{roughness:.8});
  {const g=grp();add(g,ugeo('chB',()=>new T.CylinderGeometry(.5,.46,.5,22)),w,0,2.08,0);add(g,ugeo('chT',()=>new T.SphereGeometry(.62,20,10).scale(1,.5,1)),w,0,2.4,0);
   for(let i=0;i<8;i++){const a=i/8*Math.PI*2;add(g,ugeo('chP',()=>new T.BoxGeometry(.02,.46,.02)),umat('#e2e2dc'),Math.sin(a)*.49,2.08,Math.cos(a)*.49)}out.push(['head',g])}
  {const g=grp();add(g,ugeo('chN',()=>new T.TorusGeometry(.3,.065,8,24)),r,0,1.23,.02,Math.PI/2);add(g,ugeo('chK',()=>new T.ConeGeometry(.1,.2,4)),r,.06,1.08,.35,0,0,Math.PI);
   for(const s of[-1,1])for(let i=0;i<3;i++)add(g,ugeo('chBt',()=>new T.SphereGeometry(.035,8,6)),umat('#2a2a2e',{roughness:.4}),s*.13,1.06-i*.14,.385);out.push(['chest',g])}}
 else if(k=='bride'){out.push(['hips',skirtMesh('bride','#faf8f2')]);
  {const g=grp(),v=umat('#ffffff',{transparent:true,opacity:.5,roughness:.6,side:T.DoubleSide,depthWrite:false});add(g,ugeo('brV',()=>new T.CylinderGeometry(.6,1.0,1.5,24,1,true,Math.PI/2+.25,Math.PI-.5)),v,0,1.38,-.08,.08);
   for(let i=0;i<9;i++){const a=Math.PI*(.15+i*.0875),x=Math.cos(a)*.6,z=-Math.sin(a)*.6;add(g,ugeo('brF',()=>new T.IcosahedronGeometry(.07,0)),umat(i%2?'#f8e8f0':'#ffffff'),x,2.06,z+.04)}out.push(['head',g])}}
 else if(k=='sailor'){out.push(['hips',skirtMesh('sailor','#1f2a4a')]);
  {const g=grp(),n=umat('#1f2a4a',{side:T.DoubleSide}),w=umat('#f4f4f0'),r=umat('#c8202a',{roughness:.6});add(g,ugeo('saBk',()=>new T.BoxGeometry(.66,.42,.025)),n,0,1.06,-.355,-.12);add(g,ugeo('saSt',()=>new T.BoxGeometry(.58,.03,.03)),w,0,.9,-.37,-.12);
   for(const s of[-1,1])add(g,ugeo('saL',()=>new T.BoxGeometry(.11,.42,.025)),n,s*.13,1.04,.37,.12,0,s*.55);for(const s of[-1,1])add(g,ugeo('saBw',()=>new T.ConeGeometry(.08,.17,4)),r,s*.09,.9,.4,0,0,s*Math.PI/2);
   add(g,ugeo('saKn',()=>new T.SphereGeometry(.045,8,6)),r,0,.9,.41);for(const s of[-1,1])add(g,ugeo('saTl',()=>new T.BoxGeometry(.06,.2,.02)),r,s*.04,.78,.41,0,0,s*.2);out.push(['chest',g])}}
 return out}
// a uniform look for a zombie, all of it from the seed so other players see the same
function uniLook(k,seed){const L=zLook(seed),r=rng(seed+911);L.uni=k;L.outfit=UNI[k].o;L.outC=null;L.cape='none';L.hat='none';const a=L.ua={};
 if(k=='sol'){a.hel=1;a.vest=r()<.7}else if(k=='pol')a.cap=r()<.9;else if(k=='min'){a.hard=r()<.92?(r()<.7?'#f2c21e':'#f4f4ee'):0;a.lamp=a.hard&&r()<.8;a.band=r()<.85}else{a.mask=r()<.55;a.stet=r()<.5;const c=r();a.cap=c<.3?'sur':L.g=='f'&&c<.65?'nurse':0}
 L.uhat=!!(a.hel||a.hard||(k=='pol'&&a.cap)||a.cap=='sur');return L}

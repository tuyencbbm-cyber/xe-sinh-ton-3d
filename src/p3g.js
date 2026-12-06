/* ---------- famous Vietnamese landmarks: meshes (sites, terrain and colliders in p2.js) ---------- */
function cvTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const vnFlagTex=()=>cvTex(240,160,(g,w,h)=>{g.fillStyle='#da251d';g.fillRect(0,0,w,h);g.fillStyle='#ffde00';g.beginPath();for(let i=0;i<10;i++){const r=i%2?19:48,a=-Math.PI/2+i*Math.PI/5;g.lineTo(w/2+Math.cos(a)*r,h/2+4+Math.sin(a)*r)}g.fill()});
const clockTex=()=>cvTex(128,128,(g)=>{g.fillStyle='#f4efe0';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.lineWidth=5;g.strokeStyle='#2a2a2a';g.stroke();
 for(let i=0;i<12;i++){const a=i/12*6.283;g.lineWidth=i%3?3:6;g.beginPath();g.moveTo(64+Math.sin(a)*46,64-Math.cos(a)*46);g.lineTo(64+Math.sin(a)*56,64-Math.cos(a)*56);g.stroke()}
 g.lineWidth=6;g.beginPath();g.moveTo(64,64);g.lineTo(64+26,64-14);g.stroke();g.lineWidth=4;g.beginPath();g.moveTo(64,64);g.lineTo(64-6,64-44);g.stroke()});
const roseTex=()=>cvTex(128,128,(g)=>{g.fillStyle='#e8e0d0';g.beginPath();g.arc(64,64,63,0,7);g.fill();const C=['#2a4ea8','#c82a3a','#e8b830','#3a8a5a'];
 for(let k=0;k<16;k++){const a=k/16*6.283;g.fillStyle=C[k%4];g.beginPath();g.moveTo(64,64);g.arc(64,64,54,a,a+6.283/16-.04);g.fill()}
 g.fillStyle='#e8e0d0';g.beginPath();g.arc(64,64,20,0,7);g.fill();g.fillStyle='#c82a3a';g.beginPath();g.arc(64,64,14,0,7);g.fill()});
const sunTex=()=>cvTex(128,128,(g)=>{g.fillStyle='#3a2416';g.fillRect(0,0,128,128);g.strokeStyle='#e8c060';g.lineWidth=7;g.beginPath();g.arc(64,64,56,0,7);g.stroke();
 for(let k=0;k<16;k++){const a=k/16*6.283;g.lineWidth=4;g.beginPath();g.moveTo(64+Math.cos(a)*16,64+Math.sin(a)*16);g.lineTo(64+Math.cos(a)*54,64+Math.sin(a)*54);g.stroke()}
 g.fillStyle='#e8c060';g.beginPath();g.arc(64,64,14,0,7);g.fill()});
function buildLandmarks(){
 const P=[],MT=new Map(),tm=(k,f)=>MT.get(k)||(MT.set(k,new T.MeshBasicMaterial({map:f(),transparent:true,side:T.DoubleSide})),MT.get(k));
 for(const L of LMK){
  const X=g=>g.rotateY(L.a).translate(L.x,L.h,L.z),add=(g,c)=>P.push([X(g),c]),wadd=(g,c)=>P.push([g,c]);
  const B=(w,h,d,x,y,z,c,ry=0,to=add)=>to(new T.BoxGeometry(w,h,d).rotateY(ry).translate(x,y,z),c);
  const CY=(r0,r1,h,x,y,z,c,s=8,to=add)=>to(new T.CylinderGeometry(r0,r1,h,s).translate(x,y,z),c);
  const SP=(r,x,y,z,c,sx=1,sy=1,sz=1)=>add(new T.SphereGeometry(r,10,8).scale(sx,sy,sz).translate(x,y,z),c);
  // a beam between two points (local u,y,v)
  const BM=(a,b,r,c,s=6)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz),g=new T.CylinderGeometry(r,r,l,s);
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx/l,dy/l,dz/l)));add(g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),c)};
  // a box with its top face shrunk to tw x td: hip roofs, tapered tiers
  const FR=(w,d,h,tw,td,x,y,z,c,to=add)=>{const g=new T.BoxGeometry(w,h,d),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,Math.sign(p.getX(i))*tw/2);p.setZ(i,Math.sign(p.getZ(i))*td/2)}
   g.computeVertexNormals();to(g.translate(x,y+h/2,z),c)};
  // a Vietnamese tiled roof: hip roof, ridge, and the curled-up corners (đầu đao)
  const VR=(w,d,y,h,c,x=0,z=0,to=add,ridge='#d8c890')=>{const tw=Math.max(.3,w-d*.9),td=.3;FR(w,d,h,tw,td,x,y,z,c,to);
   to(new T.BoxGeometry(tw+.3,.28,.36).translate(x,y+h+.1,z),ridge);for(const sd of[-1,1])to(new T.BoxGeometry(.3,.5,.3).rotateZ(sd*.5).translate(x+sd*(tw/2+.2),y+h+.3,z),ridge);
   for(const su of[-1,1])for(const sv of[-1,1]){const hl=clamp(Math.min(w,d)*.13,.45,1.3),g=new T.BoxGeometry(.18,.18,hl).translate(0,0,hl/2-.1).rotateX(-.75).rotateY(Math.atan2(su*w,sv*d));to(g.translate(x+su*w/2,y+.05,z+sv*d/2),c)}};
  const sign=(t,bg,fg,w,h,u,y,v,ry=0,px=768)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:txtTex(t,bg,fg,px,Math.round(px*h/w),Math.round(px*h/w*.55)),side:T.DoubleSide}));
   const[x,z]=L.W(u,v);m.position.set(x,L.h+y,z);m.rotation.y=L.a+ry;scene.add(m);return m};
  const disc=(k,f,r,u,y,v,ry=0)=>{const m=new T.Mesh(new T.CircleGeometry(r,28),tm(k,f));const[x,z]=L.W(u,v);m.position.set(x,L.h+y,z);m.rotation.y=L.a+ry;scene.add(m)};
  const flag=(u,y,v,ph)=>{const f=new T.Mesh(new T.PlaneGeometry(2.7,1.8).translate(1.35,0,0),new T.MeshStandardMaterial({map:vnFlagTex(),side:T.DoubleSide,roughness:.8}));const[x,z]=L.W(u,v);
   f.position.set(x,L.h+y,z);f.castShadow=true;f.userData.ry=L.a;f.userData.ph=ph;scene.add(f);SZFLAGS.push(f)};
  // paths from the front to the road (following the ground)
  const path=(u,v0,w=3)=>{for(let v=v0,k=0;k<60;k++,v+=2){const[x,z]=L.W(u,v),rd=roadD(x,z);if(rd<8)break;B(w,.08,2.05,u,hAt(x,z)-L.h+.03,v+1,'#c9c0ae')}};
  const RED='#a82a1e',TILE='#7a3a28',WOOD='#5a2e1c',STONE='#b8b0a0',WATER='#4a8fae',CREAM='#e9dcb8';
  const shellW=(sh,c,fl)=>{const y=L.h;for(const w of sh.segs)B(w.hx*2,sh.H,w.hz*2,w.x,y+sh.H/2,w.z,c,0,wadd);for(const g of sh.gaps)if(g.dh<sh.H)B(g.hx*2,sh.H-g.dh,g.hz*2,g.x,y+(sh.H+g.dh)/2,g.z,c,0,wadd);
   if(fl)B(sh.hx*2-.2,.06,sh.hz*2-.2,sh.x,y+.04,sh.z,fl,0,wadd)};
  const RA=sh=>(g,c)=>shRA(sh)(X(g),c);
  // a walk-in hall (a shell): walls with their doors, floor, red columns along the front porch; ceiling and roof hide while you are inside
  const hall=(sh,u,v,w,d,wall,fl)=>{const yb=hAt(sh.x,sh.z)-L.h,H=sh.H,ra=RA(sh);
   for(const g of sh.segs)B(g.hx*2,H+.5,g.hz*2,g.x,L.h+yb-.5+(H+.5)/2,g.z,wall,0,wadd);for(const g of sh.gaps)B(g.hx*2,H-g.dh,g.hz*2,g.x,L.h+yb+(H+g.dh)/2,g.z,wall,0,wadd);
   B(w-.5,.06,d-.5,u,yb+.04,v,fl);for(const sd of[-1,1])B(.12,.5,d+.1,u+sd*(w/2+.02),yb+.25,v,'#8a7a64');B(w+.1,.5,.12,u,yb+.25,v-d/2-.02,'#8a7a64');
   for(let k=0;k<=4;k++)CY(.16,.16,H,u-w/2+.3+k*(w-.6)/4,yb+H/2,v+d/2+.9,RED,8);B(w+.6,.25,2.2,u,yb+.02,v+d/2+1,STONE);
   ra(new T.BoxGeometry(w+.3,.3,d+.3).translate(u,yb+H+.15,v),WOOD);VR(w+2,d+3.4,yb+H+.3,1.9,TILE,u,v+.5,ra);return yb};
  if(L.k=='hoguom'){
   // Tháp Rùa on its islet
   {const u=-4,v=-6,y=.2;B(3.4,2.3,2.4,u,y+1.15,v,'#d9cfb6');for(const k of[-1,0,1])B(.55,1.2,.06,u+k*1,y+.9,v+1.22,'#3a3226');B(.06,1.2,.55,u+1.72,y+.9,v,'#3a3226');B(.06,1.2,.55,u-1.72,y+.9,v,'#3a3226');
    B(3.6,.18,2.6,u,y+2.38,v,'#bfb59c');B(2.8,1.6,1.9,u,y+3.27,v,'#d9cfb6');for(const k of[-.6,.6])B(.45,.9,.06,u+k,y+3.2,v+.97,'#3a3226');B(3,.16,2.1,u,y+4.12,v,'#bfb59c');
    B(2.1,1.3,1.4,u,y+4.85,v,'#d9cfb6');B(.5,.7,.06,u,y+4.8,v+.72,'#3a3226');VR(2.8,2,y+5.5,1.1,'#6a5a48',u,v);SP(.18,u,y+6.8,v,'#d9cfb6')}
   // Đền Ngọc Sơn, its gate (Đắc Nguyệt lầu) and two stone lanterns
   {const yb=hall(L.lm.ns,0,12.6,8.4,5.8,'#e8d090','#a8452e'),G='#d9b040',LQ='#8a1e1e';B(7.2,.1,2.4,0,yb+.03,17.6,'#c9c0ae');
    sign('NGỌC SƠN TỪ','#a82a1e','#ffd84a',2.4,.5,0,yb+3,15.58,0,512);
    B(3.4,1.05,1,0,yb+.52,10.4,LQ);B(3.5,.08,1.1,0,yb+1.08,10.4,G);B(1.4,.5,.6,0,yb+1.35,10.2,LQ);   // altar, with the statue of Trần Hưng Đạo
    CY(.32,.48,.8,0,yb+1.98,10.2,'#7a2a1e',10);SP(.2,0,yb+2.55,10.2,'#e0c090');CY(.24,.22,.18,0,yb+2.75,10.2,'#2a2420',10);for(const sd of[-1,1]){CY(.04,.04,.35,sd*1.2,yb+1.3,10.6,'#f4f0e0',5);SP(.06,sd*1.2,yb+1.5,10.6,'#ffd070')}
    for(const sd of[-1,1]){B(.5,2.2,.05,sd*2.3,yb+2,9.95,'#a82a1e');for(let k=0;k<4;k++)B(.3,.3,.06,sd*2.3,yb+2.7-k*.45,9.98,G)}
    CY(.3,.36,.45,0,yb+.7,12.4,'#7a5a2a',10);CY(.36,.3,.12,0,yb+.97,12.4,'#7a5a2a',10);B(.6,.5,.6,0,yb+.25,12.4,LQ);   // incense burner
    B(1.1,.8,2.5,-2.9,yb+.4,13,'#5a2e1c');for(const cu of[-1,1])for(const cv of[-1,1])B(.05,.75,.05,-2.9+cu*.5,yb+1.2,13+cv*1.2,'#c8d8e0');B(1.1,.05,2.5,-2.9,yb+1.58,13,'#c8d8e0');
    SP(.75,-2.9,yb+.85,13,'#5a5a3a',.6,.25,1.4);SP(.17,-2.9,yb+.88,14.15,'#5a5a3a');                // the turtle in its glass case
    for(const u of[-2,2])for(const v of[11.6,13.8]){CY(.01,.01,.6,u,yb+3.6-.3,v,'#3a3226',3);SP(.2,u,yb+3.6-.75,v,'#d83a2a',1,1.3,1)}}
   for(const sd of[-1,1]){CY(.25,.3,4,sd*1.75,2.3,19.3,RED);CY(.35,.45,2.6,sd*4.6,1.6,17.6,STONE);B(.8,.5,.8,sd*4.6,3.1,17.6,STONE)}
   B(4.4,.9,.5,0,4.1,19.3,'#e8d090');VR(5,1.8,4.55,1,TILE,0,19.3);sign('ĐẮC NGUYỆT','#a82a1e','#ffd84a',2.6,.55,0,4.1,19.57,0,512);
   // Thê Húc bridge: red, arched
   {const f=v=>.35+1.25*Math.sin(Math.PI*clamp((v-19.5)/19,0,1)),n=19;
    for(let i=0;i<n;i++){const v0=19.5+i,v1=v0+1,y0=f(v0),y1=f(v1),l=Math.hypot(1,y1-y0),th=Math.atan2(y1-y0,1);
     add(new T.BoxGeometry(2.6,.22,l+.04).rotateX(-th).translate(0,(y0+y1)/2-.11,(v0+v1)/2),RED);
     for(const sd of[-1,1]){BM([sd*1.3,y0,v0],[sd*1.3,y0+.95,v0],.06,RED);BM([sd*1.3,y0+.95,v0],[sd*1.3,y1+.95,v1],.06,RED);BM([sd*1.3,y0+.45,v0],[sd*1.3,y1+.45,v1],.04,RED)}
     if(i%3==1)for(const sd of[-1,1])BM([sd*1,y0-.1,v0+.5],[sd*1,-1.7,v0+.5],.12,'#7a1a12')}}
   // shore gate (Thê Húc gate) and Tháp Bút, the stone brush pointing at the sky
   for(const sd of[-1,1])B(.8,4,.8,sd*1.85,2,40.6,'#e8dcc0');B(4.6,1,.8,0,3.9,40.6,'#e8dcc0');VR(5,1.6,4.4,.8,TILE,0,40.6);sign('ĐỀN NGỌC SƠN','#a82a1e','#ffd84a',3.2,.6,0,3.3,41.02,0,512);
   {const u=5,v=40;B(3,.6,3,u,.3,v,STONE);let w=1.9,y=.6;for(let k=0;k<5;k++){const h=1.5-k*.12;FR(w,w,h,w*.86,w*.86,u,y,v,'#cfc8b6');y+=h;B(w*.98,.12,w*.98,u,y,v,'#a9a290');w*=.84}
    CY(.08,.32,1.6,u,y+.8,v,'#4a4238',8)}
   path(0,41.5)}
  if(L.k=='vanmieu'){const U=16,V=26,BR='#b8643a',CAP='#5a3a2a';
   B(3,.05,40,0,.025,6,'#c9bfa8');
   const wl=(x,z,w,d)=>{B(w,2.4,d,x,1.2,z,BR);B(w+.15,.2,d+.15,x,2.5,z,CAP)};
   for(const sd of[-1,1])wl(sd*U,0,.6,V*2);wl(0,-V,U*2,.6);for(const sd of[-1,1])wl(sd*(U+4.6)/2,V,U-4.6,.6);
   // Văn Miếu Môn: the front gate
   for(const u of[-4.2,-1.4,1.4,4.2])B(.9,4.4,1.1,u,2.2,V,'#d9b46a');B(9.4,1.1,1.2,0,3.95,V,'#d9b46a');VR(10.6,2.6,4.5,1.5,TILE,0,V);B(.6,1,1.2,0,5.6,V,'#d9b46a');VR(3,1.8,6,.8,TILE,0,V);
   sign('VĂN MIẾU MÔN','#3a2416','#ffd84a',3.6,.6,0,3.95,V+.62,0,512);
   // Đại Trung Môn
   for(const sd of[-1,1])wl(sd*(U+3)/2,14,U-3,.6);for(const u of[-2.4,2.4])B(.8,3.4,1,u,1.7,14,'#d9b46a');B(5.6,.8,1.1,0,3,14,'#d9b46a');VR(6.4,2.4,3.4,1.2,TILE,0,14);
   // Khuê Văn Các: four brick piers, the upper pavilion with its round "sun" windows, a double roof
   {const v=8;for(const su of[-1,1])for(const sv of[-1,1])B(1.2,3.4,1.2,su*2.2,1.7,v+sv*2.2,'#e8e0cc');
    B(6.4,.3,6.4,0,3.55,v,'#8a5a3a');VR(7.4,7.4,3.7,.8,TILE,0,v);B(4.4,2.4,4.4,0,5.4,v,'#8a3a22');
    for(const su of[-1,1])for(const sv of[-1,1])CY(.13,.13,2.4,su*2.25,5.4,v+sv*2.25,RED);
    for(const r of[0,Math.PI/2,Math.PI,-Math.PI/2])disc('sun',sunTex,.85,Math.sin(r)*2.22,5.4,v+Math.cos(r)*2.22,r);
    VR(6,6,6.6,1.7,TILE,0,v)}
   // Thiên Quang Tỉnh and the stele rows (doctors' stelae on stone turtles) under their tiled roofs
   B(10.4,.7,10.4,0,.35,-1,STONE);B(9.6,.06,9.6,0,.68,-1,WATER);
   for(const u of[-11.5,-8.5,8.5,11.5]){const fc=u<0?1:-1;
    for(let v=-7;v<=5.1;v+=2){SP(.5,u,.3,v,'#8a8a80',1.4,.6,1);SP(.2,u+fc*.75,.32,v,'#8a8a80');B(.16,1.4,.85,u,1.15,v,'#9a968a');CY(.42,.42,.16,u,1.85,v,'#9a968a',10)}}
   for(const u of[-10,10]){for(const v of[-7.6,-1,5.6])for(const du of[-1.9,1.9])CY(.1,.1,2.4,u+du,1.2,v,RED,6);FR(5.2,15,1,1,14,u,2.4,-1,TILE)}
   // Đại Thành: the temple at the back
   {const v=-20;B(23,.5,10,0,.25,v,STONE);B(20,4.4,7.6,0,2.7,v,'#6a2e1e');for(let k=0;k<=8;k++)CY(.22,.22,4.4,-10+k*2.5,2.7,v+4.2,RED,8);
    for(const u of[-6,-2.5,2.5,6])B(1.6,2.8,.06,u,1.9,v+3.82,'#d9a84a');VR(23,11,4.9,2.6,TILE,0,v);sign('ĐẠI THÀNH','#3a2416','#ffd84a',3.4,.6,0,4.3,v+4.45,0,512);
    B(2.6,1.1,1,0,1.05,v+2.6,'#8a2a1e')}
   path(0,26.5)}
  if(L.k=='cotco'){const ST='#9a937f',ED='#c8b98a';
   for(const[w,y0,h]of[[14,0,3.2],[10,3.2,2.6],[6,5.8,2.4]]){B(w,h,w,0,y0+h/2,0,ST);B(w+.2,.25,w+.2,0,y0+h-.12,0,ED);
    for(const sd of[-1,1])for(let k=-w/2+.5;k<=w/2-.4;k+=1)for(const ax of[0,1]){const u=ax?k:sd*(w/2-.15),v=ax?sd*(w/2-.15):k;B(.4,.45,.4,u,y0+h+.22,v,ST)}}
   // the gate through the lowest terrace (visual), the octagonal tower, its lookout and the flag
   B(2.2,2.4,.1,0,1.2,7.03,'#3a3226');B(2.6,.3,.12,0,2.5,7.05,ED);
   add(new T.CylinderGeometry(1.6,1.95,13,8).rotateY(Math.PI/8).translate(0,14.7,0),'#a59a84');for(let y=10;y<20;y+=2.2)for(let k=0;k<4;k++){const a=k*Math.PI/2+(y%4.4<2.2?Math.PI/4:0);B(.35,.55,.1,Math.sin(a)*1.72,y,Math.cos(a)*1.72,'#2a2420',a)}
   add(new T.CylinderGeometry(2.5,2.3,1.7,8).rotateY(Math.PI/8).translate(0,22.05,0),'#a59a84');for(let k=0;k<8;k++){const a=k*Math.PI/4;B(.6,.7,.1,Math.sin(a)*2.25,22.1,Math.cos(a)*2.25,'#2a2420',a)}
   CY(2.75,2.75,.25,0,23,0,'#8a8270',8);CY(.07,.09,5,0,25.6,0,'#d8dadc',8);flag(0,27.2,0,1.3);
   path(0,7.5)}
  if(L.k=='motcot'){
   B(12.8,.75,12.8,0,.37,0,STONE);B(12,.06,12,0,.72,0,WATER);for(let k=0;k<9;k++){const a=k*2.4,r=3+k%3*1.4;CY(.45,.45,.04,Math.cos(a)*r,.77,Math.sin(a)*r,'#3e7a3a',10)}
   CY(.55,.62,3.5,0,2.45,0,'#9a9488',12);
   for(const su of[-1,1])for(const sv of[-1,1])BM([su*.3,3.1,sv*.3],[su*1.5,4.15,sv*1.5],.09,WOOD);
   B(3.6,.22,3.6,0,4.3,0,WOOD);for(const su of[-1,1])for(const sv of[-1,1])CY(.11,.11,1.9,su*1.6,5.35,sv*1.6,RED,6);
   for(const r of[Math.PI/2,Math.PI,-Math.PI/2])B(3.1,1.4,.08,Math.sin(r)*1.58,5.1,Math.cos(r)*1.58,'#8a2a1e',r);
   // the roof in a group of its own: hidden while you stand in the pavilion, so the camera can see you
   {const RP=[],ra=(g,c)=>RP.push([X(g),c]);B(3.4,.15,3.4,0,6.3,0,WOOD,0,ra);VR(5,5,6.35,1.4,'#5a4a3a',0,0,ra);ra(new T.SphereGeometry(.22,10,8).translate(0,7.95,0),'#e8c060');
    const g=new T.Group();for(const m of pmeshes(RP))g.add(m);scene.add(g);L.roofG=g}
   for(const sd of[-1,1])B(3.6,.3,.3,0,4.45,sd*1.85,'#8a2a1e');
   // the stairs from the front edge of the pond up to the little pavilion
   for(let k=0;k<16;k++){const v=11.6-k*.62,y=.1+k*.27;B(2.2,.22,.66,0,y,v,STONE)}for(const sd of[-1,1])BM([sd*1.15,.6,11.6],[sd*1.15,4.9,1.8],.07,RED);
   CY(.3,.4,1,4.5,.5,9,STONE);CY(.3,.4,1,-4.5,.5,9,STONE);path(0,12.2)}
  if(L.k=='benthanh'){const sh=L.lm.sh,ra=RA(sh);
   shellW(sh,'#e6d3a4','#b8ae9a');
   // roof: a long gable, a raised lantern roof along the ridge
   {const th=Math.atan2(2.6,11.6),s=Math.hypot(11.6,2.6)+.2;for(const sd of[-1,1])ra(new T.BoxGeometry(37.4,.25,s).rotateX(sd*th).translate(0,7+1.3,-2+sd*5.8),'#7a4632');
    for(const sd of[-1,1])ra(new T.BoxGeometry(36,1.3,.2).translate(0,9.2,-2+sd*2.2),'#e8dcc0');ra(new T.BoxGeometry(36.6,.25,5).translate(0,9.95,-2),'#6a3a2a')}
   for(let u=-16;u<=16.1;u+=4)if(Math.abs(u)>3&&Math.abs(Math.abs(u)-11)>1.8)B(.7,6.9,.3,u,3.45,9.1,'#d8ccae');B(36.6,.5,.4,0,6.9,9.1,'#d8ccae');
   // the clock tower over the main gate
   for(const u of[-2.4,2.4])B(1.4,4.2,3,u,2.1,10.5,'#e6d3a4');B(6.2,8,3.2,0,8.2,10.5,'#e6d3a4');B(3.4,.5,3.1,0,4.45,10.5,'#d8ccae');
   B(6.6,.4,3.6,0,12.3,10.5,'#d8ccae');B(3,2,2.6,0,13.5,10.5,'#e6d3a4');FR(3.6,3.2,2,.4,.4,0,14.5,10.5,'#7a4632');
   disc('clock',clockTex,1.25,0,9.8,12.13);sign('CHỢ BẾN THÀNH','#e6d3a4','#1f3a6a',5.6,.9,0,6.3,12.14,0,768);
   // stalls: a counter with goods and an awning
   const r=rng(SEED+882),AW=['#d84a3a','#2a6a9a','#e8a23a','#3a8a5a','#c84a8a'];
   for(const[u0,u1,v]of L.lm.st){const w=u1-u0,u=(u0+u1)/2;B(w,1.05,1.7,u,.525,v,'#b08a5a');B(w+.1,.06,1.8,u,1.08,v,'#d8c8a8');
    for(let x=u0+.25;x<u1-.2;x+=.42+r()*.3){const hh=.15+r()*.3;B(.32,hh,.4,x,1.1+hh/2,v+(r()<.5?-.45:.45),GOODS[r()*GOODS.length|0])}
    const c=AW[r()*AW.length|0];for(const sd of[-1,1])B(w,.06,1.2,u,2.35,v+sd*1.1,c);
    for(const su of[u0+.1,u1-.1])CY(.05,.05,2.3,su,1.15,v,'#5a5e62',5)}
   path(0,12.2,4)}
  if(L.k=='ducba'){const sh=L.lm.sh,ra=RA(sh),BRK='#b5533c',TRM='#e8e0d0';
   shellW(sh,BRK,'#d8cfc0');
   {const th=Math.atan2(4.5,8.6),s=Math.hypot(8.6,4.5)+.2;for(const sd of[-1,1])ra(new T.BoxGeometry(s,.28,30.8).rotateZ(-sd*th).translate(sd*4.3,9.5+2.25,-4),'#555b63');
    ra(new T.BoxGeometry(.4,.4,30.8).translate(0,14,-4),'#454a52')}
   // side windows, the stone band, the apse at the back
   for(let v=8;v>-18;v-=3.2)if(Math.abs(v+10)>2)for(const sd of[-1,1]){B(.08,3.6,1.1,sd*8.03,5.2,v,'#2a3550');B(.1,.25,1.4,sd*8.05,7.1,v,TRM)}
   for(const sd of[-1,1])B(.1,.3,30,sd*8.05,3,-4,TRM);
   add(new T.CylinderGeometry(4.6,4.6,8,14,1,false,Math.PI/2,Math.PI).scale(1,1,.5).translate(0,4,-19),BRK);add(new T.ConeGeometry(4.6,3,14,1,false,Math.PI/2,Math.PI).scale(1,1,.5).translate(0,9.5,-19),'#555b63');
   // the two bell towers with their spires and crosses
   for(const sd of[-1,1]){const u=sd*5.9,v=13.6;B(5,18,5.2,u,9,v,BRK);for(const cu of[-1,1])for(const cv of[-1,1])B(.4,18,.4,u+cu*2.4,9,v+cv*2.5,TRM);
    for(const y of[6,11.8])B(5.3,.35,5.5,u,y,v,TRM);for(const y of[8.6,14.6]){B(1.4,2.8,.1,u,y,v+2.62,'#2a2420');B(.1,2.8,1.4,u+sd*2.52,y,v,'#2a2420')}
    B(5.4,.5,5.6,u,18.2,v,TRM);for(const cu of[-1,1])for(const cv of[-1,1])CY(.08,.35,1.6,u+cu*2.3,19.2,v+cv*2.4,'#555b63',4);
    add(new T.CylinderGeometry(.05,3.3,8,4).rotateY(Math.PI/4).translate(u,22.4,v),'#555b63');B(.16,2,.16,u,27.2,v,'#2a2420');B(1,.16,.16,u,27.6,v,'#2a2420')}
   // the façade between the towers: gable, rose window, door frame
   add(new T.CylinderGeometry(4.2,4.2,.5,3).rotateX(-Math.PI/2).scale(1,.5,1).translate(0,10.5,11.2),BRK);B(6.8,.4,.6,0,9.5,11.2,TRM);
   disc('rose',roseTex,1.45,0,7,11.31);B(3.8,.35,.3,0,4.4,11.25,TRM);for(const sd of[-1,1])B(.35,4.4,.3,sd*1.75,2.2,11.25,TRM);
   // pews, the altar, the statue of the Virgin in the square
   for(let v=7;v>-12;v-=1.7)for(const sd of[-1,1]){B(5.2,.12,.45,sd*3.7,.5,v,'#6a4a2a');B(5.2,.6,.08,sd*3.7,.75,v-.22,'#6a4a2a');for(const e of[-1,1])B(.08,.5,.45,sd*3.7+e*2.55,.25,v,'#5a3a22')}
   B(4.8,1.1,1.4,0,.55,-16.4,'#f0ece4');B(.2,2.6,.2,0,4.8,-18.7,'#c8a83a');B(1.4,.2,.2,0,5.4,-18.7,'#c8a83a');for(const sd of[-1,1])CY(.05,.05,.4,sd*1.6,1.3,-16.4,'#f4f0e0',5);
   B(20,.05,14,0,.025,23,'#c9c2b4');CY(1.2,1.4,2.2,0,1.1,26,'#d8d4cc',10);CY(.22,.55,2.1,0,3.25,26,'#f4f2ea',10);SP(.24,0,4.5,26,'#f4f2ea');SP(.5,0,3.4,26.15,'#f4f2ea',.9,.5,.5);
   for(const sd of[-1,1])path(sd*6,30,2.6)}
  if(L.k=='thienmu'){const TW='#c9905a',EV='#6a4a38';
   B(9.2,.6,9.2,0,.3,-2,STONE);for(let k=0;k<3;k++)B(3,.2*(k+1),.5,0,.1*(k+1),2.85+.5*(2-k)+.1,STONE);
   for(let i=0;i<7;i++){const y=.6+i*2.5,r=3.3-i*.2;add(new T.CylinderGeometry(r,r,2.3,8).rotateY(Math.PI/8).translate(0,y+1.15,-2),TW);add(new T.CylinderGeometry(r+.55,r+.2,.25,8).rotateY(Math.PI/8).translate(0,y+2.42,-2),EV);
    for(let k=0;k<4;k++){const a=k*Math.PI/2;B(.6,1,.1,Math.sin(a)*(r*.93),y+1.1,-2+Math.cos(a)*(r*.93),'#2a2420',a)}}
   {const y=.6+7*2.5;CY(.8,1.1,.8,0,y+.4,-2,TW,8);SP(.6,0,y+1.3,-2,'#b8803a');CY(.1,.2,1.6,0,y+2.3,-2,'#b8803a',8)}
   sign('PHƯỚC DUYÊN','#3a2416','#ffd84a',2.2,.5,0,4.6,1.13,0,512);
   // the bell pavilion and the stele pavilion either side, the hall at the back, the three-way gate
   for(const sd of[-1,1]){const u=sd*8.5,v=-1;B(4.4,.4,4.4,u,.2,v,STONE);for(const su of[-1,1])for(const sv of[-1,1])CY(.14,.14,3,u+su*1.7,1.9,v+sv*1.7,RED,6);
    VR(5,5,3.4,1.2,TILE,u,v);VR(3.2,3.2,4.7,1,TILE,u,v);
    if(sd<0){CY(.1,.1,.8,u,3,v,'#3a3226',5);CY(.45,.7,1.3,u,2,v,'#6a5a3a',12)}else{SP(.5,u,.75,v,'#8a8a80',1,.6,1.4);B(.9,1.6,.2,u,1.6,v,'#9a968a')}}
   {const yb=hall(L.lm.cd,0,-11.8,12,6,'#e0c890','#9a5a3a'),G='#d9b040',LQ='#8a1e1e';sign('ĐẠI HÙNG BẢO ĐIỆN','#3a2416','#ffd84a',3.6,.55,0,yb+3.45,-8.78,0,512);
    B(5,1.15,1.1,0,yb+.58,-13.9,LQ);B(5.1,.08,1.2,0,yb+1.16,-13.9,G);                                  // altar, the Buddha on a lotus
    CY(.75,.55,.35,0,yb+1.38,-14,'#e88aa0',12);SP(.6,0,yb+1.95,-14,G,1,.85,.75);SP(.3,0,yb+2.72,-14,G);SP(.12,0,yb+3.02,-14,G);CY(.06,.12,.4,0,yb+2.3,-13.55,G,6);
    for(const sd of[-1,1]){CY(.14,.1,.4,sd*1.6,yb+1.4,-13.6,'#2a6a9a',8);SP(.22,sd*1.6,yb+1.75,-13.6,'#f0c040');CY(.04,.04,.35,sd*2.2,yb+1.37,-13.5,'#f4f0e0',5)}
    for(const dv of[-.55,.55])B(.12,1.7,.12,-4.4,yb+.85,-13.7+dv,WOOD);B(.12,.12,1.2,-4.4,yb+1.7,-13.7,WOOD);
    CY(.3,.45,.7,-4.4,yb+1.25,-13.7,'#6a5a3a',12);                                                           // the bell
    add(new T.CylinderGeometry(.5,.5,.6,14).rotateZ(Math.PI/2).translate(4.4,yb+1,-13.7),'#a82a1e');for(const sd of[-1,1])B(.06,.9,.5,4.4+sd*.32,yb+.45,-13.7,WOOD);   // the drum
    for(let k=0;k<3;k++)for(const sd of[-1,1])CY(.32,.32,.1,sd*(1+k*1.1),yb+.07,-11.6,'#b8803a',10);
    for(const u of[-3,3])for(const v of[-12.8,-10.6]){CY(.01,.01,.6,u,yb+3.7,v,'#3a3226',3);SP(.22,u,yb+3.25,v,'#f0c040',1,1.2,1)}}
   for(const u of[-4.8,-1.6,1.6,4.8])B(1,4,1,u,2,11,'#e8dcc0');B(9.4,.8,1,0,4.2,11,'#e8dcc0');VR(4,1.8,4.6,1,TILE,0,11);for(const sd of[-1,1])VR(3.6,1.6,4.6,.8,TILE,sd*3.2,11);
   sign('THIÊN MỤ TỰ','#3a2416','#ffd84a',2.6,.55,0,3.6,11.52,0,512);path(0,11.6)}
  if(L.k=='thapcham'){const BR='#a5502f',BR2='#8a3e24';
   B(22.4,1.2,15.4,0,.5,-1.5,'#9a4a32');B(22.6,.15,15.6,0,1.1,-1.5,'#b8704a');for(let k=0;k<4;k++)B(4,.25*(k+1),.5,0,.125*(k+1),6.2+.5*(3-k)+.25,'#9a4a32');
   const tower=(u,v,w,h,lv)=>{const y0=1.1;B(w,h,w,u,y0+h/2,v,BR);for(const su of[-1,1])for(const k of[-.33,.33])B(.25,h,.15,u+k*w,y0+h/2,v+su*(w/2+.07),BR2);
    for(const sv of[-1,1])for(const k of[-.33,.33])B(.15,h,.25,u+sv*(w/2+.07),y0+h/2,v+k*w,BR2);
    B(w*.36,h*.45,.2,u,y0+h*.3,v+w/2+.1,'#2a1a14');add(new T.CylinderGeometry(w*.24,w*.24,.3,3).rotateX(-Math.PI/2).translate(u,y0+h*.6,v+w/2+.1),BR);
    let y=y0+h,s=w;for(let i=0;i<lv;i++){B(s*1.06,.3,s*1.06,u,y+.15,v,BR2);s*=.78;const hh=h*.32*(1-i*.15);B(s,hh,s,u,y+.3+hh/2,v,BR);
     for(const cu of[-1,1])for(const cv of[-1,1])add(new T.ConeGeometry(s*.12,hh*.9,4).translate(u+cu*s/2,y+.3+hh*.45+hh*.45,v+cv*s/2),BR2);y+=.3+hh}
    SP(s*.5,u,y+s*.55,v,BR,1,1.6,1)};
   tower(0,-3,6,7,3);tower(-7,-3.5,4,4.5,2);tower(7,-3.5,4,4.5,2);
   for(const u of[-7.5,-2.5,2.5,7.5])for(const v of[9.5,13])CY(.55,.6,4.2,u,2.1,v,BR,8);
   path(0,14.5)}
  if(L.k=='cauvang'){const GD='#d4a83a',GD2='#b88a2a',dy=L.dy,cv=L.cv,n=40;
   for(let i=0;i<n;i++){const u0=-29+i*58/n,u1=u0+58/n,v0=cv(u0),v1=cv(u1),l=Math.hypot(u1-u0,v1-v0),a=Math.atan2(v1-v0,u1-u0);
    add(new T.BoxGeometry(l+.05,.4,3.6).rotateY(-a).translate((u0+u1)/2,dy-.2,(v0+v1)/2),GD);add(new T.BoxGeometry(l+.05,.5,3.2).rotateY(-a).translate((u0+u1)/2,dy-.65,(v0+v1)/2),GD2);
    const nx=-Math.sin(a),nz=Math.cos(a);for(const sd of[-1,1]){const p0=[u0+nx*sd*1.75,dy,v0+nz*sd*1.75],p1=[u1+nx*sd*1.75,dy,v1+nz*sd*1.75];
     BM(p0,[p0[0],dy+1.1,p0[2]],.05,GD);BM([p0[0],dy+1.1,p0[2]],[p1[0],dy+1.1,p1[2]],.07,GD);BM([p0[0],dy+.55,p0[2]],[p1[0],dy+.55,p1[2]],.03,GD)}}
   // the giant stone hands holding it up
   const MS='#7e8070',MO='#62704e';
   for(const hu of[-5.5,5.5]){const v=cv(hu),sl=-14*hu/676,phi=-Math.atan(sl),in_=hu<0?1:-1,H=[];
    const hb=(g,c)=>H.push([g,c]),hBM=(a,b,r,c)=>{const dx=b[0]-a[0],dy_=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy_,dz),g=new T.CylinderGeometry(r,r*1.05,l,8);
     g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx/l,dy_/l,dz/l)));hb(g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),c);hb(new T.SphereGeometry(r,8,6).translate(...b),c)};
    const oy=dy-6.6;hBM([0,-.5,-5.6],[0,5+oy,-3.4],1.75,MS);hb(new T.SphereGeometry(1.6,8,6).scale(1.2,.4,1).translate(0,.1,-5.6),MO);const n0=H.length;hb(new T.SphereGeometry(1.8,10,8).scale(1.1,.6,1.2).translate(0,5.3,-2.7),MS);hb(new T.BoxGeometry(3.8,1,3.2).translate(0,5.5,-2),MS);
    for(const[fx,ln]of[[-1.35,.85],[-.45,1],[.45,1],[1.35,.8]]){const a=[fx,5.6,-.5],b=[fx,5.65,1.95*ln+.1],c=[fx,6.6,2.35],d=[fx*.95,7.35,2.05];hBM(a,b,.42,MS);hBM(b,c,.4,MS);hBM(c,d,.36,fx>0?MO:MS)}
    hBM([in_*1.9,5.4,-3],[in_*2.35,6.2,-1.8],.5,MS);hBM([in_*2.35,6.2,-1.8],[in_*2.2,7.1,-1.2],.44,MS);
    for(let i=n0;i<H.length;i++)H[i][0].translate(0,oy,0);for(const[g,c]of H)add(g.rotateY(phi).translate(hu,0,v),c)}
   // flowers and a little stone landing on each mound
   for(const sd of[-1,1]){B(7,.1,7,sd*31,dy-.12,0,'#c9c0ae');const r=rng(SEED+(sd>0?71:73));for(let k=0;k<14;k++){const a=r()*6.28,d=3.6+r()*4;B(.9,.35,.9,sd*31+Math.cos(a)*d,dy-.02,Math.sin(a)*d,['#e85a9a','#b85ad0','#f0c040','#f4f2ea'][k%4])}}
   sign('CẦU VÀNG','#d4a83a','#3a2416',3,.6,31,dy+1,3.2,0,512)}
  // donation boxes and stall baskets
  for(const o of objs)if(o.t=='cont'&&(o.ck=='lmdon'||o.ck=='stall')&&dist(o.x,o.z,L.x,L.z)<L.r+10){const y=hAt(o.x,o.z);
   if(o.ck=='lmdon'){B(.7,.85,.5,o.x,y+.42,o.z,'#8a1e1e',0,wadd);B(.74,.08,.54,o.x,y+.88,o.z,'#d9b040',0,wadd);B(.3,.05,.05,o.x,y+.92,o.z,'#2a1a14',0,wadd)}
   else{B(.85,.5,.65,o.x,y+.25,o.z,'#b8925a',0,wadd);for(let k=0;k<5;k++)B(.22,.2,.22,o.x-.25+k%3*.25,y+.58,o.z-.12+(k>2?.24:0),GOODS[(k+(o.x|0))%GOODS.length],0,wadd)}}}
 for(const m of pmeshes(P))scene.add(m);
 shGroups(sh=>sh.lm)}

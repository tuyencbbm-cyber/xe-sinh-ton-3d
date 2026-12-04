
/* ---------- world data ---------- */
const WS=1200,RD=300,SEED=20261204,CS=40,GN=Math.ceil(WS/CS);
const roadD=(x,z)=>{const mx=((x%RD)+RD)%RD,mz=((z%RD)+RD)%RD;return Math.min(mx,RD-mx,mz,RD-mz)};
const onRoad=(x,z)=>roadD(x,z)<7.5;
const stations=[],ponds=[],yards=[],objs=[],deco=[];
const r0=rng(SEED);
for(let i=1;i<4;i++)for(let j=1;j<4;j++)if((i==1&&j==1)||r0()<.6)stations.push({x:i*RD+34,z:j*RD+30});
for(let k=0;k<40&&yards.length<4;k++){const x=80+r0()*(WS-160),z=80+r0()*(WS-160);if(roadD(x,z)<45||stations.some(s=>dist(x,z,s.x,s.z)<90)||yards.some(y=>dist(x,z,y.x,y.z)<250)||dist(x,z,RD,RD)<120)continue;yards.push({x,z})}
for(let k=0;k<40;k++){const x=40+r0()*(WS-80),z=40+r0()*(WS-80),r=8+r0()*8;if(roadD(x,z)<r+18||stations.some(s=>dist(x,z,s.x,s.z)<r+50)||yards.some(y=>dist(x,z,y.x,y.z)<r+30)||ponds.some(p=>dist(x,z,p.x,p.z)<p.r+r+20))continue;ponds.push({t:'pond',x,z,r})}
const inStation=(x,z,m=0)=>stations.some(s=>Math.abs(x-s.x)<27+m&&Math.abs(z-s.z)<22+m);
const inYard=(x,z,m=0)=>yards.some(y=>dist(x,z,y.x,y.z)<20+m);
const TREEM=['tree_A','tree_B','tree_A','tree_B','pine_orange','pine_yellow'],ROCKM=['rock_A','rock_B','rock_C','rock_D','rock_E'],CARM=['car_sedan','car_taxi','car_hatchback','car_police','car_wagon'];
const CNT={};const take=m=>{CNT[m]=(CNT[m]||0)+1;return CNT[m]-1};
/* towns: streets of enterable buildings, deterministic for every player */
const towns=[],blds=[];
const rectD=(x,z,r)=>Math.hypot(Math.max(r.x0-x,0,x-r.x1),Math.max(r.z0-z,0,z-r.z1));
const inTown=(x,z,m=0)=>towns.some(t=>rectD(x,z,t)<=m);
const inBld=(x,z,m=0)=>blds.find(b=>Math.abs(x-b.x)<b.hx-m&&Math.abs(z-b.z)<b.hz-m)||null;
/* green zone (safe zone): no fighting, no zombies or wild animals inside */
const SZ={x:330,z:326,r:47,name:'Vùng Xanh'};
const inSafe=(x,z,m=0)=>dist(x,z,SZ.x,SZ.z)<SZ.r+m;
function safePush(e,m=1){const dx=e.x-SZ.x,dz=e.z-SZ.z,d=Math.hypot(dx,dz),R_=SZ.r+m;if(d>=R_)return false;const k=d>.01?R_/d:0;if(k){e.x=SZ.x+dx*k;e.z=SZ.z+dz*k}else e.x=SZ.x+R_;return true}
{const rt=rng(SEED+99),shuf=a=>{for(let i=a.length-1;i>0;i--){const j=rt()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},TN=['Phố Hoa Sữa','Thị trấn Bến Đò','Xóm Cầu Tre','Phố Chợ Cũ','Khu Đồi Thông','Phố Ga'];
 const cand=[];for(let r=1;r<4;r++)for(let k=0;k<4;k++)for(const ax of[0,1])cand.push({ax,road:r*RD,a:k*RD+78,b:k*RD+222});
 for(let i=cand.length-1;i>0;i--){const j=rt()*(i+1)|0;[cand[i],cand[j]]=[cand[j],cand[i]]}
 const first=cand.findIndex(c=>c.ax==1&&c.road==RD&&c.a==RD+78);if(first>0)cand.unshift(cand.splice(first,1)[0]);
 for(const c of cand){if(towns.length>=4)break;const D=32,r=c.ax==0?{x0:c.a,x1:c.b,z0:c.road-D,z1:c.road+D}:{x0:c.road-D,x1:c.road+D,z0:c.a,z1:c.b};
  if(yards.some(y=>rectD(y.x,y.z,r)<45)||ponds.some(p=>rectD(p.x,p.z,r)<p.r+10)||stations.some(st=>rectD(st.x,st.z,r)<40))continue;
  if(towns.some(t=>rectD((t.x0+t.x1)/2,(t.z0+t.z1)/2,r)<60))continue;
  towns.push(Object.assign(r,{ax:c.ax,road:c.road,a:c.a,b:c.b,name:TN[towns.length],bl:[]}))}
 const SPEC=['shop','clinic','police','garage'];
 for(const t of towns){const sp=shuf(SPEC.slice()).slice(0,3);
  for(const side of[-1,1]){let u=t.a+5;const list=[],mine=side<0?sp.splice(0,1+(rt()<.5?1:0)):sp.splice(0),ks=shuf(mine.concat(['house','house']));
   for(let i=0;;i++){const k=ks[i]||'house',big=k!='house',w=big?15:9+(rt()*2|0),d=big?12:8;if(u+w>t.b-4)break;list.push({k,w,d,u:u+w/2});u+=w+3+rt()*5}
   for(const q of list)blds.push(mkBld(t,side,q,rt))}
  for(const s of[-1,1])for(let i=0;i<2;i++){const u=t.a+20+rt()*(t.b-t.a-40),x=t.ax==0?u:t.road+s*10.6,z=t.ax==0?t.road+s*10.6:u,m=CARM[rt()*5|0];
   const o={t:'wreck',m,r:2,max:1,sc:1,x,z,ry:(t.ax==0?Math.PI/2:0)+(rt()<.5?Math.PI:0)+(rt()-.5)*.2,hp:1,gone:0,y:0};o.i=take(m);objs.push(o)}}
}
function mkBld(t,side,q,rt){
 const{k,w,d}=q,H=k=='house'?3.2:4.3,dc=t.road+side*(13.2+d/2);
 const cx=t.ax==0?q.u:dc,cz=t.ax==0?dc:q.u;
 // local (u along road, n away from road) -> world
 const W=(u,n)=>t.ax==0?[cx+u,cz+n*side]:[cx+n*side,cz+u];
 const box=(u0,u1,n0,n1)=>{const[a,b]=W((u0+u1)/2,(n0+n1)/2),hu=(u1-u0)/2,hn=(n1-n0)/2;return t.ax==0?{x:a,z:b,hx:hu,hz:hn}:{x:a,z:b,hx:hn,hz:hu}};
 const th=.3,dg=k=='house'?1.8:3,hw=w/2,hd=d/2;
 const walls=[box(-hw,hw,hd-th,hd),box(-hw,-hw+th,-hd,hd),box(hw-th,hw,-hd,hd),box(-hw,-dg/2,-hd,-hd+th),box(dg/2,hw,-hd,-hd+th)];
 const yaw=dir=>{const v={f:[0,-1],b:[0,1],l:[-1,0],r:[1,0]}[dir],[x1,z1]=W(v[0],v[1]);return Math.atan2(x1-cx,z1-cz)};
 const L=a=>-hw+a,Rr=a=>hw-a,Bk=a=>hd-a,Fr=a=>-hd+a,f=[],c=[],fb=[];
 const F=(m,u,n,dir,sz,o={})=>{f.push(Object.assign({m,p:W(u,n),ry:yaw(dir),sz},o));if(o.bx){const[a,e]=o.bx,lr=dir=='l'||dir=='r';fb.push(lr?box(u-e,u+e,n-a,n+a):box(u-a,u+a,n-e,n+e))}};
 const K=(kind,m,u,n,dir,sz,r=.7,o)=>{const[x,z]=W(u,n);c.push({t:'cont',ck:kind,x,z,r,max:1,hp:1,gone:0,y:0});F(m,u,n,dir,sz,o)};
 const G=(kind,m,u,n,dir,L,dp,r=.3,o={})=>K(kind,'#'+m,u,n,dir,L,r,Object.assign({bx:[L/2,dp/2]},o));
 if(k=='house'){const M=rt()<.5?1:-1,X=u=>u*M,D=d=>M<0?{l:'r',r:'l'}[d]||d:d,Hf=(m,u,n,dir,sz,o)=>F(m,X(u),n,D(dir),sz,o),Hk=(kd,m,u,n,dir,sz,r,o)=>K(kd,m,X(u),n,D(dir),sz,r,o),Hg=(kd,m,u,n,dir,L,dp,r,o)=>Hk(kd,'#'+m,u,n,dir,L,r,Object.assign({bx:[L/2,dp/2]},o));
  Hf('#dbed',L(1.1),Bk(1.35),'f',1.6,{bx:[.8,1.05]});Hk('nightstand','#nightstand',L(2.25),Bk(.55),'f',.45,.3,{bx:[.23,.23]});Hg('wardrobe','wardrobe',L(.6),.5,'r',1.4,.6,.3);
  Hk('fridge','fridge',Rr(.7),Bk(.6),'f',1.9,.5);Hg('kitchen','kitchen',Rr(2.6),Bk(.63),'f',2.7,.62,.3);Hf('#dtable',Rr(2.2),.3,'f',1.4,{bx:[.7,.45]});
  Hf('couch',L(.8),Fr(1.6),'r',2,{col:.7});Hf('#tvstand',-1.7,Fr(1.6),'l',1.2,{bx:[.6,.23]});Hf('rug',-2.6,Fr(1.6),'f',1.8,{flat:1});
  Hg('shelf','wallshelf',Rr(.55),Fr(1.5),'l',1.5,.5,.3,{tint:'#6a4a32'});Hf('lamp',Rr(.5),Fr(.4),'f',1.5);if(rt()<.6)Hf('pot',Rr(2.2),.3,'f',.35,{y:.8})}
 else if(k=='shop'){for(const u of[-3.4,3])for(const n of[-1.8,1.6])G('shopshelf','gondola',u,n,'f',3.4,1.1);
  for(const n of[-.6,2.2])G('goods','wallshelf',L(.55),n,'r',2.6,.5);for(const n of[1,3.4])G('pharmacy','wallshelf',Rr(.55),n,'l',2.3,.5,.3,{tint:'#dfe4ea'});
  for(const u of[-4.6,-2.6,-.6])K('fridge','fridge',u,Bk(.55),'f',2,.55);G('shopshelf','wallshelf',3,Bk(.55),'f',3,.5);
  G('register','counter',4.9,Fr(2.2),'l',2.4,.7,.4);F('crate_small',L(.7),Fr(.8),'f',.8,{col:.5});F('crate_small',L(1.5),Bk(.7),'f',.7)}
 else if(k=='clinic'){G('reception','counter',-4,Fr(2.4),'f',3,.7,.4,{tint:'#e8ecf0'});F('#chairs',3.6,Fr(.8),'b',3.3,{bx:[1.65,.25]});
  for(const n of[-.9,1.3,3.5])F('#hbed',L(1.3),n,'r',.9,{bx:[1,.45]});for(const n of[.2,2.4])F('#curtain',L(1.3),n,'f',2.1);G('trolley','trolley',L(3.1),.2,'f',.7,.5,.3);G('trolley','trolley',L(3.1),3.4,'f',.7,.5,.3);
  G('medcab','medcab',.6,Bk(.55),'f',2,.5);G('medcab','medcab',3,Bk(.55),'f',2,.5);G('pharmacy','wallshelf',Rr(.55),2.2,'l',2.4,.5,.3,{tint:'#dfe4ea'});G('locker','locker',Rr(.4),4.8,'l',1.2,.5);
  G('reception','desk',2.4,-.9,'f',1.6,.8,.4);F('#hbed',Rr(1.5),-1.2,'l',.9,{bx:[1,.45],ivL:1});F('lamp',L(.6),Fr(.6),'f',1.6)}
 else if(k=='police'){G('desk','counter',-3.6,Fr(2.4),'f',3,.7,.4);G('desk','desk',3.2,Fr(2.6),'f',1.6,.8,.4);G('desk','desk',5.6,Fr(2.6),'f',1.6,.8,.4);G('desk','desk',3.2,.6,'f',1.6,.8,.4);
  F('#bars',-4.6,1.4,'f',5.2,{bx:[2.3,.06]});F('#bars',-2,3.55,'r',4.3,{bx:[2.15,.06]});F('bed',L(1.1),Bk(1.1),'r',2,{col:.7});
  G('gunrack','gunrack',4.6,Bk(.4),'f',2.6,.5);G('locker','locker',Rr(.4),3.4,'l',2,.5);G('locker','locker',Rr(.4),1.5,'l',1.4,.5);
  G('ammobox','ammocrate',2.6,4.1,'f',1,.55,.3);G('safe','safe',.6,Bk(.55),'f',.9,.8,.35);F('lamp',L(.6),Fr(.6),'f',1.6);F('keg',Rr(.6),Fr(.6),'f',.9,{col:.45})}
 else{F('#lift',-1.2,.6,'r',4.6,{y:.15});F(CARM[rt()*5|0],-1.2,.6,'r',4.4,{col:2.2,y:.85});G('toolwall','toolwall',L(.45),1.5,'r',3,.8,.4);G('tools','workbench',Rr(.45),-.4,'l',2.4,.8,.4);
  G('fuel','fuelrack',Rr(.55),3.4,'l',1.9,.5,.3);G('parts','wallshelf',3.4,Bk(.55),'f',2.6,.5,.3,{tint:'#5a6470'});K('crate','crate_big',L(1),Bk(1),'f',1.3,.8);K('crate','crate_big',Rr(1),Fr(1.3),'f',1.3,.8);
  F('#tires',5.6,Bk(1.2),'f',1,{col:.45});F('#tires',L(.8),Fr(1),'f',1,{col:.45});F('barrel',L(1.9),Fr(.8),'f',1,{col:.5});F('keg',-4.6,Bk(.7),'f',.9,{col:.45})}
 const b={k,x:cx,z:cz,hx:t.ax==0?hw:hd,hz:t.ax==0?hd:hw,w,d,H,side,ax:t.ax,town:t,walls,furn:f,conts:c,dg,lit:rt()<.5,roof:['#a84a32','#6a4a3a','#4a5a6a','#8a3a2a','#3a5a4a'][rt()*5|0],wall:k=='house'?['#e8dcc4','#d8c8a8','#c8d0c0','#e4d0b8','#cfc2b0'][rt()*5|0]:{shop:'#e6e0d4',clinic:'#f0f0ec',police:'#d4dae4',garage:'#a8a49c'}[k]};
 b.W=W;for(const wl of walls.concat(fb))objs.push(Object.assign({t:'box'},wl));for(const o of c){o.bld=b;objs.push(o)}
 for(const fu of f)if(fu.col)objs.push({t:'post',x:fu.p[0],z:fu.p[1],r:typeof fu.col=='number'&&fu.col>1?fu.col:.8});
 return b}
/* heights */
function rawH(x,z){
 let h=(vnoise(x+1000,z,130)-.5)*7.5+(vnoise(x,z+777,46)-.5)*2.4;
 h*=smooth(11,44,roadD(x,z));
 for(const s of stations){const k=Math.max(Math.abs(x-s.x)-27,Math.abs(z-s.z)-22,0);if(k<16)h*=smooth(0,16,k)}
 for(const y of yards){const d=dist(x,z,y.x,y.z);if(d<34)h=lerp(h,.2,1-smooth(18,34,d))}
 for(const t of towns){const k=rectD(x,z,t);if(k<16)h*=smooth(0,16,k)}
 for(const p of ponds){const d=dist(x,z,p.x,p.z);if(d<p.r+12)h=lerp(h,-1.7,1-smooth(p.r-2,p.r+10,d))}
 const out=Math.max(-x,-z,x-WS,z-WS);if(out>0)h+=out*.14+vnoise(x,z,70)*out*.1;
 return h}
const HN=WS/2+1,HGR=new Float32Array(HN*HN);
for(let j=0;j<HN;j++)for(let i=0;i<HN;i++)HGR[j*HN+i]=rawH(i*2,j*2);
function hAt(x,z){if(x<0||z<0||x>WS||z>WS)return rawH(x,z);const X=x/2,Z=z/2,i=Math.min(HN-2,X|0),j=Math.min(HN-2,Z|0),fx=X-i,fz=Z-j,a=HGR[j*HN+i],b=HGR[j*HN+i+1],c=HGR[(j+1)*HN+i],d=HGR[(j+1)*HN+i+1];return a+(b-a)*fx+(c-a)*fz+(a-b-c+d)*fx*fz}
/* objects */
for(let k=0;k<5200;k++){
 const x=6+r0()*(WS-12),z=6+r0()*(WS-12),q=r0(),sc=.8+r0()*.55,ry=r0()*6.28,forest=vnoise(x+50,z-90,170);
 if(roadD(x,z)<11||inStation(x,z,6)||inYard(x,z,4)||inTown(x,z,3)||ponds.some(p=>dist(x,z,p.x,p.z)<p.r+3)||dist(x,z,RD+6,RD+60)<16)continue;
 const dens=forest>.55?1:forest>.42?.45:.16;if(r0()>dens)continue;
 let o;
 if(q<.64){const m=forest>.62&&r0()<.35?'pine_'+(r0()<.5?'orange':'yellow'):TREEM[r0()*4|0];o={t:'tree',m,r:(m[0]=='p'?2:1.15)*sc,max:5,sc:sc*(m[0]=='p'?.85:1)}}
 else if(q<.78){const m=ROCKM[r0()*5|0];o={t:'rock',m,r:(m=='rock_A'?1.1:m=='rock_E'?1.3:1)*sc,max:5,sc}}
 else if(q<.94){o={t:'bush',m:'bush',r:.8,max:1,sc}}
 else{if(roadD(x,z)>60)continue;o={t:'wreck',m:CARM[r0()*5|0],r:2,max:1,sc:1}}
 if(inSafe(x,z,4))continue;
 Object.assign(o,{x,z,ry,hp:o.max,gone:0,y:hAt(x,z)});o.i=take(o.m);objs.push(o)}
for(const p of ponds)objs.push(p);
// clusters of forest decoration (no interaction)
for(let k=0;k<400&&deco.length<70;k++){const x=r0()*WS,z=r0()*WS;if(vnoise(x+50,z-90,170)<.6||roadD(x,z)<30||inTown(x,z,12)||inStation(x,z,20)||inYard(x,z,15)||ponds.some(p=>dist(x,z,p.x,p.z)<p.r+12))continue;deco.push({x,z,ry:r0()*6.28,s:5+r0()*2,y:hAt(x,z)})}
for(const d of deco)objs.push({t:'clump',x:d.x,z:d.z,r:3.2*d.s/5.5});
const grid=Array.from({length:GN*GN},()=>[]);
const gAdd=o=>grid[clamp(o.z/CS|0,0,GN-1)*GN+clamp(o.x/CS|0,0,GN-1)].push(o);
function near(x,z,cb){const ci=x/CS|0,cj=z/CS|0;for(let j=cj-1;j<=cj+1;j++)for(let i=ci-1;i<=ci+1;i++){if(i<0||j<0||i>=GN||j>=GN)continue;const g=grid[j*GN+i];for(let k=0;k<g.length;k++)cb(g[k])}}
const solid=o=>o.t=='wreck'||o.t=='box'||o.t=='cont'||o.t=='post'||o.t=='clump'||o.t=='wc'||(!o.gone&&(o.t=='tree'||o.t=='rock'));
function pushOut(e,rad,o){
 if(o.t=='box'){const dx=e.x-o.x,dz=e.z-o.z,px=o.hx+rad-Math.abs(dx),pz=o.hz+rad-Math.abs(dz);if(px>0&&pz>0){if(px<pz)e.x+=Math.sign(dx||1)*px;else e.z+=Math.sign(dz||1)*pz;return true}return false}
 const m=o.r+rad,d=dist(e.x,e.z,o.x,o.z);if(d<m&&d>0){e.x=o.x+(e.x-o.x)/d*m;e.z=o.z+(e.z-o.z)/d*m;return true}return false}
function collide(e,rad){near(e.x,e.z,o=>{if(solid(o))pushOut(e,rad,o)})}

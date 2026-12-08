
/* ---------- world data ---------- */
// the world is WS x WS; the first OLD x OLD metres are the original map, the rest (east and south) are the new lands
const WS=1800,OLD=1200,RD=300,SEED=20261204,CS=40,GN=Math.ceil(WS/CS);
/* sea on the east coast: water level WL, the shore line runs north-south at coastX(z) */
const WL=-.35,coastX=z=>1660+35*Math.sin(z/170)+20*Math.sin(z/61+1);
const roadEnd=zr=>coastX(zr)-28;      // where a road meets the beach
buildRoads();
const inRing=(x,z,m=0)=>RINGS.some(g=>dist(x,z,g.x,g.z)<g.r+m);
const stAll=[],ponds=[],yards=[],objs=[],deco=[];
const r0=rng(SEED);
for(const[x,z]of STN)stAll.push({x,z});
const stations=stAll;
const inStation=(x,z,m=0)=>stations.some(s=>Math.abs(x-s.x)<27+m&&Math.abs(z-s.z)<22+m),inStationAll=(x,z,m=0)=>stAll.some(s=>Math.abs(x-s.x)<27+m&&Math.abs(z-s.z)<22+m);
const inYard=(x,z,m=0)=>yards.some(y=>dist(x,z,y.x,y.z)<20+m);
const TREEM=['leaf_A','tree_A','leaf_B','tree_B','pine_orange','pine_yellow'],ROCKM=['rock_A','rock_B','rock_C','rock_D','rock_E'],CARM=['car_sedan','car_taxi','car_hatchback','car_police','car_wagon'];
const CNT={};const take=m=>{CNT[m]=(CNT[m]||0)+1;return CNT[m]-1};
/* towns: streets of enterable buildings, deterministic for every player */
const towns=[],blds=[];
const rectD=(x,z,r)=>Math.hypot(Math.max(r.x0-x,0,x-r.x1),Math.max(r.z0-z,0,z-r.z1));
const inTown=(x,z,m=0)=>towns.some(t=>rectD(x,z,t)<=m);
var SHELLS=[];
const inBld=(x,z,m=0)=>blds.find(b=>Math.abs(x-b.x)<b.hx-m&&Math.abs(z-b.z)<b.hz-m)||SHELLS.find(b=>Math.abs(x-b.x)<b.hx-m&&Math.abs(z-b.z)<b.hz-m)||null;
/* ---------- multi-floor buildings (the towns' tower blocks, the schools): floors you walk up by switchback stairs ----------
   b.mf={nf,fh,roof,st:[A,B]}: nf storeys (level 0 is the ground floor), each fh high; with roof set, the roof is walkable as level nf.
   A stair strip is an axis-aligned rect walked along ax ('x' or 'z') from t0 to t1: strip A carries the even flights (climbing
   t0 to t1), strip B the odd ones (climbing t1 to t0), so a flight's top lands next to the next flight's foot. Flight k rises from
   level k to k+1. Anyone in one keeps a height fy above the ground floor: on a strip, the flight nearest that height; elsewhere the
   nearest level. A step that would change fy by more than a stair's rise is a railing (or the drop into the stairwell) */
const MFB=[],SCHOOLS=[];
const mfAt=(x,z,m=0)=>{for(const b of MFB)if(Math.abs(x-b.x)<b.hx-m&&Math.abs(z-b.z)<b.hz-m)return b;return null};
const mfTop=b=>b.mf.roof?b.mf.nf:b.mf.nf-1;
const inStrip=(S,x,z)=>x>S.x0&&x<S.x1&&z>S.z0&&z<S.z1;
// a strip from a building's local frame: W(u,n) gives world x,z; along 'u' or 'n' from a0 to a1, across c0..c1; ax = the frame's axis
function mfStrip(W,ax,al,a0,a1,c0,c1){const p=al=='u'?[W(a0,c0),W(a1,c1)]:[W(c0,a0),W(c1,a1)],wa=(al=='u')==(ax==0)?0:1;
 return{x0:Math.min(p[0][0],p[1][0]),x1:Math.max(p[0][0],p[1][0]),z0:Math.min(p[0][1],p[1][1]),z1:Math.max(p[0][1],p[1][1]),ax:wa?'z':'x',t0:p[0][wa],t1:p[1][wa]}}
// the stair's fraction of the way up at (x,z) on strip i (0 at the foot of its flights, 1 at the top)
const mfFrac=(S,i,x,z)=>{const t=((S.ax=='x'?x:z)-S.t0)/(S.t1-S.t0);return clamp(i?1-t:t,0,1)};
function mfY(b,x,z,fy){const M=b.mf,top=mfTop(b);
 for(let i=0;i<2;i++){const S=M.st[i];if(!S||!inStrip(S,x,z))continue;const f=mfFrac(S,i,x,z);let best=null;
  for(let k=i;k<top;k+=2){const h=(k+f)*M.fh;if(best==null||Math.abs(h-fy)<Math.abs(best-fy))best=h}
  if(M.roof&&(top&1)==i&&Math.abs(top*M.fh-fy)<Math.abs((best==null?1e9:best)-fy))best=top*M.fh;
  if(best!=null)return best}
 return clamp(Math.round(fy/M.fh),0,top)*M.fh}
// after e (the player, a zombie) moved from (ox,oz): keep it on its floor or stair, inside the walls above the ground floor
function mfStep(e,ox,oz){const fy=e.fy||0;let b=mfAt(e.x,e.z);if(!b&&fy>.05)b=mfAt(ox,oz,-1);if(!b){e.fy=0;return}
 if(fy>.3){const m=.45;e.x=clamp(e.x,b.x-b.hx+m,b.x+b.hx-m);e.z=clamp(e.z,b.z-b.hz+m,b.z+b.hz-m)}
 let y=mfY(b,e.x,e.z,fy);
 if(Math.abs(y-fy)>.6){y=fy;let ok=false;for(const[x,z]of[[e.x,oz],[ox,e.z]]){const y2=mfY(b,x,z,fy);if(Math.abs(y2-fy)<=.6){e.x=x;e.z=z;y=y2;ok=true;break}}if(!ok){e.x=ox;e.z=oz}}
 e.fy=y}
const mfLv=(b,fy)=>Math.round((fy||0)/b.mf.fh);
// a waypoint for someone at e heading for (tx,tz) at height tfy through multi-floor buildings, or null to go straight at it
function mfNav(e,tx,tz,tfy){const fy=e.fy||0,b=mfAt(e.x,e.z,-.3),tb=tfy>.3?mfAt(tx,tz):null;if(!b&&!tb)return null;
 const B=b||tb,M=B.mf,lv=mfLv(B,fy),tl=b===tb?mfLv(B,tfy):0;
 if(!b)return dist(e.x,e.z,B.dout[0],B.dout[1])>1.2?B.dout:B.din;   // outside: to the door, then in
 if(b!==tb&&lv==0&&Math.abs(fy)<.15)return dist(tx,tz,b.x,b.z)<Math.max(b.hx,b.hz)+3?null:dist(e.x,e.z,b.din[0],b.din[1])<1?b.dout:b.din;   // on the ground floor, going out
 const onF=M.st.some(S=>S&&inStrip(S,e.x,e.z));
 // just up a flight onto a floor (and staying up): step clear of its head first, not back over the stairwell
 if(onF){e._mfo=-1;e._mfoT=60}
 if(lv>0&&b===tb&&tl==lv&&!onF&&e._mfo!==lv&&Math.abs(fy-lv*M.fh)<.15){const i=(lv-1)&1,S=M.st[i];
  if(!(S&&e.x>S.x0-.6&&e.x<S.x1+.6&&e.z>S.z0-.6&&e.z<S.z1+.6)||(e._mfoT=(e._mfoT??60)-1)<0)e._mfo=lv;else{   // (a short while at most: a roof's stair hut may stand there)
  const s=Math.sign(S.t1-S.t0),to=(i?S.t0:S.t1)+(i?-s:s)*1.2,c=S.ax=='x'?(S.z0+S.z1)/2:(S.x0+S.x1)/2;return S.ax=='x'?[to,c]:[c,to]}}
 if(lv==tl&&Math.abs(fy-tl*M.fh)<(onF?.03:.15))return null;   // (at the top of a flight: off it first)
 const up=(b===tb?tfy:0)>fy;
 // on a flight already: on to its far end
 for(let i=0;i<2;i++){const S=M.st[i];if(!S||!inStrip(S,e.x,e.z)||Math.abs(fy-lv*M.fh)<.03)continue;const c=S.ax=='x'?(S.z0+S.z1)/2:(S.x0+S.x1)/2,goT=(up!=!!i)?S.t1+Math.sign(S.t1-S.t0)*1.2:S.t0-Math.sign(S.t1-S.t0)*1.2;return S.ax=='x'?[goT,c]:[c,goT]}
 // to the foot of the flight up (or the top of the flight down), then onto it
 const k=up?lv:lv-1,i=k&1,S=M.st[i];if(!S)return null;const c=S.ax=='x'?(S.z0+S.z1)/2:(S.x0+S.x1)/2,s=Math.sign(S.t1-S.t0),foot=i?S.t1:S.t0,head=i?S.t0:S.t1,
  from=up?foot-(i?-s:s)*.9:head+(i?-s:s)*.9,to=up?head+(i?-s:s)*1.2:foot-(i?-s:s)*1.2,p=S.ax=='x'?[from,c]:[c,from],q=S.ax=='x'?[to,c]:[c,to];
 const al=S.ax=='x'?e.x:e.z,cr=S.ax=='x'?e.z:e.x;   // past the foot (head) already, in line with the flight: on up it
 return inStrip(S,e.x,e.z)||dist(e.x,e.z,p[0],p[1])<.7||((al-from)*Math.sign(to-from)>-.1&&Math.abs(cr-c)<(S.ax=='x'?S.z1-S.z0:S.x1-S.x0)*.35)?q:p}
/* rooms and doors, for whoever walks after a target (the zombies): every walled place you can walk into is a region (a house,
   a shop, a hollow shed, barracks or tent, a schoolyard, a school block's floor, a classroom) with the doors out of it; the
   space outside all of them is ZNAV.O. Built on first use, once the world is laid out. */
const ZNAV={R:null,O:{adj:[]},G:new Map(),C:40};
const navK=(i,j)=>i*4096+j;
function navAt(x,z,fy){const L=ZNAV.G.get(navK(Math.floor(x/ZNAV.C),Math.floor(z/ZNAV.C)));if(!L)return null;let best=null;
 for(const r of L)if(!r.obs&&x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1&&Math.abs(fy-r.fy)<1&&(!best||r.area<best.area))best=r;return best}
function navBuild(){const R=[];ZNAV.R=R;
 const add=(o,fy,dr)=>{const r={x0:o.x-o.hx,x1:o.x+o.hx,z0:o.z-o.hz,z1:o.z+o.hz,fy,area:o.hx*o.hz,dr,adj:[]};R.push(r);return r};
 for(const b of blds)add(b,0,[b.mf?[b.din,b.dout]:[b.W(0,-b.d/2+1.1),b.W(0,-b.d/2-1.4)]]);
 for(const o of SHELLS)if(o.segs&&o.doors&&o.doors.length)add(o,0,o.doors.map(d=>{const ax=d.s[0]=='x',sg=d.s[1]=='+'?1:-1,h=ax?o.hx:o.hz,ins=Math.min(1.1,h*.6),m=(ax?o.z:o.x)+d.o;
  return ax?[[o.x+sg*(h-ins),m],[o.x+sg*(h+1.4),m]]:[[m,o.z+sg*(h-ins)],[m,o.z+sg*(h+1.4)]]}));
 for(const sc of SCHOOLS){const W=sc.W;
  add(sc.lot,0,[[W(sc.LU/2,sc.N0+1.2),W(sc.LU/2,sc.N0-1.4)]]);
  add(sc,0,[6.5,15.2,23.9,32.6,41.3].map(u=>[W(u,sc.F0+1.2),W(u,sc.F0-1.4)]));   // the open veranda, between its columns
  for(let fl=0;fl<sc.nf;fl++){if(fl)add(sc,fl*sc.fh,[]);
   sc.rooms.forEach(([r0,r1],i)=>{const[d0,d1]=sc.doors[i],u=(d0+d1)/2;add(sc.box(r0,r1,sc.CW,sc.F1),fl*sc.fh,[[W(u,sc.CW+1.1),W(u,sc.CW-1.3)]])})}}
 // the stairs of the multi-floor buildings, on each floor: the hole over the flight arriving and the flight leaving it, to be walked round
 for(const B of MFB){for(const o of B.obsR||[])R.push({x0:o.x-o.hx,x1:o.x+o.hx,z0:o.z-o.hz,z1:o.z+o.hz,fy:o.fy,area:o.hx*o.hz,obs:1,adj:[]});   // the tanks and the stair hut on a roof
  const M=B.mf,top=mfTop(B);for(let k=0;k<=top;k++)for(const i of[k>0?(k-1)&1:-1,k<top?k&1:-1]){const S=i<0?null:M.st[i];
  if(S)R.push({x0:S.x0,x1:S.x1,z0:S.z0,z1:S.z1,fy:k*M.fh,area:(S.x1-S.x0)*(S.z1-S.z0)/4,obs:1,adj:[]})}}
 for(const r of R)for(let i=Math.floor(r.x0/ZNAV.C);i<=Math.floor(r.x1/ZNAV.C);i++)for(let j=Math.floor(r.z0/ZNAV.C);j<=Math.floor(r.z1/ZNAV.C);j++){const k=navK(i,j);if(!ZNAV.G.has(k))ZNAV.G.set(k,[]);ZNAV.G.get(k).push(r)}
 for(const r of R)if(r.dr)for(const[a,b]of r.dr){const t=navAt(b[0],b[1],r.fy)||ZNAV.O;r.adj.push({to:t,a,b});t.adj.push({to:r,a:b,b:a})}}
// the region one should go to next from R0 on the way to R1, or null
function navNext(R0,R1){const prev=new Map([[R0,null]]),q=[R0];
 for(let i=0;i<q.length;i++){const n=q[i];if(n===R1){let c=n;while(prev.get(c)!==R0)c=prev.get(c);return c}for(const e of n.adj)if(!prev.has(e.to)){prev.set(e.to,n);q.push(e.to)}}return null}
const navOff=f=>f>.3&&Math.abs(f-Math.round(f/3.4)*3.4)>.3;   // halfway up a flight: the stairs (mfNav) lead
// does the segment p-q cross region r's rect grown by m
function navHit(px,pz,qx,qz,r,m){let t0=0,t1=1;const dx=qx-px,dz=qz-pz;
 for(const[p,d,lo,hi]of[[px,dx,r.x0-m,r.x1+m],[pz,dz,r.z0-m,r.z1+m]]){if(Math.abs(d)<1e-9){if(p<=lo||p>=hi)return false;continue}
  let a=(lo-p)/d,b=(hi-p)/d;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>=t1)return false}return t0}
const navIn=(r,x,z)=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1,navGrow=(r,x,z,m)=>x>r.x0-m&&x<r.x1+m&&z>r.z0-m&&z<r.z1+m;
// round the walled place in the way between e and w (one at a time: the nearest), by its corners; w itself if none is
function navRound(e,w,fy,R0){const x0=Math.min(e.x,w[0]),x1=Math.max(e.x,w[0]),z0=Math.min(e.z,w[1]),z1=Math.max(e.z,w[1]),C=ZNAV.C;let X=null,bt=2;
 for(let i=Math.floor(x0/C);i<=Math.floor(x1/C);i++)for(let j=Math.floor(z0/C);j<=Math.floor(z1/C);j++){const L=ZNAV.G.get(navK(i,j));if(L)for(const r of L){
  if(r===R0||Math.abs(r.fy-fy)>=1||(R0!==ZNAV.O&&r.area>=R0.area)||navIn(r,e.x,e.z)||navIn(r,w[0],w[1]))continue;
  if(r.obs&&navGrow(r,e.x,e.z,1.6)&&navGrow(r,w[0],w[1],1.6))continue;const t=navHit(e.x,e.z,w[0],w[1],r,.3);if(t!==false&&t<bt){bt=t;X=r}}}
 if(!X)return w;const m=1,K=[[X.x0-m,X.z0-m],[X.x1+m,X.z0-m],[X.x1+m,X.z1+m],[X.x0-m,X.z1+m]],vis=(p,q,m=.3)=>navHit(p[0],p[1],q[0],q[1],X,m)===false,E=[e.x,e.z];
 const inR=c=>R0===ZNAV.O||(c[0]>R0.x0+.4&&c[0]<R0.x1-.4&&c[1]>R0.z0+.4&&c[1]<R0.z1-.4);   // not out through the walls of the room it is in
 let best=w,bc=1e9;for(let i=0;i<4;i++){const c=K[i],d=dist(e.x,e.z,c[0],c[1]);if(d<.8||!inR(c)||!vis(E,c,.05))continue;
  let k=vis(c,w)?dist(c[0],c[1],w[0],w[1]):1e9;for(const j of[(i+1)&3,(i+3)&3])if(inR(K[j])&&vis(K[j],w))k=Math.min(k,dist(c[0],c[1],K[j][0],K[j][1])+dist(K[j][0],K[j][1],w[0],w[1]));
  if(d+k<bc){bc=d+k;best=c}}
 return best}
// a waypoint for e on its way to (gx,gz) at height gfy: the door out of its room and through it, round any walled place in the
// way; null to go straight at it
function regNav(e,gx,gz,gfy){if(!ZNAV.R)navBuild();const fy=e.fy||0;if(navOff(fy)||navOff(gfy))return null;
 if(e._nb){if(dist(e.x,e.z,e._nb[0],e._nb[1])<.5||--e._nbT<=0)e._nb=null;else return e._nb}   // through a doorway: all the way
 const R0=navAt(e.x,e.z,fy)||ZNAV.O,R1=navAt(gx,gz,gfy)||ZNAV.O;let w=null;
 if(R0===R1)e._nv=null;
 else{let c=e._nv;if(!c||c.R0!==R0||c.R1!==R1){const nx=navNext(R0,R1);let ed=null,bc=1e9;
   if(nx)for(const q of R0.adj)if(q.to===nx){const k=dist(e.x,e.z,q.a[0],q.a[1])+dist(q.b[0],q.b[1],gx,gz);if(k<bc){bc=k;ed=q}}c=e._nv={R0,R1,ed}}
  if(c.ed){const{a,b}=c.ed,vx=b[0]-a[0],vz=b[1]-a[1],L2=vx*vx+vz*vz,wx=e.x-a[0],wz=e.z-a[1],t=(wx*vx+wz*vz)/L2,lat=Math.abs(wx*vz-wz*vx)/Math.sqrt(L2);
   w=wx*wx+wz*wz<.5||(t>0&&t<1.3&&lat<.6)?b:a;if(w===b){e._nb=b;e._nbT=150}}}
 const g=w||[gx,gz],r=navRound(e,g,fy,R0);return r===g?w:r}
/* green zone (safe zone): no fighting, no zombies or wild animals inside */
const SZ={x:330,z:326,r:65,name:'Vùng Xanh'};
const inSafe=(x,z,m=0)=>dist(x,z,SZ.x,SZ.z)<SZ.r+m;
/* famous Vietnamese landmarks on the open land (filled in just before the height grid; colliders in buildLmObjs, meshes in p3g.js).
   Each has a local frame: u across, v toward the road it faces; world x=X+u*c+v*s, z=Z-u*s+v*c (c,s: cos,sin of its turn) */
const LMK=[],LMD=[],HOMES=[];
// a private house's lot (fence included), m metres of margin
const homeAt=(x,z,m=0)=>{for(const H of HOMES)if(Math.abs(x-H.x)<H.lhx+m&&Math.abs(z-H.z)<H.lhz+m)return H;return null};
const lmL=(L,x,z)=>{const dx=x-L.x,dz=z-L.z;return[dx*L.c-dz*L.s,dx*L.s+dz*L.c]};
const inLmk=(x,z,m=0)=>LMK.find(L=>dist(x,z,L.x,L.z)<L.r+m)||null;
// the mountains of the Golden Bridge (Bà Nà): a shoulder under each end of the deck with a flat landing, steep towards the valley under the
// bridge, and rocky peaks behind and to the sides; they sink away near the river behind and the road in front. Height above the site's ground
const CVPK=[[54,-32,46,48],[16,-30,26,28],[94,-4,40,42],[-68,26,26,32],[-26,-20,16,18],[34,-64,30,30],[72,42,18,24],[-40,56,14,20]];
function cvMtn(L,u,v,x,z){const dy=L.dy;let m=0,p=0;
 for(const sd of[-1,1]){const du=sd*u-31,ex=du<0?-du:du*.5,ez=v>0?v*.9:-v*.35,e=Math.hypot(ex,ez);m=Math.max(m,(dy-.15)*(1-smooth(6,6+dy*1.6,e)))}
 for(const[pu,pv,H,r]of CVPK){const e=dist(u,v,pu,pv);if(e<r)p=Math.max(p,H*(1-smooth(0,r,e))**1.2*(.78+.44*vnoise(x,z,21)))}if(p>3)p+=(vnoise(x+300,z,7)-.5)*Math.min(5,p*.25)+Math.abs(vnoise(x,z+300,15)-.5)*Math.min(8,p*.3);
 const re=riverE(x,z),rd=roadD(x,z);return Math.max(m*smooth(6,22,re),p*smooth(10,48,re))*smooth(13,46,rd)}
const lmMtnH=(x,z)=>{for(const L of LMK)if(L.cv&&dist(x,z,L.x,L.z)<140){const[u,v]=lmL(L,x,z);return cvMtn(L,u,v,x,z)}return 0};
// raised walkways (Thê Húc and the Golden Bridge): their height, or -1e9 off them
function lmDeck(x,z){for(const D of LMD){if(x<D.x0||x>D.x1||z<D.z0||z>D.z1)continue;const[u,v]=lmL(D.L,x,z),y=D.f(u,v);if(y>-1e8)return y}return -1e9}
function safePush(e,m=1){const dx=e.x-SZ.x,dz=e.z-SZ.z,d=Math.hypot(dx,dz),R_=SZ.r+m;if(d>=R_)return false;const k=d>.01?R_/d:0;if(k){e.x=SZ.x+dx*k;e.z=SZ.z+dz*k}else e.x=SZ.x+R_;return true}
{const rt=rng(SEED+99),rtw=rng(SEED+515),shuf=a=>{for(let i=a.length-1;i>0;i--){const j=rt()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
 for(let i=0;i<23;i++)rt();   // (the draws that used to pick the towns, so every building stays as it was)
 // the towns stand along straight stretches of the road plan (p2r.js)
 for(const[ax,road,a,name,nw]of[[0,300,78,'Phố Hoa Sữa'],[0,900,978,'Thị trấn Bến Đò'],[0,900,78,'Xóm Cầu Tre'],[0,600,978,'Phố Chợ Cũ'],[0,1500,678,'Phố Cầu Mới',1],[1,1500,378,'Thị trấn Cửa Biển',1],[1,1500,78,'Làng Chài',1]]){
  const D=32,b=a+144,r=ax==0?{x0:a,x1:b,z0:road-D,z1:road+D}:{x0:road-D,x1:road+D,z0:a,z1:b};towns.push(Object.assign(r,{ax,road,a,b,name,bl:[]},nw?{nw}:{}))}
 const SPEC=['shop','clinic','police','garage'];
 for(const t of towns){const sp=shuf(SPEC.slice()).slice(0,3);
  for(const side of[-1,1]){let u=t.a+5;const list=[],mine=side<0?sp.splice(0,1+(rt()<.5?1:0)):sp.splice(0),ks=shuf(mine.concat(['house','house'],side<0||rtw()<.55?['tower']:['tower','tower']));
   for(let i=0;;i++){const k=ks[i]||'house',big=k!='house',w=k=='tower'?16:big?15:9+(rt()*2|0),d=k=='tower'?13:big?12:8;if(u+w>t.b-4)break;list.push({k,w,d,u:u+w/2});u+=w+3+rt()*5}
   for(const q of list)blds.push(mkBld(t,side,q,rt))}
  for(const s of[-1,1])for(let i=0;i<2;i++){const u=t.a+20+rt()*(t.b-t.a-40),x=t.ax==0?u:t.road+s*10.6,z=t.ax==0?t.road+s*10.6:u,m=CARM[rt()*5|0];
   const o={t:'wreck',m,r:2,max:1,sc:1,x,z,ry:(t.ax==0?Math.PI/2:0)+(rt()<.5?Math.PI:0)+(rt()-.5)*.2,hp:1,gone:0,y:0};o.i=take(m);objs.push(o)}}
 for(const[tn,nm]of[['Phố Hoa Sữa','TRƯỜNG THCS HOA SỮA'],['Phố Cầu Mới','TRƯỜNG TIỂU HỌC CẦU MỚI'],['Thị trấn Cửa Biển','TRƯỜNG THPT CỬA BIỂN']]){const t=towns.find(q=>q.name==tn);if(t)SCHOOLS.push(mkSchool(t,nm))}
}
for(let k=0;k<40&&yards.length<4;k++){const x=80+r0()*(OLD-160),z=80+r0()*(OLD-160);if(roadD(x,z)<45||stAll.some(s=>dist(x,z,s.x,s.z)<90)||yards.some(y=>dist(x,z,y.x,y.z)<250)||dist(x,z,RD,RD)<120||inTown(x,z,45)||inRing(x,z,40))continue;yards.push({x,z})}
for(let k=0;k<40;k++){const x=40+r0()*(OLD-80),z=40+r0()*(OLD-80),r=8+r0()*8;if(roadD(x,z)<r+18||stAll.some(s=>dist(x,z,s.x,s.z)<r+50)||yards.some(y=>dist(x,z,y.x,y.z)<r+30)||ponds.some(p=>dist(x,z,p.x,p.z)<p.r+r+20)||inTown(x,z,r+12)||inRing(x,z,r+12))continue;ponds.push({t:'pond',x,z,r})}
yards.push({x:1050,z:1650,nw:1});
function mkBld(t,side,q,rt){
 const{k,w,d}=q,FH=3.4,H=k=='house'?3.2:k=='tower'?FH:4.3,dc=t.road+side*(13.2+d/2);let FL=0;
 const cx=t.ax==0?q.u:dc,cz=t.ax==0?dc:q.u;
 // local (u along road, n away from road) -> world
 const W=(u,n)=>t.ax==0?[cx+u,cz+n*side]:[cx+n*side,cz+u];
 const box=(u0,u1,n0,n1)=>{const[a,b]=W((u0+u1)/2,(n0+n1)/2),hu=(u1-u0)/2,hn=(n1-n0)/2;return t.ax==0?{x:a,z:b,hx:hu,hz:hn}:{x:a,z:b,hx:hn,hz:hu}};
 const th=.3,dg=k=='house'?1.8:3,hw=w/2,hd=d/2;
 const walls=[box(-hw,hw,hd-th,hd),box(-hw,-hw+th,-hd,hd),box(hw-th,hw,-hd,hd),box(-hw,-dg/2,-hd,-hd+th),box(dg/2,hw,-hd,-hd+th)];
 const yaw=dir=>{const v={f:[0,-1],b:[0,1],l:[-1,0],r:[1,0]}[dir],[x1,z1]=W(v[0],v[1]);return Math.atan2(x1-cx,z1-cz)};
 const L=a=>-hw+a,Rr=a=>hw-a,Bk=a=>hd-a,Fr=a=>-hd+a,f=[],c=[],fb=[];
 const F=(m,u,n,dir,sz,o={})=>{const fi=Object.assign({m,p:W(u,n),ry:yaw(dir),sz,fl:FL},o);f.push(fi);if(o.bx){const[a,e]=o.bx,lr=dir=='l'||dir=='r';fb.push(Object.assign(lr?box(u-e,u+e,n-a,n+a):box(u-a,u+a,n-e,n+e),{fi},FL?{fy:FL*FH}:{}))}};
 const K=(kind,m,u,n,dir,sz,r=.7,o)=>{const[x,z]=W(u,n),ct=Object.assign({t:'cont',ck:kind,x,z,r,max:1,hp:1,gone:0,y:0},FL?{fy:FL*FH}:{});c.push(ct);F(m,u,n,dir,sz,o);ct.fi=f[f.length-1]};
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
 else if(k=='tower')rt();   // (the draw the garage's car takes, so the buildings after it stay as they were)
 else{F('#lift',-1.2,.6,'r',4.6,{y:.15});F(CARM[rt()*5|0],-1.2,.6,'r',4.4,{col:2.2,y:.85});G('toolwall','toolwall',L(.45),1.5,'r',3,.8,.4);G('tools','workbench',Rr(.45),-.4,'l',2.4,.8,.4);
  G('fuel','fuelrack',Rr(.55),3.4,'l',1.9,.5,.3);G('parts','wallshelf',3.4,Bk(.55),'f',2.6,.5,.3,{tint:'#5a6470'});K('crate','crate_big',L(1),Bk(1),'f',1.3,.8);K('crate','crate_big',Rr(1),Fr(1.3),'f',1.3,.8);
  F('#tires',5.6,Bk(1.2),'f',1,{col:.45});F('#tires',L(.8),Fr(1),'f',1,{col:.45});F('barrel',L(1.9),Fr(.8),'f',1,{col:.5});F('keg',-4.6,Bk(.7),'f',.9,{col:.45})}
 // a tower block (16 x 13 m): the stairs climb along the back right corner (u 1..6.2, n 3.4..6.2, landings at both ends), the rest of
 // each floor is furnished by the building's kind
 let tw=null;
 if(k=='tower'){const sty=['apt','apt','office','hotel'][rt()*4|0],nf=5+(rt()*4|0);tw={sty,nf};
  // the lobby: the porter's counter, mailboxes, a sitting area, the lifts (drawn in p3h.js) on the back wall
  if(sty=='hotel'){   // a hotel's lobby: the front desk along the left wall (the key rack behind it), a coffee bar with little round tables
   // in the front left corner, a lounge of sofas round a coffee table in the front right, plants, a carpet from the door
   G('reception','frontdesk',-5.4,2.4,'r',4,.7,.45);F('#keyrack',L(.32),2.4,'r',2.4);G('locker','locker',L(.4),5.2,'r',1.6,.5);F('#bellcart',-3.4,5,'f',1,{bx:[.5,.3]});
   G('cafe','cafebar',L(.62),-3.6,'r',3,.6,.45);for(const n of[-4.8,-2.1])F('#cafetable',-4.2,n,'f',1,{bx:[.75,.75]});
   F('rug',4.6,-2.6,'f',3.2,{flat:1});F('couch',4.6,-5,'b',2.2,{col:.7});F('couch',4.6,-.3,'f',2.2,{col:.7});F('#ctable',4.6,-2.6,'f',1.4,{bx:[.7,.35]});
   F('couch',Rr(.9),-2.6,'l',1.1,{col:.5});F('#plant',Rr(.6),Fr(.6),'f',1.6,{bx:[.3,.3]});F('#plant',Rr(.6),1.6,'f',1.6,{bx:[.3,.3]});F('#plant',-1.9,Fr(.6),'f',1.4,{bx:[.3,.3]});
   F('lamp',L(.5),Fr(.5),'f',1.5);F('#runner',0,-3.2,'f',1.6,{y:.17})}
  else{
  G('reception','counter',-4.4,Fr(2.2),'f',3,.7,.4,{tint:'#d8cfc0'});F('couch',4.4,Fr(1.5),'b',2.2,{col:.7});F('couch',Rr(1),-1.6,'l',2.2,{col:.7});F('rug',4.4,-2.4,'f',2.2,{flat:1});
  F('lamp',Rr(.5),Fr(.5),'f',1.5);F('lamp',L(.5),Fr(.5),'f',1.5);G('locker','locker',L(.4),3.4,'r',1.6,.5);
  {const[x,z]=W(L(.35),.4);c.push({t:'cont',ck:'mailbox',x,z,r:.5,max:1,hp:1,gone:0,y:0});fb.push(box(L(.5),L(.2),-.9,1.7))}}
  for(FL=1;FL<=nf;FL++){
   if(FL==nf){K('crate','crate_big',-5.4,-3.6,'f',1.3,.8);continue}   // the roof: tanks and fans are drawn (and collide) in p3h.js
   const v=sty=='apt'?(FL&1):sty=='office'?2+(FL%3==0?1:0):4;
   if(v<2){   // a flat: bedroom at the back left, living room in front, kitchen on the right
    F('#dbed',L(1.1),Bk(1.35),'f',1.6,{bx:[.8,1.05]});K('nightstand','#nightstand',L(2.25),Bk(.55),'f',.45,.3,{bx:[.23,.23]});G('wardrobe','wardrobe',L(.6),1.4,'r',1.4,.6,.3);
    K('fridge','fridge',-1.6,Bk(.6),'f',1.9,.5);G('kitchen','kitchen',4.4,Fr(.63),'b',2.7,.62,.3);F('#dtable',4.2,-2.4,'f',1.4,{bx:[.7,.45]});
    F('couch',L(.8),-2.6,'r',2,{col:.7});F('#tvstand',-3.4,-2.6,'l',1.2,{bx:[.6,.23]});F('rug',-5.5,-2.6,'f',1.8,{flat:1});if(v)F('lamp',L(.5),Fr(.5),'f',1.5)}
   else if(v<4){   // offices: desks in rows, a filing wall, the boss's safe on some floors
    for(const[u,n,i]of[[-5.6,-3.6,0],[-2.6,-3.6,1],[-5.6,-.8,2],[-2.6,-.8,3],[-5.6,2,4]])if(i==1||i==4)G('desk','desk',u,n,'f',1.6,.8,.4);else F('#desk',u,n,'f',1.6,{bx:[.8,.4]});
    G('locker','locker',Rr(.4),-3.4,'l',1.6,.5);G('goods','wallshelf',Rr(.55),-.6,'l',2.3,.5,.3,{tint:'#5a6470'});F('#chairs',3.6,Fr(.7),'b',3.3,{bx:[1.65,.25]});
    if(v==3)G('safe','safe',L(.6),Bk(.6),'f',.9,.8,.35);else F('lamp',L(.5),Bk(.5),'f',1.5)}
   else{   // hotel rooms: two beds, a wardrobe, a minibar
    F('#dbed',L(1.1),Bk(1.35),'f',1.6,{bx:[.8,1.05]});F('#dbed',-4,Bk(1.35),'f',1.6,{bx:[.8,1.05]});K('nightstand','#nightstand',L(2.5),Bk(.55),'f',.45,.3,{bx:[.23,.23]});
    G('wardrobe','wardrobe',L(.6),-.6,'r',1.4,.6,.3);K('fridge','fridge',-1.6,Bk(.5),'f',1.1,.4);F('couch',4.2,Fr(1.3),'b',2,{col:.7});F('rug',-4,1,'f',2,{flat:1});F('lamp',Rr(.5),Fr(.5),'f',1.5)}}
  FL=0}
 const b={k,x:cx,z:cz,hx:t.ax==0?hw:hd,hz:t.ax==0?hd:hw,w,d,H,side,ax:t.ax,town:t,walls,furn:f,conts:c,dg,lit:rt()<.5,tw,roof:['#a84a32','#6a4a3a','#4a5a6a','#8a3a2a','#3a5a4a'][rt()*5|0],wall:k=='house'?['#e8dcc4','#d8c8a8','#c8d0c0','#e4d0b8','#cfc2b0'][rt()*5|0]:tw?(tw.sty=='office'?'#aab6c2':tw.sty=='hotel'?'#ece2d2':['#e6d2b0','#d4dcd0','#e8cfc0','#d8d0e2'][tw.nf&3]):{shop:'#e6e0d4',clinic:'#f0f0ec',police:'#d4dae4',garage:'#a8a49c'}[k]};
 b.W=W;b.box=box;
 if(tw){b.TH=tw.nf*FH+1.4;b.mf={nf:tw.nf,fh:FH,roof:1,st:[mfStrip(W,t.ax,'u',1,6.2,3.4,4.8),mfStrip(W,t.ax,'u',1,6.2,4.8,6.2)]};b.din=W(0,-hd+1.2);b.dout=W(0,-hd-1.4);MFB.push(b)}
 for(const wl of walls)objs.push(Object.assign({t:'box',h:b.TH||H},wl,tw?{all:1}:{}));for(const wl of fb)objs.push(Object.assign({t:'box',fur:1,h:2},wl));for(const o of c){o.bld=b;objs.push(o)}
 for(const fu of f)if(fu.col)objs.push(Object.assign({t:'post',x:fu.p[0],z:fu.p[1],r:typeof fu.col=='number'&&fu.col>1?fu.col:.8,fi:fu},fu.fl?{fy:fu.fl*FH}:{}));
 return b}
/* a school at the end of a town, on the right of the road as you leave it: a walled schoolyard with a flagpole and a two-storey
   block at the back, four rooms a floor behind an open veranda (a balcony upstairs), the stairs in the hall at its left end.
   Local frame: u along the road from the lot's start, n away from the road's centre line */
function mkSchool(t,name){const side=1,U0=t.b+8,LU=52,N0=12,N1=46,road=t.road,ax=t.ax;
 const W=(u,n)=>ax==0?[U0+u,road+side*n]:[road+side*n,U0+u];
 const box=(u0,u1,n0,n1)=>{const[a,b]=W(u0,n0),[c,d]=W(u1,n1);return{x:(a+c)/2,z:(b+d)/2,hx:Math.abs(c-a)/2,hz:Math.abs(d-b)/2}};
 const fh=3.4,nf=2,TH=nf*fh+2.6,B0=4,B1=48,F0=33.5,F1=44,CW=36.2,th=.3;
 const sc=Object.assign(box(B0,B1,F0,F1),{lot:box(0,LU,N0,N1),k:'school',name,town:t,W,box,ax,side,U0,LU,N0,N1,fh,nf,TH,B0,B1,F0,F1,CW,shell:1,H:fh,sch:1,lit:[]});
 // the lot joins the town's area
 {const l=box(0,LU,N0-2,N1+2);t.x0=Math.min(t.x0,l.x-l.hx);t.x1=Math.max(t.x1,l.x+l.hx);t.z0=Math.min(t.z0,l.z-l.hz);t.z1=Math.max(t.z1,l.z+l.hz)}
 const wall=(u0,u1,n0,n1,o={})=>{const w=Object.assign({t:'box',h:TH,all:1},box(u0,u1,n0,n1),o);objs.push(w);return w};
 sc.walls=[wall(B0,B1,F1-th,F1),wall(B0,B0+th,F0,F1),wall(B1-th,B1,F0,F1)];
 // the classrooms' front wall, a door into each; partitions between the rooms (the hall at the left end is open to the veranda)
 const rooms=[[11,21],[21,31],[31,41],[41,B1-th]];sc.rooms=rooms;sc.doors=[];
 for(const[r0,r1]of rooms){const d0=r0+1.2,d1=d0+1.4;sc.doors.push([d0,d1]);sc.walls.push(wall(r0,d0,CW-.12,CW+.12),wall(d1,r1,CW-.12,CW+.12))}
 for(const u of[11,21,31,41])sc.walls.push(wall(u-.12,u+.12,CW,F1-th));
 // the veranda's columns
 sc.cols=[];for(let u=B0+.3;u<=B1-.2;u+=(B1-B0-.5)/10){const[x,z]=W(u,F0+.25);sc.cols.push([x,z]);objs.push({t:'post',x,z,r:.22,all:1})}
 // the stairs: in the hall, climbing away from the veranda
 sc.mf={nf,fh,roof:0,st:[mfStrip(W,ax,'n',37,42.3,5.2,6.8),null]};
 {const[x,z]=W(8,F0-1.4),[x2,z2]=W(8,F0+1.2);sc.dout=[x,z];sc.din=[x2,z2]}
 // furniture: each storey's rooms; f = boxes drawn and collided at that floor, c = loot
 sc.f=[];const r=rng(SEED+7100+U0|0),fbox=(fl,u0,u1,n0,n1,h,kind)=>{const o=Object.assign({t:'box',fur:1,h,fy:fl*fh},box(u0,u1,n0,n1));objs.push(o);sc.f.push({fl,u0,u1,n0,n1,h,kind});return o},
  cont=(fl,ck,u,n,rad=.5)=>{const[x,z]=W(u,n);const o={t:'cont',ck,x,z,r:rad,max:1,hp:1,gone:0,y:0,fy:fl*fh,bld:sc};objs.push(o);return o};
 for(let fl=0;fl<nf;fl++){
  for(let ri=0;ri<3;ri++){const[r0,r1]=rooms[ri];
   // the board on the room's left wall, the teacher's platform and desk in front of it, the pupils' desks in rows facing it
   fbox(fl,r0+.15,r0+1.5,37.2,42.8,.2,'stage');fbox(fl,r0+.5,r0+1.2,39.2,40.6,.8,'tdesk');cont(fl,'tdesk',r0+.85,39.9,.55);
   const sd=[];for(let row=0;row<4;row++)for(let col=0;col<3;col++){const u=r0+2.9+row*1.65,n=37.6+col*2.15;fbox(fl,u-.25,u+.25,n-.6,n+.6,.75,'sdesk');sd.push([u,n])}
   for(const i of[r()*12|0,r()*12|0]){const[u,n]=sd[i];cont(fl,'sdesk',u,n,.45)}
   fbox(fl,r1-.75,r1-.25,F1-1.5,F1-.35,1.8,'cab');cont(fl,'slocker',r1-.5,F1-.9,.5)}
  const[r0,r1]=rooms[3];
  if(fl==0){   // the staff room: a long table, the head's desk, filing cabinets and the first-aid cupboard
   fbox(fl,r0+1.6,r1-1.4,39.4,40.8,.78,'table');fbox(fl,r1-1.6,r1-.4,42.2,43.4,.8,'hdesk');cont(fl,'pdesk',r1-1,42.8,.6);
   for(const u of[r0+.8,r0+1.6])fbox(fl,u-.35,u+.35,F1-.95,F1-.35,1.5,'file');cont(fl,'scab',r0+1.2,F1-.65,.6);
   fbox(fl,r0+.4,r0+.9,37.2,38.4,1.7,'medcab');cont(fl,'medcab',r0+.65,37.8,.5)}
  else{   // the library: shelves along the walls, a reading table
   for(const n of[37.6,39.6,41.6])fbox(fl,r0+.35,r0+.85,n-.85,n+.85,2,'books');for(const n of[38.6,41.6])cont(fl,'books',r0+.6,n,.55);
   fbox(fl,r1-.85,r1-.35,37.6,43,2,'books');cont(fl,'books',r1-.6,40.3,.55);fbox(fl,r0+2.6,r1-1.9,39.2,41.4,.78,'table')}
  // the hall: a notice board and a bench; upstairs the railings round the stairwell are drawn in p3h.js
  if(fl==0)fbox(fl,B0+.5,B0+1.1,38,41,.45,'bench')}
 // the schoolyard: a fence with a gate on the road side, the flagpole, trees in round planters, the bicycle shed, benches
 const fence=(u0,u1,n0,n1)=>objs.push(Object.assign({t:'box',h:1.7},box(u0,u1,n0,n1)));
 fence(0,LU/2-3,N0,N0+.25);fence(LU/2+3,LU,N0,N0+.25);fence(0,.25,N0,N1);fence(LU-.25,LU,N0,N1);fence(0,LU,N1-.25,N1);
 {const[x,z]=W(LU/2,25);sc.flag=[x,z];objs.push({t:'post',x,z,r:.5})}
 sc.trees=[[10,19],[42,19],[10,28],[42,28]].map(([u,n])=>{const[x,z]=W(u,n);objs.push({t:'post',x,z,r:1});return[x,z]});
 sc.shed=box(1,3.6,14,28);objs.push(Object.assign({t:'box',h:1.2,fur:1},box(1.3,2.2,15,27)));
 sc.benches=[[18,30],[34,30]].map(([u,n])=>{objs.push(Object.assign({t:'box',fur:1,h:.5},box(u-1,u+1,n-.25,n+.25)));return W(u,n)});
 SHELLS.push(sc);MFB.push(sc);return sc}
/* rivers: a main river crossing the south from the west edge to the sea, and a branch from the north */
const RIVERS=[{w:14,pts:[[-140,1350],[-60,1350],[150,1300],[330,1390],[520,1330],[700,1290],[880,1370],[1060,1410],[1250,1340],[1420,1300],[1560,1350],[1700,1380],[1900,1395]]},
 {w:9,pts:[[1370,-140],[1370,-60],[1330,150],[1410,330],[1350,520],[1300,700],[1390,880],[1450,1060],[1435,1200],[1420,1300]]}];
const RSEG=[],RB=60,RBO=200,RBN=Math.ceil((WS+2*RBO)/RB),RBK=Array.from({length:RBN*RBN},()=>[]);
for(const rv of RIVERS){const P=rv.pts,out=[];rv.line=out;
 for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)],n=Math.ceil(dist(...p1,...p2)/8);
  for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=(a,b,c,d)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);out.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])])}}
 out.push(P[P.length-1]);
 for(let i=0;i<out.length-1;i++){const[ax,az]=out[i],[bx,bz]=out[i+1],w=rv.w+Math.max(0,(ax-1560)*.12),sg={ax,az,bx,bz,w},m=w+40;RSEG.push(sg);
  for(let j=Math.floor((Math.min(az,bz)-m+RBO)/RB);j<=Math.floor((Math.max(az,bz)+m+RBO)/RB);j++)for(let i2=Math.floor((Math.min(ax,bx)-m+RBO)/RB);i2<=Math.floor((Math.max(ax,bx)+m+RBO)/RB);i2++)if(i2>=0&&j>=0&&i2<RBN&&j<RBN)RBK[j*RBN+i2].push(sg)}}
// signed distance to the nearest river bank (negative = in the river)
function riverE(x,z){const i=Math.floor((x+RBO)/RB),j=Math.floor((z+RBO)/RB);if(i<0||j<0||i>=RBN||j>=RBN)return 99;let e=99;
 for(const s of RBK[j*RBN+i]){const dx=s.bx-s.ax,dz=s.bz-s.az,t=clamp(((x-s.ax)*dx+(z-s.az)*dz)/(dx*dx+dz*dz),0,1),d=Math.hypot(x-s.ax-dx*t,z-s.az-dz*t)-s.w;if(d<e)e=d}return e}
const isNew=(x,z)=>x>OLD+5||z>OLD+5;
// the wooden pier at the end of the road z=900
const PIER={z:900,x0:roadEnd(900)-4,x1:coastX(900)+60,hw:3.2,y:.55};
// the sea port on the south-east coast (a concrete apron that juts into the sea) and the military base beside it
const PORT={x0:1522,x1:1720,z0:1590,z1:1770,y:.6},BASE={x0:1300,x1:1480,z0:1592,z1:1768,y:.12,gz:1680};
// an old wooden coaster sunk off the east coast, about 5 m down
const WRK={x:coastX(1150)+50,z:1150,a:.7};
const inPort=(x,z,m=0)=>x>PORT.x0-m&&x<PORT.x1+m&&z>PORT.z0-m&&z<PORT.z1+m;
const inBase=(x,z,m=0)=>x>BASE.x0-m&&x<BASE.x1+m&&z>BASE.z0-m&&z<BASE.z1+m;
// the mine in the south-west corner: a gravel yard below a cluster of steep limestone peaks, with a tunnel into the biggest one.
// The peaks are only a mesh (p3f.js): the ground under them stays flat and a ring of posts keeps everyone out
const MINE={x0:36,x1:264,z0:1536,z1:1764,y:.12,gz:1680};
const inMine=(x,z,m=0)=>x>MINE.x0-m&&x<MINE.x1+m&&z>MINE.z0-m&&z<MINE.z1+m;
const HPK=[{x:100,z:1680,rx:62,rz:72,h:34},{x:62,z:1608,rx:30,rz:34,h:22},{x:150,z:1740,rx:32,rz:26,h:18},{x:58,z:1744,rx:26,rz:24,h:24}];
// the tunnel on a 2 m grid: 1 = the open cutting at the mouth, otherwise the height of the roof over that cell
const TUN=new Map(),TROOMS=[[156,166,1676,1684,1],[114,156,1676,1684,4.4],[82,114,1664,1698,6],[128,136,1684,1712,4],[98,106,1638,1664,4]];
for(const[x0,x1,z0,z1,k]of TROOMS)for(let j=z0/2;j<z1/2;j++)for(let i=x0/2;i<x1/2;i++)TUN.set(j*1000+i,k);
const tunK=(x,z)=>TUN.get(Math.floor(z/2)*1000+Math.floor(x/2))||0,inTun=(x,z)=>tunK(x,z)>1;
// height of the rock above the yard (0 off the peaks); over the tunnel it always leaves room for the roof
function hillH(x,z){if(x<24||x>190||z<1568||z>1774)return 0;const n=vnoise(x*1.3+300,z*1.3,26)-.5;let h=0;
 for(const p of HPK){const dx=(x-p.x)/p.rx,dz=(z-p.z)/p.rz,r=Math.sqrt(dx*dx+dz*dz)+n*.2;if(r<1){const t=1-r;h=Math.max(h,p.h*(.62*smooth(0,.1,t)+.38*smooth(.1,.9,t)))}}
 if(h>0)h*=.86+vnoise(x,z+500,9)*.28;
 for(const dx of[-2,0,2])for(const dz of[-2,0,2]){const k=tunK(x+dx,z+dz);if(k>1)h=Math.max(h,k+1.8)}
 return h}
const inHill=(x,z)=>hillH(x,z)>.8&&!tunK(x,z);
const onPier=(x,z)=>Math.abs(z-PIER.z)<PIER.hw&&x>PIER.x0&&x<PIER.x1;
// bridges: every straight stretch where a road runs over a river (the plan crosses the rivers only on north-south or east-west stretches).
// Arched BH m high in the middle so boats pass underneath
const bridges=[],BH=4,BRL=14;
for(const rd of ROADS)for(let i=0;i<rd.pts.length-1;i++){const[ax,az]=rd.pts[i],[bx,bz]=rd.pts[i+1],v=Math.abs(ax-bx)<.01?1:Math.abs(az-bz)<.01?0:-1;if(v<0)continue;
 const c=v?ax:az,u0=Math.min(v?az:ax,v?bz:bx),u1=Math.max(v?az:ax,v?bz:bx);let a=null;
 for(let u=u0;u<=u1+2;u+=2){const wet=u<=u1&&riverE(v?c:u,v?u:c)<6;if(wet&&a==null)a=u;if(!wet&&a!=null){bridges.push({ax:v,c,a:a-6,b:u+4,rd});a=null}}}
function bridgeAt(x,z){for(const b of bridges){const u=b.ax?z:x,n=(b.ax?x:z)-b.c;if(n<10.4&&n>-10.4&&u>=b.a&&u<=b.b)return b}return null}
const bridgeY=(b,u)=>BH*Math.min(smooth(b.a,b.a+BRL,u),1-smooth(b.b-BRL,b.b,u));
// a little wider than the deck: the height grid blends the deck into the cells around it
const bridgeZone=(x,z)=>bridges.some(b=>{const u=b.ax?z:x,n=(b.ax?x:z)-b.c;return n<13&&n>-13&&u>=b.a-3&&u<=b.b+3});
const deep=(x,z,d=.75)=>hAt(x,z)<WL-d;
/* heights: walk=true gives the height people and cars stand on (bridges and the pier count), false the bare ground */
function rawH(x,z,walk=true){
 const h0=(vnoise(x+1000,z,130)-.5)*7.5+(vnoise(x,z+777,46)-.5)*2.4;
 // the noise's hollows level out into low meadows just above the water instead of dipping under it (only the ponds,
 // rivers and the sea hold water): matches h0 above .6, eases down to .15 below it
 let h=h0>=.6?h0:.15+.45*Math.exp((h0-.6)/.45);
 const nw=smooth(OLD+5,OLD+50,Math.max(x,z));if(nw>0)h=lerp(h,1+(h0+5)*.32,nw);   // new lands: rolling, never below the water
 h*=smooth(11,44,roadD(x,z));
 for(const g of RINGS){const d=dist(x,z,g.x,g.z);if(d<g.r+30)h*=smooth(g.r,g.r+30,d)}
 for(const s of stations){const k=Math.max(Math.abs(x-s.x)-27,Math.abs(z-s.z)-22,0);if(k<16)h*=smooth(0,16,k)}
 {const k=Math.max(Math.abs(x-331)-22,Math.abs(z-365)-10,0);if(k<10)h*=smooth(0,10,k)}   // the green zone's car showroom
 {const k=Math.max(Math.abs(x-371)-10,Math.abs(z-335)-20,0);if(k<10)h*=smooth(0,10,k)}   // and its arms shop and boutique, east of the concrete
 for(const y of yards){const d=dist(x,z,y.x,y.z);if(d<34)h=lerp(h,.2,1-smooth(18,34,d))}
 for(const t of towns){const k=rectD(x,z,t);if(k<16)h*=smooth(0,16,k)}
 for(const p of ponds){const d=dist(x,z,p.x,p.z);if(d<p.r+12)h=lerp(h,-1.7,1-smooth(p.r-2,p.r+10,d))}
 for(const H of HOMES){const k=Math.max(Math.abs(x-H.x)-H.lhx,Math.abs(z-H.z)-H.lhz,0);if(k<16)h=lerp(H.h,h,smooth(0,16,k))}   // a house's lot is levelled
 for(const L of LMK){const d=dist(x,z,L.x,L.z);if(d>(L.cv?140:L.r+46))continue;
  if(L.k!='hoguom'&&d<L.r+20)h=lerp(h,L.h,1-smooth(L.r,L.r+18,d));
  for(const I of L.isl){const e=dist(x,z,I.x,I.z);if(e<I.r+3)h=Math.max(h,lerp(-1.7,I.top,1-smooth(I.r-1.5,I.r+3,e)))}
  if(L.pads.length||L.cv){const[u,v]=lmL(L,x,z);
   for(const[u0,u1,v0,v1,dh]of L.pads){const k=Math.max(u0-u,u-u1,v0-v,v-v1);if(k<2)h=Math.max(h,L.h+dh*(1-smooth(0,2,k)))}
   if(L.cv)h=Math.max(h,L.h+cvMtn(L,u,v,x,z))}}
 if(x>OLD){const s=x-coastX(z);if(s>-48){h=lerp(h,.35,smooth(-48,-14,s));if(s>-14)h=Math.min(h,.35-(s+14)*.05-Math.max(0,s)*.06);h=Math.max(h,-8)}}
 {const k=Math.max(BASE.x0-x,x-BASE.x1,BASE.z0-z,z-BASE.z1,0);if(k<22)h=lerp(BASE.y,h,smooth(0,22,k))}
 {const k=Math.max(MINE.x0-x,x-MINE.x1,MINE.z0-z,z-MINE.z1,0);if(k<22)h=lerp(MINE.y,h,smooth(0,22,k))}
 {const k=Math.max(PORT.x0-x,PORT.z0-z,z-PORT.z1,0);if(k<18&&x<coastX(z)-6)h=lerp(.45,h,smooth(0,18,k))}
 if(isNew(x,z)||x<0||z<0){const e=riverE(x,z);if(e<12)h=Math.min(h,e<-4?-2.9:e<0?lerp(-2.9,-.6,(e+4)/4):lerp(-.6,h+.01,smooth(0,12,e)))}
 const out=Math.max(-x,-z,z-WS);if(out>0&&!(out==-x&&riverE(x,z)<20)&&!(out==-z&&riverE(x,z)<20))h+=out*.14+vnoise(x,z,70)*out*.1;
 if(walk){h=Math.max(h,lmDeck(x,z));const b=bridgeAt(x,z);if(b)h=Math.max(h,bridgeY(b,b.ax?z:x));if(onPier(x,z))h=Math.max(h,PIER.y*smooth(PIER.x0,PIER.x0+5,x));if(inPort(x,z,1.5))h=Math.max(h,PORT.y)}
 return h}
{const D=[['hoguom','Hồ Gươm',468,480,46],['vanmieu','Văn Miếu',176,732,30],['cotco','Cột cờ Hà Nội',348,1196,14],['motcot','Chùa Một Cột',248,138,16],
  ['benthanh','Chợ Bến Thành',428,860,28],['ducba','Nhà thờ Đức Bà',786,726,26],['thienmu','Chùa Thiên Mụ',1200,790,16],['cauvang','Cầu Vàng',1304,1390,32],['thapcham','Tháp Bà Po Nagar',1068,1134,18]];
 const out=[];
 for(const[k,n,x,z,r]of D){let best=0,bd=1e9;for(let i=0;i<4;i++){const a=i*Math.PI/2,d=roadD(x+Math.sin(a)*(r+16),z+Math.cos(a)*(r+16));if(d<bd){bd=d;best=i}}
  const a=best*Math.PI/2,L={k,n,x,z,r,a,c:Math.round(Math.cos(a)),s:Math.round(Math.sin(a)),h:Math.max(rawH(x,z,false),.3),isl:[],pads:[]};out.push(L)}
 for(const L of out){const W=(u,v)=>[L.x+u*L.c+v*L.s,L.z-u*L.s+v*L.c];L.W=W;
  if(L.k=='hoguom'){L.h=.25;ponds.push({t:'pond',x:L.x,z:L.z,r:30,lake:1});
   for(const[u,v,r,top]of[[0,13.5,7.5,.55],[-4,-6,2.6,.45]]){const[x,z]=W(u,v);L.isl.push({x,z,r,top})}
   // Thê Húc: the red arched bridge from the shore out to Ngọc Sơn island
   LMD.push({L,f:(u,v)=>Math.abs(u)<1.25&&v>19.5&&v<38.5?L.h+.35+1.25*Math.sin(Math.PI*clamp((v-19.5)/19,0,1)):-1e9})}
  if(L.k=='cauvang'){L.cv=u=>7*(1-Math.min(1,(u/26)**2));L.dy=11;
   LMD.push({L,f:(u,v)=>Math.abs(u)<29&&Math.abs(v-L.cv(u))<1.75?L.h+L.dy:-1e9})}
  // Chùa Một Cột: the stairs (16 steps of .27 m from v 11.6 up to v 2.3) and the pavilion floor on the pillar
  if(L.k=='motcot')LMD.push({L,f:(u,v)=>Math.abs(u)<1.8&&Math.abs(v)<1.8?L.h+4.41:Math.abs(u)<1.1&&v>=1.8&&v<11.95?L.h+Math.min(4.41,.21+.27*clamp((11.6-v)/.62+.5,0,15.6)):-1e9})
  if(L.k=='thapcham')L.pads.push([-11,11,-9,6,1])}
 for(const D of LMD){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const u of[-30,30])for(const v of[-3,40]){const[x,z]=D.L.W(u,v);x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}Object.assign(D,{x0,x1,z0,z1})}
 LMK.push(...out)}
/* ---------- the five private houses for sale ($500,000 each): a one-storey house with a flat roof inside a barbed-wire fence.
   Stairs inside go up through a hatch onto the roof, where a machine gun sits in a ring of sandbags. Local frame: u across the
   lot, v from the back (-10) to the gate (+10), which faces the nearest road. The house: u -5..5, v -8..-1, the door in its front
   wall; the stairs along its left wall climb from v -1.6 to the hatch at v -7.2. Meshes in p6k.js */
{const SP=[[636,1180],[640,1148],[855,207],[859,175],[1501,1012]],FH=3.2,hs=[];
 SP.forEach(([x,z],id)=>{let best=0,bd=1e9;for(let i=0;i<4;i++){const a=i*Math.PI/2,d=roadD(x+Math.sin(a)*30,z+Math.cos(a)*30);if(d<bd){bd=d;best=i}}
  const a=best*Math.PI/2,c=Math.round(Math.cos(a)),sn=Math.round(Math.sin(a)),W=(u,v)=>[x+u*c+v*sn,z-u*sn+v*c];
  hs.push({id,x,z,a,c,s:sn,W,ax:c?0:1,lhx:c?12:10,lhz:c?10:12,h:Math.max(rawH(x,z,false),.3),fh:FH})});
 HOMES.push(...hs);
 for(const H of HOMES){const W=H.W,box=(u0,u1,v0,v1)=>{const[a,b]=W(u0,v0),[c,d]=W(u1,v1);return{x:(a+c)/2,z:(b+d)/2,hx:Math.abs(c-a)/2,hz:Math.abs(d-b)/2}};H.box=box;
  // the fence: posts and wire, 2.4 m; the gate (4.4 m) only lets its owner through
  const fence=(u0,u1,v0,v1)=>objs.push(Object.assign({t:'box',h:2.4,fen:1},box(u0,u1,v0,v1)));
  fence(-12,-2.2,9.85,10);fence(2.2,12,9.85,10);fence(-12,12,-10,-9.85);fence(-12,-11.85,-10,10);fence(11.85,12,-10,10);
  H.gate=Object.assign({t:'box',h:2.4,gate:H},box(-2.2,2.2,9.8,10.05));objs.push(H.gate);
  {const[gx,gz]=W(0,11.3);H.sign={t:'hgate',x:gx,z:gz,r:1.2,home:H};objs.push(H.sign)}
  // the house: walls with the door (hollow: they stop you on the ground floor; up on the roof the parapet keeps you in)
  const hb=box(-5,5,-8,-1),side=H.c==1?'z+':H.c==-1?'z-':H.s==1?'x+':'x-',[dx,dz]=W(1.1,-1);
  const ho=hollow(Object.assign(hb,{h:FH,t:.25,doors:[{s:side,o:side[0]=='x'?dz-hb.z:dx-hb.x,w:1.1,dh:2.2}]}));
  Object.assign(ho,{home:H,k:'home',H:FH,fg:[null]});H.b=ho;
  ho.mf={nf:1,fh:FH,roof:1,st:[mfStrip(W,H.ax,'n',-1.6,-7.2,-4.75,-3.65),null]};ho.din=W(1.1,-2.2);ho.dout=W(1.1,.4);MFB.push(ho);
  // the bedroom's partition (a doorway at u 1.4..2.4), furniture that stops you, the bed you can sleep in
  const fb=(u0,u1,v0,v1,h=1)=>objs.push(Object.assign({t:'box',fur:1,h},box(u0,u1,v0,v1)));
  fb(1.1,1.3,-8,-4.4,FH);fb(1.1,1.4,-4.5,-4.3,FH);fb(2.4,5,-4.5,-4.3,FH);
  fb(2.95,4.85,-7.85,-5.6,.6);fb(4.15,4.85,-5.5,-4.5,2);fb(2.35,2.95,-6,-5.85,FH);fb(2.8,2.95,-7.85,-6,FH);fb(1.45,1.95,-7.85,-7.5,1);fb(2.25,2.75,-7.85,-7.32,.9);fb(4.1,4.85,-4.28,-3.62,1.85);fb(-2.6,-.2,-7.85,-7,.8);fb(-2.1,-.7,-5.9,-5.1,.45);fb(4.25,4.85,-3.55,-1.15,.9);fb(2.2,3.4,-3.3,-2.3,.75);
  {const[bx,bz]=W(3.9,-6.7);H.bed={t:'hbed',x:bx,z:bz,r:1,home:H};objs.push(H.bed)}
  // the toilet (the game's toilet: relieve yourself) and the fridge, where an owner keeps things
  {const[wx,wz]=W(1.7,-7.2);objs.push({t:'wc',x:wx,z:wz,r:.3});const[fx_,fz_]=W(3.75,-3.95);H.fridge={t:'hfridge',x:fx_,z:fz_,r:.45,home:H};objs.push(H.fridge);const[sx_,sz_]=W(3.95,-2.7);H.stove={t:'hstove',x:sx_,z:sz_,r:.45,home:H};objs.push(H.stove)}
  // on the roof: the machine gun (manned from behind), the water tank
  {const[mx,mz]=W(1,-2.4);H.mg={t:'hmg',x:mx,z:mz,r:.9,fy:FH,home:H};objs.push(H.mg);objs.push({t:'post',x:mx,z:mz,r:.35,fy:FH});const[sx,sz]=W(1,-3.35);H.seat=[sx,sz];
   const[tx,tz]=W(3.4,-6.6);objs.push({t:'post',x:tx,z:tz,r:1,fy:FH})}}}
const HN=WS/2+1,HGR=new Float32Array(HN*HN);
for(let j=0;j<HN;j++)for(let i=0;i<HN;i++)HGR[j*HN+i]=rawH(i*2,j*2);
function hAt(x,z){if(x<0||z<0||x>WS||z>WS)return rawH(x,z);for(const D of LMD)if(x>D.x0&&x<D.x1&&z>D.z0&&z<D.z1&&lmDeck(x,z)>-1e8)return rawH(x,z);const X=x/2,Z=z/2,i=Math.min(HN-2,X|0),j=Math.min(HN-2,Z|0),fx=X-i,fz=Z-j,a=HGR[j*HN+i],b=HGR[j*HN+i+1],c=HGR[(j+1)*HN+i],d=HGR[(j+1)*HN+i+1];return a+(b-a)*fx+(c-a)*fz+(a-b-c+d)*fx*fz}
/* objects */
function plantObj(x,z,rr,stIn){
 const q=rr(),sc=.8+rr()*.55,ry=rr()*6.28,forest=vnoise(x+50,z-90,170);
 if(roadD(x,z)<11||stIn(x,z,6)||homeAt(x,z,5)||inYard(x,z,4)||inTown(x,z,3)||ponds.some(p=>dist(x,z,p.x,p.z)<p.r+3)||dist(x,z,RD+6,RD+60)<16||inLmk(x,z,6)||inRing(x,z,4))return;
 const dens=forest>.55?1:forest>.42?.45:.16;if(rr()>dens)return;
 let o;
 if(q<.64){const m=forest>.62&&rr()<.35?'pine_'+(rr()<.5?'orange':'yellow'):TREEM[rr()*4|0];o={t:'tree',m,r:(m[0]=='p'?2:1.15)*sc,max:5,sc:sc*(m[0]=='p'?.85:1)}}
 else if(q<.78){const m=ROCKM[rr()*5|0];o={t:'rock',m,r:(m=='rock_A'?1.1:m=='rock_E'?1.3:1)*sc,max:5,sc}}
 else if(q<.94){o={t:'bush',m:'bush',r:.8,max:1,sc}}
 else{if(roadD(x,z)>60)return;o={t:'wreck',m:CARM[rr()*5|0],r:2,max:1,sc:1}}
 if(inSafe(x,z,4))return;
 Object.assign(o,{x,z,ry,hp:o.max,gone:0,y:hAt(x,z)});o.i=take(o.m);objs.push(o)}
for(let k=0;k<5200;k++){const x=6+r0()*(OLD-12),z=6+r0()*(OLD-12);plantObj(x,z,r0,inStationAll)}
// the roundabout in the middle: a ring of trees round its monument (built in p3r.js)
{const g=RINGS[0];for(let k=0;k<6;k++){const a=k/6*Math.PI*2+.26,x=g.x+Math.sin(a)*15.5,z=g.z+Math.cos(a)*15.5,m=k%2?'tree_A':'tree_B',sc=1.1,o={t:'tree',m,r:1.15*sc,max:5,sc,x,z,ry:a*3,hp:5,gone:0,y:0};o.i=take(m);objs.push(o)}}
for(const p of ponds)objs.push(p);
// clusters of forest decoration (no interaction)
for(let k=0;k<400&&deco.length<70;k++){const x=r0()*OLD,z=r0()*OLD;if(vnoise(x+50,z-90,170)<.6||roadD(x,z)<30||homeAt(x,z,14)||inTown(x,z,12)||inStationAll(x,z,20)||inYard(x,z,15)||inRing(x,z,10)||inSafe(x,z,10)||ponds.some(p=>dist(x,z,p.x,p.z)<p.r+12))continue;deco.push({x,z,ry:r0()*6.28,s:5+r0()*2,y:hAt(x,z)})}
for(const d of deco)objs.push({t:'clump',x:d.x,z:d.z,r:3.2*d.s/5.5});
/* ---------- port and military base layout: colliders and loot here, the meshes in p3e.js ---------- */
const PL={sheds:[{x:1552,z:1622,hx:11,hz:20,h:10},{x:1552,z:1738,hx:11,hz:20,h:10}],office:{x:1688,z:1605,hx:7,hz:5,h:7},pump:{x:1714,z:1597},
 blocks:[],cranes:[{x:1705,z:1652},{x:1705,z:1702}],gate:{x:PORT.x0+1,z:1680}};
const BL={towers:[[1307,1599],[1473,1599],[1307,1761],[1473,1761]],barracks:[{x:1338,z:1614},{x:1338,z:1638},{x:1338,z:1662}],hq:{x:1428,z:1620,hx:12,hz:8,h:8},
 garage:{x:1436,z:1662,hx:10,hz:7,h:6},heli:{x:1440,z:1730},trucks:[[1342,1712],[1354,1712],[1366,1712]],tank:{x:1392,z:1748},tents:[[1322,1700],[1322,1722],[1322,1744]],
 booth:{x:1470,z:1693}};
function wallBoxes(x0,z0,x1,z1,h=4){const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/10);for(let i=0;i<n;i++){const t=(i+.5)/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t);objs.push({t:'box',x,z,hx:x0==x1?.45:L/n/2,hz:x0==x1?L/n/2:.45,h})}}
/* a building you can walk into: thin walls with door gaps, as colliders; the meshes (p3e.js) read segs and gaps.
 doors: {s:'x-'|'x+'|'z-'|'z+', o: offset along the wall from its middle, w: width, dh: height} */
function hollow(o){const t=o.t||.3,segs=[],gaps=[];o.segs=segs;o.gaps=gaps;o.shell=1;o.H=o.H||o.h;
 for(const sd of['x-','x+','z-','z+']){const ax=sd[0]=='x',sg=sd[1]=='+'?1:-1,L=ax?o.hz:o.hx,c=ax?o.x+sg*(o.hx-t/2):o.z+sg*(o.hz-t/2),m=ax?o.z:o.x;
  const ds=(o.doors||[]).filter(d=>d.s==sd).map(d=>[m+d.o-d.w/2,m+d.o+d.w/2,d.dh||2.4]).sort((a,b)=>a[0]-b[0]);let a=m-L;
  const run=(u0,u1)=>{if(u1-u0<.05)return;const n=Math.ceil((u1-u0)/10);for(let k=0;k<n;k++){const v0=u0+(u1-u0)*k/n,v1=u0+(u1-u0)*(k+1)/n,b=ax?{t:'box',x:c,z:(v0+v1)/2,hx:t/2,hz:(v1-v0)/2,h:o.H}:{t:'box',x:(v0+v1)/2,z:c,hx:(v1-v0)/2,hz:t/2,h:o.H};objs.push(b);segs.push(b)}};
  for(const[u0,u1,dh]of ds){run(a,u0);gaps.push(ax?{x:c,z:(u0+u1)/2,hx:t/2,hz:(u1-u0)/2,dh}:{x:(u0+u1)/2,z:c,hx:(u1-u0)/2,hz:t/2,dh});a=u1}run(a,m+L)}
 SHELLS.push(o);return o}
/* the green zone's shops: the motorhome showroom south of the pad, the arms shop and the boutique in a row east of it
   (off the concrete, where the fuel station's house was), the arms shop's door to the west.
   Inside: the arms counter (the dealer stands behind it), the showroom's four motorhomes on their turntables and its desk */
const SZARM=hollow({x:368,z:347,hx:5.5,hz:7,h:4.2,doors:[{s:'x-',o:-2,w:2.2,dh:2.6}],szs:'arms'}),
 SZSHOW=hollow({x:335.5,z:365,hx:23.5,hz:7,h:5.5,doors:[{s:'z-',o:-4.5,w:3.4,dh:3.2}],szs:'show'}),SZDOOR=331,
 // Chị Mai's boutique, in a row with the arms shop just north of it, both off the station's concrete on the grass (levelled in rawH),
 // its glass front and door facing west to the concrete as the arms shop's do. Its fittings are laid out as if its front faced
 // north (fz below, p3c.js, p5f.js) and turned a quarter: FASHR maps such a spot (x across the front, z back from it) to the world
 SZFASH=hollow({x:370,z:331.5,hx:7.5,hz:6.5,h:4.4,doors:[{s:'x-',o:0,w:2.6,dh:2.9}],szs:'fash'}),
 SZVANS=[['van',316.5,1,1],['camper',324.5,.95,.9],['cruiser',337.5,1.06,1.05],['bus',345.5,1.08,1.38],['mil',353.5,1.1,1.12]];   // kind, x, width and length (as VT, p4c.js)
objs.push({t:'box',fur:1,h:1.1,x:SZARM.x+1,z:SZARM.z-1.1,hx:.32,hz:5.6},{t:'box',fur:1,h:1.2,x:SZARM.x-2.3,z:SZARM.z+5.1,hx:1.1,hz:.7},{t:'box',fur:1,h:1.1,x:331,z:368.6,hx:1.35,hz:.45});
for(const[k,x,w,l]of SZVANS)objs.push({t:'box',h:3,x,z:365.5,hx:1.5*w,hz:2.8*l});
const FASHR=(a,b)=>[SZFASH.x+(b-SZFASH.z),SZFASH.z-(a-SZFASH.x)];
// inside the boutique: the two window stages, the clothes racks, the cubbies on the side wall, the fitting rooms, the counter
{const F={x:SZFASH.x,z:SZFASH.z,hx:SZFASH.hz,hz:SZFASH.hx},fz=F.z-F.hz,L=[];L.push({t:'box',fur:1,h:1,x:F.x-3.9,z:fz+1.55,hx:2.2,hz:1.1},{t:'box',fur:1,h:1,x:F.x+3.9,z:fz+1.55,hx:2.2,hz:1.1},
 {t:'box',fur:1,h:1.7,x:F.x-3.4,z:F.z-.6,hx:1.7,hz:.45},{t:'box',fur:1,h:1.7,x:F.x+3,z:F.z-.6,hx:1.7,hz:.45},{t:'box',fur:1,h:2.2,x:F.x-F.hx+.65,z:F.z+3.4,hx:.4,hz:3.3},
 {t:'box',fur:1,h:2.5,x:F.x+F.hx-1.3,z:F.z+3.7,hx:1.05,hz:3.2},{t:'box',fur:1,h:1.1,x:F.x,z:F.z+4.6,hx:1.8,hz:.45},{t:'post',x:F.x-3.6,z:F.z+3.2,r:.4});
 for(const o of L){[o.x,o.z]=FASHR(o.x,o.z);if(o.t=='box')[o.hx,o.hz]=[o.hz,o.hx];objs.push(o)}}
const shCont=(ck,x,z,r=.6)=>objs.push({t:'cont',ck,x,z,r,max:1,hp:1,gone:0,y:0});
function buildPortObjs(){const r=rng(SEED+777),box=(x,z,hx,hz,h)=>objs.push({t:'box',x,z,hx,hz,h,low:h<1.4?1:0});
 // warehouses: a wide loading door on the sea side, pallet racks inside (one on the back wall, a double one down the middle)
 for(const s of PL.sheds){s.sh=hollow({x:s.x,z:s.z,hx:s.hx,hz:s.hz,H:s.h,t:.4,doors:[{s:'x+',o:0,w:10,dh:7}]});
  for(const dz of[-1,1]){box(s.x-s.hx+1.1,s.z+dz*8.75,.7,7.25,5);box(s.x-2.4,s.z+dz*8.75,1.2,7.25,5)}
  const L=[[s.x-8.5,s.z-11],[s.x-8.5,s.z+6],[s.x-.6,s.z+12],[s.x-.6,s.z-5]],sk=r()*4|0;L.forEach(([x,z],i)=>{if(i!=sk)shCont('whs',x,z,.55)});
  s.pal=[[s.x+4,s.z-14,1+(r()*3|0)],[s.x+7,s.z-14,1+(r()*3|0)],[s.x+4,s.z+14,1+(r()*3|0)],[s.x+8,s.z+11,1+(r()*3|0)],[s.x+8.5,s.z-9,1+(r()*3|0)]];
  for(const[x,z,n]of s.pal)box(x,z,.75,.6,.15+n*.9)}
 // harbour office: door on the south side, desks and a counter inside
 {const o=PL.office;o.sh=hollow({x:o.x,z:o.z,hx:o.hx,hz:o.hz,H:o.h,doors:[{s:'z-',o:0,w:1.6,dh:2.4}]});
  shCont('pdesk',o.x-4.5,o.z+3.7,.75);shCont('pdesk',o.x+4.5,o.z+3.7,.75);box(o.x-3.4,o.z-1.4,2.2,.35,1.05);box(o.x+6.35,o.z,.35,1.2,1.6)}
 objs.push({t:'post',x:PL.pump.x,z:PL.pump.z,r:.7});
 // container stacks: a few on the ground at the ends of the outer columns stand open, doors swung back, with goods inside
 for(const bx of[1595,1625,1655])for(const bz of[1610,1644,1716,1750]){const b={x:bx,z:bz,st:[],open:[]};for(let c=0;c<3;c++)for(let w=0;w<6;w++)b.st.push(1+(r()*3|0));PL.blocks.push(b);
  if(r()<.5){const c=r()<.5?0:2,w=r()*6|0;b.st[c*6+w]=1;b.open.push({c,w})}
  for(let c=0;c<3;c++){const dx=(c-1)*7,cx=bx+dx,sg=dx>0?1:-1,rz=w=>bz-6.75+w*2.7;let w0=0;
   const run=(a,e)=>{if(e<=a)return;const z0=a==0?bz-8.2:rz(a)-1.3,z1=e==6?bz+8.2:rz(e-1)+1.3;box(cx,(z0+z1)/2,3.2,(z1-z0)/2,Math.max(...b.st.slice(c*6+a,c*6+e))*2.6)};
   for(const w of b.open.filter(q=>q.c==c).map(q=>q.w).sort((p,q)=>p-q)){run(w0,w);const cz=rz(w);
    hollow({x:cx,z:cz,hx:3.05,hz:1.225,H:2.6,t:.12,doors:[{s:sg>0?'x+':'x-',o:0,w:2.2,dh:2.4}],ctr:1});
    for(const dz of[-1,1])box(cx+sg*3.65,cz+dz*1.3,.6,.05,2.5);shCont('ctnx',cx-sg*1.7,cz,.5);w0=w+1}
   run(w0,6)}
  for(const dx of[-7,7])if(r()<.6)objs.push({t:'cont',ck:'ctn',x:bx+dx,z:bz+(r()<.5?-9:9),r:1,max:1,hp:1,gone:0,y:0})}
 for(const c of PL.cranes)for(const dx of[-8,8])for(const dz of[-5,5])objs.push({t:'post',x:c.x+dx,z:c.z+dz,r:.7});
 for(let z=PORT.z0+6;z<PORT.z1-4;z+=12)objs.push({t:'pond',x:PORT.x1-1,z,r:1.2,sea:1});
 wallBoxes(PORT.x1+.9,PORT.z0,PORT.x1+.9,PORT.z1);wallBoxes(PORT.x0,PORT.z1+.9,PORT.x1+1,PORT.z1+.9);wallBoxes(PORT.x0+40,PORT.z0-.9,PORT.x1+1,PORT.z0-.9);
 // steel wall round the port: the land side, north and south edges; the only way in on foot is the gate (the quay stays open to the sea)
 for(const[x0,z0,x1,z1]of PWALL)wallBoxes(x0,z0,x1,z1)}
const PWALL=[[PORT.x0+.3,PORT.z0,PORT.x0+.3,PL.gate.z-9.4],[PORT.x0+.3,PL.gate.z+9.4,PORT.x0+.3,PORT.z1],[PORT.x0,PORT.z0+.3,PORT.x1,PORT.z0+.3],[PORT.x0,PORT.z1-.3,PORT.x1,PORT.z1-.3]];
function buildBaseObjs(){const B=BASE,g0=B.gz-8,g1=B.gz+8,box=(x,z,hx,hz,h)=>objs.push({t:'box',x,z,hx,hz,h,low:h<1.4?1:0});
 wallBoxes(B.x0,B.z0,B.x1,B.z0);wallBoxes(B.x0,B.z1,B.x1,B.z1);wallBoxes(B.x0,B.z0,B.x0,B.z1);wallBoxes(B.x1,B.z0,B.x1,g0);wallBoxes(B.x1,g1,B.x1,B.z1);
 for(const[x,z]of BL.towers)for(const dx of[-1.6,1.6])for(const dz of[-1.6,1.6])objs.push({t:'post',x:x+dx,z:z+dz,r:.3});
 // barracks: two doors on the parade-ground side, bunks along both long walls, lockers at the ends
 BL.barracks.forEach((b,i)=>{b.sh=hollow({x:b.x,z:b.z,hx:14,hz:5,H:4.4,doors:[{s:'z+',o:-10,w:1.6,dh:2.3},{s:'z+',o:10,w:1.6,dh:2.3}]});
  b.bunks=[];for(const dx of[-9,-6,-3,0,3,6,9])b.bunks.push([b.x+dx,b.z-3.6]);for(const dx of[-6,-3,0,3,6])b.bunks.push([b.x+dx,b.z+3.6]);
  for(const[x,z]of b.bunks)box(x,z,.5,1.05,2.1);for(const dx of[-12.4,12.4])shCont('mlocker',b.x+dx,b.z-4.3);shCont('mtent',b.x+[-4.5,1.5,4.5][i%3],b.z-2.1,.45)});
 // headquarters: a map table in the middle, desks and the safe
 {const o=BL.hq;o.sh=hollow({x:o.x,z:o.z,hx:o.hx,hz:o.hz,H:o.h,doors:[{s:'z+',o:0,w:2.4,dh:2.8}]});
  box(o.x,o.z-1,2.6,1.4,1.1);box(o.x-11.3,o.z-2,.35,2.2,2.3);shCont('mdesk',o.x-8,o.z-6.6,.8);shCont('mdesk',o.x+4,o.z-6.6,.8);shCont('mdesk',o.x-9.8,o.z+3.8,.8);shCont('msafe',o.x+10.9,o.z-6.9,.6)}
 // garage: open at the front, a workbench on the back wall
 {const o=BL.garage;o.sh=hollow({x:o.x,z:o.z,hx:o.hx,hz:o.hz,H:o.h,doors:[{s:'z+',o:0,w:o.hx*2,dh:o.h}]});box(o.x-5,o.z-o.hz+.75,2,.45,1.05);shCont('mtoolb',o.x+1.6,o.z-o.hz+.9);
  for(const[dx,dz]of[[8.4,-5.4],[8.4,-3.9],[-8.6,4.6]])objs.push({t:'post',x:o.x+dx,z:o.z+dz,r:.45})}
 for(const dx of[-10,-6,10])objs.push({t:'cont',ck:'marms',x:BL.hq.x+dx,z:BL.hq.z+9.4,r:.7,max:1,hp:1,gone:0,y:0});
 objs.push({t:'post',x:BL.heli.x,z:BL.heli.z,r:2.4},{t:'cont',ck:'heli',x:BL.heli.x+3.4,z:BL.heli.z+1.5,r:.8,max:1,hp:1,gone:0,y:0});
 for(const[x,z]of BL.trucks)objs.push({t:'box',x,z,hx:1.3,hz:3.6,h:3.5},{t:'cont',ck:'mtruck',x,z:z+4.4,r:.7,max:1,hp:1,gone:0,y:0});
 objs.push({t:'box',x:BL.tank.x,z:BL.tank.z,hx:2,hz:3.6,h:3});
 // guard booth by the gate: door on the inside, a desk under the window
 {const o=BL.booth;o.sh=hollow({x:o.x,z:o.z,hx:1.5,hz:1.5,H:2.8,t:.15,doors:[{s:'x-',o:0,w:1.2,dh:2.2}]});shCont('pdesk',o.x+.95,o.z,.4)}
 // tents: a flap door at the front, two cots and a pack
 for(const[x,z]of BL.tents){hollow({x,z,hx:2.95,hz:4,H:4.3,t:.15,doors:[{s:'z+',o:0,w:1.6,dh:2}],tent:1});for(const sd of[-1,1])box(x+sd*1.75,z-1.2,.4,.95,.55);shCont('mtent',x,z-3.2,.45)}
 for(const[x,z]of[[1392,1676],[1396,1690],[1440,1690],[1376,1600],[1460,1745],[1404,1720]])objs.push({t:'cont',ck:'mammo',x,z,r:.7,max:1,hp:1,gone:0,y:0})}
/* ---------- the mine's yard and tunnel: colliders, loot and ore (meshes in p3f.js) ---------- */
const ML={head:{x:212,z:1590},hoist:{x:242,z:1590,hx:6,hz:5,h:6},office:{x:238,z:1742,hx:9,hz:5,h:4.4},shed:{x:200,z:1740,hx:9,hz:7,h:7},
 mag:{x:66,z:1552,hx:4,hz:3,h:3},bin:{x:206,z:1680},exc:{x:206,z:1632},dump:{x:226,z:1702},
 carts:[[176,1680],[226,1680],[128,1680],[100,1680]],piles:[[188,1636,8,5,'coal'],[240,1634,7,4.2,'iron'],[132,1556,6,3.2,'grav']],
 lamps:[[186,1560],[256,1560],[186,1714],[256,1712],[110,1558]],rail:[86,240],ore:[]};
// yard plant: crusher with its conveyor out over the iron heap, water tower, generator, fuel tank, containers, a wheel loader, drums, tyres, gate signs
const MEQ={crush:{x:236,z:1665},conv:[236,1661,3.4,240,1640,7.6],tower:{x:254,z:1618},gen:{x:230,z:1607},fuel:{x:232,z:1719},
 cont:[[160,1598,0,0],[160,1605,0,0],[160,1601.5,1,0]],loader:{x:152,z:1566,ry:.5},drums:{x:212,z:1722},tyres:{x:186,z:1749},signs:{x:258,z:1696}};
function buildMineObjs(){const M=MINE,y=M.y,box=(x,z,hx,hz,h)=>objs.push({t:'box',x,z,hx,hz,h}),cont=(ck,x,z,r=.7)=>objs.push({t:'cont',ck,x,z,r,max:1,hp:1,gone:0,y:0});
 // fence round the yard, open at the gate and wherever the rock stands in for it
 const fence=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/10);for(let i=0;i<n;i++){const t=(i+.5)/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t);if(hillH(x,z)>.5)continue;objs.push({t:'box',x,z,hx:x0==x1?.3:L/n/2,hz:x0==x1?L/n/2:.3,h:2.8,see:1})}};
 fence(M.x0,M.z0,M.x1,M.z0);fence(M.x0,M.z1,M.x1,M.z1);fence(M.x0,M.z0,M.x0,M.z1);fence(M.x1,M.z0,M.x1,M.gz-8);fence(M.x1,M.gz+8,M.x1,M.z1);
 for(const dz of[-9,9])objs.push({t:'post',x:M.x1,z:M.gz+dz,r:.7});
 // the rock: a ring of posts just inside the foot of the cliffs (the tunnel has its own walls)
 const IN=(x,z)=>hillH(x,z)>1.5&&!tunK(x,z);
 for(let z=1569;z<1774;z+=2)for(let x=25;x<190;x+=2){if(!IN(x,z)||(IN(x+2,z)&&IN(x-2,z)&&IN(x,z+2)&&IN(x,z-2)))continue;
  let nt=false;for(const dx of[-2.5,0,2.5])for(const dz of[-2.5,0,2.5])if(tunK(x+dx,z+dz))nt=true;if(!nt)objs.push({t:'post',x,z,r:1.4,hill:1})}
 // tunnel walls: one thin box per straight run of cell edges (the open cutting only where the rock is high enough to be a wall)
 const runs=new Map(),edge=(ax,line,u)=>{const k=ax+':'+line;if(!runs.has(k))runs.set(k,[]);runs.get(k).push(u)};
 for(const[key,k]of TUN){const i=key%1000,j=(key-i)/1000,x=i*2,z=j*2;
  for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){if(TUN.has((j+dj)*1000+i+di))continue;if(k==1&&di==1)continue;
   const ex=di?x+(di>0?2:0):x+1,ez=dj?z+(dj>0?2:0):z+1;if(k==1&&hillH(ex,ez)<1.2)continue;
   if(di)edge('x'+di,ex,z+1);else edge('z'+dj,ez,x+1)}}
 for(const[key,us]of runs){const[ax,ls]=key.split(':'),line=+ls,s=+ax.slice(1);us.sort((a,b)=>a-b);let a=us[0],b=a;
  const flush=()=>{const c=(a+b)/2,hl=(b-a)/2+1;if(ax[0]=='x')box(line+s*.3,c,.3,hl,6);else box(c,line+s*.3,hl,.3,6)};
  for(let i=1;i<us.length;i++){if(us[i]-b>2.01){flush();a=us[i]}b=us[i]}flush()}
 for(const z of[1671,1689])objs.push({t:'post',x:98,z,r:1.7});
 // yard: headframe, hoist house, office, shed, powder magazine, ore bin, machines, piles, lamps
 for(const dx of[-3,3])for(const dz of[-3,3])objs.push({t:'post',x:ML.head.x+dx,z:ML.head.z+dz,r:.45});box(ML.head.x,ML.head.z,2.4,2.4,1.2);
 // walk-in: hoist house (door to the east), office and shed (doors to the south), powder magazine (door to the north)
 {const o=ML.hoist;hollow({x:o.x,z:o.z,hx:o.hx,hz:o.hz,H:o.h,doors:[{s:'x+',o:0,w:2.4,dh:3.1}],mine:1});box(o.x-1.5,o.z,1.6,2.2,2.6)}
 {const o=ML.office;hollow({x:o.x,z:o.z,hx:o.hx,hz:o.hz,H:o.h,doors:[{s:'z-',o:3,w:1.4,dh:2.3}],mine:1});objs.push({t:'box',x:o.x-5,z:o.z-1.6,hx:1.1,hz:.45,h:.8,low:1})}
 {const o=ML.shed;hollow({x:o.x,z:o.z,hx:o.hx,hz:o.hz,H:o.h,t:.35,doors:[{s:'z-',o:0,w:7,dh:5.4}],mine:1});box(o.x-o.hx+.9,o.z+1,.55,4,2.2);box(o.x+5.5,o.z+3,1.2,1.6,1.3)}
 {const o=ML.mag;hollow({x:o.x,z:o.z,hx:o.hx,hz:o.hz,H:o.h,doors:[{s:'z+',o:-1.6,w:1.4,dh:2.1}],mine:1});box(o.x+2.3,o.z-1.6,1.2,.9,1.4)}
 for(const dx of[-3.6,3.6])for(const dz of[-3.2,3.2])objs.push({t:'post',x:ML.bin.x+dx,z:ML.bin.z+dz,r:.35});
 box(ML.exc.x,ML.exc.z,2.2,3,3.2);box(ML.dump.x,ML.dump.z,1.7,4.6,3.4);
 for(const[x,z,r,h,k]of ML.piles){objs.push({t:'post',x,z,r:r*.72});if(k=='coal')for(const s of[-1,1])objs.push({t:'post',x:x+s*r*.5,z,r:r*.55})}
 {const c=MEQ.crush;box(c.x,c.z,3,2.6,5);const[ax,az,ay,bx,bz,by]=MEQ.conv;for(const t of[.42,.86])objs.push({t:'post',x:ax+(bx-ax)*t,z:az+(bz-az)*t,r:.4})}
 {const o=MEQ.tower;for(const dx of[-1.8,1.8])for(const dz of[-1.8,1.8])objs.push({t:'post',x:o.x+dx,z:o.z+dz,r:.3})}
 box(MEQ.gen.x,MEQ.gen.z,3,1.3,2.6);box(MEQ.fuel.x,MEQ.fuel.z,3.4,1.4,2.8);objs.push({t:'post',x:MEQ.fuel.x-5,z:MEQ.fuel.z,r:.5});
 for(const[x,z,up]of MEQ.cont)if(!up)box(x,z,3.03,1.22,2.6);
 {const o=MEQ.loader;objs.push({t:'post',x:o.x,z:o.z,r:2},{t:'post',x:o.x+Math.cos(o.ry)*3.2,z:o.z-Math.sin(o.ry)*3.2,r:1.5})}
 objs.push({t:'post',x:MEQ.drums.x,z:MEQ.drums.z,r:1.3},{t:'post',x:MEQ.tyres.x,z:MEQ.tyres.z,r:1.4});
 for(const[x,z]of ML.lamps)objs.push({t:'post',x,z,r:.35});
 objs.push({t:'box',x:ML.rail[1]+.6,z:M.gz,hx:.4,hz:1.2,h:1});
 // loot
 {const o=ML.office;for(const dx of[-6,-3.5,1])cont(dx<-5?'mfirst':'mlock',o.x+dx,o.z+o.hz-.75,.6);cont('pdesk',o.x+5.5,o.z+.5,.75)}
 {const o=ML.shed;for(const dx of[-5,1])cont('mtoolb',o.x+dx,o.z+o.hz-.8)}
 cont('mboom',ML.mag.x+1.4,ML.mag.z+.6);cont('mboom',103.6,1648);
 cont('mdump',ML.dump.x-2.6,ML.dump.z+1.5,.6);cont('mtoolb',87,1694.5);
 for(const[x,z]of ML.carts)cont('mcart',x,z,.85);
 for(const[x,z]of[[170,1670],[170,1691]])cont('crate',x,z,.8);
 // ore: iron and gold veins along the tunnel walls, iron at the foot of the cliffs outside
 const ore=(k,x,z,ry)=>{const o={t:'ore',k,x,z,ry,r:1,sc:.9+((x*7+z*3)%5)*.06,max:k=='gold'?8:6,gone:0,y};o.hp=o.max;ML.ore.push(o);objs.push(o)};
 for(const[k,x,z]of[['iron',82.9,1671],['gold',82.9,1689],['iron',90,1664.9],['iron',110,1664.9],['gold',88,1697.1],['iron',106,1697.1],['gold',102,1638.9],['iron',132,1711.1],['iron',128.9,1700],['iron',124,1676.9],['iron',146,1683.1]])ore(k,x,z,(x+z)%6.28);
 for(const a of[-.42,-.18,.24,.5,1.9]){const p=HPK[a>1?1:0],sx=Math.cos(a>1?-1.2:a),sz=Math.sin(a>1?-1.2:a);let d=10;while(d<120&&hillH(p.x+sx*d,p.z+sz*d)>.3)d+=.5;ore('iron',p.x+sx*(d+.6),p.z+sz*(d+.6),a*3)}}
/* ---------- new lands: forests, beach, boats, fishing spots, bridges ---------- */
const palms=[],boats=[],BPIERS=[],LH={x:coastX(1080)-14,z:1080};
{const r1=rng(SEED+4242),nearPier=(x,z,m)=>Math.abs(z-PIER.z)<PIER.hw+m&&x>PIER.x0-m;
 const land=(x,z,m)=>isNew(x,z)&&roadD(x,z)>=m&&!homeAt(x,z,5)&&!inStation(x,z,6)&&!inYard(x,z,4)&&!inTown(x,z,3)&&riverE(x,z)>7&&x<coastX(z)-46&&!nearPier(x,z,8)&&dist(x,z,LH.x,LH.z)>12&&!inPort(x,z,16)&&!inBase(x,z,16)&&!inLmk(x,z,6);
 for(let k=0;k<11000;k++){
  const x=6+r1()*(WS-12),z=6+r1()*(WS-12),q=r1(),sc=.8+r1()*.55,ry=r1()*6.28,forest=vnoise(x+50,z-90,170);
  if(!land(x,z,11))continue;const dens=forest>.55?1:forest>.42?.45:.16;if(r1()>dens)continue;
  let o;
  if(q<.64){const m=forest>.62&&r1()<.35?'pine_'+(r1()<.5?'orange':'yellow'):TREEM[r1()*4|0];o={t:'tree',m,r:(m[0]=='p'?2:1.15)*sc,max:5,sc:sc*(m[0]=='p'?.85:1)}}
  else if(q<.78){const m=ROCKM[r1()*5|0];o={t:'rock',m,r:(m=='rock_A'?1.1:m=='rock_E'?1.3:1)*sc,max:5,sc}}
  else if(q<.94){o={t:'bush',m:'bush',r:.8,max:1,sc}}
  else{if(roadD(x,z)>60)continue;o={t:'wreck',m:CARM[r1()*5|0],r:2,max:1,sc:1}}
  if(inMine(x,z,6))continue;   // (after every draw, so the forest elsewhere keeps its place)
  Object.assign(o,{x,z,ry,hp:o.max,gone:0,y:hAt(x,z)});o.i=take(o.m);objs.push(o)}
 // palms and boats on the beach
 for(let k=0;k<400&&palms.length<90;k++){const z=10+r1()*(WS-20),x=coastX(z)-10-r1()*30;if(roadD(x,z)<10||nearPier(x,z,6)||inPort(x,z,10)||dist(x,z,LH.x,LH.z)<9||palms.some(p=>dist(x,z,p.x,p.z)<5))continue;
  palms.push({x,z,h:6+r1()*3.5,lean:.12+r1()*.3,ry:r1()*6.28,y:hAt(x,z)});objs.push({t:'post',x,z,r:.4})}
 {const g=RINGS[1];for(let k=0;k<3;k++){const a=k/3*Math.PI*2+.5,x=g.x+Math.sin(a)*8.5,z=g.z+Math.cos(a)*8.5;palms.push({x,z,h:7+k*1.2,lean:.18+k*.06,ry:a+1.2,y:hAt(x,z)+.2});objs.push({t:'post',x,z,r:.4})}}
 for(let k=0;k<60&&boats.length<9;k++){const z=40+r1()*(WS-80),x=coastX(z)-5-r1()*7;if(roadD(x,z)<12||nearPier(x,z,10)||inPort(x,z,14)||palms.some(p=>dist(x,z,p.x,p.z)<5)||boats.some(b=>dist(x,z,b.x,b.z)<20))continue;
  const b={x,z,ry:Math.PI/2+(r1()-.5)*.8,c:['#c8402e','#2a6a9a','#e8c23a','#3a8a5a'][r1()*4|0],y:hAt(x,z)};boats.push(b);objs.push({t:'cont',ck:'boat',x,z,r:1.7,max:1,hp:1,gone:0,y:0})}
 for(const[dx,dz]of[[22,-7.5],[38,7.5],[50,-7.5]]){const x=PIER.x0+dx,z=PIER.z+dz;boats.push({x,z,ry:Math.PI/2,c:dz>0?'#2a6a9a':'#c8402e',y:WL-.05,fl:1})}
 // fishing spots along the river banks, the shore and the end of the pier (o.sea: salt water, can't drink)
 for(const rv of RIVERS)for(let i=0;i<rv.line.length-1;i+=2){const[ax,az]=rv.line[i],[bx,bz]=rv.line[i+1],l=dist(ax,az,bx,bz)||1,nx=-(bz-az)/l,nz=(bx-ax)/l,w=rv.w+Math.max(0,(ax-1560)*.12);
  for(const sd of[-1,1]){const x=ax+nx*sd*(w-.5),z=az+nz*sd*(w-.5);if(x<4||z<4||x>WS-4||z>WS-4||roadD(x,z)<12||x>coastX(z)-20)continue;objs.push({t:'pond',x,z,r:.6,rv:1})}}
 for(let z=20;z<WS-10;z+=14){const x=coastX(z)+.5;if(nearPier(x,z,4)||inPort(x,z,4))continue;objs.push({t:'pond',x,z,r:.6,sea:1})}
 for(const dx of[1,6,11])objs.push({t:'pond',x:PIER.x1-dx,z:PIER.z,r:2.2,sea:1});
 for(const b of bridges)for(let u=b.a;u<=b.b;u+=1.6)for(const sd of[-1,1]){const[x,z]=b.ax?[b.c+sd*10.1,u]:[u,b.c+sd*10.1];objs.push({t:'post',x,z,r:.3,br:1})}
 // bridge piers stand where the deck is at full height over the water; boats and swimmers bump into them
 for(const b of bridges)for(const o of[-19,-7,7,19]){const u=(b.a+b.b)/2+o;if(u<b.a+BRL||u>b.b-BRL)continue;for(const sd of[-1,1]){const[x,z]=b.ax?[b.c+sd*5.5,u]:[u,b.c+sd*5.5];if(rawH(x,z,false)<WL-.3)BPIERS.push({x,z,r:1})}}
 for(let x=PIER.x0+6;x<=PIER.x1;x+=1.6)for(const sd of[-1,1])objs.push({t:'post',x,z:PIER.z+sd*(PIER.hw+.1),r:.2});
 objs.push({t:'post',x:LH.x,z:LH.z,r:3.4});
 // barricades where a road stops at a river bank (a row of posts across the end), the islands of the roundabouts
 for(const e of roadEnds())for(let k=-2;k<=2;k++)objs.push({t:'post',x:e.x+e.nx*k*e.w/2,z:e.z+e.nz*k*e.w/2,r:1.3});
 for(const g of RINGS)objs.push({t:'post',x:g.x,z:g.z,r:g.r-RCL[g.k].hw-.4,isl:1});
 buildPortObjs();buildBaseObjs();buildMineObjs();buildSunkObjs();buildLmObjs()}
/* landmark colliders (meshes: p3g.js). L.lm: the walk-in buildings, stall and donation-box spots, for the meshes */
function lmT(L){const W=L.W,sw=L.s!=0,
  box=(u,v,hu,hv,h,o)=>{const[x,z]=W(u,v),b=Object.assign({t:'box',x,z,hx:sw?hv:hu,hz:sw?hu:hv,h,low:h<1.4?1:0},o);objs.push(b);return b},
  post=(u,v,r,o)=>{const[x,z]=W(u,v);objs.push(Object.assign({t:'post',x,z,r},o))},
  cont=(ck,u,v,r=.6)=>{const[x,z]=W(u,v);shCont(ck,x,z,r)},
  // a world side for a local one, and a door's offset along that wall
  side=ls=>{const[dx,dz]=ls[0]=='v'?[L.s,L.c]:[L.c,-L.s],g=ls[1]=='+'?1:-1;return Math.abs(dx)>.5?(dx*g>0?'x+':'x-'):(dz*g>0?'z+':'z-')},
  door=(ls,t,w,dh)=>{const[dx,dz]=ls[0]=='v'?[t*L.c,-t*L.s]:[t*L.s,t*L.c],s_=side(ls);return{s:s_,o:s_[0]=='x'?dz:dx,w,dh}},
  shell=(u,v,hu,hv,H,doors,o)=>{const[x,z]=W(u,v);return hollow(Object.assign({x,z,hx:sw?hv:hu,hz:sw?hu:hv,H,t:.4,lm:1,doors:doors.map(d=>door(...d))},o))};
 return{W,box,post,cont,shell}}
function buildLmObjs(){for(const L of LMK){const{box,post,cont,shell}=lmT(L);L.lm={};
 if(L.k=='hoguom'){post(0,-6,2.4);
  // Đền Ngọc Sơn: walk-in, the door faces the bridge; altar, incense burner, the old turtle in its case
  L.lm.ns=shell(0,12.6,4.2,2.9,3.6,[['v+',0,2.2,2.7]]);box(0,10.4,1.7,.5,1.1,{fur:1});box(0,12.4,.35,.35,.9,{fur:1});box(-2.9,13,.55,1.25,1.1,{fur:1});cont('lmdon',3.1,11,.5);post(-4.6,17.6,.5);post(4.6,17.6,.5);for(const sd of[-1,1]){post(sd*1.75,19.3,.35);post(sd*1.85,40.6,.4)}post(5,40,1.1)}
 if(L.k=='vanmieu'){const U=16,V=26,t=.3,h=2.4;
  for(const sd of[-1,1])box(sd*U,0,t,V,h);box(0,-V,U,t,h);for(const sd of[-1,1])box(sd*(U+4.6)/2,V,(U-4.6)/2,t,h);
  for(const u of[-4.2,-1.4,1.4,4.2])box(u,V,.45,.55,6.2);                       // tam quan: three openings between four piers
  for(const sd of[-1,1])box(sd*(U+3)/2,14,(U-3)/2,t,h);for(const u of[-2.4,2.4])box(u,14,.4,.5,3.4);   // Đại Trung Môn wall
  for(const su of[-1,1])for(const sv of[-1,1])box(su*2.2,8+sv*2.2,.6,.6,8.5);   // Khuê Văn Các piers
  box(0,-1,5.2,5.2,.75);for(const u of[-11.5,-8.5,8.5,11.5])box(u,-1,.55,6.6,1.9);  // Thiên Quang Tỉnh, stele rows
  box(0,-20,11,4.6,7.5);cont('lmdon',0,-14.6,.5)}
 if(L.k=='cotco'){box(0,0,7,7,3.2)}
 if(L.k=='motcot'){for(const sd of[-1,1])box(sd*3.8,0,2.6,6.4,.75);box(0,-4.1,1.2,2.3,.75);cont('lmdon',2.6,8.6,.5)}
 if(L.k=='thienmu'){box(0,-2,4.6,4.6,.6);post(0,-2,3.6);for(const sd of[-1,1])box(sd*8.5,-1,2,2,5.5);for(const u of[-4.8,-1.6,1.6,4.8])post(u,11,.55);
  // the main hall (Đại Hùng bảo điện): walk-in, Buddha on the altar, the bell and the drum
  L.lm.cd=shell(0,-11.8,6,3,4,[['v+',0,2.6,3],['u+',0,1.6,2.6],['u-',0,1.6,2.6]]);box(0,-13.9,2.5,.55,1.2,{fur:1});for(const sd of[-1,1])box(sd*4.4,-13.7,.6,.6,1.4,{fur:1});
  cont('lmdon',3.4,-10.2,.5)}
 if(L.k=='thapcham'){box(0,-3,3,3,17);for(const sd of[-1,1])box(sd*7,-3.5,2,2,9.5);for(const u of[-7.5,-2.5,2.5,7.5])for(const v of[9.5,13])post(u,v,.55);cont('lmdon',0,1.4,.5)}
 if(L.k=='benthanh'){
  const sh=shell(0,-2,18,11,7,[['v+',0,3.2,4.2],['v-',0,4,3.4],['u+',0,4,3.4],['u-',0,4,3.4],['v+',-11,3,3],['v+',11,3,3]]);L.lm.sh=sh;
  for(const u of[-2.4,2.4])box(u,10.5,.7,1.5,15);                               // the clock tower over the main gate
  const r=rng(SEED+881),st=[];
  for(const v of[-9.2,-4.6,0,4.6])for(const[u0,u1]of[[-15.6,-9.4],[-7.2,-2],[2,7.2],[9.4,15.6]]){box((u0+u1)/2,v,(u1-u0)/2,.85,1.05,{fur:1});st.push([u0,u1,v])}
  L.lm.st=st;for(const[u0,u1,v]of st)if(r()<.62)cont('stall',(u0+u1)/2+(r()<.5?-1.5:1.5),v+(r()<.5?1.45:-1.45),.55)}
 if(L.k=='ducba'){
  const sh=shell(0,-4,8,15,9.5,[['v+',0,3,4.2],['u+',-6,2.2,3.2],['u-',-6,2.2,3.2]]);L.lm.sh=sh;
  for(const sd of[-1,1])box(sd*5.9,13.6,2.5,2.6,28);box(0,-20.6,5,1.6,8);
  for(let v=7;v>-12;v-=1.7)for(const sd of[-1,1])box(sd*3.7,v,2.6,.28,.9,{fur:1});
  box(0,-16.4,2.4,.7,1.1,{fur:1});post(0,26,1.3);cont('lmdon',2.6,-15.6,.5)}
 if(L.k=='cauvang')for(const u of[-5.5,5.5])post(u,L.cv(u)-4.8,1.9)}}
// sunken crates in the deep middle of the rivers and off the coast (only a diver opens them) and three chests by the old wreck
function buildSunkObjs(){const put=(ck,x,z)=>objs.push({t:'cont',ck,x,z,r:.8,max:1,hp:1,gone:0,y:0,sunk:1});
 const on=(rv,k,v)=>{let b=null,bd=1e9;for(const p of rv.line){const d=Math.abs(p[k]-v);if(d<bd){bd=d;b=p}}return b};
 for(const x of[690,1040,1330])put('sunk',...on(RIVERS[0],0,x));for(const z of[730,1060])put('sunk',...on(RIVERS[1],1,z));
 for(const z of[430,1460])put('sunk',coastX(z)+34,z);
 const sa=Math.sin(WRK.a),ca=Math.cos(WRK.a);for(const[u,v]of[[-9,4.6],[3,-5.2],[10,4]])put('wbox',WRK.x+sa*u+ca*v,WRK.z+ca*u-sa*v)}
const grid=Array.from({length:GN*GN},()=>[]);
const gAdd=o=>grid[clamp(o.z/CS|0,0,GN-1)*GN+clamp(o.x/CS|0,0,GN-1)].push(o);
function near(x,z,cb){const ci=x/CS|0,cj=z/CS|0;for(let j=cj-1;j<=cj+1;j++)for(let i=ci-1;i<=ci+1;i++){if(i<0||j<0||i>=GN||j>=GN)continue;const g=grid[j*GN+i];for(let k=0;k<g.length;k++)cb(g[k])}}
const solid=o=>o.t=='wreck'||o.t=='box'||(o.t=='cont'&&!o.sunk)||o.t=='post'||o.t=='clump'||o.t=='wc'||(!o.gone&&(o.t=='tree'||o.t=='rock'||o.t=='ore'));
function pushOut(e,rad,o){
 if(o.t=='wreck'&&o.wd){const W=o.wd,c=Math.cos(o.ry||0),s=Math.sin(o.ry||0),dx=e.x-o.x,dz=e.z-o.z,lx=dx*c-dz*s,lz=dx*s+dz*c,px=W.hx+rad-Math.abs(lx),pz=W.hz+rad-Math.abs(lz);
  if(px>0&&pz>0){let nx=lx,nz=lz;if(px<pz)nx+=Math.sign(lx||1)*px;else nz+=Math.sign(lz||1)*pz;e.x=o.x+nx*c+nz*s;e.z=o.z-nx*s+nz*c;return true}return false}
 if(o.t=='box'){const dx=e.x-o.x,dz=e.z-o.z,px=o.hx+rad-Math.abs(dx),pz=o.hz+rad-Math.abs(dz);if(px>0&&pz>0){if(px<pz)e.x+=Math.sign(dx||1)*px;else e.z+=Math.sign(dz||1)*pz;return true}return false}
 const m=o.r+rad,d=dist(e.x,e.z,o.x,o.z);if(d<m&&d>0){e.x=o.x+(e.x-o.x)/d*m;e.z=o.z+(e.z-o.z)/d*m;return true}return false}
const mfSame=(o,e)=>o.all||Math.abs((o.fy||0)-(e.fy||0))<1;
// a house's gate opens for its owner (on foot or driving), never for zombies
const homeOwn=H=>!!(H&&typeof S!='undefined'&&S&&S.homes&&S.homes[H.id]),gateOpen=(o,e)=>o.gate&&(e===P||e.car)&&homeOwn(o.gate);
// e.stF (the player only): the highest top it can step or climb onto now; what is no higher lets it over
function collide(e,rad,ub){near(e.x,e.z,o=>{if(solid(o)&&!(ub&&o.br)&&mfSame(o,e)&&!gateOpen(o,e)&&!(e.stF!=null&&(o===e.on||stTop(o,0,0,1)<=e.stF)))pushOut(e,rad,o)})}
/* standing on things: furniture (its real height, measured when the room is built), rocks, wrecked cars, crates, counters,
   low walls. stTop gives the world height of o's top at (x,z), or NO when (x,z) is not over it or it cannot be stood on;
   with mx, its highest point. A rock is a dome, a car has its roof in the middle and lower bonnet and boot. */
const NO=-1e9,INSTD={},_fr=new T.Raycaster(),_fo=new T.Vector3(),_fd=new T.Vector3(0,-1,0);
function furAt(f,x,z,mx){if(f.top==null)return NO;if(mx||!f.obj)return f.top;_fo.set(x,f.top+.3,z);_fr.set(_fo,_fd);_fr.far=f.top+.3-(f.y0||0)+.05;const h=_fr.intersectObject(f.obj,true)[0];return h?h.point.y:NO}
function instDim(I,k){if(INSTD[k])return INSTD[k];const B=new T.Box3();let y1=-1e9,hx=0,hz=0;
 for(const p of I.parts){const g=p.im.geometry;if(!g.boundingBox)g.computeBoundingBox();B.copy(g.boundingBox).applyMatrix4(p.m);y1=Math.max(y1,B.max.y);hx=Math.max(hx,B.max.x,-B.min.x);hz=Math.max(hz,B.max.z,-B.min.z)}
 const b=I.base;return INSTD[k]={H:(y1+I.lift)*b,hx:hx*b,hz:hz*b}}
function stTop(o,x,z,mx){
 if(o.t=='rock'){if(o.gone||o.rh==null||o.y==null)return NO;const H=o.rh*(.55+.45*Math.max(0,o.hp)/o.max),d=mx?0:dist(x,z,o.x,o.z);return d>o.r?NO:o.y-.1+H*(1-.5*(d/o.r)**2)}
 if(o.t=='wreck'){const W=o.wd;if(!W||o.y==null)return NO;if(mx)return o.y+W.H;
  const c=Math.cos(o.ry||0),s=Math.sin(o.ry||0),dx=x-o.x,dz=z-o.z,lx=dx*c-dz*s,lz=dx*s+dz*c;if(Math.abs(lx)>W.hx||Math.abs(lz)>W.hz)return NO;
  const L=Math.max(W.hx,W.hz),u=W.hx>W.hz?lx:lz;return o.y+(Math.abs(u)<L*.32?W.H:W.H*.62)}
 if(o.t=='box'){if(o.fen||o.gate||(!mx&&(Math.abs(x-o.x)>o.hx||Math.abs(z-o.z)>o.hz)))return NO;if(o.fi)return furAt(o.fi,x,z,mx);return o.h!=null&&o.h<=1.8?hAt(o.x,o.z)+(o.fy||0)+o.h:NO}
 if((o.t=='post'||o.t=='cont')&&o.fi&&o.fi.top!=null)return!mx&&dist(x,z,o.x,o.z)>o.r+.15?NO:furAt(o.fi,x,z,mx);
 return NO}
// ground under someone who is in the water: below a bridge that is the river bed, not the deck
const lowH=(x,z)=>bridgeZone(x,z)?rawH(x,z,false):hAt(x,z);


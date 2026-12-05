
/* ---------- roads: a hand-laid network of highways, provincial roads, village lanes and dirt tracks ---------- */
// classes: half width, kerb = raised sidewalks along both sides, dirt = a gravel track
const RCL={M:{hw:7.5,kerb:1},S:{hw:5.5,kerb:1},L:{hw:3.8},D:{hw:3.2,dirt:1}};
// roundabouts: one in the middle of the old towns' area, one where the east-west highway meets the coast road at Cửa Biển
const RINGS=[{id:'R1',k:'S',x:640,z:640,r:30},{id:'R2',k:'M',x:1500,z:300,r:26}];
// [class, id, points, options]. A point is [x,z,r] (r: radius the corner is rounded with, 0 = sharp), ['@road',x,z] (that spot snapped onto
// an earlier road) or ['@ring',deg] (a point on a roundabout, deg 0 = south, 90 = east). Towns, fuel stations and the three bridges sit on
// straight stretches. lb: the number on the big map's road shield; end: the road stops at a river bank (its bridge is gone)
function roadDefs(){const PX=roadEnd(900),LX=coastX(1080)-20;return[
 ['M','ql1n',[[1500,-30],['@R2',180]],{lb:'1A'}],
 ['M','ql1s',[['@R2',0],[1500,700,300],[1556,960,300],[1500,1200,300],[1500,1830]],{lb:'1A'}],
 ['M','ql9',[[-30,300],[480,300,250],[640,425,250],[900,425,250],[1130,255,300],[1270,300,250],['@R2',270]],{lb:'9'}],
 ['M','dt605',[[250,-30],[300,190,250],[300,430,200],[230,560,200],[230,740,200],[290,900,200],[340,1060,250],[300,1230,250],[300,1470]],{lb:'605'}],
 ['M','cautre',[[-30,900],[250,900,0],['@dt605',275,900]]],
 ['S','r1n',[['@ql9',660,430],[652,520,150],['@R1',180]]],
 ['M','cheo',[['@dt605',300,470],[470,560,250],['@R1',225]],{lb:'610'}],
 ['M','chocu',[['@R1',90],[780,630,250],[915,600,200],[1170,600]]],
 ['M','bendo',[['@R1',45],[750,770,220],[840,900,100],[1150,900,0],[1290,905,200],[1365,898]],{end:1}],
 ['L','r1s',[['@R1',0],[620,800,150],[690,1000,200],[655,1150,150],[700,1262]],{end:1}],
 ['S','r1w',[['@R1',270],[480,720,250],[360,860,200],['@dt605',275,900]]],
 ['L','rung',[['@dt605',300,140],[450,90,180],[640,170,200],[820,80,200],[1000,150,200],[1090,240,100],['@ql9',1110,262]]],
 ['S','vongdong',[[1170,600],[1235,650,150],[1240,800,200],['@bendo',1205,900]]],
 ['S','chocub',[[1170,600],[1225,520,150],['@ql9',1215,275]]],
 ['L','bien',[['@R2',90],[1628,300]]],
 ['M','pier',[['@ql1s',1545,900],[PX,900]]],
 ['D','haidang',[['@ql1s',1530,1080],[LX,1080]]],
 ['M','vensong',[['@dt605',300,1470],[450,1440,250],[600,1500,200],[1010,1500,300],[1250,1460,300],[1500,1470]],{lb:'608'}],
 ['D','mo',[[300,1470],[345,1560,120],[310,1680,80],[262,1680]]],
 ['L','tay',[[300,1470],[150,1480,200],[-30,1430]]],
 ['L','nghiadia',[['@vensong',1050,1500],[1060,1580,100],[1050,1630]]]]}
// fuel stations: a road runs along the north side of each (along the west side of the one at 264,657)
const STN=[[334,330],[264,657],[775,455],[934,930],[1534,630],[934,1530],[1534,1530]];
let ROADS=[],RNODES=[],REDGES=[];
// closest point on a polyline
function polyNear(pts,x,z){let b={d:1e9,x:0,z:0,i:0,t:0};for(let i=0;i<pts.length-1;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1],dx=bx-ax,dz=bz-az,L2=dx*dx+dz*dz||1e-9,t=clamp(((x-ax)*dx+(z-az)*dz)/L2,0,1),px=ax+dx*t,pz=az+dz*t,d=Math.hypot(x-px,z-pz);if(d<b.d)b={d,x:px,z:pz,i,t}}return b}
// a polyline whose corners are rounded into circular bends (neighbouring bends are shrunk so they never overlap)
function bendLine(P){
 const n=P.length,TL=new Array(n).fill(0),TH=new Array(n).fill(0),U=[];
 for(let i=0;i<n-1;i++){const l=dist(P[i][0],P[i][1],P[i+1][0],P[i+1][1]);U.push([(P[i+1][0]-P[i][0])/l,(P[i+1][1]-P[i][1])/l,l])}
 for(let i=1;i<n-1;i++){const u=U[i-1],v=U[i],th=Math.acos(clamp(u[0]*v[0]+u[1]*v[1],-1,1)),r=P[i][2]||0;TH[i]=th;if(r>0&&th>1e-3)TL[i]=r*Math.tan(th/2)}
 for(let k=0;k<3;k++)for(let i=0;i<n-1;i++){const s=TL[i]+TL[i+1],L=U[i][2]*.98;if(s>L){const f=L/s;TL[i]*=f;TL[i+1]*=f}}
 const out=[[P[0][0],P[0][1]]];
 for(let i=1;i<n-1;i++){const[bx,bz]=P[i],u=U[i-1],v=U[i];if(TL[i]<=.01){out.push([bx,bz]);continue}
  const r=TL[i]/Math.tan(TH[i]/2),sx=bx-u[0]*TL[i],sz=bz-u[1]*TL[i],sg=u[0]*v[1]-u[1]*v[0]>0?1:-1,cx=sx-u[1]*sg*r,cz=sz+u[0]*sg*r,rx=sx-cx,rz=sz-cz,m=Math.max(1,Math.ceil(TH[i]/Math.min(.08,16/r)));
  out.push([sx,sz]);for(let k=1;k<=m;k++){const a=sg*TH[i]*k/m,c=Math.cos(a),s=Math.sin(a);out.push([cx+rx*c-rz*s,cz+rx*s+rz*c])}}
 out.push([P[n-1][0],P[n-1][1]]);
 return out.filter((p,i)=>!i||i==out.length-1||dist(p[0],p[1],out[i-1][0],out[i-1][1])>.05)}
function roadPt(rd,s){const S=rd.s;let lo=0,hi=S.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(S[m]<=s)lo=m;else hi=m}const t=S[hi]>S[lo]?clamp((s-S[lo])/(S[hi]-S[lo]),0,1):0;return[lerp(rd.pts[lo][0],rd.pts[hi][0],t),lerp(rd.pts[lo][1],rd.pts[hi][1],t)]}
// direction of a road at arc length s (unit x,z)
function roadDir(rd,s){const[a,b]=roadPt(rd,Math.max(0,s-1.5)),[c,d]=roadPt(rd,Math.min(rd.len,s+1.5)),l=Math.hypot(c-a,d-b)||1;return[(c-a)/l,(d-b)/l]}
// segments in 64 m cells (with a 66 m margin) so the distance to the nearest road is quick to look up anywhere near a road
const RCO=200,RCS=64,RCN=Math.ceil((1800+2*RCO)/RCS),RCELL=Array.from({length:RCN*RCN},()=>[]),RSG=[];
function buildRoads(){
 const byId={},add=rd=>{const s=[0];for(let i=1;i<rd.pts.length;i++)s.push(s[i-1]+dist(...rd.pts[i-1],...rd.pts[i]));rd.s=s;rd.len=s[s.length-1];rd.i=ROADS.length;ROADS.push(rd);byId[rd.id]=rd};
 for(const g of RINGS){const pts=[];for(let i=0;i<=56;i++){const a=i/56*Math.PI*2;pts.push([g.x+Math.sin(a)*g.r,g.z+Math.cos(a)*g.r])}add({k:g.k,id:g.id,hw:RCL[g.k].hw,pts,ring:g,o:{}})}
 for(const[k,id,P,o={}]of roadDefs()){
  const Q=P.map(p=>{if(typeof p[0]!='string')return p;const t=byId[p[0].slice(1)];if(t.ring&&p.length==2){const a=p[1]*Math.PI/180;return[t.ring.x+Math.sin(a)*t.ring.r,t.ring.z+Math.cos(a)*t.ring.r,0]}const q=polyNear(t.pts,p[1],p[2]);return[q.x,q.z,0]});
  add({k,id,hw:RCL[k].hw,pts:bendLine(Q),o})}
 for(const rd of ROADS)for(let i=0;i<rd.pts.length-1;i++){const[ax,az]=rd.pts[i],[bx,bz]=rd.pts[i+1],g={ax,az,bx,bz,hw:rd.hw,rd,i},m=66;RSG.push(g);
  for(let j=Math.max(0,Math.floor((Math.min(az,bz)-m+RCO)/RCS));j<=Math.min(RCN-1,Math.floor((Math.max(az,bz)+m+RCO)/RCS));j++)
   for(let c=Math.max(0,Math.floor((Math.min(ax,bx)-m+RCO)/RCS));c<=Math.min(RCN-1,Math.floor((Math.max(ax,bx)+m+RCO)/RCS));c++)RCELL[j*RCN+c].push(g)}
 roadGraph()}
// distance to the nearest road, measured so that 7.5 is always the edge of the asphalt whatever the road's width (99 = far from any road)
function roadD(x,z){const i=Math.floor((x+RCO)/RCS),j=Math.floor((z+RCO)/RCS);if(i<0||j<0||i>=RCN||j>=RCN)return 99;let e=99;
 for(const s of RCELL[j*RCN+i]){const dx=s.bx-s.ax,dz=s.bz-s.az,t=clamp(((x-s.ax)*dx+(z-s.az)*dz)/(dx*dx+dz*dz||1e-9),0,1),d=Math.hypot(x-s.ax-dx*t,z-s.az-dz*t)-s.hw+7.5;if(d<e)e=d}return e}
const onRoad=(x,z)=>roadD(x,z)<7.5;
// the road under / nearest to a spot: {rd, s (arc length), x, z, d (from the centre line)}
function roadAt(x,z,far=false){const i=Math.floor((x+RCO)/RCS),j=Math.floor((z+RCO)/RCS),L=(!far&&i>=0&&j>=0&&i<RCN&&j<RCN)?RCELL[j*RCN+i]:RSG;let b=null,bd=1e9;
 for(const s of(L.length?L:RSG)){const dx=s.bx-s.ax,dz=s.bz-s.az,t=clamp(((x-s.ax)*dx+(z-s.az)*dz)/(dx*dx+dz*dz||1e-9),0,1),px=s.ax+dx*t,pz=s.az+dz*t,d=Math.hypot(x-px,z-pz);if(d<bd){bd=d;b={rd:s.rd,s:s.rd.s[s.i]+(s.rd.s[s.i+1]-s.rd.s[s.i])*t,x:px,z:pz,d}}}return b}
/* junctions: where a road ends on another road, or two roads cross; the roads are cut there into edges for route finding */
function roadGraph(){
 const nodes=RNODES,edges=REDGES,splits=ROADS.map(()=>[]),nodeAt=(x,z)=>{for(let i=0;i<nodes.length;i++)if(dist(nodes[i].x,nodes[i].z,x,z)<2.5)return i;nodes.push({x,z,e:[],hw:0,rds:new Set()});return nodes.length-1};
 const sAt=(rd,i,t)=>rd.s[i]+(rd.s[i+1]-rd.s[i])*t;
 for(const rd of ROADS){if(rd.ring)continue;for(const end of[0,rd.pts.length-1]){const[x,z]=rd.pts[end],n=nodeAt(x,z);splits[rd.i].push({s:end?rd.len:0,n});
  for(const o of ROADS){if(o==rd)continue;const q=polyNear(o.pts,x,z);if(q.d<1.2)splits[o.i].push({s:sAt(o,q.i,q.t),n})}}}
 for(let a=0;a<ROADS.length;a++)for(let b=a+1;b<ROADS.length;b++){const ra=ROADS[a],rb=ROADS[b],A=ra.pts,B=rb.pts;
  for(let i=0;i<A.length-1;i++)for(let j=0;j<B.length-1;j++){const[p0x,p0z]=A[i],[p1x,p1z]=A[i+1],[q0x,q0z]=B[j],[q1x,q1z]=B[j+1],rx=p1x-p0x,rz=p1z-p0z,sx=q1x-q0x,sz=q1z-q0z,den=rx*sz-rz*sx;if(Math.abs(den)<1e-9)continue;
   const t=((q0x-p0x)*sz-(q0z-p0z)*sx)/den,u=((q0x-p0x)*rz-(q0z-p0z)*rx)/den;if(t<=.001||t>=.999||u<=.001||u>=.999)continue;
   const sa=sAt(ra,i,t),sb=sAt(rb,j,u);if((!ra.ring&&(sa<3||sa>ra.len-3))||(!rb.ring&&(sb<3||sb>rb.len-3)))continue;
   const n=nodeAt(p0x+rx*t,p0z+rz*t);splits[a].push({s:sa,n});splits[b].push({s:sb,n})}}
 const link=(rd,p,q,s0,s1,pts)=>{const e={a:p.n,b:q.n,pts,len:s1-s0,rd};edges.push(e);for(const k of[p.n,q.n]){const N=nodes[k];N.e.push(e);N.hw=Math.max(N.hw,rd.hw);N.rds.add(rd)}};
 for(const rd of ROADS){const L=splits[rd.i].sort((p,q)=>p.s-q.s).filter((p,i,a)=>!i||p.s-a[i-1].s>.5||p.n!=a[i-1].n);
  const piece=(s0,s1)=>{const out=[roadPt(rd,s0)];for(let i=0;i<rd.pts.length;i++)if(rd.s[i]>s0+.01&&rd.s[i]<s1-.01)out.push(rd.pts[i]);out.push(roadPt(rd,s1));return out};
  if(rd.ring){for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length];if(i<L.length-1)link(rd,p,q,p.s,q.s,piece(p.s,q.s));else link(rd,p,q,p.s,rd.len+q.s,piece(p.s,rd.len).concat(piece(0,q.s).slice(1)))}}
  else for(let i=0;i<L.length-1;i++)if(L[i].n!=L[i+1].n||L[i+1].s-L[i].s>1)link(rd,L[i],L[i+1],L[i].s,L[i+1].s,piece(L[i].s,L[i+1].s))}
 for(const N of nodes)N.deg=N.e.length}
// a route along the roads: [[x,z],...] from (sx,sz) to (tx,tz)
function roadRoute(sx,sz,tx,tz){
 const near=(x,z)=>{let b=null,bd=1e9;for(const e of REDGES){const q=polyNear(e.pts,x,z);if(q.d<bd){bd=q.d;let s=0;for(let i=0;i<q.i;i++)s+=dist(...e.pts[i],...e.pts[i+1]);s+=dist(...e.pts[q.i],q.x,q.z);b={e,s,x:q.x,z:q.z,i:q.i}}}return b};
 const A=near(sx,sz),B=near(tx,tz);if(!A||!B)return[[sx,sz],[tx,tz]];
 // the part of an edge between its start and the snapped point (or the rest of it), in travel order
 const part=(p,toA)=>{const e=p.e,head=e.pts.slice(0,p.i+1).concat([[p.x,p.z]]),tail=[[p.x,p.z]].concat(e.pts.slice(p.i+1));return toA?head.reverse():tail};
 const D=RNODES.map(()=>1e9),pr=RNODES.map(()=>null),done=new Uint8Array(RNODES.length);
 D[A.e.a]=A.s;pr[A.e.a]={st:1};if(A.e.len-A.s<D[A.e.b]){D[A.e.b]=A.e.len-A.s;pr[A.e.b]={st:1}}
 for(;;){let u=-1,b=1e9;for(let i=0;i<RNODES.length;i++)if(!done[i]&&D[i]<b){b=D[i];u=i}if(u<0)break;done[u]=1;
  for(const e of RNODES[u].e){const v=e.a==u?e.b:e.a,w=D[u]+e.len;if(w<D[v]){D[v]=w;pr[v]={u,e}}}}
 const ca=D[B.e.a]+B.s,cb=D[B.e.b]+B.e.len-B.s,same=A.e==B.e?Math.abs(A.s-B.s):1e9;
 if(Math.min(ca,cb,same)>=1e9)return[[sx,sz],[tx,tz]];
 let path;if(same<=Math.min(ca,cb)){const e=A.e,lo=A.s<B.s?A:B,hi=A.s<B.s?B:A,mid=e.pts.slice(lo.i+1,hi.i+1);path=[[lo.x,lo.z]].concat(mid,[[hi.x,hi.z]]);if(lo!=A)path.reverse()}
 else{const end=ca<=cb?B.e.a:B.e.b,chain=[];for(let v=end;pr[v]&&!pr[v].st;v=pr[v].u)chain.unshift(pr[v]);
  let first=chain.length?chain[0].u:end;path=part(A,first==A.e.a);
  for(const{u,e}of chain){const pts=e.a==u?e.pts:e.pts.slice().reverse();path=path.concat(pts.slice(1))}
  path=path.concat(part(B,end==B.e.a).reverse().slice(1))}
 return[[sx,sz]].concat(path,[[tx,tz]])}
// the ends of roads that stop at a river bank: where the barricade stands (x,z), the road's direction (dx,dz), across it (nx,nz), half its width w
function roadEnds(){const out=[];for(const rd of ROADS)if(rd.o.end){const[dx,dz]=roadDir(rd,rd.len-1),[x,z]=roadPt(rd,rd.len-1.4);out.push({x,z,dx,dz,nx:dz,nz:-dx,w:rd.hw*.9,rd})}return out}
// where roads cross a circle (the green zone's ring): [{x,z,dx,dz,rd}]
function roadsCrossCircle(cx,cz,r){const out=[];for(const rd of ROADS)for(let i=0;i<rd.pts.length-1;i++){const[ax,az]=rd.pts[i],[bx,bz]=rd.pts[i+1],dx=bx-ax,dz=bz-az,fx=ax-cx,fz=az-cz,a=dx*dx+dz*dz,b=2*(fx*dx+fz*dz),c=fx*fx+fz*fz-r*r,D=b*b-4*a*c;if(D<0||a<1e-9)continue;
 for(const t of[(-b-Math.sqrt(D))/(2*a),(-b+Math.sqrt(D))/(2*a)])if(t>=0&&t<1){const l=Math.sqrt(a);out.push({x:ax+dx*t,z:az+dz*t,dx:dx/l,dz:dz/l,rd})}}return out}

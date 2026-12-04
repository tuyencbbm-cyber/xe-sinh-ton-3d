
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
/* heights */
function rawH(x,z){
 let h=(vnoise(x+1000,z,130)-.5)*7.5+(vnoise(x,z+777,46)-.5)*2.4;
 h*=smooth(11,44,roadD(x,z));
 for(const s of stations){const k=Math.max(Math.abs(x-s.x)-27,Math.abs(z-s.z)-22,0);if(k<16)h*=smooth(0,16,k)}
 for(const y of yards){const d=dist(x,z,y.x,y.z);if(d<34)h=lerp(h,.2,1-smooth(18,34,d))}
 for(const p of ponds){const d=dist(x,z,p.x,p.z);if(d<p.r+12)h=lerp(h,-1.7,1-smooth(p.r-2,p.r+10,d))}
 const out=Math.max(-x,-z,x-WS,z-WS);if(out>0)h+=out*.14+vnoise(x,z,70)*out*.1;
 return h}
const HN=WS/2+1,HGR=new Float32Array(HN*HN);
for(let j=0;j<HN;j++)for(let i=0;i<HN;i++)HGR[j*HN+i]=rawH(i*2,j*2);
function hAt(x,z){if(x<0||z<0||x>WS||z>WS)return rawH(x,z);const X=x/2,Z=z/2,i=Math.min(HN-2,X|0),j=Math.min(HN-2,Z|0),fx=X-i,fz=Z-j,a=HGR[j*HN+i],b=HGR[j*HN+i+1],c=HGR[(j+1)*HN+i],d=HGR[(j+1)*HN+i+1];return a+(b-a)*fx+(c-a)*fz+(a-b-c+d)*fx*fz}
/* objects */
const TREEM=['tree_A','tree_B','tree_A','tree_B','pine_orange','pine_yellow'],ROCKM=['rock_A','rock_B','rock_C','rock_D','rock_E'],CARM=['car_sedan','car_taxi','car_hatchback','car_police','car_wagon'];
const CNT={};const take=m=>{CNT[m]=(CNT[m]||0)+1;return CNT[m]-1};
for(let k=0;k<5200;k++){
 const x=6+r0()*(WS-12),z=6+r0()*(WS-12),q=r0(),sc=.8+r0()*.55,ry=r0()*6.28,forest=vnoise(x+50,z-90,170);
 if(roadD(x,z)<11||inStation(x,z,6)||inYard(x,z,4)||ponds.some(p=>dist(x,z,p.x,p.z)<p.r+3)||dist(x,z,RD+6,RD+60)<16)continue;
 const dens=forest>.55?1:forest>.42?.45:.16;if(r0()>dens)continue;
 let o;
 if(q<.64){const m=forest>.62&&r0()<.35?'pine_'+(r0()<.5?'orange':'yellow'):TREEM[r0()*4|0];o={t:'tree',m,r:(m[0]=='p'?2:1.15)*sc,max:5,sc:sc*(m[0]=='p'?.85:1)}}
 else if(q<.78){const m=ROCKM[r0()*5|0];o={t:'rock',m,r:(m=='rock_A'?1.1:m=='rock_E'?1.3:1)*sc,max:5,sc}}
 else if(q<.94){o={t:'bush',m:'bush',r:.8,max:1,sc}}
 else{if(roadD(x,z)>60)continue;o={t:'wreck',m:CARM[r0()*5|0],r:2,max:1,sc:1}}
 Object.assign(o,{x,z,ry,hp:o.max,gone:0,y:hAt(x,z)});o.i=take(o.m);objs.push(o)}
for(const p of ponds)objs.push(p);
// clusters of forest decoration (no interaction)
for(let k=0;k<400&&deco.length<70;k++){const x=r0()*WS,z=r0()*WS;if(vnoise(x+50,z-90,170)<.6||roadD(x,z)<30||inStation(x,z,20)||inYard(x,z,15)||ponds.some(p=>dist(x,z,p.x,p.z)<p.r+12))continue;deco.push({x,z,ry:r0()*6.28,s:5+r0()*2,y:hAt(x,z)})}
for(const d of deco)objs.push({t:'clump',x:d.x,z:d.z,r:3.2*d.s/5.5});
const grid=Array.from({length:GN*GN},()=>[]);
const gAdd=o=>grid[clamp(o.z/CS|0,0,GN-1)*GN+clamp(o.x/CS|0,0,GN-1)].push(o);
function near(x,z,cb){const ci=x/CS|0,cj=z/CS|0;for(let j=cj-1;j<=cj+1;j++)for(let i=ci-1;i<=ci+1;i++){if(i<0||j<0||i>=GN||j>=GN)continue;const g=grid[j*GN+i];for(let k=0;k<g.length;k++)cb(g[k])}}
const solid=o=>o.t=='wreck'||o.t=='box'||o.t=='post'||o.t=='clump'||o.t=='wc'||(!o.gone&&(o.t=='tree'||o.t=='rock'));
function pushOut(e,rad,o){
 if(o.t=='box'){const dx=e.x-o.x,dz=e.z-o.z,px=o.hx+rad-Math.abs(dx),pz=o.hz+rad-Math.abs(dz);if(px>0&&pz>0){if(px<pz)e.x+=Math.sign(dx||1)*px;else e.z+=Math.sign(dz||1)*pz;return true}return false}
 const m=o.r+rad,d=dist(e.x,e.z,o.x,o.z);if(d<m&&d>0){e.x=o.x+(e.x-o.x)/d*m;e.z=o.z+(e.z-o.z)/d*m;return true}return false}
function collide(e,rad){near(e.x,e.z,o=>{if(solid(o))pushOut(e,rad,o)})}

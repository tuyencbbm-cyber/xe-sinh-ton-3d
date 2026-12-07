import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import * as SU from 'three/examples/jsm/utils/SkeletonUtils.js';
import {Sky} from 'three/examples/jsm/objects/Sky.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const T=THREE;
/* ---------- utils ---------- */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,dist=(a,b,c,d)=>Math.hypot(a-c,b-d),R=Math.random;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const angd=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(i,j){let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function vnoise(x,z,s){const X=x/s,Z=z/s,i=Math.floor(X),j=Math.floor(Z),fx=X-i,fz=Z-j,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);const a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const shade=(c,k)=>"#"+new T.Color(c).multiplyScalar(k).getHexString();
const mobile=matchMedia('(pointer:coarse)').matches;
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};

/* ---------- renderer, layout, quality ---------- */
// vd: how far the fog lets you see at most (m); pl: lamp lights near the player (each one costs every pixel some work);
// cr: characters further than this are not drawn
const QL={hi:{pr:mobile?1.6:2,sh:2048,ext:38,gr:40,bloom:1,vd:mobile?640:1e4,pl:4,cr:mobile?200:300},mid:{pr:mobile?1.25:1.5,sh:1024,ext:28,gr:28,bloom:0,vd:mobile?460:1e4,pl:mobile?2:4,cr:mobile?150:240},lo:{pr:1,sh:0,ext:0,gr:0,bloom:0,vd:mobile?320:520,pl:1,cr:mobile?110:170}};
let qual=QL[store.get('xs4_q')]?store.get('xs4_q'):(mobile?'mid':'hi'),land=store.get('xs4_land')!=='0';
// frames a second at most: a phone that redraws 60 to 120 times a second for nothing runs hot and flat
let fpsCap=+store.get('xs4_fps')||(mobile?30:60),fpsShow=store.get('xs4_fpsv')=='1';
// a computer (mouse, no touch screen): over-the-shoulder view by default, first person inside buildings; mouse sensitivity
let pcCam=!mobile&&store.get('xs4_pcc')!=='0',pcSens=+store.get('xs4_sens')||1;
const app=$('app'),cv=$('c');
const renderer=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.1,1600);
scene.fog=new T.Fog('#c8dcea',60,420);
let composer=null,bloom=null,W=innerWidth,H=innerHeight,ROT=false;
function setupPost(){if(composer){composer.dispose();composer=null;bloom=null}
 if(QL[qual].bloom){composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));bloom=new UnrealBloomPass(new T.Vector2(W/2,H/2),.2,.45,.92);composer.addPass(bloom);composer.addPass(new OutputPass())}}
const baseFov=()=>W<H?74:56;
function layout(){
 const iw=innerWidth,ih=innerHeight;ROT=land&&ih>iw*1.05;
 if(ROT){W=ih;H=iw;app.style.cssText=`position:fixed;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0;transform:rotate(90deg) translateY(-100%)`}
 else{W=iw;H=ih;app.style.cssText=`position:fixed;left:0;top:0;width:${W}px;height:${H}px`}
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,QL[qual].pr));renderer.setSize(W,H,false);cv.style.width=W+'px';cv.style.height=H+'px';
 camera.aspect=W/H;camera.fov=baseFov();camera.updateProjectionMatrix();if(composer)composer.setSize(W,H);
 document.body.classList.toggle('land',W>H);document.body.classList.toggle('short',W>H&&H<520);document.documentElement.style.setProperty('--aw',W+'px');document.documentElement.style.setProperty('--ah',H+'px');if(typeof joyHome=='function')joyHome();if(typeof applyBtns=='function')applyBtns();
}
addEventListener('resize',()=>{layout();setTimeout(layout,250)});
const toApp=e=>ROT?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
async function tryLandscape(){if(!land||!mobile)return;try{const el=document.documentElement;if(!document.fullscreenElement&&el.requestFullscreen)await el.requestFullscreen({navigationUI:'hide'})}catch(e){}try{await screen.orientation.lock('landscape')}catch(e){}setTimeout(layout,300)}

/* ---------- assets ---------- */
const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder);
const CHARS=['Barbarian','Knight','Mage','Rogue','Rogue_Hooded','Skeleton_Minion','Skeleton_Rogue'];
const LIB={},META={},CLIP={},CHR={};
const ASZ={"anims": 1594732, "c_Barbarian": 183292, "c_Knight": 184400, "c_Mage": 174440, "c_Rogue": 167068, "c_Rogue_Hooded": 55660, "c_Skeleton_Minion": 196088, "c_Skeleton_Rogue": 204236, "env": 1011672};
function fetchGlb(f,onp){return fetch('assets/'+f+'.txt').then(async r=>{if(!r.ok)throw new Error(f);const tot=ASZ[f]||1;let txt='';
 if(r.body&&r.body.getReader){const rd=r.body.getReader(),dec=new TextDecoder();let got=0;for(;;){const{done,value}=await rd.read();if(done)break;got+=value.length;txt+=dec.decode(value,{stream:true});onp(Math.min(.98,got/tot))}txt+=dec.decode()}else txt=await r.text();
 const bin=atob(txt.trim()),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
 return new Promise((ok,no)=>loader.parse(u.buffer,'',g=>{onp(1);ok(g)},no))})}
async function loadAll(onp){
 const files=['anims','env',...CHARS.map(c=>'c_'+c)],prog={};const tot=files.reduce((s,f)=>s+(ASZ[f]||1),0);
 const upd=()=>onp(Math.min(1,files.reduce((s,f)=>s+(prog[f]||0)*(ASZ[f]||1),0)/tot));
 const res=await Promise.all(files.map(f=>fetchGlb(f,p=>{prog[f]=p;upd()})));
 res[0].animations.forEach(c=>CLIP[c.name]=c);res[0].scenes.forEach(s=>{if(s.name=='dagger')LIB.dagger=s});
 res[1].scenes.forEach(s=>{LIB[s.name]=s;s.updateMatrixWorld(true);const b=new T.Box3().setFromObject(s);META[s.name]={box:b,size:b.getSize(new T.Vector3())}});
 CHARS.forEach((c,i)=>{CHR[c]=res[i+2].scene});
}

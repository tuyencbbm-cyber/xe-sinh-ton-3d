/* ---------- sound in the world: gunshots, engines, zombies ----------
   Every sound here has a place. It is heard out to HEAR (50 m): quieter, duller (the high end goes first) and further
   to one side the further away it is, and not at all past that. Everything is made from oscillators and noise, nothing
   is downloaded. All of it runs through one soft limiter and the master volume (Cài đặt → Âm lượng). */
const HEAR=50;
let NZB=null,MIXN=null,MAST=null,sndVol=+(store.get('xs4_vol')??1);if(!isFinite(sndVol))sndVol=1;
function noiseBuf(){if(!NZB){const n=AC.sampleRate*2|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;NZB=b}return NZB}
function sndOut(){if(!MAST){MAST=AC.createGain();MAST.gain.value=sndVol;MAST.connect(AC.destination)}return MAST}
// the mix ends in a soft clipper (tanh): untouched when quiet, rounding off the peaks of a loud moment instead of cracking.
// (a DynamicsCompressor would be the usual choice, but it flattens short hits like gunshots to a tenth)
function mix(){if(!MIXN){const w=AC.createWaveShaper(),n=2048,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=(i/(n-1)*2-1)*3;cv[i]=Math.tanh(x)}w.curve=cv;w.oversample='2x';
  const pre=AC.createGain();pre.gain.value=1/3;const post=AC.createGain();post.gain.value=1;pre.connect(w);w.connect(post);post.connect(sndOut());MIXN=pre;MIXN.gain.value=1/3}return MIXN}
function setVol(v){sndVol=v;store.set('xs4_vol',String(v));if(MAST)MAST.gain.setTargetAtTime(v,AC.currentTime,.05)}
// where a sound at (x,z) sits for the listener: gain, stereo pan, lowpass cutoff; null when out of earshot
function spot(x,z,own){if(own)return{g:1,pan:0,lp:20000,d:0};const d=dist(x,z,fx(),fz());if(d>=HEAR)return null;
 const e=camera.matrixWorld.elements,dx=x-camera.position.x,dz=z-camera.position.z,l=Math.hypot(dx,dz)||1,k=1-d/HEAR;
 return{g:(1-(d/HEAR)**2)/(1+d/20),pan:clamp((dx*e[0]+dz*e[2])/l,-1,1)*.75*Math.min(1,d/3),lp:500+19000*k*k*k,d}}
// one sound's way out: lowpass (distance) → gain → pan → the mix
function chain(sp,gain=1){const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=sp.lp;const g=AC.createGain();g.gain.value=sp.g*gain;lp.connect(g);
 if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=sp.pan;g.connect(p);p.connect(mix())}else g.connect(mix());return lp}
// filtered noise with an attack/decay envelope, and a tone gliding from f0 to f1
function nz(t,type,f,q,peak,att,dec,out){const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf();fl.type=type;fl.frequency.value=f;fl.Q.value=q;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+att);g.gain.exponentialRampToValueAtTime(.0004,t+att+dec);s.connect(fl);fl.connect(g);g.connect(out);s.start(t,Math.random()*1.5,att+dec+.05)}
function tone(t,type,f0,f1,dur,peak,out,att=.002){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(15,f1),t+dur);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+att);g.gain.exponentialRampToValueAtTime(.0004,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.05);return o}

/* gunshots: the crack at the muzzle (bright noise, a few ms), the blast (band of noise), the thump (a falling low tone)
   and the tail, the shot coming back off the surroundings. Far shots keep mostly the blast and the tail */
const GSND={gun:{c:.8,b:.75,bf:1500,bd:.09,t:150,tg:.55,td:.06,tl:.4,tv:.2},
 smg:{c:.6,b:.6,bf:1800,bd:.06,t:165,tg:.4,td:.04,tl:.25,tv:.14},
 rifle:{c:1,b:.9,bf:1150,bd:.13,t:110,tg:.75,td:.08,tl:.6,tv:.28},
 shotgun:{c:.7,b:1.1,bf:750,bd:.22,t:85,tg:1,td:.13,tl:.75,tv:.34},
 sniper:{c:1.1,b:1.05,bf:900,bd:.24,t:72,tg:1,td:.16,tl:1.2,tv:.4},
 mg:{c:.85,b:.85,bf:1050,bd:.1,t:95,tg:.75,td:.07,tl:.45,tv:.24},
 gatling:{c:.65,b:.7,bf:1300,bd:.06,t:125,tg:.55,td:.05,tl:.28,tv:.16},
 mortar:{c:.15,b:.8,bf:420,bd:.22,t:68,tg:1,td:.2,tl:.8,tv:.3},
 tank:{c:.5,b:1.2,bf:330,bd:.55,t:48,tg:1.3,td:.38,tl:1.9,tv:.55},
 rocket:{c:.3,b:.9,bf:650,bd:.7,t:60,tg:.7,td:.3,tl:1,tv:.35}};
let gunLast=0;
function gunSnd(k,x,z){if(!AC)return;const own=x==null,sp=spot(x,z,own);if(!sp)return;const G=GSND[k]||GSND.gun,t=AC.currentTime+.005,far=Math.min(1,sp.d/HEAR);
 // a burst of shots stacks fewer layers, so a Gatling does not pile up hundreds of nodes
 const busy=t-gunLast<.07;gunLast=t;const out=chain(sp,1.3*(1+far*1.6));   // a shot carries: it fades slower than the rest
 if(G.c>0&&far<.6)nz(t,'highpass',2600,.7,G.c*(1-far*1.5),.001,.025,out);
 nz(t,'bandpass',G.bf*(.9+Math.random()*.2),.6,G.b,.002,G.bd,out);
 tone(t,'sine',G.t,G.t*.38,G.td*2,G.tg,out);
 if(!busy||Math.random()<.3)nz(t+.02+far*.04,'lowpass',G.bf*.6,.5,G.tv*(1+far*.8),.03,G.tl*(1+far*.5),out);
 if(k=='rocket')nz(t,'bandpass',1200,1.2,.5,.08,.9,out)}

/* zombies: a groan is a buzzing (sawtooth) voice through two vowel formants, rasped by a fast tremolo, with breath noise.
   Each zombie has its own pitch (from its seed); the big ones are deep, the skeletons thin and hollow.
   g = the groan of one wandering about, a = the snarl as it strikes, d = the dying moan */
let zvN=0;
function zVoice(q,kind='g'){if(!AC||zvN>=5)return;const sp=spot(q.x,q.z);if(!sp)return;const t=AC.currentTime+.01,out=chain(sp,kind=='a'?1.25:1),big=!!q.brute,sk=!!q.sk;
 const base=(big?50:sk?118:76)*(.86+((q.seed||q.id||7)%97)/97*.28),a=kind=='a',dd=kind=='d',dur=a?.5:dd?1.3:.85+Math.random()*.9,f0=base*(a?1.45:1),f1=dd?f0*.42:f0*(.78+Math.random()*.15);
 const o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f0*.9,t);o.frequency.linearRampToValueAtTime(f0*1.12,t+dur*.25);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
 const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=4+Math.random()*3;lg.gain.value=f0*.06;lfo.connect(lg);lg.connect(o.frequency);
 const rasp=AC.createGain(),ro=AC.createOscillator(),rg=AC.createGain();rasp.gain.value=.55;ro.frequency.value=(a?34:24)+Math.random()*12;rg.gain.value=.45;ro.connect(rg);rg.connect(rasp.gain);o.connect(rasp);
 const env=AC.createGain(),pk=a?1.3:dd?1:.85;env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(pk,t+(a?.03:.14));env.gain.setValueAtTime(pk*.85,t+dur*.55);env.gain.exponentialRampToValueAtTime(.0004,t+dur);
 for(const[f,Q,gn]of[[(sk?720:470)*(big?.72:1)*(a?1.2:1),4,1],[(sk?1600:1080)*(big?.78:1)*(a?1.15:1),6,.6],[2600,3,.12]]){const bp=AC.createBiquadFilter(),gg=AC.createGain();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=Q;gg.gain.value=gn*3;rasp.connect(bp);bp.connect(gg);gg.connect(env)}
 const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=big?1400:2600;lp.connect(out);env.connect(lp);
 nz(t,'bandpass',sk?2200:1100,.9,a?.25:.09,a?.03:.12,dur,out);
 if(sk&&!a)for(let i=0;i<5;i++)nz(t+dur*.2+i*.07,'highpass',3000,.8,.14,.001,.03,out);   // the skeletons' jaw rattle
 for(const n of[o,lfo,ro]){n.start(t);n.stop(t+dur+.05)}zvN++;o.onended=()=>{zvN--}}
// every zombie within earshot groans now and then, more often the closer it is
function updZAudio(dt){if(!AC)return;const lx=fx(),lz=fz();for(const q of allZ()){if(q.st=='dead'||q.st=='rise'||q.animal)continue;const d=dist(q.x,q.z,lx,lz);if(d>HEAR)continue;
 if(q.gT==null)q.gT=.5+Math.random()*5;q.gT-=dt;if(q.gT<=0){q.gT=(d<12?2.2:d<30?3.8:6)+Math.random()*4;zVoice(q,'g')}}}

/* engines: up to three running at once, the nearest ones within earshot. A voice is a sawtooth at the firing rate, a
   square an octave down, and a band of noise (intake, tracks, water, the jet's roar), through a lowpass that opens with
   the revs. Cars and boats shift through gears, so the revs climb, drop and climb again as they speed up */
const ENG=[],ENGP=new Map();
function engVoice(){const v={o1:AC.createOscillator(),o2:AC.createOscillator(),n:AC.createBufferSource(),nf:AC.createBiquadFilter(),ng:AC.createGain(),g1:AC.createGain(),g2:AC.createGain(),lp:AC.createBiquadFilter(),g:AC.createGain(),key:null,kind:null};
 v.o1.type='sawtooth';v.o2.type='square';v.n.buffer=noiseBuf();v.n.loop=true;v.nf.type='bandpass';v.nf.Q.value=.8;v.lp.type='lowpass';v.lp.Q.value=1.5;
 v.o1.connect(v.g1);v.o2.connect(v.g2);v.n.connect(v.nf);v.nf.connect(v.ng);v.g1.connect(v.lp);v.g2.connect(v.lp);v.ng.connect(v.lp);v.lp.connect(v.g);
 if(AC.createStereoPanner){v.p=AC.createStereoPanner();v.g.connect(v.p);v.p.connect(mix())}else v.g.connect(mix());
 v.g.gain.value=0;v.o1.start();v.o2.start();v.n.start();return v}
const revs=(v,G)=>{if(v<.3)return 0;const gr=Math.min(4,v/G|0);return gr<4?.3+.7*(v-gr*G)/G:Math.min(1,.3+.7*(v-4*G)/(G*2))};
// what runs near you: your own car, war machine or boat, and other players' (their speed from how far they moved)
function engSrc(dt){const L=[];
 if(P.inCar&&C.fuel>0){const V=vt();L.push({key:'own',kind:S.van=='bus'||S.van=='camper'?'heavy':'car',x:C.x,z:C.z,v:Math.abs(C.v),vm:V.spd||25,own:1})}
 if(P.mv){const V=P.mv,T_=MVT[V.k];L.push({key:'own',kind:V.k,x:V.x,z:V.z,v:Math.abs(V.v||0),vm:T_.spd||T_.cruise||30,own:1})}
 if(P.boat&&!P.boat.T.row)L.push({key:'own',kind:'boat',x:P.boat.x,z:P.boat.z,v:Math.abs(P.boat.v||0),vm:P.boat.T.spd,own:1});
 if(NET.on)for(const[id,p]of NET.peers){if(!fresh(p))continue;const s=p.s;let kind=null,x=0,z=0,vm=25;
  if(Array.isArray(s.mv)){kind=MVK[s.mv[0]];x=+s.mv[1];z=+s.mv[3];vm=kind=='tank'?11:kind=='jet'?55:30}
  else if(Array.isArray(s.bt)){const B=FLEET[s.bt[0]];if(B&&!B.T.row){kind='boat';x=+s.bt[1];z=+s.bt[2];vm=B.T.spd}}
  else if(s.in){kind=s.vt=='bus'||s.vt=='camper'?'heavy':'car';x=+p.cx;z=+p.cz}
  if(!kind||!isFinite(x)||!isFinite(z)){ENGP.delete(id);continue}
  const o=ENGP.get(id)||{x,z,v:0};const sv=dt>0?Math.min(80,dist(x,z,o.x,o.z)/dt):0;o.v+=(sv-o.v)*Math.min(1,dt*3);o.x=x;o.z=z;ENGP.set(id,o);
  L.push({key:'p'+id,kind,x,z,v:o.v,vm})}
 return L}
function updEngines(dt){if(!AC)return;const on=running&&!paused&&!deadT,now=AC.currentTime;
 const L=on?engSrc(dt).map(s=>Object.assign(s,{sp:spot(s.x,s.z,s.own)})).filter(s=>s.sp).sort((a,b)=>a.sp.d-b.sp.d).slice(0,3):[];
 while(ENG.length<3&&L.length>ENG.length)ENG.push(engVoice());
 const free=ENG.filter(v=>!L.some(s=>s.key==v.key));
 for(const s of L){let v=ENG.find(v=>v.key==s.key);if(!v){v=free.shift();if(!v)continue;v.key=s.key;v.kind=null}
  const r=clamp(s.v/s.vm,0,1.2),k=s.kind,acc=clamp((s.v-(v.lv??s.v))/Math.max(dt,.001)/4,0,1);v.lv=s.v;
  if(v.kind!=k){v.kind=k;v.o1.type=k=='jet'?'sine':'sawtooth';v.o2.type=k=='plane'?'sawtooth':'square'}
  let f,a1,a2,nf,na,lp,gn;
  if(k=='tank'){const rv=revs(s.v,3.5);f=17+rv*26;a1=.55;a2=.5;nf=110+s.v*14;na=.55+r*.4;lp=170+rv*520;gn=.5}
  else if(k=='jet'){f=520+r*1100;a1=.05;a2=0;nf=900+r*1800;na=.95;lp=2400+r*7000;gn=.42}
  else if(k=='plane'){f=24+r*32;a1=.45;a2=.35;nf=320;na=.25;lp=500+r*1300;gn=.45}
  else if(k=='boat'){const rv=revs(s.v,4);f=30+rv*48;a1=.45;a2=.3;nf=420+s.v*25;na=.35+r*.3;lp=260+rv*1300;gn=.38}
  else{const rv=revs(s.v,k=='heavy'?5:6.5),hv=k=='heavy';f=(hv?22:27)+rv*(hv?40:58);a1=.5;a2=.35;nf=f*5;na=.12+r*.2;lp=(hv?200:240)+rv*(hv?900:1500)+acc*500;gn=.33}
  const T_=.06;v.o1.frequency.setTargetAtTime(f,now,T_);v.o2.frequency.setTargetAtTime(k=='plane'?f*2:f*.5,now,T_);v.g1.gain.setTargetAtTime(a1,now,T_);v.g2.gain.setTargetAtTime(a2,now,T_);
  v.nf.frequency.setTargetAtTime(nf,now,T_);v.ng.gain.setTargetAtTime(na,now,T_);v.lp.frequency.setTargetAtTime(Math.min(lp,s.sp.lp),now,T_);
  v.g.gain.setTargetAtTime(gn*s.sp.g*(.75+.25*Math.min(1,r+acc))*(s.own?.7:1),now,.08);if(v.p)v.p.pan.setTargetAtTime(s.sp.pan,now,.08)}
 for(const v of free){v.key=null;v.g.gain.setTargetAtTime(0,now,.12)}}
function updAudio(dt){if(!AC)return;updEngines(dt);if(running&&!paused&&!deadT)updZAudio(dt)}

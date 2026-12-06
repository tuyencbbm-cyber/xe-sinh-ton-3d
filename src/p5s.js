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
// (explosions carry further than HEAR and pass their own range RG; a position that is not a number is dropped)
function spot(x,z,own,RG=HEAR){if(own)return{g:1,pan:0,lp:20000,d:0};const d=dist(x,z,fx(),fz());if(!(d<RG))return null;
 const e=camera.matrixWorld.elements,dx=x-camera.position.x,dz=z-camera.position.z,l=Math.hypot(dx,dz)||1,k=1-d/RG;
 return{g:(1-(d/RG)**2)/(1+d/20),pan:clamp((dx*e[0]+dz*e[2])/l,-1,1)*.75*Math.min(1,d/3)||0,lp:500+19000*k*k*k,d}}
// one sound's way out: lowpass (distance) → gain → pan → the mix
function chain(sp,gain=1){const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=sp.lp;const g=AC.createGain();g.gain.value=sp.g*gain;lp.connect(g);
 if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=sp.pan;g.connect(p);p.connect(mix())}else g.connect(mix());return lp}
// filtered noise with an attack/decay envelope, and a tone gliding from f0 to f1
function nz(t,type,f,q,peak,att,dec,out){const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf();fl.type=type;fl.frequency.value=f;fl.Q.value=q;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+att);g.gain.exponentialRampToValueAtTime(.0004,t+att+dec);s.connect(fl);fl.connect(g);g.connect(out);s.start(t,Math.random()*1.5,att+dec+.05)}
function tone(t,type,f0,f1,dur,peak,out,att=.002){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(15,f1),t+dur);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+att);g.gain.exponentialRampToValueAtTime(.0004,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.05);return o}

/* gunshots, built the way a real one reaches the ear:
   - the crack: a supersonic bullet (rifles, machine guns, the sniper, the tank round) drags a shock wave, an "N" shaped
     pressure jump a fraction of a millisecond long, heard as a sharp snap just before the muzzle blast. Pistols, the SMG
     and the shotgun are slow enough to have none: theirs is a fatter "pop"
   - the blast: the gas leaving the muzzle, a burst of noise that dies in a few hundredths of a second, plus a falling
     low tone, the thump you feel in the chest. Big guns are lower and longer
   - the action: the slide, the bolt, the pump, the clatter of a mounted machine gun's breech, a brass case tinkling down
   - the surroundings: the shot comes back off the ground, the trees and the buildings (one shared reverb). The further
     away, the less of the shot itself and the more of its echo, the duller, and the later (sound travels 343 m/s) */
let RVB=null;
function rvb(){if(!RVB){const sr=AC.sampleRate,n=sr*1.5|0,b=AC.createBuffer(2,n,sr);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;
   for(let i=0;i<n;i++){const t=i/sr,k=.08+.9*Math.exp(-t*5);lp+=((Math.random()*2-1)-lp)*k;d[i]=lp*Math.exp(-t*4.2)*(t<.006?t/.006:1)*.5}
   for(const[ms,a]of[[11,.55],[19,.4],[31,.35],[47,.28],[68,.2],[96,.14],[140,.1]]){const i=(ms*(1+(c?.13:-.09)+Math.random()*.1))*sr/1000|0;if(i<n)d[i]+=a*(Math.random()<.5?-1:1)}
   let e=0;for(let i=0;i<n;i++)e+=d[i]*d[i];const k=1/Math.sqrt(e);for(let i=0;i<n;i++)d[i]*=k}   // unit energy: as loud going in as coming out
  const cv=AC.createConvolver();cv.normalize=false;cv.buffer=b;const g=AC.createGain();g.gain.value=1.4;cv.connect(g);g.connect(mix());RVB=cv}return RVB}
// the bullet's N-wave: a jump up, a straight fall to the same depth below, a jump back (ms long), cached per length
const NWB={};
function nwave(t,ms,peak,out){const sr=AC.sampleRate,key=Math.round(ms*20);let b=NWB[key];if(!b){const n=Math.max(3,ms/1000*sr|0);b=AC.createBuffer(1,n+2,sr);const d=b.getChannelData(0);for(let i=0;i<=n;i++)d[i]=1-2*i/n;NWB[key]=b}
 const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=peak;s.connect(g);g.connect(out);s.start(t)}
// a struck bit of steel: three inharmonic partials that die fast
function clank(t,f,amp,out,dec=.05){for(const[m,a]of[[1,1],[2.76,.55],[5.4,.3]]){const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f*m*(.97+Math.random()*.06);
 g.gain.setValueAtTime(amp*a,t);g.gain.exponentialRampToValueAtTime(.0004,t+dec/m**.5);o.connect(g);g.connect(out);o.start(t);o.stop(t+dec+.02)}}
/* per weapon: s crack (0 = subsonic), nw its length in ms, b/bf/bd blast loudness, brightness, decay, t/tg/td thump
   pitch, loudness, decay, w how much of it comes back as echo, m the mechanism */
const GSND={gun:{s:0,b:.95,bf:2600,bd:.07,t:170,tg:.5,td:.05,w:.35,m:'slide'},
 smg:{s:0,b:.8,bf:2900,bd:.05,t:180,tg:.4,td:.035,w:.28,m:'tick'},
 rifle:{s:.8,nw:.35,b:1,bf:1700,bd:.11,t:105,tg:.8,td:.08,w:.45},
 shotgun:{s:0,b:1.25,bf:1100,bd:.2,t:75,tg:1.1,td:.14,w:.55,m:'pump'},
 sniper:{s:.95,nw:.5,b:1.1,bf:1300,bd:.2,t:68,tg:1.1,td:.15,w:.7,m:'bolt'},
 mg:{s:.9,nw:.5,b:1.1,bf:950,bd:.13,t:60,tg:1.2,td:.12,w:.5,m:'mg'},   // the mounted heavy gun: a .50 calibre's pounding
 gatling:{s:.65,nw:.3,b:.75,bf:1600,bd:.05,t:110,tg:.6,td:.04,w:.3},
 mortar:{s:0,b:.9,bf:380,bd:.3,t:55,tg:1.1,td:.22,w:.7},
 tank:{s:.5,nw:.9,b:1.3,bf:300,bd:.5,t:40,tg:1.4,td:.4,w:1},
 rocket:{s:0,b:.9,bf:600,bd:.6,t:55,tg:.7,td:.3,w:.7}};
let gunLast=0;
function gunSnd(k,x,z){if(!AC)return;const own=x==null,sp=spot(x,z,own);if(!sp)return;const G=GSND[k]||GSND.gun,far=Math.min(1,sp.d/HEAR);
 const t=AC.currentTime+.005+sp.d/343,busy=t-gunLast<.07;gunLast=t;   // a burst stacks fewer layers, so a Gatling does not pile up nodes
 const out=chain(sp,1.15*(1+far*1.4)*(1-far*.45)),wet=AC.createGain();wet.gain.value=sp.g*1.15*(1+far*.6)*G.w*(.6+far*.8);out.connect(wet);wet.connect(rvb());
 if(G.s>0&&far<.7){const cr=AC.createBiquadFilter();cr.type='lowpass';cr.frequency.value=9000-far*6000;cr.connect(out);
  const c0=t-Math.min(.02,sp.d/2500);nwave(c0,G.nw*(1+far*2),G.s*(1-far*1.3),cr);nz(c0,'highpass',3200,.7,G.s*.35*(1-far),.0005,.012,out)}
 if(!G.s)nz(t,'bandpass',G.bf*1.5,1.1,G.b*.45,.0008,G.bd*.5,out);   // the pop of a slower round
 nz(t,'lowpass',G.bf*(.9+Math.random()*.2),.7,G.b,.0006,G.bd,out);
 tone(t,'sine',G.t,G.t*.38,G.td*2,G.tg,out,.001);
 if(!busy)tone(t,'triangle',G.t*2.1,G.t*.9,G.td,G.tg*.25,out,.001);
 if(far<.5&&(!busy||Math.random()<.25)){const m=G.m;
  if(m=='slide')clank(t+.012,2300,.12,out,.04);
  else if(m=='tick')clank(t+.01,2800,.08,out,.03);
  else if(m=='mg'){clank(t+.018,1250,.22,out,.07);if(own&&Math.random()<.35)clank(t+.25+Math.random()*.2,5200,.05,out,.12)}
  else if(m=='pump')for(const d of[.34,.5]){nz(t+d,'bandpass',1700,1.5,.25,.004,.05,out);clank(t+d+.01,1500,.13,out,.05)}
  else if(m=='bolt')for(const d of[.55,.78]){nz(t+d,'bandpass',2200,1.8,.15,.003,.04,out);clank(t+d+.006,1900,.1,out,.05)}}
 if(k=='rocket'){nz(t,'bandpass',900,.9,.45,.05,1,out);nz(t,'lowpass',260,.7,.5,.1,1.2,out)}}

/* explosions (grenade, mine, C4, shells and rockets landing, a war machine blowing up), heard out to 140 m:
   the shock front's crack, the blast (a roar of noise), a crunch in the middle that even a phone speaker plays, the
   deep thump and the long rumble rolling away, then dirt and stones pattering down, or a column of water falling back.
   r is the blast's radius: bigger is deeper and longer. Further away there is less crack and more rumble and echo */
const XRANGE=140;
function expSnd(x,z,r,wet){if(!AC)return;const sp=spot(x,z,false,XRANGE);if(!sp)return;const far=sp.d/XRANGE,sz=clamp(r/6,.4,1.6),t=AC.currentTime+.005+sp.d/343,sq=Math.sqrt(sz);
 const out=chain(sp,1.7*(1+far*.8)),w=AC.createGain();w.gain.value=sp.g*1.7*(1+far*.8)*(.5+far*1.2);out.connect(w);w.connect(rvb());
 if(far<.6){const cr=AC.createBiquadFilter();cr.type='lowpass';cr.frequency.value=7000-far*7000;cr.connect(out);nwave(t-Math.min(.03,sp.d/3000),1.1*sz,1-far*1.5,cr)}
 nz(t,'lowpass',1500*(1-far*.6)/sz**.3,.7,1.3,.001,.32*sq,out);
 nz(t,'bandpass',300,.8,1,.002,.5*sq,out);
 tone(t,'sine',70/sz**.2,22,.95*sq,1.4,out,.003);
 tone(t,'triangle',140/sz**.2,45,.4*sq,.5,out,.003);
 nz(t+.04,'lowpass',190,.6,.55,.06,1.7*sq,out);
 if(wet){nz(t+.08,'bandpass',900,.6,.55,.06,.8,out);nz(t+.55,'highpass',2200,.5,.22,.15,1.1,out)}
 else if(far<.5)for(let i=0;i<9;i++)nz(t+.3+Math.random()*1.1*sq,'bandpass',1400+Math.random()*2200,1.6,(.06+Math.random()*.1)*(1-far*1.6),.001,.035,out)}
// the flashbang: a hard, bright bang, short, with a ringing echo; out to 90 m
function flashSnd(x,z){if(!AC)return;const sp=spot(x,z,false,90);if(!sp)return;const far=sp.d/90,t=AC.currentTime+.005+sp.d/343;
 const out=chain(sp,1.5*(1+far*.8)),w=AC.createGain();w.gain.value=sp.g*1.5*(1+far*.8)*(.7+far*1.2);out.connect(w);w.connect(rvb());
 if(far<.7)nwave(t,.45,1-far*1.3,out);
 nz(t,'bandpass',2300,.9,1.1,.0008,.09,out);nz(t,'lowpass',900,.7,.8,.001,.16,out);tone(t,'sine',190,60,.22,.75,out,.001)}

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

/* engines: up to three running at once, the nearest ones within earshot.
   A piston engine's sound is its exhaust: one pressure pulse per cylinder firing. A four-cylinder four-stroke fires twice
   per turn of the crank, so its note is rpm/30 (idle 800 rpm ≈ 27 Hz, 5000 rpm ≈ 167 Hz); a six-cylinder diesel fires
   rpm/20. The pulses are a waveform rich in harmonics, shaped by the exhaust's resonance (a peaking filter), with a
   half-rate rumble from the crank and a little unsteadiness at idle. Over it: road and tyre noise rising with speed,
   tracks clattering, water slapping. Opening the throttle makes it louder and brighter.
   A propeller plane drones at the blades' passing rate (rpm × blades / 60, about 70–95 Hz), soft and low.
   A jet is mostly broadband roar from its exhaust, low and wide, with only a faint fan whine on top */
const ENG=[],ENGP=new Map(),EWV={};
function engWave(k){if(!EWV[k]){const n=40,re=new Float32Array(n+1),im=new Float32Array(n+1);let s=k=='prop'?777:k=='dsl'?4242:1234;
  for(let i=1;i<=n;i++){s=s*16807%2147483647;const ph=s/2147483647*6.2832,a=k=='prop'?1/i**1.35:k=='dsl'?Math.exp(-i/18)/i**.45:Math.exp(-i/11)/i**.55*(i%2?1:1.25);re[i]=a*Math.cos(ph);im[i]=a*Math.sin(ph)}
  EWV[k]=AC.createPeriodicWave(re,im)}return EWV[k]}
function engVoice(){const v={o1:AC.createOscillator(),o2:AC.createOscillator(),jit:AC.createOscillator(),jg:AC.createGain(),jn:AC.createGain(),n:AC.createBufferSource(),nf:AC.createBiquadFilter(),ng:AC.createGain(),
  g1:AC.createGain(),g2:AC.createGain(),res:AC.createBiquadFilter(),lp:AC.createBiquadFilter(),g:AC.createGain(),key:null,kind:null};
 v.o2.type='sine';v.jit.type='triangle';v.n.buffer=noiseBuf();v.n.loop=true;v.nf.type='bandpass';v.nf.Q.value=.8;v.res.type='peaking';v.res.Q.value=1.2;v.lp.type='lowpass';v.lp.Q.value=.9;
 v.jit.connect(v.jg);v.jg.connect(v.o1.frequency);v.jg.connect(v.o2.frequency);v.jg.gain.value=0;v.jit.connect(v.jn);v.jn.connect(v.ng.gain);v.jn.gain.value=0;
 v.o1.connect(v.g1);v.o2.connect(v.g2);v.g1.connect(v.res);v.g2.connect(v.res);v.res.connect(v.lp);v.n.connect(v.nf);v.nf.connect(v.ng);v.ng.connect(v.lp);v.lp.connect(v.g);
 if(AC.createStereoPanner){v.p=AC.createStereoPanner();v.g.connect(v.p);v.p.connect(mix())}else v.g.connect(mix());
 v.g.gain.value=0;v.g1.gain.value=0;v.g2.gain.value=0;v.ng.gain.value=0;for(const o of[v.o1,v.o2,v.jit,v.n])o.start();return v}
// where in its rev range an engine is (0..1): it climbs through a gear, drops at the shift, climbs again
const revs=(v,G)=>{if(v<.3)return 0;const gr=Math.min(4,v/G|0);return gr<4?.3+.7*(v-gr*G)/G:Math.min(1,.3+.7*(v-4*G)/(G*2))};
// what runs near you: your own car, war machine or boat, and other players' (their speed from how far they moved)
function engSrc(dt){const L=[];
 if(P.inCar&&C.fuel>0){const V=vt();L.push({key:'own',kind:S.van=='bus'||S.van=='camper'?'heavy':'car',x:C.x,z:C.z,v:Math.abs(C.v),vm:V.spd||25,own:1})}
 if(P.mv){const V=P.mv,T_=MVT[V.k];L.push({key:'own',kind:V.k,x:V.x,z:V.z,v:Math.abs(V.v||0),vm:T_.spd||T_.cruise||30,own:1})}
 const bk=B=>B.k=='big'?'ship':B.k=='mil'?'patrol':'boat';
 if(P.boat&&!P.boat.T.row)L.push({key:'own',kind:bk(P.boat),x:P.boat.x,z:P.boat.z,v:Math.abs(P.boat.v||0),vm:P.boat.T.spd,own:1});
 if(NET.on)for(const[id,p]of NET.peers){if(!fresh(p))continue;const s=p.s;let kind=null,x=0,z=0,vm=25;
  if(Array.isArray(s.mv)){kind=MVK[s.mv[0]];x=+s.mv[1];z=+s.mv[3];vm=kind=='tank'?11:kind=='jet'?55:30}
  else if(Array.isArray(s.bt)){const B=FLEET[s.bt[0]];if(B&&!B.T.row){kind=bk(B);x=+s.bt[1];z=+s.bt[2];vm=B.T.spd}}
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
  if(v.kind!=k){v.kind=k;if(k=='jet')v.o1.type='sine';else v.o1.setPeriodicWave(engWave(k=='plane'?'prop':k=='heavy'||k=='tank'||k=='ship'||k=='patrol'?'dsl':'eng'));
   if(k=='patrol')v.o2.setPeriodicWave(engWave('dsl'));else v.o2.type='sine';v.nf.type=k=='jet'||k=='plane'||k=='ship'?'lowpass':'bandpass';v.nf.Q.value=k=='tank'?1.6:k=='jet'?.5:k=='patrol'?.6:.8}
  let f,f2,a1,a2,nf,na,rf,rg,lp,gn,jf,jd,jn=0;
  if(k=='tank'){const rv=revs(s.v,3.5);f=24+rv*40;f2=f*.5;a1=.5;a2=.45;nf=140+s.v*30;na=.18+r*.5;rf=60;rg=8;lp=200+rv*600+acc*300;gn=.5;jf=3.2;jd=.05}
  else if(k=='jet'){f=1100+r*700;f2=36+r*22;a1=.012;a2=.22;nf=260+r*700;na=1;rf=150;rg=4;lp=700+r*1300;gn=.48;jf=.7;jd=.004}
  else if(k=='plane'){f=40+r*46;f2=f*.5;a1=.6;a2=.25;nf=420;na=.06+r*.18;rf=95;rg=5;lp=380+r*520;gn=.46;jf=1.3;jd=.008}
  else if(k=='boat'){const rv=revs(s.v,4);f=30+rv*150;f2=f*.5;a1=.5;a2=.2;nf=500+s.v*30;na=.1+r*.3;rf=120;rg=6;lp=220+rv*1400+acc*400;gn=.38;jf=6.5;jd=.03*(1-rv*.7);jn=na*.25}
  else if(k=='ship'){const rv=revs(s.v,2.6);f=30+rv*60;f2=f*.5;a1=.6;a2=.55;nf=260+s.v*35;na=.12+r*.45;rf=55;rg=9;lp=150+rv*500+acc*300;gn=.4;jf=2.2;jd=.05;jn=na*.4}
  else if(k=='patrol'){const rv=revs(s.v,4);f=36+rv*100;f2=f*1.013;a1=.5;a2=.42;nf=600+s.v*40;na=.15+r*.5;rf=80;rg=7;lp=220+rv*1100+acc*400;gn=.5;jf=3;jd=.02;jn=na*.3}
  else if(k=='heavy'){const rv=revs(s.v,5);f=32+rv*83;f2=f*.5;a1=.6;a2=.25;nf=200+s.v*10;na=.03+r*.3;rf=70;rg=7;lp=160+rv*700+acc*500;gn=.38;jf=4;jd=.04*(1-rv*.6)}
  else{const rv=revs(s.v,6.5);f=26.7+rv*140;f2=f*.5;a1=.55;a2=.18;nf=250+s.v*14;na=.02+r*.28;rf=95;rg=7;lp=180+rv*1100+acc*700;gn=.36;jf=5.7;jd=.03*(1-rv*.7)}
  const T_=.06;v.o1.frequency.setTargetAtTime(f,now,T_);v.o2.frequency.setTargetAtTime(f2,now,T_);v.g1.gain.setTargetAtTime(a1,now,T_);v.g2.gain.setTargetAtTime(a2,now,T_);
  v.jit.frequency.setTargetAtTime(jf,now,T_);v.jn.gain.setTargetAtTime(jn,now,T_);v.jg.gain.setTargetAtTime(f2*jd,now,T_);v.res.frequency.setTargetAtTime(rf,now,T_);v.res.gain.setTargetAtTime(rg,now,T_);
  v.nf.frequency.setTargetAtTime(nf,now,T_);v.ng.gain.setTargetAtTime(na,now,T_);v.lp.frequency.setTargetAtTime(Math.min(lp,s.sp.lp),now,T_);
  v.g.gain.setTargetAtTime(gn*s.sp.g*(.72+.28*Math.min(1,r+acc))*(s.own?.7:1),now,.08);if(v.p)v.p.pan.setTargetAtTime(s.sp.pan,now,.08)}
 for(const v of free){v.key=null;v.g.gain.setTargetAtTime(0,now,.12)}}
function updAudio(dt){if(!AC)return;updEngines(dt);if(running&&!paused&&!deadT)updZAudio(dt)}

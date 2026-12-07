/* ---------- menu ---------- */
function openMenu(t){const nt=t||tab;if(nt!=tab)$('mbody').scrollTop=0;tab=nt;paused=true;inp.shoot=inp.act=0;document.body.classList.add('menu');$('menu').classList.remove('hide');renderMenu()}
function closeMenu(){paused=false;document.body.classList.remove('menu');$('menu').classList.add('hide');save()}
function toggleMenu(){if(!running||!$('dlg').classList.contains('hide'))return;paused?closeMenu():openMenu()}
$('mClose').onclick=closeMenu;
$('tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b){if(tab!=b.dataset.tab)$('mbody').scrollTop=0;tab=b.dataset.tab;renderMenu()}});
$('mbody').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const[a,k]=b.dataset.a.split(':');
 if(a=='use')useItem(k);else if(a=='wpn'){S.wpn=k;if(!P.act&&!P.inCar)showItem(pl,handItem());snd(.05,.2,3000)}else if(a=='craft')craft(k);else if(a=='sleep')sleep();else if(a=='wc'){closeMenu();wc()}
 else if(a=='tank'){if(S.tank>=10){S.tank-=10;if(k=='fill')add('bottle',1);else{S.water=Math.min(100,S.water+40);S.pee=Math.min(100,S.pee+12)}msg(k=='fill'?'Đổ đầy 1 chai':'Uống nước từ bồn')}}
 else if(a=='q'){qual=k;store.set('xs4_q',k);applyQual()}
 else if(a=='fps'){fpsCap=+k;store.set('xs4_fps',k)}
 else if(a=='lay'){startEdit();return}
 else if(a=='vol'){au();if(AC)setVol(+k);else{sndVol=+k;store.set('xs4_vol',k)}if(sndVol>0)snd(.08,.3,1200)}else if(a=='pcc'){pcCam=k=='1';store.set('xs4_pcc',k)}else if(a=='sens'){pcSens=+k;store.set('xs4_sens',k)}else if(a=='fpsv'){fpsShow=k=='1';store.set('xs4_fpsv',k);$('fpsI').classList.toggle('hide',!fpsShow)}
 else if(a=='land'){land=k=='1';store.set('xs4_land',land?'1':'0');layout();if(land)tryLandscape()}
 else if(a=='tp')tpTo(+k);else if(a=='inv8')copyInvite();else if(a=='leave'){netLeave();msg('Đã thoát thế giới chung, quay về chơi một mình')}else if(a=='join')showJoin();else if(/^ac(pw|out|quit|re)$/.test(a))accAct(a);else if(a[0]=='p'&&/^p(new|join|inv|leave|kick)$/.test(a))partyAct(a,k);
 else if(a=='buy')buy(k);else if(a=='furn')buyFurn(k);else if(a=='arm')buyArm(k);else if(a=='van')setVan(k);else if(a=='tow')towCar();else if(a=='mod')buyMod(k);
 else if(a=='sell1'||a=='sellall'){const n=a=='sell1'?1:S.inv[k]||0;if(n>0&&S.inv[k]>=n){S.inv[k]-=n;S.money+=n*SELL[k];snd(.1,.2,2400)}}
 if(running&&paused)renderMenu()});
function gotGun(k){if(!giveGun(k)){msg('Bạn đã có '+GUNS[k].n.toLowerCase()+' rồi');return false}S.wpn=k;if(!P.act&&!P.inCar)showItem(pl,k);msg('Đã mua '+GUNS[k].n.toLowerCase()+' (tặng '+GUNS[k].gift+' viên)! Bấm nút vũ khí cạnh nút Ngồi để đổi');return true}
function buy(k){const g=SHOP_BUY.find(x=>x.k==k);if(!g||S.money<g.p)return msg('Không đủ tiền');
 if(GUNS[k]){if(!gotGun(k))return}else if(k=='fuel'){if(C.fuel>=fuelMax()-1)return msg('Bình xăng đã đầy');C.fuel=Math.min(fuelMax(),C.fuel+10)}else if(k=='repair'){if(C.hp>=carMax())return msg('Xe đang nguyên vẹn');C.hp=carMax()}else add(k,g.q);
 S.money-=g.p;snd(.1,.2,2400)}
function buyArm(k){const g=ARMS.find(x=>x.k==k);if(!g)return;if(!P.safe)return msg('Chỉ mua được trong Vùng Xanh');if(S.money<g.p)return msg('Không đủ tiền');
 if(GUNS[k]){if(!gotGun(k))return}else{add(k,g.q);msg('Đã mua '+g.n.toLowerCase())}S.money-=g.p;snd(.1,.2,2400)}
const carAtLot=()=>inSafe(C.x,C.z),TOW=150;
// a tow truck brings the van to the lot in front of the dealer, wherever it was left
function towCar(){if(carAtLot()||P.inCar||!P.safe)return;if(S.money<TOW)return msg('Không đủ tiền thuê xe kéo');S.money-=TOW;
 C.x=331;C.z=352;C.a=Math.PI/2;C.v=C.vx=C.vz=0;collide(C,1.3);msg('Xe đã được kéo về bãi đại lý: -$'+TOW);snd(.3,.3,500)}
function setVan(k){const V=VT[k];if(!V||S.van==k)return;if(!carAtLot())return msg('Lái xe vào Vùng Xanh để đổi xe');
 if(!S.vans[k]){if(S.money<V.p)return msg('Không đủ tiền');S.money-=V.p;S.vans[k]=1;if(V.mil){add('rocket',8);add('mgammo',200)}msg('Đã mua '+V.n+'!'+(V.mil?' Tặng 8 tên lửa và 200 viên đạn súng máy.':'')+' Nội thất và đồ độ được chuyển sang xe mới')}else msg('Đã đổi sang '+V.n);
 S.van=k;buildVehicle(k);C.hp=carMax();C.fuel=Math.min(C.fuel,fuelMax());snd(.3,.3,500)}
function buyMod(id){const m=MODS.find(x=>x.id==id);if(!m||hasMod(id))return;if(!carAtLot())return msg('Lái xe vào Vùng Xanh để độ xe');if(S.money<m.p)return msg('Không đủ tiền');
 S.money-=m.p;S.mods[id]=1;if(id=='mg')add('mgammo',100);msg('Đã độ: '+m.n+(id=='mg'?' (tặng 100 viên đạn súng máy)':''));snd(.3,.3,700)}
const MILICON=`<div class="ic veh"><svg viewBox="0 0 40 28"><path d="M5.5 7.2V3.4" stroke="#222" stroke-width="1"/><path d="M2.8 2q2.7 2.6 5.4 0" fill="none" stroke="#c4cabd" stroke-width="1.4"/><circle cx="5.5" cy="1.6" r=".7" fill="#ff3a2a"/>`+
 `<rect x="9" y="4" width="5.4" height="3" rx=".6" fill="#3d4530" stroke="#222" stroke-width=".6"/><circle cx="14" cy="4.9" r=".55" fill="#c8402e"/><circle cx="14" cy="6.2" r=".55" fill="#c8402e"/>`+
 `<rect x="16.4" y="4.6" width="3" height="2.6" rx=".5" fill="#6a7078" stroke="#222" stroke-width=".5"/><path d="M18.8 5.4h6.2" stroke="#9aa0a8" stroke-width="1.1"/>`+
 `<path d="M3 20.5V8.8Q3 7.2 4.6 7.2H25.2l3.8 5.3h5.6q2.6 0 2.6 2.6v5.4z" fill="#5b6445" stroke="#222" stroke-width="1"/>`+
 `<path d="M5 16.5q3-2 6 0t5 .6v2.4H5z" fill="#3d4530"/><path d="M19 14.6q3-1.6 5 .4t4.5 0v2.2H19z" fill="#8a7a52"/><ellipse cx="9" cy="10.4" rx="2.6" ry="1.2" fill="#8a7a52"/><path d="M30 16.5q2-1 4 0v1.5h-4z" fill="#3d4530"/>`+
 `<path d="M25.8 8.2l2.7 3.9h-2.7z" fill="#3d4b57"/><rect x="19.2" y="9" width="4.2" height="3" rx=".4" fill="#3d4b57"/><rect x="13.4" y="9" width="4.2" height="3" rx=".4" fill="#3d4b57"/><path d="M18.4 8v12" stroke="#2a2e24" stroke-width=".6"/>`+
 `<rect x="35.6" y="15.6" width="2.8" height="4.6" rx=".6" fill="#222"/><rect x="1.6" y="16" width="1.6" height="4" fill="#222"/>`+
 `<circle cx="10" cy="21.2" r="4.4" fill="#222"/><circle cx="10" cy="21.2" r="1.6" fill="#8a8e88"/><circle cx="30" cy="21.2" r="4.4" fill="#222"/><circle cx="30" cy="21.2" r="1.6" fill="#8a8e88"/></svg></div>`;
function vanIcon(k){const V=VT[k];if(V.mil)return MILICON;return`<div class="ic veh"><svg viewBox="0 0 40 28"><rect x="${V.bus?2:5}" y="5" width="${V.bus?31:25}" height="15" rx="3" fill="${V.c1}" stroke="#222" stroke-width="1"/><rect x="${V.bus?2:5}" y="13" width="${V.bus?31:25}" height="3" fill="${V.c2}"/><path d="M${V.bus?33:30} 9h3q3 0 3 4v7h-6z" fill="${V.c2}" stroke="#222" stroke-width="1"/><rect x="${V.bus?7:9}" y="7" width="6" height="4" rx="1" fill="#3d4b57"/><rect x="${V.bus?17:17}" y="7" width="6" height="4" rx="1" fill="#3d4b57"/><circle cx="11" cy="21" r="${3.2*V.wh}" fill="#222"/><circle cx="31" cy="21" r="${3.2*V.wh}" fill="#222"/></svg></div>`}
function buyFurn(id){const f=FURN.find(x=>x.id==id);if(!f||S.furn[id]||S.money<f.p)return;S.money-=f.p;S.furn[id]=1;if(id=='armor')C.hp+=100;msg('Đã lắp: '+f.n)}
function vanSVG(){
 let s=`<svg id="van" viewBox="0 0 340 150"><rect x="2" y="2" width="336" height="146" rx="26" fill="#e9dcc0" stroke="${S.furn.armor?'#6b7178':'#2a9d8f'}" stroke-width="${S.furn.armor?7:4}"/><rect x="8" y="8" width="316" height="134" rx="20" fill="#b9a789"/><rect x="236" y="12" width="50" height="126" fill="#a39274"/><rect x="246" y="20" width="34" height="40" rx="6" fill="#3d4b57"/><rect x="246" y="90" width="34" height="40" rx="6" fill="#3d4b57"/><text x="263" y="78" font-size="10" text-anchor="middle" fill="#2c2418">Ghế lái</text><path d="M292 12h18q14 0 18 20v86q-4 20-18 20h-18z" fill="#25323d"/>`;
 for(const f of FURN){if(!f.r)continue;const[x,y,w,h]=f.r,own=S.furn[f.id];
  s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${own?FCOL[f.id]:'none'}" stroke="${own?'rgba(0,0,0,.25)':'#7b6c54'}" stroke-dasharray="${own?0:'5 4'}" stroke-width="2"/><text x="${x+w/2}" y="${y+h/2+4}" font-size="${w<45?9.5:11}" font-weight="700" text-anchor="middle" fill="${own?(f.id=='fridge'||f.id=='toilet'?'#222':'#fff'):'#6b5d47'}">${own?(f.id=='tank'?(S.tank|0)+'L':f.id=='toilet'?'WC':f.n.split(' ')[0]):'trống'}</text>`}
 return s+'</svg>';
}
const needHTML=n=>Object.keys(n).map(k=>`<span class="${(S.inv[k]||0)>=n[k]?'ok':'no'}">${ITEMS[k].n} ${S.inv[k]||0}/${n[k]}</span>`).join(' · ');
const SVGI={gun:'<svg viewBox="0 0 32 32"><rect x="3" y="8" width="25" height="7" rx="1.5" fill="#aab3bd"/><rect x="25" y="10" width="4" height="3" fill="#6d7680"/><path d="M7 15h8l-1.5 11H6.5z" fill="#7a5236"/><path d="M14 15h4v4.5h-4" fill="none" stroke="#6d7680" stroke-width="1.6"/></svg>',
 smg:'<svg viewBox="0 0 40 24"><rect x="9" y="7" width="17" height="6" rx="1.5" fill="#4a4f56"/><rect x="26" y="9" width="8" height="2.5" fill="#2a2d32"/><rect x="16" y="13" width="4" height="9" rx="1" fill="#2a2d32"/><path d="M11 13h4l-1 6h-4z" fill="#2a2d32"/><path d="M9 9h-6v2h4v3h-3" fill="none" stroke="#2a2d32" stroke-width="1.6"/></svg>',
 rifle:'<svg viewBox="0 0 40 24"><rect x="10" y="8" width="15" height="5" rx="1" fill="#3a3e44"/><rect x="25" y="9" width="13" height="2" fill="#2a2d32"/><rect x="22" y="8.5" width="6" height="4" fill="#8a5a32"/><path d="M17 13h4l2 8h-3z" fill="#2a2d32"/><path d="M12 13h3l-1 5h-3z" fill="#8a5a32"/><path d="M10 9l-8 1v5l8-1z" fill="#8a5a32"/></svg>',
 sniper:'<svg viewBox="0 0 40 24"><rect x="10" y="9" width="15" height="4" rx="1" fill="#4a5a44"/><rect x="25" y="10" width="14" height="1.6" fill="#1e2024"/><rect x="13" y="5" width="9" height="2.6" rx="1.2" fill="#1e2024"/><path d="M14 13h3l-1 5h-3z" fill="#1e2024"/><path d="M10 10l-8 1v5l8-2z" fill="#4a5a44"/><path d="M30 12l-2 7M31 12l2 7" stroke="#1e2024" stroke-width="1"/></svg>',
 rammo:'<svg viewBox="0 0 32 32">'+[7,14,21].map(x=>`<rect x="${x}" y="12" width="5" height="15" rx="1" fill="#c9a03a"/><path d="M${x} 12q2.5-11 5 0z" fill="#8a8e94"/>`).join('')+'</svg>',
 mgammo:'<svg viewBox="0 0 32 32">'+[4,10,16,22].map((x,i)=>`<rect x="${x}" y="${12+i}" width="5" height="12" rx="1" fill="#c9a03a"/><path d="M${x} ${12+i}q2.5-8 5 0z" fill="#b0563a"/>`).join('')+'<rect x="3" y="24" width="26" height="3" fill="#4a4e54"/></svg>',
 ammo:'<svg viewBox="0 0 32 32">'+[6,13,20].map(x=>`<rect x="${x}" y="13" width="6" height="13" rx="1" fill="#d9a441"/><path d="M${x} 13q3-9 6 0z" fill="#c26a3a"/>`).join('')+'</svg>'};
const ICO={wood:'🪵',stone:'🪨',gold:'🪙',berry:'🫐',can:'🥫',bottle:'💧',soup:'🍲',scrap:'🔩',cloth:'🧵',bandage:'🩹',meat:'🥩',steak:'🍖',fish:'🐟',grill:'🍢',canh:'🍜',lau:'🥘',hide:'🦌',shell:'🧨',medkit:'💊',trap:'🪤',flare:'🎆',rod:'🎣',bat:'🏏',jacket:'🧥',shotgun:'🔫',jerry:'⛽',kit:'🔧',knife:'🗡️',axe:'🪓',pick:'⛏️',fire:'🔥',fuel:'⛽',repair:'🔧',bed:'🛏️',sofa:'🛋️',fridge:'🧊',stove:'🍳',tank:'🚰',bench:'🧰',toilet:'🚽',armor:'🛡️',lights:'💡',solar:'☀️',ram:'🚧',mg:'🎯',cage:'🔲',turbo:'🏎️',xtank:'🛢️'};
const ic=k=>`<div class="ic">${SVGI[k]||ICO[k]||'📦'}</div>`;
const TABN={inv:'Túi đồ',craft:'Chế tạo',van:'Nhà xe',shop:'Cửa hàng',arms:'Vũ khí · Vùng Xanh',cars:'Đại lý xe · Vùng Xanh',set:'Cài đặt'};
const ST=[['hp','Máu','#e5484d'],['food','No bụng','#e8932b'],['water','Nước','#3d9be0'],['energy','Năng lượng','#9b7be0'],['pee','Buồn vệ sinh','#d8b93a']];
const mbar=(n,v,mx,c)=>`<div class="stat"><b>${n}<span>${v|0}${mx!=100?'/'+mx:''}</span></b><i><u style="width:${clamp(v/mx*100,0,100)}%;background:${c}"></u></i></div>`;
function effTxt(it){if(it.place)return it.x||(it===ITEMS.trap?'Đặt xuống đất, đâm zombie 6 lần':'Gọi thùng tiếp tế thả dù gần bạn');return it.u?Object.entries(it.u).filter(([a])=>a!='pee').map(([a,b])=>(b>0?'+':'')+b+' '+({food:'no',water:'nước',energy:'năng lượng',hp:'máu'})[a]).join(', '):it.car=='fuel'?'+20 lít xăng (gần xe)':it.car?'Sửa xe, tàu, xe tăng, máy bay (đứng gần)':'Nguyên liệu'}
function renderMenu(){
 if(!P.safe&&(tab=='arms'||tab=='cars'))tab='inv';
 for(const b of document.querySelectorAll('#tabs [data-tab]')){b.classList.toggle('on',b.dataset.tab==tab);if(b.dataset.tab=='arms'||b.dataset.tab=='cars')b.classList.toggle('hide',!P.safe)}
 $('mWho').textContent=S.char.name;$('mMoney').textContent='$'+S.money;$('mTitle').textContent=TABN[tab]||'';$('mInfo').textContent=tab=='shop'||!W||W<H?'$'+S.money:'';
 let h='';
 if(tab=='inv'){
  h+=`<div class="stats">${ST.map(([k,n,c])=>mbar(n,S[k],100,c)).join('')}</div><p class="note">Đã hạ ${S.kills} zombie${comp?` · Đồng đội ${comp.name}: ${comp.hp|0}/100 máu`:''}</p>`;
  const w=curW();
  h+=`<h3>Vũ khí</h3><div class="grid"><div class="card ${w=='knife'?'on':''}">${ic(S.tools.bat?'bat':'knife')}<div class="t"><b>${S.tools.bat?'Gậy đinh':'Dao găm'}</b><small>Cận chiến, không cần đạn${S.tools.bat?', đánh mạnh':''}</small></div>${w=='knife'?'<span class="chip y">Đang cầm</span>':'<button class="btn" data-a="wpn:knife">Cầm</button>'}</div>`;
  for(const k of GUNK){const G=GUNS[k];h+=S.tools[k]?`<div class="card ${w==k?'on':''}">${ic(k)}<div class="t"><b>${G.n}</b><small>Băng ${magOf(k)}/${magCap(k)} · dự trữ ${S.inv[G.am]||0} ${ITEMS[G.am].n.toLowerCase()}</small></div>${w==k?'<span class="chip y">Đang cầm</span>':`<button class="btn" data-a="wpn:${k}">Cầm</button>`}</div>`
   :`<div class="card dim">${ic(k)}<div class="t"><b>${G.n}</b><small>Chưa có · ${G.rare?'hiếm, chỉ lục được ở căn cứ quân sự':(k=='gun'||k=='shotgun'?'trạm xăng hoặc ':'')+'Vùng Xanh'}</small></div></div>`}
  h+='</div>';
  const ks=Object.keys(ITEMS).filter(k=>S.inv[k]>0),use=ks.filter(k=>ITEMS[k].v),mat=ks.filter(k=>!ITEMS[k].v);
  h+='<h3>Đồ dùng</h3>';
  h+=use.length?`<div class="grid">${use.map(k=>{const it=ITEMS[k];return`<div class="card">${ic(k)}<div class="t"><b>${it.n} <span class="q">x${S.inv[k]}</span></b><small>${effTxt(it)}</small></div><button class="btn" data-a="use:${k}">${it.v}</button></div>`}).join('')}</div>`
   :'<div class="empty">Chưa có đồ ăn, nước hay đồ dùng. Hái quả mọng ở bụi cây hoặc mua ở trạm xăng.</div>';
  h+='<h3>Nguyên liệu</h3>';
  h+=mat.length?`<div class="grid sm">${mat.map(k=>`<div class="card">${ic(k)}<div class="t"><b>${ITEMS[k].n}</b></div><span class="q">x${S.inv[k]}</span></div>`).join('')}</div>`
   :'<div class="empty">Chặt cây, đập đá, lục xe hỏng ven đường để kiếm nguyên liệu.</div>';
  h+=`<h3>Công cụ</h3><div class="grid sm">${[['axe','Rìu đá'],['pick','Cuốc đá'],['rod','Cần câu'],['bat','Gậy đinh'],['jacket','Áo khoác da']].map(([k,n])=>`<div class="card ${S.tools[k]?'':'dim'}">${ic(k)}<div class="t"><b>${n}</b><small>${S.tools[k]?'Đã có':'Chưa có · xem Chế tạo'}</small></div></div>`).join('')}</div>`;
 }else if(tab=='craft'){
  h+='<div class="grid lg">';
  for(const r of RECIPES){const own=r.tool&&S.tools[r.id],ok=hasNeed(r.need)&&!own&&(!r.req||canReq(r.req));
   h+=`<div class="card col"><div class="hd">${ic(r.id)}<div class="t"><b>${r.n}</b><small>${r.d}</small></div></div><div class="cf"><div class="need">${needHTML(r.need)}</div><button class="btn o" data-a="craft:${r.id}" ${ok?'':'disabled'}>${own?'Đã có':'Chế'}</button></div></div>`}
  h+='</div>';
 }else if(tab=='van'){
  h+=`<h3 style="margin-top:0">${vt().n}</h3><div class="stats">${mbar("Xăng",C.fuel,fuelMax(),"#e0a526")}${mbar("Thân xe",Math.max(0,C.hp),carMax(),"#2a9d8f")}${S.furn.tank?mbar("Bồn nước",S.tank,50,'#3d9be0'):''}</div>`;
  h+=`<h3>Bên trong xe</h3>${vanSVG()}<div class="chips">${['armor','lights','solar'].map(id=>{const f=FURN.find(x=>x.id==id);return`<span class="chip ${S.furn[id]?'y':''}">${ICO[id]} ${f.n}${S.furn[id]?'':' (chưa lắp)'}</span>`}).join('')}${MODS.map(m=>`<span class="chip ${hasMod(m.id)?'y':''}">${ICO[m.id]} ${m.n}${hasMod(m.id)?'':' (chưa độ)'}</span>`).join('')}</div>`;
  h+=`<h3>Dùng trong xe</h3><div class="grid">`;
  h+=`<div class="card">${ic('bed')}<div class="t"><b>Ngủ</b><small>${S.furn.bed?'Ngủ đến sáng nếu không có zombie gần':'Cần giường gấp'}</small></div><button class="btn" data-a="sleep" ${S.furn.bed?'':'disabled'}>Ngủ</button></div>`;
  h+=`<div class="card">${ic('toilet')}<div class="t"><b>Toilet mini</b><small>${S.furn.toilet?'Buồn vệ sinh: '+(S.pee|0)+'%':'Chưa lắp'}</small></div><button class="btn" data-a="wc" ${S.furn.toilet&&nearCar()&&S.pee>=10?'':'disabled'}>Đi</button></div>`;
  if(S.furn.tank)h+=`<div class="card col"><div class="hd">${ic('tank')}<div class="t"><b>Bồn nước ${S.tank|0}/50 lít</b><small>Tự đầy khi trời mưa</small></div></div><div class="cf"><button class="btn" data-a="tank:drink" ${S.tank>=10?'':'disabled'}>Uống</button><button class="btn" data-a="tank:fill" ${S.tank>=10?'':'disabled'}>Đổ đầy chai</button></div></div>`;
  h+='</div><p class="note">Mua nội thất ở tab Cửa hàng khi đỗ xe tại trạm xăng. Đổi xe mới và độ xe ở đại lý trong Vùng Xanh.</p>';
 }else if(tab=='arms'){
  if(!P.safe)h+=`<div class="empty">Cửa hàng vũ khí chỉ mở trong Vùng Xanh.<br>Mở bản đồ và bấm "🛡 Vùng xanh" để được dẫn đường.</div>`;
  else{h+=`<p class="note">Lão Hắc bán đủ loại súng và đạn. Trong Vùng Xanh cấm bắn, ra ngoài hẵng dùng.</p><h3>Súng</h3><div class="grid lg">`;
   for(const g of ARMS)if(GUNS[g.k]){const G=GUNS[g.k],own=S.tools[g.k];h+=`<div class="card col"><div class="hd">${ic(g.k)}<div class="t"><b>${G.n}</b><small>${G.d}</small><small>${G.sg?'Tầm gần 15 m':'Sát thương '+G.dmg+' · tầm '+G.rng+' m'} · ${(1/G.cd).toFixed(1)} phát/giây · ${ITEMS[G.am].n.toLowerCase()}</small><small>Băng ${magCap(g.k)} viên · nạp ${String(MAGS[g.k][1]).replace('.',',')} giây${MAGS[g.k][2]?' mỗi viên':''}</small></div></div><div class="cf"><span class="q">$${g.p}</span><button class="btn o" data-a="arm:${g.k}" ${!own&&S.money>=g.p?'':'disabled'}>${own?'Đã có':'Mua'}</button></div></div>`}
   h+=`</div><h3>Đạn</h3><div class="grid">`;
   for(const g of ARMS)if(!GUNS[g.k])h+=`<div class="card">${ic(g.k)}<div class="t"><b>${g.n}</b><small>$${g.p} · đang có ${S.inv[g.k]||0}</small></div><button class="btn" data-a="arm:${g.k}" ${S.money>=g.p?'':'disabled'}>Mua</button></div>`;
   h+='</div>'}
 }else if(tab=='cars'){
  const lot=carAtLot();
  if(!P.safe)h+=`<div class="empty">Đại lý xe chỉ mở trong Vùng Xanh.<br>Mở bản đồ và bấm "🛡 Vùng xanh" để được dẫn đường.</div>`;
  else{h+=`<div class="stats">${mbar('Xăng',C.fuel,fuelMax(),'#e0a526')}${mbar('Thân xe',Math.max(0,C.hp),carMax(),'#2a9d8f')}</div>`;
   if(!lot)h+=`<div class="empty">Xe của bạn đang ở ngoài Vùng Xanh. Lái xe vào đây, hoặc thuê xe kéo về bãi đại lý để đổi xe và độ xe.<br><button class="btn o" data-a="tow:1" style="margin-top:8px" ${S.money>=TOW?"":"disabled"}>🚛 Kéo xe về đại lý · $${TOW}</button></div>`;
   h+=`<h3>Xe nhà di động</h3><div class="grid lg">`;
   for(const k of VTK){const V=VT[k],own=S.vans[k],cur=S.van==k;
    h+=`<div class="card col ${cur?'on':''}"><div class="hd">${vanIcon(k)}<div class="t"><b>${V.n}</b><small>${V.d}</small><small>Thân xe ${V.hp} · xăng ${V.fuel} lít · ${Math.round(V.spd*3.6)} km/h đường nhựa · ${Math.round(V.off*3.6)} km/h đường rừng</small></div></div><div class="cf"><span class="q">${own?'Đã sở hữu':'$'+V.p}</span><button class="btn o" data-a="van:${k}" ${!cur&&lot&&(own||S.money>=V.p)?'':'disabled'}>${cur?'Đang dùng':own?'Lấy xe':'Mua'}</button></div></div>`}
   h+=`</div><h3>Độ xe</h3><div class="grid lg">`;
   for(const m of MODS){const own=hasMod(m.id);h+=`<div class="card col"><div class="hd">${ic(m.id)}<div class="t"><b>${m.n}</b><small>${m.d}</small></div></div><div class="cf"><span class="q">$${m.p}</span><button class="btn o" data-a="mod:${m.id}" ${!own&&lot&&S.money>=m.p?'':'disabled'}>${own?'Đã độ':'Độ'}</button></div></div>`}
   h+='</div><p class="note">Nội thất và đồ độ đi theo bạn khi đổi xe. Xe đã mua được giữ ở đại lý, lấy lại miễn phí.</p>'}
 }else if(tab=='set'){
  if(NET.want)h+=onlineSet();
  h+=`<h3>Chất lượng đồ họa</h3><p class="note">Giảm xuống nếu máy bị giật hoặc nóng.</p>`;
  for(const[k,n,d]of[['hi','Cao','Bóng đổ nét, phát sáng (bloom), cỏ dày, nhìn xa'],['mid','Trung bình','Bóng đổ, cỏ vừa'+(mobile?', tầm nhìn vừa':'')],['lo','Thấp','Tắt bóng đổ và cỏ, tầm nhìn gần, chạy mượt nhất']])h+=`<div class="row"><div class="t"><b>${n}</b><small>${d}</small></div><button class="btn ${qual==k?'o':''}" data-a="q:${k}">${qual==k?'Đang dùng':'Chọn'}</button></div>`;
  if(!NET.want)h+=onlineSet();
  h+=`<h3>Màn hình</h3><div class="row"><div class="t"><b>Luôn xoay ngang</b><small>Khi cầm máy dọc, game tự xoay để bạn cầm ngang</small></div><button class="btn ${land?'o':''}" data-a="land:${land?0:1}">${land?'Đang bật':'Bật'}</button></div>`;
  h+=`<div class="row"><div class="t"><b>Số khung hình mỗi giây</b><small>30: máy mát hơn, đỡ tốn pin. 60: mượt hơn nhưng máy nóng hơn</small></div>${[30,60].map(v=>`<button class="btn ${fpsCap==v?'o':''}" data-a="fps:${v}">${v}</button>`).join('')}</div>`;
  h+=`<div class="row"><div class="t"><b>Sắp xếp nút bấm</b><small>Kéo các nút tới chỗ bạn thích và đổi cỡ từng nút. Màn hình ngang và dọc được lưu riêng</small></div><button class="btn" data-a="lay:1">Sắp xếp</button></div>`;
  h+=`<div class="row"><div class="t"><b>Âm lượng</b><small>Tiếng súng, xe, zombie nghe được trong bán kính 50 m, càng xa càng nhỏ</small></div>${[[0,'Tắt'],[.5,'Nhỏ'],[1,'Vừa'],[1.6,'To']].map(([v,n])=>`<button class="btn ${sndVol==v?'o':''}" data-a="vol:${v}">${n}</button>`).join('')}</div>`;
  if(!mobile){h+=`<div class="row"><div class="t"><b>Góc nhìn sau vai (máy tính)</b><small>Như các game bắn súng trên máy tính: bấm vào màn hình để khóa chuột, rê chuột để nhìn, chuột trái bắn, chuột phải ngắm; vào nhà, cửa hàng thì tự chuyển góc nhìn thứ nhất. Tắt để dùng camera kéo chuột như cũ</small></div><button class="btn ${pcCam?'o':''}" data-a="pcc:${pcCam?0:1}">${pcCam?'Đang bật':'Bật'}</button></div>`;
   h+=`<div class="row"><div class="t"><b>Độ nhạy chuột</b><small>Tốc độ xoay góc nhìn khi rê chuột</small></div>${[[.6,'Thấp'],[1,'Vừa'],[1.6,'Cao']].map(([v,n])=>`<button class="btn ${pcSens==v?'o':''}" data-a="sens:${v}">${n}</button>`).join('')}</div>`}
  h+=`<div class="row"><div class="t"><b>Hiện số khung hình</b><small>Hiện FPS và thời gian xử lý mỗi khung (ms) dưới bản đồ nhỏ</small></div><button class="btn ${fpsShow?'o':''}" data-a="fpsv:${fpsShow?0:1}">${fpsShow?'Đang bật':'Bật'}</button></div>`;
 }else{
  if(!nearShop())h+=`<div class="empty">Bạn chưa ở trạm xăng.<br>Lái xe tới trạm xăng (ô vuông cam trên bản đồ nhỏ) và nói chuyện với chủ tiệm để mua bán.</div>`;
  else{
   h+=`<h3>Mua</h3><div class="grid">`;
   for(const g of SHOP_BUY){const own=GUNS[g.k]&&S.tools[g.k];h+=`<div class="card">${ic(g.k)}<div class="t"><b>${g.n}</b><small>$${g.p}</small></div><button class="btn" data-a="buy:${g.k}" ${S.money>=g.p&&!own?'':'disabled'}>${own?'Đã có':'Mua'}</button></div>`}
   h+=`</div><h3>Nội thất và nâng cấp xe</h3><div class="grid lg">`;
   for(const f of FURN)h+=`<div class="card col"><div class="hd">${ic(f.id)}<div class="t"><b>${f.n}</b><small>${f.d}</small></div></div><div class="cf"><span class="q">$${f.p}</span><button class="btn o" data-a="furn:${f.id}" ${!S.furn[f.id]&&S.money>=f.p?'':'disabled'}>${S.furn[f.id]?'Đã lắp':'Mua'}</button></div></div>`;
   h+=`</div><h3>Bán</h3><div class="grid">`;
   for(const k in SELL)h+=`<div class="card col"><div class="hd">${ic(k)}<div class="t"><b>${ITEMS[k].n}</b><small>Có ${S.inv[k]||0} · $${SELL[k]} mỗi cái</small></div></div><div class="cf"><button class="btn" data-a="sell1:${k}" ${S.inv[k]>0?'':'disabled'}>Bán 1</button><button class="btn" data-a="sellall:${k}" ${S.inv[k]>0?'':'disabled'}>Bán hết</button></div></div>`;
   h+='</div>';
  }
 }
 $('mbody').innerHTML=h;
}
/* scroll that follows the rotated screen */
function kscroll(el){if(!el)return;let id=null,y0=0,s0=0,ly=0,lt=0,v=0,mv=false,raf=0,lastDrag=0;
 el.addEventListener('pointerdown',e=>{if(!ROT||(e.pointerType=='mouse'&&e.button!==0))return;cancelAnimationFrame(raf);id=e.pointerId;y0=ly=toApp(e)[1];s0=el.scrollTop;v=0;lt=performance.now();mv=false});
 el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const y=toApp(e)[1];if(!mv&&Math.abs(y-y0)>7){mv=true;try{el.setPointerCapture(id)}catch(_){}}
  if(mv){el.scrollTop=s0-(y-y0);const t=performance.now();v=.75*v+.25*((ly-y)/Math.max(1,t-lt));lt=t}ly=y});
 const up=e=>{if(e.pointerId!==id)return;id=null;if(!mv)return;lastDrag=performance.now();let sp=v*16;if(performance.now()-lt>90)sp=0;const step=()=>{if(Math.abs(sp)<.3)return;el.scrollTop+=sp;sp*=.95;raf=requestAnimationFrame(step)};step()};
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
 el.addEventListener('click',e=>{if(performance.now()-lastDrag<120){e.stopPropagation();e.preventDefault()}},true);
 const ta=()=>{el.style.touchAction=ROT?'none':'pan-y'};ta();addEventListener('resize',()=>setTimeout(ta,60))}
kscroll($('mbody'));kscroll(document.querySelector('#pick .pk'));

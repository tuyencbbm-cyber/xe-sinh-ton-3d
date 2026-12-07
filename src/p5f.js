/* ---------- the fashion shop: Chị Mai's boutique in the green zone, beside the arms shop (layout SZFASH in p2.js, the
   building in p3c.js). A new character wears next to nothing; clothes and accessories are bought here, tried on in the
   character screen first. What you have bought stays yours (S.ward) and can be put back on for free. ---------- */
const FKEYS=['outfit','outC','shirt','shirtC','pants','pantsC','shoes','shoesC','hat','cape','top','neck','back','eyes'];
const FASH={outfit:{bare:0,Rogue:150,Barbarian:180,Mage:200,Knight:250,pol:220,sol:300,solD:300,solU:320,solS:320,solG:350,solT:350,
  med:200,min:180,chef:250,fire:400,noel:400,ninja:450,hero:500,astro:600,bride:500,sailor:280},outC:40,
 hat:{Hood:60,Mage:90,Barbarian:120,Knight:150,nonla:80,cap:60,helmet:120,beanie:70,coi:100,bucket:70,straw:60,fedora:130,cowboy:150,boonie:90,beret:80,sunhat:110},cape:{Rogue:100,Barbarian:110,Knight:120,Mage:120},
 top:{flower:70,cat:90,horns:150,halo:200,crown:250,hbow:40,hband:35,tiara:280},back:{bag:80,school:70,guitar:250,sword:200,purse:160,fairy:300,angel:400,devil:400},eyes:{blush:30,mask:25,patch:40,glasses:50,shades:70,cateye:80},
 // the plain outfit's pieces: the swimwear you start in is free, a colour costs $20 once
 shirt:{tank:60,tee:80,shirt:120,jersey:110,sweater:140,hoodie:150,jacket:200,dress:220,aodai:300,crop:90,cami:80,turtle:130,blouse:120,party:180,gown:350,princess:400},pants:{short:70,sport:100,jeans:140,trouser:120,skirt:90,lskirt:130,flare:110,pleat:120,tutu:150,maxi:140},
 shoes:{sandal:50,sneak:150,leather:180,boots:200,rain:90,heels:220,flats:120},neck:{scarf:50,tie:60,bow:50,chain:300,phones:120,medal:250,pearl:260},shirtC:20,pantsC:20,shoesC:20};
// the outfits on sale: the plain one you start in, the four suits, and two uniforms
const FWEAR=g=>[{id:'bare',n:'Tự phối: áo, quần, giày'}].concat(LK.outfit,[{id:'pol',n:'Đồng phục bảo vệ'},{id:'sol',n:'Rằn ri rừng'}],
 Object.keys(CAMO).map(k=>({id:k,n:CAMO[k][0]})),[{id:'med',n:'Áo blouse bác sĩ'},{id:'min',n:'Đồ thợ mỏ'},{id:'chef',n:'Đầu bếp'},{id:'fire',n:'Lính cứu hỏa'},
 {id:'sailor',n:'Thủy thủ'},{id:'bride',n:'Cô dâu'},{id:'noel',n:'Ông già Noel'},{id:'ninja',n:'Ninja'},{id:'hero',n:'Siêu nhân'},{id:'astro',n:'Phi hành gia'}]);
const wearOf=L=>L.uni=='swm'||L.uni=='swf'?'bare':L.uni||L.outfit;
function setWear(L,id){if(id=='bare'){L.uni=L.g=='f'?'swf':'swm';L.outfit=UNI[L.uni].o}else if(UNI[id]){L.uni=id;L.outfit=UNI[id].o}else{delete L.uni;L.outfit=id}}
const fashVal=(L,k)=>k=='outfit'?wearOf(L):k=='head'?L.head||'M':L[k];
const pkOpts=k=>k=='outfit'&&fashOn?FWEAR(look.g):k=='hair'&&look.g=='f'?LK.hair.filter(h=>h.id!='Barbarian'):LK[k];   // the side tufts go with a beard
// what a choice costs: nothing for the plain ones or what you bought before
function fashCost(k,v){if(v==null||v=='none'||v=='bare')return 0;const w=S.ward&&S.ward[k];if(w&&w[v])return 0;const t=FASH[k];return typeof t=='number'?t:t&&t[v]||0}
const fashTotal=()=>FKEYS.reduce((a,k)=>a+(fashShown(k)?fashCost(k,fashVal(look,k)):0),0);
// rows that apply: the pieces only with the plain outfit, a colour only for something worn
function fashShown(k){const pl=wearOf(look)=='bare';if(k=='outC')return!UNI[look.uni||''];if(['shirt','pants','shoes'].includes(k))return pl;
 {const u=UNI[look.uni||''];if(k=='hat')return!(u&&u.hh);if(k=='cape')return!(u&&u.nocape)}   // a costume with its own headgear, or cape
 if(k=='shirtC')return pl&&look.shirt!='none';if(k=='pantsC')return pl;if(k=='shoesC')return pl&&look.shoes!='bare';return true}
let fashOn=false;
// a plain-outfit character's pieces written out (an old save, or one who never changed them)
function fashFill(L){const f=L.g=='f';if(!CL_T.hasOwnProperty(L.shirt))L.shirt=f?'bra':'none';if(!CL_B[L.pants])L.pants=f?'brief':'board';if(!CL_F.hasOwnProperty(L.shoes))L.shoes='flip';if(!L.neck)L.neck='none';
 for(const k of['shirtC','pantsC','shoesC'])if(L[k]===undefined)L[k]=null}
function openFash(){if(fashOn)return;S.ward=S.ward||{};
 for(const k of FKEYS){const v=fashVal(S.char,k);if(v!=null&&v!='none')(S.ward[k]=S.ward[k]||{})[v]=1}   // what you have on is yours already
 fashOn=true;paused=true;inp.shoot=inp.act=0;look=Object.assign({},S.char);pTab='wear';fashFill(look);
 for(const k of['shirt','pants','shoes','neck']){const v=look[k];if(v!=null&&v!='none')(S.ward[k]=S.ward[k]||{})[v]=1}
 document.body.classList.add('off','fash');$('pick').querySelector('h2').textContent='Thời trang Chị Mai';
 const pt=$('ptab');pt.innerHTML='<button data-t="wear" class="on">Quần áo</button><button data-t="shoe">Giày &amp; mũ</button><button data-t="acc">Phụ kiện</button>';pt.classList.remove('hide');
 $('bRand').textContent='Quay lại';$('pick').classList.remove('hide');picking=true;pkRows();pvBuild(true)}
function closeFash(){if(!fashOn)return;fashOn=false;picking=false;pTab='face';
 document.body.classList.remove('off','fash');$('pick').classList.add('hide');$('pick').querySelector('h2').textContent='Tạo nhân vật';
 const pt=$('ptab');pt.innerHTML='<button data-t="face" class="on">Mặt &amp; tóc</button>';pt.classList.add('hide');
 $('bRand').textContent='Ngẫu nhiên';$('bGo').textContent='Bắt đầu';$('bGo').disabled=false;paused=false}
function fashBtn(){const c=fashTotal(),b=$('bGo');b.textContent=c?'Mua và mặc · $'+c:'Mặc bộ này';b.disabled=c>S.money}
function fashBuy(){const c=fashTotal();if(c>S.money)return;S.money-=c;
 for(const k of FKEYS){const v=fashVal(look,k);if(v!=null&&v!='none')(S.ward[k]=S.ward[k]||{})[v]=1}
 const ch=S.char;for(const k of FKEYS)if(k!='outfit')ch[k]=look[k]===undefined?null:look[k];setWear(ch,wearOf(look));if(UNI[ch.uni||''])ch.outC=null;
 buildPlayer();showItem(pl,handItem());if(NET.on)netSend({t:'look',look:S.char});
 closeFash();msg(c?`Đã mua đồ mới (-$${c}). Đẹp lắm!`:'Đã thay đồ');snd(.15,.3,1200);save()}

// the window display: four mannequins in clothes from the shop, posed once and left still
let DOLLS=null;
function fashDolls(){if(DOLLS)return;DOLLS=[];const sh=SZFASH,y=.35,
  base={face:'Knight',skin:'#ece7df',hair:'none',hairC:'#2a1d16',beard:'none',outC:null,hat:'none',cape:'none',top:'none',back:'none',eyes:'none'};
 const L=[[sh.x-5,{g:'f',uni:'swf',outfit:'Rogue',shirt:'princess',shoes:'flats',top:'tiara',hair:'Rogue'},.35],[sh.x-2.8,{g:'m',uni:'noel',outfit:'Rogue'},-.2],
  [sh.x+2.8,{g:'f',uni:'swf',outfit:'Rogue',shirt:'aodai',shirtC:'#f4f0f8',pants:'trouser',pantsC:'#f4f4f0',shoes:'sandal',hat:'nonla',hair:'Rogue'},.2],
  [sh.x+5,{g:'m',uni:'swm',outfit:'Rogue',shirt:'hoodie',shirtC:'#c8302a',pants:'jeans',shoes:'sneak',hat:'cap',neck:'phones',eyes:'shades'},-.35]];
 for(const[x,o,ry]of L){const c=buildLook(Object.assign({},base,o));{const[a,b]=FASHR(x,sh.z-sh.hx+1.6);c.g.position.set(a,y,b)}c.g.rotation.y=Math.PI*1.5+ry;loopA(c,'Idle');updChar(c,.7);DOLLS.push(c)}}

/* ---------- motorhomes: several types, plus bolt-on mods ---------- */
// spd/off: top speed on road / off road, acc: acceleration, eco: fuel use, len/w/h: body scale, wh: wheel scale
const VT={
 van:{n:'Xe Nhà Cổ Điển',p:0,hp:100,fuel:60,spd:26,off:16,acc:9,eco:1,len:1,w:1,h:1,wh:1,c1:'#efe6d0',c2:'#2a9d8f',c3:'#e07a2a',d:'Xe khởi đầu, cân bằng mọi mặt'},
 camper:{n:'Xe Bán Tải Cắm Trại',p:900,hp:85,fuel:50,spd:31,off:19,acc:11.5,eco:.85,len:.9,w:.95,h:.9,wh:1,c1:'#f6f3ec',c2:'#c8402e',c3:'#2a2e34',d:'Nhẹ, bốc và nhanh nhất, tiết kiệm xăng nhưng thân xe mỏng'},
 cruiser:{n:'Xe Nhà Địa Hình 4x4',p:1500,hp:150,fuel:75,spd:27,off:24,acc:10,eco:1.15,len:1.05,w:1.06,h:1.04,wh:1.28,c1:'#7d8160',c2:'#3e4a2e',c3:'#d8a030',d:'Bánh lớn, băng rừng gần như không chậm, thân dày, có giá nóc và lốp dự phòng',rack:1},
 bus:{n:'Xe Buýt Nhà Di Động',p:2400,hp:230,fuel:95,spd:23,off:13,acc:7,eco:1.35,len:1.38,w:1.08,h:1.1,wh:1.08,c1:'#f2c23a',c2:'#2e3440',c3:'#e8e4da',d:'Chậm và nặng nhưng cực trâu, bình xăng rất lớn',bus:1},
 mil:{n:'Xe Quân Sự Rada',p:5000,hp:340,fuel:110,spd:28,off:23,acc:9.5,eco:1.45,len:1.12,w:1.1,h:1,wh:1.3,c1:'#5b6445',c2:'#3d4530',c3:'#8a7a52',d:'Xe bọc thép quân đội: rada quét zombie trên bản đồ nhỏ, súng máy và bệ tên lửa gắn trên nóc (nút 🚀 hoặc phím B). Thân dày nhất, băng rừng tốt',mil:1}};
const VTK=Object.keys(VT);
const MODS=[
 {id:'ram',n:'Cản trước húc zombie',p:280,d:'Cản thép có gai: húc zombie mạnh gấp 2,5 lần, chạy chậm cũng húc được, xe không bị trầy khi húc'},
 {id:'mg',n:'Súng máy trên nóc',p:650,d:'Ngồi trong xe, giữ nút Bắn: súng máy tự xoay nhắm zombie gần nhất (tầm 30 m). Dùng đạn súng máy'},
 {id:'cage',n:'Lưới thép cửa sổ',p:220,d:'Zombie cào xe yếu đi một nửa'},
 {id:'turbo',n:'Động cơ tăng áp',p:380,d:'Tốc độ tối đa và độ bốc tăng 20%, hao xăng hơn 10%, ống xả kép'},
 {id:'xtank',n:'Bình xăng phụ',p:200,d:'Thêm 30 lít xăng dự trữ'}];
const MODBIT={ram:8,mg:16,cage:32,turbo:64,xtank:128};
const vt=()=>VT[S&&S.van]||VT.van;
const hasMod=k=>!!(S&&(S.mods&&S.mods[k]||k=='mg'&&S.van=='mil'));   // the military vehicle has its roof gun built in
const fuelMax=()=>vt().fuel+(hasMod('xtank')?30:0);

let VH=null;
function buildVehicle(type){if(VH){scene.remove(VH.root);VH.root.traverse(o=>{if(o.isLight&&o.dispose)o.dispose()})}VH=mkVanModel(type||'van');scene.add(VH.root)}
// show the mods and furniture this van has (own van every frame, peers from their state bits)
function vanMods(v,f){v.solar.visible=!!(f&1);v.armor.visible=!!(f&2);v.led.visible=!!(f&4);for(const k in MODBIT)v.M[k].visible=!!(f&MODBIT[k])}
const vanBits=()=>(S.furn.solar?1:0)|(S.furn.armor?2:0)|(S.furn.lights?4:0)|Object.keys(MODBIT).reduce((a,k)=>a|(hasMod(k)?MODBIT[k]:0),0);
// world-space muzzle of a van's roof gun
function mgMuzzle(v,out){v.M.muz.updateWorldMatrix(true,false);return out.setFromMatrixPosition(v.M.muz.matrixWorld)}

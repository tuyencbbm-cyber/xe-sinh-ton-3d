/* ---------- data ---------- */
const ITEMS={wood:{n:'Gỗ'},stone:{n:'Đá'},berry:{n:'Quả mọng',u:{food:8,water:3},v:'Ăn'},can:{n:'Đồ hộp',u:{food:40},v:'Ăn'},bottle:{n:'Chai nước',u:{water:40,pee:12},v:'Uống'},soup:{n:'Súp nóng',u:{food:45,water:15,energy:12,pee:6},v:'Ăn'},scrap:{n:'Sắt vụn'},cloth:{n:'Vải'},ammo:{n:'Đạn súng lục'},bandage:{n:'Băng gạc',u:{hp:35},v:'Băng bó'},jerry:{n:'Can xăng',car:'fuel',v:'Đổ xăng'},kit:{n:'Bộ sửa chữa',car:'hp',v:'Sửa chữa'},
 meat:{n:'Thịt sống',u:{food:12,hp:-6},v:'Ăn sống',raw:1},steak:{n:'Thịt nướng',u:{food:42,energy:10},v:'Ăn'},fish:{n:'Cá sống',u:{food:10,hp:-4},v:'Ăn sống',raw:1},grill:{n:'Cá nướng',u:{food:32,water:6,hp:4},v:'Ăn'},canh:{n:'Canh cá',u:{food:30,water:28,hp:8},v:'Ăn'},lau:{n:'Lẩu thập cẩm',u:{food:75,water:22,hp:18,energy:12},v:'Ăn'},
 hide:{n:'Da thú'},gold:{n:'Vàng cục'},shell:{n:'Đạn súng săn'},rammo:{n:'Đạn súng trường'},mgammo:{n:'Đạn súng máy'},medkit:{n:'Hộp cứu thương',u:{hp:75},v:'Dùng'},trap:{n:'Bẫy chông',v:'Đặt bẫy',place:1},flare:{n:'Pháo sáng',v:'Bắn pháo',place:1}};
const RECIPES=[
 {id:'axe',n:'Rìu đá',need:{wood:3,stone:2},tool:1,d:'Chặt cây nhanh gấp đôi, được thêm gỗ'},
 {id:'pick',n:'Cuốc đá',need:{wood:3,stone:3},tool:1,d:'Đập đá nhanh gấp đôi'},
 {id:'fire',n:'Lửa trại',need:{wood:5,stone:2},d:'Đặt tại chỗ: soi sáng, sưởi ấm, nấu ăn, zombie sợ lửa'},
 {id:'bandage',n:'Băng gạc',need:{cloth:2},give:{bandage:1},d:'Hồi 35 máu'},
 {id:'soup',n:'Súp nóng',need:{berry:3,bottle:1},give:{soup:1},req:'heat',d:'Cần lửa trại gần đó, bếp ga trong xe hoặc bếp trong nhà riêng'},
 {id:'ammo',n:'Đạn x6',need:{scrap:2},give:{ammo:6},req:'bench',d:'Cần bàn thợ trong xe'},
 {id:'rod',n:'Cần câu',need:{wood:2,cloth:1},tool:1,d:'Đứng cạnh ao hồ khi không khát để câu cá'},
 {id:'bat',n:'Gậy đinh',need:{wood:3,scrap:2},tool:1,d:'Thay dao găm: đánh mạnh gấp rưỡi'},
 {id:'jacket',n:'Áo khoác da',need:{hide:3,cloth:2},tool:1,d:'Zombie cào nhẹ hơn 30%, không bị lạnh khi giông bão'},
 {id:'steak',n:'Thịt nướng',need:{meat:1},give:{steak:1},req:'heat',d:'Cần lửa trại, bếp ga trong xe hoặc bếp trong nhà. Ăn chín no lâu, không đau bụng'},
 {id:'grill',n:'Cá nướng',need:{fish:1},give:{grill:1},req:'heat',d:'Cần lửa trại, bếp ga trong xe hoặc bếp trong nhà'},
 {id:'canh',n:'Canh cá',need:{fish:1,bottle:1},give:{canh:1},req:'stove',d:'Chỉ nấu ở bếp trong nhà riêng: vừa no vừa đỡ khát'},
 {id:'lau',n:'Lẩu thập cẩm',need:{meat:1,fish:1,berry:2,bottle:1},give:{lau:1},req:'stove',d:'Chỉ nấu ở bếp trong nhà riêng: no rất lâu, hồi máu và sức'},
 {id:'trap',n:'Bẫy chông',need:{wood:4,scrap:1},give:{trap:1},d:'Đặt xuống đất: đâm zombie đi qua, dùng được 6 lần'},
 {id:'shell',n:'Đạn súng săn x4',need:{scrap:3},give:{shell:4},req:'bench',d:'Cần bàn thợ trong xe'},
 {id:'rammo',n:'Đạn súng trường x5',need:{scrap:3},give:{rammo:5},req:'bench',d:'Cần bàn thợ trong xe'},
 {id:'mgammo',n:'Đạn súng máy x25',need:{scrap:4},give:{mgammo:25},req:'bench',d:'Cần bàn thợ trong xe'},
 {id:'jerry',n:'Can xăng tự chế',need:{wood:6,scrap:2},give:{jerry:1},d:'+20 lít xăng'},
 {id:'kit',n:'Bộ sửa chữa',need:{wood:4,scrap:3},give:{kit:1},d:'Sửa xe, tàu, xe tăng, máy bay'}];
const FURN=[
 {id:'bed',n:'Giường gấp',p:120,d:'Ngủ qua đêm, hồi đầy năng lượng',r:[12,12,92,58]},
 {id:'sofa',n:'Sofa',p:60,d:'Ngồi trong xe đứng yên sẽ hồi năng lượng',r:[12,80,92,58]},
 {id:'fridge',n:'Tủ lạnh',p:110,d:'Đói chậm hơn 25%',r:[114,12,42,46]},
 {id:'stove',n:'Bếp ga mini',p:80,d:'Nấu súp ngay trong xe',r:[162,12,56,46]},
 {id:'tank',n:'Bồn nước + máng mưa',p:70,d:'Tự hứng nước khi trời mưa',r:[112,92,38,46]},
 {id:'bench',n:'Bàn thợ',p:100,d:'Chế đạn từ sắt vụn',r:[154,92,40,46]},
 {id:'toilet',n:'Toilet mini',p:60,d:'Đi vệ sinh ngay trong xe, an toàn',r:[198,92,32,46]},
 {id:'armor',n:'Giáp thép',p:150,d:'Thân xe 100 thành 200, zombie cào yếu hơn'},
 {id:'lights',n:'Đèn pha LED',p:50,d:'Đèn pha chiếu xa hơn, thêm đèn nóc'},
 {id:'solar',n:'Pin mặt trời',p:180,d:'Trời nắng tự nạp, xe đỡ tốn xăng 30%'}];
const FCOL={bed:'#c4574a',sofa:'#5a7fb8',fridge:'#eef2f4',stove:'#4b4f55',tank:'#3c9be0',bench:'#8b6a3e',toilet:'#f4f4f4'};
const SHOP_BUY=[{k:'gun',n:'Súng lục (tặng 6 viên đạn)',p:45},{k:'shotgun',n:'Súng săn (tặng 6 viên)',p:150},{k:'shell',q:6,n:'Đạn súng săn x6',p:20},{k:'flare',q:1,n:'Pháo sáng gọi tiếp tế',p:60},{k:'fuel',n:'Xăng 10 lít',p:12},{k:'ammo',q:12,n:'Đạn x12',p:18},{k:'can',q:1,n:'Đồ hộp',p:8},{k:'bottle',q:1,n:'Chai nước',p:4},{k:'bandage',q:1,n:'Băng gạc',p:10},{k:'repair',n:'Sửa xe toàn bộ',p:40}];
// Vùng Xanh: arms dealer stock (guns from GUNS, ammo boxes)
const ARMS=[{k:'gun',p:45},{k:'smg',p:280},{k:'shotgun',p:150},{k:'rifle',p:450},{k:'sniper',p:680},
 {k:'ammo',q:30,n:'Hộp đạn súng lục x30',p:40},{k:'shell',q:12,n:'Đạn súng săn x12',p:36},{k:'rammo',q:20,n:'Đạn súng trường x20',p:48},{k:'mgammo',q:100,n:'Đạn súng máy x100',p:70},{k:'rocket',q:4,n:'Tên lửa x4 (xe quân sự)',p:200}];
const SELL={wood:2,stone:2,scrap:5,berry:1,cloth:3,hide:9,meat:4,fish:4,steak:7,canh:8,lau:22,gold:35};
const QUESTS=[{need:{wood:6},rw:{money:30},t:'Mình cần gỗ gia cố cửa, mang giúp 6 gỗ nhé?'},{need:{berry:5},rw:{money:20,ammo:6},t:'Lũ nhỏ đói lắm, có 5 quả mọng không?'},{need:{can:2},rw:{money:35},t:'Cho mình xin 2 đồ hộp, mình trả công.'},{need:{bottle:2},rw:{money:22},t:'Nước sạch hết rồi, cần 2 chai nước.'},{need:{scrap:4},rw:{money:40},t:'Cần 4 sắt vụn để sửa máy phát điện.'},{need:{stone:6},rw:{money:25},t:'Mang giúp 6 đá để xây bếp nhé?'},{need:{cloth:3},rw:{bandage:2,money:10},t:'Cần 3 mảnh vải để may lại lều.'},{need:{meat:3},rw:{money:38},t:'Lâu lắm chưa được miếng thịt, săn giúp 3 thịt nhé?'},{need:{fish:2},rw:{money:26,bandage:1},t:'Có câu được 2 con cá không? Mình đổi băng gạc.'},{need:{hide:2},rw:{money:42},t:'Trời trở lạnh, mình cần 2 tấm da thú.'},{need:{steak:1},rw:{money:20,shell:3},t:'Thèm thịt nướng quá, cho mình một phần đi.'}];
const TIPS=['Zombie sợ lửa lắm, đốt lửa trại là tụi nó tránh xa.','Mưa to thì xe dễ trượt, chạy chậm thôi.','Mấy xe hỏng ven đường hay còn sắt vụn với đạn.','Có giường trong xe thì ngủ qua đêm an toàn hơn.','Bàn thợ chế được đạn từ sắt vụn đó.','Ban ngày zombie cháy dưới nắng, nhưng bão thì chúng vẫn lảng vảng.','Mua cái toilet mini cho xe đi, khỏi phải ra bụi cây ban đêm.','Nghĩa địa là chỗ xác sống chui lên nhiều nhất, tránh xa lúc tối.','Cứ năm ngày lại có một đêm trăng máu. Đêm đó xác sống kéo đến cả bầy, có cả con khổng lồ.','Hươu với thỏ chạy nhanh lắm, rình từ xa rồi bắn mới trúng.','Thịt sống ăn dễ đau bụng, nướng lên lửa trại hẵng ăn.','Thấy khói đỏ trên trời là thùng tiếp tế thả dù đó, ra nhặt nhanh kẻo zombie tới.','Bẫy chông đặt quanh xe ban đêm đỡ lắm.','Có cần câu thì ra ao hồ ngồi câu cá, vừa có ăn vừa bán được tiền.'];
const KEEPN=['Bà Tư','Chú Ba','Cô Hạnh','Anh Tùng','Bác Lộc','Chị Mai','Ông Sáu','Chị Ngọc','Anh Khoa','Cô Lan','Anh Hải','Bà Năm','Chú Tư'],WANN=['Hùng','Vy','Tâm','Phúc','Linh','Bảo','Thảo','Duy'];


/* ---------- data ---------- */
const ITEMS={wood:{n:'Gỗ'},stone:{n:'Đá'},berry:{n:'Quả mọng',u:{food:8,water:3},v:'Ăn'},can:{n:'Đồ hộp',u:{food:40},v:'Ăn'},bottle:{n:'Chai nước',u:{water:40,pee:12},v:'Uống'},soup:{n:'Súp nóng',u:{food:45,water:15,energy:12,pee:6},v:'Ăn'},scrap:{n:'Sắt vụn'},cloth:{n:'Vải'},ammo:{n:'Đạn súng lục'},bandage:{n:'Băng gạc',u:{hp:35},v:'Băng bó'},jerry:{n:'Can xăng',car:'fuel',v:'Đổ xăng'},kit:{n:'Bộ sửa xe',car:'hp',v:'Sửa xe'}};
const RECIPES=[
 {id:'axe',n:'Rìu đá',need:{wood:3,stone:2},tool:1,d:'Chặt cây nhanh gấp đôi, được thêm gỗ'},
 {id:'pick',n:'Cuốc đá',need:{wood:3,stone:3},tool:1,d:'Đập đá nhanh gấp đôi'},
 {id:'fire',n:'Lửa trại',need:{wood:5,stone:2},d:'Đặt tại chỗ: soi sáng, sưởi ấm, nấu ăn, zombie sợ lửa'},
 {id:'bandage',n:'Băng gạc',need:{cloth:2},give:{bandage:1},d:'Hồi 35 máu'},
 {id:'soup',n:'Súp nóng',need:{berry:3,bottle:1},give:{soup:1},req:'heat',d:'Cần lửa trại gần đó hoặc bếp ga trong xe'},
 {id:'ammo',n:'Đạn x6',need:{scrap:2},give:{ammo:6},req:'bench',d:'Cần bàn thợ trong xe'},
 {id:'jerry',n:'Can xăng tự chế',need:{wood:6,scrap:2},give:{jerry:1},d:'+20 lít xăng'},
 {id:'kit',n:'Bộ sửa xe',need:{wood:4,scrap:3},give:{kit:1},d:'Hồi 45 thân xe'}];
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
const SHOP_BUY=[{k:'gun',n:'Súng lục (tặng 6 viên đạn)',p:45},{k:'fuel',n:'Xăng 10 lít',p:12},{k:'ammo',q:12,n:'Đạn x12',p:18},{k:'can',q:1,n:'Đồ hộp',p:8},{k:'bottle',q:1,n:'Chai nước',p:4},{k:'bandage',q:1,n:'Băng gạc',p:10},{k:'repair',n:'Sửa xe toàn bộ',p:40}];
const SELL={wood:2,stone:2,scrap:5,berry:1,cloth:3};
const QUESTS=[{need:{wood:6},rw:{money:30},t:'Mình cần gỗ gia cố cửa, mang giúp 6 gỗ nhé?'},{need:{berry:5},rw:{money:20,ammo:6},t:'Lũ nhỏ đói lắm, có 5 quả mọng không?'},{need:{can:2},rw:{money:35},t:'Cho mình xin 2 đồ hộp, mình trả công.'},{need:{bottle:2},rw:{money:22},t:'Nước sạch hết rồi, cần 2 chai nước.'},{need:{scrap:4},rw:{money:40},t:'Cần 4 sắt vụn để sửa máy phát điện.'},{need:{stone:6},rw:{money:25},t:'Mang giúp 6 đá để xây bếp nhé?'},{need:{cloth:3},rw:{bandage:2,money:10},t:'Cần 3 mảnh vải để may lại lều.'}];
const TIPS=['Zombie sợ lửa lắm, đốt lửa trại là tụi nó tránh xa.','Mưa to thì xe dễ trượt, chạy chậm thôi.','Mấy xe hỏng ven đường hay còn sắt vụn với đạn.','Có giường trong xe thì ngủ qua đêm an toàn hơn.','Bàn thợ chế được đạn từ sắt vụn đó.','Ban ngày zombie cháy dưới nắng, nhưng bão thì chúng vẫn lảng vảng.','Mua cái toilet mini cho xe đi, khỏi phải ra bụi cây ban đêm.','Nghĩa địa là chỗ xác sống chui lên nhiều nhất, tránh xa lúc tối.'];
const KEEPN=['Bà Tư','Chú Ba','Cô Hạnh','Anh Tùng','Bác Lộc','Chị Mai','Ông Sáu','Chị Ngọc','Anh Khoa'],WANN=['Hùng','Vy','Tâm','Phúc','Linh','Bảo','Thảo','Duy'];


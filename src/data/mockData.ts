import { Member, DayInfo, ScheduleItem, BookingsData, ExpenseItem, JournalPost, PlanningItem } from '../types';

export const INITIAL_MEMBERS: Member[] = [
  { id: '1', name: 'Lucky', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Lucky' },
  { id: '2', name: 'Linda', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Linda' },
  { id: '3', name: 'Mark', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Mark' },
  { id: '4', name: 'Yuki', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Yuki' },
  { id: '5', name: '阿強 (An)', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=An' },
  { id: '6', name: '阮大姐', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Chi' },
  { id: '7', name: '櫻桃 (Cherry)', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Cherry' }
];

export const DAYS_INFO: DayInfo[] = [
  { dayNum: 0, dateStr: '10/02', dayName: 'Day 1', temp: 31, condition: '晴朗午後陣雨', icon: '🌦️' },
  { dayNum: 1, dateStr: '10/03', dayName: 'Day 2', temp: 32, condition: '多雲偶晴', icon: '⛅' },
  { dayNum: 2, dateStr: '10/04', dayName: 'Day 3', temp: 30, condition: '熱帶雷雨', icon: '⛈️' },
  { dayNum: 3, dateStr: '10/05', dayName: 'Day 4', temp: 31, condition: '微風宜人', icon: '🍃' }
];

export const INITIAL_SCHEDULE: ScheduleItem[] = [
  {
    id: 's1',
    dayNum: 0,
    time: '08:30',
    endTime: '11:15',
    title: '星宇航空 JX711 啟航 ✈️',
    type: 'transport',
    location: '台北桃園 (TPE) -> 胡志明市 (SGN)',
    mapLink: 'https://maps.google.com/?q=Tan+Son+Nhat+International+Airport',
    notes: '登機門 B6。抵達胡志明後先至機場櫃檯領網卡、換一些小額越盾，並在機場大廳門口處與我們預約的包車司機會合。'
  },
  {
    id: 's2',
    dayNum: 0,
    time: '12:30',
    endTime: '14:00',
    title: '經典午餐：Nhà Hàng Ngon 庭院越式料理 🥗',
    type: 'food',
    location: '160 Pasteur, Bến Nghé, Quận 1, Ho Chi Minh City',
    mapLink: 'https://maps.google.com/?q=Nha+Hang+Ngon+Pasteur',
    notes: '法式洋房中庭的大型花園餐廳！可以吃到各種特色現做春捲、椰奶煎餅 (Bánh Xèo)、甘蔗蝦，先用 VND 公積金支付。'
  },
  {
    id: 's3',
    dayNum: 0,
    time: '14:30',
    endTime: '15:30',
    title: '西貢麗柏河景五星酒店 Check-in 🏨',
    type: 'hotel',
    location: 'Liberty Central Saigon Riverside Hotel',
    mapLink: 'https://maps.google.com/?q=Liberty+Central+Saigon+Riverside+Hotel',
    notes: '登記入住第一郡精選河景房。頂樓有無邊際泳池與 Skybar，晚上可以看精彩的西貢河夜景。'
  },
  {
    id: 's4',
    dayNum: 0,
    time: '16:00',
    endTime: '18:30',
    title: '西貢郵局 & 聖母大教堂巡禮 🏤⛪',
    type: 'spot',
    location: 'Saigon Central Post Office',
    mapLink: 'https://maps.google.com/?q=Saigon+Central+Post+Office',
    notes: '充滿法式殖民風情的黃色百年郵務總局，旁邊是紅磚拼貼的西貢聖母聖殿主教座堂（大教堂正在外觀修繕，可拍正面全景）。'
  },
  {
    id: 's5',
    dayNum: 0,
    time: '19:00',
    endTime: '21:30',
    title: '咖啡公寓 & 阮惠街步行區散策 ☕',
    type: 'food',
    location: 'The Cafe Apartments, 42 Nguyen Hue',
    mapLink: 'https://maps.google.com/?q=The+Cafe+Apartments+Nguyen+Hue',
    notes: '整棟舊公寓改建的格子咖啡網美牆！晚上燈光非常夢幻，挑選一家心儀的陽台咖啡廳喝杯煉乳咖啡 (Cà phê sữa đá)。'
  },
  // Day 2
  {
    id: 's6',
    dayNum: 1,
    time: '08:00',
    endTime: '16:00',
    title: '美托湄公河三角洲一日探險 🚣',
    type: 'spot',
    location: 'Mekong Delta River Tour (My Tho)',
    mapLink: 'https://maps.google.com/?q=Mekong+Delta',
    notes: '搭乘一整天的美托船歌遊！乘坐木製手搖手搖小船穿梭於濃密的水椰子林河道，品嚐熱帶水果香蜜、現做手工椰子糖。'
  },
  {
    id: 's7',
    dayNum: 1,
    time: '18:00',
    endTime: '20:30',
    title: '老屋私房菜：Cuc Gach Quan 🍴',
    type: 'food',
    location: '10 Đặng Tất, Tân Định, Quận 1',
    mapLink: 'https://maps.google.com/?q=Cuc+Gach+Quan',
    notes: '好萊塢巨星走訪的超火網紅老屋餐廳，傳統精緻越式家常豆腐料理與檸檬汁，必須提前預約。'
  },
  {
    id: 's8',
    dayNum: 1,
    time: '21:00',
    endTime: '23:30',
    title: '范五老街/碧文步行街小酌 🍻',
    type: 'spot',
    location: 'Bùi Viện Walking Street',
    mapLink: 'https://maps.google.com/?q=Bui+Vien+Walking+Street',
    notes: '狂野火辣的胡志明夜生活基地！整條街熱鬧喧囂，找間啤酒店感受胡志明特有的派對夜。'
  },
  // Day 3
  {
    id: 's9',
    dayNum: 2,
    time: '09:00',
    endTime: '12:00',
    title: '胡志明獨立宮 / 統一宮巡禮 🏛️',
    type: 'spot',
    location: 'Independence Palace',
    mapLink: 'https://maps.google.com/?q=Independence+Palace',
    notes: '代表南越政權歷史演變的重要總統官邸建築，地下戰爭指揮所和各式歷史戰車、地圖非常壯觀。'
  },
  {
    id: 's10',
    dayNum: 2,
    time: '13:00',
    endTime: '15:30',
    title: '必吃神級 Pho: 錦麗河粉 (Phở Lệ) 🍜',
    type: 'food',
    location: 'Phở Lệ, 415 Nguyễn Trãi',
    mapLink: 'https://maps.google.com/?q=Pho+Le+Nguyen+Trai',
    notes: '胡志明無人不曉的超濃郁牛肉河粉，牛肉丸爆汁超彈牙。建議點牛肉組合盤配生豆芽菜。'
  },
  {
    id: 's11',
    dayNum: 2,
    time: '16:00',
    endTime: '21:00',
    title: '越式九十分鐘全身 SPA / 洗頭精選 💆',
    type: 'spot',
    location: 'Miu Miu Spa 2x',
    mapLink: 'https://maps.google.com/?q=Miu+Miu+Spa+Ho+Chi+Minh',
    notes: '體驗胡志明頂級著名的越式舒壓按摩！或是去洗髮店享受越式洗頭、採耳、剪甲。'
  },
  // Day 4
  {
    id: 's12',
    dayNum: 3,
    time: '09:30',
    endTime: '12:30',
    title: '檳城市場血拼伴手採購 🛍️',
    type: 'spot',
    location: 'Bến Thành Market',
    mapLink: 'https://maps.google.com/?q=Ben+Thanh+Market',
    notes: '採購帶殼腰果、深焙越南滴濾式黑咖啡粉、越南芒果乾與竹編藤包，大膽從半價折數殺起！'
  },
  {
    id: 's13',
    dayNum: 3,
    time: '13:00',
    endTime: '15:00',
    title: '法式黑巧旗艦：Maison Marou Chocolate 🍫',
    type: 'food',
    location: '167-169 Calmette, Quận 1',
    mapLink: 'https://maps.google.com/?q=Maison+Marou+Calmette',
    notes: '全自製的精品法越巧克力，喝一杯極濃郁熱巧克力、吃可可脆片布丁，順便買極富質感的頂級限定手切伴手禮包裝。'
  },
  {
    id: 's14',
    dayNum: 3,
    time: '16:00',
    endTime: '19:15',
    title: '回程胡志明新山機場返台 ✈️',
    type: 'transport',
    location: '新山機場 (SGN) -> 台北桃園 (TPE)',
    mapLink: 'https://maps.google.com/?q=Tan+Son+Nhat+International+Airport',
    notes: '星宇航空 JX712 班機。提早三小時到機場辦理退稅、買免稅品，在西貢夜空中完美返台！'
  }
];

export const INITIAL_BOOKINGS: BookingsData = {
  flight: {
    flightNumber: 'JX 711',
    gate: 'B6',
    seat: '12A - 12G (Row 12)',
    depAirport: 'TPE',
    arrAirport: 'SGN',
    depCity: '台北桃園',
    arrCity: '胡志明市',
    depDate: '10/02 08:30',
    seatType: '星宇航空 (小隊團飛)',
    baggage: '23'
  },
  memberFlights: {
    '1': { flightNumber: 'JX 711', gate: 'B6', seat: '12A', depAirport: 'TPE', arrAirport: 'SGN', depCity: '台北桃園', arrCity: '胡志明市', depDate: '10/02 08:30', seatType: '星宇航空', baggage: '23' },
    '2': { flightNumber: 'JX 711', gate: 'B6', seat: '12B', depAirport: 'TPE', arrAirport: 'SGN', depCity: '台北桃園', arrCity: '胡志明市', depDate: '10/02 08:30', seatType: '星宇航空', baggage: '23' },
    '3': { flightNumber: 'VN 571', gate: 'A2', seat: '24K (Window)', depAirport: 'TPE', arrAirport: 'SGN', depCity: '台北桃園', arrCity: '胡志明市', depDate: '10/02 07:45', seatType: '越南航空 (不同航班)', baggage: '30' },
    '4': { flightNumber: 'JX 711', gate: 'B6', seat: '12C', depAirport: 'TPE', arrAirport: 'SGN', depCity: '台北桃園', arrCity: '胡志明市', depDate: '10/02 08:30', seatType: '星宇航空', baggage: '23' },
    '5': { flightNumber: 'VJ 841', gate: 'C3', seat: '15D', depAirport: 'TPE', arrAirport: 'SGN', depCity: '台北桃園', arrCity: '胡志明市', depDate: '10/02 06:45', seatType: '越捷航空 (紅眼班機)', baggage: '20' },
    '6': { flightNumber: 'JX 711', gate: 'B6', seat: '12D', depAirport: 'TPE', arrAirport: 'SGN', depCity: '台北桃園', arrCity: '胡志明市', depDate: '10/02 08:30', seatType: '星宇航空', baggage: '23' },
    '7': { flightNumber: 'JX 711', gate: 'B6', seat: '12E', depAirport: 'TPE', arrAirport: 'SGN', depCity: '台北桃園', arrCity: '胡志明市', depDate: '10/02 08:30', seatType: '星宇航空', baggage: '23' }
  },
  hotel: {
    name: '西貢利柏河景酒店 (Liberty Central Cafe)',
    checkIn: '14:00 (10/02)',
    checkOut: '11:00 (10/05)',
    address: '17 Ton Duc Thang Street, District 1, Ho Chi Minh City (胡志明第一郡西貢河岸)',
    cost: 1650000, // per night per person (VND)
    photo: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600'
  },
  rental: {
    carType: '專屬 16 人座尊爵包車 (中越胡志明 4 日往返過渡)',
    company: '西貢小隊特約金牌車行',
    pickUpTime: '10/02 11:30',
    pickUpLoc: '胡志明新山機場入境大廳出口',
    dropOffTime: '10/05 16:00',
    dropOffLoc: '新山機場出境大廳入口',
    cost: 480000 // VND shared cost per person
  },
  tickets: [
    { id: 't1', title: '美托湄公河三角洲私人專船套票', cost: 680000, notes: '已付訖，憑證儲存於 Lucky 手機微信/Google Drive' },
    { id: 't2', title: '西貢河遊河浪漫晚餐河輪預定票', cost: 420000, notes: '現場結算，包含每位迎賓香檳' }
  ],
  pinCode: '168'
};

export const INITIAL_EXPENSES: ExpenseItem[] = [
  { id: 'e1', amount: 2850000, currency: 'VND', description: 'Ngon 庭院花園傳統越式料理 7 人大聚餐', category: 'Food', payerId: '1', splitWithIds: ['1', '2', '3', '4', '5', '6', '7'], date: '2026-10-02', equivalentTWD: 3705 },
  { id: 'e2', amount: 4760000, currency: 'VND', description: '美托湄公河船夫包套及熱帶水果蜂蜜大份', category: 'Ticket', payerId: '2', splitWithIds: ['1', '2', '3', '4', '5', '6', '7'], date: '2026-10-03', equivalentTWD: 6188 },
  { id: 'e3', amount: 1200000, currency: 'VND', description: '阮惠公寓網美咖啡廳甜點及越法手滴咖', category: 'Food', payerId: '3', splitWithIds: ['1', '2', '3', '4', '5', '6', '7'], date: '2026-10-02', equivalentTWD: 1560 },
  { id: 'e4', amount: 2450, currency: 'TWD', description: '全隊胡志明 Viettel 越盾高速 4G 網卡 7 張', category: 'Internet', payerId: '4', splitWithIds: ['1', '2', '3', '4', '5', '6', '7'], date: '2026-09-28', equivalentTWD: 2450 },
  { id: 'e5', amount: 780000, currency: 'VND', description: '檳城市場購入 Linda 的高品質腰果 2 罐', category: 'Shopping', payerId: '2', splitWithIds: ['2'], date: '2026-10-04', equivalentTWD: 1014 }
];

export const INITIAL_JOURNAL: JournalPost[] = [
  {
    id: 'jp1',
    date: '2026-10-02',
    authorId: '1',
    text: '胡志明，西貢熱帶風情！🇻🇳 一踏出新山機場熱浪迎面而來！中午去 Pasteur 街上的 Ngon 餐廳，庭院法式別墅點滿了椰奶煎捲與甘蔗蝦，香料味太驚艷。晚上來到阮惠街的咖啡公寓，整棟樓在夜色中晶瑩發光，坐在陽台大喝一杯冰滴煉乳咖啡，西貢河對岸摩天樓五光十色，簡直太棒了！🍹🏙️',
    images: [
      'https://images.unsplash.com/photo-1555661530-68c8e98db4e6?w=600',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600'
    ],
    likes: 42
  },
  {
    id: 'jp2',
    date: '2026-10-03',
    authorId: '2',
    text: '美到屏息！今天坐私人舟艇穿行在「美托湄公河」的亞馬遜水林迷道！頭戴越南傳統斗笠，聽著船夫悠揚的小曲。下午去吃 Cuc Gach Quan 老院子私房菜，精緻豆腐皮泡著醬汁超級對胃。晚上范五老街狂吹冷風小酌西貢啤酒，一整天的疲憊都融化了～🍁✨',
    images: [
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=600'
    ],
    likes: 58
  }
];

export const INITIAL_PLANNING: PlanningItem[] = [
  { id: 'p1', text: '填寫申辦越南電子簽證 (E-Visa) 全體核准', type: 'todo', assigneeId: 'all', completed: true },
  { id: 'p2', text: '最終確認包車行程與與司機報價合約 (目前包車尚未定案 ⚠️)', type: 'todo', assigneeId: '3', completed: false },
  { id: 'p3', text: '預約新山機場至 Liberty Central 酒店往返派車接送', type: 'todo', assigneeId: '4', completed: true },
  
  { id: 'p4', text: '護照實體正本 (注意：有效期限需 6 個月以上)', type: 'luggage', assigneeId: 'all', completed: true },
  { id: 'p5', text: '折疊雨傘/雨衣 (胡志明午後雷陣雨不可小覷)', type: 'luggage', assigneeId: 'all', completed: false },
  { id: 'p6', text: '雙圓或扁腳插頭 / 行動電源登機 (越南是兩圓或扁腳插座)', type: 'luggage', assigneeId: 'all', completed: false },
  { id: 'p7', text: '越盾 VND 或是 100 美鈔 (機場、第一郡銀店換匯匯率最優)', type: 'luggage', assigneeId: 'all', completed: true },
  { id: 'p8', text: '防蚊液、高係數防曬乳 (熱帶紫外線非常毒辣)', type: 'luggage', assigneeId: '2', completed: false },

  { id: 'p9', text: '檳城市場必買：1F 綜合堅果腰果、乾貨茶葉採購', type: 'shopping', assigneeId: '5', completed: false },
  { id: 'p10', text: 'Maison Marou 巧克力旗艦店買精緻質感巧克力伴手禮', type: 'shopping', assigneeId: '1', completed: false },
  
  { id: 'p11', text: '參觀獨立宮統一大堂及地下司令部 (Day 3 上午)', type: 'todo', assigneeId: 'all', completed: false }
];

export const CURRENCY_RATES = {
  TWD: 1,
  VND: 0.0013,  // 1 VND = 0.0013 TWD
  USD: 32.2,
};

export function convertToTWD(amount: number, currency: 'TWD' | 'VND' | 'USD'): number {
  return Math.round(amount * CURRENCY_RATES[currency]);
}

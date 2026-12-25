/* ============================================================
   灶上鲜 · 扫码点餐与后厨系统
   页面本地数据（纯前端，数据保存在浏览器内存中）
   ============================================================ */

const APP_TODAY = '2026-12-25';
const TEA_FEE = 2; // 茶位费 ¥2/位

const DB = {
  tableId: 'A03',
  store: {
    name: '灶上鲜 · 万科里店',
    short: '万科里店',
    address: '城东区万科里 1 栋 2 层 208',
    phone: '0731-8820 1314',
    hours: '11:00 - 14:30，17:00 - 21:30',
    wifi: 'zhaoshangxian-208（密码 88886666）'
  },
  categories: ['招牌热菜', '家常小炒', '凉菜', '汤羹', '主食', '饮品'],

  tables: [
    { id: 'A01', zone: '大厅', seats: 2 }, { id: 'A02', zone: '大厅', seats: 4 },
    { id: 'A03', zone: '大厅', seats: 4 }, { id: 'A04', zone: '大厅', seats: 4 },
    { id: 'A05', zone: '大厅', seats: 2 }, { id: 'A06', zone: '大厅', seats: 6 },
    { id: 'B01', zone: '卡座', seats: 4 }, { id: 'B02', zone: '卡座', seats: 6 },
    { id: 'C01', zone: '包间', seats: 8 }, { id: 'C02', zone: '包间', seats: 10 }
  ],

  dishes: [],
  orders: [],
  messages: []
};

/* ---------------- 菜品（热菜/小炒/凉菜/汤羹/主食走 KDS，饮品直接出餐） ---------------- */
const DISH_SEED = [
  ['d01', '招牌小炒黄牛肉', '招牌热菜', 68, '份', ['微辣', '中辣', '特辣'], true, '招牌', 386, '鲜黄牛肉配鲜小米椒快炒，锅气足，下饭必点。'],
  ['d02', '剁椒鱼头', '招牌热菜', 88, '份', ['微辣', '中辣'], true, '招牌', 218, '现杀胖头鱼头，自制剁椒，鲜辣入味。'],
  ['d03', '红烧肉焖蛋', '招牌热菜', 58, '份', [], true, '人气', 254, '五花肉慢炖软糯，虎皮焖蛋吸满卤汁。'],
  ['d04', '干锅有机花菜', '招牌热菜', 42, '份', ['微辣', '中辣'], true, '人气', 196, '五花肉煸香，花菜爽脆，干香微辣。'],
  ['d05', '农家小炒肉', '家常小炒', 46, '份', ['微辣', '中辣', '特辣'], true, '人气', 302, '土猪前腿肉配螺丝椒，焦香下饭。'],
  ['d06', '手撕包菜', '家常小炒', 26, '份', ['清炒', '微辣'], true, '', 328, '现撕现炒，脆嫩带一点锅气。'],
  ['d07', '鱼香茄子煲', '家常小炒', 32, '份', [], true, '', 208, '茄子软糯，鱼香汁酸甜微辣，拌饭一绝。'],
  ['d08', '番茄炒蛋', '家常小炒', 26, '份', [], true, '', 276, '沙瓤番茄配土鸡蛋，酸甜开胃。'],
  ['d09', '口水鸡', '凉菜', 38, '份', ['微辣', '中辣'], true, '人气', 168, '冰火鸡腿肉，红油香而不燥。'],
  ['d10', '拍黄瓜', '凉菜', 18, '份', [], true, '', 224, '蒜香陈醋口味，清爽解腻。'],
  ['d11', '凉拌木耳', '凉菜', 22, '份', [], true, '', 142, '爽脆黑木耳，酸辣开胃。'],
  ['d12', '番茄牛腩汤', '汤羹', 48, '例', [], true, '人气', 134, '牛腩炖至软烂，番茄汤底浓郁。'],
  ['d13', '紫菜蛋花汤', '汤羹', 18, '例', [], true, '', 206, '简单家常，蛋花顺滑。'],
  ['d14', '五常米饭', '主食', 3, '碗', [], true, '', 860, '东北五常大米，现焖现装。'],
  ['d15', '葱油拌面', '主食', 16, '碗', [], true, '', 182, '葱油喷香，面条筋道。'],
  ['d16', '手工韭菜盒子', '主食', 12, '个', [], true, '', 126, '现包现煎，外皮酥脆馅料足。'],
  ['d17', '酸梅汤', '饮品', 12, '杯', ['冰', '常温'], false, '人气', 412, '古法熬制，解辣解腻。'],
  ['d18', '鲜榨西瓜汁', '饮品', 18, '杯', ['少冰', '正常冰'], false, '', 208, '当日鲜榨，不加香精。'],
  ['d19', '精酿啤酒', '饮品', 15, '瓶', [], false, '', 168, '清爽拉格，冰镇供应。'],
  ['d20', '柠檬气泡水', '饮品', 14, '杯', ['少冰', '正常冰'], false, '', 186, '鲜柠檬片加气泡水，清爽。']
];

DISH_SEED.forEach(([id, name, category, price, unit, specs, kitchen, tag, sold30, desc], idx) => {
  DB.dishes.push({ id, name, category, price, unit, specs, kitchen, tag, sold30, desc, status: '上架', soldOut: false, kitchenNo: 'K' + String(idx + 1).padStart(2, '0') });
});

/* ---------------- 订单构造辅助 ---------------- */
let _lineSeq = 0;
function L(dishId, qty, opt = {}) {
  const d = DB.dishes.find(x => x.id === dishId);
  return {
    lineId: 'l' + (++_lineSeq), dishId, name: d.name, category: d.category,
    spec: opt.spec !== undefined ? opt.spec : (d.specs[0] || ''),
    price: d.price, qty, round: opt.round || 1, kitchen: d.kitchen,
    status: opt.status || (d.kitchen ? '待接单' : '已出餐')
  };
}
function O(id, tableId, guests, status, createdAt, items, extra = {}) {
  return Object.assign({
    id, tableId, guests, status, createdAt, openedAt: createdAt, items,
    urgeCount: 0, urgeAt: null, discount: 0, paidAmount: 0, payMethod: '', paidAt: null,
    rating: 0, review: '', cancelReason: '', serveNote: ''
  }, extra);
}

DB.orders = [
  /* 当前桌 A03：就餐中，第 1 轮制作中，第 2 轮拍黄瓜待接单 */
  O('CD20261225001', 'A03', 2, '就餐中', '2026-12-25 12:05', [
    L('d01', 1, { spec: '中辣', round: 1, status: '制作中' }),
    L('d06', 1, { spec: '微辣', round: 1, status: '制作中' }),
    L('d14', 2, { round: 1, status: '制作中' }),
    L('d17', 2, { spec: '冰', round: 1, status: '已出餐' }),
    L('d10', 1, { round: 2, status: '待接单' })
  ], { urgeCount: 1, urgeAt: '2026-12-25 12:20' }),

  /* A01：刚下单，整单待接单 */
  O('CD20261225002', 'A01', 3, '就餐中', '2026-12-25 11:48', [
    L('d05', 1, { spec: '中辣', round: 1, status: '待接单' }),
    L('d08', 1, { round: 1, status: '待接单' }),
    L('d14', 3, { round: 1, status: '待接单' }),
    L('d17', 1, { round: 1, status: '已出餐' })
  ]),

  /* B01：已出餐，待结账 */
  O('CD20261225003', 'B01', 4, '待结账', '2026-12-25 11:30', [
    L('d03', 1, { round: 1, status: '已出餐' }),
    L('d04', 1, { spec: '微辣', round: 1, status: '已出餐' }),
    L('d12', 1, { round: 1, status: '已出餐' }),
    L('d14', 4, { round: 1, status: '已出餐' }),
    L('d18', 2, { round: 1, status: '已出餐' })
  ]),

  /* C01：包间，制作中 */
  O('CD20261225004', 'C01', 6, '就餐中', '2026-12-25 12:10', [
    L('d02', 1, { spec: '中辣', round: 1, status: '制作中' }),
    L('d09', 1, { spec: '微辣', round: 1, status: '制作中' }),
    L('d11', 1, { round: 1, status: '制作中' }),
    L('d15', 2, { round: 1, status: '制作中' }),
    L('d19', 4, { round: 1, status: '已出餐' })
  ], { urgeCount: 1, urgeAt: '2026-12-25 12:24' }),

  /* A05：今日已完成订单 */
  O('CD20261225005', 'A05', 2, '已完成', '2026-12-25 11:05', [
    L('d05', 1, { spec: '微辣', round: 1, status: '已出餐', }), L('d13', 1, { round: 1, status: '已出餐' }),
    L('d14', 2, { round: 1, status: '已出餐' }), L('d17', 2, { round: 1, status: '已出餐' })
  ], { paidAt: '2026-12-25 12:02', payMethod: '微信支付', paidAmount: 98, rating: 5, review: '上菜很快，小炒肉很下饭！' }),

  /* 历史订单（12-19 ~ 12-24） */
  O('CD20261224001', 'A02', 3, '已完成', '2026-12-24 18:20', [
    L('d01', 1, { spec: '微辣', status: '已出餐' }), L('d05', 1, { spec: '中辣', status: '已出餐' }),
    L('d10', 1, { status: '已出餐' }), L('d14', 3, { status: '已出餐' }), L('d17', 2, { status: '已出餐' })
  ], { paidAt: '2026-12-24 19:35', payMethod: '微信支付', paidAmount: 171, rating: 5, review: '菜品稳定，服务也周到。' }),
  O('CD20261224002', 'B02', 4, '已完成', '2026-12-24 11:40', [
    L('d03', 1, { status: '已出餐' }), L('d06', 1, { status: '已出餐' }), L('d12', 1, { status: '已出餐' }),
    L('d16', 2, { status: '已出餐' }), L('d18', 2, { status: '已出餐' })
  ], { paidAt: '2026-12-24 13:05', payMethod: '支付宝', paidAmount: 200, rating: 4, review: '味道不错，上菜稍慢。' }),
  O('CD20261223001', 'A04', 2, '已完成', '2026-12-23 12:15', [
    L('d04', 1, { spec: '微辣', status: '已出餐' }), L('d07', 1, { status: '已出餐' }),
    L('d14', 2, { status: '已出餐' }), L('d13', 1, { status: '已出餐' })
  ], { paidAt: '2026-12-23 13:10', payMethod: '现金', paidAmount: 102 }),
  O('CD20261222001', 'C02', 8, '已完成', '2026-12-22 18:00', [
    L('d02', 1, { spec: '中辣', status: '已出餐' }), L('d01', 1, { spec: '特辣', status: '已出餐' }),
    L('d05', 1, { spec: '中辣', status: '已出餐' }), L('d09', 1, { spec: '中辣', status: '已出餐' }),
    L('d11', 1, { status: '已出餐' }), L('d14', 8, { status: '已出餐' }), L('d19', 4, { status: '已出餐' })
  ], { paidAt: '2026-12-22 20:25', payMethod: '微信支付', paidAmount: 362, rating: 5, review: '包间聚餐很合适，剁椒鱼头推荐！' }),
  O('CD20261221001', 'A06', 3, '已完成', '2026-12-21 11:50', [
    L('d01', 1, { spec: '中辣', status: '已出餐' }), L('d06', 1, { status: '已出餐' }), L('d08', 1, { status: '已出餐' }),
    L('d14', 3, { status: '已出餐' }), L('d17', 3, { status: '已出餐' })
  ], { paidAt: '2026-12-21 13:00', payMethod: '微信支付', paidAmount: 171, rating: 5, review: '' }),
  O('CD20261220001', 'A02', 2, '已完成', '2026-12-20 12:30', [
    L('d03', 1, { status: '已出餐' }), L('d04', 1, { spec: '微辣', status: '已出餐' }),
    L('d14', 2, { status: '已出餐' }), L('d18', 2, { status: '已出餐' })
  ], { paidAt: '2026-12-20 13:40', payMethod: '支付宝', paidAmount: 146 }),
  O('CD20261219001', 'B01', 4, '已完成', '2026-12-19 18:10', [
    L('d05', 1, { spec: '中辣', status: '已出餐' }), L('d07', 1, { status: '已出餐' }),
    L('d12', 1, { status: '已出餐' }), L('d14', 4, { status: '已出餐' })
  ], { paidAt: '2026-12-19 19:30', payMethod: '微信支付', paidAmount: 146, rating: 4, review: '' }),
  O('CD20261223002', 'A06', 2, '已取消', '2026-12-23 19:00', [], { cancelReason: '顾客临时有事离店' })
];

/* ---------------- 页面状态 ---------------- */
const UI = {
  customer: {
    tab: 'menu', view: 'menu', cat: '招牌热菜', cart: {}, guests: 2, remark: '', specDishId: null, orderId: null, prevView: 'menu', stars: 0, historyOpen: true
  },
  kds: { cat: '全部' },
  admin: { menu: 'dashboard', orderFilter: '全部', dishCat: '全部', dishKw: '', pay: '微信支付', pos: { tableId: null, guests: 2, cart: {}, mode: 'open' } }
};

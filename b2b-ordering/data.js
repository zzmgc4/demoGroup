/* ============================================================
   货满仓 · 经销商订货与进销存
   页面本地数据（纯前端，数据保存在浏览器内存中）
   ============================================================ */

const APP_TODAY = '2026-12-25';

const DB = {
  customerId: 'c01',
  categories: ['饮品', '零食', '粮油', '乳品', '日化'],

  customers: [
    { id: 'c01', name: '悦邻便利店', short: '悦邻', level: '金卡', contactRole: '店务负责人', phone: '138****6621', group: '城东业务组', address: '星河路 88 号 悦邻便利店', creditLimit: 50000, term: '月结 30 天' },
    { id: 'c02', name: '好又多生活超市', short: '好又多', level: '银卡', contactRole: '采购负责人', phone: '139****2087', group: '城西业务组', address: '人民南路 26 号 好又多生活超市', creditLimit: 30000, term: '月结 30 天' },
    { id: 'c03', name: '邻里鲜生', short: '邻里', level: '金卡', contactRole: '采购负责人', phone: '137****9930', group: '城东业务组', address: '春晖路 12 号 邻里鲜生', creditLimit: 45000, term: '月结 30 天' },
    { id: 'c04', name: '万家福便利店', short: '万家福', level: '普通', contactRole: '店务负责人', phone: '135****4412', group: '城西业务组', address: '槐安街 51 号 万家福便利店', creditLimit: 10000, term: '现结' },
    { id: 'c05', name: '汇客隆批发', short: '汇客隆', level: '银卡', contactRole: '采购负责人', phone: '186****7781', group: '城东业务组', address: '商贸城 B 区 16 号 汇客隆批发', creditLimit: 60000, term: '月结 30 天' }
  ],

  products: [
    { id: 'p01', sku: 'HM-YP-001', name: '苏打气泡水（白桃味）', spec: '480ml×12瓶/箱', unit: '箱', category: '饮品', prices: { '普通': 42, '银卡': 39, '金卡': 36 }, stock: 86, safeStock: 30, sales30: 240, moq: 2, status: '在售', desc: '0 糖 0 脂白桃味气泡水，整箱起订，临期品不发货。' },
    { id: 'p02', sku: 'HM-YP-002', name: '冷萃柠檬茶', spec: '500ml×15瓶/箱', unit: '箱', category: '饮品', prices: { '普通': 58, '银卡': 54, '金卡': 50 }, stock: 24, safeStock: 30, sales30: 198, moq: 2, status: '在售', desc: '真柠檬汁冷萃，茶味清爽，便利店夏季畅销单品。' },
    { id: 'p03', sku: 'HM-YP-003', name: '饮用纯净水', spec: '550ml×24瓶/箱', unit: '箱', category: '饮品', prices: { '普通': 26, '银卡': 24, '金卡': 22 }, stock: 160, safeStock: 40, sales30: 420, moq: 5, status: '在售', desc: '本地水厂直供，整箱塑封，适合门店日常备货。' },
    { id: 'p04', sku: 'HM-YP-004', name: 'NFC 橙汁', spec: '300ml×12瓶/箱', unit: '箱', category: '饮品', prices: { '普通': 76, '银卡': 72, '金卡': 68 }, stock: 40, safeStock: 20, sales30: 86, moq: 1, status: '在售', desc: '非浓缩还原橙汁，冷藏短保，建议按周补货。' },
    { id: 'p05', sku: 'HM-LS-001', name: '原味薯片', spec: '70g×20袋/箱', unit: '箱', category: '零食', prices: { '普通': 96, '银卡': 90, '金卡': 84 }, stock: 52, safeStock: 20, sales30: 134, moq: 1, status: '在售', desc: '经典原味薄脆薯片，20 袋整箱，货架陈列友好。' },
    { id: 'p06', sku: 'HM-LS-002', name: '海盐苏打饼干', spec: '500g×12盒/箱', unit: '箱', category: '零食', prices: { '普通': 78, '银卡': 73, '金卡': 68 }, stock: 18, safeStock: 24, sales30: 96, moq: 1, status: '在售', desc: '咸香酥脆，独立小包装，适合社区门店与办公场景。' },
    { id: 'p07', sku: 'HM-LS-003', name: '每日坚果', spec: '25g×30袋/箱', unit: '箱', category: '零食', prices: { '普通': 138, '银卡': 130, '金卡': 122 }, stock: 66, safeStock: 20, sales30: 112, moq: 1, status: '在售', desc: '6 种坚果果干混合，独立小袋，礼盒与日常均适用。' },
    { id: 'p08', sku: 'HM-LS-004', name: '魔芋爽', spec: '20g×50包/箱', unit: '箱', category: '零食', prices: { '普通': 45, '银卡': 42, '金卡': 39 }, stock: 90, safeStock: 30, sales30: 175, moq: 2, status: '在售', desc: '香辣 Q 弹，小规格高周转，学生与年轻客群偏好。' },
    { id: 'p09', sku: 'HM-LY-001', name: '非转基因菜籽油', spec: '5L×4桶/箱', unit: '箱', category: '粮油', prices: { '普通': 228, '银卡': 218, '金卡': 208 }, stock: 35, safeStock: 12, sales30: 42, moq: 1, status: '在售', desc: '物理压榨非转基因菜籽油，中包装，适合家庭与餐饮。' },
    { id: 'p10', sku: 'HM-LY-002', name: '东北长粒香米', spec: '10kg/袋', unit: '袋', category: '粮油', prices: { '普通': 62, '银卡': 58, '金卡': 55 }, stock: 120, safeStock: 40, sales30: 150, moq: 5, status: '在售', desc: '当季新米，米粒细长，口感软糯，10kg 编织袋装。' },
    { id: 'p11', sku: 'HM-LY-003', name: '特级生抽酱油', spec: '500ml×12瓶/箱', unit: '箱', category: '粮油', prices: { '普通': 86, '银卡': 80, '金卡': 74 }, stock: 28, safeStock: 15, sales30: 61, moq: 1, status: '在售', desc: '酿造酱油，鲜味足，家常烹饪通用款。' },
    { id: 'p12', sku: 'HM-RP-001', name: '全脂纯牛奶', spec: '250ml×24盒/箱', unit: '箱', category: '乳品', prices: { '普通': 64, '银卡': 60, '金卡': 56 }, stock: 74, safeStock: 30, sales30: 230, moq: 2, status: '在售', desc: '3.2g 乳蛋白，整箱礼盒装，早餐与送礼两相宜。' },
    { id: 'p13', sku: 'HM-RP-002', name: '风味酸奶', spec: '200g×12杯/箱', unit: '箱', category: '乳品', prices: { '普通': 49, '银卡': 46, '金卡': 43 }, stock: 14, safeStock: 20, sales30: 118, moq: 1, status: '在售', desc: '原味风味发酵乳，冷链配送，保质期 21 天。' },
    { id: 'p14', sku: 'HM-RH-001', name: '抽取式面巾纸', spec: '3层×24包/箱', unit: '箱', category: '日化', prices: { '普通': 58, '银卡': 54, '金卡': 50 }, stock: 110, safeStock: 30, sales30: 88, moq: 2, status: '在售', desc: '原生木浆，3 层加厚，家庭与门店通用。' },
    { id: 'p15', sku: 'HM-RH-002', name: '薰衣草洗衣液', spec: '2kg×6瓶/箱', unit: '箱', category: '日化', prices: { '普通': 108, '银卡': 100, '金卡': 92 }, stock: 26, safeStock: 12, sales30: 39, moq: 1, status: '在售', desc: '低泡易漂洗，薰衣草香型，6 瓶整箱。' }
  ],

  /* items 里的 price 为下单时的成交价 */
  orders: [
    {
      id: 'D20261225001', customerId: 'c01', status: '待审核', createdAt: '2026-12-25 09:12',
      deliveryDate: '2026-12-26', payment: '月结 30 天', remark: '请上午送达，避开早高峰卸货',
      address: '星河路 88 号 悦邻便利店', logistics: null,
      items: [
        { productId: 'p02', qty: 6, price: 50 },
        { productId: 'p12', qty: 8, price: 56 },
        { productId: 'p05', qty: 3, price: 84 }
      ]
    },
    {
      id: 'D20261225002', customerId: 'c05', status: '待审核', createdAt: '2026-12-25 08:40',
      deliveryDate: '2026-12-27', payment: '月结 30 天', remark: '',
      address: '商贸城 B 区 16 号 汇客隆批发', logistics: null,
      items: [
        { productId: 'p09', qty: 4, price: 218 },
        { productId: 'p10', qty: 20, price: 58 }
      ]
    },
    {
      id: 'D20261224003', customerId: 'c01', status: '待发货', createdAt: '2026-12-24 15:05',
      deliveryDate: '2026-12-25', payment: '月结 30 天', remark: '',
      address: '星河路 88 号 悦邻便利店', logistics: null,
      items: [
        { productId: 'p14', qty: 6, price: 50 },
        { productId: 'p15', qty: 4, price: 92 },
        { productId: 'p01', qty: 5, price: 36 }
      ]
    },
    {
      id: 'D20261224004', customerId: 'c03', status: '待发货', createdAt: '2026-12-24 10:22',
      deliveryDate: '2026-12-25', payment: '月结 30 天', remark: '牛奶请给最新生产日期',
      address: '春晖路 12 号 邻里鲜生', logistics: null,
      items: [
        { productId: 'p12', qty: 12, price: 56 },
        { productId: 'p07', qty: 4, price: 122 }
      ]
    },
    {
      id: 'D20261223005', customerId: 'c01', status: '配送中', createdAt: '2026-12-23 16:38',
      deliveryDate: '2026-12-25', payment: '月结 30 天', remark: '',
      address: '星河路 88 号 悦邻便利店',
      logistics: { company: '货满仓配送', no: 'FH20261223001', shippedAt: '2026-12-24 09:30', note: '司机已取货，预计今日上午送达' },
      items: [
        { productId: 'p01', qty: 10, price: 36 },
        { productId: 'p05', qty: 5, price: 84 },
        { productId: 'p08', qty: 8, price: 39 }
      ]
    },
    {
      id: 'D20261222006', customerId: 'c02', status: '配送中', createdAt: '2026-12-22 14:10',
      deliveryDate: '2026-12-24', payment: '月结 30 天', remark: '',
      address: '人民南路 26 号 好又多生活超市',
      logistics: { company: '自有配送', no: 'FH20261223002', shippedAt: '2026-12-23 08:50', note: '已发车' },
      items: [
        { productId: 'p03', qty: 10, price: 24 },
        { productId: 'p13', qty: 6, price: 46 }
      ]
    },
    {
      id: 'D20261221007', customerId: 'c01', status: '已完成', createdAt: '2026-12-21 11:26',
      deliveryDate: '2026-12-22', payment: '月结 30 天', remark: '',
      address: '星河路 88 号 悦邻便利店',
      logistics: { company: '货满仓配送', no: 'FH20261221008', shippedAt: '2026-12-21 17:40', note: '已签收' },
      items: [
        { productId: 'p04', qty: 4, price: 68 },
        { productId: 'p11', qty: 3, price: 74 },
        { productId: 'p02', qty: 4, price: 50 }
      ]
    },
    {
      id: 'D20261220008', customerId: 'c03', status: '已完成', createdAt: '2026-12-20 09:48',
      deliveryDate: '2026-12-21', payment: '月结 30 天', remark: '',
      address: '春晖路 12 号 邻里鲜生',
      logistics: { company: '货满仓配送', no: 'FH20261220011', shippedAt: '2026-12-20 15:20', note: '已签收' },
      items: [
        { productId: 'p09', qty: 2, price: 208 },
        { productId: 'p12', qty: 5, price: 56 }
      ]
    },
    {
      id: 'D20261219009', customerId: 'c04', status: '已完成', createdAt: '2026-12-19 10:15',
      deliveryDate: '2026-12-19', payment: '现结', remark: '',
      address: '槐安街 51 号 万家福便利店',
      logistics: { company: '货满仓配送', no: 'FH20261219006', shippedAt: '2026-12-19 13:10', note: '已签收' },
      items: [
        { productId: 'p06', qty: 2, price: 78 },
        { productId: 'p03', qty: 4, price: 26 }
      ]
    },
    {
      id: 'D20261218010', customerId: 'c03', status: '已完成', createdAt: '2026-12-18 16:20',
      deliveryDate: '2026-12-19', payment: '月结 30 天', remark: '',
      address: '春晖路 12 号 邻里鲜生',
      logistics: { company: '货满仓配送', no: 'FH20261218009', shippedAt: '2026-12-18 18:05', note: '已签收' },
      items: [
        { productId: 'p01', qty: 8, price: 36 },
        { productId: 'p08', qty: 10, price: 39 }
      ]
    },
    {
      id: 'D20261212013', customerId: 'c05', status: '已完成', createdAt: '2026-12-12 09:40',
      deliveryDate: '2026-12-13', payment: '月结 30 天', remark: '',
      address: '商贸城 B 区 16 号 汇客隆批发',
      logistics: { company: '第三方物流', no: 'SF138820261213', shippedAt: '2026-12-12 17:30', note: '已签收' },
      items: [
        { productId: 'p10', qty: 30, price: 58 },
        { productId: 'p09', qty: 5, price: 218 }
      ]
    },
    {
      id: 'D20261208012', customerId: 'c02', status: '已完成', createdAt: '2026-12-08 11:05',
      deliveryDate: '2026-12-09', payment: '月结 30 天', remark: '',
      address: '人民南路 26 号 好又多生活超市',
      logistics: { company: '货满仓配送', no: 'FH20261208004', shippedAt: '2026-12-08 16:00', note: '已签收' },
      items: [
        { productId: 'p02', qty: 6, price: 54 },
        { productId: 'p05', qty: 3, price: 90 },
        { productId: 'p06', qty: 2, price: 73 }
      ]
    },
    {
      id: 'D20261128015', customerId: 'c01', status: '已完成', createdAt: '2026-11-28 10:30',
      deliveryDate: '2026-11-29', payment: '月结 30 天', remark: '',
      address: '星河路 88 号 悦邻便利店',
      logistics: { company: '货满仓配送', no: 'FH20261128003', shippedAt: '2026-11-28 15:10', note: '已签收' },
      items: [
        { productId: 'p12', qty: 10, price: 56 },
        { productId: 'p05', qty: 2, price: 84 }
      ]
    },
    {
      id: 'D20261223014', customerId: 'c04', status: '已取消', createdAt: '2026-12-23 09:02',
      deliveryDate: '2026-12-24', payment: '现结', remark: '',
      address: '槐安街 51 号 万家福便利店', logistics: null,
      items: [{ productId: 'p04', qty: 2, price: 76 }]
    }
  ],

  /* 对账单：金额由关联订单实时汇总 */
  bills: [
    { id: 'B2026122501', customerId: 'c01', period: '2026-12', orderIds: ['D20261221007', 'D20261223005'], dueDate: '2027-01-25', status: '待回款', invoiced: '未开票', receivedAt: null },
    { id: 'B2026122502', customerId: 'c03', period: '2026-12', orderIds: ['D20261218010', 'D20261220008'], dueDate: '2026-12-24', status: '待回款', invoiced: '未开票', receivedAt: null },
    { id: 'B2026122503', customerId: 'c04', period: '2026-12', orderIds: ['D20261219009'], dueDate: '2026-12-19', status: '已回款', invoiced: '已开票', receivedAt: '2026-12-19' },
    { id: 'B2026122504', customerId: 'c02', period: '2026-12', orderIds: ['D20261208012'], dueDate: '2027-01-08', status: '已回款', invoiced: '已开票', receivedAt: '2026-12-15' },
    { id: 'B2026122505', customerId: 'c05', period: '2026-12', orderIds: ['D20261212013'], dueDate: '2027-01-12', status: '已回款', invoiced: '已开票', receivedAt: '2026-12-20' },
    { id: 'B2026112801', customerId: 'c01', period: '2026-11', orderIds: ['D20261128015'], dueDate: '2026-12-25', status: '已回款', invoiced: '已开票', receivedAt: '2026-12-10' }
  ],

  stockLogs: [
    { time: '2026-12-24 17:20', productId: 'p03', type: '入库', qty: 100, stock: 160, note: '采购入库 · 批次 A1224' },
    { time: '2026-12-24 09:30', productId: 'p01', type: '出库', qty: 10, stock: 86, note: '订单出库 D20261223005' },
    { time: '2026-12-24 09:30', productId: 'p05', type: '出库', qty: 5, stock: 52, note: '订单出库 D20261223005' },
    { time: '2026-12-24 09:30', productId: 'p08', type: '出库', qty: 8, stock: 90, note: '订单出库 D20261223005' },
    { time: '2026-12-23 08:50', productId: 'p03', type: '出库', qty: 10, stock: 60, note: '订单出库 D20261222006' },
    { time: '2026-12-23 08:50', productId: 'p13', type: '出库', qty: 6, stock: 14, note: '订单出库 D20261222006' },
    { time: '2026-12-22 18:00', productId: 'p12', type: '入库', qty: 60, stock: 74, note: '采购入库 · 批次 A1222' },
    { time: '2026-12-21 17:40', productId: 'p02', type: '出库', qty: 4, stock: 24, note: '订单出库 D20261221007' },
    { time: '2026-12-21 17:40', productId: 'p11', type: '出库', qty: 3, stock: 28, note: '订单出库 D20261221007' },
    { time: '2026-12-20 15:20', productId: 'p09', type: '出库', qty: 2, stock: 35, note: '订单出库 D20261220008' }
  ],

  messages: [
    { id: 'm01', type: '订单', text: '订单 D20261225001 已提交，等待平台审核', time: '12-25 09:12', read: false },
    { id: 'm02', type: '物流', text: '订单 D20261223005 已发货，物流单号 FH20261223001', time: '12-24 09:30', read: false },
    { id: 'm03', type: '账单', text: '12 月对账单已生成，应付金额 ¥1,786.00，到期日 2027-01-25', time: '12-24 10:00', read: false },
    { id: 'm04', type: '促销', text: '12 月订货满 ¥3,000 返 ¥100 运费券，活动截至 12-31', time: '12-20 09:00', read: true }
  ]
};

/* 页面状态 */
const UI = {
  admin: { menu: 'dashboard', orderFilter: '全部', productCat: '全部', productKw: '', inventTab: 'stock' },
  customer: { tab: 'home', view: 'home', orderId: null, orderFilter: '全部', cat: '全部', kw: '', cart: {}, deliveryDate: '2026-12-26', payment: '月结 30 天', remark: '', detailId: null, prevView: 'home' }
};

/* ============================================================
   设计师工作台 · 一期建设
   页面本地数据（无后端，数据保存在浏览器内存中）
   ============================================================ */

const DB = {

  /* ---------------- 客户端 ---------------- */
  notifications: [
    { type: '派单', title: '订单「品牌 LOGO 设计」已派单给设计师 墨白', time: '今天 10:12', read: false },
    { type: '交付', title: '设计师 墨白 提交了初稿，请查看', time: '昨天 18:30', read: false },
    { type: '验收', title: '订单「礼盒包装设计」已提交验收，待你确认', time: '12-12 15:08', read: true },
    { type: '结算', title: '订单「双十二活动海报 3 张」已结算 ¥900', time: '12-09 11:20', read: true }
  ],

  clientOrders: [
    {
      id: 'DD20261214005', customer: '鹿鸣科技', title: '小程序首页改版', type: 'UI 设计',
      budget: 6800, deposit: 2040, status: '待支付', designer: '平台指派中', createdAt: '2026-12-14 09:41',
      desc: '现有小程序首页改版，包含 Banner、金刚区、活动楼层与商品卡片，输出 Figma 源文件与切图。',
      files: ['小程序首页现状截图.zip'],
      milestones: [
        { name: '需求确认', desc: '平台与设计师确认需求范围', done: false },
        { name: '初稿提交', desc: '提交 2 版首页视觉初稿', done: false },
        { name: '修改完稿', desc: '按约定轮次修改并交付源文件', done: false }
      ]
    },
    {
      id: 'DD20261214001', customer: '青禾服饰', title: '电商详情页视觉设计', type: '电商设计',
      budget: 3800, deposit: 1140, status: '待派单', designer: '待平台派单', createdAt: '2026-12-14 09:12',
      desc: '女装类目 5 张详情页，按品牌 VI 延展，需包含主图与卖点排版，按里程碑交付。',
      files: ['品牌VI手册.pdf', '详情页参考图.zip'],
      milestones: [
        { name: '需求确认', desc: '确认设计范围与交付物', done: false },
        { name: '初稿提交', desc: '提交详情页初稿 5 张', done: false },
        { name: '修改完稿', desc: '按约定轮次修改', done: false }
      ]
    },
    {
      id: 'DD20261212002', customer: '山野茶饮', title: '品牌 LOGO 设计', type: '品牌设计',
      budget: 1200, deposit: 360, status: '进行中', designer: '墨白', createdAt: '2026-12-12 10:05',
      desc: '新茶饮品牌 LOGO，需体现“轻负担”的品牌调性，输出标志、标准字与基础规范。',
      files: ['品牌调性说明.pdf'],
      milestones: [
        { name: '需求确认', desc: '双方确认品牌调性与方向', done: true },
        { name: '初稿提交', desc: '提交 3 个 LOGO 方向', done: true },
        { name: '修改完稿', desc: '按约定 2 轮修改后定稿', done: false }
      ]
    },
    {
      id: 'DD20261210003', customer: '晨星食品', title: '礼盒包装设计', type: '包装设计',
      budget: 5600, deposit: 1680, status: '待验收', designer: '青崖', createdAt: '2026-12-10 14:22',
      desc: '中秋礼盒外包装设计，含盒型展开图、烫金工艺说明与印刷文件。',
      files: ['盒型尺寸图.ai'],
      milestones: [
        { name: '需求确认', desc: '确认盒型与工艺', done: true },
        { name: '初稿提交', desc: '提交 2 版包装视觉', done: true },
        { name: '修改完稿', desc: '定稿并输出印刷文件', done: true }
      ]
    },
    {
      id: 'DD20261208004', customer: '拾光文化', title: '双十二活动海报 3 张', type: '平面设计',
      budget: 900, deposit: 900, status: '已完成', designer: '墨白', createdAt: '2026-12-08 14:22',
      desc: '双十二促销活动主视觉 3 张，尺寸覆盖朋友圈、公众号与门店屏幕。',
      files: ['活动主题文案.docx'],
      milestones: [
        { name: '需求确认', desc: '确认文案与尺寸', done: true },
        { name: '初稿提交', desc: '提交 3 张海报初稿', done: true },
        { name: '修改完稿', desc: '修改并交付源文件', done: true }
      ]
    }
  ],

  bills: [
    { id: 'B2026121405', orderId: 'DD20261214005', type: '预付款', amount: 2040, status: '待支付', method: '—', time: '—' },
    { id: 'B2026121003', orderId: 'DD20261210003', type: '尾款', amount: 3920, status: '待支付', method: '—', time: '—' },
    { id: 'B2026121202', orderId: 'DD20261212002', type: '预付款', amount: 360, status: '已支付', method: '微信支付', time: '12-12 10:06' },
    { id: 'B2026120804', orderId: 'DD20261208004', type: '全款', amount: 900, status: '已支付', method: '微信支付', time: '12-08 14:25' }
  ],

  /* ---------------- 设计师端 ---------------- */
  hall: [
    {
      id: 'H20261214001', title: '美妆品牌 VI 设计', client: '花间集美妆', type: '品牌设计',
      budgetText: '¥6,000 - 8,000', deadline: '15 天', mode: '指派',
      tags: ['品牌 VI', '含 LOGO'], desc: '需要完整 VI 手册，含 LOGO、色彩、字体与辅助图形。'
    },
    {
      id: 'H20261214002', title: '生鲜电商 Banner 5 张', client: '鲜丰优选', type: '电商设计',
      budgetText: '¥1,500 - 2,000', deadline: '5 天', mode: '抢单',
      tags: ['Banner', '急单'], desc: '年货节主视觉延展，5 张不同尺寸 Banner。'
    },
    {
      id: 'H20261214003', title: '儿童绘本插画 12 页', client: '童画出版社', type: '插画设计',
      budgetText: '¥5,000 - 6,000', deadline: '20 天', mode: '抢单',
      tags: ['插画', '长期合作'], desc: '温暖手绘风格，需按分镜完成 12 页内页插画。'
    },
    {
      id: 'H20261214004', title: '企业官网首页视觉设计', client: '云启科技', type: 'UI 设计',
      budgetText: '¥3,000 - 4,000', deadline: '10 天', mode: '指派',
      tags: ['官网', 'PC 端'], desc: 'B 端官网首页，输出 1440 宽度视觉稿与切图。'
    }
  ],

  tasks: [
    {
      id: 'T20261212001', orderId: 'DD20261212002', title: '品牌 LOGO 设计', client: '山野茶饮',
      budgetText: '¥1,200', status: '进行中',
      milestones: [
        { name: '需求确认', desc: '已确认品牌调性与方向', done: true },
        { name: '初稿提交', desc: '已提交 3 个 LOGO 方向', done: true },
        { name: '修改完稿', desc: '按约定 2 轮修改后定稿', done: false }
      ],
      feedbacks: [
        { time: '12-13 16:20', text: 'LOGO 主色希望更暖一些，字体再厚重一点。', handled: false }
      ]
    },
    {
      id: 'T20261211002', orderId: 'DD20261211006', title: '儿童绘本内页插画 8 页', client: '拾光文化',
      budgetText: '¥4,600', status: '进行中',
      milestones: [
        { name: '需求确认', desc: '已确认分镜与画风', done: true },
        { name: '线稿评审', desc: '提交 8 页线稿待评审', done: false },
        { name: '完稿交付', desc: '上色并交付 PNG 源文件', done: false }
      ],
      feedbacks: []
    },
    {
      id: 'T20261209003', orderId: 'DD20261209007', title: '茶饮品牌包装延展', client: '晨星食品',
      budgetText: '¥2,300', status: '待验收',
      milestones: [
        { name: '需求确认', desc: '已确认包装延展范围', done: true },
        { name: '初稿提交', desc: '已提交 3 款杯型视觉', done: true },
        { name: '修改完稿', desc: '已交付印刷文件', done: true }
      ],
      feedbacks: []
    }
  ],

  income: [
    { time: '12-13', title: '订单「品牌 LOGO 设计」预付款', amount: 360, status: '已到账' },
    { time: '12-11', title: '订单「双十二活动海报 3 张」结算', amount: 900, status: '已到账' },
    { time: '12-08', title: '订单「茶饮品牌包装延展」预付款', amount: 690, status: '已到账' },
    { time: '12-05', title: '提现至微信零钱', amount: -2000, status: '已提现' }
  ],

  designerProfile: {
    name: '墨白', level: 'L3 · 资深视觉设计师', cert: '已认证',
    rating: '4.9', orders: 86, onTime: '98%',
    skills: ['品牌设计', '包装设计', '电商视觉']
  },

  /* ---------------- 管理端 ---------------- */
  leads: [
    { id: 'L001', name: '青禾服饰', phone: '138****6621', type: '电商设计', source: '官网表单', status: '待分配', owner: '—', time: '12-14 09:12' },
    { id: 'L002', name: '山野茶饮', phone: '139****2087', type: '品牌设计', source: '公众号', status: '跟进中', owner: '运营一组', time: '12-13 17:40' },
    { id: 'L003', name: '晨星食品', phone: '137****9930', type: '包装设计', source: '老客转介绍', status: '跟进中', owner: '运营二组', time: '12-13 11:05' },
    { id: 'L004', name: '鹿鸣科技', phone: '135****4412', type: 'UI 设计', source: '信息流广告', status: '待分配', owner: '—', time: '12-14 08:55' },
    { id: 'L005', name: '拾光文化', phone: '186****7781', type: '平面设计', source: '官网表单', status: '已成交', owner: '运营一组', time: '12-12 15:22' }
  ],

  designers: [
    { name: '墨白', level: 'L3 资深', cert: '已认证', load: '3/5', loadPct: 60, rating: '4.9', status: '接单中' },
    { name: '青崖', level: 'L2 高级', cert: '已认证', load: '4/5', loadPct: 80, rating: '4.7', status: '接单中' },
    { name: '阿池', level: 'L1 中级', cert: '已认证', load: '2/5', loadPct: 40, rating: '4.5', status: '接单中' },
    { name: '苏木', level: 'L2 高级', cert: '审核中', load: '0/5', loadPct: 0, rating: '—', status: '暂停接单' }
  ],

  settlements: [
    { id: 'JS2026121401', orderId: 'DD20261214001', type: '预付款', amount: 1140, method: '微信支付', status: '待对账', time: '12-14 09:30' },
    { id: 'JS2026121402', orderId: 'DD20261212002', type: '预付款', amount: 360, method: '微信支付', status: '已对账', time: '12-12 10:06' },
    { id: 'JS2026121303', orderId: 'DD20261210003', type: '尾款', amount: 3920, method: '对公转账', status: '待对账', time: '12-13 16:10' },
    { id: 'JS2026121304', orderId: 'DD20261208004', type: '全款', amount: 900, method: '月结', status: '已对账', time: '12-09 11:20' }
  ],

  chart: [
    { label: '12/08', value: 5 },
    { label: '12/09', value: 8 },
    { label: '12/10', value: 6 },
    { label: '12/11', value: 11 },
    { label: '12/12', value: 9 },
    { label: '12/13', value: 14 },
    { label: '12/14', value: 12 }
  ]
};

/* ---------------- 页面状态 ---------------- */
const UI = {
  client:   { tab: 'home', view: 'home', orderId: null, filter: '全部', loggedIn: true },
  designer: { tab: 'hall', view: 'hall', taskId: null, mode: '全部' },
  admin:    { menu: 'dashboard' }
};

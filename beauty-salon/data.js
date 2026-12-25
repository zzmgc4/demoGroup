/* ============================================================
   悦颜美业 · 门店预约与会员储值
   页面本地数据（纯前端，数据保存在浏览器内存中）
   ============================================================ */

const APP_TODAY = '2026-12-25';
const BOOK_TIMES = ['10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];
const RECHARGE_PACKAGES = [
  { principal: 500, bonus: 50, tag: '轻享' },
  { principal: 1000, bonus: 200, tag: '人气' },
  { principal: 2000, bonus: 500, tag: '金卡推荐' },
  { principal: 5000, bonus: 1500, tag: '至尊' }
];

const DB = {
  memberId: 'm01',
  store: {
    name: '悦颜美业 · 万象城店',
    short: '万象城店',
    address: '城东区万象路 66 号 万象城 L3-08',
    phone: '400-820-1314',
    hours: '10:00 - 21:00'
  },
  categories: ['皮肤管理', '美甲', '美睫', '美发', '身体护理'],

  members: [
    { id: 'm01', name: '苏苏', avatar: '苏', phone: '138****6621', level: '金卡会员', balance: 1118, points: 860, totalRecharge: 2000, joined: '2024-05', birthday: '11-08', tag: '敏感肌 · 偏好小气泡', coupons: [{ name: '新客体验券', amount: 30, min: 168, expire: '2027-01-31' }, { name: '生日礼券', amount: 100, min: 398, expire: '2026-12-31' }, { name: '闺蜜同行券', amount: 50, min: 258, expire: '2027-02-28' }] },
    { id: 'm02', name: '安然', avatar: '安', phone: '139****2087', level: '银卡会员', balance: 560, points: 320, totalRecharge: 1200, joined: '2025-02', birthday: '03-16', tag: '偏好美甲 · 裸色系', coupons: [{ name: '美甲焕新券', amount: 20, min: 128, expire: '2027-01-15' }] },
    { id: 'm03', name: '木子', avatar: '木', phone: '137****9930', level: '普通会员', balance: 200, points: 150, totalRecharge: 300, joined: '2026-04', birthday: '07-22', tag: '新客 · 首次体验', coupons: [{ name: '新客体验券', amount: 30, min: 168, expire: '2027-01-31' }] },
    { id: 'm04', name: '可可', avatar: '可', phone: '135****4412', level: '金卡会员', balance: 2080, points: 1580, totalRecharge: 3000, joined: '2024-11', birthday: '12-06', tag: '高频到店 · 皮肤管理', coupons: [{ name: '生日礼券', amount: 100, min: 398, expire: '2026-12-31' }, { name: '抗初老专享券', amount: 80, min: 598, expire: '2027-01-31' }] },
    { id: 'm05', name: '晴天', avatar: '晴', phone: '135****7781', level: '普通会员', balance: 80, points: 60, totalRecharge: 0, joined: '2026-08', birthday: '05-10', tag: '美发造型', coupons: [] },
    { id: 'm06', name: '阿梨', avatar: '梨', phone: '136****3420', level: '银卡会员', balance: 640, points: 410, totalRecharge: 1000, joined: '2025-09', birthday: '09-02', tag: '偏爱猫眼美甲', coupons: [{ name: '闺蜜同行券', amount: 50, min: 258, expire: '2027-02-28' }] }
  ],

  staff: [
    { id: 't01', name: '苏晴', role: '店长 · 高级美容师', skills: ['皮肤管理', '身体护理'], level: '首席', rating: 4.9, served: 328, years: 8, status: '在岗', intro: '8 年问题肌护理经验，擅长换季修护与肩颈舒缓。' },
    { id: 't02', name: '米娅', role: '高级美甲师', skills: ['美甲'], level: '高级', rating: 4.9, served: 412, years: 6, status: '在岗', intro: '擅长猫眼、法式延长与手绘款式，审美在线。' },
    { id: 't03', name: '小鹿', role: '皮肤管理师', skills: ['皮肤管理', '身体护理'], level: '资深', rating: 4.8, served: 236, years: 5, status: '在岗', intro: '手法轻柔，擅长小气泡深层清洁与背部护理。' },
    { id: 't04', name: '安安', role: '美睫师', skills: ['美睫'], level: '高级', rating: 4.8, served: 298, years: 6, status: '在岗', intro: '擅长自然款单根与太阳花造型，持久度好。' },
    { id: 't05', name: '阿杰', role: '资深发型师', skills: ['美发'], level: '资深', rating: 4.8, served: 356, years: 9, status: '在岗', intro: '擅长层次剪裁与质感染发，会根据脸型给建议。' }
  ],

  services: [
    { id: 's01', name: '基础清洁补水护理', category: '皮肤管理', price: 198, memberPrice: 168, duration: 60, sold: 286, rating: 4.9, status: '上架', desc: '温和清洁面部，搭配补水导入与舒缓面膜，适合日常维稳。', includes: ['温和卸妆与洁面', '小气泡基础清理', '补水导入', '舒缓面膜与基础护肤'] },
    { id: 's02', name: '小气泡深层清洁', category: '皮肤管理', price: 299, memberPrice: 258, duration: 50, sold: 342, rating: 4.9, status: '上架', desc: '深层清洁毛孔油脂与黑头，收尾舒缓镇静，油皮混油皮首选。', includes: ['热喷打开毛孔', '小气泡深层清洁', '黑头导出与清理', '镇静舒缓与防晒'] },
    { id: 's03', name: '舒缓修护面膜护理', category: '皮肤管理', price: 168, memberPrice: 138, duration: 40, sold: 198, rating: 4.8, status: '上架', desc: '针对换季泛红、干燥紧绷，舒缓修护屏障，敏感肌可用。', includes: ['皮肤状态检测', '舒缓精华导入', '医用级修护面膜', '屏障修护乳封层'] },
    { id: 's04', name: '抗初老紧致护理', category: '皮肤管理', price: 598, memberPrice: 528, duration: 75, sold: 96, rating: 4.9, status: '上架', desc: '提拉手法配合紧致精华与仪器护理，改善面部松弛与细纹。', includes: ['面部提拉手法', '紧致精华导入', '射频温热护理', '紧致面膜与锁水'] },
    { id: 's05', name: '纯色美甲', category: '美甲', price: 128, memberPrice: 108, duration: 60, sold: 388, rating: 4.8, status: '上架', desc: '基础修型、去死皮与纯色甲油胶，色卡任选。', includes: ['手部基础护理', '修型与去死皮', '底胶与纯色甲油胶', '封层与指缘油'] },
    { id: 's06', name: '猫眼美甲', category: '美甲', price: 188, memberPrice: 158, duration: 75, sold: 264, rating: 4.9, status: '上架', desc: '磁吸猫眼光泽，裸色 / 酒红 / 灰调等多色可选。', includes: ['手部基础护理', '修型与去死皮', '猫眼胶磁吸造型', '封层与指缘油'] },
    { id: 's07', name: '法式延长甲', category: '美甲', price: 268, memberPrice: 228, duration: 90, sold: 132, rating: 4.8, status: '上架', desc: '延长建构加固，法式白边或可变款式，持久不易断。', includes: ['手部基础护理', '延长甲片与建构', '法式款式设计', '封层与指缘油'] },
    { id: 's08', name: '自然款单根美睫', category: '美睫', price: 198, memberPrice: 168, duration: 70, sold: 245, rating: 4.8, status: '上架', desc: '一根真睫毛接一根假睫毛，自然轻薄，素颜也好看。', includes: ['眼周清洁', '款式沟通与设计', '单根嫁接', '眼周舒缓与护理'] },
    { id: 's09', name: '太阳花美睫', category: '美睫', price: 268, memberPrice: 228, duration: 90, sold: 188, rating: 4.9, status: '上架', desc: '中间长两边短的太阳花造型，放大双眼更有神。', includes: ['眼周清洁', '款式沟通与设计', '太阳花造型嫁接', '眼周舒缓与护理'] },
    { id: 's10', name: '洗剪吹造型', category: '美发', price: 88, memberPrice: 78, duration: 45, sold: 312, rating: 4.7, status: '上架', desc: '洗发、剪发与造型吹整，包含发型建议。', includes: ['洗发与头皮按摩', '剪发与层次调整', '吹整造型', '发型日常打理建议'] },
    { id: 's11', name: '染发（含护理）', category: '美发', price: 498, memberPrice: 428, duration: 150, sold: 104, rating: 4.8, status: '上架', desc: '植物染膏，含染前头皮隔离与染后护理，色系可选。', includes: ['发质评估与选色', '染前头皮隔离', '染发与固色', '染后护理与造型'] },
    { id: 's12', name: '肩颈舒缓按摩', category: '身体护理', price: 198, memberPrice: 168, duration: 50, sold: 226, rating: 4.9, status: '上架', desc: '针对久坐肩颈僵硬，精油开背与肩颈放松。', includes: ['肩颈热敷', '精油舒缓按摩', '重点酸痛部位放松', '温热毛巾收尾'] },
    { id: 's13', name: '背部深层清洁护理', category: '身体护理', price: 298, memberPrice: 258, duration: 60, sold: 128, rating: 4.8, status: '上架', desc: '背部清洁、去角质与舒缓敷膜，改善背部粗糙痘痘。', includes: ['背部清洁', '温和去角质', '舒缓敷膜', '保湿身体乳'] }
  ],

  /* 次卡 */
  cards: [
    { id: 'pc01', memberId: 'm01', serviceId: 's02', name: '小气泡深层清洁 · 5次卡', total: 5, used: 2, expire: '2027-06-30', boughtAt: '2026-09-18' },
    { id: 'pc02', memberId: 'm01', serviceId: 's09', name: '太阳花美睫 · 3次卡', total: 3, used: 1, expire: '2027-03-31', boughtAt: '2026-10-02' },
    { id: 'pc03', memberId: 'm04', serviceId: 's02', name: '小气泡深层清洁 · 5次卡', total: 5, used: 2, expire: '2027-06-30', boughtAt: '2026-09-20' },
    { id: 'pc04', memberId: 'm02', serviceId: 's06', name: '猫眼美甲 · 3次卡', total: 3, used: 1, expire: '2027-01-31', boughtAt: '2026-11-11' }
  ],

  appointments: [
    { id: 'YY20261225001', memberId: 'm01', serviceId: 's03', staffId: 't03', date: '2026-12-25', time: '14:00', status: '待确认', createdAt: '2026-12-25 09:10', confirmedAt: null, checkedInAt: null, finishedAt: null, amount: 0, payMethod: '', paidAt: null, rating: 0, review: '', remark: '最近换季有点泛红，想做个舒缓修护', cancelReason: '' },
    { id: 'YY20261225002', memberId: 'm02', serviceId: 's06', staffId: 't02', date: '2026-12-25', time: '11:00', status: '已确认', createdAt: '2026-12-24 19:20', confirmedAt: '2026-12-24 19:30', checkedInAt: null, finishedAt: null, amount: 0, payMethod: '', paidAt: null, rating: 0, review: '', remark: '想要裸色系猫眼', cancelReason: '' },
    { id: 'YY20261225003', memberId: 'm03', serviceId: 's08', staffId: 't04', date: '2026-12-25', time: '13:30', status: '已确认', createdAt: '2026-12-24 12:05', confirmedAt: '2026-12-24 12:10', checkedInAt: null, finishedAt: null, amount: 0, payMethod: '', paidAt: null, rating: 0, review: '', remark: '第一次做美睫，想要自然一点', cancelReason: '' },
    { id: 'YY20261225004', memberId: 'm04', serviceId: 's11', staffId: 't05', date: '2026-12-25', time: '10:30', status: '服务中', createdAt: '2026-12-23 16:40', confirmedAt: '2026-12-23 17:00', checkedInAt: '2026-12-25 10:28', finishedAt: null, amount: 0, payMethod: '', paidAt: null, rating: 0, review: '', remark: '想染冷茶棕色', cancelReason: '' },
    { id: 'YY20261225005', memberId: 'm06', serviceId: 's05', staffId: 't02', date: '2026-12-25', time: '15:00', status: '待确认', createdAt: '2026-12-25 08:30', confirmedAt: null, checkedInAt: null, finishedAt: null, amount: 0, payMethod: '', paidAt: null, rating: 0, review: '', remark: '想做奶茶色纯色', cancelReason: '' },
    { id: 'YY20261225006', memberId: 'm04', serviceId: 's01', staffId: 't01', date: '2026-12-25', time: '16:00', status: '已确认', createdAt: '2026-12-24 09:15', confirmedAt: '2026-12-24 09:20', checkedInAt: null, finishedAt: null, amount: 0, payMethod: '', paidAt: null, rating: 0, review: '', remark: '', cancelReason: '' },
    { id: 'YY20261224007', memberId: 'm01', serviceId: 's02', staffId: 't03', date: '2026-12-24', time: '15:00', status: '已完成', createdAt: '2026-12-23 10:20', confirmedAt: '2026-12-23 10:30', checkedInAt: '2026-12-24 14:56', finishedAt: '2026-12-24 15:52', amount: 258, payMethod: '会员余额', paidAt: '2026-12-24 15:52', rating: 5, review: '清洁得很仔细，鼻头干净了很多，下次还来。', remark: '', cancelReason: '' },
    { id: 'YY20261224008', memberId: 'm05', serviceId: 's10', staffId: 't05', date: '2026-12-24', time: '11:00', status: '已完成', createdAt: '2026-12-23 20:10', confirmedAt: '2026-12-23 20:15', checkedInAt: '2026-12-24 10:58', finishedAt: '2026-12-24 11:50', amount: 88, payMethod: '微信支付', paidAt: '2026-12-24 11:50', rating: 4, review: '剪得不错，会再来。', remark: '', cancelReason: '' },
    { id: 'YY20261223009', memberId: 'm04', serviceId: 's06', staffId: 't02', date: '2026-12-23', time: '14:00', status: '已完成', createdAt: '2026-12-22 11:30', confirmedAt: '2026-12-22 11:35', checkedInAt: '2026-12-23 13:55', finishedAt: '2026-12-23 15:10', amount: 158, payMethod: '会员余额', paidAt: '2026-12-23 15:10', rating: 5, review: '颜色很显白，米娅审美很好。', remark: '', cancelReason: '' },
    { id: 'YY20261223010', memberId: 'm02', serviceId: 's09', staffId: 't04', date: '2026-12-23', time: '16:00', status: '已完成', createdAt: '2026-12-22 18:00', confirmedAt: '2026-12-22 18:05', checkedInAt: '2026-12-23 15:58', finishedAt: '2026-12-23 17:30', amount: 228, payMethod: '微信支付', paidAt: '2026-12-23 17:30', rating: 5, review: '很自然，同事都说好看。', remark: '', cancelReason: '' },
    { id: 'YY20261222011', memberId: 'm01', serviceId: 's09', staffId: 't04', date: '2026-12-22', time: '15:00', status: '已完成', createdAt: '2026-12-21 10:00', confirmedAt: '2026-12-21 10:05', checkedInAt: '2026-12-22 14:55', finishedAt: '2026-12-22 16:28', amount: 228, payMethod: '次卡', paidAt: '2026-12-22 16:28', rating: 5, review: '很自然，不戳眼睛，下次还找安安。', remark: '', cancelReason: '' },
    { id: 'YY20261221012', memberId: 'm03', serviceId: 's12', staffId: 't01', date: '2026-12-21', time: '11:00', status: '已完成', createdAt: '2026-12-20 09:30', confirmedAt: '2026-12-20 09:40', checkedInAt: '2026-12-21 10:58', finishedAt: '2026-12-21 11:50', amount: 198, payMethod: '现金', paidAt: '2026-12-21 11:50', rating: 5, review: '肩颈松了很多。', remark: '', cancelReason: '' },
    { id: 'YY20261220013', memberId: 'm06', serviceId: 's05', staffId: 't02', date: '2026-12-20', time: '13:00', status: '已完成', createdAt: '2026-12-19 15:00', confirmedAt: '2026-12-19 15:10', checkedInAt: '2026-12-20 12:56', finishedAt: '2026-12-20 14:02', amount: 108, payMethod: '会员余额', paidAt: '2026-12-20 14:02', rating: 5, review: '颜色很正，持久度不错。', remark: '', cancelReason: '' },
    { id: 'YY20261219014', memberId: 'm05', serviceId: 's01', staffId: 't01', date: '2026-12-19', time: '10:30', status: '已完成', createdAt: '2026-12-18 16:20', confirmedAt: '2026-12-18 16:30', checkedInAt: '2026-12-19 10:28', finishedAt: '2026-12-19 11:30', amount: 198, payMethod: '现金', paidAt: '2026-12-19 11:30', rating: 4, review: '护理挺舒服的。', remark: '', cancelReason: '' },
    { id: 'YY20261222015', memberId: 'm03', serviceId: 's07', staffId: 't02', date: '2026-12-22', time: '10:00', status: '已取消', createdAt: '2026-12-21 14:00', confirmedAt: null, checkedInAt: null, finishedAt: null, amount: 0, payMethod: '', paidAt: null, rating: 0, review: '', remark: '', cancelReason: '临时有事，改期' },
    { id: 'YY20261218016', memberId: 'm01', serviceId: 's01', staffId: 't01', date: '2026-12-18', time: '15:00', status: '已完成', createdAt: '2026-12-17 11:20', confirmedAt: '2026-12-17 11:30', checkedInAt: '2026-12-18 14:58', finishedAt: '2026-12-18 16:02', amount: 168, payMethod: '会员余额', paidAt: '2026-12-18 16:02', rating: 5, review: '手法很舒服，做完脸很水润。', remark: '', cancelReason: '' }
  ],

  /* 会员余额 / 积分 / 充值与消费流水 */
  transactions: [
    { id: 'TX0006', memberId: 'm01', type: '消费', title: '小气泡深层清洁', amount: 258, payMethod: '会员余额', time: '2026-12-24 15:52' },
    { id: 'TX0005', memberId: 'm01', type: '次卡', title: '太阳花美睫', amount: 0, cardName: '太阳花美睫 · 3次卡', time: '2026-12-22 16:28' },
    { id: 'TX0004', memberId: 'm01', type: '消费', title: '基础清洁补水护理', amount: 168, payMethod: '会员余额', time: '2026-12-18 16:02' },
    { id: 'TX0003', memberId: 'm01', type: '消费', title: '染发（含护理）', amount: 428, payMethod: '会员余额', time: '2026-12-05 17:20' },
    { id: 'TX0002', memberId: 'm01', type: '消费', title: '抗初老紧致护理', amount: 528, payMethod: '会员余额', time: '2026-11-28 16:40' },
    { id: 'TX0001', memberId: 'm01', type: '充值', title: '储值充值', amount: 2500, bonus: 500, payMethod: '微信支付', time: '2026-11-20 19:20' }
  ],

  messages: [
    { id: 'm01', type: '预约', text: '预约 YY20261225001 已提交，门店将尽快为你确认', time: '12-25 09:10', read: false },
    { id: 'm02', type: '优惠', text: '生日月礼遇：¥100 生日礼券已到账，12-31 前可用', time: '12-20 09:00', read: false },
    { id: 'm03', type: '储值', text: '金卡会员专享：充 ¥2,000 送 ¥500，到账 ¥2,500', time: '12-15 10:00', read: true },
    { id: 'm04', type: '到店', text: '感谢到店体验，欢迎为 12-24 的「小气泡深层清洁」留下评价', time: '12-24 16:10', read: true }
  ]
};

/* 页面状态 */
const UI = {
  user: {
    tab: 'home', view: 'home', cat: '全部', kw: '', serviceId: null, apptId: null, prevView: 'home', apptFilter: '全部',
    booking: { staffId: null, date: '2026-12-26', time: '14:00', remark: '' },
    rechargePkg: 2000, payMethod: '微信支付', stars: 0
  },
  admin: { menu: 'dashboard', apptFilter: '全部', apptDate: '全部', svcCat: '全部', svcKw: '' }
};

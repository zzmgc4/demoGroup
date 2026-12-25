/* ============================================================
   百帮到家 · 家政 / 维修上门服务派单平台
   页面本地数据（纯前端，数据保存在浏览器内存中）
   ============================================================ */

const APP_TODAY = '2026-12-25';
const COMMISSION_RATE = 0.2;

const DB = {
  userId: 'u01',
  workerId: 'w01',
  categories: ['家电维修', '家电清洗', '水电安装', '管道疏通', '保洁收纳', '开锁换锁'],

  users: [
    { id: 'u01', name: '云栖花园 3 栋 1202', short: '云栖', phone: '138****6621', tag: '家庭用户 · 已实名认证', address: '城东区云栖路 18 号 云栖花园 3 栋 1202', points: 128, coupons: 3, joined: '2025-06' },
    { id: 'u02', name: '滨江壹号 8 栋 501', short: '滨江', phone: '139****2087', tag: '家庭用户 · 已实名认证', address: '城东区滨江大道 66 号 滨江壹号 8 栋 501', points: 60, coupons: 1, joined: '2025-11' },
    { id: 'u03', name: '锦绣花园 12 栋 302', short: '锦绣', phone: '137****9930', tag: '家庭用户 · 已实名认证', address: '城西区锦绣路 9 号 锦绣花园 12 栋 302', points: 210, coupons: 2, joined: '2024-09' },
    { id: 'u04', name: '悦邻公寓 A 座 1806', short: '悦邻', phone: '135****4412', tag: '家庭用户 · 已实名认证', address: '城西区悦邻路 30 号 悦邻公寓 A 座 1806', points: 45, coupons: 0, joined: '2026-03' }
  ],

  workers: [
    { id: 'w01', name: '周师傅', title: '水电 / 家电维修', level: 'L4 金牌', cert: '已认证', rating: 4.9, orders: 286, onTime: '98%', online: true, maxLoad: 5, skills: ['水电安装', '家电维修', '管道疏通'], area: '城东区 · 滨江片区', joined: '2024-03', intro: '8 年水电维修经验，持低压电工证，擅长漏水检测与家电故障排查。' },
    { id: 'w02', name: '李师傅', title: '家电清洗 / 维修', level: 'L3 银牌', cert: '已认证', rating: 4.8, orders: 214, onTime: '97%', online: true, maxLoad: 5, skills: ['家电清洗', '家电维修'], area: '城东区 · 云栖片区', joined: '2024-08', intro: '专注空调、油烟机深度清洗，自带高温蒸汽设备。' },
    { id: 'w03', name: '赵师傅', title: '保洁收纳', level: 'L3 银牌', cert: '已认证', rating: 4.7, orders: 168, onTime: '96%', online: true, maxLoad: 5, skills: ['保洁收纳'], area: '城西区 · 锦绣片区', joined: '2025-01', intro: '家政保洁 5 年，做事细致，擅长厨房与卫生间深度清洁。' },
    { id: 'w04', name: '孙师傅', title: '开锁换锁', level: 'L2 铜牌', cert: '已认证', rating: 4.6, orders: 92, onTime: '95%', online: false, maxLoad: 5, skills: ['开锁换锁', '水电安装'], area: '城西区 · 悦邻片区', joined: '2025-07', intro: '公安备案开锁师傅，持证上岗，24 小时应急响应。' },
    { id: 'w05', name: '吴师傅', title: '家电维修', level: 'L1 新手', cert: '审核中', rating: 0, orders: 0, onTime: '—', online: false, maxLoad: 5, skills: ['家电维修'], area: '城东区', joined: '2026-12', intro: '新入驻师傅，资质材料审核中。' }
  ],

  services: [
    { id: 's01', name: '空调不制冷检修', category: '家电维修', price: 80, priceType: '起', unit: '次', duration: '约 60 分钟', warranty: '30 天质保', sold: 326, rating: 4.9, status: '上架', desc: '检测制冷系统、滤网与电路，先检测后报价，配件费用另计。', includes: ['上门检测与故障判断', '制冷系统压力检测', '简单清洗滤网', '检测后出具维修方案与报价'] },
    { id: 's02', name: '冰箱不制冷检修', category: '家电维修', price: 80, priceType: '起', unit: '次', duration: '约 50 分钟', warranty: '30 天质保', sold: 145, rating: 4.8, status: '上架', desc: '排查压缩机、启动器与温控系统，现场说明故障原因并报价。', includes: ['上门检测与故障判断', '压缩机 / 启动器检测', '温控与密封检查', '维修后通电试机'] },
    { id: 's03', name: '洗衣机不排水维修', category: '家电维修', price: 70, priceType: '起', unit: '次', duration: '约 50 分钟', warranty: '30 天质保', sold: 138, rating: 4.8, status: '上架', desc: '排查排水泵、排水管与电脑板故障，常见问题当场处理。', includes: ['上门检测与故障判断', '排水泵 / 排水管排查', '电路与程序检查', '维修后试机验收'] },
    { id: 's04', name: '空调深度清洗', category: '家电清洗', price: 129, priceType: '固定', unit: '台', duration: '约 45 分钟', warranty: '7 天质保', sold: 412, rating: 4.9, status: '上架', desc: '高温蒸汽配合专用清洗剂，深度清洁蒸发器、风轮与出风口。', includes: ['挂机 / 柜机内机深度清洗', '蒸发器与风轮清洁', '滤网清洗与消毒', '清洗后试机验收'] },
    { id: 's05', name: '油烟机拆洗', category: '家电清洗', price: 159, priceType: '固定', unit: '台', duration: '约 60 分钟', warranty: '7 天质保', sold: 268, rating: 4.8, status: '上架', desc: '拆洗风轮、油网与集烟腔，去重油污，恢复吸烟效果。', includes: ['机身外观清洁', '油网与集烟腔清洗', '风轮拆洗', '安装复位并试机'] },
    { id: 's06', name: '洗衣机筒清洁', category: '家电清洗', price: 119, priceType: '固定', unit: '台', duration: '约 45 分钟', warranty: '7 天质保', sold: 176, rating: 4.8, status: '上架', desc: '滚筒 / 波轮内筒深度除垢，去除异味与夹层污渍。', includes: ['内筒与胶圈清洁', '专用清洁剂浸泡', '排水滤网清理', '清洁后空桶试机'] },
    { id: 's07', name: '水管漏水维修', category: '水电安装', price: 70, priceType: '起', unit: '次', duration: '约 40 分钟', warranty: '30 天质保', sold: 203, rating: 4.9, status: '上架', desc: '排查水槽、角阀、软管与接头渗漏，现场给出维修方案。', includes: ['漏水点排查', '接头 / 软管紧固或更换', '角阀检测', '维修后通水试压'] },
    { id: 's08', name: '灯具 / 开关插座安装', category: '水电安装', price: 50, priceType: '起', unit: '个', duration: '约 30 分钟', warranty: '30 天质保', sold: 319, rating: 4.9, status: '上架', desc: '吸顶灯、浴霸、开关插座安装更换，按数量计价。', includes: ['旧件拆除（如需）', '接线与固定安装', '通电测试', '现场清理'] },
    { id: 's09', name: '马桶 / 地漏疏通', category: '管道疏通', price: 80, priceType: '起', unit: '次', duration: '约 40 分钟', warranty: '7 天质保', sold: 241, rating: 4.8, status: '上架', desc: '专业疏通设备处理马桶、地漏、下水管堵塞，不通不收费。', includes: ['堵塞点判断', '专业设备疏通', '通水测试', '现场清理'] },
    { id: 's10', name: '日常保洁 2 小时', category: '保洁收纳', price: 99, priceType: '固定', unit: '次', duration: '120 分钟', warranty: '满意为止', sold: 388, rating: 4.8, status: '上架', desc: '客厅、卧室、厨房、卫生间基础保洁，自带基础工具与耗材。', includes: ['地面清扫与拖洗', '家具表面除尘', '厨房台面清洁', '卫生间基础清洁'] },
    { id: 's11', name: '深度保洁 4 小时', category: '保洁收纳', price: 299, priceType: '固定', unit: '次', duration: '240 分钟', warranty: '满意为止', sold: 156, rating: 4.9, status: '上架', desc: '全屋深度清洁，重点处理厨房重油污、卫生间水垢与玻璃。', includes: ['全屋除尘与地面清洁', '厨房重油污处理', '卫生间除垢消毒', '玻璃与镜面清洁'] },
    { id: 's12', name: '换锁芯 / 开锁', category: '开锁换锁', price: 100, priceType: '起', unit: '次', duration: '约 30 分钟', warranty: '90 天质保', sold: 127, rating: 4.7, status: '上架', desc: '公安备案师傅上门开锁、更换锁芯，需核验住户身份。', includes: ['身份核验', '无损开锁（可开锁类型）', '锁芯更换与调试', '钥匙测试'] }
  ],

  /* 订单金额 = 服务价 × qty + 现场加项 */
  orders: [
    {
      id: 'D20261225001', userId: 'u01', serviceId: 's01', qty: 1, appointment: '2026-12-25 14:00-16:00',
      desc: '客厅挂机不制冷，出风但不凉，遥控器显示正常。', photos: ['空调显示面板.jpg'],
      status: '待派单', workerId: null, dispatchMode: null, createdAt: '2026-12-25 09:20',
      assignedAt: null, acceptedAt: null, signedAt: null, finishedAt: null, finishNote: '', paidAt: null, payMethod: '', paid: 0,
      rating: 0, review: '', addons: [], cancelReason: ''
    },
    {
      id: 'D20261225002', userId: 'u02', serviceId: 's09', qty: 1, appointment: '2026-12-25 16:00-18:00',
      desc: '卫生间地漏返水，有异味，已尝试自行疏通未解决。', photos: [],
      status: '待派单', workerId: null, dispatchMode: null, createdAt: '2026-12-25 08:45',
      assignedAt: null, acceptedAt: null, signedAt: null, finishedAt: null, finishNote: '', paidAt: null, payMethod: '', paid: 0,
      rating: 0, review: '', addons: [], cancelReason: ''
    },
    {
      id: 'D20261224003', userId: 'u03', serviceId: 's04', qty: 1, appointment: '2026-12-25 10:00-12:00',
      desc: '主卧挂机，近几年没洗过，出风有味道。', photos: [],
      status: '待接单', workerId: 'w02', dispatchMode: '指派', createdAt: '2026-12-24 16:10',
      assignedAt: '2026-12-24 16:30', acceptedAt: null, signedAt: null, finishedAt: null, finishNote: '', paidAt: null, payMethod: '', paid: 0,
      rating: 0, review: '', addons: [], cancelReason: ''
    },
    {
      id: 'D20261224004', userId: 'u01', serviceId: 's07', qty: 1, appointment: '2026-12-25 18:00-20:00',
      desc: '厨房水槽下方水管接口渗水，柜板已经有点潮。', photos: ['水槽下方.jpg'],
      status: '待接单', workerId: 'w01', dispatchMode: '指派', createdAt: '2026-12-24 14:30',
      assignedAt: '2026-12-24 14:40', acceptedAt: null, signedAt: null, finishedAt: null, finishNote: '', paidAt: null, payMethod: '', paid: 0,
      rating: 0, review: '', addons: [], cancelReason: ''
    },
    {
      id: 'D20261223005', userId: 'u04', serviceId: 's10', qty: 1, appointment: '2026-12-24 09:00-11:00',
      desc: '两室一厅日常保洁，家里有宠物，需要清理浮毛。', photos: [],
      status: '待上门', workerId: 'w03', dispatchMode: '指派', createdAt: '2026-12-23 17:05',
      assignedAt: '2026-12-23 17:10', acceptedAt: '2026-12-23 17:20', signedAt: null, finishedAt: null, finishNote: '', paidAt: null, payMethod: '', paid: 0,
      rating: 0, review: '', addons: [], cancelReason: ''
    },
    {
      id: 'D20261223006', userId: 'u02', serviceId: 's04', qty: 2, appointment: '2026-12-25 14:00-16:00',
      desc: '客厅柜机 + 主卧挂机各一台，家里有老人，请提前电话联系。', photos: [],
      status: '服务中', workerId: 'w01', dispatchMode: '指派', createdAt: '2026-12-23 10:12',
      assignedAt: '2026-12-23 10:20', acceptedAt: '2026-12-23 10:25', signedAt: '2026-12-25 14:02', finishedAt: null, finishNote: '', paidAt: null, payMethod: '', paid: 0,
      rating: 0, review: '', addons: [], cancelReason: ''
    },
    {
      id: 'D20261222007', userId: 'u03', serviceId: 's05', qty: 1, appointment: '2026-12-23 10:00-12:00',
      desc: '油烟机使用 3 年，油网和风轮油污较重。', photos: [],
      status: '待验收', workerId: 'w02', dispatchMode: '抢单', createdAt: '2026-12-22 15:40',
      assignedAt: '2026-12-22 15:42', acceptedAt: '2026-12-22 15:42', signedAt: '2026-12-23 10:02', finishedAt: '2026-12-23 11:15',
      finishNote: '已拆洗油网、风轮与集烟腔，油网老化建议下次更换，已做通电试机。',
      paidAt: null, payMethod: '', paid: 0, rating: 0, review: '',
      addons: [{ name: '更换油网', amount: 45 }], cancelReason: ''
    },
    {
      id: 'D20261222008', userId: 'u01', serviceId: 's04', qty: 1, appointment: '2026-12-24 14:00-16:00',
      desc: '主卧挂机空调深度清洗，出风有霉味。', photos: [],
      status: '待验收', workerId: 'w01', dispatchMode: '抢单', createdAt: '2026-12-22 09:30',
      assignedAt: '2026-12-22 09:31', acceptedAt: '2026-12-22 09:31', signedAt: '2026-12-24 14:01', finishedAt: '2026-12-24 10:40',
      finishNote: '已清洗蒸发器、风轮与滤网，室外机位置需高空作业，现场加收高空作业费 ¥30。',
      paidAt: null, payMethod: '', paid: 0, rating: 0, review: '',
      addons: [{ name: '高空作业费', amount: 30 }], cancelReason: ''
    },
    {
      id: 'D20261221009', userId: 'u01', serviceId: 's08', qty: 3, appointment: '2026-12-22 09:00-11:00',
      desc: '餐厅吸顶灯 1 个、阳台灯 1 个、客厅开关面板 1 个。', photos: [],
      status: '已完成', workerId: 'w01', dispatchMode: '指派', createdAt: '2026-12-21 15:30',
      assignedAt: '2026-12-21 15:40', acceptedAt: '2026-12-21 15:45', signedAt: '2026-12-22 09:04', finishedAt: '2026-12-22 10:10',
      finishNote: '灯具与面板均已安装并通电测试正常。', paidAt: '2026-12-22 10:15', payMethod: '微信支付', paid: 150,
      rating: 5, review: '师傅很专业，装得很整齐，还帮忙清理了现场。', addons: [], cancelReason: ''
    },
    {
      id: 'D20261220010', userId: 'u02', serviceId: 's06', qty: 1, appointment: '2026-12-20 15:00-17:00',
      desc: '滚筒洗衣机有异味，需要做内筒深度清洁。', photos: [],
      status: '已完成', workerId: 'w02', dispatchMode: '抢单', createdAt: '2026-12-20 11:20',
      assignedAt: '2026-12-20 11:21', acceptedAt: '2026-12-20 11:21', signedAt: '2026-12-20 15:03', finishedAt: '2026-12-20 16:05',
      finishNote: '内筒与胶圈已清洁，排水滤网已清理。', paidAt: '2026-12-20 16:20', payMethod: '微信支付', paid: 119,
      rating: 5, review: '很干净，下次还约。', addons: [], cancelReason: ''
    },
    {
      id: 'D20261219011', userId: 'u04', serviceId: 's12', qty: 1, appointment: '2026-12-19 10:30-11:30',
      desc: '入户门锁不好开，希望更换 C 级锁芯。', photos: [],
      status: '已完成', workerId: 'w04', dispatchMode: '指派', createdAt: '2026-12-19 09:10',
      assignedAt: '2026-12-19 09:15', acceptedAt: '2026-12-19 09:20', signedAt: '2026-12-19 10:32', finishedAt: '2026-12-19 11:20',
      finishNote: '已更换 C 级锁芯，测试开关顺畅。', paidAt: '2026-12-19 11:40', payMethod: '支付宝', paid: 180,
      rating: 5, review: '师傅来得很快，收费透明。', addons: [{ name: '更换 C 级锁芯', amount: 80 }], cancelReason: ''
    },
    {
      id: 'D20261218012', userId: 'u03', serviceId: 's02', qty: 1, appointment: '2026-12-18 16:00-18:00',
      desc: '冰箱冷藏室不制冷，冷冻室正常。', photos: [],
      status: '已完成', workerId: 'w01', dispatchMode: '指派', createdAt: '2026-12-18 13:40',
      assignedAt: '2026-12-18 13:45', acceptedAt: '2026-12-18 13:50', signedAt: '2026-12-18 16:02', finishedAt: '2026-12-18 17:00',
      finishNote: '检查为启动器损坏，更换后试机恢复正常。', paidAt: '2026-12-18 17:10', payMethod: '微信支付', paid: 130,
      rating: 5, review: '收费清楚，修完还教了保养方法。', addons: [{ name: '更换启动器', amount: 50 }], cancelReason: ''
    },
    {
      id: 'D20261222013', userId: 'u04', serviceId: 's11', qty: 1, appointment: '2026-12-23 09:00-13:00',
      desc: '搬家前深度保洁。', photos: [],
      status: '已取消', workerId: null, dispatchMode: null, createdAt: '2026-12-22 08:30',
      assignedAt: null, acceptedAt: null, signedAt: null, finishedAt: null, finishNote: '', paidAt: null, payMethod: '', paid: 0,
      rating: 0, review: '', addons: [], cancelReason: '时间改期，重新预约'
    },
    {
      id: 'D20261128014', userId: 'u01', serviceId: 's03', qty: 1, appointment: '2026-11-28 14:00-16:00',
      desc: '洗衣机不排水，桶内有积水。', photos: [],
      status: '已完成', workerId: 'w01', dispatchMode: '指派', createdAt: '2026-11-28 10:00',
      assignedAt: '2026-11-28 10:05', acceptedAt: '2026-11-28 10:10', signedAt: '2026-11-28 14:03', finishedAt: '2026-11-28 15:00',
      finishNote: '清理排水泵异物，排水恢复正常。', paidAt: '2026-11-28 15:20', payMethod: '微信支付', paid: 70,
      rating: 5, review: '修好了，排水顺畅。', addons: [], cancelReason: ''
    }
  ],

  settlements: [
    { id: 'ST2026122101', orderId: 'D20261221009', workerId: 'w01', amount: 150, commission: 30, income: 120, status: '已结算', settledAt: '2026-12-23' },
    { id: 'ST2026122002', orderId: 'D20261220010', workerId: 'w02', amount: 119, commission: 23.8, income: 95.2, status: '已结算', settledAt: '2026-12-22' },
    { id: 'ST2026121903', orderId: 'D20261219011', workerId: 'w04', amount: 180, commission: 36, income: 144, status: '待结算', settledAt: null },
    { id: 'ST2026121804', orderId: 'D20261218012', workerId: 'w01', amount: 130, commission: 26, income: 104, status: '已结算', settledAt: '2026-12-20' },
    { id: 'ST2026112805', orderId: 'D20261128014', workerId: 'w01', amount: 70, commission: 14, income: 56, status: '已结算', settledAt: '2026-11-30' }
  ],

  withdrawals: [
    { id: 'WD2026122001', workerId: 'w01', amount: 200, time: '2026-12-20 18:30', method: '微信零钱' }
  ],

  messages: [
    { id: 'm01', type: '订单', text: '订单 D20261225001 已提交，平台正在为你匹配师傅', time: '12-25 09:20', read: false },
    { id: 'm02', type: '派单', text: '订单 D20261224004 已指派周师傅，等待师傅接单', time: '12-24 14:40', read: false },
    { id: 'm03', type: '验收', text: '周师傅已完成「空调深度清洗」服务，请验收', time: '12-24 10:40', read: false },
    { id: 'm04', type: '优惠', text: '新客礼：首单立减 ¥10，已放入你的账户', time: '12-20 09:00', read: true }
  ]
};

/* 页面状态 */
const UI = {
  user: {
    tab: 'home', view: 'home', cat: '全部', kw: '', serviceId: null, orderId: null, orderFilter: '全部',
    prevView: 'home', booking: { qty: 1, appointment: '2026-12-26 09:00-11:00', desc: '', photo: '' },
    payMethod: '微信支付', stars: 0
  },
  worker: {
    tab: 'hall', view: 'hall', hallCat: '全部', taskFilter: '全部', taskId: null, prevView: 'tasks', stars: 0
  },
  admin: { menu: 'dashboard', orderFilter: '全部', svcCat: '全部', svcKw: '' }
};

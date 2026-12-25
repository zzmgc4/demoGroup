/* ============================================================
   知芽成长中心 · 素质教育教务系统
   页面本地数据（纯前端，数据保存在浏览器内存中）
   ============================================================ */

const APP_TODAY = '2026-12-25';
const LOW_THRESHOLD = 3;
const ROOMS = ['A101 美术室', 'A102 书法室', 'A103 编程教室', 'B201 口才演播室', 'B202 围棋室'];
const WEEK_DATES = [
  { date: '2026-12-21', label: '周一' }, { date: '2026-12-22', label: '周二' }, { date: '2026-12-23', label: '周三' },
  { date: '2026-12-24', label: '周四' }, { date: '2026-12-25', label: '周五' }, { date: '2026-12-26', label: '周六' },
  { date: '2026-12-27', label: '周日' }
];
const BOOK_DATES = [
  { v: '2026-12-25', label: '12-25 周五' }, { v: '2026-12-26', label: '12-26 周六' }, { v: '2026-12-27', label: '12-27 周日' },
  { v: '2026-12-28', label: '12-28 周一' }, { v: '2026-12-29', label: '12-29 周二' }
];

const DB = {
  studentId: 's1',
  teacherId: 't1',
  campus: {
    name: '知芽成长中心 · 城东校区',
    short: '城东校区',
    address: '城东区文华路 66 号 成长大厦 2 层',
    phone: '400-860-2525',
    hours: '周二至周日 09:00 - 20:30'
  },
  courses: [
    { id: 'c1', name: '创意美术', art: '美术', unitPrice: 120, packs: [{ hours: 20, price: 2280 }, { hours: 40, price: 4320 }] },
    { id: 'c2', name: '硬笔书法', art: '书法', unitPrice: 100, packs: [{ hours: 20, price: 1900 }, { hours: 40, price: 3600 }] },
    { id: 'c3', name: '图形化编程', art: '编程', unitPrice: 150, packs: [{ hours: 24, price: 3360 }, { hours: 48, price: 6360 }] },
    { id: 'c4', name: '口才主持', art: '口才', unitPrice: 110, packs: [{ hours: 20, price: 2080 }, { hours: 40, price: 3960 }] },
    { id: 'c5', name: '少儿围棋', art: '围棋', unitPrice: 100, packs: [{ hours: 24, price: 2280 }, { hours: 48, price: 4320 }] }
  ],
  teachers: [
    { id: 't1', name: '周老师', title: '美术主教', skills: ['美术'], level: '资深', rating: 4.9, years: 6, status: '在职', phone: '138****2201', intro: '6 年少儿美术教学经验，擅长水粉、线描与创意综合材料，课堂氛围轻松有耐心。' },
    { id: 't2', name: '林老师', title: '书法主教', skills: ['书法'], level: '资深', rating: 4.9, years: 8, status: '在职', phone: '139****3302', intro: '省书法家协会会员，注重坐姿与握笔习惯，循序渐进练习基本笔画与结构。' },
    { id: 't3', name: '陈老师', title: '编程讲师', skills: ['编程'], level: '高级', rating: 4.8, years: 4, status: '在职', phone: '137****4403', intro: '计算机专业背景，擅长用图形化编程培养孩子的逻辑思维与创造力。' },
    { id: 't4', name: '苏老师', title: '口才讲师', skills: ['口才'], level: '高级', rating: 4.8, years: 5, status: '在职', phone: '136****5504', intro: '播音主持专业，注重气息、表达与舞台自信，课堂互动性强。' },
    { id: 't5', name: '吴老师', title: '围棋教练', skills: ['围棋'], level: '资深', rating: 4.9, years: 7, status: '在职', phone: '135****6605', intro: '业余 5 段，擅長用趣味故事讲解棋理，培养专注力与抗挫力。' },
    { id: 't6', name: '何老师', title: '美术助教', skills: ['美术'], level: '初级', rating: 4.7, years: 2, status: '在职', phone: '138****7706', intro: '美术教育专业毕业，亲和力强，负责启蒙班课堂辅导与作品整理。' }
  ],
  classes: [
    { id: 'cl1', name: '创意美术进阶班', courseId: 'c1', teacherId: 't1', room: 'A101 美术室', weekday: 5, startTime: '16:30', endTime: '18:00', capacity: 8, studentIds: ['s1', 's2', 's3', 's4', 's5'], status: '招生中' },
    { id: 'cl2', name: '硬笔书法基础班', courseId: 'c2', teacherId: 't2', room: 'A102 书法室', weekday: 6, startTime: '10:00', endTime: '11:00', capacity: 10, studentIds: ['s1', 's6', 's7', 's3'], status: '招生中' },
    { id: 'cl3', name: '图形化编程启蒙班', courseId: 'c3', teacherId: 't3', room: 'A103 编程教室', weekday: 6, startTime: '14:00', endTime: '15:30', capacity: 8, studentIds: ['s2', 's4', 's8', 's9'], status: '招生中' },
    { id: 'cl4', name: '口才主持基础班', courseId: 'c4', teacherId: 't4', room: 'B201 口才演播室', weekday: 0, startTime: '10:00', endTime: '11:00', capacity: 8, studentIds: ['s5', 's10', 's3'], status: '招生中' },
    { id: 'cl5', name: '少儿围棋入门班', courseId: 'c5', teacherId: 't5', room: 'B202 围棋室', weekday: 0, startTime: '14:00', endTime: '15:30', capacity: 8, studentIds: ['s6', 's7', 's8', 's9'], status: '招生中' },
    { id: 'cl6', name: '创意美术启蒙班', courseId: 'c1', teacherId: 't6', room: 'A101 美术室', weekday: 6, startTime: '16:30', endTime: '18:00', capacity: 8, studentIds: ['s5', 's10', 's4'], status: '招生中' }
  ],
  students: [
    { id: 's1', name: '小满', avatar: '满', parent: '小满妈妈', phone: '138****6621', joined: '2026-09-01', status: '在读', source: '老带新', tag: '喜欢水粉和手工' },
    { id: 's2', name: '乐乐', avatar: '乐', parent: '乐乐爸爸', phone: '139****2087', joined: '2026-09-05', status: '在读', source: '公众号', tag: '思维活跃，爱提问' },
    { id: 's3', name: '朵朵', avatar: '朵', parent: '朵朵妈妈', phone: '137****9930', joined: '2026-09-08', status: '在读', source: '老带新', tag: '多才多艺，在学三门课' },
    { id: 's4', name: '果果', avatar: '果', parent: '果果妈妈', phone: '135****4412', joined: '2026-09-10', status: '在读', source: '地推活动', tag: '配色大胆，动手能力强' },
    { id: 's5', name: '豆豆', avatar: '豆', parent: '豆豆爸爸', phone: '136****3420', joined: '2026-09-02', status: '在读', source: '朋友推荐', tag: '性格开朗，喜欢表达' },
    { id: 's6', name: '米粒', avatar: '米', parent: '米粒妈妈', phone: '138****1190', joined: '2026-09-08', status: '在读', source: '公众号', tag: '安静细心，坐得住' },
    { id: 's7', name: '小宇', avatar: '宇', parent: '小宇爸爸', phone: '135****7745', joined: '2026-09-01', status: '在读', source: '抖音团购', tag: '写字很有进步，近期需续费' },
    { id: 's8', name: '安安', avatar: '安', parent: '安安妈妈', phone: '137****3310', joined: '2026-10-01', status: '在读', source: '老带新', tag: '逻辑清晰，喜欢编程' },
    { id: 's9', name: '可可', avatar: '可', parent: '可可爸爸', phone: '139****8821', joined: '2026-10-08', status: '在读', source: '公众号', tag: '对围棋很着迷' },
    { id: 's10', name: '糖糖', avatar: '糖', parent: '糖糖妈妈', phone: '136****2204', joined: '2026-11-18', status: '在读', source: '地推活动', tag: '新学员，适应得很好' }
  ],
  packages: [],
  payments: [],
  leads: [],
  sessions: []
};

/* ---------------- 课时包与缴费 ---------------- */
function _FE() { return 'FE' + String(DB.payments.length + 1).padStart(4, '0'); }
function PK(id, sid, cid, total, used, price, bought, expire, type = '新报', payMethod = '微信支付') {
  const c = DB.courses.find(x => x.id === cid);
  const p = { id, studentId: sid, courseId: cid, name: `${c.name} ${total}课时包`, total, used, price, purchasedAt: bought, expireAt: expire, status: total - used > 0 ? '有效' : '已用完' };
  DB.packages.push(p);
  DB.payments.push({ id: _FE(), studentId: sid, courseId: cid, packageName: p.name, hours: total, type, amount: price, payMethod, time: bought + ' 10:30', packageId: id });
  return p;
}

PK('pk01', 's1', 'c1', 40, 26, 4320, '2026-09-01', '2027-06-30');
PK('pk02', 's1', 'c2', 20, 17, 1900, '2026-09-10', '2027-06-30');
PK('pk03', 's2', 'c1', 40, 20, 4320, '2026-09-05', '2027-06-30');
PK('pk04', 's2', 'c3', 24, 10, 3360, '2026-10-12', '2027-08-31');
PK('pk05', 's3', 'c1', 40, 22, 4320, '2026-09-08', '2027-06-30');
PK('pk06', 's3', 'c2', 20, 8, 1900, '2026-09-08', '2027-06-30');
PK('pk07', 's3', 'c4', 20, 6, 2080, '2026-09-15', '2027-06-30');
PK('pk08', 's4', 'c1', 40, 18, 4320, '2026-09-10', '2027-06-30');
PK('pk09', 's4', 'c3', 24, 12, 3360, '2026-10-15', '2027-08-31');
PK('pk10', 's5', 'c1', 40, 25, 4320, '2026-09-02', '2027-06-30');
PK('pk11', 's5', 'c4', 20, 5, 2080, '2026-10-20', '2027-06-30');
PK('pk12', 's6', 'c2', 20, 9, 1900, '2026-09-08', '2027-06-30');
PK('pk13', 's6', 'c5', 24, 8, 2280, '2026-10-05', '2027-08-31');
PK('pk14', 's7', 'c2', 20, 20, 1900, '2026-09-08', '2027-06-30');
PK('pk15', 's7', 'c2', 20, 18, 1900, '2026-12-22', '2027-12-21', '续费');
PK('pk16', 's7', 'c5', 24, 12, 2280, '2026-10-01', '2027-08-31');
PK('pk17', 's8', 'c3', 24, 11, 3360, '2026-10-01', '2027-08-31');
PK('pk18', 's8', 'c5', 24, 9, 2280, '2026-10-08', '2027-08-31');
PK('pk19', 's9', 'c3', 24, 14, 3360, '2026-10-08', '2027-08-31');
PK('pk20', 's9', 'c5', 24, 24, 2280, '2026-10-10', '2027-08-31');
PK('pk21', 's9', 'c5', 24, 22, 2280, '2026-12-24', '2027-12-23', '续费', '支付宝');
PK('pk22', 's10', 'c4', 20, 7, 2080, '2026-11-18', '2027-06-30');
PK('pk23', 's10', 'c1', 40, 6, 4320, '2026-12-21', '2027-12-20', '新报');

/* ---------------- 线索与试听 ---------------- */
DB.leads = [
  { id: 'ld01', child: '团团', parent: '团团妈妈', phone: '137****3310', source: '老带新', intentCourseId: 'c1', stage: '待跟进', owner: '招生一组', note: '6 岁，喜欢涂鸦，想先试听一节美术课', createdAt: '2026-12-25 09:10', trial: null },
  { id: 'ld02', child: '一一', parent: '一一爸爸', phone: '139****8821', source: '公众号', intentCourseId: 'c3', stage: '已预约试听', owner: '招生一组', note: '家长关注逻辑思维培养，周末方便', createdAt: '2026-12-24 15:20', trial: { courseId: 'c3', teacherId: 't3', date: '2026-12-26', time: '14:00-15:30', status: '待试听' } },
  { id: 'ld03', child: '橙子', parent: '橙子妈妈', phone: '136****2204', source: '地推活动', intentCourseId: 'c5', stage: '已试听', owner: '招生二组', note: '试听很专注，家长考虑报 24 课时包', createdAt: '2026-12-19 11:00', trial: { courseId: 'c5', teacherId: 't5', date: '2026-12-20', time: '14:00-15:30', status: '已试听' } },
  { id: 'ld04', child: '小宇', parent: '小宇爸爸', phone: '135****7745', source: '抖音团购', intentCourseId: 'c2', stage: '已报名', owner: '招生二组', note: '已报名硬笔书法基础班，后续已续费一次', createdAt: '2026-09-01 10:30', trial: { courseId: 'c2', teacherId: 't2', date: '2026-09-06', time: '10:00-11:00', status: '已转化' }, studentId: 's7' },
  { id: 'ld05', child: '果冻', parent: '果冻爸爸', phone: '138****1190', source: '朋友推荐', intentCourseId: 'c4', stage: '已流失', owner: '招生二组', note: '时间不合适，暂不考虑', createdAt: '2026-12-10 16:40', trial: null }
];

/* ---------------- 课次（排课） ---------------- */
function ROSTER(cls, statuses = {}) {
  const c = DB.classes.find(x => x.id === cls);
  return c.studentIds.map(sid => ({ studentId: sid, status: statuses[sid] || '未点名' }));
}
let _sSeq = 0;
function SS(classId, date, extra = {}) {
  const c = DB.classes.find(x => x.id === classId);
  const course = DB.courses.find(x => x.id === c.courseId);
  const s = Object.assign({
    id: 'S' + String(++_sSeq).padStart(3, '0'),
    classId, date, startTime: c.startTime, endTime: c.endTime, room: c.room, teacherId: c.teacherId,
    status: '未点名', topic: course.name + '常规课', feedback: '', homework: '', checkedAt: null,
    attendance: ROSTER(classId)
  }, extra);
  DB.sessions.push(s);
  return s;
}

SS('cl1', '2026-12-18', {
  status: '已完成', topic: '静物水果写生', checkedAt: '2026-12-18 18:05',
  feedback: '本周练习观察水果轮廓与明暗过渡，小满和乐乐构图很稳，果果的配色很大胆。',
  homework: '完成一幅家里水果的速写，下次课前带来。',
  attendance: ROSTER('cl1', { s1: '到课', s2: '到课', s3: '请假', s4: '到课', s5: '到课' })
});
SS('cl2', '2026-12-19', {
  status: '已完成', topic: '基本笔画：横与竖', checkedAt: '2026-12-19 11:05',
  feedback: '重点纠正握笔姿势，横平竖直有明显进步，小宇在家还需多练。',
  homework: '每天练习横竖各两行，注意坐姿。',
  attendance: ROSTER('cl2', { s1: '到课', s6: '到课', s7: '缺勤', s3: '到课' })
});
SS('cl3', '2026-12-19', {
  status: '已完成', topic: '动画角色移动', checkedAt: '2026-12-19 15:35',
  feedback: '用积木块控制角色上下左右移动，孩子们完成度很高，乐乐还主动加了音效。',
  homework: '给角色增加一个跳跃动作。',
  attendance: ROSTER('cl3', { s2: '到课', s4: '到课', s8: '请假', s9: '到课' })
});
SS('cl6', '2026-12-19', {
  status: '已完成', topic: '色彩大师：三原色', checkedAt: '2026-12-19 18:05',
  feedback: '认识红黄蓝三原色，尝试混色调出橙色与绿色，糖糖的作品配色很有想象力。',
  homework: '用三原色调一幅彩虹画。',
  attendance: ROSTER('cl6', { s5: '到课', s10: '到课', s4: '到课' })
});
SS('cl4', '2026-12-20', {
  status: '已完成', topic: '气息与绕口令', checkedAt: '2026-12-20 11:05',
  feedback: '练习腹式呼吸和“八百标兵”绕口令，豆豆的声音更响亮了，也更敢开口。',
  homework: '每天大声朗读绕口令 3 遍。',
  attendance: ROSTER('cl4', { s5: '到课', s10: '到课', s3: '请假' })
});
SS('cl5', '2026-12-20', {
  status: '已完成', topic: '棋盘与气', checkedAt: '2026-12-20 15:35',
  feedback: '认识棋盘交叉点与“气”，完成了吃子小练习，可可在课堂上很专注。',
  homework: '完成练习册第 3-4 页。',
  attendance: ROSTER('cl5', { s6: '到课', s7: '到课', s8: '到课', s9: '缺勤' })
});

/* 本周（12-21 ~ 12-27）待点名课次 */
SS('cl1', '2026-12-25', { topic: '冬日雪景水粉画' });
SS('cl2', '2026-12-26', { topic: '横竖撇捺结构练习' });
SS('cl3', '2026-12-26', { topic: '坐标与随机数小游戏' });
SS('cl6', '2026-12-26', { topic: '我的梦想小屋' });
SS('cl4', '2026-12-27', { topic: '自我介绍小达人' });
SS('cl5', '2026-12-27', { topic: '吃子技巧入门' });

/* ---------------- 页面状态 ---------------- */
const UI = {
  parent: { tab: 'home', view: 'home', renewCourseId: 'c2', renewHours: 20, payMethod: '微信支付' },
  teacher: { tab: 'schedule', view: 'schedule' },
  admin: {
    menu: 'dashboard', leadFilter: '全部', stuFilter: '全部', stuKw: '', payFilter: '全部',
    renew: { studentId: null, courseId: null }, pos: null
  }
};

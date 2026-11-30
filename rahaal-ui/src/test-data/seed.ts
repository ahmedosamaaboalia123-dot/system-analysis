import { AppData, Customer, Enrollment, Trip } from '../data/types';
/** Synthetic demo data only. Dates are relative to the day the app first loads so the 6 statuses always have examples. */
const iso = (offset: number) => { const d = new Date(); d.setDate(d.getDate() + offset); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const noDocs = { passport: false, photo: false, nid: false, vaccine: false, contract: false };
const cust = (id: string, nameAr: string, nameEn: string, phone: string, nid: string, extra: Partial<Customer> = {}): Customer => ({
  types: ['عمرة'], umrahExtra: '', hajjExtra: '', id, nameAr, nameEn, phone, phone2: '', nationalId: nid, passportNo: '', passportExpiry: '', dob: '', gender: '', nationality: '', address: '', visaStatus: '', visaNo: '', docs: { ...noDocs }, docFiles: {}, notes: '', ...extra });
const full = { passportNo: 'A1234567', passportExpiry: '2030-05-01', dob: '1985-03-12', gender: 'ذكر' as const, nationality: 'مصري', address: 'المنوفية', visaStatus: 'مقبولة' as const, visaNo: 'V-100200', docs: { passport: true, photo: true, nid: true, vaccine: true, contract: true } };
const trip = (id: string, code: string, name: string, kind: Trip['kind'], tier: Trip['tier'], flag: Trip['flag'], s: number, e: number, extra: Partial<Trip> = {}): Trip => ({
  id, code, name, description: '', kind, tier, flag, startDate: s === 0 && e === 0 ? '' : iso(s), endDate: s === 0 && e === 0 ? '' : iso(e), warnDays: 30,
  flightIds: [], hotelIds: [], supervisorIds: [], pickup: '', transports: [], events: [], purchases: [], prices: { adult: 0, child: 0, infant: 0 }, extFlight: 0, extHotel: 0, notes: [], ...extra });
const enr = (id: string, customerId: string, ct: 'trip' | 'group', cid: string, extra: Partial<Enrollment> = {}): Enrollment => ({
  id, customerId, container: { type: ct, id: cid }, supervisorId: '', category: 'بالغ', price: 0, priceOverride: false, countsCapacity: true, flightId: '', stays: [], family: { kind: 'فردي', headId: '', relation: '' }, paid: 0, approved: true, note: '', ...extra });

export const seed = (): AppData => ({
  flights: [
    { id: 'f1', name: 'مجموعة رجب', code: 'FG-001', sold: 1, legs: [
      { id: 'l1', outDate: iso(40), outTime: '08:30', outFrom: 'CAI القاهرة', outTo: 'JED جدة', outAirline: 'مصر للطيران', backDate: iso(50), backTime: '22:15', backFrom: 'MED المدينة', backTo: 'CAI القاهرة', backAirline: 'مصر للطيران', source: 'حجز مباشر', seats: 4, notes: '' },
      { id: 'l2', outDate: iso(41), outTime: '11:00', outFrom: 'CAI القاهرة', outTo: 'JED جدة', outAirline: 'مصر للطيران', backDate: iso(51), backTime: '14:40', backFrom: 'JED جدة', backTo: 'CAI القاهرة', backAirline: 'مصر للطيران', source: 'حجز مباشر', seats: 2, notes: '' }] },
    { id: 'f2', name: 'مجموعة الخطوط السعودية', code: 'FG-002', sold: 0, legs: [{ id: 'l3', outDate: iso(41), outTime: '11:00', outFrom: 'CAI القاهرة', outTo: 'JED جدة', outAirline: 'الخطوط السعودية', backDate: iso(51), backTime: '14:40', backFrom: 'JED جدة', backTo: 'CAI القاهرة', backAirline: 'الخطوط السعودية', source: 'وكيل سفر', seats: 3, notes: '' }] },
    { id: 'f3', name: 'مجموعة الأسبوع الحالي', code: 'FG-003', sold: 0, legs: [{ id: 'l4', outDate: iso(-2), outTime: '06:00', outFrom: 'CAI القاهرة', outTo: 'MED المدينة', outAirline: 'طيران ناس', backDate: iso(8), backTime: '19:30', backFrom: 'JED جدة', backTo: 'CAI القاهرة', backAirline: 'طيران ناس', source: 'حجز مباشر', seats: 5, notes: '' }] },
    { id: 'f4', name: 'مجموعة أكتوبر', code: 'FG-004', sold: 0, legs: [{ id: 'l5', outDate: iso(-60), outTime: '09:10', outFrom: 'CAI القاهرة', outTo: 'JED جدة', outAirline: 'مصر للطيران', backDate: iso(-50), backTime: '17:00', backFrom: 'JED جدة', backTo: 'CAI القاهرة', backAirline: 'مصر للطيران', source: 'حجز مباشر', seats: 6, notes: '' }] },
  ],
  hotels: [
    { id: 'h1', hotel: 'فندق دار التوحيد', city: 'مكة', name: 'اتفاقية دار التوحيد - شتاء', start: iso(40), end: iso(46), contact: 'أ. ياسر - 0555000111', contractImage: '', rooms: { 2: 2, 4: 1 } },
    { id: 'h2', hotel: 'فندق الإيمان', city: 'المدينة', name: 'اتفاقية الإيمان - شتاء', start: iso(46), end: iso(50), contact: 'أ. هاني - 0555000222', contractImage: '', rooms: { 3: 1, 4: 1 } },
    { id: 'h3', hotel: 'فندق أبراج الصفوة', city: 'مكة', name: 'اتفاقية الصفوة - VIP', start: iso(41), end: iso(48), contact: 'أ. سامي - 0555000333', contractImage: '', rooms: { 2: 2 } },
    { id: 'h4', hotel: 'فندق المروة', city: 'المدينة', name: 'اتفاقية المروة', start: iso(-2), end: iso(8), contact: 'أ. وليد - 0555000444', contractImage: '', rooms: { 2: 3, 4: 1 } },
  ],
  supervisors: [
    { id: 's1', code: 'SUP-1001', name: 'أحمد سعيد', phoneEg: '01011110001', phoneSa: '0555010001', regStatus: 'مسجل ومفعل', regDate: iso(-300), notes: '' },
    { id: 's2', code: 'SUP-1002', name: 'محمود فتحي', phoneEg: '01011110002', phoneSa: '', regStatus: 'مسجل ومفعل', regDate: iso(-200), notes: 'خبرة في رحلات الحج' },
    { id: 's3', code: 'SUP-1003', name: 'سارة عادل', phoneEg: '01011110003', phoneSa: '0555010003', regStatus: 'مسجل وغير مفعل', regDate: iso(-90), notes: '' },
    { id: 's4', code: 'SUP-1004', name: 'هشام رمضان', phoneEg: '', phoneSa: '', regStatus: 'غير مسجل', regDate: '', notes: '' },
  ],
  trips: [
    trip('t1', 'TR-2026-001', 'عمرة رجب', 'عمرة', 'عادية', 'normal', 40, 50, { description: 'برنامج عمرة 10 أيام', flightIds: ['f1', 'f2'], hotelIds: ['h1', 'h2'], supervisorIds: ['s1', 's2'], prices: { adult: 38500, child: 30000, infant: 6000 }, extFlight: 2, extHotel: 1, pickup: 'مسجد الفتح - المنوفية',
      transports: [{ id: 'tr1', region: 'مصر', vehicle: 'أتوبيس', from: 'نقطة التجمع', to: 'مطار القاهرة', date: iso(40), time: '04:30', details: 'أتوبيس 50 مقعد' }],
      events: [{ id: 'ev1', title: 'اجتماع تعريفي', description: 'شرح البرنامج للمسافرين', startDate: iso(35), endDate: iso(35), time: '18:00' }],
      purchases: [{ id: 'p1', name: 'حقائب هدايا', description: 'حقيبة لكل مسافر', price: 150, qty: 10 }], notes: [{ id: 'n1', title: 'تنبيه', body: 'مراجعة جوازات السفر قبل الرحلة بأسبوعين.' }] }),
    trip('t2', 'TR-2026-002', 'عمرة شعبان', 'عمرة', 'VIP', 'normal', 70, 80, { flightIds: ['f1'], hotelIds: ['h3'], prices: { adult: 62000, child: 0, infant: 0 } }),
    trip('t3', 'TR-2026-003', 'عمرة الأسبوع الحالي', 'عمرة', 'عادية', 'normal', -2, 8, { flightIds: ['f3'], hotelIds: ['h4'], supervisorIds: ['s3'], prices: { adult: 36000, child: 28000, infant: 5000 } }),
    trip('t4', 'TR-2026-004', 'حج الاقتصادي', 'حج', 'عادية', 'normal', 160, 185, { description: 'قيد الإعداد' }),
    trip('t5', 'TR-2026-005', 'عمرة أكتوبر', 'عمرة', 'عادية', 'normal', -60, -50, { flightIds: ['f4'], hotelIds: ['h4'], supervisorIds: ['s1'], prices: { adult: 35000, child: 27000, infant: 5000 } }),
    trip('t6', 'TR-2026-006', 'حج VIP', 'حج', 'VIP', 'cancelled', 170, 195, { notes: [{ id: 'n2', title: 'سبب الإلغاء', body: 'لم يكتمل العدد (مثال تجريبي).' }] }),
    trip('t7', 'TR-2026-T01', 'تجميع مبدئي - عمرة', 'عمرة', 'عادية', 'trial', 0, 0, { description: 'رحلة تجريبية لتجميع الأشخاص' }),
  ],
  groups: [{ id: 'g1', name: 'مجموعة بدون رحلة - الدفعة الأولى', code: 'GR-001', notes: 'أشخاص لم تحدد رحلتهم بعد' }],
  customers: [
    cust('c1', 'محمد عبد الله إبراهيم', 'Mohamed Abdullah', '01012345678', '28501011234567', full),
    cust('c2', 'فاطمة حسن علي', 'Fatma Hassan', '01123456789', '29003021234568', { ...full, gender: 'أنثى', docs: { ...full.docs, vaccine: false, contract: false } }),
    cust('c3', 'خالد مصطفى السيد', '', '01234567890', '27811151234569', { passportNo: 'A3344556' }),
    cust('c4', 'نورا أحمد محمود', 'Noura Ahmed', '01555123456', '30001201234560', { ...full, gender: 'أنثى', visaStatus: 'معلقة' }),
    cust('c5', 'عمر يوسف رمضان', '', '01098765432', '28907301234561'),
    cust('c6', 'ليلى محمد إبراهيم', '', '01011112222', '31002021234570', { gender: 'أنثى' }),
    cust('c7', 'يوسف سعيد عمر', 'Yousef Said', '01066667777', '28001011234571', full),
  ],
  enrollments: [
    enr('e1', 'c1', 'trip', 't1', { supervisorId: 's1', price: 38500, paid: 20000, stays: [{ agreementId: 'h1', roomType: 2, roomNo: '101' }, { agreementId: 'h2', roomType: 4, roomNo: '201' }], flightId: 'f1', family: { kind: 'عائلة', headId: '', relation: 'عائل' } }),
    enr('e2', 'c2', 'trip', 't1', { supervisorId: 's1', price: 38500, paid: 38500, stays: [{ agreementId: 'h1', roomType: 2, roomNo: '101' }], flightId: 'f1', family: { kind: 'عائلة', headId: 'c1', relation: 'زوجة' } }),
    enr('e3', 'c3', 'trip', 't1', { supervisorId: 's2', price: 38500, flightId: 'f2' }),
    enr('e4', 'c4', 'trip', 't1', { price: 38500, countsCapacity: false, supervisorId: 's2', note: 'تذكرة طيران خارجية' }),
    enr('e5', 'c7', 'trip', 't3', { supervisorId: 's3', price: 36000, paid: 36000, flightId: 'f3', stays: [{ agreementId: 'h4', roomType: 2, roomNo: '12' }] }),
    enr('e6', 'c5', 'group', 'g1', { price: 0 }),
    enr('e7', 'c6', 'trip', 't5', { supervisorId: 's1', price: 35000, paid: 35000, flightId: 'f4' }),
  ],
  requests: [
    { id: 'r1', target: { type: 'trip', id: 't1' }, customerDraft: { nameAr: 'إبراهيم حسين محمد', phone: '01077778888', nationalId: '29512011234580' }, status: 'جديد' },
    { id: 'r2', target: { type: 'trip', id: 't3' }, customerDraft: { nameAr: 'منى سامي فؤاد', phone: '01022223333', nationalId: '29808011234581' }, status: 'جديد' },
    { id: 'r3', target: { type: 'group', id: 'g1' }, customerDraft: { nameAr: 'هبة عادل رشاد', phone: '01099990000', nationalId: '30103011234582', nameEn: 'Heba Adel' }, status: 'جديد' },
  ],
  finTx: [], messages: [],
  employees: [
    { id: 'e1', phone: '01000000001', name: 'موظف اختبار (مدير)', password: 'test1234', position: 'مدير', startTime: '09:00', endTime: '17:00', flexible: false, salary: 10000, payday: 1, hireDate: iso(-400), perms: Object.fromEntries(['trips', 'flights', 'hotels', 'customers', 'supervisors', 'documents', 'employees', 'tasks'].map((k) => [k, true])), taskPolicy: 'يُسند المهام ويتلقاها' },
    { id: 'e2', phone: '01000000002', name: 'موظف اختبار (تشغيل)', password: 'test1234', position: 'موظف تشغيل', startTime: '10:00', endTime: '18:00', flexible: true, salary: 6000, payday: 5, hireDate: iso(-120), perms: { trips: true, customers: true, documents: true, tasks: true }, taskPolicy: 'يتلقى المهام فقط' },
  ],
  attendance: [
    { id: 'a1', empId: 'e2', date: iso(-1), inAt: '10:05', outAt: '18:00', status: 'منتظم' },
    { id: 'a2', empId: 'e2', date: iso(-2), inAt: '10:50', outAt: '18:00', status: 'متأخر' },
    { id: 'a3', empId: 'e2', date: iso(-3), inAt: '', outAt: '', status: 'غياب بدون طلب' },
  ],
  penalties: [], bonuses: [], devices: [{ id: 'd1', empId: 'e2', name: 'Chrome - Windows', status: 'انتظار' }], payments: [],
  tasks: [
    { id: 't1', code: 'TSK-001', title: 'مراجعة مستندات مسافري الرحلة', desc: 'راجع الجوازات والصور لكل المسافرين.', kind: 'جماعية', priority: 'عالية', creatorId: 'e1', assignerId: 'e1', assigneeIds: ['e2'], start: iso(-3), due: iso(5), link: { type: 'عام', id: '' }, status: 'قيد التنفيذ', accepted: ['e2'], rejections: [], createdAt: iso(-3), log: [{ id: 'l1', at: iso(-3), by: 'موظف اختبار (مدير)', text: 'تم إرسال المهمة' }],
      steps: [{ id: 's1', name: 'مراجعة الجوازات', desc: '', kind: 'مشتركة', ownerId: '', altId: '', weight: 50, needProof: false, done: true, doneBy: 'e2', doneAt: iso(-1), comment: '' }, { id: 's2', name: 'مراجعة الصور', desc: '', kind: 'مخصصة', ownerId: 'e2', altId: '', weight: 50, needProof: true, done: false, doneBy: '', doneAt: '', comment: '' }] },
    { id: 't2', code: 'TSK-002', title: 'متابعة حجز متأخر', desc: '', kind: 'فردية', priority: 'عادية', creatorId: 'e1', assignerId: 'e1', assigneeIds: ['e2'], start: iso(-10), due: iso(-2), link: { type: 'عام', id: '' }, status: 'قيد التنفيذ', accepted: ['e2'], rejections: [], createdAt: iso(-10), log: [],
      steps: [{ id: 's3', name: 'الاتصال بالفندق', desc: '', kind: 'مشتركة', ownerId: '', altId: '', weight: 100, needProof: false, done: false, doneBy: '', doneAt: '', comment: '' }] },
  ],
  taskWarnings: [],
  settlements: [],
});

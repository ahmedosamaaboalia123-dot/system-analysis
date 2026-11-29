import { AppData, Customer, Enrollment, Trip } from '../data/types';
/** Synthetic demo data only. Dates are relative to the day the app first loads so the 6 statuses always have examples. */
const iso = (offset: number) => { const d = new Date(); d.setDate(d.getDate() + offset); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const noDocs = { passport: false, photo: false, nid: false, vaccine: false, contract: false };
const cust = (id: string, nameAr: string, nameEn: string, phone: string, nid: string, extra: Partial<Customer> = {}): Customer => ({
  id, nameAr, nameEn, phone, phone2: '', nationalId: nid, passportNo: '', passportExpiry: '', dob: '', gender: '', nationality: '', address: '', visaStatus: '', visaNo: '', docs: { ...noDocs }, docFiles: {}, notes: '', ...extra });
const full = { passportNo: 'A1234567', passportExpiry: '2030-05-01', dob: '1985-03-12', gender: 'ذكر' as const, nationality: 'مصري', address: 'المنوفية', visaStatus: 'مقبولة' as const, visaNo: 'V-100200', docs: { passport: true, photo: true, nid: true, vaccine: true, contract: true } };
const trip = (id: string, code: string, name: string, kind: Trip['kind'], tier: Trip['tier'], flag: Trip['flag'], s: number, e: number, extra: Partial<Trip> = {}): Trip => ({
  id, code, name, description: '', kind, tier, flag, startDate: s === 0 && e === 0 ? '' : iso(s), endDate: s === 0 && e === 0 ? '' : iso(e), warnDays: 30,
  flightIds: [], hotelIds: [], supervisorIds: [], pickup: '', transports: [], events: [], purchases: [], prices: { adult: 0, child: 0, infant: 0 }, extFlight: 0, extHotel: 0, notes: [], ...extra });
const enr = (id: string, customerId: string, ct: 'trip' | 'group', cid: string, extra: Partial<Enrollment> = {}): Enrollment => ({
  id, customerId, container: { type: ct, id: cid }, supervisorId: '', category: 'بالغ', price: 0, priceOverride: false, countsCapacity: true, flightId: '', stays: [], family: { kind: 'فردي', headId: '', relation: '' }, paid: 0, approved: true, note: '', ...extra });

export const seed = (): AppData => ({
  flights: [
    { id: 'f1', name: 'مصر للطيران MS701 (بلوك A)', outDate: iso(40), outTime: '08:30', outFrom: 'القاهرة CAI', outTo: 'جدة JED', backDate: iso(50), backTime: '22:15', backFrom: 'المدينة MED', backTo: 'القاهرة CAI', seats: 4, backSeats: 4 },
    { id: 'f2', name: 'الخطوط السعودية SV305 (بلوك B)', outDate: iso(41), outTime: '11:00', outFrom: 'القاهرة CAI', outTo: 'جدة JED', backDate: iso(51), backTime: '14:40', backFrom: 'جدة JED', backTo: 'القاهرة CAI', seats: 3, backSeats: 3 },
    { id: 'f3', name: 'طيران ناس XY512 (بلوك C)', outDate: iso(-2), outTime: '06:00', outFrom: 'القاهرة CAI', outTo: 'المدينة MED', backDate: iso(8), backTime: '19:30', backFrom: 'جدة JED', backTo: 'القاهرة CAI', seats: 5, backSeats: 5 },
    { id: 'f4', name: 'مصر للطيران MS709 (بلوك D)', outDate: iso(-60), outTime: '09:10', outFrom: 'القاهرة CAI', outTo: 'جدة JED', backDate: iso(-50), backTime: '17:00', backFrom: 'جدة JED', backTo: 'القاهرة CAI', seats: 6, backSeats: 6 },
  ],
  hotels: [
    { id: 'h1', hotel: 'فندق دار التوحيد', city: 'مكة', name: 'اتفاقية دار التوحيد - شتاء', start: iso(40), end: iso(46), contact: 'أ. ياسر - 0555000111', rooms: { 2: 2, 4: 1 } },
    { id: 'h2', hotel: 'فندق الإيمان', city: 'المدينة', name: 'اتفاقية الإيمان - شتاء', start: iso(46), end: iso(50), contact: 'أ. هاني - 0555000222', rooms: { 3: 1, 4: 1 } },
    { id: 'h3', hotel: 'فندق أبراج الصفوة', city: 'مكة', name: 'اتفاقية الصفوة - VIP', start: iso(41), end: iso(48), contact: 'أ. سامي - 0555000333', rooms: { 2: 2 } },
    { id: 'h4', hotel: 'فندق المروة', city: 'المدينة', name: 'اتفاقية المروة', start: iso(-2), end: iso(8), contact: 'أ. وليد - 0555000444', rooms: { 2: 3, 4: 1 } },
  ],
  supervisors: [{ id: 's1', name: 'أحمد سعيد', phone: '01011110001' }, { id: 's2', name: 'محمود فتحي', phone: '01011110002' }, { id: 's3', name: 'سارة عادل', phone: '01011110003' }],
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
  settlements: [],
});

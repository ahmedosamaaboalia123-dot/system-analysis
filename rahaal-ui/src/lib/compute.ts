import { AppData, Customer, DisplayStatus, Enrollment, FlightGroup, HotelAgreement, Trip } from '../data/types';
export const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

/* ---- Capacity rules (spec 27.1, 27.2). Demo policy: external counts are shown separately and never added to company seats. ---- */
export const agreementCapacity = (a: HotelAgreement) => sum(Object.entries(a.rooms).map(([beds, rooms]) => Number(beds) * rooms));
export const agreementRoomCount = (a: HotelAgreement) => sum(Object.values(a.rooms));
export const groupSeats = (g: FlightGroup) => sum(g.legs.map((l) => l.seats));
export const groupStart = (g: FlightGroup) => g.legs.map((l) => l.outDate).filter(Boolean).sort()[0] ?? '';
export const groupEnd = (g: FlightGroup) => g.legs.map((l) => l.backDate).filter(Boolean).sort().slice(-1)[0] ?? '';
export const groupBooked = (d: AppData, g: FlightGroup) => d.enrollments.filter((e) => e.flightId === g.id && e.countsCapacity).length;
export const flightSeats = (blocks: FlightGroup[]) => sum(blocks.map(groupSeats)); // outbound only, never outbound + return
export const tripFlights = (d: AppData, t: Trip) => d.flights.filter((f) => t.flightIds.includes(f.id));
export const tripHotels = (d: AppData, t: Trip) => d.hotels.filter((h) => t.hotelIds.includes(h.id));
export const tripEnrollments = (d: AppData, containerType: 'trip' | 'group', id: string) => d.enrollments.filter((e) => e.container.type === containerType && e.container.id === id);
export const tripCustomers = (d: AppData, t: Trip) => tripEnrollments(d, 'trip', t.id).map((e) => ({ e, c: d.customers.find((c) => c.id === e.customerId)! })).filter((x) => x.c);

export function capacitySummary(d: AppData, t: Trip) {
  const flights = tripFlights(d, t); const hotels = tripHotels(d, t); const enr = tripEnrollments(d, 'trip', t.id);
  const counted = enr.filter((e) => e.countsCapacity);
  const seats = flightSeats(flights);
  const byCity = (city: string) => { const hs = hotels.filter((h) => h.city === city); const total = sum(hs.map(agreementCapacity));
    const used = counted.filter((e) => e.stays.some((s) => hs.some((h) => h.id === s.agreementId))).length; return { total, used, left: total - used, agreements: hs.length }; };
  return { seats, seatsUsed: counted.length, seatsLeft: seats - counted.length, makkah: byCity('مكة'), madinah: byCity('المدينة'), extFlight: t.extFlight, extHotel: t.extHotel, registered: enr.length };
}
/** Whether one more person who counts against capacity fits in the trip (flights only; hotel fit is checked on room assignment). */
export const hasSeatFor = (d: AppData, t: Trip, ignoreEnrollmentId?: string) => {
  const flights = tripFlights(d, t); if (!flights.length) return true; // nothing linked yet: no limit to enforce
  const used = tripEnrollments(d, 'trip', t.id).filter((e) => e.countsCapacity && e.id !== ignoreEnrollmentId).length;
  return used < flightSeats(flights);
};

/* ---- Room checks (spec 18.4, US-TR-019) ---- */
export function roomError(d: AppData, enrollment: Pick<Enrollment, 'id' | 'container'>, stay: { agreementId: string; roomType: number; roomNo: string }): string {
  const ag = d.hotels.find((h) => h.id === stay.agreementId); if (!ag) return 'اختر اتفاقية فندق';
  const rooms = ag.rooms[stay.roomType] ?? 0; if (!rooms) return `لا توجد غرف ${stay.roomType} أشخاص في هذه الاتفاقية`;
  if (!stay.roomNo.trim()) return 'أدخل رقم الغرفة';
  const others = d.enrollments.filter((e) => e.id !== enrollment.id && e.container.type === enrollment.container.type && e.container.id === enrollment.container.id);
  const sameType = others.flatMap((e) => e.stays.filter((s) => s.agreementId === ag.id && s.roomType === stay.roomType));
  const sameRoom = sameType.filter((s) => s.roomNo.trim() === stay.roomNo.trim());
  if (sameRoom.length >= stay.roomType) return `الغرفة ${stay.roomNo} ممتلئة (${stay.roomType} أشخاص)`;
  const distinct = new Set(sameType.map((s) => s.roomNo.trim())); distinct.add(stay.roomNo.trim());
  if (distinct.size > rooms) return `تجاوزت عدد غرف هذا النوع المتاحة (${rooms})`;
  const used = others.filter((e) => e.countsCapacity && e.stays.some((s) => s.agreementId === ag.id)).length;
  if (used >= agreementCapacity(ag)) return 'سعة الاتفاقية مكتملة';
  return '';
}

/* ---- Status (demo policy, حاسم-02/03/17 are open) ---- */
export const hasPrices = (t: Trip) => t.prices.adult > 0 && t.prices.child > 0 && t.prices.infant > 0;
export const prepChecks = (t: Trip) => [
  { key: 'dates', label: 'تواريخ البداية والنهاية', ok: !!t.startDate && !!t.endDate },
  { key: 'flight', label: 'ربط طيران', ok: t.flightIds.length > 0 },
  { key: 'hotel', label: 'ربط فندق', ok: t.hotelIds.length > 0 },
  { key: 'price', label: 'التسعيرات', ok: hasPrices(t) },
  { key: 'sup', label: 'مشرف مرافق', ok: t.supervisorIds.length > 0 },
];
export function displayStatus(t: Trip, now = today()): DisplayStatus {
  if (t.flag === 'cancelled') return 'ملغية'; if (t.flag === 'trial') return 'تجريبية';
  if (t.startDate && t.endDate) { if (now > t.endDate) return 'منتهية'; if (now >= t.startDate) return 'نشطة'; }
  return prepChecks(t).every((c) => c.ok) ? 'قيد التجهيز - مكتملة' : 'قيد التجهيز - غير مكتملة';
}
export type Phase = 'إعداد' | 'نشطة' | 'منتهية';
export const phase = (t: Trip, now = today()): Phase => (!t.startDate || now < t.startDate ? 'إعداد' : now > t.endDate ? 'منتهية' : 'نشطة');
export const isStarted = (t: Trip, now = today()) => !!t.startDate && now >= t.startDate;

/* ---- Date conflict warnings (spec 14.1: start <= outbound <= hotel start; hotel end <= return <= end) ---- */
export interface Warning { id: string; text: string; area: string }
export function dateWarnings(d: AppData, t: Trip): Warning[] {
  const w: Warning[] = []; const fl = tripFlights(d, t); const hs = tripHotels(d, t);
  if (t.startDate && t.endDate && t.endDate < t.startDate) w.push({ id: 'range', area: 'التواريخ', text: 'نهاية الرحلة قبل بدايتها.' });
  fl.forEach((g) => g.legs.forEach((f) => { const nm = g.name;
    if (t.startDate && f.outDate && f.outDate < t.startDate) w.push({ id: 'fo' + f.id, area: 'الطيران', text: `ذهاب «${nm}» (${f.outDate}) قبل بداية الرحلة (${t.startDate}).` });
    if (t.endDate && f.backDate && f.backDate > t.endDate) w.push({ id: 'fb' + f.id, area: 'الطيران', text: `عودة «${nm}» (${f.backDate}) بعد نهاية الرحلة (${t.endDate}).` });
    hs.forEach((h) => {
      if (f.outDate && h.start < f.outDate) w.push({ id: `hs${f.id}${h.id}`, area: 'الفنادق', text: `حجز «${h.name}» يبدأ ${h.start} قبل ذهاب «${nm}» (${f.outDate}).` });
      if (f.backDate && h.end > f.backDate) w.push({ id: `he${f.id}${h.id}`, area: 'الفنادق', text: `حجز «${h.name}» ينتهي ${h.end} بعد عودة «${nm}» (${f.backDate}).` });
    });
  }));
  const seen = new Set<string>(); return w.filter((x) => (seen.has(x.id) ? false : (seen.add(x.id), true)));
}

/* ---- Documents completeness (demo policy: fields listed here are counted, notes are not — spec 16.4/27.6) ---- */
export const COUNTED_FIELDS: { key: string; label: string; ok: (c: Customer) => boolean }[] = [
  { key: 'nameAr', label: 'الاسم بالعربية', ok: (c) => !!c.nameAr.trim() }, { key: 'nameEn', label: 'الاسم بالإنجليزية', ok: (c) => !!c.nameEn.trim() },
  { key: 'phone', label: 'رقم الهاتف', ok: (c) => !!c.phone.trim() }, { key: 'nationalId', label: 'رقم الهوية', ok: (c) => !!c.nationalId.trim() },
  { key: 'passportNo', label: 'رقم الجواز', ok: (c) => !!c.passportNo.trim() }, { key: 'passportExpiry', label: 'انتهاء الجواز', ok: (c) => !!c.passportExpiry },
  { key: 'dob', label: 'تاريخ الميلاد', ok: (c) => !!c.dob }, { key: 'gender', label: 'النوع', ok: (c) => !!c.gender }, { key: 'nationality', label: 'الجنسية', ok: (c) => !!c.nationality.trim() },
  { key: 'visa', label: 'حالة التأشيرة', ok: (c) => c.visaStatus === 'مقبولة' },
  { key: 'd_passport', label: 'مستند الجواز', ok: (c) => c.docs.passport }, { key: 'd_photo', label: 'الصورة الشخصية', ok: (c) => c.docs.photo },
  { key: 'd_nid', label: 'مستند الهوية', ok: (c) => c.docs.nid }, { key: 'd_vaccine', label: 'شهادة التطعيم', ok: (c) => c.docs.vaccine }, { key: 'd_contract', label: 'توقيع العقد', ok: (c) => c.docs.contract },
];
export const completeness = (c: Pick<Customer, never> & Customer) => { const done = COUNTED_FIELDS.filter((f) => f.ok(c)); return { pct: Math.round((done.length / COUNTED_FIELDS.length) * 100), missing: COUNTED_FIELDS.filter((f) => !f.ok(c)).map((f) => f.label), done: done.map((f) => f.label) }; };

/* ---- Pricing and purchases ---- */
export const priceFor = (t: Trip, cat: 'بالغ' | 'طفل' | 'رضيع') => (cat === 'بالغ' ? t.prices.adult : cat === 'طفل' ? t.prices.child : t.prices.infant);
export const itemTotal = (i: { price: number; qty: number }) => i.price * i.qty;
export const purchasesTotal = (t: Trip) => sum(t.purchases.map(itemTotal));

/* ---- Traveler status (spec 24; cancelled/trial rules are open, shown as is) ---- */
export function travelerStatus(t: Trip | null, e: Enrollment, now = today()) {
  if (!e.approved) return 'قيد المراجعة' as const;
  if (!t) return 'متقدم' as const;
  const ph = phase(t, now); const hajj = t.kind === 'حج';
  if (ph === 'منتهية') return hajj ? 'حاج منتهي' as const : 'معتمر منتهي' as const;
  if (ph === 'نشطة' && t.flag === 'normal') return hajj ? 'حاج' as const : 'معتمر' as const;
  return 'متقدم' as const;
}

/* ---- Transfer (spec 23): validate first, change nothing on failure ---- */
export type Target = { type: 'trip' | 'group'; id: string };
export function transferCheck(d: AppData, e: Enrollment, to: Target): { ok: boolean; error?: string; oldPrice: number; newPrice: number; diff: number } {
  const oldPrice = e.price; let newPrice = e.price;
  if (to.type === e.container.type && to.id === e.container.id) return { ok: false, error: 'الوجهة هي نفس مكان التسجيل الحالي.', oldPrice, newPrice, diff: 0 };
  if (d.enrollments.some((x) => x.customerId === e.customerId && x.container.type === to.type && x.container.id === to.id)) return { ok: false, error: 'هذا الشخص مسجل بالفعل في الوجهة؛ لا يتم إنشاء نسخة مكررة.', oldPrice, newPrice, diff: 0 };
  if (to.type === 'trip') {
    const t = d.trips.find((x) => x.id === to.id); if (!t) return { ok: false, error: 'الرحلة غير موجودة.', oldPrice, newPrice, diff: 0 };
    if (t.flag === 'cancelled') return { ok: false, error: 'الرحلة الوجهة ملغية.', oldPrice, newPrice, diff: 0 };
    if (t.flag === 'trial') return { ok: false, error: 'الرحلة الوجهة تجريبية؛ استخدمها للتجميع فقط (قرار مفتوح).', oldPrice, newPrice, diff: 0 };
    if (displayStatus(t) === 'منتهية') return { ok: false, error: 'الرحلة الوجهة منتهية.', oldPrice, newPrice, diff: 0 };
    if (e.countsCapacity && !hasSeatFor(d, t)) return { ok: false, error: 'لا توجد مقاعد طيران كافية في الرحلة الوجهة.', oldPrice, newPrice, diff: 0 };
    if (!e.priceOverride) newPrice = priceFor(t, e.category);
  } else if (!d.groups.find((g) => g.id === to.id)) return { ok: false, error: 'المجموعة غير موجودة.', oldPrice, newPrice, diff: 0 };
  return { ok: true, oldPrice, newPrice, diff: newPrice - oldPrice };
}

/* ---- Flight group phase (flights spec 5: الإعداد / شغالة الآن / منتهية) ---- */
export const groupPhase = (g: FlightGroup, now = today()): 'الإعداد' | 'شغالة الآن' | 'منتهية' => { const s = groupStart(g), e = groupEnd(g); if (!s || now < s) return 'الإعداد'; if (e && now > e) return 'منتهية'; return 'شغالة الآن'; };
export const weekday = (iso: string) => (iso ? new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(new Date(iso + 'T12:00:00')) : '');
export const linkedTrips = (d: AppData, kind: 'flightIds' | 'hotelIds' | 'supervisorIds', id: string) => d.trips.filter((t) => t[kind].includes(id));

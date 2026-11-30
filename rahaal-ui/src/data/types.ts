export type TripKind = 'عمرة' | 'حج';
export type Tier = 'عادية' | 'VIP';
export type City = 'مكة' | 'المدينة';
/** Stored flags. The six display statuses are derived in lib/status.ts. */
export type TripFlag = 'normal' | 'cancelled' | 'trial';
export type DisplayStatus = 'قيد التجهيز - غير مكتملة' | 'قيد التجهيز - مكتملة' | 'نشطة' | 'منتهية' | 'ملغية' | 'تجريبية';

export interface FlightLeg { id: string; outDate: string; outTime: string; outFrom: string; outTo: string; outAirline: string; backDate: string; backTime: string; backFrom: string; backTo: string; backAirline: string; source: string; seats: number; notes: string; }
/** Flight group = one or more legs (each leg is outbound + return). Seats are counted on the outbound only. */
export interface FlightGroup { id: string; name: string; code: string; legs: FlightLeg[]; sold: number; }
export interface HotelAgreement { id: string; hotel: string; city: City; name: string; start: string; end: string; contact: string; contractImage: string; rooms: Record<number, number>; /* beds-per-room -> room count */ }
export type SupReg = 'غير مسجل' | 'مسجل ومفعل' | 'مسجل وغير مفعل';
export interface Supervisor { id: string; code: string; name: string; phoneEg: string; phoneSa: string; regStatus: SupReg; regDate: string; notes: string; }
export interface Transport { id: string; region: 'مصر' | 'مكة' | 'المدينة'; vehicle: string; from: string; to: string; date: string; time: string; details: string; }
export interface ManualEvent { id: string; title: string; description: string; startDate: string; endDate: string; time: string; }
export interface PurchaseItem { id: string; name: string; description: string; price: number; qty: number; }
export interface Note { id: string; title: string; body: string; }
export interface Prices { adult: number; child: number; infant: number; }

export interface Trip {
  id: string; code: string; name: string; description: string; kind: TripKind; tier: Tier; flag: TripFlag;
  startDate: string; endDate: string; warnDays: number;
  flightIds: string[]; hotelIds: string[]; supervisorIds: string[];
  pickup: string; transports: Transport[]; events: ManualEvent[]; purchases: PurchaseItem[];
  prices: Prices; extFlight: number; extHotel: number; notes: Note[];
}
export interface Group { id: string; name: string; code: string; notes: string; }

export type DocKey = 'passport' | 'photo' | 'nid' | 'vaccine' | 'contract';
export type CustomerType = 'عمرة' | 'حج' | 'عميل موقع' | 'عميل تذكرة طيران';
export interface Customer {
  types: CustomerType[]; umrahExtra: string; hajjExtra: string;
  id: string; nameAr: string; nameEn: string; phone: string; phone2: string; nationalId: string; passportNo: string; passportExpiry: string;
  dob: string; gender: '' | 'ذكر' | 'أنثى'; nationality: string; address: string; visaStatus: '' | 'معلقة' | 'مقبولة' | 'مرفوضة'; visaNo: string;
  docs: Record<DocKey, boolean>; docFiles: Partial<Record<DocKey, string>>; notes: string;
}
export type Category = 'بالغ' | 'طفل' | 'رضيع';
export type TravelerStatus = 'قيد المراجعة' | 'متقدم' | 'معتمر' | 'حاج' | 'معتمر منتهي' | 'حاج منتهي';
export interface Stay { agreementId: string; roomType: number; roomNo: string; }
export interface Enrollment {
  id: string; customerId: string; container: { type: 'trip' | 'group'; id: string };
  supervisorId: string; category: Category; price: number; priceOverride: boolean; countsCapacity: boolean;
  flightId: string; stays: Stay[]; family: { kind: 'فردي' | 'عائلة'; headId: string; relation: string };
  paid: number; approved: boolean; note: string;
}
export interface PortalRequest { id: string; target: { type: 'trip' | 'group'; id: string }; customerDraft: Partial<Customer> & { nameAr: string; phone: string }; status: 'جديد' | 'معتمد' | 'مرفوض' | 'مُرجع للتصحيح'; reason?: string; }
export interface Settlement { id: string; enrollmentId: string; from: string; to: string; oldPrice: number; newPrice: number; diff: number; at: string; }
export interface AppData {
  flights: FlightGroup[]; hotels: HotelAgreement[]; supervisors: Supervisor[];
  trips: Trip[]; groups: Group[]; customers: Customer[]; enrollments: Enrollment[]; requests: PortalRequest[]; settlements: Settlement[];
  finTx: FinTx[]; messages: Message[];
  employees: Employee[]; attendance: Attendance[]; penalties: Money[]; bonuses: Money[]; devices: Device[]; payments: Payment[];
  tasks: Task[]; taskWarnings: TaskWarning[];
}
export interface FinTx { id: string; customerId: string; kind: 'تسديد مديونية' | 'تحصيل مستحقات'; amount: number; date: string; note: string; }
export interface Message { id: string; customerId: string; text: string; at: string; }
export interface Employee { id: string; phone: string; name: string; password: string; position: string; startTime: string; endTime: string; flexible: boolean; salary: number; payday: number; hireDate: string; perms: Record<string, boolean>; taskPolicy: 'يُسند المهام فقط' | 'يتلقى المهام فقط' | 'يُسند المهام ويتلقاها'; }
export type AttStatus = 'منتظم' | 'متأخر' | 'غياب بدون طلب' | 'غياب بطلب رسمي';
export interface Attendance { id: string; empId: string; date: string; inAt: string; outAt: string; status: AttStatus; }
export interface Money { id: string; empId: string; name: string; reason: string; amount: number; date: string; }
export interface Device { id: string; empId: string; name: string; status: 'انتظار' | 'معتمد' | 'محظور'; }
export interface Payment { id: string; empId: string; month: string; amount: number; date: string; }
export type TaskStatus = 'مسودة' | 'بانتظار القبول' | 'قيد التنفيذ' | 'بانتظار الاعتماد' | 'مكتملة' | 'ملغاة';
export interface TaskStep { id: string; name: string; desc: string; kind: 'مشتركة' | 'مخصصة'; ownerId: string; altId: string; weight: number; needProof: boolean; done: boolean; doneBy: string; doneAt: string; comment: string; }
export interface TaskLog { id: string; at: string; by: string; text: string; }
export interface Task {
  id: string; code: string; title: string; desc: string; kind: 'فردية' | 'جماعية'; priority: 'منخفضة' | 'عادية' | 'عالية' | 'عاجلة';
  creatorId: string; assignerId: string; assigneeIds: string[]; start: string; due: string; link: { type: 'عام' | 'رحلة' | 'عميل' | 'مستند'; id: string };
  status: TaskStatus; steps: TaskStep[]; log: TaskLog[]; rejections: { empId: string; reason: string; at: string }[]; accepted: string[]; createdAt: string;
}
export interface TaskWarning { id: string; taskId: string; empId: string; kind: 'تأخير آلي' | 'خطأ تنفيذ' | 'مخالفة تعليمات'; text: string; at: string; source: string; state: 'مفتوح' | 'موثق' | 'أُغلق'; read: boolean; }

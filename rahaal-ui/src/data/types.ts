export type TripKind = 'عمرة' | 'حج';
export type Tier = 'عادية' | 'VIP';
export type City = 'مكة' | 'المدينة';
/** Stored flags. The six display statuses are derived in lib/status.ts. */
export type TripFlag = 'normal' | 'cancelled' | 'trial';
export type DisplayStatus = 'قيد التجهيز - غير مكتملة' | 'قيد التجهيز - مكتملة' | 'نشطة' | 'منتهية' | 'ملغية' | 'تجريبية';

export interface FlightBlock { id: string; name: string; outDate: string; outTime: string; outFrom: string; outTo: string; backDate: string; backTime: string; backFrom: string; backTo: string; seats: number; backSeats: number; }
export interface HotelAgreement { id: string; hotel: string; city: City; name: string; start: string; end: string; contact: string; rooms: Record<number, number>; /* beds-per-room -> room count */ }
export interface Supervisor { id: string; name: string; phone: string; }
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
export interface Customer {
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
  flights: FlightBlock[]; hotels: HotelAgreement[]; supervisors: Supervisor[];
  trips: Trip[]; groups: Group[]; customers: Customer[]; enrollments: Enrollment[]; requests: PortalRequest[]; settlements: Settlement[];
}

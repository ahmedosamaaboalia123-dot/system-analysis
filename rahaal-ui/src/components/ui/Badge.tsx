const TONE: Record<string, string> = {
  'قيد التجهيز - غير مكتملة': 'amber', 'قيد التجهيز - مكتملة': 'blue', 'نشطة': 'green', 'منتهية': '', 'ملغية': 'red', 'تجريبية': 'violet',
  'قيد المراجعة': 'amber', 'متقدم': 'blue', 'معتمر': 'green', 'حاج': 'green', 'معتمر منتهي': '', 'حاج منتهي': '',
  'جديد': 'amber', 'معتمد': 'green', 'مرفوض': 'red', 'مُرجع للتصحيح': 'blue', 'مقبولة': 'green', 'معلقة': 'amber', 'مرفوضة': 'red',
};
export function Badge({ children, tone }: { children: string; tone?: string }) { return <span className={`badge ${tone ?? TONE[children] ?? ''}`}>{children}</span>; }

import { PageProps } from '../../App';
import { useData } from '../../data/store';
import type { AppData } from '../../data/types';
import { Customers } from './Customers';
import { CustomerProfile } from './CustomerProfile';
export const crumbs = (seg: string[], data: AppData) => seg[1] ? [{ label: 'العملاء', path: '/customers' }, { label: data.customers.find((c) => c.id === seg[1])?.nameAr ?? 'غير موجود' }] : [{ label: 'العملاء' }];
export default function CustomersModule({ seg, go }: PageProps) {
  const { data } = useData(); const c = seg[1] ? data.customers.find((x) => x.id === seg[1]) : null;
  if (seg[1]) return c ? <CustomerProfile c={c} go={go} /> : <div className="empty card"><b>العميل غير موجود</b></div>;
  return <Customers go={go} />;
}

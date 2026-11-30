import { Alert } from '../components/ui/Alert';
import { ModuleItem } from '../shell/modules';
/** Shown for modules whose requirements have not been received yet. Nothing here is a feature. */
export function Placeholder({ m }: { m: ModuleItem }) {
  return (<div>
    <div className="page-head"><div className="grow"><h1>{m.label} <small style={{ color: 'var(--muted)', fontWeight: 400 }}>{m.en}</small></h1></div></div>
    <Alert kind="info" title="الموديول مدرج في القائمة بدون شاشات">مواصفات موديول «{m.label}» لم تصل بعد، فلم أبنِ فيه أي وظيفة أو حقل. المكان محجوز في القائمة وسيُبنى بمجرد وصول المواصفات.</Alert>
  </div>);
}

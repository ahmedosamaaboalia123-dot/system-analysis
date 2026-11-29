import { ReactNode, useMemo, useState } from 'react';
import { Icon } from './Icon';
export type Column<T> = { key: string; header: string; sortable?: boolean; render: (row: T) => ReactNode; sortValue?: (row: T) => string | number; csv?: (row: T) => string; hidden?: boolean };
type Props<T> = { rows: T[]; columns: Column<T>[]; rowKey: (r: T) => string; pageSize?: number; loading?: boolean; emptyTitle?: string; emptyHint?: string; selectable?: boolean; bulk?: (selected: T[], clear: () => void) => ReactNode; exportName?: string; onRowClick?: (r: T) => void };
/** Search/filter live in the parent. This handles sort, columns, density, selection, paging, CSV export. */
export function DataTable<T>({ rows, columns, rowKey, pageSize = 8, loading, emptyTitle = 'لا توجد نتائج', emptyHint = 'جرّب تغيير البحث أو الفلاتر.', selectable, bulk, exportName = 'export', onRowClick }: Props<T>) {
  const [sort, setSort] = useState<{ key: string; asc: boolean } | null>(null); const [page, setPage] = useState(1);
  const [hidden, setHidden] = useState<Set<string>>(new Set(columns.filter((c) => c.hidden).map((c) => c.key))); const [dense, setDense] = useState(false); const [colsOpen, setColsOpen] = useState(false);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const cols = columns.filter((c) => !hidden.has(c.key));
  const sorted = useMemo(() => { if (!sort) return rows; const c = columns.find((x) => x.key === sort.key); if (!c?.sortValue) return rows;
    return [...rows].sort((a, b) => { const x = c.sortValue!(a), y = c.sortValue!(b); const r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'ar'); return sort.asc ? r : -r; }); }, [rows, sort, columns]);
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize)); const p = Math.min(page, pages); const visible = sorted.slice((p - 1) * pageSize, p * pageSize);
  const selected = rows.filter((r) => sel.has(rowKey(r)));
  const exportCsv = () => { const esc = (s: string) => `"${String(s).replace(/"/g, '""')}"`; const head = cols.map((c) => esc(c.header)).join(',');
    const body = sorted.map((r) => cols.map((c) => esc(c.csv ? c.csv(r) : '')).join(',')).join('\n'); const blob = new Blob(['\ufeff' + head + '\n' + body], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = exportName + '.csv'; a.click(); URL.revokeObjectURL(a.href); };
  return (
    <div>
      <div className="toolbar" style={{ position: 'relative', justifyContent: 'flex-end' }}>
        {selected.length > 0 && bulk && <span style={{ marginInlineEnd: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}><b>{selected.length} محدد</b>{bulk(selected, () => setSel(new Set()))}</span>}
        <button className="btn sm ghost" onClick={() => setColsOpen(!colsOpen)} aria-expanded={colsOpen}>الأعمدة</button>
        <button className="btn sm ghost" aria-pressed={dense} onClick={() => setDense(!dense)}>{dense ? 'عرض مريح' : 'عرض مضغوط'}</button>
        <button className="btn sm ghost" onClick={exportCsv} disabled={!sorted.length}><Icon name="download" size={14} /> تصدير CSV</button>
        {colsOpen && <div className="cols-pop" style={{ insetInlineStart: 0 }}>{columns.map((c) => <label key={c.key} className="check"><input type="checkbox" checked={!hidden.has(c.key)} onChange={() => setHidden((h) => { const n = new Set(h); n.has(c.key) ? n.delete(c.key) : n.add(c.key); return n; })} />{c.header}</label>)}</div>}
      </div>
      <div className={`table-wrap ${dense ? 'dense' : ''}`}><table>
        <thead><tr>{selectable && <th style={{ width: 36 }}><input type="checkbox" aria-label="تحديد الكل" checked={visible.length > 0 && visible.every((r) => sel.has(rowKey(r)))} onChange={(e) => setSel((s) => { const n = new Set(s); visible.forEach((r) => (e.target.checked ? n.add(rowKey(r)) : n.delete(rowKey(r)))); return n; })} /></th>}
          {cols.map((c) => (<th key={c.key} aria-sort={sort?.key === c.key ? (sort.asc ? 'ascending' : 'descending') : undefined}>{c.sortable ? <button onClick={() => setSort({ key: c.key, asc: sort?.key === c.key ? !sort.asc : true })}>{c.header}<Icon name="sort" size={14} /></button> : c.header}</th>))}</tr></thead>
        <tbody>
          {loading && [0, 1, 2].map((i) => <tr key={i}>{selectable && <td />}{cols.map((c) => <td key={c.key}><div className="skeleton" /></td>)}</tr>)}
          {!loading && visible.map((r) => (<tr key={rowKey(r)} className={onRowClick ? 'clickable' : ''} onClick={() => onRowClick?.(r)}>{selectable && <td onClick={(e) => e.stopPropagation()}><input type="checkbox" aria-label="تحديد الصف" checked={sel.has(rowKey(r))} onChange={() => setSel((s) => { const n = new Set(s); n.has(rowKey(r)) ? n.delete(rowKey(r)) : n.add(rowKey(r)); return n; })} /></td>}{cols.map((c) => <td key={c.key}>{c.render(r)}</td>)}</tr>))}
        </tbody>
      </table>{!loading && sorted.length === 0 && <div className="empty"><b>{emptyTitle}</b>{emptyHint}</div>}</div>
      <div className="pager"><span>{sorted.length} نتيجة</span><span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <button className="btn sm ghost" disabled={p <= 1} onClick={() => setPage(p - 1)}>السابق</button><span>{p} / {pages}</span><button className="btn sm ghost" disabled={p >= pages} onClick={() => setPage(p + 1)}>التالي</button></span></div>
    </div>
  );
}

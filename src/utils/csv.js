const esc = (v) => { let t = String(v ?? ''); if (/^[=+\-@]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; };
export const toCsv = (rows) => ['id,timestamp,category,station,title,detail,source',
  ...rows.map((r) => [r.id, r.ts, r.category, r.station, r.title, r.detail, r.source].map(esc).join(','))].join('\n');
export function downloadCsv(rows, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + toCsv(rows)], { type: 'text/csv' })); a.download = name; a.click();
}

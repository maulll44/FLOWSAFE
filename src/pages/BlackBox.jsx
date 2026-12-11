import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { useSim } from '../contexts/SimContext';
import { getLogs } from '../services/databaseService';
import { downloadCsv } from '../utils/csv';
import { Card, SimTag, Empty, btn } from '../components/common/ui';

const CATS = ['ENV', 'DEVICE', 'STATUS', 'ALERT', 'OPERATOR', 'SYSTEM'];
export default function BlackBox() {
  const { state: s } = useSim();
  const [stn, setStn] = useState(''); const [cat, setCat] = useState(''); const [q, setQ] = useState(''); const [day, setDay] = useState(''); const [sel, setSel] = useState(null);
  const all = useMemo(() => getLogs().reverse(), [s.logCount]);
  const rows = all.filter((r) => (!cat || r.category === cat) && (!stn || r.station === stn) && (!day || r.ts.startsWith(day)) &&
    (!q || (r.title + r.detail + (r.station || '')).toLowerCase().includes(q.toLowerCase())));
  const stats = CATS.map((c) => [c, all.filter((r) => r.category === c).length]);
  const exportCsv = () => downloadCsv(rows, 'flowsafe-blackbox.csv');
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2"><h1 className="text-xl font-bold text-[#26372b]">FLOWSAFE Black Box</h1><SimTag /></div>
      <p className="text-xs text-[#687568]">Log append-only: rekaman tidak dapat diubah atau dihapus dari aplikasi. Data tersimpan di browser dan tetap ada setelah refresh.</p>
      <div className="flex flex-wrap gap-2 text-xs">{stats.map(([c, n]) => <span key={c} className="rounded bg-[#f0f3eb] px-2 py-1">{c}: <b>{n}</b></span>)}<span className="rounded bg-[#f0f3eb] px-2 py-1">Total: <b>{all.length}</b></span></div>
      <Card className="no-print"><div className="flex flex-wrap gap-2">
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded bg-white border border-[#dce4d7] px-2 py-1 text-sm"><option value="">Semua jenis</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
        <select value={stn} onChange={(e) => setStn(e.target.value)} className="rounded bg-white border border-[#dce4d7] px-2 py-1 text-sm"><option value="">Semua lokasi</option>{['S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08'].map((c) => <option key={c}>{c}</option>)}</select>
        <input type="date" value={day} onChange={(e) => setDay(e.target.value)} className="rounded bg-white border border-[#dce4d7] px-2 py-1 text-sm" />
        <input placeholder="Cari rekaman / ID stasiun…" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-48 flex-1 rounded bg-white border border-[#dce4d7] px-2 py-1 text-sm" />
        <button className={btn} onClick={exportCsv}>Ekspor CSV</button><button className={btn} onClick={() => window.print()}>Cetak / PDF</button></div></Card>
      <Card title={`Timeline (${rows.length} rekaman)`}>
        {rows.length === 0 ? <Empty text="Tidak ada rekaman yang cocok dengan filter" /> : (
          <div className="max-h-[28rem] overflow-auto"><table className="w-full text-xs"><thead className="sticky top-0 bg-white text-left text-[#687568]"><tr><th>ID</th><th>Waktu</th><th>Jenis</th><th>Stasiun</th><th>Aktivitas</th><th>Sumber</th></tr></thead>
            <tbody>{rows.slice(0, 300).map((r) => (
              <tr key={r.id} onClick={() => setSel(r)} className="cursor-pointer border-t border-[#e7ebe2] hover:bg-[#f0f3eb]"><td>{r.id}</td><td>{format(new Date(r.ts), 'dd/MM HH:mm:ss')}</td><td className="text-[#405b3b]">{r.category}</td><td>{r.station || '—'}</td><td>{r.title}</td><td>{r.source}</td></tr>))}</tbody></table></div>)}
      </Card>
      {sel && <Card title={`Detail ${sel.id}`}><pre className="whitespace-pre-wrap text-xs">{JSON.stringify(sel, null, 2)}</pre><button className={`${btn} mt-2`} onClick={() => setSel(null)}>Tutup</button></Card>}
    </div>
  );
}

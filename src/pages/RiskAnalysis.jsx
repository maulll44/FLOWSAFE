import { useEffect, useState } from 'react';
import { useSim } from '../contexts/SimContext';
import { DEFAULT_THRESHOLDS, LEVELS } from '../services/riskEngine';
import { Badge, Card, SimTag, btn } from '../components/common/ui';

const PARAMS = [['level', 'Ketinggian air', 'cm'], ['rain', 'Curah hujan', 'mm/jam'], ['rise', 'Laju kenaikan', 'cm/jam']];
const clone = (t) => ({ level: [...t.level], rain: [...t.rain], rise: [...t.rise] });
const valid = (t) => PARAMS.every(([k]) => t[k].every((v) => Number.isFinite(v) && v >= 0) && t[k][0] < t[k][1] && t[k][1] < t[k][2]);

export default function RiskAnalysis() {
  const { state: s, engine } = useSim();
  const [draft, setDraft] = useState(() => clone(s.thresholds));
  useEffect(() => { setDraft(clone(s.thresholds)); }, [s.thresholds]);
  const ok = valid(draft);
  const dirty = JSON.stringify(draft) !== JSON.stringify(s.thresholds);
  const edit = (k, i, v) => setDraft((d) => { const n = clone(d); n[k][i] = v === '' ? NaN : +v; return n; });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2"><h1 className="text-xl font-bold text-[#26372b]">Flood Risk Analysis</h1><SimTag /></div>
      <p className="text-xs text-[#687568]">Status tiap stasiun = tingkat tertinggi dari tiga parameter. Sensor hulu dapat menaikkan status hilir (maks. satu tingkat di bawah hulu). Sensor offline tidak pernah dianggap NORMAL.</p>

      <div className="grid gap-3 md:grid-cols-3">{s.stations.map((st) => (
        <Card key={st.id} title={st.name} subtitle={st.id} action={<Badge level={st.online ? st.risk : 'OFFLINE'} />}>
          {st.online ? (
            <div className="space-y-1 text-xs">
              <div>Ketinggian: <b>{st.level.toFixed(0)} cm</b></div>
              <div>Curah hujan: <b>{st.rain.toFixed(0)} mm/jam</b></div>
              <div>Laju kenaikan: <b>{st.rise.toFixed(1)} cm/jam</b></div>
              <ul className="mt-2 list-disc pl-4 text-[#687568]">{st.reasons.map((r, i) => <li key={i}>{r}</li>)}</ul>
            </div>) : <p className="text-xs text-[#687568]">Sensor offline — data tidak tersedia, status tidak dapat ditentukan.</p>}
        </Card>))}</div>

      <Card title="Status wilayah" action={<Badge level={s.region.level} />}>
        <ul className="list-disc pl-4 text-xs text-[#687568]">{s.region.reasons.map((r, i) => <li key={i}>{r}</li>)}</ul>
      </Card>

      <Card title="Ambang batas (threshold)" subtitle="Ilustratif untuk demo — di lapangan harus dikalibrasi per sungai dan disetujui pihak berwenang.">
        <div className="overflow-x-auto"><table className="w-full text-xs">
          <thead className="text-left text-[#687568]"><tr><th className="py-1">Parameter</th>{LEVELS.slice(1).map((l) => <th key={l}>{l} ≥</th>)}</tr></thead>
          <tbody>{PARAMS.map(([k, label, unit]) => (
            <tr key={k} className="border-t border-[#e7ebe2]"><td className="py-2">{label} <span className="text-[#98a195]">({unit})</span></td>
              {[0, 1, 2].map((i) => <td key={i}><input type="number" min="0" value={Number.isNaN(draft[k][i]) ? '' : draft[k][i]} onChange={(e) => edit(k, i, e.target.value)} className="w-20 rounded border border-[#dce4d7] bg-white px-2 py-1" /></td>)}</tr>))}</tbody>
        </table></div>
        {!ok && <p className="mt-2 text-xs text-[#b9473d]">Nilai harus angka ≥ 0 dan naik berurutan (Waspada &lt; Siaga &lt; Bahaya) di setiap baris.</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <button className={btn} disabled={!ok || !dirty} onClick={() => engine.setThresholds(clone(draft))}>Terapkan</button>
          <button className={btn} disabled={!dirty} onClick={() => setDraft(clone(s.thresholds))}>Batalkan perubahan</button>
          <button className={btn} disabled={!s.canUndoConfig} onClick={() => engine.undoConfig()}>
            Undo konfigurasi {s.undoDepth ? `(${s.undoDepth})` : ''}
          </button>
          <button className={btn} onClick={() => engine.setThresholds(clone(DEFAULT_THRESHOLDS))}>Kembalikan default</button>
        </div>
      </Card>
    </div>
  );
}

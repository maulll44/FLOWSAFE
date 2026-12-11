import { useSim } from '../contexts/SimContext';
import { SCENARIOS } from '../services/simulationEngine';
import { Card, SimTag, btn } from '../components/common/ui';

export default function DeviceSimulation() {
  const { state: s, engine } = useSim();
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2"><h1 className="text-xl font-bold text-[#26372b]">Device Simulation</h1><SimTag /></div>
      <Card title="Kontrol simulasi">
        <div className="flex flex-wrap items-center gap-2">
          <button className={btn} onClick={() => engine.start()} disabled={s.running}>Start / Resume</button>
          <button className={btn} onClick={() => engine.pause()} disabled={!s.running}>Pause</button>
          <button className={btn} onClick={() => engine.reset()}>Reset (Black Box tetap aman)</button>
          <button className={btn} disabled={s.scriptActive} onClick={() => engine.runIncidentScenario()}>Jalankan skenario insiden contoh</button>
          <label className="ml-2 text-sm">Interval
            <select className="ml-2 rounded bg-white border border-[#dce4d7] px-2 py-1" value={s.intervalMs} onChange={(e) => engine.setIntervalMs(+e.target.value)}>
              {[1000, 2000, 3000, 5000, 10000].map((v) => <option key={v} value={v}>{v / 1000} dtk</option>)}</select></label>
        </div>
      </Card>
      <Card title={`Skenario (aktif: ${SCENARIOS[s.scenario]?.label || 'Manual'})`}>
        <div className="flex flex-wrap gap-2">{Object.entries(SCENARIOS).map(([k, v]) => (
          <button key={k} className={`${btn} ${s.scenario === k ? 'ring-2 ring-[#66845a]' : ''}`} onClick={() => engine.setScenario(k)}>{v.label}</button>))}</div>
      </Card>
      <div className="grid gap-3 md:grid-cols-3">{s.stations.map((st, i) => (
        <Card key={st.id} title={`${st.name} · ${st.id}`}>
          <label className="block text-xs text-[#687568]">Ketinggian air: {st.level.toFixed(0)} cm
            <input type="range" min="0" max="350" value={st.level} className="w-full" onChange={(e) => engine.setManual(i, { level: +e.target.value })} /></label>
          <label className="mt-2 block text-xs text-[#687568]">Curah hujan: {st.rain.toFixed(0)} mm/j
            <input type="range" min="0" max="120" value={st.rain} className="w-full" onChange={(e) => engine.setManual(i, { rain: +e.target.value })} /></label>
          <button className={`${btn} mt-3`} onClick={() => engine.setOnline(i, !st.online)}>{st.online ? 'Matikan perangkat' : 'Hidupkan perangkat'}</button>
        </Card>))}</div>
      <Card title="Sirene simulasi">
        <div className="flex items-center gap-2"><span className={s.siren.active ? 'font-bold text-red-600' : 'text-[#687568]'}>{s.siren.active ? 'AKTIF' : 'Mati'}</span>
          <button className={btn} onClick={() => engine.activateSiren('operator (manual)')}>Aktifkan</button><button className={btn} onClick={() => engine.stopSiren('operator (manual)')}>Hentikan</button></div>
      </Card>
    </div>
  );
}

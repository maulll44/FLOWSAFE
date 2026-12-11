const ITEMS = [
  { color: '#22c55e', label: 'NORMAL' },
  { color: '#eab308', label: 'WASPADA' },
  { color: '#f97316', label: 'SIAGA' },
  { color: '#ef4444', label: 'BAHAYA' },
  { color: '#64748b', label: 'OFFLINE' },
];

export default function MapLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
      {ITEMS.map((item) => (
        <div key={item.label} className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span>{item.label}</span>
        </div>
      ))}
      <div className="flex items-center gap-2">
        <span className="h-0.5 w-5 bg-cyan-400" />
        <span>Sungai</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="h-0.5 w-5 border-t-2 border-dashed border-emerald-400" />
        <span>Rute evakuasi</span>
      </div>
    </div>
  );
}
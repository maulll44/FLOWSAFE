
export default function MapInfoPanel({ selected, onClose }) {
  if (!selected) return null;

  return (
    <div className="absolute bottom-4 right-4 z-20 w-64 max-w-[calc(100%-2rem)] rounded-xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Informasi objek peta
          </div>
          <div className="mt-1 font-bold text-slate-900">{selected.name}</div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          aria-label="Tutup informasi"
        >
          ✕
        </button>
      </div>

      <div className="space-y-2 text-xs text-slate-600">
        <div className="flex justify-between gap-3">
          <span>Kategori</span>
          <b className="text-slate-800">{selected.type}</b>
        </div>
        {selected.id && (
          <div className="flex justify-between gap-3">
            <span>ID</span>
            <b className="text-slate-800">{selected.id}</b>
          </div>
        )}
        {selected.status && (
          <div className="flex justify-between gap-3">
            <span>Status</span>
            <b className="text-slate-800">{selected.status}</b>
          </div>
        )}
        {selected.detail && (
          <p className="border-t border-slate-100 pt-2 leading-relaxed">
            {selected.detail}
          </p>
        )}
      </div>
    </div>
  );
}

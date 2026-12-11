
import React from 'react';
import { X, MapPin, Radio, Siren, Building2, ShieldCheck, Route, Info } from 'lucide-react';

const icons = {
    Sensor: Radio,
    Sirene: Siren,
    Permukiman: Building2,
    'Zona risiko': ShieldCheck,
    'Titik evakuasi': MapPin,
    'Pos pemantauan': MapPin,
    Jalan: Route,
    Jembatan: Route,
};

const statusColors = {
    NORMAL: 'bg-green-100 text-green-700',
    WASPADA: 'bg-yellow-100 text-yellow-800',
    SIAGA: 'bg-orange-100 text-orange-700',
    BAHAYA: 'bg-red-100 text-red-700',
    AKTIF: 'bg-red-100 text-red-700',
    NONAKTIF: 'bg-slate-100 text-slate-600',
};

function formatValue(value) {
    if (value === null || value === undefined || value === '') return '-';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
}

export default function MapInfoPanel({ selected, onClose }) {
    if (!selected) {
        return (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center">
                <Info className="mx-auto mb-2 h-6 w-6 text-slate-400" />
                <p className="text-sm font-semibold text-slate-700">Informasi Peta</p>
                <p className="mt-1 text-xs text-slate-500">
                    Pilih sensor, sirene, permukiman, atau elemen peta untuk melihat detailnya.
                </p>
            </div>
        );
    }

    const Icon = icons[selected.type] ?? MapPin;
    const data = selected.data ?? {};
    const status = String(selected.status ?? '').toUpperCase();
    const statusClass = statusColors[status] ?? 'bg-slate-100 text-slate-600';

    const excluded = new Set(['points', 'path', 'geometry']);
    const entries = Object.entries(data).filter(
        ([key, value]) => !excluded.has(key) && value !== undefined && value !== null && typeof value !== 'function'
    );

    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-4">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="rounded-lg bg-blue-50 p-2 text-blue-700">
                        <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500">{selected.type}</p>
                        <h3 className="truncate text-sm font-bold text-slate-900">
                            {data.name ?? selected.id}
                        </h3>
                        <p className="text-xs text-slate-500">{selected.id}</p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Tutup informasi"
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>

            <div className="space-y-3 p-4">
                {status && (
                    <div>
                        <p className="mb-1 text-xs font-medium text-slate-500">Status</p>
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${statusClass}`}>
                            {status}
                        </span>
                    </div>
                )}

                {entries.length > 0 && (
                    <div className="space-y-2">
                        {entries.map(([key, value]) => (
                            <div key={key} className="flex items-start justify-between gap-3 border-b border-slate-50 pb-2 last:border-0">
                                <span className="text-xs capitalize text-slate-500">
                                    {key.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ')}
                                </span>
                                <span className="max-w-[60%] break-words text-right text-xs font-semibold text-slate-700">
                                    {formatValue(value)}
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                {selected.type === 'Sirene' && (
                    <p className="rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
                        Status sirene pada tampilan ini mengikuti simulasi aktivasi sirene global FLOWSAFE,
                        bukan kontrol perangkat sirene individual.
                    </p>
                )}

                <p className="text-[10px] text-slate-400">
                    Informasi berasal dari data simulasi FLOWSAFE.
                </p>
            </div>
        </div>
    );
}


import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useSim } from '../contexts/SimContext';
import { getLogs, getReadings } from '../services/databaseService';
import { investigate } from '../utils/investigation';
import { downloadCsv } from '../utils/csv';
import { Card, Empty, SimTag, btn } from '../components/common/ui';

const pad = (n) => String(n).padStart(2, '0');

const local = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

const PRESETS = [
  ['1 jam', 1],
  ['24 jam', 24],
  ['7 hari', 168],
];

const SERIES = [
  ['S01', '#66845a'],
  ['S02', '#d99a2b'],
  ['S03', '#3f7f93'],
  ['S04', '#9b6bb0'],
  ['S05', '#d46f55'],
  ['S06', '#558b9e'],
  ['S07', '#8b8750'],
  ['S08', '#bd6590'],
];

export default function Investigation() {
  const { state: s } = useSim();

  const [from, setFrom] = useState(() =>
    local(new Date(Date.now() - 24 * 3600e3))
  );

  const [to, setTo] = useState(() =>
    local(new Date(Date.now() + 3600e3))
  );

  const bad =
    !from ||
    !to ||
    new Date(from) > new Date(to);

  const res = useMemo(() => {
    if (bad) return null;

    return investigate(
      getLogs(),
      getReadings(),
      new Date(from).toISOString(),
      new Date(to).toISOString()
    );
  }, [from, to, bad, s.logCount]);

  const preset = (hours) => {
    setFrom(local(new Date(Date.now() - hours * 3600e3)));
    setTo(local(new Date(Date.now() + 3600e3)));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold text-[#26372b]">
          Incident Investigation
        </h1>
        <SimTag />
      </div>

      <p className="text-xs text-[#687568]">
        Rekonstruksi kejadian dari Black Box: pilih periode,
        lihat kronologi, grafik, dan waktu respons.
      </p>

      <Card title="Periode" className="no-print">
        <div className="flex flex-wrap items-end gap-2 text-xs">
          <label>
            Dari
            <input
              type="datetime-local"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="ml-2 rounded border border-[#dce4d7] bg-white px-2 py-1"
            />
          </label>

          <label>
            Sampai
            <input
              type="datetime-local"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="ml-2 rounded border border-[#dce4d7] bg-white px-2 py-1"
            />
          </label>

          {PRESETS.map(([label, hours]) => (
            <button
              key={label}
              className={btn}
              onClick={() => preset(hours)}
            >
              {label} terakhir
            </button>
          ))}

          <button
            className={btn}
            disabled={!res}
            onClick={() =>
              downloadCsv(res.logs, 'flowsafe-investigasi.csv')
            }
          >
            Ekspor CSV
          </button>

          <button
            className={btn}
            onClick={() => window.print()}
          >
            Cetak / PDF
          </button>
        </div>

        {bad && (
          <p className="mt-2 text-xs text-[#b9473d]">
            Periode tidak valid: "Dari" harus sebelum "Sampai".
          </p>
        )}
      </Card>

      {res && (
        <>
          <Card
            title="Metrik waktu respons"
            subtitle="Dihitung dari rekaman pertama tiap tahap dalam periode (waktu nyata, bukan waktu simulasi)"
          >
            <div className="grid gap-2 md:grid-cols-5">
              {res.metrics.map(([key, value]) => (
                <div
                  key={key}
                  className="rounded-lg bg-[#f0f3eb] p-3"
                >
                  <div className="text-[10px] text-[#687568]">
                    {key}
                  </div>

                  <div className="text-lg font-bold">
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card
            title="Grafik ketinggian air"
            subtitle="cm per stasiun pada periode terpilih"
          >
            <div className="chart-area">
              {res.chart.length === 0 ? (
                <Empty text="Tidak ada pembacaan sensor pada periode ini" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={res.chart}
                    margin={{
                      top: 10,
                      right: 15,
                      left: 0,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e7ebe2"
                    />

                    <XAxis
                      dataKey="t"
                      tick={{ fontSize: 10 }}
                      minTickGap={30}
                    />

                    <YAxis
                      tick={{ fontSize: 10 }}
                      domain={[0, 'auto']}
                    />

                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 10 }} />

                    {SERIES.map(([key, color]) => (
                      <Line
                        key={key}
                        type="monotone"
                        dataKey={key}
                        name={`Stasiun ${key}`}
                        stroke={color}
                        dot={false}
                        strokeWidth={2}
                        connectNulls
                        isAnimationActive={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>

          <Card
            title={`Kronologi (${res.logs.filter((l) => l.category !== 'ENV').length} kejadian, tanpa snapshot lingkungan)`}
          >
            {res.logs.length === 0 ? (
              <Empty text="Tidak ada rekaman pada periode ini" />
            ) : (
              <div className="max-h-[26rem] overflow-auto">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-white text-left text-[#687568]">
                    <tr>
                      <th>Waktu</th>
                      <th>Jenis</th>
                      <th>Stasiun</th>
                      <th>Kejadian</th>
                    </tr>
                  </thead>

                  <tbody>
                    {res.logs
                      .filter((l) => l.category !== 'ENV')
                      .map((l) => (
                        <tr
                          key={l.id}
                          className="border-t border-[#e7ebe2]"
                        >
                          <td className="whitespace-nowrap py-1 pr-2">
                            {format(new Date(l.ts), 'dd/MM HH:mm:ss')}
                          </td>

                          <td className="pr-2 text-[#405b3b]">
                            {l.category}
                          </td>

                          <td className="pr-2">
                            {l.station || '—'}
                          </td>

                          <td>
                            {l.title}

                            {l.detail ? (
                              <div className="text-[#98a195]">
                                {l.detail}
                              </div>
                            ) : null}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

// Data layer mode demo (localStorage). Antarmuka ini yang diganti ke Supabase nanti.
const K = (k) => 'flowsafe:' + k;
const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(K(k))) ?? d; } catch { return d; } };
let failed = false;
export const storageFailed = () => failed;
const wr = (k, v) => { try { localStorage.setItem(K(k), JSON.stringify(v)); return true; } catch (e) { failed = true; console.error('FLOWSAFE: penyimpanan browser penuh/gagal', e); return false; } };

export const getLogs = () => rd('blackbox', []);
// APPEND-ONLY: tidak ada fungsi update/delete untuk Black Box. Koreksi = rekaman baru (category 'CORRECTION').
export function appendLog(entry) {
  const l = getLogs();
  const rec = { id: 'BB-' + String(l.length + 1).padStart(6, '0'), ts: new Date().toISOString(), source: 'SIMULATION', ...entry };
  l.push(rec); wr('blackbox', l); return rec;
}
export const getReadings = () => rd('readings', []);
export const addReadings = (rs) => wr('readings', [...getReadings(), ...rs].slice(-6000));
export const getAlerts = () => rd('alerts', []);
export const addAlert = (a) => wr('alerts', [a, ...getAlerts()].slice(0, 200));
export const getEngineState = () => rd('engine', null);
export const saveEngineState = (s) => wr('engine', s);
export const getCitizenReports = () => rd('citizen_reports', { queue: [], active: [] });
export const saveCitizenReports = (data) => wr('citizen_reports', data);

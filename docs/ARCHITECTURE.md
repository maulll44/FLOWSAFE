# Dokumentasi Arsitektur FLOWSAFE

## 1. Gambaran Umum
FLOWSAFE menggunakan arsitektur **layered client-side reactive simulation** berbasis React 18 dengan satu *Single Source of Truth* pada `simulationEngine` yang disinkronkan ke seluruh komponen melalui `SimContext` (`useSyncExternalStore`).

```mermaid
flowchart TD
  UI["Pages: Dashboard, LiveMonitoring, RiskAnalysis, DeviceSimulation, BlackBox, Investigation, DataStructureLab"] --> CTX["SimContext (useSyncExternalStore)"]
  CTX --> SIM["simulationEngine.js (State, Timer, Stack Undo, Queue & LinkedList Reports)"]
  SIM --> RISK["riskEngine.js (Threshold & Pengaruh Hulu→Hilir)"]
  SIM --> DB["databaseService.js (localStorage / Supabase)"]
  UI --> MAP["mapEngine.js (Zone, Settlement, Road Safety, Graph Dijkstra, Tree Hierarki)"]
  MAP --> DATA["mapData.js (Koordinat Peta Fiksi 1000x640)"]
  SIM --> STRUCT["src/structures/ (Stack, Queue, LinkedList)"]
  MAP --> STRUCT
```

## 2. Lapisan Sistem
1. **Presentation Layer (`src/pages/`, `src/components/`)**:
   - Merender snapshot state secara reaktif tanpa menyimpan logika bisnis berat di komponen.
   - Komponen peta [FictionalMap.jsx](file:///c:/Users/ASUS/Downloads/flowsafe-fixed/flowsafe/src/components/map/FictionalMap.jsx) murni berbasis SVG `viewBox 1000×640`.
2. **Engine & Domain Layer (`src/services/`)**:
   - `simulationEngine.js`: Mengelola siklus tick, propagasi banjir bertahap hulu→hilir (`buildPropagationDelays`), anti-flapping 3 tick, undo konfigurasi (`Stack`), dan siklus laporan warga (`Queue` → `LinkedList`).
   - `riskEngine.js`: Evaluasi 3 parameter (tinggi air, curah hujan, laju kenaikan) dan propagasi tingkat risiko berdasarkan `station.order`.
   - `mapEngine.js`: Fungsi murni untuk menghitung risiko zona, status permukiman, keamanan ruas jalan, rute evakuasi terpendek (`Graph.dijkstra`), dan hierarki wilayah (`Tree` + traversal rekursif).
3. **Data Structures Layer (`src/structures/`)**:
   - Implementasi manual `Stack`, `Queue`, `LinkedList`, `Tree`, `Graph`, dan `recursiveTraversal` yang terpisah dari UI dan teruji secara independen.
4. **Persistence Layer (`src/services/databaseService.js`, `supabase/`)**:
   - Menyimpan state engine, readings, alerts, citizen reports, dan **Black Box append-only** (hanya `appendLog`, tanpa `update` atau `delete`).
   - Skema SQL `supabase/migrations/0001_init.sql` menegakkan append-only di PostgreSQL melalui trigger `blackbox_block_mutation`.

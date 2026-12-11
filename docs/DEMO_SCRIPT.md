# Naskah Demo FLOWSAFE (Durasi 5–8 Menit)

## 0:00 – 0:45 | Pembukaan, Masalah, & SDGs
- Perkenalkan **FLOWSAFE** (*"Detect Early. Inform Faster. Save Lives."*) dari Prodi S1 Pendidikan Teknologi Informasi UNESA.
- Jelaskan masalah keterlambatan deteksi banjir hulu→hilir dan tertutupnya jalur evakuasi, serta kaitannya dengan **SDG 11** dan **SDG 13**.
- Tekankan bahwa seluruh sensor, sirene, dan peta SVG bersifat **SIMULASI**.

## 0:45 – 1:45 | Autentikasi & Role (Admin, Petugas, Warga)
- Tunjukkan halaman **Login (`/login`)** melalui Supabase Auth.
- Jelaskan perbedaan akses: **Warga** diarahkan ke `CitizenPage` (informasi publik), **Petugas** ke workspace pemantauan, dan **Admin** memiliki akses penuh termasuk Manajemen Pengguna (`/users`).

## 1:45 – 3:00 | Dashboard — Queue & Linked List Nyata
- Pada **Overview (`/`)**, kirim 2 laporan warga ke **Antrean laporan warga (`Queue` FIFO)** → klik **Proses berikutnya** (`dequeue` ke **Daftar laporan aktif `LinkedList`**) → klik **Selesaikan** (`LinkedList.removeBy`).

## 3:00 – 4:30 | Device Lab & Live Monitoring — Peta, Graph, & Tree
- Di **Device lab (`/simulation`)**, jalankan **Skenario insiden contoh**.
- Pindah ke **Live monitoring (`/monitoring`)**: tunjukkan perubahan status 8 sensor (`S01`–`S08`), zona banjir, sirene, dan rute evakuasi **Graph Dijkstra**.
- Gunakan kotak pencarian pada **Penelusuran Hierarki Wilayah (`Tree` & Rekursif)** (mis. cari `SR02`).

## 4:30 – 5:15 | Flood Risk Analysis — Stack Undo
- Di **Flood risk (`/risk`)**, ubah threshold lalu klik **Undo konfigurasi** (`Stack.pop()`).

## 5:15 – 6:30 | Data Structure Laboratory (`/structures`)
- Tunjukkan eksekusi langsung **Stack**, **Queue**, **Linked List**, **Tree & Rekursif**, dan **Graph** (termasuk simulasi tutup jembatan `N01–N02` pada Dijkstra) beserta tabel Big-O.

## 6:30 – 7:30 | Black Box, Database PostgreSQL, & Pengujian
- Buka **Black Box archive (`/blackbox`)** untuk menunjukkan log *append-only* dan ekspor CSV.
- Tunjukkan sekilas skema `0001_init.sql` & `0002_profiles_and_rls.sql` serta hasil `npm test` dan `npm run build`.

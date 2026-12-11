
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config({ path: '.env.local' });

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error('GAGAL: Konfigurasi Supabase tidak ditemukan.');
  process.exit(1);
}

const supabase = createClient(url, key);

async function testConnection() {
  console.log('Menguji koneksi FLOWSAFE ke Supabase...');

  const { data, error } = await supabase
    .from('regions')
    .select('id')
    .limit(1);

  if (error) {
    console.error('KONEKSI / QUERY GAGAL:', error.message);
    process.exit(1);
  }

  console.log('BERHASIL: Supabase dapat diakses.');
  console.log('Data wilayah terbaca:', data.length, 'baris');
}

testConnection();

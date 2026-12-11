
import { useCallback, useEffect, useState } from 'react';
import {
  Users,
  UserPlus,
  RefreshCw,
  Search,
  ShieldCheck,
  UserRound,
  Phone,
  Mail,
  Lock,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
} from 'lucide-react';

import { supabase } from '../services/supabaseClient';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    role: 'warga',
  });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');

    const { data, error: queryError } = await supabase
      .from('profiles')
      .select('id, full_name, role, phone')
      .order('full_name', { ascending: true });

    if (queryError) {
      setError(queryError.message);
      setUsers([]);
    } else {
      setUsers(data || []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  function updateForm(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleCreate(event) {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (form.password.length < 8) {
      setError('Password harus minimal 8 karakter.');
      return;
    }

    setSubmitting(true);

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke('admin-create-user', {
          body: {
            full_name: form.full_name.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
            password: form.password,
            role: form.role,
          },
        });

      if (functionError) {
        throw new Error(
          functionError.message || 'Gagal menghubungi server.'
        );
      }

      if (!data?.success) {
        throw new Error(data?.error || 'Akun gagal dibuat.');
      }

      setSuccess(
        `Akun ${data.user.email} berhasil dibuat sebagai ${data.user.role}.`
      );

      setForm({
        full_name: '',
        email: '',
        phone: '',
        password: '',
        role: 'warga',
      });

      await loadUsers();
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan.');
    } finally {
      setSubmitting(false);
    }
  }

  const filteredUsers = users.filter((user) => {
    const keyword = search.toLowerCase();

    return (
      (user.full_name || '').toLowerCase().includes(keyword) ||
      (user.phone || '').toLowerCase().includes(keyword) ||
      (user.role || '').toLowerCase().includes(keyword)
    );
  });

  const adminCount = users.filter(
    (user) => user.role === 'admin'
  ).length;

  const staffCount = users.filter(
    (user) => user.role === 'petugas'
  ).length;

  const citizenCount = users.filter(
    (user) => user.role === 'warga'
  ).length;

  return (
    <div className="user-management">
      <div className="user-page-heading">
        <div>
          <div className="user-eyebrow">ADMINISTRATION</div>
          <h1>Manajemen Pengguna</h1>
          <p>
            Kelola akun dan hak akses pengguna FLOWSAFE.
          </p>
        </div>

        <button
          type="button"
          className="user-refresh"
          onClick={loadUsers}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="user-stat-grid">
        <div className="user-stat-card">
          <div className="user-stat-icon">
            <Users size={20} />
          </div>
          <div>
            <span>Total pengguna</span>
            <strong>{users.length}</strong>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon admin">
            <ShieldCheck size={20} />
          </div>
          <div>
            <span>Administrator</span>
            <strong>{adminCount}</strong>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon staff">
            <UserRound size={20} />
          </div>
          <div>
            <span>Petugas</span>
            <strong>{staffCount}</strong>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon citizen">
            <Users size={20} />
          </div>
          <div>
            <span>Warga</span>
            <strong>{citizenCount}</strong>
          </div>
        </div>
      </div>

      <div className="user-management-grid">
        <section className="user-panel">
          <div className="user-panel-heading">
            <div>
              <h2>Tambah Pengguna</h2>
              <p>Buat akun baru melalui administrator.</p>
            </div>
            <UserPlus size={21} />
          </div>

          <form onSubmit={handleCreate}>
            <label htmlFor="user-full-name">Nama lengkap</label>
            <input
              id="user-full-name"
              name="full_name"
              value={form.full_name}
              onChange={updateForm}
              placeholder="Masukkan nama lengkap"
              minLength={2}
              maxLength={100}
              required
            />

            <label htmlFor="user-email">Email</label>
            <div className="user-input-icon">
              <Mail size={16} />
              <input
                id="user-email"
                name="email"
                type="email"
                value={form.email}
                onChange={updateForm}
                placeholder="nama@email.com"
                required
              />
            </div>

            <label htmlFor="user-phone">Nomor telepon</label>
            <div className="user-input-icon">
              <Phone size={16} />
              <input
                id="user-phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={updateForm}
                placeholder="08xxxxxxxxxx"
                maxLength={30}
              />
            </div>

            <label htmlFor="user-password">Password awal</label>
            <div className="user-input-icon">
              <Lock size={16} />
              <input
                id="user-password"
                name="password"
                type="password"
                value={form.password}
                onChange={updateForm}
                placeholder="Minimal 8 karakter"
                minLength={8}
                required
              />
            </div>

            <label htmlFor="user-role">Role pengguna</label>
            <select
              id="user-role"
              name="role"
              value={form.role}
              onChange={updateForm}
              required
            >
              <option value="warga">Warga</option>
              <option value="petugas">Petugas</option>
            </select>

            {error && (
              <div className="user-message error">
                <AlertCircle size={17} />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="user-message success">
                <CheckCircle2 size={17} />
                <span>{success}</span>
              </div>
            )}

            <button
              type="submit"
              className="user-submit"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <LoaderCircle size={17} className="user-spin" />
                  Membuat akun...
                </>
              ) : (
                <>
                  <UserPlus size={17} />
                  Buat akun pengguna
                </>
              )}
            </button>

            <div className="user-form-note">
              Akun hanya dapat dibuat oleh Admin. Role Admin
              tidak tersedia pada formulir ini.
            </div>
          </form>
        </section>

        <section className="user-panel user-list-panel">
          <div className="user-panel-heading">
            <div>
              <h2>Daftar Pengguna</h2>
              <p>Data profil yang terdaftar di FLOWSAFE.</p>
            </div>
            <Users size={21} />
          </div>

          <div className="user-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama, nomor, atau role..."
            />
          </div>

          {loading ? (
            <div className="user-empty">
              <LoaderCircle className="user-spin" size={25} />
              <p>Memuat data pengguna...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="user-empty">
              <Users size={28} />
              <p>
                {users.length === 0
                  ? 'Belum ada data pengguna.'
                  : 'Pengguna tidak ditemukan.'}
              </p>
            </div>
          ) : (
            <div className="user-list">
              {filteredUsers.map((user) => (
                <div className="user-list-item" key={user.id}>
                  <div className="user-list-avatar">
                    {(user.full_name || 'U')
                      .trim()
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="user-list-info">
                    <strong>
                      {user.full_name || 'Tanpa nama'}
                    </strong>
                    <span>
                      {user.phone || 'Nomor telepon belum diisi'}
                    </span>
                  </div>

                  <span
                    className={`user-role-badge ${user.role}`}
                  >
                    {user.role}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="user-list-footer">
            Menampilkan {filteredUsers.length} dari {users.length} pengguna
          </div>
        </section>
      </div>
    </div>
  );
}

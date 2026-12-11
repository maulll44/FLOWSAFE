
import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Waves, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
    const { signIn, user, profile, loading, profileError } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    if (user && !loading && profile) {
        return <Navigate to="/" replace />;
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            const { error: loginError } = await signIn(email, password);

            if (loginError) {
                throw loginError;
            }
        } catch (err) {
            setError(
                err.message === 'Invalid login credentials'
                    ? 'Email atau password tidak sesuai.'
                    : err.message || 'Login gagal. Silakan coba kembali.'
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-brand">
                    <div className="auth-logo">
                        <Waves size={28} />
                    </div>
                    <div>
                        <h1>FLOWSAFE</h1>
                        <p>Flood intelligence system</p>
                    </div>
                </div>

                <div className="auth-heading">
                    <span>WELCOME BACK</span>
                    <h2>Sign in to your workspace</h2>
                    <p>
                        Masuk untuk mengakses sistem pemantauan
                        dan peringatan dini banjir.
                    </p>
                </div>

                {error && (
                    <div className="auth-error" role="alert">
                        {error}
                    </div>
                )}

                {profileError && user && (
                    <div className="auth-error" role="alert">
                        Akun berhasil login, tetapi profil tidak dapat
                        dimuat: {profileError}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <label htmlFor="login-email">Email address</label>
                    <div className="auth-input-wrap">
                        <Mail size={18} />
                        <input
                            id="login-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="nama@email.com"
                            autoComplete="username"
                            required
                        />
                    </div>

                    <label htmlFor="login-password">Password</label>
                    <div className="auth-input-wrap">
                        <LockKeyhole size={18} />
                        <input
                            id="login-password"
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Masukkan password"
                            autoComplete="current-password"
                            required
                        />
                        <button
                            type="button"
                            className="auth-eye"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={submitting || loading}
                    >
                        {submitting ? 'Memproses...' : 'Sign in'}
                    </button>
                </form>

                <div className="auth-note">
                    <LockKeyhole size={15} />
                    <span>
                        Akses akun dikelola oleh administrator FLOWSAFE.
                        Pendaftaran publik tidak tersedia.
                    </span>
                </div>

                <div className="auth-footer">
                    FLOWSAFE · Flood early warning concept
                </div>
            </div>
        </div>
    );
}

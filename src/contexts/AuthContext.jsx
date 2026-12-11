
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from 'react';

import { supabase } from '../services/supabaseClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [session, setSession] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    const [profile, setProfile] = useState(null);
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileError, setProfileError] = useState(null);

    // Memeriksa sesi login dan mendengarkan perubahan autentikasi
    useEffect(() => {
        if (!supabase) {
            setSession(null);
            setAuthLoading(false);
            return;
        }

        let mounted = true;

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, newSession) => {
            if (!mounted) return;

            setSession(newSession);
            setAuthLoading(false);
        });

        async function loadSession() {
            const { data, error } = await supabase.auth.getSession();

            if (!mounted) return;

            if (error) {
                console.error('Gagal memeriksa sesi:', error);
            }

            setSession(data?.session ?? null);
            setAuthLoading(false);
        }

        loadSession();

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, []);

    // Mengambil profil dan role pengguna dari tabel profiles
    const loadProfile = useCallback(async (userId) => {
        const { data, error } = await supabase
            .from('profiles')
            .select('id, full_name, role, phone')
            .eq('id', userId)
            .single();

        if (error) {
            throw error;
        }

        return data;
    }, []);

    useEffect(() => {
        let active = true;

        async function fetchProfile() {
            if (authLoading) return;

            if (!session?.user?.id) {
                setProfile(null);
                setProfileError(null);
                setProfileLoading(false);
                return;
            }

            setProfileLoading(true);
            setProfileError(null);
            setProfile(null);

            try {
                const data = await loadProfile(session.user.id);

                if (active) {
                    setProfile(data);
                }
            } catch (error) {
                console.error('Gagal mengambil profil:', error);

                if (active) {
                    setProfileError(
                        error.message || 'Profil pengguna tidak dapat dimuat.'
                    );
                }
            } finally {
                if (active) {
                    setProfileLoading(false);
                }
            }
        }

        fetchProfile();

        return () => {
            active = false;
        };
    }, [session?.user?.id, authLoading, loadProfile]);

    // Login menggunakan Supabase Auth
    const signIn = async (email, password) => {
        return await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
        });
    };

    // Logout
    const signOut = async () => {
        return await supabase.auth.signOut();
    };

    // Memuat ulang profil jika diperlukan
    const refreshProfile = async () => {
        if (!session?.user?.id) return;

        setProfileLoading(true);
        setProfileError(null);

        try {
            const data = await loadProfile(session.user.id);
            setProfile(data);
            return data;
        } catch (error) {
            setProfileError(error.message);
            throw error;
        } finally {
            setProfileLoading(false);
        }
    };

    const value = {
        session,
        user: session?.user ?? null,
        profile,
        role: profile?.role ?? null,
        loading: authLoading || profileLoading,
        profileError,
        signIn,
        signOut,
        refreshProfile,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            'useAuth harus digunakan di dalam AuthProvider.'
        );
    }

    return context;
}

import { FormEvent, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { Eye, EyeOff, Lock, LogOut, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../lib/firebase';

interface AdminAuthModalProps {
  isOpen: boolean;
  user: User | null;
  isAuthorizedAdmin: boolean;
  isAuthBusy: boolean;
  authError: string;
  onClose: () => void;
  onGoogleSignIn: () => Promise<void>;
  onGoogleSignOut: () => Promise<void>;
  onVerifyPassword: (password: string) => boolean;
}

export function AdminAuthModal({
  isOpen,
  user,
  isAuthorizedAdmin,
  isAuthBusy,
  authError,
  onClose,
  onGoogleSignIn,
  onGoogleSignOut,
  onVerifyPassword,
}: AdminAuthModalProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPassword('');
      setShowPassword(false);
      setErrorMessage('');
      if (user && isAuthorizedAdmin) {
        window.setTimeout(() => {
          inputRef.current?.focus();
        }, 40);
      }
    }
  }, [isOpen, user, isAuthorizedAdmin]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isAuthBusy) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isAuthBusy, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setErrorMessage('Masukkan password admin terlebih dahulu.');
      return;
    }

    const ok = onVerifyPassword(password.trim());
    if (!ok) {
      setErrorMessage('Password salah. Silakan periksa kembali dan coba lagi.');
      inputRef.current?.select();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isAuthBusy) onClose();
      }}
    >
      <div className="animate-modal-enter w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-800 to-teal-700 text-white">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="admin-auth-title" className="text-lg font-bold text-slate-900">
                Masuk Mode Admin
              </h2>
              <p className="text-xs text-slate-500">
                Autentikasi aman untuk memperbarui data real-time
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isAuthBusy}
            onClick={onClose}
            aria-label="Tutup dialog login admin"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Step 1: Verified Google Sign-In */}
        {!user && (
          <div className="mt-5 space-y-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
              Karena data kamar disinkronkan real-time ke seluruh perangkat, silakan verifikasi
              akun Google Admin terlebih dahulu sebelum membuka akses pengeditan.
            </div>

            {authError && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {authError}
              </p>
            )}

            <button
              type="button"
              disabled={isAuthBusy}
              onClick={() => void onGoogleSignIn()}
              className="flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
              {isAuthBusy ? 'Menghubungkan ke Google...' : 'Masuk dengan Google (Admin)'}
            </button>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={isAuthBusy}
                onClick={onClose}
                className="min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {/* Signed in with non-admin Google account */}
        {user && !isAuthorizedAdmin && (
          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
              <div className="text-xs leading-relaxed text-amber-900">
                <p className="font-semibold">Akun ini tidak memiliki hak akses Admin</p>
                <p className="mt-1">
                  Anda masuk sebagai <strong>{user.email}</strong>. Hanya akun admin terdaftar (
                  <span className="font-mono">{BOOTSTRAPPED_ADMIN_EMAIL}</span>) yang dapat mengubah
                  data pasien.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                disabled={isAuthBusy}
                onClick={() => void onGoogleSignOut()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Ganti Akun
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Authorized Google Admin enters PIN/Password */}
        {user && isAuthorizedAdmin && (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-teal-200 bg-teal-50/70 px-3.5 py-2.5 text-xs text-teal-900">
              <div className="flex items-center gap-2 min-w-0">
                <ShieldCheck className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                <span className="truncate">
                  Terverifikasi: <strong>{user.email}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => void onGoogleSignOut()}
                className="shrink-0 font-semibold text-teal-800 underline hover:text-teal-950 cursor-pointer"
              >
                Ganti
              </button>
            </div>

            <div>
              <label
                htmlFor="admin-password-input"
                className="block text-sm font-semibold text-slate-800"
              >
                Password Admin
              </label>
              <div className="relative mt-1.5">
                <input
                  ref={inputRef}
                  id="admin-password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder="Masukkan password admin..."
                  autoComplete="current-password"
                  className={`w-full rounded-lg border bg-white py-2.5 pl-3.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errorMessage
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                      : 'border-slate-300 focus:border-teal-700 focus:ring-teal-700/20'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errorMessage && (
                <p role="alert" className="mt-2 text-xs font-medium text-red-600">
                  {errorMessage}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[40px] rounded-lg bg-gradient-to-r from-teal-700 to-sky-700 px-5 py-2 text-sm font-semibold text-white transition-all hover:from-teal-800 hover:to-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer"
              >
                Aktifkan Mode Admin
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

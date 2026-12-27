import { FormEvent, useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Lock, X } from 'lucide-react';
import { VALIDATION_LIMITS } from '../services/siparapStorage';

interface AdminAuthModalProps {
  isOpen: boolean;
  isVerifying: boolean;
  onClose: () => void;
  onVerifyPassword: (password: string) => Promise<{ ok: boolean; errorMessage?: string }>;
}

export function AdminAuthModal({
  isOpen,
  isVerifying,
  onClose,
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
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 30);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isVerifying) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isVerifying, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isVerifying) return;

    if (!password.trim()) {
      setErrorMessage('Masukkan password admin terlebih dahulu.');
      inputRef.current?.focus();
      return;
    }

    const result = await onVerifyPassword(password.trim());
    if (!result.ok) {
      setErrorMessage(
        result.errorMessage || 'Password salah. Silakan periksa kembali dan coba lagi.'
      );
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
        if (e.target === e.currentTarget && !isVerifying) onClose();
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
                Masukkan password admin untuk mengelola data real-time
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isVerifying}
            onClick={onClose}
            aria-label="Tutup dialog login admin"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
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
                maxLength={VALIDATION_LIMITS.pinMax}
                disabled={isVerifying}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                placeholder="Masukkan password admin..."
                autoComplete="current-password"
                className={`w-full rounded-lg border bg-white py-2.5 pl-3.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:bg-slate-100 ${
                  errorMessage
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-teal-700 focus:ring-teal-700/20'
                }`}
              />
              <button
                type="button"
                disabled={isVerifying}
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
              disabled={isVerifying}
              onClick={onClose}
              className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isVerifying}
              className="min-h-[40px] rounded-lg bg-gradient-to-r from-teal-700 to-sky-700 px-5 py-2 text-sm font-semibold text-white transition-all hover:from-teal-800 hover:to-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60 cursor-pointer"
            >
              {isVerifying ? 'Memverifikasi...' : 'Aktifkan Mode Admin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

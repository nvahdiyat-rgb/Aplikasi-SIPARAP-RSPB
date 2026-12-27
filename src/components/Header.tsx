import { useEffect, useState } from 'react';
import { Building2, Clock, Lock, LogOut, ShieldCheck } from 'lucide-react';
import { formatWitaDateLong, formatWitaTime } from '../utils/dateWita';

interface HeaderProps {
  isAdmin: boolean;
  onOpenAdminModal: () => void;
  onLogoutAdmin: () => void;
}

export function Header({ isAdmin, onOpenAdminModal, onLogoutAdmin }: HeaderProps) {
  const [now, setNow] = useState<Date>(() => new Date());
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const dateText = formatWitaDateLong(now);
  const timeText = formatWitaTime(now);

  return (
    <header className="sticky top-0 z-30 border-b border-white/60 bg-white/65 shadow-[0_4px_24px_rgba(15,23,42,0.06)] backdrop-blur-md">
      <div className="h-[3px] w-full bg-gradient-to-r from-emerald-800 via-amber-400 to-sky-700" />
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Identity */}
        <div className="flex items-center gap-3.5 min-w-0">
          {!logoError ? (
            <div className="flex h-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-amber-300/60 bg-black px-1.5 py-1 shadow-sm sm:h-14">
              <img
                src="./assets/aistudio/LOGO_RSUD_1bae3be6.jpeg"
                alt="Logo RSUD Pambalah Batung"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-full w-auto object-contain"
              />
            </div>
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-emerald-800 text-white sm:h-14 sm:w-14">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="font-display text-xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-900 via-teal-800 to-sky-800 bg-clip-text text-transparent sm:text-2xl leading-tight">
              SIPARAP
            </h1>
            <p className="truncate text-xs font-semibold text-slate-800 sm:text-sm leading-snug">
              Sistem Informasi Pasien Rawat Inap
            </p>
            <p className="truncate text-[11px] italic text-slate-600 sm:text-xs leading-snug">
              Admin By Patriyani,S.Kep.,Ners.,M.Kep
            </p>
          </div>
        </div>

        {/* Zone 2: Real-time Indonesian Date & WITA Time */}
        <div
          className="order-3 flex w-full items-center justify-between border-t border-slate-200/60 pt-2.5 text-xs text-slate-700 sm:order-2 sm:w-auto sm:justify-center sm:border-t-0 sm:pt-0 sm:text-sm"
          aria-live="polite"
        >
          <div className="flex items-center gap-2 rounded-lg bg-white/60 px-3 py-1.5 ring-1 ring-slate-900/5">
            <Clock className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span className="font-semibold text-slate-800">{dateText}</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="font-mono font-semibold text-emerald-900 tabular-nums">
              {timeText}
            </span>
          </div>
        </div>

        {/* Zone 3: Admin Access Action (Subtle & Unobtrusive) */}
        <div className="order-2 flex items-center gap-2.5 shrink-0 sm:order-3">
          {isAdmin ? (
            <div className="flex items-center gap-2.5">
              <span className="hidden items-center gap-1.5 text-xs font-medium text-teal-700 md:inline-flex whitespace-nowrap">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Admin Aktif
              </span>
              <button
                type="button"
                onClick={onLogoutAdmin}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                Keluar Mode Admin
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAdminModal}
              title="Masuk Mode Admin"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-transparent bg-transparent px-2.5 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:border-slate-200 hover:bg-slate-100/80 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              Mode Admin
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

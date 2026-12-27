import { ArrowRight, BedDouble, Clock, Users } from 'lucide-react';
import { FLOORS, isRoomOccupied } from '../services/siparapStorage';
import { FloorKey, FloorUpdatedMap, RoomRecord } from '../types/siparap';
import { formatWitaTimestamp } from '../utils/dateWita';
import { getOccupancyBarColor, getOccupancyPercent } from '../utils/occupancy';

interface PublicDashboardProps {
  rooms: RoomRecord[];
  floorLastUpdated: FloorUpdatedMap;
  isLoading: boolean;
  onSelectFloorDetail: (floor: FloorKey) => void;
}

const FLOOR_CARD_STYLES: Record<
  FloorKey,
  {
    headerGradient: string;
    ringAccent: string;
    occupiedText: string;
  }
> = {
  'lantai-1': {
    headerGradient: 'from-emerald-900 via-teal-800 to-teal-700',
    ringAccent: 'ring-emerald-900/10 hover:ring-emerald-700/30',
    occupiedText: 'text-emerald-800',
  },
  'lantai-2': {
    headerGradient: 'from-slate-900 via-sky-900 to-cyan-800',
    ringAccent: 'ring-sky-900/10 hover:ring-sky-700/30',
    occupiedText: 'text-sky-800',
  },
  'lantai-3': {
    headerGradient: 'from-slate-900 via-indigo-900 to-blue-800',
    ringAccent: 'ring-indigo-900/10 hover:ring-indigo-700/30',
    occupiedText: 'text-indigo-800',
  },
  nifas: {
    headerGradient: 'from-rose-950 via-rose-800 to-pink-700',
    ringAccent: 'ring-rose-900/10 hover:ring-rose-700/30',
    occupiedText: 'text-rose-800',
  },
};

export function PublicDashboard({
  rooms,
  floorLastUpdated,
  isLoading,
  onSelectFloorDetail,
}: PublicDashboardProps) {
  const totalRooms = rooms.length;
  const totalOccupied = rooms.filter(isRoomOccupied).length;
  const totalEmpty = totalRooms - totalOccupied;
  const totalPct = getOccupancyPercent(totalOccupied, totalRooms);

  // Latest update across all floors
  const latestUpdateIso = FLOORS.map((f) => floorLastUpdated[f.key])
    .filter(Boolean)
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0];

  if (isLoading) {
    return (
      <section aria-label="Memuat Dashboard Publik" className="space-y-6" aria-busy="true">
        <div className="h-40 animate-pulse rounded-2xl border border-white/80 bg-white/75 backdrop-blur-md" />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-72 animate-pulse rounded-2xl border border-white/80 bg-white/75 backdrop-blur-md"
            />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Dashboard Informasi Keterisian Tempat Tidur" className="space-y-6">
      {/* Grand Summary Hero Strip */}
      <div className="overflow-hidden rounded-2xl border border-amber-300/40 bg-gradient-to-br from-slate-950/92 via-emerald-950/92 to-sky-950/92 p-6 text-white shadow-[0_14px_38px_rgba(15,23,42,0.22)] backdrop-blur-md sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              Ringkasan Keterisian Rawat Inap
            </h2>
            <p className="mt-1 text-sm text-emerald-100/90 sm:text-base">
              Informasi real-time pasien terisi dan tempat tidur kosong seluruh lantai
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-amber-200 tabular-nums sm:text-sm shrink-0">
            <Clock className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
            <span>
              Update terakhir:{' '}
              <strong className="font-semibold text-white">
                {formatWitaTimestamp(latestUpdateIso)}
              </strong>
            </span>
          </div>
        </div>

        {/* 3 Large KPI Totals */}
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-200">
              <Users className="h-4 w-4" aria-hidden="true" />
              <span>Total Pasien Terisi</span>
            </div>
            <p className="font-display mt-1.5 text-5xl font-extrabold tracking-tight text-white tabular-nums sm:text-6xl">
              {totalOccupied}
            </p>
          </div>

          <div className="sm:border-l sm:border-white/15 sm:pl-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-sky-200">
              <BedDouble className="h-4 w-4" aria-hidden="true" />
              <span>Total Tempat Tidur Kosong</span>
            </div>
            <p className="font-display mt-1.5 text-5xl font-extrabold tracking-tight text-amber-300 tabular-nums sm:text-6xl">
              {totalEmpty}
            </p>
          </div>

          <div className="sm:border-l sm:border-white/15 sm:pl-6">
            <div className="flex items-baseline justify-between gap-2 text-sm font-semibold text-slate-200">
              <span>Total Kapasitas</span>
              <span className="font-mono text-base text-white tabular-nums">{totalPct}%</span>
            </div>
            <p className="font-display mt-1.5 text-5xl font-extrabold tracking-tight text-white tabular-nums sm:text-6xl">
              {totalRooms}
            </p>
            <div
              className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-black/35 ring-1 ring-white/20"
              aria-hidden="true"
            >
              <div
                className={`h-full rounded-full transition-all ${getOccupancyBarColor(totalPct, true)}`}
                style={{ width: `${totalPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Large Per-Floor Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {FLOORS.map((floor) => {
          const floorRooms = rooms.filter((r) => r.floor === floor.key);
          const occupied = floorRooms.filter(isRoomOccupied).length;
          const empty = floorRooms.length - occupied;
          const pct = getOccupancyPercent(occupied, floorRooms.length);
          const style = FLOOR_CARD_STYLES[floor.key];

          return (
            <button
              key={floor.key}
              type="button"
              onClick={() => onSelectFloorDetail(floor.key)}
              className={`group flex flex-col overflow-hidden rounded-2xl border border-white/85 bg-white/90 text-left shadow-[0_10px_32px_rgba(15,23,42,0.08)] ring-1 backdrop-blur-md transition-all hover:bg-white hover:shadow-[0_14px_40px_rgba(15,23,42,0.14)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer ${style.ringAccent}`}
            >
              {/* Colored Header Band */}
              <div
                className={`flex w-full items-center justify-between gap-4 bg-gradient-to-r px-6 py-4 text-white sm:px-7 sm:py-5 ${style.headerGradient}`}
              >
                <div className="min-w-0">
                  <h3 className="font-display text-3xl font-extrabold tracking-tight leading-tight sm:text-4xl">
                    {floor.label}
                  </h3>
                  {floor.key === 'nifas' && (
                    <p className="mt-0.5 text-xs font-medium text-white/85 sm:text-sm">
                      {floor.description}
                    </p>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <span className="font-mono text-2xl font-bold tabular-nums sm:text-3xl">
                    {pct}%
                  </span>
                  <p className="text-xs font-medium text-white/80 tabular-nums">
                    dari {floorRooms.length} kamar
                  </p>
                </div>
              </div>

              {/* Giant Occupied / Empty Bed Numbers */}
              <div className="grid w-full grid-cols-2 divide-x divide-slate-200/80 px-2 py-6 sm:py-8">
                <div className="px-4 text-center sm:px-6">
                  <p className="text-xs font-semibold tracking-wide text-slate-500 sm:text-sm">
                    Pasien Terisi
                  </p>
                  <p
                    className={`font-display mt-2 text-6xl font-extrabold leading-none tracking-tight tabular-nums sm:text-7xl ${style.occupiedText}`}
                  >
                    {occupied}
                  </p>
                </div>

                <div className="px-4 text-center sm:px-6">
                  <p className="text-xs font-semibold tracking-wide text-slate-500 sm:text-sm">
                    Tempat Tidur Kosong
                  </p>
                  <p className="font-display mt-2 text-6xl font-extrabold leading-none tracking-tight text-slate-800 tabular-nums sm:text-7xl">
                    {empty}
                  </p>
                </div>
              </div>

              {/* Occupancy Progress Bar */}
              <div className="w-full px-6 sm:px-7">
                <div
                  className="h-3 w-full overflow-hidden rounded-full bg-slate-200/90"
                  title={`${pct}% keterisian kamar`}
                  aria-hidden="true"
                >
                  <div
                    className={`h-full rounded-full transition-all ${getOccupancyBarColor(pct, false)}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* Last Updated Footer */}
              <div className="mt-5 flex w-full items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/75 px-6 py-3.5 text-xs text-slate-600 sm:px-7 sm:text-sm">
                <span className="inline-flex items-center gap-1.5 tabular-nums min-w-0 truncate">
                  <Clock className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                  <span className="truncate">
                    Update terakhir:{' '}
                    <strong className="font-semibold text-slate-900">
                      {formatWitaTimestamp(floorLastUpdated[floor.key])}
                    </strong>
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-teal-700 shrink-0 whitespace-nowrap group-hover:translate-x-0.5 transition-transform">
                  Lihat kamar
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Clean Unboxed Color Indicator Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-xl border border-white/75 bg-white/80 px-5 py-3 text-xs font-medium text-slate-700 backdrop-blur-md">
        <span className="font-semibold text-slate-900">Indikator Keterisian:</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-6 rounded-full bg-purple-600" aria-hidden="true" />
          &lt; 50% (Ungu)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-6 rounded-full bg-blue-600" aria-hidden="true" />
          50% – 80% (Biru)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-6 rounded-full bg-yellow-500" aria-hidden="true" />
          81% – 90% (Kuning)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-6 rounded-full bg-red-600" aria-hidden="true" />
          &gt; 90% (Merah)
        </span>
      </div>
    </section>
  );
}

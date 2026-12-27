import { Building, Clock } from 'lucide-react';
import { FLOORS, isRoomOccupied } from '../services/siparapStorage';
import { FloorKey, FloorUpdatedMap, RoomRecord } from '../types/siparap';
import { formatWitaTimestamp } from '../utils/dateWita';

interface FloorTabsProps {
  activeFloor: FloorKey;
  onSelectFloor: (floor: FloorKey) => void;
  rooms: RoomRecord[];
  floorLastUpdated: FloorUpdatedMap;
}

const FLOOR_GRADIENTS: Record<
  FloorKey,
  {
    activeCard: string;
    activeAccentText: string;
    inactiveHover: string;
    summaryGradient: string;
  }
> = {
  'lantai-1': {
    activeCard:
      'border-amber-300/60 bg-gradient-to-br from-emerald-900 via-teal-800 to-teal-700 text-white shadow-[0_10px_28px_rgba(6,78,59,0.28)] ring-1 ring-amber-300/40',
    activeAccentText: 'text-emerald-100',
    inactiveHover: 'hover:border-teal-300/80 hover:bg-white/95',
    summaryGradient: 'from-white/85 via-white/85 to-emerald-50/80',
  },
  'lantai-2': {
    activeCard:
      'border-amber-300/60 bg-gradient-to-br from-slate-900 via-sky-900 to-cyan-800 text-white shadow-[0_10px_28px_rgba(12,74,110,0.28)] ring-1 ring-amber-300/40',
    activeAccentText: 'text-sky-100',
    inactiveHover: 'hover:border-sky-300/80 hover:bg-white/95',
    summaryGradient: 'from-white/85 via-white/85 to-sky-50/80',
  },
  'lantai-3': {
    activeCard:
      'border-amber-300/60 bg-gradient-to-br from-slate-900 via-indigo-900 to-blue-800 text-white shadow-[0_10px_28px_rgba(30,58,138,0.28)] ring-1 ring-amber-300/40',
    activeAccentText: 'text-blue-100',
    inactiveHover: 'hover:border-indigo-300/80 hover:bg-white/95',
    summaryGradient: 'from-white/85 via-white/85 to-indigo-50/80',
  },
  nifas: {
    activeCard:
      'border-amber-300/60 bg-gradient-to-br from-rose-950 via-rose-800 to-pink-700 text-white shadow-[0_10px_28px_rgba(136,19,55,0.28)] ring-1 ring-amber-300/40',
    activeAccentText: 'text-rose-100',
    inactiveHover: 'hover:border-rose-300/80 hover:bg-white/95',
    summaryGradient: 'from-white/85 via-white/85 to-rose-50/80',
  },
};

function getOccupancyBarColor(pct: number, isSelected: boolean): string {
  if (pct < 50) {
    return isSelected ? 'bg-purple-400' : 'bg-purple-600';
  }
  if (pct <= 80) {
    return isSelected ? 'bg-blue-400' : 'bg-blue-600';
  }
  if (pct <= 90) {
    return isSelected ? 'bg-yellow-300' : 'bg-yellow-500';
  }
  return isSelected ? 'bg-red-400' : 'bg-red-600';
}

export function FloorTabs({
  activeFloor,
  onSelectFloor,
  rooms,
  floorLastUpdated,
}: FloorTabsProps) {
  const activeFloorInfo = FLOORS.find((f) => f.key === activeFloor) ?? FLOORS[0];
  const activeFloorRooms = rooms.filter((r) => r.floor === activeFloor);
  const occupiedCount = activeFloorRooms.filter(isRoomOccupied).length;
  const emptyCount = activeFloorRooms.length - occupiedCount;
  const activeTheme = FLOOR_GRADIENTS[activeFloor];

  return (
    <section aria-label="Navigasi Lantai dan Ruangan" className="space-y-4">
      {/* Segmented Floor Tabs */}
      <div
        role="tablist"
        aria-label="Kategori Ruangan Rawat Inap"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {FLOORS.map((floor) => {
          const floorRooms = rooms.filter((r) => r.floor === floor.key);
          const occupied = floorRooms.filter(isRoomOccupied).length;
          const total = floorRooms.length;
          const pct = total > 0 ? Math.round((occupied / total) * 100) : 0;
          const isSelected = activeFloor === floor.key;
          const theme = FLOOR_GRADIENTS[floor.key];

          return (
            <button
              key={floor.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectFloor(floor.key)}
              className={`group flex flex-col justify-between rounded-xl border px-4 py-4 text-left backdrop-blur-md transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 cursor-pointer sm:px-5 ${
                isSelected
                  ? theme.activeCard
                  : `border-white/80 bg-white/80 text-slate-900 shadow-[0_4px_20px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/5 ${theme.inactiveHover}`
              }`}
            >
              <div className="flex w-full flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                <span className="font-display text-xl font-extrabold tracking-tight leading-tight whitespace-nowrap sm:text-2xl">
                  {floor.label}
                </span>
                <span
                  className={`font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                    isSelected ? theme.activeAccentText : 'text-slate-600'
                  }`}
                >
                  {occupied}/{total} terisi
                </span>
              </div>

              {floor.key === 'nifas' && (
                <p
                  className={`mt-1 text-xs line-clamp-1 ${
                    isSelected ? theme.activeAccentText : 'text-slate-500'
                  }`}
                >
                  {floor.description}
                </p>
              )}

              {/* Visual Occupancy Progress Bar */}
              <div
                className={`mt-2.5 h-2 w-full overflow-hidden rounded-full ${
                  isSelected ? 'bg-black/25 ring-1 ring-white/20' : 'bg-slate-200/90'
                }`}
                title={`${pct}% keterisian kamar`}
                aria-hidden="true"
              >
                <div
                  className={`h-full rounded-full transition-all ${getOccupancyBarColor(pct, isSelected)}`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <span
                className={`mt-2 text-[11px] tabular-nums line-clamp-1 ${
                  isSelected ? theme.activeAccentText : 'text-slate-500'
                }`}
              >
                Update: {formatWitaTimestamp(floorLastUpdated[floor.key])}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Floor Summary & Last Updated Bar */}
      <div
        className={`flex flex-col justify-between gap-3 rounded-xl border border-white/80 bg-gradient-to-r ${activeTheme.summaryGradient} px-5 py-4 shadow-[0_8px_28px_rgba(15,23,42,0.07)] ring-1 ring-slate-900/5 backdrop-blur-md sm:flex-row sm:items-center`}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <Building className="h-6 w-6 shrink-0 text-teal-700" aria-hidden="true" />
            <h2 className="font-display text-2xl font-extrabold tracking-tight leading-tight text-slate-900 sm:text-3xl">
              {activeFloorInfo.label}
            </h2>
            {activeFloorInfo.key === 'nifas' && (
              <>
                <span aria-hidden="true" className="text-slate-300 hidden sm:inline">
                  ·
                </span>
                <p className="text-sm font-medium text-slate-600">{activeFloorInfo.description}</p>
              </>
            )}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 tabular-nums sm:text-sm">
            <span>
              Total Kamar:{' '}
              <strong className="font-semibold text-slate-900">{activeFloorRooms.length}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              Terisi: <strong className="font-semibold text-teal-700">{occupiedCount}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              Kamar Kosong:{' '}
              <strong className="font-semibold text-slate-800">{emptyCount}</strong>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-600 sm:text-right shrink-0">
          <Clock className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
          <span className="tabular-nums">
            Terakhir diperbarui:{' '}
            <strong className="font-semibold text-slate-900">
              {formatWitaTimestamp(floorLastUpdated[activeFloor])}
            </strong>
          </span>
        </div>
      </div>
    </section>
  );
}

import {
  BedDouble,
  Clock,
  MapPin,
  Pencil,
  Stethoscope,
  Trash2,
  UserCheck,
  UserMinus,
  UserPlus,
} from 'lucide-react';
import { getFloorLabel, isRoomOccupied } from '../services/siparapStorage';
import { RoomRecord } from '../types/siparap';
import { formatWitaTimestamp } from '../utils/dateWita';

interface RoomCardProps {
  room: RoomRecord;
  isAdmin: boolean;
  showFloorName?: boolean;
  onEdit: (room: RoomRecord) => void;
  onEmptyRoom: (room: RoomRecord) => void;
  onDeleteRoom: (room: RoomRecord) => void;
}

export function RoomCard({
  room,
  isAdmin,
  showFloorName = false,
  onEdit,
  onEmptyRoom,
  onDeleteRoom,
}: RoomCardProps) {
  const occupied = isRoomOccupied(room);

  return (
    <article
      className={`flex flex-col justify-between overflow-hidden rounded-xl border backdrop-blur-md transition-all ${
        occupied
          ? 'border-white/80 bg-white/88 shadow-[0_8px_28px_rgba(15,23,42,0.07)] ring-1 ring-emerald-900/10 hover:shadow-[0_12px_36px_rgba(6,78,59,0.12)]'
          : 'border-white/75 bg-white/80 shadow-[0_4px_20px_rgba(15,23,42,0.05)] ring-1 ring-slate-900/5 hover:bg-white/90'
      }`}
    >
      <div>
        {/* Card Header Strip: Room Number + Clear Status */}
        <div
          className={`flex items-center justify-between gap-3 border-b px-5 py-3.5 ${
            occupied
              ? 'border-emerald-900/10 bg-gradient-to-r from-emerald-50/90 via-teal-50/70 to-amber-50/45'
              : 'border-slate-200/60 bg-gradient-to-r from-slate-50/90 to-slate-100/70'
          }`}
        >
          <div className="min-w-0">
            {showFloorName && (
              <p className="text-[11px] font-semibold tracking-wide text-teal-700 mb-0.5">
                {getFloorLabel(room.floor)}
              </p>
            )}
            <h3 className="font-display text-xl font-bold tracking-tight text-slate-900 tabular-nums">
              Kamar {room.roomNumber}
            </h3>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 whitespace-nowrap ${
              occupied ? 'text-teal-800' : 'text-slate-500'
            }`}
          >
            {occupied ? (
              <>
                <UserCheck className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                <span>Terisi</span>
              </>
            ) : (
              <>
                <BedDouble className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <span>Tersedia</span>
              </>
            )}
          </div>
        </div>

        {/* Structured Patient Information Columns */}
        {occupied ? (
          <dl className="divide-y divide-slate-100 px-5">
            <div className="py-3.5">
              <dt className="text-[11px] font-semibold tracking-wide text-slate-400">
                Nama Pasien
              </dt>
              <dd className="font-display mt-0.5 text-lg font-bold text-slate-900 leading-snug">
                {room.patientName}
              </dd>
            </div>

            <div className="py-3">
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-slate-400">
                <MapPin className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                Alamat Pasien
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-700 leading-relaxed">
                {room.address || '—'}
              </dd>
            </div>

            <div className="py-3">
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-slate-400">
                <Stethoscope className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                Dokter yang Merawat
              </dt>
              <dd className="mt-1 text-sm font-semibold text-teal-900">
                {room.doctorName || '—'}
              </dd>
            </div>
          </dl>
        ) : (
          <div className="px-5 py-8 text-center">
            <BedDouble className="mx-auto h-7 w-7 text-slate-300" aria-hidden="true" />
            <p className="font-display mt-2 text-base font-semibold text-slate-700">
              Kamar Kosong
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Kamar ini siap dan tersedia untuk pasien baru.
            </p>
          </div>
        )}
      </div>

      {/* Footer: Timestamp & Admin Controls */}
      <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
          <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span>Diperbarui: {formatWitaTimestamp(room.updatedAt)}</span>
        </div>

        {isAdmin && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(room)}
              className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-teal-700 to-sky-700 px-3 py-1.5 text-xs font-semibold text-white transition-all hover:from-teal-800 hover:to-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 whitespace-nowrap cursor-pointer"
            >
              {occupied ? (
                <>
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit Pasien
                </>
              ) : (
                <>
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  Isi Pasien
                </>
              )}
            </button>

            {occupied && (
              <button
                type="button"
                onClick={() => onEmptyRoom(room)}
                title="Kosongkan kamar saat pasien pulang"
                className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 whitespace-nowrap cursor-pointer"
              >
                <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                Kosongkan
              </button>
            )}

            <button
              type="button"
              onClick={() => onDeleteRoom(room)}
              title="Hapus kamar"
              aria-label={`Hapus Kamar ${room.roomNumber}`}
              className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Hapus</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

import { BedDouble, Pencil, Stethoscope, Trash2, UserCheck, UserMinus, UserPlus } from 'lucide-react';
import { getFloorLabel, isRoomOccupied } from '../services/siparapStorage';
import { RoomRecord } from '../types/siparap';
import { formatWitaTimestamp } from '../utils/dateWita';

interface RoomTableProps {
  rooms: RoomRecord[];
  isAdmin: boolean;
  showFloorColumn?: boolean;
  onEdit: (room: RoomRecord) => void;
  onEmptyRoom: (room: RoomRecord) => void;
  onDeleteRoom: (room: RoomRecord) => void;
}

export function RoomTable({
  rooms,
  isAdmin,
  showFloorColumn = false,
  onEdit,
  onEmptyRoom,
  onDeleteRoom,
}: RoomTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/80 bg-white/88 shadow-[0_8px_28px_rgba(15,23,42,0.07)] ring-1 ring-slate-900/5 backdrop-blur-md">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-amber-400/40 bg-gradient-to-r from-emerald-950 via-teal-900 to-sky-900 text-xs font-semibold tracking-wide text-white">
              <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                No. Kamar
              </th>
              {showFloorColumn && (
                <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                  Lantai / Ruang
                </th>
              )}
              <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                Status
              </th>
              <th scope="col" className="px-5 py-3.5">
                Nama Pasien
              </th>
              <th scope="col" className="px-5 py-3.5">
                Alamat Pasien
              </th>
              <th scope="col" className="px-5 py-3.5">
                Dokter yang Merawat
              </th>
              <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                Terakhir Diperbarui
              </th>
              {isAdmin && (
                <th scope="col" className="px-5 py-3.5 text-right whitespace-nowrap">
                  Aksi Admin
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rooms.map((room) => {
              const occupied = isRoomOccupied(room);
              return (
                <tr
                  key={room.id}
                  className="odd:bg-white even:bg-teal-50/25 transition-colors hover:bg-sky-50/50"
                >
                  <td className="px-5 py-4 font-display text-base font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {room.roomNumber}
                  </td>
                  {showFloorColumn && (
                    <td className="px-5 py-4 font-medium text-slate-700 whitespace-nowrap">
                      {getFloorLabel(room.floor)}
                    </td>
                  )}
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        occupied ? 'text-teal-800' : 'text-slate-500'
                      }`}
                    >
                      {occupied ? (
                        <>
                          <UserCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
                          Terisi
                        </>
                      ) : (
                        <>
                          <BedDouble className="h-4 w-4 text-slate-400" aria-hidden="true" />
                          Tersedia
                        </>
                      )}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-display text-base font-bold text-slate-900">
                    {occupied ? (
                      room.patientName
                    ) : (
                      <span className="font-sans text-sm font-normal text-slate-400">
                        Kamar kosong
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-700 max-w-xs leading-relaxed">
                    {occupied ? room.address || '—' : '—'}
                  </td>
                  <td className="px-5 py-4 text-sm font-semibold text-teal-900">
                    {occupied ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Stethoscope className="h-3.5 w-3.5 shrink-0 text-teal-600" aria-hidden="true" />
                        <span>{room.doctorName || '—'}</span>
                      </span>
                    ) : (
                      <span className="font-normal text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    {formatWitaTimestamp(room.updatedAt)}
                  </td>
                  {isAdmin && (
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEdit(room)}
                          className="inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-teal-700 to-sky-700 px-2.5 py-1.5 text-xs font-semibold text-white transition-all hover:from-teal-800 hover:to-sky-800 cursor-pointer"
                        >
                          {occupied ? (
                            <>
                              <Pencil className="h-3 w-3" aria-hidden="true" />
                              Edit
                            </>
                          ) : (
                            <>
                              <UserPlus className="h-3 w-3" aria-hidden="true" />
                              Isi
                            </>
                          )}
                        </button>
                        {occupied && (
                          <button
                            type="button"
                            onClick={() => onEmptyRoom(room)}
                            className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 cursor-pointer"
                          >
                            <UserMinus className="h-3 w-3" aria-hidden="true" />
                            Kosongkan
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteRoom(room)}
                          aria-label={`Hapus Kamar ${room.roomNumber}`}
                          className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          Hapus
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

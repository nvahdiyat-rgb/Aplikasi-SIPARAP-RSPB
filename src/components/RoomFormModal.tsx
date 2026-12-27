import { FormEvent, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { FLOORS, VALIDATION_LIMITS } from '../services/siparapStorage';
import { FloorKey, RoomRecord } from '../types/siparap';

export interface RoomFormPayload {
  floor: FloorKey;
  roomNumber: string;
  patientName: string;
  address: string;
  doctorName: string;
}

interface RoomFormModalProps {
  isOpen: boolean;
  mode: 'create-room' | 'edit-patient';
  defaultFloor: FloorKey;
  editingRoom: RoomRecord | null;
  existingRooms: RoomRecord[];
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (payload: RoomFormPayload) => Promise<void>;
}

export function RoomFormModal({
  isOpen,
  mode,
  defaultFloor,
  editingRoom,
  existingRooms,
  isSaving,
  onClose,
  onSubmit,
}: RoomFormModalProps) {
  const [floor, setFloor] = useState<FloorKey>(defaultFloor);
  const [roomNumber, setRoomNumber] = useState('');
  const [patientName, setPatientName] = useState('');
  const [address, setAddress] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [error, setError] = useState('');

  const roomInputRef = useRef<HTMLInputElement>(null);
  const patientInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (mode === 'edit-patient' && editingRoom) {
      setFloor(editingRoom.floor);
      setRoomNumber(editingRoom.roomNumber);
      setPatientName(editingRoom.patientName);
      setAddress(editingRoom.address);
      setDoctorName(editingRoom.doctorName);
      setError('');
      window.setTimeout(() => patientInputRef.current?.focus(), 30);
    } else {
      setFloor(defaultFloor);
      setRoomNumber('');
      setPatientName('');
      setAddress('');
      setDoctorName('');
      setError('');
      window.setTimeout(() => roomInputRef.current?.focus(), 30);
    }
  }, [isOpen, mode, defaultFloor, editingRoom]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    const cleanRoomNumber = roomNumber.trim();
    const cleanPatient = patientName.trim();
    const cleanAddress = address.trim();
    const cleanDoctor = doctorName.trim();

    if (!cleanRoomNumber) {
      setError('Nomor kamar wajib diisi.');
      roomInputRef.current?.focus();
      return;
    }

    if (cleanRoomNumber.length > VALIDATION_LIMITS.roomNumberMax) {
      setError(`Nomor kamar maksimal ${VALIDATION_LIMITS.roomNumberMax} karakter.`);
      roomInputRef.current?.focus();
      return;
    }

    const isDuplicateRoom = existingRooms.some(
      (r) =>
        r.floor === floor &&
        r.roomNumber.toLowerCase() === cleanRoomNumber.toLowerCase() &&
        r.id !== editingRoom?.id
    );

    if (isDuplicateRoom) {
      setError(`Nomor kamar "${cleanRoomNumber}" sudah terdaftar di kategori ini.`);
      roomInputRef.current?.focus();
      return;
    }

    if ((cleanAddress || cleanDoctor) && !cleanPatient) {
      setError('Nama pasien wajib diisi jika mengisi alamat atau dokter.');
      patientInputRef.current?.focus();
      return;
    }

    if (cleanPatient.length > VALIDATION_LIMITS.patientNameMax) {
      setError(`Nama pasien maksimal ${VALIDATION_LIMITS.patientNameMax} karakter.`);
      patientInputRef.current?.focus();
      return;
    }

    if (cleanAddress.length > VALIDATION_LIMITS.addressMax) {
      setError(`Alamat pasien maksimal ${VALIDATION_LIMITS.addressMax} karakter.`);
      return;
    }

    if (cleanDoctor.length > VALIDATION_LIMITS.doctorNameMax) {
      setError(`Nama dokter maksimal ${VALIDATION_LIMITS.doctorNameMax} karakter.`);
      return;
    }

    await onSubmit({
      floor,
      roomNumber: cleanRoomNumber,
      patientName: cleanPatient,
      address: cleanPatient ? cleanAddress : '',
      doctorName: cleanPatient ? cleanDoctor : '',
    });
  };

  const title =
    mode === 'create-room'
      ? 'Tambah Nomor Kamar Baru'
      : `Data Pasien — Kamar ${editingRoom?.roomNumber ?? ''}`;

  const subtitle =
    mode === 'create-room'
      ? 'Kamar baru akan langsung tampil real-time di semua layar.'
      : 'Perubahan akan langsung tersinkron ke semua pengunjung.';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving) onClose();
      }}
    >
      <div className="animate-modal-enter w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 id="room-form-title" className="text-lg font-bold text-slate-900">
              {title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Tutup form kamar"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="room-floor-select"
                className="block text-xs font-semibold text-slate-700"
              >
                Lantai / Kategori Ruangan
              </label>
              <select
                id="room-floor-select"
                value={floor}
                disabled={mode === 'edit-patient' || isSaving}
                onChange={(e) => {
                  setFloor(e.target.value as FloorKey);
                  if (error) setError('');
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 disabled:bg-slate-100 disabled:text-slate-600"
              >
                {FLOORS.map((f) => (
                  <option key={f.key} value={f.key}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="room-number-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Nomor Kamar <span className="text-red-600">*</span>
              </label>
              <input
                ref={roomInputRef}
                id="room-number-input"
                type="text"
                maxLength={VALIDATION_LIMITS.roomNumberMax}
                disabled={isSaving}
                value={roomNumber}
                onChange={(e) => {
                  setRoomNumber(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Contoh: 105 atau Nifas 04"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 disabled:bg-slate-100"
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-slate-700">
              Informasi Pasien{' '}
              {mode === 'create-room' && (
                <span className="font-normal text-slate-500">
                  (opsional — kosongkan jika kamar belum terisi)
                </span>
              )}
            </p>

            <div className="mt-3 space-y-3.5">
              <div>
                <label
                  htmlFor="patient-name-input"
                  className="block text-xs font-medium text-slate-700"
                >
                  Nama Pasien
                </label>
                <input
                  ref={patientInputRef}
                  id="patient-name-input"
                  type="text"
                  maxLength={VALIDATION_LIMITS.patientNameMax}
                  disabled={isSaving}
                  value={patientName}
                  onChange={(e) => {
                    setPatientName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Nama lengkap pasien"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 disabled:bg-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="patient-address-input"
                  className="block text-xs font-medium text-slate-700"
                >
                  Alamat Pasien
                </label>
                <textarea
                  id="patient-address-input"
                  rows={2}
                  maxLength={VALIDATION_LIMITS.addressMax}
                  disabled={isSaving}
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Alamat lengkap pasien"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 disabled:bg-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="doctor-name-input"
                  className="block text-xs font-medium text-slate-700"
                >
                  Dokter yang Merawat
                </label>
                <input
                  id="doctor-name-input"
                  type="text"
                  maxLength={VALIDATION_LIMITS.doctorNameMax}
                  disabled={isSaving}
                  value={doctorName}
                  onChange={(e) => {
                    setDoctorName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Contoh: dr. Hendra Wijaya, Sp.PD"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 disabled:bg-slate-100"
                />
              </div>
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-[40px] rounded-lg bg-gradient-to-r from-teal-700 to-sky-700 px-5 py-2 text-sm font-semibold text-white transition-all hover:from-teal-800 hover:to-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60 cursor-pointer"
            >
              {isSaving
                ? 'Menyimpan...'
                : mode === 'create-room'
                  ? 'Simpan Kamar Baru'
                  : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

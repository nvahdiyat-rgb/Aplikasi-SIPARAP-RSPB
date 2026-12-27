import { useCallback, useEffect, useMemo, useState } from 'react';
import { LayoutGrid, Plus, Search, TableProperties, X } from 'lucide-react';
import { AdminAuthModal } from './components/AdminAuthModal';
import { ConfirmModal } from './components/ConfirmModal';
import { FloorTabs } from './components/FloorTabs';
import { Header } from './components/Header';
import { RoomCard } from './components/RoomCard';
import { RoomFormModal, RoomFormPayload } from './components/RoomFormModal';
import { RoomTable } from './components/RoomTable';
import { ToastContainer } from './components/ToastContainer';
import {
  getFloorLabel,
  isRoomOccupied,
  loadAdminSession,
  loadSiparapState,
  saveAdminSession,
  saveSiparapState,
  sortRoomsByNumber,
  syncToRemoteBackend,
} from './services/siparapStorage';
import {
  FloorKey,
  RoomRecord,
  SiparapStoreState,
  StatusFilter,
  ToastMessage,
  ViewMode,
} from './types/siparap';

const ADMIN_PASSWORD = '050126';

export default function App() {
  const [store, setStore] = useState<SiparapStoreState>(() => loadSiparapState());
  const [activeFloor, setActiveFloor] = useState<FloorKey>('lantai-1');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchAllFloors, setSearchAllFloors] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const [isAdmin, setIsAdmin] = useState<boolean>(() => loadAdminSession());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [roomFormState, setRoomFormState] = useState<{
    isOpen: boolean;
    mode: 'create-room' | 'edit-patient';
    editingRoom: RoomRecord | null;
  }>({
    isOpen: false,
    mode: 'create-room',
    editingRoom: null,
  });

  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    action: 'empty' | 'delete' | null;
    room: RoomRecord | null;
  }>({
    isOpen: false,
    action: null,
    room: null,
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const persistStore = useCallback((nextStore: SiparapStoreState) => {
    setStore(nextStore);
    saveSiparapState(nextStore);
    void syncToRemoteBackend(nextStore);
  }, []);

  // Keep storage synced across browser tabs if open simultaneously
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'siparap_inpatient_store_v1') {
        setStore(loadSiparapState());
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleVerifyAdminPassword = (inputPassword: string): boolean => {
    if (inputPassword === ADMIN_PASSWORD) {
      setIsAdmin(true);
      saveAdminSession(true);
      setIsAuthModalOpen(false);
      addToast(
        'success',
        'Mode Admin diaktifkan',
        'Anda kini dapat menambah kamar, memperbarui pasien, atau mengosongkan kamar.'
      );
      return true;
    }

    addToast('error', 'Password salah', 'Akses admin ditolak. Periksa kembali password Anda.');
    return false;
  };

  const handleLogoutAdmin = () => {
    setIsAdmin(false);
    saveAdminSession(false);
    setRoomFormState({ isOpen: false, mode: 'create-room', editingRoom: null });
    setConfirmState({ isOpen: false, action: null, room: null });
    addToast('info', 'Keluar dari Mode Admin', 'Tampilan kembali ke mode baca publik.');
  };

  const handleOpenCreateRoom = () => {
    if (!isAdmin) return;
    setRoomFormState({
      isOpen: true,
      mode: 'create-room',
      editingRoom: null,
    });
  };

  const handleOpenEditRoom = (room: RoomRecord) => {
    if (!isAdmin) return;
    setRoomFormState({
      isOpen: true,
      mode: 'edit-patient',
      editingRoom: room,
    });
  };

  const handleSubmitRoomForm = (payload: RoomFormPayload) => {
    if (!isAdmin) return;
    const nowIso = new Date().toISOString();

    if (roomFormState.mode === 'create-room') {
      const newRoom: RoomRecord = {
        id: `${payload.floor}-${Date.now().toString(36)}`,
        floor: payload.floor,
        roomNumber: payload.roomNumber,
        patientName: payload.patientName,
        address: payload.address,
        doctorName: payload.doctorName,
        updatedAt: nowIso,
      };

      const nextStore: SiparapStoreState = {
        rooms: sortRoomsByNumber([...store.rooms, newRoom]),
        floorLastUpdated: {
          ...store.floorLastUpdated,
          [payload.floor]: nowIso,
        },
      };

      persistStore(nextStore);
      setActiveFloor(payload.floor);
      setRoomFormState({ isOpen: false, mode: 'create-room', editingRoom: null });
      addToast(
        'success',
        `Kamar ${payload.roomNumber} ditambahkan`,
        `Tersimpan di ${getFloorLabel(payload.floor)}.`
      );
      return;
    }

    if (roomFormState.mode === 'edit-patient' && roomFormState.editingRoom) {
      const targetId = roomFormState.editingRoom.id;
      const targetFloor = roomFormState.editingRoom.floor;

      const updatedRooms = store.rooms.map((room) =>
        room.id === targetId
          ? {
              ...room,
              roomNumber: payload.roomNumber,
              patientName: payload.patientName,
              address: payload.address,
              doctorName: payload.doctorName,
              updatedAt: nowIso,
            }
          : room
      );

      const nextStore: SiparapStoreState = {
        rooms: sortRoomsByNumber(updatedRooms),
        floorLastUpdated: {
          ...store.floorLastUpdated,
          [targetFloor]: nowIso,
        },
      };

      persistStore(nextStore);
      setRoomFormState({ isOpen: false, mode: 'create-room', editingRoom: null });
      addToast(
        'success',
        `Data Kamar ${payload.roomNumber} disimpan`,
        payload.patientName
          ? `Pasien: ${payload.patientName}`
          : 'Kamar diperbarui sebagai kamar kosong.'
      );
    }
  };

  const handleRequestEmptyRoom = (room: RoomRecord) => {
    if (!isAdmin) return;
    setConfirmState({
      isOpen: true,
      action: 'empty',
      room,
    });
  };

  const handleRequestDeleteRoom = (room: RoomRecord) => {
    if (!isAdmin) return;
    setConfirmState({
      isOpen: true,
      action: 'delete',
      room,
    });
  };

  const handleConfirmAction = () => {
    if (!isAdmin || !confirmState.room || !confirmState.action) return;
    const targetRoom = confirmState.room;
    const nowIso = new Date().toISOString();

    if (confirmState.action === 'empty') {
      const updatedRooms = store.rooms.map((room) =>
        room.id === targetRoom.id
          ? {
              ...room,
              patientName: '',
              address: '',
              doctorName: '',
              updatedAt: nowIso,
            }
          : room
      );

      const nextStore: SiparapStoreState = {
        rooms: updatedRooms,
        floorLastUpdated: {
          ...store.floorLastUpdated,
          [targetRoom.floor]: nowIso,
        },
      };

      persistStore(nextStore);
      setConfirmState({ isOpen: false, action: null, room: null });
      addToast(
        'success',
        `Kamar ${targetRoom.roomNumber} dikosongkan`,
        'Data pasien telah dibersihkan dan kamar siap digunakan.'
      );
      return;
    }

    if (confirmState.action === 'delete') {
      const updatedRooms = store.rooms.filter((room) => room.id !== targetRoom.id);

      const nextStore: SiparapStoreState = {
        rooms: updatedRooms,
        floorLastUpdated: {
          ...store.floorLastUpdated,
          [targetRoom.floor]: nowIso,
        },
      };

      persistStore(nextStore);
      setConfirmState({ isOpen: false, action: null, room: null });
      addToast(
        'success',
        `Kamar ${targetRoom.roomNumber} dihapus`,
        `Dihapus dari daftar ${getFloorLabel(targetRoom.floor)}.`
      );
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearchingAcrossFloors = searchAllFloors && normalizedQuery.length > 0;

  const filteredRooms = useMemo(() => {
    return store.rooms.filter((room) => {
      if (!isSearchingAcrossFloors && room.floor !== activeFloor) {
        return false;
      }

      const occupied = isRoomOccupied(room);
      if (statusFilter === 'occupied' && !occupied) return false;
      if (statusFilter === 'empty' && occupied) return false;

      if (!normalizedQuery) return true;

      const haystack = [
        room.roomNumber,
        room.patientName,
        room.address,
        room.doctorName,
        getFloorLabel(room.floor),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [store.rooms, isSearchingAcrossFloors, activeFloor, statusFilter, normalizedQuery]);

  return (
    <div className="relative flex min-h-screen flex-col text-slate-900">
      {/* Full-bleed Hospital Building Background visible cleanly to the top */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-slate-200" aria-hidden="true">
        <img
          src="./assets/aistudio/depan_RSUD_87116254.jpeg"
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[center_35%]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/10 via-white/25 to-slate-100/60" />
      </div>

      <Header
        isAdmin={isAdmin}
        onOpenAdminModal={() => setIsAuthModalOpen(true)}
        onLogoutAdmin={handleLogoutAdmin}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Floor Navigation & Last Updated Info */}
        <FloorTabs
          activeFloor={activeFloor}
          onSelectFloor={setActiveFloor}
          rooms={store.rooms}
          floorLastUpdated={store.floorLastUpdated}
        />

        {/* Search, Filter & Admin Add Room Toolbar */}
        <section
          aria-label="Pencarian dan Kontrol Tampilan"
          className="flex flex-col gap-3 rounded-xl border border-white/80 bg-white/85 p-4 shadow-[0_8px_28px_rgba(15,23,42,0.07)] ring-1 ring-slate-900/5 backdrop-blur-md lg:flex-row lg:items-center lg:justify-between"
        >
          {/* Search Input & Cross-Floor Option */}
          <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama pasien, alamat, atau nomor kamar..."
                aria-label="Cari nama pasien, alamat, atau nomor kamar"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Bersihkan pencarian"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 select-none cursor-pointer whitespace-nowrap">
              <input
                type="checkbox"
                checked={searchAllFloors}
                onChange={(e) => setSearchAllFloors(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
              />
              Cari di semua lantai
            </label>
          </div>

          {/* Filter, View Switcher, and Admin Add Action */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Status Filter */}
            <div
              role="group"
              aria-label="Filter status kamar"
              className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1"
            >
              {(
                [
                  { key: 'all', label: 'Semua' },
                  { key: 'occupied', label: 'Terisi' },
                  { key: 'empty', label: 'Kosong' },
                ] as const
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setStatusFilter(item.key)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    statusFilter === item.key
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Grid / Table View Toggle */}
            <div
              role="group"
              aria-label="Mode tampilan"
              className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Tampilan Kartu"
                aria-pressed={viewMode === 'grid'}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                Kartu
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Tampilan Tabel"
                aria-pressed={viewMode === 'table'}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <TableProperties className="h-3.5 w-3.5" aria-hidden="true" />
                Tabel
              </button>
            </div>

            {/* Admin-Only Add Room Button */}
            {isAdmin && (
              <button
                type="button"
                onClick={handleOpenCreateRoom}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-gradient-to-r from-teal-700 to-sky-700 px-4 py-2 text-xs font-semibold text-white transition-all hover:from-teal-800 hover:to-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Tambah Kamar
              </button>
            )}
          </div>
        </section>

        {/* Search Scope Indicator */}
        {isSearchingAcrossFloors && (
          <div className="flex items-center justify-between text-xs text-slate-600 px-1">
            <span>
              Menampilkan hasil pencarian <strong className="text-slate-900">"{searchQuery}"</strong>{' '}
              di seluruh lantai ({filteredRooms.length} kamar ditemukan)
            </span>
          </div>
        )}

        {/* Room List (Grid or Table) */}
        <section aria-label="Daftar Kamar Rawat Inap">
          {filteredRooms.length === 0 ? (
            <div className="rounded-xl border border-white/80 bg-white/88 px-6 py-12 text-center shadow-[0_8px_28px_rgba(15,23,42,0.07)] ring-1 ring-slate-900/5 backdrop-blur-md">
              <p className="text-base font-semibold text-slate-900">
                Tidak ada kamar yang sesuai
              </p>
              <p className="mt-1.5 text-sm text-slate-500">
                {normalizedQuery || statusFilter !== 'all'
                  ? 'Coba ubah kata kunci pencarian atau filter status kamar.'
                  : `Belum ada nomor kamar terdaftar pada ${getFloorLabel(activeFloor)}.`}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                {(normalizedQuery || statusFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('all');
                    }}
                    className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
                  >
                    Reset Pencarian & Filter
                  </button>
                )}
                {isAdmin && (
                  <button
                    type="button"
                    onClick={handleOpenCreateRoom}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Tambah Kamar di {getFloorLabel(activeFloor)}
                  </button>
                )}
              </div>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredRooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  isAdmin={isAdmin}
                  showFloorName={isSearchingAcrossFloors}
                  onEdit={handleOpenEditRoom}
                  onEmptyRoom={handleRequestEmptyRoom}
                  onDeleteRoom={handleRequestDeleteRoom}
                />
              ))}
            </div>
          ) : (
            <RoomTable
              rooms={filteredRooms}
              isAdmin={isAdmin}
              showFloorColumn={isSearchingAcrossFloors}
              onEdit={handleOpenEditRoom}
              onEmptyRoom={handleRequestEmptyRoom}
              onDeleteRoom={handleRequestDeleteRoom}
            />
          )}
        </section>
      </main>

      <footer className="border-t border-white/60 bg-white/75 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-600 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-medium text-slate-700">
            SIPARAP — Sistem Informasi Pasien Rawat Inap
          </p>
          <p>Zona Waktu: WITA (Waktu Indonesia Tengah) · Mode {isAdmin ? 'Admin' : 'Lihat Publik'}</p>
        </div>
      </footer>

      {/* Luxury Bottom Running Text Banner */}
      <div
        role="region"
        aria-label="Informasi berjalan RSUD Pambalah Batung"
        className="sticky bottom-0 z-20 overflow-hidden border-t border-amber-400/50 bg-gradient-to-r from-slate-950/95 via-emerald-950/95 to-slate-950/95 py-2.5 text-white shadow-[0_-6px_28px_rgba(6,78,59,0.25)] backdrop-blur-md"
      >
        <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          <div className="animate-marquee flex items-center text-xs sm:text-sm">
            {[0, 1, 2, 3].map((idx) => (
              <span
                key={idx}
                aria-hidden={idx > 0}
                className="inline-flex items-center whitespace-pre px-12"
              >
                <span className="font-display font-bold tracking-wider text-amber-300">
                  RSUD Pambalah Batung
                </span>
                <span className="whitespace-pre text-amber-400/70" aria-hidden="true">
                  {'     '}
                </span>
                <span className="font-medium tracking-wide text-slate-100">
                  Kesembuhan Anda Kepuasan Kami
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Modals & Toasts */}
      <AdminAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onVerifyPassword={handleVerifyAdminPassword}
      />

      <RoomFormModal
        isOpen={roomFormState.isOpen}
        mode={roomFormState.mode}
        defaultFloor={activeFloor}
        editingRoom={roomFormState.editingRoom}
        existingRooms={store.rooms}
        onClose={() =>
          setRoomFormState({ isOpen: false, mode: 'create-room', editingRoom: null })
        }
        onSubmit={handleSubmitRoomForm}
      />

      <ConfirmModal
        isOpen={confirmState.isOpen}
        title={
          confirmState.action === 'delete'
            ? `Hapus Kamar ${confirmState.room?.roomNumber ?? ''}?`
            : `Kosongkan Kamar ${confirmState.room?.roomNumber ?? ''}?`
        }
        description={
          confirmState.action === 'delete'
            ? `Kamar ${confirmState.room?.roomNumber ?? ''} akan dihapus permanen dari daftar ${
                confirmState.room ? getFloorLabel(confirmState.room.floor) : ''
              }.`
            : `Data pasien (${confirmState.room?.patientName ?? ''}) akan dihapus dari kamar ini sehingga kamar berstatus kosong.`
        }
        confirmLabel={
          confirmState.action === 'delete' ? 'Ya, Hapus Kamar' : 'Ya, Kosongkan Kamar'
        }
        variant={confirmState.action === 'delete' ? 'danger' : 'warning'}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState({ isOpen: false, action: null, room: null })}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

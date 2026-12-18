import { FloorDefinition, FloorKey, RoomRecord, SiparapStoreState } from '../types/siparap';

export const FLOORS: FloorDefinition[] = [
  {
    key: 'lantai-1',
    label: 'Lantai 1',
    description: 'Ruang Perawatan Umum & Anak',
  },
  {
    key: 'lantai-2',
    label: 'Lantai 2',
    description: 'Ruang Perawatan Penyakit Dalam & Bedah',
  },
  {
    key: 'lantai-3',
    label: 'Lantai 3',
    description: 'Ruang Perawatan Utama & VIP',
  },
  {
    key: 'nifas',
    label: 'Nifas',
    description: 'Ruang Perawatan Ibu & Pasca Persalinan',
  },
];

const STORAGE_KEY = 'siparap_inpatient_store_v1';
const ADMIN_SESSION_KEY = 'siparap_admin_session_v1';

/**
 * Optional endpoint for future REST backend / Google Apps Script (Google Sheets) sync.
 * When integrated, set VITE_SIPARAP_API_URL in environment variables.
 */
export const BACKEND_SYNC_ENDPOINT = import.meta.env.VITE_SIPARAP_API_URL || '';

function createInitialData(): SiparapStoreState {
  const now = new Date();
  const minsAgo = (minutes: number) =>
    new Date(now.getTime() - minutes * 60_000).toISOString();

  const rooms: RoomRecord[] = [
    // Lantai 1
    {
      id: 'l1-101',
      floor: 'lantai-1',
      roomNumber: '101',
      patientName: 'Ahmad Fauzan',
      address: 'Jl. Pangeran Antasari No. 14, Banjarmasin',
      doctorName: 'dr. Hendra Wijaya, Sp.PD',
      updatedAt: minsAgo(25),
    },
    {
      id: 'l1-102',
      floor: 'lantai-1',
      roomNumber: '102',
      patientName: 'Siti Aminah',
      address: 'Jl. Sultan Adam Komp. Mandiri No. 8',
      doctorName: 'dr. Ratna Kusuma, Sp.A',
      updatedAt: minsAgo(48),
    },
    {
      id: 'l1-103',
      floor: 'lantai-1',
      roomNumber: '103',
      patientName: '',
      address: '',
      doctorName: '',
      updatedAt: minsAgo(110),
    },
    {
      id: 'l1-104',
      floor: 'lantai-1',
      roomNumber: '104',
      patientName: 'Muhammad Rizky Pratama',
      address: 'Jl. A. Yani Km. 6,5 Kertak Hanyar',
      doctorName: 'dr. Budi Santoso, Sp.B',
      updatedAt: minsAgo(15),
    },
    // Lantai 2
    {
      id: 'l2-201',
      floor: 'lantai-2',
      roomNumber: '201',
      patientName: 'Hj. Norhayati',
      address: 'Jl. Veteran Gang Kenanga No. 21',
      doctorName: 'dr. Hendra Wijaya, Sp.PD',
      updatedAt: minsAgo(32),
    },
    {
      id: 'l2-202',
      floor: 'lantai-2',
      roomNumber: '202',
      patientName: '',
      address: '',
      doctorName: '',
      updatedAt: minsAgo(90),
    },
    {
      id: 'l2-203',
      floor: 'lantai-2',
      roomNumber: '203',
      patientName: 'Darmawan Saputra',
      address: 'Jl. Brigjen H. Hasan Basri Kayu Tangi',
      doctorName: 'dr. Arif Rahman, Sp.JP',
      updatedAt: minsAgo(18),
    },
    {
      id: 'l2-204',
      floor: 'lantai-2',
      roomNumber: '204',
      patientName: 'Mardiana Lestari',
      address: 'Jl. Pramuka Komp. Melati Indah No. 3',
      doctorName: 'dr. Budi Santoso, Sp.B',
      updatedAt: minsAgo(64),
    },
    // Lantai 3
    {
      id: 'l3-301',
      floor: 'lantai-3',
      roomNumber: '301',
      patientName: 'H. Syamsuddin Noor',
      address: 'Jl. Lambung Mangkurat No. 42',
      doctorName: 'dr. Arif Rahman, Sp.JP',
      updatedAt: minsAgo(12),
    },
    {
      id: 'l3-302',
      floor: 'lantai-3',
      roomNumber: '302',
      patientName: 'Clarissa Putri Anggraini',
      address: 'Jl. Gatot Subroto Timur No. 19',
      doctorName: 'dr. Maya Puspita, Sp.S',
      updatedAt: minsAgo(40),
    },
    {
      id: 'l3-303',
      floor: 'lantai-3',
      roomNumber: '303',
      patientName: '',
      address: '',
      doctorName: '',
      updatedAt: minsAgo(135),
    },
    // Nifas
    {
      id: 'nf-01',
      floor: 'nifas',
      roomNumber: 'Nifas 01',
      patientName: 'Nurul Hidayah',
      address: 'Jl. Banua Anyar RT 04 No. 11',
      doctorName: 'dr. Dewi Kartika, Sp.OG',
      updatedAt: minsAgo(20),
    },
    {
      id: 'nf-02',
      floor: 'nifas',
      roomNumber: 'Nifas 02',
      patientName: 'Rina Marlina',
      address: 'Jl. Sungai Andai Blok C No. 7',
      doctorName: 'dr. Dewi Kartika, Sp.OG',
      updatedAt: minsAgo(55),
    },
    {
      id: 'nf-03',
      floor: 'nifas',
      roomNumber: 'Nifas 03',
      patientName: '',
      address: '',
      doctorName: '',
      updatedAt: minsAgo(80),
    },
  ];

  return {
    rooms,
    floorLastUpdated: {
      'lantai-1': minsAgo(15),
      'lantai-2': minsAgo(18),
      'lantai-3': minsAgo(12),
      nifas: minsAgo(20),
    },
  };
}

export function sortRoomsByNumber(rooms: RoomRecord[]): RoomRecord[] {
  return [...rooms].sort((a, b) =>
    a.roomNumber.localeCompare(b.roomNumber, 'id', { numeric: true, sensitivity: 'base' })
  );
}

export function isRoomOccupied(room: RoomRecord): boolean {
  return room.patientName.trim().length > 0;
}

export function loadSiparapState(): SiparapStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialData();
      saveSiparapState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<SiparapStoreState>;
    if (!parsed || !Array.isArray(parsed.rooms) || !parsed.floorLastUpdated) {
      const fallback = createInitialData();
      saveSiparapState(fallback);
      return fallback;
    }
    return {
      rooms: sortRoomsByNumber(parsed.rooms),
      floorLastUpdated: parsed.floorLastUpdated,
    };
  } catch {
    return createInitialData();
  }
}

export function saveSiparapState(state: SiparapStoreState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota or private browsing safeguard
  }
}

/**
 * Placeholder hook for future Google Sheets / REST backend synchronization.
 * Can be wired to fetch(BACKEND_SYNC_ENDPOINT, { method: 'POST', body: JSON.stringify(state) })
 */
export async function syncToRemoteBackend(_state: SiparapStoreState): Promise<void> {
  if (!BACKEND_SYNC_ENDPOINT) return;
  // Ready for backend / Google Apps Script POST integration
}

export function loadAdminSession(): boolean {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveAdminSession(isAdmin: boolean): void {
  try {
    if (isAdmin) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
    } else {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch {
    // Ignore sessionStorage restrictions
  }
}

export function getFloorLabel(floorKey: FloorKey): string {
  return FLOORS.find((f) => f.key === floorKey)?.label ?? floorKey;
}

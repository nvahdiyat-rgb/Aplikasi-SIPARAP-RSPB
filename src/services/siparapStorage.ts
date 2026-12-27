import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  FloorDefinition,
  FloorKey,
  FloorUpdatedMap,
  RoomRecord,
} from '../types/siparap';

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

// Matches firebase-blueprint.json & firestore.rules verbatim.
export const VALIDATION_LIMITS = {
  roomNumberMax: 30,
  patientNameMax: 120,
  addressMax: 300,
  doctorNameMax: 120,
  pinMax: 32,
} as const;

export const EMPTY_FLOOR_TIMESTAMPS: FloorUpdatedMap = {
  'lantai-1': '',
  'lantai-2': '',
  'lantai-3': '',
  nifas: '',
};

const ADMIN_PIN_SESSION_KEY = 'siparap_admin_pin_v3';

export interface RoomWritePayload {
  floor: FloorKey;
  roomNumber: string;
  patientName: string;
  address: string;
  doctorName: string;
}

function isFloorKey(value: unknown): value is FloorKey {
  return (
    value === 'lantai-1' ||
    value === 'lantai-2' ||
    value === 'lantai-3' ||
    value === 'nifas'
  );
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return '';
}

function sanitizeRoomPayload(payload: RoomWritePayload): {
  floor: FloorKey;
  roomNumber: string;
  patientName: string;
  address: string;
  doctorName: string;
} {
  const cleanPatient = payload.patientName.trim().slice(0, VALIDATION_LIMITS.patientNameMax);
  const cleanRoomNumber = payload.roomNumber.trim().slice(0, VALIDATION_LIMITS.roomNumberMax);
  return {
    floor: payload.floor,
    roomNumber: cleanRoomNumber,
    patientName: cleanPatient,
    address: cleanPatient ? payload.address.trim().slice(0, VALIDATION_LIMITS.addressMax) : '',
    doctorName: cleanPatient
      ? payload.doctorName.trim().slice(0, VALIDATION_LIMITS.doctorNameMax)
      : '',
  };
}

function generateRoomId(floor: FloorKey): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${floor}-${Date.now().toString(36)}-${randomPart}`;
}

export function sortRoomsByNumber(rooms: RoomRecord[]): RoomRecord[] {
  return [...rooms].sort((a, b) =>
    a.roomNumber.localeCompare(b.roomNumber, 'id', { numeric: true, sensitivity: 'base' })
  );
}

export function isRoomOccupied(room: RoomRecord): boolean {
  return room.patientName.trim().length > 0;
}

export function getFloorLabel(floorKey: FloorKey): string {
  return FLOORS.find((f) => f.key === floorKey)?.label ?? floorKey;
}

export function subscribeToRooms(
  onData: (rooms: RoomRecord[]) => void,
  onError: (err: unknown) => void
): () => void {
  const roomsPath = 'rooms';
  const roomsQuery = query(collection(db, roomsPath), limit(200));

  return onSnapshot(
    roomsQuery,
    (snapshot) => {
      const nextRooms: RoomRecord[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (!isFloorKey(data.floor)) return;
        nextRooms.push({
          id: docSnap.id,
          floor: data.floor,
          roomNumber: typeof data.roomNumber === 'string' ? data.roomNumber : '',
          patientName: typeof data.patientName === 'string' ? data.patientName : '',
          address: typeof data.address === 'string' ? data.address : '',
          doctorName: typeof data.doctorName === 'string' ? data.doctorName : '',
          updatedAt: timestampToIso(data.updatedAt),
        });
      });
      onData(sortRoomsByNumber(nextRooms));
    },
    (error) => {
      onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, roomsPath);
      } catch {
        // Error already logged with structured JSON context
      }
    }
  );
}

export function subscribeToFloors(
  onData: (floorMap: FloorUpdatedMap) => void,
  onError: (err: unknown) => void
): () => void {
  const floorsPath = 'floors';
  const floorsQuery = query(collection(db, floorsPath), limit(10));

  return onSnapshot(
    floorsQuery,
    (snapshot) => {
      const nextMap: FloorUpdatedMap = { ...EMPTY_FLOOR_TIMESTAMPS };
      snapshot.forEach((docSnap) => {
        if (isFloorKey(docSnap.id)) {
          const data = docSnap.data();
          nextMap[docSnap.id] = timestampToIso(data.updatedAt);
        }
      });
      onData(nextMap);
    },
    (error) => {
      onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, floorsPath);
      } catch {
        // Error already logged with structured JSON context
      }
    }
  );
}

/**
 * Verifies the admin password directly against the non-readable
 * /_admin_gate/current document's SHA-256 Firestore security rule.
 * No plaintext password is stored in frontend code.
 */
export async function verifyAdminPin(pin: string): Promise<boolean> {
  const trimmed = pin.trim().slice(0, VALIDATION_LIMITS.pinMax);
  if (!trimmed) return false;

  try {
    await setDoc(doc(db, '_admin_gate', 'current'), {
      pin: trimmed,
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code: unknown }).code).toLowerCase()
        : '';

    if (code.includes('permission-denied') || message.includes('permission')) {
      return false;
    }
    throw error;
  }
}

export async function createRoomRecord(
  payload: RoomWritePayload,
  adminPin: string
): Promise<RoomRecord> {
  const clean = sanitizeRoomPayload(payload);
  const roomId = generateRoomId(clean.floor);
  const path = `rooms/${roomId}`;

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, '_admin_gate', 'current'), {
      pin: adminPin,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'rooms', roomId), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'floors', clean.floor), {
      label: getFloorLabel(clean.floor),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    return {
      id: roomId,
      ...clean,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateRoomRecord(
  existingRoom: RoomRecord,
  payload: RoomWritePayload,
  adminPin: string
): Promise<void> {
  const clean = sanitizeRoomPayload({ ...payload, floor: existingRoom.floor });
  const path = `rooms/${existingRoom.id}`;

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, '_admin_gate', 'current'), {
      pin: adminPin,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'rooms', existingRoom.id), {
      roomNumber: clean.roomNumber,
      patientName: clean.patientName,
      address: clean.address,
      doctorName: clean.doctorName,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'floors', existingRoom.floor), {
      label: getFloorLabel(existingRoom.floor),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function emptyRoomRecord(room: RoomRecord, adminPin: string): Promise<void> {
  const path = `rooms/${room.id}`;

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, '_admin_gate', 'current'), {
      pin: adminPin,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'rooms', room.id), {
      patientName: '',
      address: '',
      doctorName: '',
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'floors', room.floor), {
      label: getFloorLabel(room.floor),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteRoomRecord(room: RoomRecord, adminPin: string): Promise<void> {
  const path = `rooms/${room.id}`;

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, '_admin_gate', 'current'), {
      pin: adminPin,
      updatedAt: serverTimestamp(),
    });
    batch.delete(doc(db, 'rooms', room.id));
    batch.set(doc(db, 'floors', room.floor), {
      label: getFloorLabel(room.floor),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Explicitly triggered by an authorized Admin only when the database is empty.
 * Seeds 8 sample rooms (2 per floor) + 4 floor timestamps in one atomic batch.
 */
export async function seedInitialSampleRooms(adminPin: string): Promise<void> {
  const sampleRooms: Array<{ id: string } & RoomWritePayload> = [
    {
      id: 'l1-101',
      floor: 'lantai-1',
      roomNumber: '101',
      patientName: 'Ahmad Fauzan',
      address: 'Jl. Pangeran Antasari No. 14, Amuntai',
      doctorName: 'dr. Hendra Wijaya, Sp.PD',
    },
    {
      id: 'l1-102',
      floor: 'lantai-1',
      roomNumber: '102',
      patientName: '',
      address: '',
      doctorName: '',
    },
    {
      id: 'l2-201',
      floor: 'lantai-2',
      roomNumber: '201',
      patientName: 'Hj. Norhayati',
      address: 'Jl. Veteran Gang Kenanga No. 21',
      doctorName: 'dr. Budi Santoso, Sp.B',
    },
    {
      id: 'l2-202',
      floor: 'lantai-2',
      roomNumber: '202',
      patientName: '',
      address: '',
      doctorName: '',
    },
    {
      id: 'l3-301',
      floor: 'lantai-3',
      roomNumber: '301',
      patientName: 'H. Syamsuddin Noor',
      address: 'Jl. Lambung Mangkurat No. 42',
      doctorName: 'dr. Arif Rahman, Sp.JP',
    },
    {
      id: 'l3-302',
      floor: 'lantai-3',
      roomNumber: '302',
      patientName: '',
      address: '',
      doctorName: '',
    },
    {
      id: 'nf-01',
      floor: 'nifas',
      roomNumber: 'Nifas 01',
      patientName: 'Nurul Hidayah',
      address: 'Jl. Banua Anyar RT 04 No. 11',
      doctorName: 'dr. Dewi Kartika, Sp.OG',
    },
    {
      id: 'nf-02',
      floor: 'nifas',
      roomNumber: 'Nifas 02',
      patientName: '',
      address: '',
      doctorName: '',
    },
  ];

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, '_admin_gate', 'current'), {
      pin: adminPin,
      updatedAt: serverTimestamp(),
    });
    for (const floor of FLOORS) {
      batch.set(doc(db, 'floors', floor.key), {
        label: floor.label,
        updatedAt: serverTimestamp(),
      });
    }
    for (const room of sampleRooms) {
      batch.set(doc(db, 'rooms', room.id), {
        floor: room.floor,
        roomNumber: room.roomNumber,
        patientName: room.patientName,
        address: room.address,
        doctorName: room.doctorName,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'rooms');
  }
}

export function loadAdminPinSession(): string {
  try {
    return sessionStorage.getItem(ADMIN_PIN_SESSION_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveAdminPinSession(pin: string): void {
  try {
    if (pin) {
      sessionStorage.setItem(ADMIN_PIN_SESSION_KEY, pin);
    } else {
      sessionStorage.removeItem(ADMIN_PIN_SESSION_KEY);
    }
  } catch {
    // Ignore storage restriction
  }
}

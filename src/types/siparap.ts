export type FloorKey = 'lantai-1' | 'lantai-2' | 'lantai-3' | 'nifas';

export interface FloorDefinition {
  key: FloorKey;
  label: string;
  description: string;
}

export interface RoomRecord {
  id: string;
  floor: FloorKey;
  roomNumber: string;
  patientName: string;
  address: string;
  doctorName: string;
  updatedAt: string; // ISO 8601 timestamp
}

export type FloorUpdatedMap = Record<FloorKey, string>;

export interface SiparapStoreState {
  rooms: RoomRecord[];
  floorLastUpdated: FloorUpdatedMap;
}

export type StatusFilter = 'all' | 'occupied' | 'empty';
export type ViewMode = 'grid' | 'table';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

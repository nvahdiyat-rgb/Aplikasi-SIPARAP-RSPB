export function getOccupancyBarColor(pct: number, isDarkSurface: boolean): string {
  if (pct < 50) {
    return isDarkSurface ? 'bg-purple-400' : 'bg-purple-600';
  }
  if (pct <= 80) {
    return isDarkSurface ? 'bg-blue-400' : 'bg-blue-600';
  }
  if (pct <= 90) {
    return isDarkSurface ? 'bg-yellow-300' : 'bg-yellow-500';
  }
  return isDarkSurface ? 'bg-red-400' : 'bg-red-600';
}

export function getOccupancyLabel(pct: number): string {
  if (pct < 50) return 'Rendah';
  if (pct <= 80) return 'Sedang';
  if (pct <= 90) return 'Tinggi';
  return 'Penuh / Kritis';
}

export function getOccupancyPercent(occupied: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((occupied / total) * 100);
}

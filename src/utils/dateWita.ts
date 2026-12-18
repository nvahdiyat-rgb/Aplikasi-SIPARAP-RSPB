const WITA_TIMEZONE = 'Asia/Makassar';

/**
 * Formats a Date into Indonesian full weekday & date in WITA (Asia/Makassar).
 * Example: "Kamis, 17 Desember 2026"
 */
export function formatWitaDateLong(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: WITA_TIMEZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/**
 * Formats a Date into Indonesian time (HH:MM:SS WITA).
 * Example: "13:16:12 WITA"
 */
export function formatWitaTime(date: Date = new Date()): string {
  const formatted = new Intl.DateTimeFormat('id-ID', {
    timeZone: WITA_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);

  return `${formatted.replace(/\./g, ':')} WITA`;
}

/**
 * Formats an ISO timestamp string into concise Indonesian date & time in WITA.
 * Example: "17 Des 2026, 13:10 WITA"
 */
export function formatWitaTimestamp(isoString: string | null | undefined): string {
  if (!isoString) {
    return 'Belum pernah diperbarui';
  }
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return 'Belum pernah diperbarui';
  }

  const datePart = new Intl.DateTimeFormat('id-ID', {
    timeZone: WITA_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);

  const timePart = new Intl.DateTimeFormat('id-ID', {
    timeZone: WITA_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
    .format(parsed)
    .replace(/\./g, ':');

  return `${datePart}, ${timePart} WITA`;
}

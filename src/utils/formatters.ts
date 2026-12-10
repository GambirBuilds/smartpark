import { Booking } from '../types';

export function formatCurrency(amount: number): string {
  return `NPR ${Math.round(amount).toLocaleString('en-US')}`;
}

export function calculateDurationHours(entryTime: string, exitTime: string): number {
  const [eh, em] = entryTime.split(':').map(Number);
  const [xh, xm] = exitTime.split(':').map(Number);
  if (Number.isNaN(eh) || Number.isNaN(em) || Number.isNaN(xh) || Number.isNaN(xm)) {
    return 1;
  }
  const startMinutes = eh * 60 + em;
  const endMinutes = xh * 60 + xm;
  const diff = endMinutes - startMinutes;
  if (diff <= 0) return 0;
  return Math.max(0.5, Math.round((diff / 60) * 10) / 10);
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function hasBookingOverlap(
  existingBookings: Booking[],
  facilityId: string,
  slotId: string,
  date: string,
  entryTime: string,
  exitTime: string
): Booking | undefined {
  const reqStart = timeToMinutes(entryTime);
  const reqEnd = timeToMinutes(exitTime);

  return existingBookings.find((b) => {
    if (b.facilityId !== facilityId || b.slotId !== slotId || b.date !== date) return false;
    if (b.status === 'Cancelled' || b.status === 'Completed') return false;
    const bStart = timeToMinutes(b.entryTime);
    const bEnd = timeToMinutes(b.exitTime);
    return reqStart < bEnd && reqEnd > bStart;
  });
}

export function generateBookingReference(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `SPK-${suffix}`;
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function exportToCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

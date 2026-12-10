import { useMemo, useState } from 'react';
import { Search, Eye, XCircle } from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { BookingStatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useSmartPark } from '../../context/SmartParkContext';
import { Booking, BookingStatus } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { toast } from 'sonner';

export function BookingManagementPage() {
  const { bookings, updateBookingStatus, cancelBooking } = useSmartPark();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'amount-desc' | 'amount-asc'>('newest');
  const [viewing, setViewing] = useState<Booking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = bookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (q) {
        return (
          b.reference.toLowerCase().includes(q) ||
          b.customerName.toLowerCase().includes(q) ||
          b.facilityName.toLowerCase().includes(q) ||
          b.slotCode.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'amount-desc') return b.totalAmount - a.totalAmount;
      if (sortBy === 'amount-asc') return a.totalAmount - b.totalAmount;
      return b.date.localeCompare(a.date);
    });
  }, [bookings, search, statusFilter, sortBy]);

  return (
    <AdminLayout
      title="Booking Management"
      subtitle="Inspect, update demonstration status, or cancel customer reservations"
    >
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
            {(['All', 'Upcoming', 'Active', 'Completed', 'Cancelled'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                  statusFilter === st
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, driver, facility..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg"
            >
              <option value="newest">Sort: Latest Date</option>
              <option value="amount-desc">Sort: Highest Amount</option>
              <option value="amount-asc">Sort: Lowest Amount</option>
            </select>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-950/40">
                  <th className="py-3.5 px-4">Booking ID</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Facility</th>
                  <th className="py-3.5 px-4">Slot</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filtered.map((bk) => (
                  <tr key={bk.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 font-mono text-xs font-bold">{bk.reference}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {bk.customerName}
                      </div>
                      <div className="text-xs text-slate-500">{bk.customerEmail}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium">{bk.facilityName}</td>
                    <td className="py-3.5 px-4 font-mono text-xs">{bk.slotCode}</td>
                    <td className="py-3.5 px-4 font-mono text-xs tabular-nums">
                      <div>{bk.date}</div>
                      <div className="text-slate-500">
                        {bk.entryTime}–{bk.exitTime}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold">
                      {formatCurrency(bk.totalAmount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={bk.status}
                        onChange={(e) => {
                          const next = e.target.value as BookingStatus;
                          updateBookingStatus(bk.id, next);
                          toast.success(`${bk.reference} updated to ${next}`);
                        }}
                        aria-label={`Change status for ${bk.reference}`}
                        className="px-2 py-1 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md"
                      >
                        <option value="Upcoming">Upcoming</option>
                        <option value="Active">Active</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setViewing(bk)}
                          title="View details"
                          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {bk.status !== 'Cancelled' && (
                          <button
                            type="button"
                            onClick={() => setCancelTarget(bk)}
                            title="Cancel booking"
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal
        isOpen={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing ? `Reservation ${viewing.reference}` : ''}
        subtitle="Demonstration booking details"
      >
        {viewing && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Status</span>
              <BookingStatusBadge status={viewing.status} />
            </div>
            <div className="grid grid-cols-2 gap-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
              <div>
                <div className="text-slate-500">Customer</div>
                <div className="font-semibold mt-0.5">{viewing.customerName}</div>
              </div>
              <div>
                <div className="text-slate-500">Facility</div>
                <div className="font-semibold mt-0.5">{viewing.facilityName}</div>
              </div>
              <div>
                <div className="text-slate-500">Slot & Vehicle</div>
                <div className="font-mono mt-0.5">
                  {viewing.slotCode} · {viewing.vehiclePlate}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Total Amount</div>
                <div className="font-mono font-bold mt-0.5">
                  {formatCurrency(viewing.totalAmount)}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) {
            cancelBooking(cancelTarget.id);
            toast.success(`Cancelled booking ${cancelTarget.reference}`);
          }
        }}
        title="Cancel Demonstration Booking?"
        description={`Cancel ${cancelTarget?.reference} for ${cancelTarget?.customerName} and free slot ${cancelTarget?.slotCode}?`}
        confirmLabel="Cancel Booking"
        variant="danger"
      />
    </AdminLayout>
  );
}

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye, Printer, XCircle, CalendarCheck } from 'lucide-react';
import { UserDashboardLayout } from '../../components/layout/UserDashboardLayout';
import { BookingStatusBadge } from '../../components/common/StatusBadge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { useSmartPark } from '../../context/SmartParkContext';
import { BookingStatus } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { toast } from 'sonner';

const FILTERS: ('All' | BookingStatus)[] = ['All', 'Upcoming', 'Active', 'Completed', 'Cancelled'];

export function MyBookingsPage() {
  const { currentUser, bookings, cancelBooking } = useSmartPark();
  const userId = currentUser?.id || 'usr-demo-customer';

  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [search, setSearch] = useState('');
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (b.userId !== userId && b.userId !== 'usr-demo-customer') return false;
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (q) {
        return (
          b.reference.toLowerCase().includes(q) ||
          b.facilityName.toLowerCase().includes(q) ||
          b.slotCode.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bookings, userId, statusFilter, search]);

  return (
    <UserDashboardLayout
      title="My Bookings"
      subtitle="View details, print demonstration receipts, or cancel upcoming reservations"
    >
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setStatusFilter(f)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                  statusFilter === f
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reference or facility..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title="No bookings match this filter"
            description="Adjust your status tab or reserve a new parking bay from Explore Parking."
            action={
              <Link
                to="/explore"
                className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
              >
                Explore Parking
              </Link>
            }
          />
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-950/40">
                    <th className="py-3.5 px-4">Booking ID</th>
                    <th className="py-3.5 px-4">Parking Facility</th>
                    <th className="py-3.5 px-4">Slot</th>
                    <th className="py-3.5 px-4">Vehicle</th>
                    <th className="py-3.5 px-4">Date & Time</th>
                    <th className="py-3.5 px-4 text-right">Amount</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {filteredBookings.map((bk) => (
                    <tr key={bk.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 font-mono text-xs font-bold text-slate-900 dark:text-white">
                        {bk.reference}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {bk.facilityName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
                          {bk.facilityAddress}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold">{bk.slotCode}</td>
                      <td className="py-3.5 px-4 text-xs">
                        <div className="font-medium text-slate-800 dark:text-slate-200">
                          {bk.vehicleCategory}
                        </div>
                        <div className="font-mono text-slate-500">{bk.vehiclePlate}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        <div>{bk.date}</div>
                        <div className="text-slate-500">
                          {bk.entryTime} – {bk.exitTime}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold">
                        {formatCurrency(bk.totalAmount)}
                      </td>
                      <td className="py-3.5 px-4">
                        <BookingStatusBadge status={bk.status} />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/dashboard/bookings/${bk.id}`}
                            title="View details"
                            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <Link
                            to={`/dashboard/bookings/${bk.id}?print=1`}
                            title="Print receipt"
                            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <Printer className="w-4 h-4" />
                          </Link>
                          {(bk.status === 'Upcoming' || bk.status === 'Active') && (
                            <button
                              type="button"
                              onClick={() => setCancelTargetId(bk.id)}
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
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(cancelTargetId)}
        onClose={() => setCancelTargetId(null)}
        onConfirm={() => {
          if (cancelTargetId) {
            cancelBooking(cancelTargetId);
            toast.success('Demonstration booking cancelled and slot released.');
          }
        }}
        title="Cancel Demonstration Booking?"
        description="This will mark the reservation as Cancelled and release the parking slot back to Available in your local browser state."
        confirmLabel="Cancel Booking"
        variant="danger"
      />
    </UserDashboardLayout>
  );
}

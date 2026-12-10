import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Printer, XCircle, MapPin, ShieldCheck } from 'lucide-react';
import { UserDashboardLayout } from '../../components/layout/UserDashboardLayout';
import { BookingStatusBadge } from '../../components/common/StatusBadge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { useSmartPark } from '../../context/SmartParkContext';
import { formatCurrency } from '../../utils/formatters';
import { toast } from 'sonner';

export function BookingDetailsPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const [searchParams] = useSearchParams();
  const { bookings, cancelBooking } = useSmartPark();
  const [cancelOpen, setCancelOpen] = useState(false);

  const booking = bookings.find((b) => b.id === bookingId);

  useEffect(() => {
    if (searchParams.get('print') === '1' && booking) {
      const timer = setTimeout(() => window.print(), 300);
      return () => clearTimeout(timer);
    }
  }, [searchParams, booking]);

  if (!booking) {
    return (
      <UserDashboardLayout title="Booking Details">
        <EmptyState
          icon={ShieldCheck}
          title="Booking Not Found"
          description="The requested demonstration booking reference could not be found."
          action={
            <Link
              to="/dashboard/bookings"
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg"
            >
              Return to My Bookings
            </Link>
          }
        />
      </UserDashboardLayout>
    );
  }

  return (
    <UserDashboardLayout
      title={`Booking ${booking.reference}`}
      subtitle="Demonstration reservation pass and printable receipt"
    >
      <div className="max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <Link
            to="/dashboard/bookings"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to My Bookings
          </Link>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Printer className="w-4 h-4" />
              Print / Save Receipt
            </button>

            {(booking.status === 'Upcoming' || booking.status === 'Active') && (
              <button
                type="button"
                onClick={() => setCancelOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
              >
                <XCircle className="w-4 h-4" />
                Cancel Booking
              </button>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 print-full space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                SmartPark Demonstration Receipt
              </div>
              <h2 className="text-2xl font-bold font-mono text-slate-950 dark:text-white mt-1">
                {booking.reference}
              </h2>
            </div>
            <BookingStatusBadge status={booking.status} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div className="space-y-4">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Parking Facility</div>
                <div className="font-bold text-slate-950 dark:text-white mt-0.5">
                  {booking.facilityName}
                </div>
                <div className="text-xs text-slate-500 flex items-start gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{booking.facilityAddress}</span>
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Assigned Bay</div>
                <div className="text-lg font-mono font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                  Slot {booking.slotCode}
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Vehicle Details</div>
                <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {booking.vehicleName} · {booking.vehicleCategory}
                </div>
                <div className="font-mono text-xs text-slate-500 mt-0.5">{booking.vehiclePlate}</div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Schedule</div>
                <div className="font-mono tabular-nums font-semibold text-slate-950 dark:text-white mt-0.5">
                  {booking.date}
                </div>
                <div className="font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Entry {booking.entryTime} · Exit {booking.exitTime} ({booking.durationHours} hrs)
                </div>
              </div>

              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Parking Base Charge</span>
                  <span className="font-mono tabular-nums">{formatCurrency(booking.baseAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Service Fee</span>
                  <span className="font-mono tabular-nums">{formatCurrency(booking.serviceFee)}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-sm font-bold text-slate-950 dark:text-white">
                  <span>Total Estimated</span>
                  <span className="font-mono tabular-nums">{formatCurrency(booking.totalAmount)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between gap-4">
            <span>Customer: {booking.customerName} ({booking.customerEmail})</span>
            <span>Demonstration booking only</span>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => {
          cancelBooking(booking.id);
          toast.success('Demonstration booking cancelled.');
        }}
        title="Cancel This Reservation?"
        description={`Are you sure you want to cancel ${booking.reference} at ${booking.facilityName}?`}
        confirmLabel="Confirm Cancellation"
        variant="danger"
      />
    </UserDashboardLayout>
  );
}

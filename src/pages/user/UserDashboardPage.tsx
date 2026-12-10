import { Link } from 'react-router-dom';
import { CalendarCheck, Clock, CheckCircle2, Wallet, ArrowRight, MapPin } from 'lucide-react';
import { UserDashboardLayout } from '../../components/layout/UserDashboardLayout';
import { BookingStatusBadge } from '../../components/common/StatusBadge';
import { useSmartPark } from '../../context/SmartParkContext';
import { formatCurrency } from '../../utils/formatters';

export function UserDashboardPage() {
  const { currentUser, bookings, vehicles } = useSmartPark();
  const userId = currentUser?.id || 'usr-demo-customer';
  const userName = currentUser?.name || 'Aarav Shrestha';

  const myBookings = bookings.filter(
    (b) => b.userId === userId || b.userId === 'usr-demo-customer'
  );

  const upcomingBookings = myBookings.filter((b) => b.status === 'Upcoming' || b.status === 'Active');
  const completedBookings = myBookings.filter((b) => b.status === 'Completed');
  const totalSpending = myBookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((acc, b) => acc + b.totalAmount, 0);

  const nextReservation = upcomingBookings[0];

  return (
    <UserDashboardLayout
      title={`Welcome back, ${userName.split(' ')[0]}`}
      subtitle="Demonstration driver overview · Local browser persistence"
    >
      <div className="space-y-8">
        {/* 4 Overview KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Total Bookings',
              value: myBookings.length,
              icon: CalendarCheck,
              accent: 'text-blue-600 dark:text-blue-400',
            },
            {
              label: 'Upcoming & Active',
              value: upcomingBookings.length,
              icon: Clock,
              accent: 'text-emerald-600 dark:text-emerald-400',
            },
            {
              label: 'Completed Bookings',
              value: completedBookings.length,
              icon: CheckCircle2,
              accent: 'text-slate-600 dark:text-slate-300',
            },
            {
              label: 'Total Parking Spending',
              value: formatCurrency(totalSpending),
              icon: Wallet,
              accent: 'text-blue-600 dark:text-blue-400',
            },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {kpi.label}
                </span>
                <kpi.icon className={`w-4 h-4 ${kpi.accent}`} />
              </div>
              <div className="mt-2.5 text-2xl font-bold text-slate-950 dark:text-white font-display tabular-nums">
                {kpi.value}
              </div>
            </div>
          ))}
        </div>

        {/* Upcoming Reservation + Quick Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-950 dark:text-white">
                Upcoming Reservation
              </h2>
              {nextReservation && <BookingStatusBadge status={nextReservation.status} />}
            </div>

            {nextReservation ? (
              <div className="space-y-4">
                <div>
                  <div className="text-lg font-bold text-slate-950 dark:text-white">
                    {nextReservation.facilityName}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-blue-600" />
                    {nextReservation.facilityAddress}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-100 dark:border-slate-800 text-xs">
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Reference</div>
                    <div className="font-mono font-bold text-slate-950 dark:text-white mt-0.5">
                      {nextReservation.reference}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Slot Bay</div>
                    <div className="font-mono font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                      {nextReservation.slotCode}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Window</div>
                    <div className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                      {nextReservation.entryTime}–{nextReservation.exitTime}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Vehicle</div>
                    <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5 truncate">
                      {nextReservation.vehiclePlate}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Link
                    to={`/dashboard/bookings/${nextReservation.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                  >
                    Open Gate Pass & Receipt
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to="/dashboard/bookings"
                    className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline"
                  >
                    Manage all bookings
                  </Link>
                </div>
              </div>
            ) : (
              <div className="py-6 text-sm text-slate-500 dark:text-slate-400 space-y-3">
                <p>No upcoming or active reservations right now.</p>
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg"
                >
                  Find Parking Spot
                </Link>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-950 dark:text-white mb-4">
                Registered Vehicles ({vehicles.length})
              </h2>
              <div className="space-y-3">
                {vehicles.slice(0, 3).map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800 last:border-0 text-sm"
                  >
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{v.name}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {v.category} · <span className="font-mono">{v.registrationNumber}</span>
                      </div>
                    </div>
                    {v.isDefault && (
                      <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                        Default
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <Link
              to="/dashboard/vehicles"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Manage vehicles
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Recent Booking History */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              Recent Booking History
            </h2>
            <Link
              to="/dashboard/bookings"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-950/40">
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4">Facility</th>
                  <th className="py-3 px-4">Slot</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {myBookings.slice(0, 5).map((bk) => (
                  <tr key={bk.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono text-xs font-semibold">
                      <Link
                        to={`/dashboard/bookings/${bk.id}`}
                        className="text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {bk.reference}
                      </Link>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100">
                      {bk.facilityName}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs">{bk.slotCode}</td>
                    <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {bk.date} · {bk.entryTime}–{bk.exitTime}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-medium">
                      {formatCurrency(bk.totalAmount)}
                    </td>
                    <td className="py-3 px-4">
                      <BookingStatusBadge status={bk.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </UserDashboardLayout>
  );
}

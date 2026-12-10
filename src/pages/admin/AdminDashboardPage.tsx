import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Grid,
  CheckCircle2,
  Car,
  Clock,
  Users,
  CalendarRange,
  Wallet,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { BookingStatusBadge } from '../../components/common/StatusBadge';
import { useSmartPark } from '../../context/SmartParkContext';
import {
  DAILY_RESERVATIONS_DATA,
  MONTHLY_REVENUE_DATA,
  PEAK_HOURS_DATA,
} from '../../data/mockAnalytics';
import { formatCurrency } from '../../utils/formatters';

export function AdminDashboardPage() {
  const { facilities, bookings, users } = useSmartPark();
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '6m'>('7d');

  const slotMetrics = useMemo(() => {
    let total = 0;
    let available = 0;
    let occupied = 0;
    let reserved = 0;
    let unavailable = 0;
    facilities.forEach((f) => {
      f.slots.forEach((s) => {
        total += 1;
        if (s.status === 'available') available += 1;
        else if (s.status === 'occupied') occupied += 1;
        else if (s.status === 'reserved') reserved += 1;
        else unavailable += 1;
      });
    });
    return { total, available, occupied, reserved, unavailable };
  }, [facilities]);

  const totalRevenue = useMemo(
    () =>
      bookings
        .filter((b) => b.status !== 'Cancelled')
        .reduce((acc, b) => acc + b.totalAmount, 0),
    [bookings]
  );

  const popularFacilities = useMemo(
    () =>
      facilities.map((f) => {
        const occ = f.slots.filter((s) => s.status === 'occupied' || s.status === 'reserved').length;
        const rate = f.slots.length > 0 ? Math.round((occ / f.slots.length) * 100) : 0;
        return {
          name: f.name.replace(' Smart Tower', '').replace(' Parking Plaza', '').replace(' Smart Pavilion', ''),
          occupancyRate: rate,
          available: f.availableSlots,
        };
      }),
    [facilities]
  );

  const chartData = useMemo(() => {
    if (dateRange === '6m') {
      return MONTHLY_REVENUE_DATA.map((m) => ({
        label: m.month,
        revenue: m.revenue,
        bookings: m.bookings,
      }));
    }
    const multiplier = dateRange === '30d' ? 4 : 1;
    return DAILY_RESERVATIONS_DATA.map((d) => ({
      label: d.day,
      revenue: d.revenue * multiplier,
      bookings: d.bookings * multiplier,
    }));
  }, [dateRange]);

  const kpis = [
    { label: 'Total Facilities', value: facilities.length, icon: Building2 },
    { label: 'Total Parking Slots', value: slotMetrics.total, icon: Grid },
    { label: 'Available Slots', value: slotMetrics.available, icon: CheckCircle2 },
    { label: 'Occupied Slots', value: slotMetrics.occupied, icon: Car },
    { label: 'Reserved Slots', value: slotMetrics.reserved, icon: Clock },
    { label: 'Total Users', value: users.length, icon: Users },
    { label: 'Total Bookings', value: bookings.length, icon: CalendarRange },
    { label: 'Demo Revenue', value: formatCurrency(totalRevenue + 482000), icon: Wallet },
  ];

  return (
    <AdminLayout
      title="Admin Dashboard"
      subtitle="Simulated Kathmandu Valley parking operations & occupancy telemetry"
      actions={
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {[
            { id: '7d', label: '7 Days' },
            { id: '30d', label: '30 Days' },
            { id: '6m', label: '6 Months' },
          ].map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setDateRange(r.id as typeof dateRange)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                dateRange === r.id
                  ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="space-y-6">
        {/* 8 KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5"
            >
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{kpi.label}</span>
                <kpi.icon className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              </div>
              <div className="mt-2 text-xl sm:text-2xl font-bold text-slate-950 dark:text-white font-display tabular-nums">
                {kpi.value}
              </div>
            </div>
          ))}
        </div>

        {/* Occupancy Breakdown Strip */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
            <h2 className="text-sm font-bold text-slate-950 dark:text-white">
              Live-Style Slot Occupancy Distribution
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {slotMetrics.total} total configured bays across {facilities.length} facilities
            </span>
          </div>
          <div className="h-3 w-full rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800">
            <div
              style={{ width: `${(slotMetrics.available / Math.max(1, slotMetrics.total)) * 100}%` }}
              className="bg-emerald-500"
              title="Available"
            />
            <div
              style={{ width: `${(slotMetrics.occupied / Math.max(1, slotMetrics.total)) * 100}%` }}
              className="bg-red-500"
              title="Occupied"
            />
            <div
              style={{ width: `${(slotMetrics.reserved / Math.max(1, slotMetrics.total)) * 100}%` }}
              className="bg-blue-600"
              title="Reserved"
            />
            <div
              style={{ width: `${(slotMetrics.unavailable / Math.max(1, slotMetrics.total)) * 100}%` }}
              className="bg-slate-400"
              title="Unavailable"
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-6 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            <span>Available: {slotMetrics.available}</span>
            <span>Occupied: {slotMetrics.occupied}</span>
            <span>Reserved: {slotMetrics.reserved}</span>
            <span>Unavailable: {slotMetrics.unavailable}</span>
          </div>
        </div>

        {/* Revenue & Booking Trends */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <div className="mb-4">
              <h2 className="text-base font-bold text-slate-950 dark:text-white">
                Revenue Trend (Demonstration)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Simulated NPR revenue across selected date range
              </p>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" opacity={0.2} />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#64748B" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#64748B" />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#2563EB"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#revGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <div className="mb-4">
              <h2 className="text-base font-bold text-slate-950 dark:text-white">
                Peak Parking Hours
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Average hourly capacity utilization (%)
              </p>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={PEAK_HOURS_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" opacity={0.2} />
                  <XAxis dataKey="hour" tick={{ fontSize: 11 }} stroke="#64748B" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#64748B" />
                  <Tooltip />
                  <Bar dataKey="utilization" fill="#2563EB" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Popular Facilities + Recent Reservations */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-950 dark:text-white">
                Facility Occupancy (%)
              </h2>
              <Link
                to="/admin/analytics"
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Full Report
              </Link>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={popularFacilities} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" opacity={0.2} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} stroke="#64748B" />
                  <YAxis type="category" dataKey="name" width={115} tick={{ fontSize: 11 }} stroke="#64748B" />
                  <Tooltip />
                  <Bar dataKey="occupancyRate" fill="#0F172A" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-950 dark:text-white">
                Recent Reservations
              </h2>
              <Link
                to="/admin/bookings"
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Manage All
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-950/40">
                    <th className="py-3 px-4">Ref</th>
                    <th className="py-3 px-4">Driver</th>
                    <th className="py-3 px-4">Facility</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
                  {bookings.slice(0, 5).map((bk) => (
                    <tr key={bk.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-mono font-semibold">{bk.reference}</td>
                      <td className="py-3 px-4">{bk.customerName}</td>
                      <td className="py-3 px-4 truncate max-w-[160px]">{bk.facilityName}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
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
      </div>
    </AdminLayout>
  );
}

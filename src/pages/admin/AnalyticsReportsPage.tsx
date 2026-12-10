import { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { useSmartPark } from '../../context/SmartParkContext';
import {
  DAILY_RESERVATIONS_DATA,
  MONTHLY_REVENUE_DATA,
  PEAK_HOURS_DATA,
  VEHICLE_DISTRIBUTION_DATA,
} from '../../data/mockAnalytics';
import { exportToCsv, formatCurrency } from '../../utils/formatters';
import { toast } from 'sonner';

export function AnalyticsReportsPage() {
  const { facilities } = useSmartPark();
  const [facilityFilter, setFacilityFilter] = useState<string>('all');
  const [dateWindow, setDateWindow] = useState<'week' | 'month' | 'quarter'>('month');

  const scale = facilityFilter === 'all' ? 1 : 0.24;
  const periodFactor = dateWindow === 'week' ? 0.5 : dateWindow === 'quarter' ? 1.8 : 1;

  const dailySeries = useMemo(
    () =>
      DAILY_RESERVATIONS_DATA.map((d) => ({
        day: d.day,
        bookings: Math.max(8, Math.round(d.bookings * scale * periodFactor)),
        occupancy: Math.min(98, Math.round(d.occupancy * (facilityFilter === 'all' ? 1 : 0.94))),
      })),
    [scale, periodFactor, facilityFilter]
  );

  const monthlySeries = useMemo(
    () =>
      MONTHLY_REVENUE_DATA.map((m) => ({
        month: m.month,
        revenue: Math.round(m.revenue * scale),
        bookings: Math.round(m.bookings * scale),
      })),
    [scale]
  );

  const facilityOccupancySeries = useMemo(
    () =>
      facilities
        .filter((f) => facilityFilter === 'all' || f.id === facilityFilter)
        .map((f) => {
          const busy = f.slots.filter((s) => s.status === 'occupied' || s.status === 'reserved').length;
          return {
            name: f.name.split(' ').slice(0, 2).join(' '),
            occupiedPct: f.slots.length > 0 ? Math.round((busy / f.slots.length) * 100) : 0,
            availablePct:
              f.slots.length > 0 ? Math.round((f.availableSlots / f.slots.length) * 100) : 0,
            popularity: f.reviewCount,
          };
        }),
    [facilities, facilityFilter]
  );

  const totalSimRevenue = monthlySeries.reduce((sum, m) => sum + m.revenue, 0);
  const totalSimBookings = monthlySeries.reduce((sum, m) => sum + m.bookings, 0);
  const avgOccupancy = Math.round(
    facilityOccupancySeries.reduce((sum, f) => sum + f.occupiedPct, 0) /
      Math.max(1, facilityOccupancySeries.length)
  );

  const handleExportCsv = () => {
    exportToCsv(
      `smartpark-demo-analytics-${dateWindow}.csv`,
      ['Month', 'Simulated Revenue (NPR)', 'Simulated Bookings'],
      monthlySeries.map((m) => [m.month, m.revenue, m.bookings])
    );
    toast.success('Exported demonstration analytics CSV.');
  };

  return (
    <AdminLayout
      title="Analytics & Reports"
      subtitle="Simulated operational performance, utilization charts, and CSV exports"
      actions={
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
        </div>
      }
    >
      <div className="space-y-6 print-full">
        {/* Filters */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Facility Scope:
            </label>
            <select
              value={facilityFilter}
              onChange={(e) => setFacilityFilter(e.target.value)}
              className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
            >
              <option value="all">All Kathmandu Valley Facilities</option>
              {facilities.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
            {[
              { id: 'week', label: 'Weekly' },
              { id: 'month', label: 'Monthly' },
              { id: 'quarter', label: 'Quarterly' },
            ].map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setDateWindow(w.id as typeof dateWindow)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  dateWindow === w.id
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400">6-Month Demo Revenue</div>
            <div className="text-2xl font-bold font-display tabular-nums text-slate-950 dark:text-white mt-1">
              {formatCurrency(totalSimRevenue)}
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400">6-Month Demo Reservations</div>
            <div className="text-2xl font-bold font-display tabular-nums text-slate-950 dark:text-white mt-1">
              {totalSimBookings.toLocaleString()}
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Average Bay Occupancy</div>
            <div className="text-2xl font-bold font-display tabular-nums text-blue-600 dark:text-blue-400 mt-1">
              {avgOccupancy}%
            </div>
          </div>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h2 className="text-base font-bold text-slate-950 dark:text-white mb-4">
              Daily Reservations (Line)
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" opacity={0.2} />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#64748B" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#64748B" />
                  <Tooltip />
                  <Line type="monotone" dataKey="bookings" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h2 className="text-base font-bold text-slate-950 dark:text-white mb-4">
              Monthly Revenue (Bar)
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" opacity={0.2} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#64748B" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#64748B" />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#2563EB" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h2 className="text-base font-bold text-slate-950 dark:text-white mb-4">
              Parking Occupancy by Facility (%)
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={facilityOccupancySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" opacity={0.2} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#64748B" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#64748B" />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="occupiedPct" name="Occupied/Reserved %" fill="#2563EB" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="availablePct" name="Available %" fill="#16A34A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h2 className="text-base font-bold text-slate-950 dark:text-white mb-4">
              Vehicle Category Distribution
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={VEHICLE_DISTRIBUTION_DATA}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={3}
                  >
                    {VEHICLE_DISTRIBUTION_DATA.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Charts Row 3 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h2 className="text-base font-bold text-slate-950 dark:text-white mb-4">
              Facility Popularity (Reviews Volume)
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={facilityOccupancySeries} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" opacity={0.2} />
                  <XAxis type="number" tick={{ fontSize: 11 }} stroke="#64748B" />
                  <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11 }} stroke="#64748B" />
                  <Tooltip />
                  <Bar dataKey="popularity" name="Driver Reviews" fill="#0F172A" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h2 className="text-base font-bold text-slate-950 dark:text-white mb-4">
              Peak Parking Hours Utilization (%)
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={PEAK_HOURS_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" opacity={0.2} />
                  <XAxis dataKey="hour" tick={{ fontSize: 11 }} stroke="#64748B" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#64748B" />
                  <Tooltip />
                  <Bar dataKey="utilization" name="Utilization %" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

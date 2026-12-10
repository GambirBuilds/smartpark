import React, { useState } from 'react';
import { Sun, Moon, RotateCcw, Save } from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useTheme } from '../../context/ThemeContext';
import { useSmartPark } from '../../context/SmartParkContext';
import { toast } from 'sonner';

export function AdminSettingsPage() {
  const { theme, setTheme } = useTheme();
  const {
    currentUser,
    updateProfile,
    pricingSettings,
    updatePricingSettings,
    userPreferences,
    updateUserPreferences,
    resetDemoData,
  } = useSmartPark();

  const [adminName, setAdminName] = useState(
    currentUser?.role === 'admin' ? currentUser.name : 'Kritika Basnet'
  );
  const [adminEmail, setAdminEmail] = useState(
    currentUser?.role === 'admin' ? currentUser.email : 'admin@smartpark.demo'
  );

  const [serviceFee, setServiceFee] = useState(pricingSettings.serviceFeePercent);
  const [evSurcharge, setEvSurcharge] = useState(pricingSettings.evChargingSurchargePerHour);
  const [graceMinutes, setGraceMinutes] = useState(pricingSettings.gracePeriodMinutes);
  const [autoRelease, setAutoRelease] = useState(pricingSettings.autoReleaseHoldMinutes);
  const [maintenanceBanner, setMaintenanceBanner] = useState(pricingSettings.maintenanceBanner);
  const [resetOpen, setResetOpen] = useState(false);

  const handleSavePricing = (e: React.FormEvent) => {
    e.preventDefault();
    updatePricingSettings({
      serviceFeePercent: Number(serviceFee),
      evChargingSurchargePerHour: Number(evSurcharge),
      gracePeriodMinutes: Number(graceMinutes),
      autoReleaseHoldMinutes: Number(autoRelease),
      maintenanceBanner,
    });
    toast.success('Pricing & admin preferences saved locally.');
  };

  return (
    <AdminLayout
      title="Admin Settings"
      subtitle="Configure pricing rules, theme appearance, notifications, and demonstration defaults"
    >
      <div className="max-w-3xl space-y-6">
        {/* Profile */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateProfile({ name: adminName, email: adminEmail });
            toast.success('Administrator profile updated.');
          }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            Administrator Profile
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Display Name</label>
              <input
                type="text"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Contact Email</label>
              <input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
            >
              Update Admin Profile
            </button>
          </div>
        </form>

        {/* Appearance */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            Appearance & Theme Selection
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setTheme('light');
                toast.success('Light mode active');
              }}
              className={`p-4 rounded-xl border text-left flex items-center gap-3 ${
                theme === 'light'
                  ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/30'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <Sun className="w-5 h-5 text-amber-500" />
              <div>
                <div className="text-sm font-semibold">Light Theme</div>
                <div className="text-xs text-slate-500">Crisp off-white operational canvas</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => {
                setTheme('dark');
                toast.success('Dark mode active');
              }}
              className={`p-4 rounded-xl border text-left flex items-center gap-3 ${
                theme === 'dark'
                  ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/30'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <Moon className="w-5 h-5 text-blue-500" />
              <div>
                <div className="text-sm font-semibold">Dark Theme</div>
                <div className="text-xs text-slate-500">Slate midnight console theme</div>
              </div>
            </button>
          </div>
        </div>

        {/* Parking Pricing Configuration & Admin Preferences */}
        <form
          onSubmit={handleSavePricing}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5"
        >
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            Parking Pricing Configuration & Operations
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Platform Service Fee (%)</label>
              <input
                type="number"
                min={0}
                max={30}
                value={serviceFee}
                onChange={(e) => setServiceFee(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                EV Charging Surcharge (NPR / hr)
              </label>
              <input
                type="number"
                min={0}
                max={200}
                value={evSurcharge}
                onChange={(e) => setEvSurcharge(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Entry Grace Period (mins)</label>
              <input
                type="number"
                min={5}
                max={60}
                value={graceMinutes}
                onChange={(e) => setGraceMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                Auto-Release Unclaimed Hold (mins)
              </label>
              <input
                type="number"
                min={5}
                max={60}
                value={autoRelease}
                onChange={(e) => setAutoRelease(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <div className="text-sm font-medium">Public Maintenance Banner</div>
                <div className="text-xs text-slate-500">
                  Display a scheduled maintenance notice at the top of public pages.
                </div>
              </div>
              <input
                type="checkbox"
                checked={maintenanceBanner}
                onChange={(e) => setMaintenanceBanner(e.target.checked)}
                className="w-4 h-4 accent-blue-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <div className="text-sm font-medium">Booking Alert Notifications</div>
                <div className="text-xs text-slate-500">
                  Receive local notification summaries when reservations change.
                </div>
              </div>
              <input
                type="checkbox"
                checked={userPreferences.emailConfirmations}
                onChange={(e) =>
                  updateUserPreferences({ emailConfirmations: e.target.checked })
                }
                className="w-4 h-4 accent-blue-600 rounded"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-600 border border-red-200 dark:border-red-900 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All Demo Data
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
            >
              <Save className="w-3.5 h-3.5" />
              Save Pricing & Preferences
            </button>
          </div>
        </form>
      </div>

      <ConfirmDialog
        isOpen={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
          toast.success('All SmartPark demonstration data reset to initial defaults.');
        }}
        title="Reset Demonstration Data?"
        description="This restores initial Kathmandu Valley facilities, slots, vehicles, bookings, and pricing settings."
        confirmLabel="Reset Defaults"
        variant="danger"
      />
    </AdminLayout>
  );
}

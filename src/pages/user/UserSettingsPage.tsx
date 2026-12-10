import { Sun, Moon } from 'lucide-react';
import { UserDashboardLayout } from '../../components/layout/UserDashboardLayout';
import { useTheme } from '../../context/ThemeContext';
import { useSmartPark } from '../../context/SmartParkContext';
import { VehicleCategory } from '../../types';
import { toast } from 'sonner';

export function UserSettingsPage() {
  const { theme, setTheme } = useTheme();
  const { userPreferences, updateUserPreferences } = useSmartPark();

  return (
    <UserDashboardLayout
      title="Settings"
      subtitle="Appearance, notification preferences, and default booking options"
    >
      <div className="max-w-2xl space-y-6">
        {/* Theme Appearance */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            Appearance & Theme
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setTheme('light');
                toast.success('Light theme enabled');
              }}
              className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-colors ${
                theme === 'light'
                  ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/30'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <Sun className="w-5 h-5 text-amber-500" />
              <div>
                <div className="text-sm font-semibold text-slate-950 dark:text-white">Light Mode</div>
                <div className="text-xs text-slate-500">Clean daylight SaaS palette</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setTheme('dark');
                toast.success('Dark theme enabled');
              }}
              className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-colors ${
                theme === 'dark'
                  ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/30'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <Moon className="w-5 h-5 text-blue-500" />
              <div>
                <div className="text-sm font-semibold text-slate-950 dark:text-white">Dark Mode</div>
                <div className="text-xs text-slate-500">Low-glare midnight slate</div>
              </div>
            </button>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            Notification Preferences
          </h2>

          {[
            {
              key: 'emailConfirmations' as const,
              title: 'Demonstration Booking Confirmations',
              desc: 'Show instant receipt summaries in Notifications when reserving a slot.',
            },
            {
              key: 'arrivalReminders' as const,
              title: 'Arrival Window Reminders',
              desc: 'Highlight upcoming sessions scheduled for today in your dashboard.',
            },
            {
              key: 'evChargeAlerts' as const,
              title: 'EV Bay Availability Alerts',
              desc: 'Notify when new electric vehicle stalls open across Lalitpur and Kathmandu.',
            },
          ].map((pref) => (
            <label
              key={pref.key}
              className="flex items-start justify-between gap-4 py-3 border-b border-slate-100 dark:border-slate-800 last:border-0 cursor-pointer"
            >
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {pref.title}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{pref.desc}</div>
              </div>
              <input
                type="checkbox"
                checked={userPreferences[pref.key]}
                onChange={(e) => {
                  updateUserPreferences({ [pref.key]: e.target.checked });
                  toast.success('Preference saved');
                }}
                className="w-4 h-4 accent-blue-600 rounded mt-1"
              />
            </label>
          ))}
        </div>

        {/* Default Vehicle Category */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            Default Vehicle Category
          </h2>
          <select
            value={userPreferences.defaultVehicleCategory}
            onChange={(e) => {
              updateUserPreferences({
                defaultVehicleCategory: e.target.value as VehicleCategory,
              });
              toast.success('Default vehicle preference updated');
            }}
            className="w-full sm:w-64 px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
          >
            <option value="Car">Car</option>
            <option value="SUV">SUV</option>
            <option value="Electric Vehicle">Electric Vehicle</option>
            <option value="Motorcycle">Motorcycle</option>
          </select>
        </div>
      </div>
    </UserDashboardLayout>
  );
}

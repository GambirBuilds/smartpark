import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { SmartParkProvider } from './context/SmartParkContext';

import { HomePage } from './pages/public/HomePage';
import { ExplorePage } from './pages/public/ExplorePage';
import { ParkingDetailsPage } from './pages/public/ParkingDetailsPage';
import { BookingWizardPage } from './pages/public/BookingWizardPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import { FaqPage } from './pages/public/FaqPage';

import { UserDashboardPage } from './pages/user/UserDashboardPage';
import { MyBookingsPage } from './pages/user/MyBookingsPage';
import { BookingDetailsPage } from './pages/user/BookingDetailsPage';
import { MyVehiclesPage } from './pages/user/MyVehiclesPage';
import { SavedParkingPage } from './pages/user/SavedParkingPage';
import { NotificationsPage } from './pages/user/NotificationsPage';
import { ProfilePage } from './pages/user/ProfilePage';
import { UserSettingsPage } from './pages/user/UserSettingsPage';

import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { ParkingManagementPage } from './pages/admin/ParkingManagementPage';
import { SlotManagementPage } from './pages/admin/SlotManagementPage';
import { BookingManagementPage } from './pages/admin/BookingManagementPage';
import { UserManagementPage } from './pages/admin/UserManagementPage';
import { AnalyticsReportsPage } from './pages/admin/AnalyticsReportsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

function AppRoutesAndToaster() {
  const { theme } = useTheme();

  return (
    <>
      <Toaster theme={theme} position="top-right" richColors />
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<HomePage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/parking/:id" element={<ParkingDetailsPage />} />
        <Route path="/book" element={<BookingWizardPage />} />
        <Route path="/book/:facilityId" element={<BookingWizardPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/faq" element={<FaqPage />} />

        {/* User Dashboard Pages */}
        <Route path="/dashboard" element={<UserDashboardPage />} />
        <Route path="/dashboard/bookings" element={<MyBookingsPage />} />
        <Route path="/dashboard/bookings/:bookingId" element={<BookingDetailsPage />} />
        <Route path="/dashboard/vehicles" element={<MyVehiclesPage />} />
        <Route path="/dashboard/saved" element={<SavedParkingPage />} />
        <Route path="/dashboard/notifications" element={<NotificationsPage />} />
        <Route path="/dashboard/profile" element={<ProfilePage />} />
        <Route path="/dashboard/settings" element={<UserSettingsPage />} />

        {/* Admin Pages */}
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/parking" element={<ParkingManagementPage />} />
        <Route path="/admin/slots" element={<SlotManagementPage />} />
        <Route path="/admin/bookings" element={<BookingManagementPage />} />
        <Route path="/admin/users" element={<UserManagementPage />} />
        <Route path="/admin/analytics" element={<AnalyticsReportsPage />} />
        <Route path="/admin/settings" element={<AdminSettingsPage />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SmartParkProvider>
        <BrowserRouter>
          <AppRoutesAndToaster />
        </BrowserRouter>
      </SmartParkProvider>
    </ThemeProvider>
  );
}

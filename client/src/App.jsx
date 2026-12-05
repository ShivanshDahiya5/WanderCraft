import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { Navbar } from './components/Navbar.jsx';
import { Footer } from './components/Footer.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';

import { HomePage } from './pages/HomePage.jsx';
import { DestinationsPage } from './pages/DestinationsPage.jsx';
import { DestinationDetailPage } from './pages/DestinationDetailPage.jsx';
import { PackagesPage } from './pages/PackagesPage.jsx';
import { PackageDetailPage } from './pages/PackageDetailPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage.jsx';
import { ResetPasswordPage } from './pages/ResetPasswordPage.jsx';
import { TravellerDashboardPage } from './pages/TravellerDashboardPage.jsx';
import { TripPlannerPage } from './pages/TripPlannerPage.jsx';
import { ItineraryPage } from './pages/ItineraryPage.jsx';
import { MyTripsBookingsPage } from './pages/MyTripsBookingsPage.jsx';
import { BookingCheckoutPage } from './pages/BookingCheckoutPage.jsx';
import { BookingDetailPage } from './pages/BookingDetailPage.jsx';
import { ProviderDashboardPage } from './pages/ProviderDashboardPage.jsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';

export const App = () => {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/destinations" element={<DestinationsPage />} />
                <Route path="/destinations/:id" element={<DestinationDetailPage />} />
                <Route path="/packages" element={<PackagesPage />} />
                <Route path="/packages/:id" element={<PackageDetailPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

                {/* Traveller Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['traveller', 'admin']}>
                      <TravellerDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/planner"
                  element={
                    <ProtectedRoute allowedRoles={['traveller', 'admin']}>
                      <TripPlannerPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/trips"
                  element={
                    <ProtectedRoute allowedRoles={['traveller', 'admin']}>
                      <MyTripsBookingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/trips/:id"
                  element={
                    <ProtectedRoute allowedRoles={['traveller', 'admin']}>
                      <ItineraryPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/checkout/:packageId"
                  element={
                    <ProtectedRoute allowedRoles={['traveller', 'admin']}>
                      <BookingCheckoutPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/bookings/:id"
                  element={
                    <ProtectedRoute allowedRoles={['traveller', 'provider', 'admin']}>
                      <BookingDetailPage />
                    </ProtectedRoute>
                  }
                />

                {/* Service Provider Route */}
                <Route
                  path="/provider"
                  element={
                    <ProtectedRoute allowedRoles={['provider', 'admin']}>
                      <ProviderDashboardPage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Route */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />

                {/* Shared Authenticated Profile */}
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute allowedRoles={['traveller', 'provider', 'admin']}>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
};

export default App;

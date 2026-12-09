import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useDemoStore } from './store/useDemoStore';
import { PhoneShell } from './components/PhoneShell';
import { HomeDashboard } from './screens/home/HomeDashboard';
import { RequestDetail } from './screens/home/RequestDetail';
import { DeliveryConfirmationScreen } from './screens/home/DeliveryConfirmationScreen';
import { MyVehicleScreen } from './screens/vehicle/MyVehicleScreen';
import { MaintenanceLogScreen } from './screens/vehicle/MaintenanceLogScreen';
import { MaintenanceFormScreen } from './screens/vehicle/MaintenanceFormScreen';
import { EditVehicleScreen } from './screens/vehicle/EditVehicleScreen';
import { MyTripsScreen } from './screens/trips/MyTripsScreen';
import { CreateTripScreen } from './screens/trips/CreateTripScreen';
import { ProfileScreen } from './screens/profile/ProfileScreen';
import { EditProfileScreen } from './screens/profile/EditProfileScreen';
import { SettingsScreen } from './screens/profile/SettingsScreen';
import { PaymentDetailsScreen } from './screens/profile/PaymentDetailsScreen';
import { CargoSettingsScreen } from './screens/profile/CargoSettingsScreen';
import { CategoryEditorScreen } from './screens/profile/CategoryEditorScreen';
import { TripHistoryScreen } from './screens/profile/TripHistoryScreen';
import { HelpSupportScreen } from './screens/profile/HelpSupportScreen';
import { ReferralScreen } from './screens/profile/ReferralScreen';
import { PrivacySecurityScreen } from './screens/profile/PrivacySecurityScreen';
import { DeleteAccountScreen } from './screens/profile/DeleteAccountScreen';
import { NotificationsScreen } from './screens/notifications/NotificationsScreen';
import { LoyaltyScreen } from './screens/loyalty/LoyaltyScreen';
import { LoginScreen } from './screens/auth/LoginScreen';

export function App() {
  const loggedIn = useDemoStore((s) => s.session.loggedIn);

  return (
    <HashRouter>
      <PhoneShell>
        {!loggedIn ? (
          <Routes>
            <Route path="/login" element={<LoginScreen />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        ) : (
          <Routes>
            <Route path="/" element={<HomeDashboard />} />
            <Route path="/request/:id" element={<RequestDetail />} />
            <Route path="/delivery-confirmation" element={<DeliveryConfirmationScreen />} />
            <Route path="/notifications" element={<NotificationsScreen />} />
            <Route path="/vehicle" element={<MyVehicleScreen />} />
            <Route path="/vehicle/edit" element={<EditVehicleScreen />} />
            <Route path="/vehicle/maintenance" element={<MaintenanceLogScreen />} />
            <Route path="/vehicle/maintenance/add" element={<MaintenanceFormScreen />} />
            <Route path="/vehicle/maintenance/edit/:id" element={<MaintenanceFormScreen />} />
            <Route path="/trips" element={<MyTripsScreen />} />
            <Route path="/trips/create" element={<CreateTripScreen />} />
            <Route path="/loyalty" element={<LoyaltyScreen />} />
            <Route path="/profile" element={<ProfileScreen />} />
            <Route path="/profile/edit" element={<EditProfileScreen />} />
            <Route path="/profile/settings" element={<SettingsScreen />} />
            <Route path="/profile/settings/payment" element={<PaymentDetailsScreen />} />
            <Route path="/profile/cargo-settings" element={<CargoSettingsScreen />} />
            <Route path="/profile/cargo-settings/category/:id" element={<CategoryEditorScreen />} />
            <Route path="/profile/trip-history" element={<TripHistoryScreen />} />
            <Route path="/profile/help" element={<HelpSupportScreen />} />
            <Route path="/profile/referral" element={<ReferralScreen />} />
            <Route path="/profile/privacy" element={<PrivacySecurityScreen />} />
            <Route path="/profile/delete-account" element={<DeleteAccountScreen />} />
            <Route path="/login" element={<LoginScreen />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </PhoneShell>
    </HashRouter>
  );
}

export default App;

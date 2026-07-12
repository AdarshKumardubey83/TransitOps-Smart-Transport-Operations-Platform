import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { AppShell } from "../../components/layout/AppShell";
import { Spinner } from "../../components/common/Spinner";
import { useAuth } from "../../context/AuthContext";
import { hasRoleAccess } from "../../utils/permissions";
import { LoginPage } from "../../pages/LoginPage";
import { RegisterPage } from "../../pages/RegisterPage";
import { DashboardPage } from "../../pages/DashboardPage";
import { VehiclesPage } from "../../pages/VehiclesPage";
import { DriversPage } from "../../pages/DriversPage";
import { TripsPage } from "../../pages/TripsPage";
import { MaintenancePage } from "../../pages/MaintenancePage";
import { FuelPage } from "../../pages/FuelPage";
import { ExpensesPage } from "../../pages/ExpensesPage";
import { ReportsPage } from "../../pages/ReportsPage";
import { ProfilePage } from "../../pages/ProfilePage";
import { SecurityPage } from "../../pages/SecurityPage";
import { UnauthorizedPage } from "../../pages/UnauthorizedPage";
import { NotFoundPage } from "../../pages/NotFoundPage";
import { CommandPalette } from "../../pages/partials/CommandPalette";

const ProtectedRoute = ({ roles }) => {
  const { isAuthenticated, isBootstrapping, user } = useAuth();

  if (isBootstrapping) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-12 w-12" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!hasRoleAccess(user, roles)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export const AppRouter = () => (
  <BrowserRouter>
    <CommandPalette />
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/vehicles" element={<VehiclesPage />} />
          <Route path="/drivers" element={<DriversPage />} />
          <Route path="/trips" element={<TripsPage />} />
          <Route path="/maintenance" element={<MaintenancePage />} />
          <Route path="/fuel" element={<FuelPage />} />
          <Route path="/expenses" element={<ExpensesPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings/profile" element={<ProfilePage />} />
          <Route path="/settings/security" element={<SecurityPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </BrowserRouter>
);

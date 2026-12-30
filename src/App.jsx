import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import "./App.css";
import { RoleProvider, useRole } from "./components/RoleContext.jsx";
import { RoleRoute } from "./components/RoleRoute.jsx";
import { AppLayout } from "./components/AppLayout.jsx";
import { AuthPage } from "./pages/AuthPage.jsx";
import { DashboardPage } from "./pages/DashboardPage.jsx";
import { StaffPage } from "./pages/StaffPage.jsx";
import { SimpleRolePage } from "./pages/SimpleRolePage.jsx";
import { OrdersPage } from "./pages/OrdersPage.jsx";
import { LocationsPage } from "./pages/LocationsPage.jsx";
import { BillingPage } from "./pages/BillingPage.jsx";

function SignedInRoute() {
  const { user } = useRole();
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <RoleProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/forgot-password" element={<AuthPage mode="forgot" />} />

        <Route element={<SignedInRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route element={<RoleRoute page="staff" />}>
              <Route path="/staff" element={<StaffPage />} />
            </Route>
            <Route element={<RoleRoute page="orders" />}>
              <Route path="/orders" element={<OrdersPage />} />
            </Route>
            <Route element={<RoleRoute page="locations" />}>
              <Route path="/locations" element={<LocationsPage />} />
            </Route>
            <Route element={<RoleRoute page="billing" />}>
              <Route path="/billing" element={<BillingPage />} />
            </Route>
            <Route element={<RoleRoute page="reports" />}>
              <Route path="/reports" element={<SimpleRolePage page="reports" />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </RoleProvider>
  );
}

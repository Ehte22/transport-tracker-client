import { BrowserRouter, Route, Routes } from "react-router-dom";
import AdminLayout from "./layout/AdminLayout";
import Dashboard from "./pages/Dashboard";
import Vehicles from "./pages/Vehicles";
import RoutesPage from "./pages/RoutesPage";
import Alerts from "./pages/Alerts";
import LiveTracking from "./pages/LiveTracking";
import AdminLogin from "./pages/AdminLogin";
import PrivateRoute from "./components/PrivateRoute";
import DevicePage from "./pages/DevicePage";
import Home from "./pages/Home";
import AssignDevicePage from "./pages/AssignDevicePage";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Home />} />

        {/* ADMIN LAYOUT */}
        <Route element={<PrivateRoute role="admin" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="vehicles" element={<Vehicles />} />
            <Route path="routes" element={<RoutesPage />} />
            <Route path="alerts" element={<Alerts />} />
            <Route path="live" element={<LiveTracking />} />
            <Route path="device" element={<DevicePage />} />
            <Route path="assign-device" element={<AssignDevicePage />} />
          </Route>
        </Route>

        {/* AUTH */}
        <Route path="/login" element={<AdminLogin />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App

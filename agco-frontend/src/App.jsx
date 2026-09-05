import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import MainLayout from "./layouts/MainLayout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Members from "./pages/Members";
import Procurement from "./pages/Procurement";
import Warehouse from "./pages/Warehouse";
import Sales from "./pages/Sales";
import Finance from "./pages/Finance";
import MarketPrices from "./pages/MarketPrices";
import CollectionCentres from "./pages/CollectionCentres";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import BoardMeetings from "./pages/BoardMeetings";
import Compliance from "./pages/Compliance";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/members" element={<Members />} />
              <Route path="/procurement" element={<Procurement />} />
              <Route path="/warehouse" element={<Warehouse />} />
              <Route path="/sales" element={<Sales />} />
              <Route path="/finance" element={<Finance />} />
              <Route path="/market" element={<MarketPrices />} />
              <Route path="/collection-centres" element={<CollectionCentres />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/board" element={<BoardMeetings />} />
              <Route path="/board-meetings" element={<BoardMeetings />} />
              <Route path="/compliance" element={<Compliance />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
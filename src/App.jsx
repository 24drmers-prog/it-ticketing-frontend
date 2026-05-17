import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const Tickets = lazy(() => import("./pages/Tickets"));
const TicketDetail = lazy(() => import("./pages/TicketDetail"));
const Users = lazy(() => import("./pages/Users"));

const RouteLoader = () => (
  <div style={{
    minHeight: "100vh",
    background: "linear-gradient(135deg, #e8f0ff 0%, #f5e6ff 50%, #e6f7ff 100%)",
    display: "flex", alignItems: "center", justifyContent: "center",
    color: "#a0aec0", fontFamily: "Inter, sans-serif"
  }}>Loading...</div>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Suspense fallback={<RouteLoader />}>
                <Dashboard />
              </Suspense>
            </ProtectedRoute>
          } />
          <Route path="/tickets" element={
            <ProtectedRoute>
              <Suspense fallback={<RouteLoader />}>
                <Tickets />
              </Suspense>
            </ProtectedRoute>
          } />
          <Route path="/tickets/:id" element={
            <ProtectedRoute>
              <Suspense fallback={<RouteLoader />}>
                <TicketDetail />
              </Suspense>
            </ProtectedRoute>
          } />
          <Route path="/users" element={
            <ProtectedRoute roles={["superuser", "admin"]}>
              <Suspense fallback={<RouteLoader />}>
                <Users />
              </Suspense>
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
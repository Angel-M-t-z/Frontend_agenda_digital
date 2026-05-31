// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import RutaProtegida from "./components/RutaProtegida";
import RecuperarPassword from "./pages/RecuperarPassword";
import ResetPassword     from "./pages/ResetPassword";

// Importaciones de páginas — se irán descomentando conforme se construyan
import Login from "./pages/Login";
import VistaPublica from "./pages/VistaPublica";
import DashboardAdmin from "./pages/admin/DashboardAdmin";
import NuevaConferencia from "./pages/admin/NuevaConferencia";
import EditarConferencia from "./pages/admin/EditarConferencia";
import CrearUsuario from "./pages/admin/CrearUsuario";
import ListaUsuarios from "./pages/admin/ListaUsuarios";
import EditarUsuario from "./pages/admin/EditarUsuario";
import GestionSemanas from "./pages/admin/GestionSemanas";
import DashboardEstudiante from "./pages/estudiante/DashboardEstudiante";

// import AgendaEstudiante   from "./pages/estudiante/AgendaEstudiante";

// Placeholders temporales mientras se construyen las páginas
const Construccion = ({ nombre }) => (
  <div style={{ padding: 40, textAlign: "center", fontFamily: "sans-serif" }}>
    <h2>🚧 {nombre}</h2>
    <p style={{ color: "#64748b", marginTop: 8 }}>Esta pantalla está en construcción.</p>
  </div>
);

const SinPermiso = () => (
  <div style={{ padding: 40, textAlign: "center", fontFamily: "sans-serif" }}>
    <h2 style={{ color: "#ef4444" }}>⛔ Sin permiso</h2>
    <p style={{ color: "#64748b", marginTop: 8 }}>No tienes acceso a esta página.</p>
  </div>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* ── Públicas ──────────────────────────────────────────────────── */}
          <Route path="/"      element={<Navigate to="/inicio" replace />} />
          <Route path="/inicio" element={<VistaPublica />} />
          <Route path="/login"  element={<Login />} />
          <Route path="/recuperar-password" element={<RecuperarPassword />} />
          <Route path="/reset-password"     element={<ResetPassword />} />

          {/* ── Admin ─────────────────────────────────────────────────────── */}
          <Route path="/admin/conferencias" element={
            <RutaProtegida rolRequerido="ADMIN">
              <DashboardAdmin />
            </RutaProtegida>
          }/>
          <Route path="/admin/conferencias/nueva" element={
            <RutaProtegida rolRequerido="ADMIN">
              <NuevaConferencia />
            </RutaProtegida>
          }/>
          <Route path="/admin/conferencias/editar/:id" element={
            <RutaProtegida rolRequerido="ADMIN">
              <EditarConferencia />
            </RutaProtegida>
          }/>
          <Route path="/admin/usuarios/nuevo" element={
            <RutaProtegida rolRequerido="ADMIN">
              <CrearUsuario />
            </RutaProtegida>
          }/>
          <Route path="/admin/usuarios" element={
            <RutaProtegida rolRequerido="ADMIN">
              <ListaUsuarios />
            </RutaProtegida>
          }/>
          <Route path="/admin/usuarios/editar/:id" element={
            <RutaProtegida rolRequerido="ADMIN">
              <EditarUsuario />
            </RutaProtegida>
          }/>

          <Route path="/admin/semanas" element={
            <RutaProtegida rolRequerido="ADMIN">
              <GestionSemanas />
            </RutaProtegida>
          }/>

          {/* ── Estudiante ────────────────────────────────────────────────── */}
          <Route path="/estudiante/conferencias" element={
            <RutaProtegida rolRequerido="ESTUDIANTE">
              <DashboardEstudiante />
            </RutaProtegida>
          }/>
          <Route path="/estudiante/agenda" element={
            <RutaProtegida rolRequerido="ESTUDIANTE">
              <Construccion nombre="Mi Agenda" />
            </RutaProtegida>
          }/>

          {/* ── Fallback ──────────────────────────────────────────────────── */}
          <Route path="/sin-permiso" element={<SinPermiso />} />
          <Route path="*" element={<Navigate to="/login" replace />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

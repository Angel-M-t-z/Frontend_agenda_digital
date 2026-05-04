// src/components/RutaProtegida.jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// rolRequerido: "ADMIN" | "ESTUDIANTE" | null (cualquier autenticado)
export default function RutaProtegida({ children, rolRequerido }) {
  const { estaAutenticado, usuario } = useAuth();

  if (!estaAutenticado()) {
    return <Navigate to="/login" replace />;
  }

  if (rolRequerido && usuario?.rol !== rolRequerido) {
    return <Navigate to="/sin-permiso" replace />;
  }

  return children;
}

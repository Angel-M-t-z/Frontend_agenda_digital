// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import { login as loginService } from "../api/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("darkMode") === "true";
  });

  const toggleDarkMode = () => {
    setDarkMode(prev => {
      localStorage.setItem("darkMode", String(!prev));
      return !prev;
    });
  };

  // Al recargar la página, recupera la sesión del localStorage
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem("usuario");
    return guardado ? JSON.parse(guardado) : null;
  });

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  // ── Login ─────────────────────────────────────────────────────────────────
  const login = async (correo, password) => {
    setCargando(true);
    setError(null);
    try {
      const data = await loginService(correo, password);

      // Guardar todos los datos relevantes del usuario
      const datosUsuario = {
        id:        data.id,
        nombre:    data.nombre,
        correo:    data.correo,
        rol:       data.rol,
        carrera:   data.carrera,   // null si es admin
        matricula: data.matricula, // null si es admin
      };

      localStorage.setItem("token",   data.token);
      localStorage.setItem("usuario", JSON.stringify(datosUsuario));
      setUsuario(datosUsuario);

      return data.rol; // el componente Login usa esto para redirigir
    } catch (err) {
      setError(err.response?.data?.mensaje || "Correo o contraseña incorrectos");
      throw err;
    } finally {
      setCargando(false);
    }
  };

  // ── Logout ────────────────────────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuario(null);
  };

  // ── Helpers ───────────────────────────────────────────────────────────────
  const esAdmin       = () => usuario?.rol === "ADMIN";
  const esEstudiante  = () => usuario?.rol === "ESTUDIANTE";
  const estaAutenticado = () => !!usuario;

  return (
    <AuthContext.Provider value={{
      usuario,
      cargando,
      error,
      login,
      logout,
      esAdmin,
      esEstudiante,
      estaAutenticado,
      darkMode,
      toggleDarkMode,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

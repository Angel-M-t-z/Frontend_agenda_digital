// src/api/api.js
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Agrega el token JWT automáticamente a cada petición
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Si el token expira o es inválido, cierra sesión automáticamente
// ✅ Excluir la ruta de login para no redirigir cuando las credenciales son incorrectas
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const esRutaLogin = error.config?.url?.includes("/api/auth/login");

    if (error.response?.status === 401 && !esRutaLogin) {
      localStorage.removeItem("token");
      localStorage.removeItem("usuario");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;

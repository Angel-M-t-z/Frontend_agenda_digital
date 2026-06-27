// src/api/api.js
import axios from "axios";

// Detectar la IP del servidor automáticamente
const getBaseUrl = () => {
  const hostname = window.location.hostname;
  // Si es localhost o 127.0.0.1, usar localhost
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:8081';
  }
  // Si no, usar la misma IP desde la que se sirve el frontend
  return `http://${hostname}:8081`;
};

const BASE_URL = getBaseUrl();

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Función para obtener URLs de imágenes correctamente
export const getImageUrl = (path) => {
  if (!path) return null;
  // Si ya es una URL completa con http, devolverla
  if (path.startsWith('http://') || path.startsWith('https://')) {
    // Reemplazar localhost por la IP actual si es necesario
    if (path.includes('localhost')) {
      return path.replace('localhost:8081', `${window.location.hostname}:8081`);
    }
    return path;
  }
  // Si es ruta relativa, construir con BASE_URL
  if (path.startsWith('/')) {
    return `${BASE_URL}${path}`;
  }
  return `${BASE_URL}/uploads/${path}`;
};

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
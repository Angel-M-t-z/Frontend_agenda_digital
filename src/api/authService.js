// src/api/authService.js
import api from "./api";

// Login — el backend espera "correo" no "email"
export const login = async (correo, password) => {
  const response = await api.post("/api/auth/login", { correo, password });
  return response.data;
};

// Cambiar contraseña del usuario autenticado
export const cambiarPassword = async (passwordActual, passwordNueva) => {
  const response = await api.put("/api/auth/cambiar-password", {
    passwordActual,
    passwordNueva,
  });
  return response.data;
};

// src/api/usuarioService.js
import api from "./api";

// ── Solo admin ────────────────────────────────────────────────────────────────

// Listar usuarios (con filtro opcional por rol o carrera)
export const getUsuarios = async (filtros = {}) => {
  const response = await api.get("/api/usuarios", { params: filtros });
  return response.data;
};

// Obtener usuario por ID
export const getUsuario = async (id) => {
  const response = await api.get(`/api/usuarios/${id}`);
  return response.data;
};

// Crear usuario (estudiante o admin)
export const crearUsuario = async (datos) => {
  const response = await api.post("/api/usuarios", datos);
  return response.data;
};

// Actualizar usuario por admin
export const actualizarUsuario = async (id, datos) => {
  const response = await api.put(`/api/usuarios/${id}`, datos);
  return response.data;
};

// Desactivar usuario (soft delete)
export const desactivarUsuario = async (id) => {
  await api.put(`/api/usuarios/${id}/desactivar`);
};

// Eliminar usuario
export const eliminarUsuario = async (id) => {
  await api.delete(`/api/usuarios/${id}`);
};

// ── Estudiante autenticado ────────────────────────────────────────────────────

// Actualizar datos propios (solo correo)
export const actualizarDatosPropios = async (datos) => {
  const response = await api.put("/api/usuarios/me", datos);
  return response.data;
};

// Cambiar contraseña del usuario autenticado
export const cambiarPassword = async (datos) => {
  await api.put("/api/usuarios/me/password", datos);
};
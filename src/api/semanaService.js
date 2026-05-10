// src/api/semanaService.js
import api from "./api";

// Obtener la semana académica activa (público)
export const getSemanaActiva = async () => {
  const response = await api.get("/api/semanas/activa");
  return response.data;
};

// Obtener conferencias de una semana con filtros opcionales (público)
// filtros: { dia, carrera, busqueda }
export const getConferencias = async (semanaId, filtros = {}) => {
  const params = {};
  if (filtros.dia)      params.dia = filtros.dia;
  if (filtros.carrera)  params.carrera = filtros.carrera;
  if (filtros.busqueda) params.busqueda = filtros.busqueda;
  const response = await api.get(`/api/semanas/${semanaId}/conferencias`, { params });
  return response.data;
};

// Obtener detalle de una conferencia (público)
export const getConferencia = async (id) => {
  const response = await api.get(`/api/conferencias/${id}`);
  return response.data;
};

// ── Solo admin ────────────────────────────────────────────────────────────────

// Listar todas las semanas (historial)
export const getSemanas = async () => {
  const response = await api.get("/api/semanas");
  return response.data;
};

// Crear nueva semana académica
export const crearSemana = async (datos) => {
  const response = await api.post("/api/semanas", datos);
  return response.data;
};

// Activar una semana
export const activarSemana = async (id) => {
  const response = await api.put(`/api/semanas/${id}/activar`);
  return response.data;
};

// Desactivar una semana
export const desactivarSemana = async (id) => {
  const response = await api.put(`/api/semanas/${id}/desactivar`);
  return response.data;
};

// Eliminar una semana
export const eliminarSemana = async (id) => {
  await api.delete(`/api/semanas/${id}`);
};

// Crear conferencia dentro de una semana
export const crearConferencia = async (semanaId, datos) => {
  const response = await api.post(`/api/conferencias?semanaId=${semanaId}`, datos);
  return response.data;
};

// Actualizar conferencia
export const actualizarConferencia = async (id, datos) => {
  const response = await api.put(`/api/conferencias/${id}`, datos);
  return response.data;
};

// Eliminar conferencia
export const eliminarConferencia = async (id) => {
  await api.delete(`/api/conferencias/${id}`);
};

// Actualizar semana académica
export const actualizarSemana = async (id, datos) => {
  const response = await api.put(`/api/semanas/${id}`, datos);
  return response.data;
};

// Obtener conferencias con estado de inscripción (estudiante autenticado)
export const getConferenciasEstudiante = async (semanaId, filtros = {}) => {
  const params = {};
  if (filtros.dia)      params.dia = filtros.dia;
  if (filtros.carrera)  params.carrera = filtros.carrera;
  if (filtros.busqueda) params.busqueda = filtros.busqueda;
  const response = await api.get(`/api/semanas/${semanaId}/conferencias/mis`, { params });
  return response.data;
};
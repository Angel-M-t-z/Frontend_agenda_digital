// src/api/inscripcionService.js
import api from "./api";

// Inscribirse a una conferencia (estudiante)
export const inscribirse = async (conferenciaId) => {
  const response = await api.post("/api/inscripciones", { conferenciaId });
  return response.data;
};

// Cancelar inscripción (estudiante)
export const cancelarInscripcion = async (conferenciaId) => {
  await api.delete(`/api/inscripciones/${conferenciaId}`);
};

// Obtener agenda personal del estudiante autenticado
export const getAgenda = async (semanaId) => {
  const response = await api.get(`/api/inscripciones/agenda/${semanaId}`);
  return response.data;
};

// Listar estudiantes inscritos en una conferencia (admin)
export const getInscripcionesPorConferencia = async (conferenciaId) => {
  const response = await api.get(`/api/inscripciones/conferencia/${conferenciaId}`);
  return response.data;
};

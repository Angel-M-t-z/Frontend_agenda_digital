// src/api/uploadService.js
//
// En desarrollo sube las imágenes al backend local (Spring Boot).
// Cuando pases a producción, cambia esta implementación por Cloudinary.

import api from "./api";

/**
 * Sube una imagen al backend y devuelve su URL pública.
 * @param {File} file   - Archivo de imagen seleccionado
 * @param {string} tipo - "conferencistas" | "logos"
 * @returns {Promise<string|null>} URL pública de la imagen
 */
export const subirImagen = async (file, tipo = "general") => {
  if (!file) return null;

  const formData = new FormData();
  formData.append("archivo", file);
  formData.append("tipo", tipo);

  // Nota: al subir FormData, axios no debe poner Content-Type manual
  // porque el browser lo agrega con el boundary correcto automáticamente
  const response = await api.post("/api/archivos/subir", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data.url;
};
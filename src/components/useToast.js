// src/components/useToast.js
import { useState, useCallback } from "react";

/**
 * Hook para mostrar un Toast personalizado.
 *
 * Uso:
 *   const { toastProps, mostrarToast } = useToast();
 *   ...
 *   mostrarToast("Mensaje aquí", "exito");  // tipo: "exito" | "error" | "info"
 *   ...
 *   {toastProps && <Toast {...toastProps} />}
 */
export function useToast() {
  const [toastProps, setToastProps] = useState(null);

  const mostrarToast = useCallback((mensaje, tipo = "info") => {
    setToastProps({ mensaje, tipo, onClose: () => setToastProps(null) });
  }, []);

  return { toastProps, mostrarToast };
}

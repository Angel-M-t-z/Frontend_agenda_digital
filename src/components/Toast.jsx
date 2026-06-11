// src/components/Toast.jsx
import { useEffect, useState } from "react";

/**
 * Toast – notificación personalizada para reemplazar alert().
 *
 * Props:
 *   mensaje  (string)  – texto a mostrar
 *   tipo     (string)  – "exito" | "error" | "info"  (default "info")
 *   onClose  (fn)      – callback cuando se cierra
 *   duracion (number)  – ms antes de auto-cerrar (default 3500)
 */
export default function Toast({ mensaje, tipo = "info", onClose, duracion = 3500 }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // pequeño delay para activar la transición de entrada
    const tIn = setTimeout(() => setVisible(true), 10);
    const tOut = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 350); // espera a que termine la salida
    }, duracion);
    return () => { clearTimeout(tIn); clearTimeout(tOut); };
  }, [duracion, onClose]);

  const colores = {
    exito: { bg: "#16a34a", borde: "#15803d", icono: "✓" },
    error: { bg: "#dc2626", borde: "#b91c1c", icono: "✕" },
    info:  { bg: "#2563eb", borde: "#1d4ed8", icono: "ℹ" },
  };

  const c = colores[tipo] ?? colores.info;

  return (
    <div
      onClick={() => { setVisible(false); setTimeout(onClose, 350); }}
      style={{
        position: "fixed",
        bottom: 32,
        right: 32,
        zIndex: 99999,
        display: "flex",
        alignItems: "flex-start",
        gap: 12,
        minWidth: 280,
        maxWidth: 400,
        background: c.bg,
        border: `1px solid ${c.borde}`,
        borderRadius: 10,
        padding: "14px 18px",
        boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
        cursor: "pointer",
        userSelect: "none",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(20px)",
        transition: "opacity 0.3s ease, transform 0.3s ease",
      }}
    >
      {/* Icono */}
      <span style={{
        flexShrink: 0,
        width: 24,
        height: 24,
        borderRadius: "50%",
        background: "rgba(255,255,255,0.25)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 700,
        fontSize: 14,
        color: "#fff",
        marginTop: 1,
      }}>
        {c.icono}
      </span>

      {/* Texto */}
      <span style={{
        flex: 1,
        color: "#fff",
        fontSize: 14,
        lineHeight: 1.45,
        fontFamily: "inherit",
      }}>
        {mensaje}
      </span>

      {/* Botón cerrar */}
      <span style={{
        flexShrink: 0,
        color: "rgba(255,255,255,0.75)",
        fontSize: 16,
        lineHeight: 1,
        marginTop: 1,
      }}>
        ×
      </span>
    </div>
  );
}

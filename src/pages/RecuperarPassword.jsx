// src/pages/RecuperarPassword.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { recuperarPassword } from "../api/authService";
import { useAuth } from "../context/AuthContext";

const FONDO    = "/img/fondo_claro.jpg";
const LOGO_UMB = "/img/umb_logo.png";

export default function RecuperarPassword() {
  const navigate = useNavigate();

  const [correo, setCorreo]   = useState("");
  const [enviado, setEnviado] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError]     = useState("");
  const { darkMode: dm, toggleDarkMode } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setCargando(true);
    try {
      await recuperarPassword(correo);
      setEnviado(true);
    } catch (err) {
      setError(err.response?.data?.mensaje || "Ocurrió un error. Intenta de nuevo.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      fontFamily: "'Segoe UI', 'DM Sans', sans-serif",
      position: "relative",
    }}>

      <div style={{ position: "fixed", inset: 0, zIndex: -2, background: dm ? "#000000" : "#ffffff", transition: "background 0.3s" }} />

      {/* ── TOPBAR ── */}
      <header style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 28px",
        background: "transparent",
        zIndex: 10,
      }}>
        {/* Izquierda: Volver */}
        <a
          onClick={() => navigate("/login")}
          style={{
            color: "#fff",
            textDecoration: "none",
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
            textShadow: "0 1px 4px rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          ← Volver al inicio
        </a>

        {/* Centro: Logo */}
        <div style={{
          position: "absolute",
          left: "50%",
          transform: "translateX(-50%)",
          pointerEvents: "none",
        }}>
          <img
            src={LOGO_UMB}
            alt="UMB"
            style={{ height: 48, pointerEvents: "auto" }}
            onError={e => {
              e.target.style.display = "none";
              e.target.nextSibling.style.display = "flex";
            }}
          />
          <div style={{
            display: "none",
            background: "#28a85a", color: "#fff",
            fontWeight: 700, fontSize: 16,
            padding: "4px 12px", borderRadius: 6,
            letterSpacing: 1,
          }}>UMB</div>
        </div>

        {/* Derecha: Modo oscuro */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: dm ? "#c8d4c8" : "#1a1a1a", fontSize: 13 }}>
          <span style={{ textShadow: "0 1px 4px rgba(0,0,0,0.5)" }}>Modo oscuro</span>
          <button
            onClick={toggleDarkMode}
            style={{
              width: 36, height: 20, borderRadius: 10,
              background: dm ? "#28a85a" : "#f97316",
              border: "none", cursor: "pointer",
              position: "relative", transition: "background 0.25s",
            }}
          >
            <span style={{
              position: "absolute", top: 3,
              left: dm ? 19 : 3,
              width: 14, height: 14, borderRadius: "50%",
              background: "#fff", transition: "left 0.25s",
            }} />
          </button>
        </div>
      </header>

      {/* ── CONTENIDO PRINCIPAL ── */}
      <div className="auth-page-content" style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 24px",
      }}>
        <div className="auth-form-box" style={{
          background: dm ? "rgba(0,0,0,0.88)" : "rgba(255,255,255,0.92)",
          backdropFilter: "blur(14px)",
          borderRadius: 12,
          padding: "36px 32px",
          width: "100%",
          maxWidth: 360,
          boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
          border: dm ? "2px solid #28a85a" : "2px solid #f97316",
        }}>

          {/* ── PANTALLA: Correo enviado ── */}
          {enviado ? (
            <div style={{ textAlign: "center", border: "2px solid #28a85a", }}>
              {/* Ícono de éxito */}
              <div style={{
                width: 64, height: 64, borderRadius: "50%",
                background: dm ? "rgba(40,168,90,0.15)" : "#fff7ed",
                border: "2px solid rgba(40,168,90,0.5)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 20px",
                fontSize: 28,
              }}>
                ✉️
              </div>

              <h2 style={{
                fontSize: 17, fontWeight: 700,
                color: dm ? "#c8d4c8" : "#000000",
                marginBottom: 10, letterSpacing: "0.05em",
              }}>
                ¡CORREO ENVIADO!
              </h2>

              <p style={{
                fontSize: 13, color: dm ? "#8a9e8a" : "#000000",
                marginBottom: 6, lineHeight: 1.6,
              }}>
                Si el correo <strong style={{ color: dm ? "#c8d4c8" : "#000000" }}>{correo}</strong> está
                registrado en el sistema, recibirás un enlace para restablecer tu contraseña.
              </p>

              <p style={{
                fontSize: 12, color: dm ? "#8a9e8a" : "#333333",
                marginBottom: 24, lineHeight: 1.5,
              }}>
                Revisa también tu carpeta de spam. El enlace expira en <strong>1 hora</strong>.
              </p>

              <button
                onClick={() => navigate("/login")}
                style={{
                  width: "100%",
                  padding: "10px",
                  background: dm ? "#28a85a" : "#f97316",
                  color: "#fff",
                  border: "none",
                  borderRadius: 6,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                Volver al inicio de sesión
              </button>
            </div>
          ) : (
            /* ── PANTALLA: Formulario ── */
            <>
              {/* Ícono */}
              <div style={{
                width: 52, height: 52, borderRadius: "50%",
                background: "rgba(37,99,235,0.12)",
                border: "1.5px solid rgba(37,99,235,0.3)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 16px",
                fontSize: 22,
              }}>
                🔑
              </div>

              <h2 style={{
                textAlign: "center",
                fontSize: 17,
                fontWeight: 700,
                color: dm ? "#c8d4c8" : "#000000",
                marginBottom: 8,
                letterSpacing: "0.08em",
              }}>
                RECUPERAR CONTRASEÑA
              </h2>

              <p style={{
                textAlign: "center",
                fontSize: 13,
                color: dm ? "#8a9e8a" : "#000000",
                marginBottom: 24,
                lineHeight: 1.5,
              }}>
                Ingresa tu correo institucional y te enviaremos un enlace para restablecer tu contraseña.
              </p>

              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>

                <div>
                  <label style={labelStyle(dm)}>Correo institucional:</label>
                  <input
                    type="email"
                    value={correo}
                    onChange={e => setCorreo(e.target.value)}
                    placeholder="ejemplo@umb.edu.mx"
                    required
                    style={inputStyle(dm)}
                  />
                </div>

                {/* Error */}
                {error && (
                  <p style={{
                    color: "#ef4444",
                    fontSize: 12,
                    textAlign: "center",
                    background: "rgba(254,226,226,0.9)",
                    padding: "7px 10px",
                    borderRadius: 6,
                    margin: 0,
                  }}>
                    {error}
                  </p>
                )}

                {/* Botón enviar */}
                <button
                  type="submit"
                  disabled={cargando}
                  style={{
                    marginTop: 4,
                    padding: "10px",
                    background: dm ? "#28a85a" : "#f97316",
                    color: "#fff",
                    border: "none",
                    borderRadius: 6,
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: cargando ? "not-allowed" : "pointer",
                    opacity: cargando ? 0.7 : 1,
                    transition: "opacity 0.2s",
                    fontFamily: "inherit",
                  }}
                >
                  {cargando ? "Enviando..." : "Enviar enlace"}
                </button>

                {/* Volver */}
                <a
                  onClick={() => navigate("/login")}
                  style={{
                    textAlign: "center",
                    fontSize: 12,
                    color: dm ? "#28a85a" : "#f97316",
                    textDecoration: "none",
                    marginTop: 2,
                    cursor: "pointer",
                  }}
                >
                  ← Volver al inicio de sesión
                </a>
              </form>
            </>
          )}
        </div>
      </div>

      {/* ── FOOTER ── */}
      <footer style={{
        textAlign: "center",
        fontSize: 12,
        color: dm ? "#8a9e8a" : "#555555",
        padding: "12px",
        textShadow: "0 1px 4px rgba(0,0,0,0.4)",
      }}>
        Todos los derechos reservados 2026.
      </footer>
    </div>
  );
}

// ── Helpers de estilo (idénticos a Login.jsx) ─────────────────────────────────
const labelStyle = (dm) => ({
  display: "block",
  fontSize: 13,
  color: dm ? "#c8d4c8" : "#000000",
  marginBottom: 5,
  fontWeight: 500,
});

const inputStyle = (dm) => ({
  width: "100%",
  padding: "8px 12px",
  borderRadius: 6,
  border: `1px solid ${dm ? "#28a85a" : "#f97316"}`,
  fontSize: 13,
  background: dm ? "#000000" : "#fff",
  color: dm ? "#c8d4c8" : "#000000",
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "inherit",
});
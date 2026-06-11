// src/pages/Login.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const FONDO    = "/img/fondo_claro.jpg";
const LOGO_UMB = "/img/umb_logo.png";

export default function Login() {
  const navigate = useNavigate();
  const { login, cargando, error } = useAuth();

  const [identificador, setIdentificador] = useState(""); // correo o matrícula
  const [password, setPassword]           = useState("");
  const { darkMode: dm, toggleDarkMode } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const rol = await login(identificador, password);
      if (rol === "ADMIN") {
        navigate("/admin/conferencias");
      } else {
        navigate("/estudiante/conferencias");
      }
    } catch {
      // el error lo maneja AuthContext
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

      {/* Fondo */}
      <div style={{
        position: "fixed", inset: 0, zIndex: -2,
        backgroundImage: `url(${FONDO})`,
        backgroundSize: "cover", backgroundPosition: "center",
      }} />
      <div style={{
        position: "fixed", inset: 0, zIndex: -1,
        background: dm ? "rgba(0,0,0,0.55)" : "rgba(0,0,0,0.15)",
        transition: "background 0.3s",
      }} />

      {/* ── TOPBAR ACTUALIZADO ── */}
      <header style={{
        position: "relative", // Importante para el logo absoluto
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 28px",
        background: "transparent",
        zIndex: 10,
      }}>
        {/* Izquierda: Enlace de Inicio */}
        <a 
          onClick={() => navigate("/")} 
          style={{ 
            color: "#fff", 
            textDecoration: "none", 
            fontSize: 14, 
            fontWeight: 600, 
            cursor: "pointer",
            textShadow: "0 1px 4px rgba(0,0,0,0.5)"
          }}
        >
          Inicio
        </a>

        {/* Centro: Logo UMB (Posicionamiento Absoluto) */}
        <div style={{ 
          position: "absolute", 
          left: "50%", 
          transform: "translateX(-50%)",
          pointerEvents: "none" // Evita que el contenedor bloquee clics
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
      <div className="login-content" style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 60px",
        gap: 40,
      }}>

        {/* Izquierda: título + redes */}
        <div className="login-hero" style={{ flex: 1, maxWidth: 560 }}>
          <h1 style={{
            color: "#fff",
            fontSize: "clamp(24px, 3.5vw, 42px)",
            fontWeight: 900,
            lineHeight: 1.15,
            textShadow: "0 2px 16px rgba(0,0,0,0.6)",
            marginBottom: 32,
            textTransform: "uppercase",
          }}>
            Sistema para la gestión de sesiones de la semana académica de la UES San José del Rincón
          </h1>

          {/* Redes sociales */}
          <div className="social-btns" style={{ display: "flex", gap: 12 }}>
            <a href="#" style={socialBtn("#1877f2")}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
              </svg>
            </a>
            <a href="#" style={socialBtn("#25d366")}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
              </svg>
            </a>
          </div>
        </div>

        {/* Derecha: formulario */}
        <div className="login-form-box" style={{
          background: dm ? "rgba(0,0,0,0.85)" : "rgba(255,255,255,0.92)",
          backdropFilter: "blur(14px)",
          borderRadius: 12,
          padding: "36px 32px",
          width: "100%",
          maxWidth: 340,
          boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
        }}>
          <h2 style={{
            textAlign: "center",
            fontSize: 17,
            fontWeight: 700,
            color: dm ? "#c8d4c8" : "#000000",
            marginBottom: 24,
            letterSpacing: "0.08em",
          }}>
            INICIAR SESIÓN
          </h2>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* Correo o matrícula */}
            <div>
              <label style={labelStyle(dm)}>Identificador:</label>
              <input
                type="text"
                value={identificador}
                onChange={e => setIdentificador(e.target.value)}
                placeholder="Número de empleado o matrícula"
                required
                style={inputStyle(dm)}
              />
            </div>

            {/* Contraseña */}
            <div>
              <label style={labelStyle(dm)}>Contraseña:</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••"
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

            {/* Botón ingresar */}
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
              {cargando ? "Ingresando..." : "Ingresar"}
            </button>

            {/* Olvidé mi contraseña */}
            <a 
             onClick={() => navigate("/recuperar-password")}
             style={{
              textAlign: "center",
              fontSize: 12,
              color: dm ? "#28a85a" : "#f97316",
              textDecoration: "none",
              marginTop: 2,
              cursor: "pointer",
            }}>
              Olvidé mi contraseña
            </a>
          </form>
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

// ── Helpers de estilo ─────────────────────────────────────────────────────────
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
  color: dm ? "#c8d4c8" : "#0f1c14",
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "inherit",
});

const socialBtn = (bg) => ({
  width: 38, height: 38,
  borderRadius: "50%",
  background: bg,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  textDecoration: "none",
  boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
});
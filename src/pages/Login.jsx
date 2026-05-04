// src/pages/Login.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Importa tu imagen de fondo así (colócala en src/assets/fondo.jpg):
// import fondo from "../assets/fondo.jpg";
// O si está en public/, usa la string directamente: "/fondo.jpg"
const FONDO = "/img/fondo_claro.jpg"; // ← cambia esto por la ruta de tu imagen

export default function Login() {
  const [matricula, setMatricula] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarTooltip, setMostrarTooltip] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const { login, cargando, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const rol = await login(matricula, password);
      if (rol === "ADMIN") {
        navigate("/api/conferencias");
      } else {
        navigate("/api/conferencias");
      }
    } catch {
      // error manejado por el contexto
    }
  };

  const dm = darkMode;

  return (
    <div style={{
      minHeight: "100vh",
      width: "100%",
      backgroundImage: `url(${FONDO})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat",
      display: "flex",
      flexDirection: "column",
      fontFamily: "'Segoe UI', sans-serif",
      position: "relative",
    }}>

      {/* Topbar */}
      <div style={{
        background: dm ? "#111" : "#2d2d2d",
        color: "#fff",
        padding: "8px 18px",
        fontSize: 14,
        fontWeight: 500,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        zIndex: 10,
      }}>
        <span>Inicio</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
          Modo oscuro
          <button
            onClick={() => setDarkMode(d => !d)}
            style={{
              width: 36, height: 20, borderRadius: 10,
              background: dm ? "#4ade80" : "#555",
              border: "none", cursor: "pointer",
              position: "relative", transition: "background 0.2s",
            }}
          >
            <span style={{
              position: "absolute", top: 3,
              left: dm ? 19 : 3,
              width: 14, height: 14, borderRadius: "50%",
              background: "#fff", transition: "left 0.2s",
            }} />
          </button>
        </div>
      </div>

      {/* Contenido principal */}
      <div style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 60px",
        gap: 40,
      }}>

        {/* Lado izquierdo — título + redes */}
        <div style={{ flex: 1, maxWidth: 520 }}>
          {/* Logo UMB */}
          <div style={{ marginBottom: 24 }}>
            {/* Si tienes el logo: <img src="/logo-umb.png" style={{ width: 80 }} /> */}
            <div style={{
              background: "#4ade80",
              color: "#fff",
              fontWeight: 700,
              fontSize: 18,
              padding: "6px 14px",
              borderRadius: 6,
              display: "inline-block",
              letterSpacing: 1,
            }}>UMB</div>
          </div>

          <h1 style={{
            color: "#fff",
            fontSize: "clamp(22px, 3vw, 36px)",
            fontWeight: 800,
            lineHeight: 1.2,
            textShadow: "0 2px 12px rgba(0,0,0,0.5)",
            marginBottom: 28,
            textTransform: "uppercase",
          }}>
            Sistema para la gestión de sesiones de la semana académica de la UES San José del Rincón
          </h1>

          {/* Redes sociales */}
          <div style={{ display: "flex", gap: 12 }}>
            <a href="#" style={styles.socialBtn("#1877f2")}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
              </svg>
            </a>
            <a href="#" style={styles.socialBtn("#25d366")}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
              </svg>
            </a>
          </div>
        </div>

        {/* Lado derecho — formulario */}
        <div style={{
          background: dm ? "rgba(20,20,20,0.88)" : "rgba(240,253,244,0.88)",
          backdropFilter: "blur(10px)",
          borderRadius: 16,
          padding: "36px 32px",
          width: "100%",
          maxWidth: 340,
          boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
        }}>
          <h2 style={{
            textAlign: "center",
            fontSize: 16,
            fontWeight: 600,
            color: dm ? "#f1f5f9" : "#1e293b",
            marginBottom: 24,
            letterSpacing: "0.05em",
          }}>
            INICIAR SESIÓN
          </h2>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* Campo matrícula con tooltip */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5 }}>
                <label style={{ fontSize: 13, color: dm ? "#cbd5e1" : "#374151" }}>
                  Matrícula:
                </label>
                {/* Botón de info */}
                <div style={{ position: "relative" }}>
                  <button
                    type="button"
                    onMouseEnter={() => setMostrarTooltip(true)}
                    onMouseLeave={() => setMostrarTooltip(false)}
                    onClick={() => setMostrarTooltip(t => !t)}
                    style={{
                      width: 18, height: 18,
                      borderRadius: "50%",
                      background: "#f59e0b",
                      border: "none",
                      color: "#fff",
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      lineHeight: 1,
                    }}
                    title="Ver información de acceso"
                  >
                    !
                  </button>

                  {/* Tooltip */}
                  {mostrarTooltip && (
                    <div style={{
                      position: "absolute",
                      top: 24,
                      left: 0,
                      zIndex: 100,
                      background: "#1e293b",
                      color: "#fff",
                      fontSize: 12,
                      borderRadius: 8,
                      padding: "10px 14px",
                      width: 220,
                      boxShadow: "0 4px 16px rgba(0,0,0,0.25)",
                      lineHeight: 1.5,
                    }}>
                      <p style={{ margin: "0 0 6px", fontWeight: 600, color: "#4ade80" }}>
                        🎓 Estudiante
                      </p>
                      <p style={{ margin: "0 0 10px" }}>
                        Ingresa tu <strong>matrícula</strong> de estudiante.
                      </p>
                      <p style={{ margin: "0 0 6px", fontWeight: 600, color: "#60a5fa" }}>
                        🔑 Administrador
                      </p>
                      <p style={{ margin: 0 }}>
                        Ingresa tu <strong>correo</strong> de administrador.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <input
                type="text"
                value={matricula}
                onChange={(e) => setMatricula(e.target.value)}
                placeholder="Ingrese su nombre o matrícula"
                required
                style={inputStyle(dm)}
              />
            </div>

            {/* Contraseña */}
            <div>
              <label style={{ fontSize: 13, color: dm ? "#cbd5e1" : "#374151", display: "block", marginBottom: 5 }}>
                Contraseña:
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                style={inputStyle(dm)}
              />
            </div>

            {error && (
              <p style={{
                color: "#ef4444",
                fontSize: 12,
                textAlign: "center",
                background: "#fef2f2",
                padding: "7px 10px",
                borderRadius: 6,
                margin: 0,
              }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={cargando}
              style={{
                marginTop: 4,
                padding: "10px",
                background: "#3b82f6",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 500,
                cursor: cargando ? "not-allowed" : "pointer",
                opacity: cargando ? 0.7 : 1,
                transition: "opacity 0.2s",
              }}
            >
              {cargando ? "Ingresando..." : "Ingresar"}
            </button>

            <a href="#" style={{
              textAlign: "center",
              fontSize: 12,
              color: "#3b82f6",
              textDecoration: "none",
              marginTop: 2,
            }}>
              Olvidé mi contraseña
            </a>
          </form>
        </div>
      </div>

      {/* Footer */}
      <div style={{
        textAlign: "center",
        fontSize: 12,
        color: "#fff",
        padding: "10px",
        textShadow: "0 1px 4px rgba(0,0,0,0.5)",
      }}>
        Todos los derechos reservados 2026.
      </div>
    </div>
  );
}

// ─── Helpers de estilo ────────────────────────────────────────────────────────

const inputStyle = (dm) => ({
  width: "100%",
  padding: "8px 12px",
  borderRadius: 6,
  border: `1px solid ${dm ? "#334155" : "#cbd5e1"}`,
  fontSize: 13,
  background: dm ? "#1e293b" : "#fff",
  color: dm ? "#f1f5f9" : "#1e293b",
  outline: "none",
  boxSizing: "border-box",
});

const styles = {
  socialBtn: (bg) => ({
    width: 36, height: 36,
    borderRadius: "50%",
    background: bg,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textDecoration: "none",
    boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
  }),
};
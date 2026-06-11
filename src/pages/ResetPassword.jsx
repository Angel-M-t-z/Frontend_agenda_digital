// src/pages/ResetPassword.jsx
import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { resetPassword } from "../api/authService";
import { useAuth } from "../context/AuthContext";

const FONDO    = "/img/fondo_claro.jpg";
const LOGO_UMB = "/img/umb_logo.png";

export default function ResetPassword() {
  const [params]   = useSearchParams();
  const navigate   = useNavigate();
  const token      = params.get("token");

  const [password, setPassword]         = useState("");
  const [confirmar, setConfirmar]       = useState("");
  const [cargando, setCargando]         = useState(false);
  const [error, setError]               = useState("");
  const [exito, setExito]               = useState(false);
  const [verPassword, setVerPassword]   = useState(false);
  const [verConfirmar, setVerConfirmar] = useState(false);
  const { darkMode: dm, toggleDarkMode } = useAuth();

  // Si no hay token en la URL, mostrar error directamente
  const tokenInvalido = !token;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmar) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    setCargando(true);
    try {
      await resetPassword(token, password);
      setExito(true);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.mensaje ||
        "El enlace es inválido o ya expiró."
      );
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

      {/* Fondo */}
      <div style={{
        position: "fixed", inset: 0, zIndex: -2,
        backgroundImage: `url(${FONDO})`,
        backgroundSize: "cover", backgroundPosition: "center",
      }} />
      <div style={{
        position: "fixed", inset: 0, zIndex: -1,
        background: dm ? "rgba(0,0,0,0.0)" : "rgba(0,0,0,0.0)",
        transition: "background 0.3s",
      }} />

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
        {/* Izquierda */}
        <a
          onClick={() => navigate("/login")}
          style={{
            color: "#fff", textDecoration: "none",
            fontSize: 14, fontWeight: 600, cursor: "pointer",
            textShadow: "0 1px 4px rgba(0,0,0,0.5)",
          }}
        >
          ← Volver al inicio
        </a>

        {/* Centro: Logo */}
        <div style={{
          position: "absolute", left: "50%",
          transform: "translateX(-50%)", pointerEvents: "none",
        }}>
          <img
            src={LOGO_UMB} alt="UMB"
            style={{ height: 48, pointerEvents: "auto" }}
            onError={e => {
              e.target.style.display = "none";
              e.target.nextSibling.style.display = "flex";
            }}
          />
          <div style={{
            display: "none", background: "#28a85a", color: "#fff",
            fontWeight: 700, fontSize: 16, padding: "4px 12px",
            borderRadius: 6, letterSpacing: 1,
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
        flex: 1, display: "flex",
        alignItems: "center", justifyContent: "center",
        padding: "0 24px",
      }}>
        <div className="auth-form-box" style={{
          background: dm ? "rgba(0,0,0,0.88)" : "rgba(255,255,255,0.92)",
          backdropFilter: "blur(14px)",
          borderRadius: 12,
          padding: "36px 32px",
          width: "100%", maxWidth: 360,
          boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
        }}>

          {/* ── Token inválido ── */}
          {tokenInvalido ? (
            <div style={{ textAlign: "center" }}>
              <div style={{
                width: 64, height: 64, borderRadius: "50%",
                background: "rgba(239,68,68,0.12)",
                border: "2px solid rgba(239,68,68,0.4)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 20px", fontSize: 28,
              }}>
                ⚠️
              </div>
              <h2 style={{
                fontSize: 17, fontWeight: 700,
                color: dm ? "#c8d4c8" : "#000000",
                marginBottom: 10, letterSpacing: "0.05em",
              }}>
                ENLACE INVÁLIDO
              </h2>
              <p style={{ fontSize: 13, color: dm ? "#8a9e8a" : "#000000", marginBottom: 24, lineHeight: 1.6 }}>
                Este enlace no es válido o ya expiró. Solicita uno nuevo desde la pantalla de inicio de sesión.
              </p>
              <button onClick={() => navigate("/login")} style={btnPrimario(dm)}>
                Ir al inicio de sesión
              </button>
            </div>

          ) : exito ? (
            /* ── Éxito ── */
            <div style={{ textAlign: "center" }}>
              <div style={{
                width: 64, height: 64, borderRadius: "50%",
                background: dm ? "rgba(40,168,90,0.15)" : "#fff7ed",
                border: "2px solid rgba(40,168,90,0.5)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 20px", fontSize: 28,
              }}>
                ✅
              </div>
              <h2 style={{
                fontSize: 17, fontWeight: 700,
                color: dm ? "#c8d4c8" : "#000000",
                marginBottom: 10, letterSpacing: "0.05em",
              }}>
                ¡CONTRASEÑA ACTUALIZADA!
              </h2>
              <p style={{ fontSize: 13, color: dm ? "#8a9e8a" : "#000000", marginBottom: 24, lineHeight: 1.6 }}>
                Tu contraseña fue restablecida exitosamente. Ya puedes iniciar sesión con tu nueva contraseña.
              </p>
              <button onClick={() => navigate("/login")} style={btnPrimario(dm)}>
                Ir al inicio de sesión
              </button>
            </div>

          ) : (
            /* ── Formulario ── */
            <>
              <div style={{
                width: 52, height: 52, borderRadius: "50%",
                background: "rgba(37,99,235,0.12)",
                border: "1.5px solid rgba(37,99,235,0.3)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 16px", fontSize: 22,
              }}>
                🔒
              </div>

              <h2 style={{
                textAlign: "center", fontSize: 17, fontWeight: 700,
                color: dm ? "#c8d4c8" : "#000000",
                marginBottom: 8, letterSpacing: "0.08em",
              }}>
                RESTABLECER CONTRASEÑA
              </h2>

              <p style={{
                textAlign: "center", fontSize: 13,
                color: dm ? "#8a9e8a" : "#000000",
                marginBottom: 24, lineHeight: 1.5,
              }}>
                Ingresa tu nueva contraseña. Debe tener al menos 8 caracteres.
              </p>

              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>

                {/* Nueva contraseña */}
                <div>
                  <label style={labelStyle(dm)}>Nueva contraseña:</label>
                  <div style={{ position: "relative" }}>
                    <input
                      type={verPassword ? "text" : "password"}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••••"
                      required
                      style={{ ...inputStyle(dm), paddingRight: 40 }}
                    />
                    <button
                      type="button"
                      onClick={() => setVerPassword(v => !v)}
                      style={{
                        position: "absolute", right: 10, top: "50%",
                        transform: "translateY(-50%)",
                        background: "none", border: "none",
                        cursor: "pointer", fontSize: 15,
                        color: dm ? "#8a9e8a" : "#333333",
                        padding: 0,
                      }}
                    >
                      {verPassword ? "Ocultar" : "Mostrar"}
                    </button>
                  </div>
                </div>

                {/* Confirmar contraseña */}
                <div>
                  <label style={labelStyle(dm)}>Confirmar contraseña:</label>
                  <div style={{ position: "relative" }}>
                    <input
                      type={verConfirmar ? "text" : "password"}
                      value={confirmar}
                      onChange={e => setConfirmar(e.target.value)}
                      placeholder="••••••••••"
                      required
                      style={{
                        ...inputStyle(dm),
                        paddingRight: 40,
                        border: confirmar && password !== confirmar
                          ? "1px solid #ef4444"
                          : inputStyle(dm).border,
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setVerConfirmar(v => !v)}
                      style={{
                        position: "absolute", right: 10, top: "50%",
                        transform: "translateY(-50%)",
                        background: "none", border: "none",
                        cursor: "pointer", fontSize: 15,
                        color: dm ? "#8a9e8a" : "#333333",
                        padding: 0,
                      }}
                    >
                      {verConfirmar ? "Ocultar" : "Mostrar"}
                    </button>
                  </div>
                  {/* Indicador de coincidencia en tiempo real */}
                  {confirmar && (
                    <p style={{
                      fontSize: 11, marginTop: 4,
                      color: password === confirmar ? "#1a9e52" : "#ef4444",
                    }}>
                      {password === confirmar ? "✓ Las contraseñas coinciden" : "✗ Las contraseñas no coinciden"}
                    </p>
                  )}
                </div>

                {/* Indicador de seguridad */}
                {password && (
                  <div>
                    <p style={{ fontSize: 11, color: dm ? "#8a9e8a" : "#333333", marginBottom: 4 }}>
                      Seguridad:
                    </p>
                    <div style={{ display: "flex", gap: 4 }}>
                      {[
                        password.length >= 8,
                        /[A-Z]/.test(password),
                        /[0-9]/.test(password),
                        /[^a-zA-Z0-9]/.test(password),
                      ].map((cumple, i) => (
                        <div key={i} style={{
                          flex: 1, height: 4, borderRadius: 2,
                          background: cumple
                            ? (i < 2 ? "#f59e0b" : "#1a9e52")
                            : (dm ? "#28a85a" : "#d1fae5"),
                          transition: "background 0.2s",
                        }} />
                      ))}
                    </div>
                    <p style={{ fontSize: 10, color: dm ? "#8a9e8a" : "#64748b", marginTop: 3 }}>
                      Recomendado: mayúsculas, números y símbolos
                    </p>
                  </div>
                )}

                {/* Error */}
                {error && (
                  <p style={{
                    color: "#ef4444", fontSize: 12,
                    textAlign: "center",
                    background: "rgba(254,226,226,0.9)",
                    padding: "7px 10px", borderRadius: 6, margin: 0,
                  }}>
                    {error}
                  </p>
                )}

                {/* Botón */}
                <button
                  type="submit"
                  disabled={cargando || password !== confirmar || password.length < 8}
                  style={{
                    ...btnPrimario(dm),
                    opacity: (cargando || password !== confirmar || password.length < 8) ? 0.6 : 1,
                    cursor: (cargando || password !== confirmar || password.length < 8) ? "not-allowed" : "pointer",
                  }}
                >
                  {cargando ? "Actualizando..." : "Restablecer contraseña"}
                </button>

                <a
                  onClick={() => navigate("/login")}
                  style={{
                    textAlign: "center", fontSize: 12,
                    color: dm ? "#28a85a" : "#f97316", textDecoration: "none",
                    marginTop: 2, cursor: "pointer",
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
        textAlign: "center", fontSize: 12,
        color: dm ? "#8a9e8a" : "#555555", padding: "12px",
        textShadow: "0 1px 4px rgba(0,0,0,0.4)",
      }}>
        Todos los derechos reservados 2026.
      </footer>
    </div>
  );
}

// ── Helpers de estilo ─────────────────────────────────────────────────────────
const labelStyle = (dm) => ({
  display: "block", fontSize: 13,
  color: dm ? "#c8d4c8" : "#000000",
  marginBottom: 5, fontWeight: 500,
});

const inputStyle = (dm) => ({
  width: "100%", padding: "8px 12px", borderRadius: 6,
  border: `1px solid ${dm ? "#28a85a" : "#f97316"}`,
  fontSize: 13,
  background: dm ? "#000000" : "#fff",
  color: dm ? "#c8d4c8" : "#000000",
  outline: "none", boxSizing: "border-box", fontFamily: "inherit",
});

const btnPrimario = (dm) => ({
  width: "100%", padding: "10px",
  background: dm ? "#28a85a" : "#f97316", color: "#fff",
  border: "none", borderRadius: 6,
  fontSize: 14, fontWeight: 600,
  cursor: "pointer", transition: "opacity 0.2s",
  fontFamily: "inherit",
});
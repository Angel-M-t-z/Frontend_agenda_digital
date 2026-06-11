// src/pages/admin/CrearUsuario.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { crearUsuario } from "../../api/usuarioService";
import { useAuth } from "../../context/AuthContext";
import Toast from "../../components/Toast";
import { useToast } from "../../components/useToast";

const LOGO_UMB = "/img/umb_logo.png";
const FONDO    = "/img/fondo_claro.jpg";

const CARRERAS = [
  { label: "Seleccionar carrera",                      value: ""          },
  { label: "Ing. en Sistemas Computacionales",         value: "SISTEMAS"  },
  { label: "Ing. en Innovación Agrícola Sustentable",  value: "INNOVACION"},
  { label: "Licenciatura en Contaduría",               value: "CONTADURIA"},
];

const initialForm = {
  nombre:          "",
  correo:          "",
  password:        "",
  confirmar:       "",
  // Estudiante
  matricula:       "",
  carrera:         "",
  // Admin
  numeroEmpleado:  "",
};

export default function CrearUsuario() {
  const navigate = useNavigate();

  const [rol, setRol]           = useState("ESTUDIANTE");
  const [form, setForm]         = useState(initialForm);  
  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const { darkMode: dm, toggleDarkMode } = useAuth();
  const { toastProps, mostrarToast } = useToast();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setErrorMsg(null);
  };

  const handleRolChange = (nuevoRol) => {
    setRol(nuevoRol);
    setForm(initialForm);
    setErrorMsg(null);
  };

  const handleCancelar = () => navigate("/admin/conferencias");

  const handleCrear = async () => {
    // Validaciones comunes
    if (!form.nombre.trim())  { setErrorMsg("El nombre es requerido."); return; }
    if (!form.correo.trim())  { setErrorMsg("El correo electrónico es requerido."); return; }
    if (!form.correo.includes("@")) { setErrorMsg("El correo no tiene un formato válido."); return; }
    if (!form.password)       { setErrorMsg("La contraseña es requerida."); return; }
    if (form.password.length < 6) { setErrorMsg("La contraseña debe tener al menos 6 caracteres."); return; }
    if (form.password !== form.confirmar) { setErrorMsg("Las contraseñas no coinciden."); return; }

    // Validaciones por rol
    if (rol === "ESTUDIANTE") {
      if (!form.matricula.trim()) { setErrorMsg("La matrícula es requerida."); return; }
      if (!form.carrera)          { setErrorMsg("La carrera es requerida."); return; }
    } else {
      if (!form.numeroEmpleado.trim()) { setErrorMsg("El número de empleado es requerido."); return; }
    }

    setErrorMsg(null);
    setEnviando(true);
    try {
      const payload = {
        nombre:         form.nombre.trim(),
        correo:         form.correo.trim(),
        password:       form.password,
        rol,
        // Campos según rol
        ...(rol === "ESTUDIANTE"
          ? { matricula: form.matricula.trim(), carrera: form.carrera }
          : { numeroEmpleado: form.numeroEmpleado.trim() }
        ),
      };

      await crearUsuario(payload);
      mostrarToast(`Usuario "${form.nombre}" creado exitosamente.`, "exito");
      setTimeout(() => navigate("/admin/conferencias"), 1800);
    } catch (err) {
      const status = err.response?.status;
      setErrorMsg(
        err.response?.data?.mensaje ||
        (status === 403 ? "No tienes permisos para crear usuarios." :
         status === 401 ? "Tu sesión expiró, inicia sesión de nuevo."  :
         "Error al crear el usuario. Intenta de nuevo.")
      );
    } finally {
      setEnviando(false);
    }
  };

  const theme = {
    panelBg:     dm ? "rgba(0,0,0,0.0)"  : "#ffffff",
    text:        dm ? "#c8d4c8"              : "#000000",
    muted:       dm ? "#8a9e8a"              : "#000000",
    inputBg:     dm ? "#000000"              : "#ffffff",
    inputBorder: dm ? "#28a85a"              : "#f97316",
    inputText:   dm ? "#c8d4c8"              : "#000000",
    label:       dm ? "#c8d4c8"              : "#000000",
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      position: "relative",
    }}>
      {/* Fondo */}
      <div style={{ position: "fixed", inset: 0, zIndex: -2, background: dm ? "#000000" : "#ffffff", transition: "background 0.3s" }} />
      

      {/* ── TOPBAR ── */}
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 22px", zIndex: 10 }}>
        <img src={LOGO_UMB} alt="UMB" style={{ height: 50 }}
          onError={e => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }} />
        <div style={{ display: "none", background: "#28a85a", color: "#fff", fontWeight: 700, fontSize: 16, padding: "4px 12px", borderRadius: 6 }}>UMB</div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, color: dm ? "#c8d4c8" : "#1a1a1a", fontSize: 13, textShadow: "0 1px 4px rgba(0,0,0,0.5)" }}>
          <span>Modo oscuro</span>
          <button onClick={toggleDarkMode} style={{
            width: 36, height: 20, borderRadius: 10,
            background: dm ? "#28a85a" : "#f97316",
            border: "none", cursor: "pointer", position: "relative", transition: "background 0.25s",
          }}>
            <span style={{ position: "absolute", top: 3, left: dm ? 19 : 3, width: 14, height: 14, borderRadius: "50%", background: "#fff", transition: "left 0.25s" }} />
          </button>
        </div>
      </header>

      {/* ── CONTENIDO ── */}
      <div className="login-content" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 60px", gap: 40 }}>

        {/* Lado izquierdo */}
        <div className="login-hero" style={{ flex: 1, maxWidth: 520 }}>
          <h1 style={{
            color: "#fff", fontSize: "clamp(22px, 3vw, 38px)",
            fontWeight: 900, lineHeight: 1.15,
            textShadow: "0 2px 16px rgba(0,0,0,0.6)",
            marginBottom: 28, textTransform: "uppercase",
          }}>
            Sistema para la gestión de sesiones de la semana académica de la UES San José del Rincón
          </h1>
          <div style={{ display: "flex", gap: 12 }}>
            <a href="#" style={socialBtn("#1877f2")}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
            </a>
            <a href="#" style={socialBtn("#25d366")}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            </a>
          </div>
        </div>

        {/* Formulario */}
        <div className="login-form-box" style={{
          background: theme.panelBg,
          backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)",
          borderRadius: 14, padding: "32px 28px",
          width: "100%", maxWidth: 380,
          boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
          border: "1px solid rgba(255,255,255,0.25)",
        }}>
          <h2 style={{ textAlign: "center", fontSize: 17, fontWeight: 700, color: theme.text, marginBottom: 22, letterSpacing: "0.07em" }}>
            CREAR USUARIO
          </h2>

          {/* ── Radio group de rol ── */}
          <div style={{ display: "flex", gap: 24, justifyContent: "center", marginBottom: 20 }}>
            {[
              { value: "ESTUDIANTE", label: "Estudiante" },
              { value: "ADMIN",      label: "Administrador" },
            ].map(opcion => (
              <label key={opcion.value} style={{ display: "flex", alignItems: "center", gap: 7, cursor: "pointer", fontSize: 14, color: theme.text, fontWeight: rol === opcion.value ? 600 : 400 }}>
                <input
                  type="radio"
                  name="rol"
                  value={opcion.value}
                  checked={rol === opcion.value}
                  onChange={() => handleRolChange(opcion.value)}
                  style={{ accentColor: "#2563eb", cursor: "pointer", width: 15, height: 15 }}
                />
                {opcion.label}
              </label>
            ))}
          </div>

          <div style={{ borderTop: dm ? "1px solid rgba(40,168,90,0.2)" : "1px solid #d1d5db", marginBottom: 16 }} />

          {/* ── Campos comunes ── */}
          <Campo label="Nombre de usuario:" theme={theme}>
            <input style={inputStyle(theme)} type="text" name="nombre" value={form.nombre} onChange={handleChange} placeholder="Ingrese un nombre" />
          </Campo>

          <Campo label="Correo electrónico:" theme={theme}>
            <input style={inputStyle(theme)} type="email" name="correo" value={form.correo} onChange={handleChange} placeholder="ejemplo@correo.com" />
          </Campo>

          <Campo label="Contraseña:" theme={theme}>
            <input style={inputStyle(theme)} type="password" name="password" value={form.password} onChange={handleChange} placeholder="Mínimo 6 caracteres" />
          </Campo>

          <Campo label="Confirmar contraseña:" theme={theme}>
            <input style={inputStyle(theme)} type="password" name="confirmar" value={form.confirmar} onChange={handleChange} placeholder="Repita la contraseña" />
          </Campo>

          {/* ── Campos exclusivos del estudiante ── */}
          {rol === "ESTUDIANTE" && (
            <>
              <div style={{ borderTop: dm ? "1px solid rgba(40,168,90,0.2)" : "1px solid #d1d5db", margin: "14px 0 14px" }} />
              <p style={{ fontSize: 11, fontWeight: 600, color: theme.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>Datos del estudiante</p>

              <Campo label="Matrícula:" theme={theme}>
                <input style={inputStyle(theme)} type="text" name="matricula" value={form.matricula} onChange={handleChange} placeholder="Número de matrícula" />
              </Campo>

              <Campo label="Carrera:" theme={theme}>
                <select style={inputStyle(theme)} name="carrera" value={form.carrera} onChange={handleChange}>
                  {CARRERAS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </Campo>
            </>
          )}

          {/* ── Campos exclusivos del admin ── */}
          {rol === "ADMIN" && (
            <>
              <div style={{ borderTop: dm ? "1px solid rgba(40,168,90,0.2)" : "1px solid #d1d5db", margin: "14px 0 14px" }} />
              <p style={{ fontSize: 11, fontWeight: 600, color: theme.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>Datos del administrador</p>

              <Campo label="Núm. de empleado:" theme={theme}>
                <input style={inputStyle(theme)} type="text" name="numeroEmpleado" value={form.numeroEmpleado} onChange={handleChange} placeholder="Ej. EMP-002" />
              </Campo>
            </>
          )}

          {/* Error */}
          {errorMsg && (
            <p style={{ color: "#ef4444", fontSize: 12, textAlign: "center", background: "rgba(254,226,226,0.9)", padding: "7px 10px", borderRadius: 6, marginTop: 10 }}>
              {errorMsg}
            </p>
          )}

          {/* Botones */}
          <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 18 }}>
            <button onClick={handleCrear} disabled={enviando} style={{ ...btnStyle(dm ? "#28a85a" : "#f97316"), opacity: enviando ? 0.7 : 1 }}>
              {enviando ? "Creando..." : "Crear"}
            </button>
            <button onClick={handleCancelar} style={btnStyle("#64748b")}>Cancelar</button>
          </div>
        </div>
      </div>

      <footer style={{ textAlign: "center", fontSize: 12, color: dm ? "#8a9e8a" : "#555555", padding: "12px", textShadow: "0 1px 4px rgba(0,0,0,0.4)" }}>
        Todos los derechos reservados 2026.
      </footer>
      {toastProps && <Toast {...toastProps} />}
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function Campo({ label, children, theme }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ display: "block", fontSize: 12, color: theme.label, marginBottom: 4, fontWeight: 500 }}>
        {label}
      </label>
      {children}
    </div>
  );
}

const inputStyle = (theme) => ({
  width: "100%", padding: "8px 12px",
  borderRadius: 6, border: `1px solid ${theme.inputBorder}`,
  fontSize: 13, background: theme.inputBg,
  color: theme.inputText, outline: "none",
  boxSizing: "border-box", fontFamily: "inherit",
});

const btnStyle = (bg) => ({
  padding: "9px 28px", borderRadius: 8,
  fontSize: 13, fontWeight: 600,
  cursor: "pointer", border: "none",
  background: bg, color: "#fff",
  fontFamily: "inherit",
});

const socialBtn = (bg) => ({
  width: 38, height: 38, borderRadius: "50%",
  background: bg, display: "flex",
  alignItems: "center", justifyContent: "center",
  textDecoration: "none", boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
});
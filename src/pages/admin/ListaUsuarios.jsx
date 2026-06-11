// src/pages/admin/ListaUsuarios.jsx
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getUsuarios, eliminarUsuario } from "../../api/usuarioService";
import { useAuth } from "../../context/AuthContext";
import Toast from "../../components/Toast";
import { useToast } from "../../components/useToast";

const LOGO_UMB = "/img/umb_logo.png";
const FONDO    = "/img/fondo_claro.jpg";

const CARRERA_LABEL = {
  SISTEMAS:   "Ing. en Sistemas",
  INNOVACION: "Ing. en Innovación Agrícola",
  CONTADURIA: "Lic. en Contaduría",
};

export default function ListaUsuarios() {
  const navigate       = useNavigate();
  const [searchParams] = useSearchParams();
  const modo           = searchParams.get("modo") || "editar";

  const [usuarios, setUsuarios]     = useState([]);
  const [cargando, setCargando]     = useState(true);
  const [error, setError]           = useState(null);  
  const [confirmar, setConfirmar]   = useState(null);

  // Filtros
  const [busqueda, setBusqueda]     = useState("");
  const [filtroRol, setFiltroRol]   = useState("ESTUDIANTE");
  const [ordenCampo, setOrdenCampo] = useState("nombre");
  const [ordenDir, setOrdenDir]     = useState("ASC");
  const { darkMode: dm, toggleDarkMode } = useAuth();
  const { toastProps, mostrarToast } = useToast();

  useEffect(() => {
    getUsuarios()
      .then(data => setUsuarios(data))
      .catch(() => setError("No se pudieron cargar los usuarios."))
      .finally(() => setCargando(false));
  }, []);

  // Al cambiar filtroRol, resetear el orden a "nombre"
  const handleFiltroRol = (valor) => {
    setFiltroRol(valor);
    setOrdenCampo("nombre");
    setOrdenDir("ASC");
  };

  // Campos de orden disponibles según el rol filtrado
  const camposOrden = [
    { campo: "nombre", label: "Nombre", siempre: true },
    { campo: "matricula",      label: "Matrícula",      soloRol: "ESTUDIANTE" },
    { campo: "carrera",        label: "Carrera",        soloRol: "ESTUDIANTE" },
    { campo: "numeroEmpleado", label: "Núm. empleado",  soloRol: "ADMIN"      },
  ].filter(c => c.siempre || c.soloRol === filtroRol);

  // Filtrar y ordenar
  const usuariosFiltrados = usuarios
    .filter(u => {
      const q = busqueda.toLowerCase().trim();
      const matchBusqueda = !q ||
        u.nombre?.toLowerCase().includes(q) ||
        u.matricula?.toLowerCase().includes(q) ||
        u.numeroEmpleado?.toLowerCase().includes(q);
      const matchRol = u.rol === filtroRol;
      return matchBusqueda && matchRol;
    })
    .sort((a, b) => {
      const va = (a[ordenCampo] || "").toString().toLowerCase();
      const vb = (b[ordenCampo] || "").toString().toLowerCase();
      if (va < vb) return ordenDir === "ASC" ? -1 : 1;
      if (va > vb) return ordenDir === "ASC" ? 1 : -1;
      return 0;
    });

  const handleSeleccionar = (usuario) => {
    if (modo === "editar") {
      navigate(`/admin/usuarios/editar/${usuario.id}`);
    } else {
      setConfirmar(usuario);
    }
  };

  const handleEliminar = async () => {
    if (!confirmar) return;
    try {
      await eliminarUsuario(confirmar.id);
      setUsuarios(prev => prev.filter(u => u.id !== confirmar.id));
      setConfirmar(null);
    } catch (err) {
      mostrarToast(err.response?.data?.mensaje || "Error al eliminar el usuario.", "error");
      setConfirmar(null);
    }
  };

  const toggleOrden = (campo) => {
    if (ordenCampo === campo) {
      setOrdenDir(d => d === "ASC" ? "DESC" : "ASC");
    } else {
      setOrdenCampo(campo);
      setOrdenDir("ASC");
    }
  };

  const iconOrden = (campo) =>
    ordenCampo !== campo ? " ↕" : ordenDir === "ASC" ? " ↑" : " ↓";

  const theme = {
    panelBg:     dm ? "rgba(0,0,0,0.0)"   : "#ffffff",
    headerBg:    dm ? "rgba(0,0,0,0.98)"  : "#ffffff",
    rowBg:       dm ? "rgba(0,0,0,0.0)"  : "#fff7ed",
    rowHover:    dm ? "rgba(40,168,90,0.08)"  : "#ffe8d0",
    text:        dm ? "#c8d4c8"              : "#000000",
    muted:       dm ? "#8a9e8a"              : "#000000",
    inputBg:     dm ? "#000000"              : "#ffffff",
    inputBorder: dm ? "#28a85a"              : "#f97316",
    inputText:   dm ? "#c8d4c8"              : "#000000",
    border:      dm ? "rgba(40,168,90,0.5)": "#f97316",
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", fontFamily: "'DM Sans','Segoe UI',sans-serif", position: "relative" }}>
      <div style={{ position: "fixed", inset: 0, zIndex: -2, background: dm ? "#000000" : "#ffffff", transition: "background 0.3s" }} />
      

      {/* TOPBAR */}
      <header className="simple-topbar" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 24px", zIndex: 10 }}>
        <img src={LOGO_UMB} alt="UMB" style={{ height: 48 }}
          onError={e => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }} />
        <div style={{ display: "none", background: "#28a85a", color: "#fff", fontWeight: 700, fontSize: 15, padding: "4px 12px", borderRadius: 6 }}>UMB</div>

        <h2 style={{ color: dm ? "#c8d4c8" : "#1a1a1a", fontSize: 16, fontWeight: 700, textShadow: dm ? "0 1px 6px rgba(0,0,0,0.5)" : "none", letterSpacing: "0.07em" }}>
          {modo === "editar" ? "EDITAR CUENTA" : "ELIMINAR CUENTA"}
        </h2>

        <div style={{ display: "flex", alignItems: "center", gap: 8, color: dm ? "#c8d4c8" : "#1a1a1a", fontSize: 13, textShadow: dm ? "0 1px 4px rgba(0,0,0,0.4)" : "none" }}>
          <span>Modo oscuro</span>
          <button onClick={toggleDarkMode} style={{ width: 36, height: 20, borderRadius: 10, background: dm ? "#28a85a" : "#f97316", border: "none", cursor: "pointer", position: "relative", transition: "background 0.25s" }}>
            <span style={{ position: "absolute", top: 3, left: dm ? 19 : 3, width: 14, height: 14, borderRadius: "50%", background: "#fff", transition: "left 0.25s" }} />
          </button>
        </div>
      </header>

      {/* CONTENIDO */}
      <main style={{ flex: 1, display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "16px 24px 40px" }}>
        <div style={{ background: theme.panelBg, backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", borderRadius: 16, width: "100%", maxWidth: 920, boxShadow: "0 8px 40px rgba(0,0,0,0.18)", border: `1px solid ${theme.border}`, overflow: "hidden" }}>

          {/* Cabecera */}
          <div style={{ background: theme.headerBg, padding: "18px 24px", borderBottom: `1px solid ${theme.border}` }}>
            <p style={{ fontSize: 13, color: theme.muted, marginBottom: 14 }}>
              {modo === "editar"
                ? "Selecciona la cuenta que deseas editar."
                : "Selecciona la cuenta que deseas eliminar. Esta acción no se puede deshacer."}
            </p>

            {/* Búsqueda + select rol + cancelar */}
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <input
                type="text"
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
                placeholder="Buscar por nombre, matrícula o núm. de empleado..."
                style={{ ...inputSt(theme), flex: 1, minWidth: 220 }}
              />
              <select value={filtroRol} onChange={e => handleFiltroRol(e.target.value)} style={inputSt(theme)}>
                <option value="ESTUDIANTE">Solo estudiantes</option>
                <option value="ADMIN">Solo administradores</option>
              </select>
              <button onClick={() => navigate("/admin/conferencias")} style={btnSt("#64748b", "8px 18px", 13)}>
                Volver
              </button>
            </div>

            {/* Botones de orden — dinámicos según rol */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12, alignItems: "center" }}>
              <span style={{ fontSize: 12, color: theme.muted }}>Ordenar por:</span>
              {camposOrden.map(({ campo, label }) => (
                <button key={campo} onClick={() => toggleOrden(campo)} style={{
                  padding: "4px 14px", borderRadius: 20,
                  border: `1.5px solid ${ordenCampo === campo ? "#2563eb" : theme.inputBorder}`,
                  background: ordenCampo === campo ? "#2563eb" : "transparent",
                  color: ordenCampo === campo ? "#fff" : theme.muted,
                  fontSize: 12, cursor: "pointer", fontFamily: "inherit",
                  fontWeight: ordenCampo === campo ? 600 : 400,
                  transition: "all 0.15s",
                }}>
                  {label}{iconOrden(campo)}
                </button>
              ))}
            </div>
          </div>

          {/* Lista */}
          <div style={{ padding: "14px 20px", maxHeight: "58vh", overflowY: "auto" }}>
            {cargando ? (
              <p style={{ textAlign: "center", color: theme.muted, padding: 32 }}>Cargando usuarios...</p>
            ) : error ? (
              <p style={{ textAlign: "center", color: "#ef4444", padding: 32 }}>{error}</p>
            ) : usuariosFiltrados.length === 0 ? (
              <p style={{ textAlign: "center", color: theme.muted, padding: 32 }}>No se encontraron usuarios.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {usuariosFiltrados.map((u, idx) => (
                  <FilaUsuario
                    key={u.id}
                    numero={idx + 1}
                    usuario={u}
                    modo={modo}
                    filtroRol={filtroRol}
                    theme={theme}
                    onClick={() => handleSeleccionar(u)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Footer del panel */}
          <div style={{ padding: "10px 24px", borderTop: `1px solid ${theme.border}`, background: theme.headerBg }}>
            <p style={{ fontSize: 12, color: theme.muted }}>
              {usuariosFiltrados.length} usuario{usuariosFiltrados.length !== 1 ? "s" : ""} encontrado{usuariosFiltrados.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </main>

      {/* Modal confirmar eliminación */}
      {confirmar && (
        <div style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: dm ? "#000000" : "#fff", borderRadius: 16, padding: "28px 32px", maxWidth: 400, width: "100%", boxShadow: "0 8px 40px rgba(0,0,0,0.3)", textAlign: "center" }}>
            <p style={{ fontSize: 18, fontWeight: 600, color: dm ? "#c8d4c8" : "#000000", marginBottom: 8 }}>¿Eliminar usuario?</p>
            <p style={{ fontSize: 14, color: dm ? "#8a9e8a" : "#333333", marginBottom: 6 }}>
              Vas a eliminar a <strong>{confirmar.nombre}</strong>
            </p>
            <p style={{ fontSize: 12, color: "#ef4444", marginBottom: 24 }}>Esta acción es permanente y no se puede deshacer.</p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setConfirmar(null)} style={btnSt("rgba(100,100,100,0.3)")}>Cancelar</button>
              <button onClick={handleEliminar} style={btnSt("#ef4444")}>Sí, eliminar</button>
            </div>
          </div>
        </div>
      )}

      <footer style={{ textAlign: "center", fontSize: 12, color: dm ? "#8a9e8a" : "#666666", padding: "12px", textShadow: "0 1px 4px rgba(0,0,0,0.4)" }}>
        Todos los derechos reservados 2026.
      </footer>
      {toastProps && <Toast {...toastProps} />}
    </div>
  );
}

// ── Fila de usuario ───────────────────────────────────────────────────────────
function FilaUsuario({ numero, usuario: u, modo, filtroRol, theme, onClick }) {
  const [hover, setHover] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="usuario-fila"
      style={{
        display: "grid",
        // Nº | Nombre+correo | Identificador | Rol | Carrera/— | Botón
        gridTemplateColumns: "32px 1.4fr 1fr 90px 1fr auto",
        gap: 14, alignItems: "center",
        background: hover ? theme.rowHover : theme.rowBg,
        backdropFilter: "blur(8px)",
        border: `1px solid ${hover ? "rgba(40,168,90,0.5)" : "rgba(255,255,255,0.15)"}`,
        borderRadius: 10, padding: "12px 16px",
        cursor: "pointer",
        transition: "all 0.2s",
        boxShadow: hover ? "0 4px 16px rgba(30,90,50,0.15)" : "none",
      }}
    >
      {/* Número de fila */}
      <span className="col-num" style={{ fontSize: 12, fontWeight: 700, color: theme.muted, textAlign: "center" }}>
        {numero}
      </span>

      {/* Nombre + correo */}
      <div>
        <p style={{ fontWeight: 700, fontSize: 13, color: theme.text, marginBottom: 2 }}>{u.nombre}</p>
        <p style={{ fontSize: 11, color: theme.muted }}>{u.correo}</p>
      </div>

      {/* Matrícula o número de empleado */}
      <div className="col-identificador">
        {u.matricula && (
          <p style={{ fontSize: 12, color: theme.muted }}>
            <span style={{ fontWeight: 600 }}>Matrícula:</span> {u.matricula}
          </p>
        )}
        {u.numeroEmpleado && (
          <p style={{ fontSize: 12, color: theme.muted }}>
            <span style={{ fontWeight: 600 }}>Núm. emp.:</span> {u.numeroEmpleado}
          </p>
        )}
      </div>

      {/* Rol badge */}
      <span className="col-rol" style={{
        fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20,
        background: u.rol === "ADMIN" ? "rgba(37,99,235,0.18)" : "rgba(40,168,90,0.18)",
        color: u.rol === "ADMIN" ? "#2563eb" : "#1a9e52",
        border: `1px solid ${u.rol === "ADMIN" ? "rgba(37,99,235,0.35)" : "#f97316"}`,
        textAlign: "center", whiteSpace: "nowrap",
      }}>
        {u.rol === "ADMIN" ? "Admin" : "Estudiante"}
      </span>

      {/* Carrera (estudiantes) o "Administrador" (admins) */}
      <p className="col-carrera" style={{ fontSize: 12, color: theme.muted }}>
        {filtroRol === "ESTUDIANTE"
          ? (CARRERA_LABEL[u.carrera] || "—")
          : "Administrador"}
      </p>

      {/* Botón de acción */}
      <button style={{
        fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20,
        background: modo === "editar" ? "rgba(0, 0, 255, 0.35)" : "rgba(255, 0, 0, 0.35)",
        color: modo === "editar" ? "#00f" : "#f00", 
        border: `1px solid ${modo === "editar" ? "rgb(0, 0, 255)" : "rgb(255, 0, 0)"}`,
        textAlign: "center", whiteSpace: "nowrap",
        width: 100,
      }}>
        {modo === "editar" ? "Editar" : "Eliminar"}
      </button>      
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const inputSt = (theme) => ({
  padding: "7px 12px", borderRadius: 8,
  border: `1px solid ${theme.inputBorder}`,
  background: theme.inputBg, color: theme.inputText,
  fontSize: 13, outline: "none", fontFamily: "inherit",
});

const btnSt = (bg, padding = "8px 20px", fontSize = 13) => ({
  padding, borderRadius: 8, background: bg,
  color: "#fff", border: "none", fontSize,
  fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
});
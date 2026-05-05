// src/pages/admin/ListaUsuarios.jsx
//
// Se accede desde:
//   /admin/usuarios?modo=editar   → seleccionar para editar
//   /admin/usuarios?modo=eliminar → seleccionar para eliminar
//
// Usa useSearchParams para saber en qué modo está.

import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getUsuarios, eliminarUsuario, desactivarUsuario } from "../../api/usuarioService";

const LOGO_UMB = "/img/umb_logo.png";
const FONDO    = "/img/fondo_claro.jpg";

const CARRERA_LABEL = {
  SISTEMAS:   "Ing. en Sistemas",
  INNOVACION: "Ing. en Innovación Agrícola",
  CONTADURIA: "Lic. en Contaduría",
};

export default function ListaUsuarios() {
  const navigate                    = useNavigate();
  const [searchParams]              = useSearchParams();
  const modo                        = searchParams.get("modo") || "editar"; // "editar" | "eliminar"

  const [usuarios, setUsuarios]     = useState([]);
  const [cargando, setCargando]     = useState(true);
  const [error, setError]           = useState(null);
  const [darkMode, setDarkMode]     = useState(false);

  // Filtros
  const [busqueda, setBusqueda]     = useState("");
  const [filtroRol, setFiltroRol]   = useState("TODOS");  // TODOS | ADMIN | ESTUDIANTE
  const [ordenCampo, setOrdenCampo] = useState("nombre"); // nombre | matricula | carrera | numeroEmpleado
  const [ordenDir, setOrdenDir]     = useState("ASC");    // ASC | DESC

  // Modal de confirmación de eliminación
  const [confirmar, setConfirmar]   = useState(null);

  const dm = darkMode;

  useEffect(() => {
    const cargar = async () => {
      try {
        const data = await getUsuarios();
        setUsuarios(data);
      } catch {
        setError("No se pudieron cargar los usuarios.");
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, []);

  // ── Filtrar y ordenar ─────────────────────────────────────────────────────
  const usuariosFiltrados = usuarios
    .filter(u => {
      const q = busqueda.toLowerCase();
      const matchBusqueda = !q ||
        u.nombre?.toLowerCase().includes(q) ||
        u.correo?.toLowerCase().includes(q) ||
        u.matricula?.toLowerCase().includes(q) ||
        u.numeroEmpleado?.toLowerCase().includes(q);
      const matchRol = filtroRol === "TODOS" || u.rol === filtroRol;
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
      alert(err.response?.data?.mensaje || "Error al eliminar el usuario.");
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

  const iconOrden = (campo) => {
    if (ordenCampo !== campo) return " ↕";
    return ordenDir === "ASC" ? " ↑" : " ↓";
  };

  const theme = {
    panelBg:     dm ? "rgba(5,20,10,0.95)"   : "rgba(255,255,255,0.92)",
    headerBg:    dm ? "rgba(10,35,20,0.98)"  : "rgba(230,250,235,0.98)",
    rowBg:       dm ? "rgba(15,45,25,0.80)"  : "rgba(210,245,220,0.70)",
    rowHover:    dm ? "rgba(20,60,35,0.95)"  : "rgba(160,240,190,0.90)",
    text:        dm ? "#e8f5ee"              : "#0f1c14",
    muted:       dm ? "#8abda0"              : "#2d4a36",
    inputBg:     dm ? "#1e293b"              : "#ffffff",
    inputBorder: dm ? "#334155"              : "#a8d5b5",
    inputText:   dm ? "#f1f5f9"              : "#1e293b",
    border:      dm ? "rgba(62,207,118,0.15)": "rgba(62,207,118,0.3)",
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif", position: "relative",
    }}>
      {/* Fondo */}
      <div style={{ position: "fixed", inset: 0, zIndex: -2, backgroundImage: `url(${FONDO})`, backgroundSize: "cover", backgroundPosition: "center" }} />
      <div style={{ position: "fixed", inset: 0, zIndex: -1, background: dm ? "rgba(0,0,0,0.65)" : "rgba(0,0,0,0.25)", transition: "background 0.3s" }} />

      {/* ── TOPBAR ── */}
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 24px", zIndex: 10 }}>
        <img src={LOGO_UMB} alt="UMB" style={{ height: 48 }}
          onError={e => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }} />
        <div style={{ display: "none", background: "#3ecf76", color: "#fff", fontWeight: 700, fontSize: 15, padding: "4px 12px", borderRadius: 6 }}>UMB</div>

        <h2 style={{ color: "#fff", fontSize: 16, fontWeight: 600, textShadow: "0 1px 6px rgba(0,0,0,0.5)", letterSpacing: "0.05em" }}>
          {modo === "editar" ? "EDITAR PERFIL" : "ELIMINAR PERFIL"}
        </h2>

        <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#fff", fontSize: 13, textShadow: "0 1px 4px rgba(0,0,0,0.5)" }}>
          <span>Modo oscuro</span>
          <button onClick={() => setDarkMode(d => !d)} style={{
            width: 36, height: 20, borderRadius: 10,
            background: dm ? "#3ecf76" : "rgba(255,255,255,0.35)",
            border: "none", cursor: "pointer", position: "relative", transition: "background 0.25s",
          }}>
            <span style={{ position: "absolute", top: 3, left: dm ? 19 : 3, width: 14, height: 14, borderRadius: "50%", background: "#fff", transition: "left 0.25s" }} />
          </button>
        </div>
      </header>

      {/* ── CONTENIDO ── */}
      <main style={{ flex: 1, display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "20px 24px 40px" }}>
        <div style={{
          background: theme.panelBg,
          backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)",
          borderRadius: 16, width: "100%", maxWidth: 900,
          boxShadow: "0 8px 40px rgba(0,0,0,0.2)",
          border: `1px solid ${theme.border}`,
          overflow: "hidden",
        }}>

          {/* ── Cabecera del panel ── */}
          <div style={{ background: theme.headerBg, padding: "18px 24px", borderBottom: `1px solid ${theme.border}` }}>
            <p style={{ fontSize: 13, color: theme.muted, marginBottom: 14 }}>
              {modo === "editar"
                ? "Selecciona el perfil que deseas editar."
                : "Selecciona el perfil que deseas eliminar. Esta acción no se puede deshacer."}
            </p>

            {/* Filtros */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
              {/* Búsqueda */}
              <input
                type="text"
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
                placeholder="Buscar por nombre, correo, matrícula..."
                style={{ ...inputSt(theme), flex: 1, minWidth: 200 }}
              />

              {/* Filtro por rol */}
              <select value={filtroRol} onChange={e => setFiltroRol(e.target.value)} style={inputSt(theme)}>
                <option value="TODOS">Todos los roles</option>
                <option value="ADMIN">Solo administradores</option>
                <option value="ESTUDIANTE">Solo estudiantes</option>
              </select>

              {/* Botón volver */}
              <button onClick={() => navigate("/admin/conferencias")} style={btnSt("#64748b", "8px 16px", 12)}>
                ← Volver
              </button>
            </div>

            {/* Botones de orden */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
              <span style={{ fontSize: 12, color: theme.muted, alignSelf: "center" }}>Ordenar por:</span>
              {[
                { campo: "nombre",          label: "Nombre"          },
                { campo: "rol",             label: "Rol"             },
                { campo: "matricula",       label: "Matrícula"       },
                { campo: "carrera",         label: "Carrera"         },
                { campo: "numeroEmpleado",  label: "Núm. empleado"   },
              ].map(({ campo, label }) => (
                <button key={campo} onClick={() => toggleOrden(campo)} style={{
                  padding: "4px 12px", borderRadius: 20,
                  border: `1px solid ${ordenCampo === campo ? "#2563eb" : theme.inputBorder}`,
                  background: ordenCampo === campo ? "#2563eb" : "transparent",
                  color: ordenCampo === campo ? "#fff" : theme.muted,
                  fontSize: 12, cursor: "pointer", fontFamily: "inherit",
                  transition: "all 0.15s",
                }}>
                  {label}{iconOrden(campo)}
                </button>
              ))}
            </div>
          </div>

          {/* ── Lista de usuarios ── */}
          <div style={{ padding: "16px 20px", maxHeight: "55vh", overflowY: "auto" }}>
            {cargando ? (
              <p style={{ textAlign: "center", color: theme.muted, padding: 32 }}>Cargando usuarios...</p>
            ) : error ? (
              <p style={{ textAlign: "center", color: "#ef4444", padding: 32 }}>{error}</p>
            ) : usuariosFiltrados.length === 0 ? (
              <p style={{ textAlign: "center", color: theme.muted, padding: 32 }}>No se encontraron usuarios con los filtros actuales.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {usuariosFiltrados.map(u => (
                  <FilaUsuario
                    key={u.id}
                    usuario={u}
                    modo={modo}
                    theme={theme}
                    onClick={() => handleSeleccionar(u)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Contador */}
          <div style={{ padding: "10px 24px", borderTop: `1px solid ${theme.border}`, background: theme.headerBg }}>
            <p style={{ fontSize: 12, color: theme.muted }}>
              {usuariosFiltrados.length} usuario{usuariosFiltrados.length !== 1 ? "s" : ""} encontrado{usuariosFiltrados.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </main>

      {/* ── Modal de confirmación de eliminación ── */}
      {confirmar && (
        <div style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: dm ? "#0f2a1a" : "#fff", borderRadius: 16, padding: "28px 32px", maxWidth: 400, width: "100%", boxShadow: "0 8px 40px rgba(0,0,0,0.3)", textAlign: "center" }}>
            <p style={{ fontSize: 18, fontWeight: 600, color: dm ? "#e8f5ee" : "#0f1c14", marginBottom: 8 }}>
              ¿Eliminar usuario?
            </p>
            <p style={{ fontSize: 14, color: dm ? "#8abda0" : "#4b6b56", marginBottom: 6 }}>
              Vas a eliminar a <strong>{confirmar.nombre}</strong>
            </p>
            <p style={{ fontSize: 12, color: "#ef4444", marginBottom: 24 }}>
              Esta acción es permanente y no se puede deshacer.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setConfirmar(null)} style={btnSt("rgba(100,100,100,0.3)")}>Cancelar</button>
              <button onClick={handleEliminar} style={btnSt("#ef4444")}>Sí, eliminar</button>
            </div>
          </div>
        </div>
      )}

      <footer style={{ textAlign: "center", fontSize: 12, color: "rgba(255,255,255,0.65)", padding: "12px", textShadow: "0 1px 4px rgba(0,0,0,0.4)" }}>
        Todos los derechos reservados 2026.
      </footer>
    </div>
  );
}

// ── Fila de usuario ───────────────────────────────────────────────────────────
function FilaUsuario({ usuario: u, modo, theme, onClick }) {
  const [hover, setHover] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1.4fr 0.8fr 1fr 0.8fr auto",
        gap: 12, alignItems: "center",
        background: hover ? theme.rowHover : theme.rowBg,
        backdropFilter: "blur(8px)",
        border: `1px solid ${hover ? "rgba(62,207,118,0.5)" : "rgba(255,255,255,0.15)"}`,
        borderRadius: 10, padding: "12px 16px",
        cursor: "pointer",
        transition: "all 0.2s",
        boxShadow: hover ? "0 4px 16px rgba(30,90,50,0.15)" : "none",
      }}
    >
      {/* Nombre */}
      <div>
        <p style={{ fontWeight: 600, fontSize: 13, color: theme.text, marginBottom: 2 }}>{u.nombre}</p>
        <p style={{ fontSize: 11, color: theme.muted }}>{u.correo}</p>
      </div>

      {/* Identificador según rol */}
      <div>
        {u.matricula && (
          <p style={{ fontSize: 12, color: theme.muted }}>
            <span style={{ fontWeight: 600 }}>Matrícula:</span> {u.matricula}
          </p>
        )}
        {u.numeroEmpleado && (
          <p style={{ fontSize: 12, color: theme.muted }}>
            <span style={{ fontWeight: 600 }}>Núm. empleado:</span> {u.numeroEmpleado}
          </p>
        )}
      </div>

      {/* Rol */}
      <span style={{
        fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20,
        background: u.rol === "ADMIN" ? "rgba(37,99,235,0.2)" : "rgba(62,207,118,0.2)",
        color: u.rol === "ADMIN" ? "#2563eb" : "#1a9e52",
        border: `1px solid ${u.rol === "ADMIN" ? "rgba(37,99,235,0.4)" : "rgba(62,207,118,0.4)"}`,
        whiteSpace: "nowrap", textAlign: "center",
      }}>
        {u.rol === "ADMIN" ? "Admin" : "Estudiante"}
      </span>

      {/* Carrera */}
      <p style={{ fontSize: 11, color: theme.muted }}>
        {CARRERA_LABEL[u.carrera] || (u.rol === "ADMIN" ? "Administrador" : "—")}
      </p>

      {/* Estado */}
      <span style={{
        fontSize: 11, padding: "2px 8px", borderRadius: 20,
        background: u.activo ? "rgba(62,207,118,0.15)" : "rgba(239,68,68,0.15)",
        color: u.activo ? "#1a9e52" : "#ef4444",
        border: `1px solid ${u.activo ? "rgba(62,207,118,0.3)" : "rgba(239,68,68,0.3)"}`,
        textAlign: "center", whiteSpace: "nowrap",
      }}>
        {u.activo ? "Activo" : "Inactivo"}
      </span>

      {/* Botón acción */}
      <button style={{
        padding: "5px 14px", borderRadius: 8,
        background: modo === "editar" ? "#2563eb" : "#ef4444",
        color: "#fff", border: "none", fontSize: 12,
        fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap",
        fontFamily: "inherit",
      }}>
        {modo === "editar" ? "✏️ Editar" : "🗑️ Eliminar"}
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
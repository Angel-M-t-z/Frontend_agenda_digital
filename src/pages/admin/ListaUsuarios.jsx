// src/pages/admin/ListaUsuarios.jsx
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getUsuarios, eliminarUsuario } from "../../api/usuarioService";
import { useAuth } from "../../context/AuthContext";
import Toast from "../../components/Toast";
import { useToast } from "../../components/useToast";

const LOGO_UMB = "/img/umb_logo.png";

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

  const handleFiltroRol = (valor) => {
    setFiltroRol(valor);
    setOrdenCampo("nombre");
    setOrdenDir("ASC");
  };

  const camposOrden = [
    { campo: "nombre", label: "Nombre", siempre: true },
    { campo: "matricula",      label: "Matrícula",      soloRol: "ESTUDIANTE" },
    { campo: "carrera",        label: "Carrera",        soloRol: "ESTUDIANTE" },
    { campo: "numeroEmpleado", label: "Núm. empleado",  soloRol: "ADMIN"      },
  ].filter(c => c.siempre || c.soloRol === filtroRol);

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
    rowBg:       dm ? "rgba(0,0,0,0.0)"   : "#fff7ed",
    rowHover:    dm ? "rgba(40,168,90,0.08)" : "#ffe8d0",
    text:        dm ? "#c8d4c8"           : "#000000",
    muted:       dm ? "#8a9e8a"           : "#666666",
    inputBg:     dm ? "#000000"           : "#ffffff",
    inputBorder: dm ? "#28a85a"           : "#f97316",
    inputText:   dm ? "#c8d4c8"           : "#000000",
    border:      dm ? "rgba(40,168,90,0.5)" : "#f97316",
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

        <div style={{ display: "flex", alignItems: "center", gap: 8, color: dm ? "#c8d4c8" : "#1a1a1a", fontSize: 13 }}>
          <span className="darkmode-label">Modo oscuro</span>
          <button onClick={toggleDarkMode} style={{ width: 36, height: 20, borderRadius: 10, background: dm ? "#28a85a" : "#f97316", border: "none", cursor: "pointer", position: "relative", transition: "background 0.25s" }}>
            <span style={{ position: "absolute", top: 3, left: dm ? 19 : 3, width: 14, height: 14, borderRadius: "50%", background: "#fff", transition: "left 0.25s" }} />
          </button>
        </div>
      </header>

      {/* CONTENIDO */}
      <main style={{ flex: 1, display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "16px 24px 40px" }}>
        <div style={{ background: theme.panelBg, backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", borderRadius: 16, width: "100%", maxWidth: 1000, boxShadow: "0 8px 40px rgba(0,0,0,0.18)", border: `1px solid ${theme.border}`, overflow: "hidden" }}>

          {/* Cabecera */}
          <div style={{ background: theme.headerBg, padding: "18px 24px", borderBottom: `1px solid ${theme.border}` }}>
            <p style={{ fontSize: 13, color: theme.muted, marginBottom: 14 }}>
              {modo === "editar"
                ? "Selecciona la cuenta que deseas editar."
                : "Selecciona la cuenta que deseas eliminar. Esta acción no se puede deshacer."}
            </p>

            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <input
                type="text"
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
                placeholder="Buscar por nombre, matrícula o núm. de empleado..."
                className="search-input"
                style={{ ...inputSt(theme), flex: 1, minWidth: 200 }}
              />
              <select value={filtroRol} onChange={e => handleFiltroRol(e.target.value)} className="rol-select" style={inputSt(theme)}>
                <option value="ESTUDIANTE">Solo estudiantes</option>
                <option value="ADMIN">Solo administradores</option>
              </select>
              <button onClick={() => navigate("/admin/conferencias")} className="btn-volver" style={btnSt("#64748b", "8px 18px", 13)}>
                Volver
              </button>
            </div>

            {/* Botones de orden */}
            <div className="orden-buttons" style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12, alignItems: "center" }}>
              <span style={{ fontSize: 12, color: theme.muted }}>Ordenar por:</span>
              {camposOrden.map(({ campo, label }) => (
                <button key={campo} onClick={() => toggleOrden(campo)} className="orden-btn" style={{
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

          {/* Lista - Desktop: tabla, Mobile: tarjetas verticales */}
          <div className="lista-container" style={{ padding: "14px 20px", maxHeight: "58vh", overflowY: "auto" }}>
            {cargando ? (
              <p style={{ textAlign: "center", color: theme.muted, padding: 32 }}>Cargando usuarios...</p>
            ) : error ? (
              <p style={{ textAlign: "center", color: "#ef4444", padding: 32 }}>{error}</p>
            ) : usuariosFiltrados.length === 0 ? (
              <p style={{ textAlign: "center", color: theme.muted, padding: 32 }}>No se encontraron usuarios.</p>
            ) : (
              <>
                {/* Vista Desktop - Tabla */}
                <div className="desktop-view" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {usuariosFiltrados.map((u, idx) => (
                    <FilaUsuarioDesktop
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

                {/* Vista Mobile - Tarjetas verticales */}
                <div className="mobile-view" style={{ display: "none", flexDirection: "column", gap: 12 }}>
                  {usuariosFiltrados.map((u, idx) => (
                    <TarjetaUsuarioMobile
                      key={u.id}
                      usuario={u}
                      modo={modo}
                      filtroRol={filtroRol}
                      theme={theme}
                      onClick={() => handleSeleccionar(u)}
                    />
                  ))}
                </div>
              </>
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

      <footer style={{ textAlign: "center", fontSize: 12, color: dm ? "#8a9e8a" : "#666666", padding: "12px" }}>
        Todos los derechos reservados 2026.
      </footer>
      {toastProps && <Toast {...toastProps} />}

      <style>{`
        /* Desktop: mostrar vista tabla, ocultar vista móvil */
        .desktop-view {
          display: flex !important;
        }
        .mobile-view {
          display: none !important;
        }

        @media (max-width: 768px) {
          .desktop-view {
            display: none !important;
          }
          .mobile-view {
            display: flex !important;
          }
          
          .darkmode-label {
            display: none !important;
          }
          
          .simple-topbar {
            padding: 8px 16px !important;
          }
          
          .simple-topbar img {
            height: 36px !important;
          }
          
          .simple-topbar h2 {
            font-size: 13px !important;
          }
          
          .search-input,
          .rol-select,
          .btn-volver {
            width: 100% !important;
            font-size: 12px !important;
          }
          
          .orden-buttons {
            justify-content: center !important;
          }
          
          .orden-btn {
            font-size: 10px !important;
            padding: 3px 10px !important;
          }
          
          .lista-container {
            padding: 12px !important;
          }
        }
      `}</style>
    </div>
  );
}

// ── Fila de usuario para Desktop (tabla horizontal) ──
function FilaUsuarioDesktop({ numero, usuario: u, modo, filtroRol, theme, onClick }) {
  const [hover, setHover] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: "grid",
        gridTemplateColumns: "40px 1.5fr 1.2fr 90px 1.2fr 90px",
        gap: 12,
        alignItems: "center",
        background: hover ? theme.rowHover : theme.rowBg,
        backdropFilter: "blur(8px)",
        border: `1px solid ${hover ? "rgba(40,168,90,0.5)" : "rgba(255,255,255,0.15)"}`,
        borderRadius: 10,
        padding: "10px 14px",
        cursor: "pointer",
        transition: "all 0.2s",
        boxShadow: hover ? "0 4px 16px rgba(30,90,50,0.15)" : "none",
      }}
    >
      <span style={{ fontSize: 12, fontWeight: 700, color: theme.muted, textAlign: "center" }}>
        {numero}
      </span>

      <div>
        <p style={{ fontWeight: 700, fontSize: 13, color: theme.text, marginBottom: 2 }}>{u.nombre}</p>
        <p style={{ fontSize: 11, color: theme.muted }}>{u.correo}</p>
      </div>

      <div>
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

      <span style={{
        fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, textAlign: "center", width: "fit-content",
        background: u.rol === "ADMIN" ? "rgba(37,99,235,0.18)" : "rgba(40,168,90,0.18)",
        color: u.rol === "ADMIN" ? "#2563eb" : "#1a9e52",
        border: `1px solid ${u.rol === "ADMIN" ? "rgba(37,99,235,0.35)" : "#f97316"}`,
      }}>
        {u.rol === "ADMIN" ? "Admin" : "Estudiante"}
      </span>

      <p style={{ fontSize: 12, color: theme.muted }}>
        {filtroRol === "ESTUDIANTE"
          ? (CARRERA_LABEL[u.carrera] || "—")
          : "Administrador"}
      </p>

      <button style={{
        fontSize: 12, fontWeight: 600, padding: "5px 16px", borderRadius: 20,
        background: modo === "editar" ? "rgba(37,99,235,0.9)" : "rgba(239,68,68,0.9)",
        color: "#fff",
        border: "none",
        cursor: "pointer",
        width: 80,
        transition: "opacity 0.2s",
      }}
      onMouseEnter={e => e.target.style.opacity = "0.8"}
      onMouseLeave={e => e.target.style.opacity = "1"}
      >
        {modo === "editar" ? "Editar" : "Eliminar"}
      </button>
    </div>
  );
}

// ── Tarjeta de usuario para Mobile (vertical) ──
function TarjetaUsuarioMobile({ usuario: u, modo, filtroRol, theme, onClick }) {
  const [hover, setHover] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: hover ? theme.rowHover : theme.rowBg,
        backdropFilter: "blur(8px)",
        border: `1px solid ${hover ? "rgba(40,168,90,0.5)" : `1px solid ${theme.border}`}`,
        borderRadius: 12,
        padding: "14px 16px",
        cursor: "pointer",
        transition: "all 0.2s",
        boxShadow: hover ? "0 4px 16px rgba(30,90,50,0.15)" : "none",
      }}
    >
      {/* Nombre y correo */}
      <div style={{ marginBottom: 8 }}>
        <p style={{ fontWeight: 700, fontSize: 15, color: theme.text, marginBottom: 2 }}>{u.nombre}</p>
        <p style={{ fontSize: 12, color: theme.muted }}>{u.correo}</p>
      </div>

      {/* Badge de rol */}
      <div style={{ marginBottom: 8 }}>
        <span style={{
          fontSize: 11, fontWeight: 600, padding: "3px 12px", borderRadius: 20,
          background: u.rol === "ADMIN" ? "rgba(37,99,235,0.15)" : "rgba(40,168,90,0.15)",
          color: u.rol === "ADMIN" ? "#2563eb" : "#1a9e52",
          border: `1px solid ${u.rol === "ADMIN" ? "rgba(37,99,235,0.3)" : "#f97316"}`,
        }}>
          {u.rol === "ADMIN" ? "Administrador" : "Estudiante"}
        </span>
      </div>

      {/* Identificador (matrícula o número de empleado) */}
      <div style={{ marginBottom: 6 }}>
        {u.matricula && (
          <p style={{ fontSize: 12, color: theme.muted }}>
            <span style={{ fontWeight: 600 }}>📘 Matrícula:</span> {u.matricula}
          </p>
        )}
        {u.numeroEmpleado && (
          <p style={{ fontSize: 12, color: theme.muted }}>
            <span style={{ fontWeight: 600 }}>🆔 Núm. empleado:</span> {u.numeroEmpleado}
          </p>
        )}
      </div>

      {/* Carrera solo para estudiantes */}
      {filtroRol === "ESTUDIANTE" && u.carrera && (
        <p style={{ fontSize: 12, color: theme.muted, marginBottom: 12 }}>
          <span style={{ fontWeight: 600 }}>🎓 Carrera:</span> {CARRERA_LABEL[u.carrera] || u.carrera}
        </p>
      )}

      {/* Botón de acción */}
      <button style={{
        width: "100%",
        fontSize: 13, fontWeight: 600, padding: "8px 16px", borderRadius: 10,
        background: modo === "editar" ? "#2563eb" : "#ef4444",
        color: "#fff",
        border: "none",
        cursor: "pointer",
        marginTop: 8,
        transition: "opacity 0.2s",
      }}
      onMouseEnter={e => e.target.style.opacity = "0.85"}
      onMouseLeave={e => e.target.style.opacity = "1"}
      >
        {modo === "editar" ? "✏️ Editar usuario" : "🗑️ Eliminar usuario"}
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
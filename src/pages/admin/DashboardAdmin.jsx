// src/pages/admin/DashboardAdmin.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getSemanaActiva, getConferencias, eliminarConferencia, descargarAgendaPdf } from "../../api/semanaService";
import { cambiarPassword } from "../../api/usuarioService"

const FONDO    = "/img/fondo_claro.jpg";
const LOGO_UMB = "/img/umb_logo.png";

const ESCENARIO_LABEL = {
  AULA_MAGNA:       "Aula magna",
  SALA_DE_COMPUTO:  "Sala de cómputo",
  ZONA_DE_CULTIVOS: "Zona de cultivos",
};

const TIPO_LABEL = {
  INAUGURACION: "Inauguración",
  TALLER:       "Taller",
  CONFERENCIA:  "Conferencia",
};

function formatearFecha(fechaStr) {
  if (!fechaStr) return "—";
  const d = new Date(fechaStr + "T00:00:00");
  return d.toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });
}

function formatearHora(hora) {
  if (!hora) return "";
  return hora.slice(0, 5);
}

export default function DashboardAdmin() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const [semana, setSemana]               = useState(null);
  const [dias, setDias]                   = useState([]);
  const [diaActivo, setDiaActivo]         = useState(null);
  const [conferencias, setConferencias]   = useState([]);
  const [cargando, setCargando]           = useState(true);
  const [error, setError]                 = useState(null);
  const [expandida, setExpandida]         = useState(null);
  const [darkMode, setDarkMode]           = useState(false);
  const [sidebarOpen, setSidebarOpen]     = useState(false);
  const [confirmEliminar, setConfirmEliminar] = useState(null);
  const [modalPassword, setModalPassword] = useState(false);
  const [formPassword, setFormPassword]   = useState({ actual: "", nueva: "", confirmar: "" });
  const [errorPassword, setErrorPassword] = useState(null);
  const [exitoPassword, setExitoPassword] = useState(false);
  const [enviandoPass, setEnviandoPass]   = useState(false);

  const dm = darkMode;

  // ── Cargar semana activa ──────────────────────────────────────────────────
  useEffect(() => {
    const cargarSemana = async () => {
      try {
        const data = await getSemanaActiva();
        setSemana(data);
        const totalDias = Array.from({ length: data.duracionDias }, (_, i) => i + 1);
        setDias(totalDias);
        setDiaActivo(totalDias[0]);
      } catch {
        setError("No hay una semana académica activa.");
        setCargando(false);
      }
    };
    cargarSemana();
  }, []);

  // ── Cargar conferencias cuando cambia el día activo ───────────────────────
  useEffect(() => {
    if (!semana || diaActivo === null) return;
    const cargar = async () => {
      setCargando(true);
      setExpandida(null);
      try {
        const data = await getConferencias(semana.id, { dia: diaActivo });
        setConferencias(data);
      } catch {
        setError("Error al cargar las conferencias.");
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, [semana, diaActivo]);

  // Agrupar por horario
  const agrupadasPorHora = conferencias.reduce((acc, c) => {
    const key = `${formatearHora(c.horaInicio)} - ${formatearHora(c.horaFin)}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(c);
    return acc;
  }, {});

  const handleEliminar = async (id) => {
    try {
      await eliminarConferencia(id);
      setConferencias(prev => prev.filter(c => c.id !== id));
      setExpandida(null);
      setConfirmEliminar(null);
    } catch {
      alert("Error al eliminar la conferencia.");
    }
  };

  const handleCambiarPassword = async () => {
    if (!formPassword.actual)   { setErrorPassword("Ingresa tu contraseña actual."); return; }
    if (!formPassword.nueva)    { setErrorPassword("Ingresa la nueva contraseña."); return; }
    if (formPassword.nueva.length < 6) { setErrorPassword("La nueva contraseña debe tener al menos 6 caracteres."); return; }
    if (formPassword.nueva !== formPassword.confirmar) { setErrorPassword("Las contraseñas no coinciden."); return; }

    setErrorPassword(null);
    setEnviandoPass(true);
    try {
      await cambiarPassword({
        passwordActual:   formPassword.actual,
        passwordNueva:    formPassword.nueva,
        passwordConfirmar: formPassword.confirmar,
      });
      setExitoPassword(true);
      setTimeout(() => {
        setModalPassword(false);
        setFormPassword({ actual: "", nueva: "", confirmar: "" });
        setExitoPassword(false);
      }, 2000);
    } catch (err) {
      setErrorPassword(err.response?.data?.mensaje || "Error al cambiar la contraseña.");
    } finally {
      setEnviandoPass(false);
    }
  };

  // Calcular fecha real del día
  const fechaDelDia = (dia) => {
    if (!semana?.fechaInicio) return null;
    const d = new Date(semana.fechaInicio + "T00:00:00");
    d.setDate(d.getDate() + dia - 1);
    return d.toISOString().split("T")[0];
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      position: "relative", color: dm ? "#e8f5ee" : "#0f1c14",
    }}>
      {/* Fondo */}
      <div style={{ position: "fixed", inset: 0, zIndex: -2, backgroundImage: `url(${FONDO})`, backgroundSize: "cover", backgroundPosition: "center" }} />
      <div style={{ position: "fixed", inset: 0, zIndex: -1, background: dm ? "rgba(0,0,0,0.62)" : "rgba(0,0,0,0.32)", transition: "background 0.3s" }} />

      {/* ── TOPBAR ── */}
      <header style={{
        position: "sticky", top: 0, zIndex: 200,
        background: dm ? "rgba(5,15,10,0.97)" : "rgba(5,15,10,0.01)",
        backdropFilter: "blur(10px)",
        padding: "8px 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
      }}>
        {/* Hamburguesa (móvil) */}
        <button
          onClick={() => setSidebarOpen(o => !o)}
          className="hamburger-btn"
          style={{ background: "none", border: "none", cursor: "pointer", color: "#fff", fontSize: 22, display: "none", padding: 4 }}
          aria-label="Menú"
        >☰</button>
        
        <button
          onClick={async () => {
            if (semana) {
              try {
                await descargarAgendaPdf(semana.id);
              } catch {
                alert("Error al generar el PDF.");
              }
            }
          }}
          style={btnStyle("#2563eb", "7px 14px", 12)}
        >
          ⬇ Descargar agenda
        </button>


        {/* Logo centro */}
        <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)" }}>
          <img src={LOGO_UMB} alt="UMB" style={{ height: 42 }}
            onError={e => { e.target.style.display = "none"; }} />
        </div>

        {/* Derecha: nueva conferencia + modo oscuro */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#a8ecc4", fontSize: 12 }}>
            <span>Modo oscuro</span>
            <button onClick={() => setDarkMode(d => !d)} style={{
              width: 36, height: 20, borderRadius: 10,
              background: dm ? "#3ecf76" : "rgba(255,255,255,0.2)",
              border: "none", cursor: "pointer", position: "relative", transition: "background 0.25s",
            }}>
              <span style={{ position: "absolute", top: 3, left: dm ? 19 : 3, width: 14, height: 14, borderRadius: "50%", background: "#fff", transition: "left 0.25s" }} />
            </button>
          </div>
        </div>
      </header>

      {/* ── TÍTULO ── */}
      <div style={{ textAlign: "center", padding: "22px 16px 12px" }}>
        <h1 style={{
          fontFamily: "'Fraunces', 'Georgia', serif",
          fontSize: "clamp(1.5rem, 3vw, 2.6rem)",
          fontWeight: 700, color: "#fff",
          textShadow: "0 2px 20px rgba(0,0,0,0.5)",
          borderBottom: "3px solid #3ecf76",
          display: "inline-block", paddingBottom: 8,
          letterSpacing: "0.08em",
        }}>
          SEMANA ACADÉMICA
        </h1>
        {semana && (
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 12, marginTop: 4 }}>
            {semana.numero}ª edición · {formatearFecha(semana.fechaInicio)} – {formatearFecha(semana.fechaFin)}
          </p>
        )}
      </div>

      {/* ── LAYOUT PRINCIPAL ── */}
      <div style={{ display: "flex", flex: 1, maxWidth: 1400, margin: "0 auto", width: "100%", padding: "0 0 48px" }}>

        {/* ── SIDEBAR ── */}
        {sidebarOpen && (
          <div onClick={() => setSidebarOpen(false)} style={{ 
            position: "fixed", 
            inset: 0, 
            zIndex: 149, 
            background: "rgba(0,0,0,0.5)" 
          }} />
        )}
        <aside className="sidebar" style={{
          width: 220, 
          flexShrink: 0,
          background: dm ? "rgba(5,20,10,0.95)" : "rgba(255,255,255,0.13)",
          backdropFilter: "blur(16px)",
          borderRight: "1px solid rgba(255,255,255,0.1)",
          display: "flex", 
          flexDirection: "column",
          alignItems: "center", 
          padding: "40px 24px 16px",
          position: "sticky", 
          top: 100,
          left: 40,
          height: "calc(100vh - 160px)", 
          overflowY: "auto",
          borderRadius: 24,
          zIndex: 100,
        }}>
          {/* Avatar */}
          <div style={{
            width: 100, 
            height: 100, 
            borderRadius: "50%",
            background: "#2563eb", 
            border: "3px solid #3ecf76",
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center",
            marginBottom: 20, 
            overflow: "hidden",
          }}>
            <svg width="50" height="50" viewBox="0 0 24 24" fill="#fff">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          </div>

          <p style={{ 
            fontWeight: 600, fontSize: 14, color: "#fff", marginBottom: 2, textAlign: "center" }}>
            {usuario?.nombre || "Administrador"}
          </p>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginBottom: 2, textAlign: "center" }}>
            {usuario?.correo || ""}
          </p>
          <span style={{
            fontSize: 12, 
            color: "#3ecf76", 
            fontWeight: 700,
            background: "rgba(62,207,118,0.15)", 
            padding: "4px 12px",
            borderRadius: 20,             
          }}>
            {usuario?.rol || "ADMIN"}
          </span>

          <button
            onClick={() => { setModalPassword(true); setErrorPassword(null); setExitoPassword(false); }}
            style={{
              marginTop: 12, fontSize: 12, fontWeight: 600,
              background: "rgba(37,99,235,0.3)",              
              color: "#0ff", borderRadius: 20,
              padding: "5px 14px", cursor: "pointer",
              fontFamily: "inherit",
              marginBottom: "auto",
            }}
          >
            Cambiar contraseña
          </button>

          {/* Opciones del sidebar */}
          <div style={{ 
            width: "100%", 
            borderTop: "1px solid rgba(255,255,255,0.1)", 
            paddingTop: 14, 
            display: "flex", 
            flexDirection: "column", 
            gap: 4,
            marginBottom: 20, 
            alignItems: "center",
          }}>
            <p style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", fontWeight: 600, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.1em" }}>
              Gestión de perfiles
            </p>
            <SidebarLink label="Crear una cuenta" onClick={() => navigate("/admin/usuarios/nuevo")} />
            <SidebarLink label="Editar una cuenta" onClick={() => navigate("/admin/usuarios?modo=editar")}   />
            <SidebarLink label="Eliminar una cuenta" onClick={() => navigate("/admin/usuarios?modo=eliminar")} />

            <p style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", fontWeight: 600, margin: "14px 0 6px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
              Semanas académicas
            </p>
            <SidebarLink label="Gestionar semanas" onClick={() => navigate("/admin/semanas")} />
          </div>

          <button
            onClick={() => { logout(); navigate("/"); }}
            style={{ ...btnStyle("#2563eb", "9px 16px", 13), width: "100%", borderRadius: 12, marginBottom: 30, }}
          >
            Cerrar sesión
          </button>
        </aside>

        {/* ── CONTENIDO ── */}
        <main style={{ flex: 1, padding: "0 20px", minWidth: 0 }}>

          {/* Filtros por día */}
          <section style={{
            background: dm ? "rgba(5,20,10,0.78)" : "rgba(255,255,255,0.14)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255,255,255,0.18)",
            borderRadius: 16, padding: "12px 20px",
            marginBottom: 20,
            display: "flex", flexWrap: "wrap",
            alignItems: "center", gap: 16,
            justifyContent: "space-between",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <span style={{ fontWeight: 600, fontSize: 14, color: "#fff" }}>Agenda: </span>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>Fechas: </span>
              {cargando && dias.length === 0 ? (
                <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>Cargando...</span>
              ) : dias.length === 0 ? (
                <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>Sin días</span>
              ) : (
                dias.map(dia => {
                  const fecha = fechaDelDia(dia);
                  const activo = diaActivo === dia;
                  return (
                    <button key={dia} onClick={() => setDiaActivo(dia)} style={{
                      padding: "5px 14px", borderRadius: 20,
                      border: `2px solid ${activo ? "#2563eb" : "rgba(255,255,255,0.3)"}`,
                      background: activo ? "#2563eb" : "rgba(255,255,255,0.12)",
                      color: "#fff", fontSize: 12, fontWeight: 600,
                      cursor: "pointer", transition: "all 0.2s",
                      fontFamily: "inherit",
                    }}>
                      {fecha ? formatearFecha(fecha) : `Día ${dia}`}
                    </button>
                  );
                })
              )}
            </div>
              <button
                onClick={() => navigate("/admin/conferencias/nueva")}
                style={btnStyle("#2563eb", "7px 14px", 12)}
              >
                + Nueva conferencia
              </button>
          </section>

          {/* Conferencias */}
          {error ? (
            <div style={{ textAlign: "center", color: "#fca5a5", padding: 48 }}>{error}</div>
          ) : cargando ? (
            <div style={{ textAlign: "center", color: "rgba(255,255,255,0.7)", padding: 48, fontSize: 14 }}>
              Cargando conferencias...
            </div>
          ) : Object.keys(agrupadasPorHora).length === 0 ? (
            <div style={{ textAlign: "center", color: "rgba(255,255,255,0.7)", padding: 48, fontSize: 14 }}>
              No hay conferencias para este día.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {Object.entries(agrupadasPorHora).map(([horario, lista]) => (
                <div key={horario} style={{ display: "grid", gridTemplateColumns: "130px 1fr", gap: 10, alignItems: "start" }}>
                  {/* Etiqueta horario */}
                  <div style={{
                    background: dm ? "rgba(5,20,10,0.78)" : "rgba(255,255,255,0.15)",
                    backdropFilter: "blur(8px)",
                    border: "1px solid rgba(255,255,255,0.18)",
                    borderRadius: 16, padding: "16px 8px",
                    textAlign: "center", fontWeight: 700,
                    fontSize: 13, color: "#fff",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    minHeight: 90, alignSelf: "stretch",
                  }}>
                    {horario}
                  </div>

                  {/* Tarjetas */}
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    {lista.map(c => (
                      <TarjetaAdmin
                        key={c.id}
                        conferencia={c}
                        expandida={expandida === c.id}
                        dm={dm}
                        onExpand={() => setExpandida(expandida === c.id ? null : c.id)}
                        onEditar={() => navigate(`/admin/conferencias/editar/${c.id}`)}
                        onEliminar={() => setConfirmEliminar(c)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* ── MODAL ELIMINAR ── */}
      {confirmEliminar && (
        <div style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: dm ? "#0f2a1a" : "#fff", borderRadius: 16, padding: "28px 32px", maxWidth: 380, width: "100%", boxShadow: "0 8px 40px rgba(0,0,0,0.3)", textAlign: "center" }}>
            <p style={{ fontSize: 18, fontWeight: 600, color: dm ? "#e8f5ee" : "#0f1c14", marginBottom: 8 }}>
              ¿Eliminar conferencia?
            </p>
            <p style={{ fontSize: 14, color: dm ? "#8abda0" : "#4b6b56", marginBottom: 24 }}>
              "<strong>{confirmEliminar.nombre}</strong>" se eliminará permanentemente.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setConfirmEliminar(null)} style={btnStyle("rgba(100,100,100,0.4)")}>Cancelar</button>
              <button onClick={() => handleEliminar(confirmEliminar.id)} style={btnStyle("#ef4444")}>Sí, eliminar</button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL CAMBIAR CONTRASEÑA ── */}
      {modalPassword && (
        <div style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: dm ? "#0f2a1a" : "#fff", borderRadius: 16, padding: "28px 32px", maxWidth: 380, width: "100%", boxShadow: "0 8px 40px rgba(0,0,0,0.3)" }}>
            <p style={{ fontSize: 17, fontWeight: 700, color: dm ? "#e8f5ee" : "#0f1c14", marginBottom: 20, textAlign: "center" }}>
              🔑 Cambiar contraseña
            </p>

            {["actual", "nueva", "confirmar"].map((campo, i) => (
              <div key={campo} style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 12, color: dm ? "#8abda0" : "#2d4a36", fontWeight: 600, marginBottom: 5 }}>
                  {i === 0 ? "Contraseña actual:" : i === 1 ? "Nueva contraseña:" : "Confirmar nueva:"}
                </label>
                <input
                  type="password"
                  value={formPassword[campo]}
                  onChange={e => setFormPassword(prev => ({ ...prev, [campo]: e.target.value }))}
                  style={{
                    width: "100%", padding: "8px 12px", borderRadius: 8,
                    border: `1px solid ${dm ? "#334155" : "#a8d5b5"}`,
                    background: dm ? "#1e293b" : "#f8fafc",
                    color: dm ? "#f1f5f9" : "#1e293b",
                    fontSize: 13, outline: "none",
                    fontFamily: "inherit", boxSizing: "border-box",
                  }}
                />
              </div>
            ))}

            {errorPassword && (
              <p style={{ color: "#ef4444", fontSize: 12, background: "rgba(254,226,226,0.9)", padding: "7px 10px", borderRadius: 6, marginBottom: 12 }}>
                {errorPassword}
              </p>
            )}
            {exitoPassword && (
              <p style={{ color: "#1a9e52", fontSize: 12, background: "rgba(62,207,118,0.15)", padding: "7px 10px", borderRadius: 6, marginBottom: 12 }}>
                ✅ Contraseña actualizada correctamente.
              </p>
            )}

            <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 8 }}>
              <button
                onClick={() => { setModalPassword(false); setFormPassword({ actual: "", nueva: "", confirmar: "" }); setErrorPassword(null); }}
                style={btnStyle("rgba(100,100,100,0.4)")}
              >
                Cancelar
              </button>
              <button onClick={handleCambiarPassword} disabled={enviandoPass}
                style={{ ...btnStyle("#2563eb"), opacity: enviandoPass ? 0.6 : 1 }}>
                {enviandoPass ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </div>
        </div>
      )}

      <footer style={{ textAlign: "center", fontSize: 12, color: "rgba(255,255,255,0.55)", padding: 14 }}>
        Todos los derechos reservados 2026.
      </footer>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fraunces:wght@700&display=swap');
        @media (max-width: 768px) {
          .hamburger-btn { display: flex !important; }
          .sidebar {
            position: fixed !important;
            top: 0 !important; left: 0 !important;
            height: 100vh !important;
            z-index: 150;
            transform: ${sidebarOpen ? "translateX(0)" : "translateX(-100%)"};
            transition: transform 0.3s cubic-bezier(.4,0,.2,1);
            width: 240px !important;
          }
        }
      `}</style>
    </div>
  );
}

// ── Tarjeta de conferencia para admin ─────────────────────────────────────────
function TarjetaAdmin({ conferencia: c, expandida, dm, onExpand, onEditar, onEliminar }) {
  return (
    <div onClick={onExpand} style={{
      width: expandida ? 640 : 310,
      flex: `0 0 ${expandida ? 640 : 310}px`,
      background: dm ? "rgba(15,40,25,0.82)" : "rgba(160,240,190,0.55)",
      backdropFilter: "blur(10px)",
      border: "1px solid rgba(255,255,255,0.22)",
      borderRadius: 16, padding: "14px 16px",
      display: "flex", alignItems: "flex-start", gap: 12,
      cursor: "pointer",
      transition: "all 0.3s cubic-bezier(0.2,0.9,0.4,1.1)",
      boxShadow: expandida ? "0 20px 40px rgba(0,0,0,0.28)" : "0 4px 16px rgba(30,90,50,0.12)",
      minWidth: 0,
    }}>
      {/* Avatar */}
      <div style={{
        width: 52, height: 52, borderRadius: "50%",
        background: "#2563eb", flexShrink: 0,
        border: "2px solid #3ecf76", overflow: "hidden",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {c.primerConferencistaFoto ? (
          <img src={c.primerConferencistaFoto} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="#fff">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
        )}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontWeight: 700, fontSize: 14, color: dm ? "#e8f5ee" : "#0f1c14", marginBottom: 2, whiteSpace: expandida ? "normal" : "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {c.nombre}
        </p>
        {c.primerConferencistaNombre && (
          <p style={{ fontSize: 12, marginBottom: 2 }}>
            {expandida ? "" : c.primerConferencistaNombre }
          </p>
        )}
        <p style={{ fontSize: 12 }}>
          <strong>Ubicación: </strong> {ESCENARIO_LABEL[c.escenario] || c.escenario}
        </p>

        {/* Detalle expandido */}
        {expandida && (
          <div onClick={e => e.stopPropagation()} 
          style={{            
            fontSize: 12,
            lineHeight: 1.6,
            marginTop: 12, paddingTop: 10, borderTop: "1px solid rgba(255,255,255,0.2)"
          }}>
            {c.tipo && <p><strong>Tipo:</strong> {TIPO_LABEL[c.tipo] || c.tipo}</p>}

            {c.descripcion && (
              <p style={{ marginTop: 4 }}><strong>Descripción:</strong> {c.descripcion}</p>
            )}

            <p style={{ marginTop: 4 }}>
              <strong>Cupo disponible:</strong> {c.cupoDisponible} lugares
            </p>

            {c.carrera && c.carrera !== "TODAS" && (
              <p style={{ marginTop: 4 }}><strong>Dirigida a:</strong> {c.carrera}</p>
            )}

            {c.primerConferencistaNombre && (
              <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid rgba(255,255,255,0.2)" }}>
                <p style={{ marginBottom: 2 }}><strong>Conferencista: </strong> {c.primerConferencistaNombre}</p>
                {c.primerConferencistaPerfil && (
                  <p style={{ fontSize: 12, opacity: 0.85 }}><strong>Perlfil: </strong> {c.primerConferencistaPerfil}</p>
                )}
                {c.primerConferencistaBio && (
                  <p style={{ fontSize: 12, marginTop: 4 }}>
                    <strong>Biografia: </strong> 
                    {c.primerConferencistaBio}
                  </p>
                )}
              </div>
            )}

            {c.logoUrl && (
              <img src={c.logoUrl} alt="Logo"
                style={{ maxWidth: 90, marginTop: 12, borderRadius: 6 }} />
            )}

            {/* Botones admin */}
            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <button onClick={onEditar} style={btnStyle("#2563eb", "8px 18px", 12)}>
                Editar
              </button>
              <button onClick={onEliminar} style={btnStyle("#ef4444", "8px 18px", 12)}>
                Eliminar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── SidebarLink ───────────────────────────────────────────────────────────────
function SidebarLink({ label, onClick }) {
  const [hover, setHover] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: "none", border: "none",
        color: hover ? "#3ecf76" : "rgba(255,255,255,0.75)",
        fontSize: 13, cursor: "pointer",
        textAlign: "left", padding: "5px 4px",
        transition: "color 0.2s", fontFamily: "inherit",
        textDecoration: hover ? "underline" : "none",
      }}
    >
      {label}
    </button>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function btnStyle(bg, padding = "8px 16px", fontSize = 13) {
  return {
    background: bg, color: "#fff",
    border: "none", borderRadius: 8,
    padding, fontSize, fontWeight: 600,
    cursor: "pointer", fontFamily: "inherit",
    transition: "opacity 0.2s",
  };
}
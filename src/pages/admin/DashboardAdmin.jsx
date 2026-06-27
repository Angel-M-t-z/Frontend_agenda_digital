// src/pages/admin/DashboardAdmin.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getSemanaActiva, getConferencias, eliminarConferencia, descargarAgendaPdf } from "../../api/semanaService";
import { cambiarPassword } from "../../api/usuarioService"
import Toast from "../../components/Toast";
import { useToast } from "../../components/useToast";
import { getImageUrl } from "../../api/api"; // ✅ Importar la función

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
  const [sidebarOpen, setSidebarOpen]     = useState(false);
  const [confirmEliminar, setConfirmEliminar] = useState(null);
  const [modalPassword, setModalPassword] = useState(false);
  const [formPassword, setFormPassword]   = useState({ actual: "", nueva: "", confirmar: "" });
  const [errorPassword, setErrorPassword] = useState(null);
  const [exitoPassword, setExitoPassword] = useState(false);
  const [enviandoPass, setEnviandoPass]   = useState(false);
  const { darkMode: dm, toggleDarkMode } = useAuth();
  const { toastProps, mostrarToast } = useToast();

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
      mostrarToast("Error al eliminar la conferencia.", "error");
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
      }, 1000);
    } catch (err) {
      setErrorPassword(err.response?.data?.mensaje || "Error al cambiar la contraseña.");
    } finally {
      setEnviandoPass(false);
    }
  };

  const fechaDelDia = (dia) => {
    if (!semana?.fechaInicio) return null;
    const d = new Date(semana.fechaInicio + "T00:00:00");
    d.setDate(d.getDate() + dia - 1);
    return d.toISOString().split("T")[0];
  };

  const handleDescargarAgenda = async () => {
    if (semana) {
      try {
        await descargarAgendaPdf(semana.id);
      } catch {
        mostrarToast("Error al generar el PDF.", "error");
      }
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      position: "relative", color: dm ? "#c8d4c8" : "#000000",
    }}>
      <div style={{ position: "fixed", inset: 0, zIndex: -2, background: dm ? "#000000" : "#ffffff", transition: "background 0.3s" }} />

      <header style={{
        position: "sticky", top: 0, zIndex: 200,
        background: dm ? "rgba(0,0,0,0.97)" : "#ffffff",
        backdropFilter: "blur(10px)",
        padding: "8px 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        borderBottom: dm ? "1px solid rgba(40,168,90,0.15)" : "1px solid #d1d5db",
      }}>
        {/* Hamburguesa - color dinámico según modo oscuro */}
        <button
          onClick={() => setSidebarOpen(o => !o)}
          className="hamburger-btn"
          style={{ 
            background: "none", 
            border: "none", 
            cursor: "pointer", 
            color: dm ? "#c8d4c8" : "#1a1a1a",
            fontSize: 22, 
            display: "none", 
            padding: 4 
          }}
          aria-label="Menú"
        >
          ☰
        </button>
        
        {/* Botón descargar agenda - visible solo en desktop */}
        <button
          onClick={handleDescargarAgenda}
          className="btn-descargar-desktop"
          style={btnStyle(dm ? "#28a85a" : "#f97316", "7px 14px", 12)}
        >
          ⬇ Descargar agenda
        </button>

        <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)" }}>
          <img src={LOGO_UMB} alt="UMB" className="logo-umb" style={{ height: 42 }}
            onError={e => { e.target.style.display = "none"; }} />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: dm ? "#c8d4c8" : "#1a1a1a", fontSize: 12 }}>
            <span className="darkmode-label">Modo oscuro</span>
            <button onClick={toggleDarkMode} style={{
              width: 36, height: 20, borderRadius: 10,
              background: dm ? "#28a85a" : "#f97316",
              border: "none", cursor: "pointer", position: "relative", transition: "background 0.25s",
            }}>
              <span style={{ position: "absolute", top: 3, left: dm ? 19 : 3, width: 14, height: 14, borderRadius: "50%", background: "#fff", transition: "left 0.25s" }} />
            </button>
          </div>
        </div>
      </header>

      <div style={{ textAlign: "center", padding: "22px 16px 12px" }}>
        <h1 style={{
          fontFamily: "'Fraunces', 'Georgia', serif",
          fontSize: "clamp(1.5rem, 3vw, 2.6rem)",
          fontWeight: 700, color: dm ? "#c8d4c8" : "#1a1a1a",          
          borderBottom: `3px solid ${dm ? "#28a85a" : "#f97316"}`,
          display: "inline-block", paddingBottom: 8,
          letterSpacing: "0.08em",
        }}>
          SEMANA ACADÉMICA
        </h1>
        {semana && (
          <p style={{ color: dm ? "#8a9e8a" : "#555555", fontSize: 12, marginTop: 4 }}>
            {semana.numero}ª edición · {formatearFecha(semana.fechaInicio)} – {formatearFecha(semana.fechaFin)}
          </p>
        )}
      </div>

      <div className="dashboard-layout" style={{ display: "flex", flex: 1, maxWidth: 1400, margin: "0 auto", width: "100%", padding: "0 0 48px" }}>

        {sidebarOpen && (
          <div onClick={() => setSidebarOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 149, background: "rgba(0,0,0,0.5)" }} />
        )}
        <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`} style={{
          width: 220, flexShrink: 0,
          background: dm ? "transparent" : "#ffffff",
          backdropFilter: "blur(16px)",
          borderRight: dm ? "1px solid rgba(40,168,90,0.15)" : "1px solid #d1d5db",
          display: "flex", flexDirection: "column", alignItems: "center",
          padding: "40px 24px 16px",
          position: "sticky", top: 100, left: 40,
          height: "calc(100vh - 160px)", overflowY: "auto",
          borderRadius: 24, zIndex: 100,
        }}>
          {/* Botón descargar agenda - visible solo en móvil dentro del sidebar */}
          <button
            onClick={handleDescargarAgenda}
            className="btn-descargar-mobile"
            style={{
              ...btnStyle(dm ? "#28a85a" : "#f97316", "10px 16px", 13),
              width: "100%",
              marginBottom: 20,
              display: "none",
            }}
          >
            ⬇ Descargar agenda
          </button>

          {/* Avatar */}
          <div style={{
            width: 100, height: 100, borderRadius: "50%",
            background: dm ? "#28a85a" : "#f97316", border: "3px solid #28a85a",
            display: "flex", alignItems: "center", justifyContent: "center",
            marginBottom: 20, overflow: "hidden",
          }}>
            <svg width="50" height="50" viewBox="0 0 24 24" fill="#fff">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
          </div>

          <p style={{ fontWeight: 600, fontSize: 14, color: dm ? "#c8d4c8" : "#1a1a1a", marginBottom: 2, textAlign: "center" }}>
            {usuario?.nombre || "Administrador"}
          </p>
          <p style={{ fontSize: 12, color: dm ? "#8a9e8a" : "#666666", marginBottom: 2, textAlign: "center" }}>
            {usuario?.correo || ""}
          </p>
          <span style={{
            fontSize: 12, color: "#28a85a", fontWeight: 700,
            background: dm ? "rgba(40,168,90,0.15)" : "#fff7ed", padding: "4px 12px", borderRadius: 20,
          }}>
            {usuario?.rol || "ADMIN"}
          </span>

          <button
            onClick={() => { setModalPassword(true); setErrorPassword(null); setExitoPassword(false); }}
            style={{
              marginTop: 12, fontSize: 12, fontWeight: 600,
              background: dm ? "rgba(40,168,90,0.15)" : "rgba(249,115,22,0.12)",              
              color: dm ? "#28a85a" : "#f97316", borderRadius: 20,
              padding: "5px 14px", cursor: "pointer", fontFamily: "inherit", marginBottom: "auto",
            }}
          >
            Cambiar contraseña
          </button>

          <div style={{ width: "100%", borderTop: dm ? "1px solid rgba(40,168,90,0.15)" : "1px solid #d1d5db", paddingTop: 14, display: "flex", flexDirection: "column", gap: 4, marginBottom: 20, alignItems: "center" }}>
            <p style={{ fontSize: 10, color: dm ? "#8a9e8a" : "#888888", fontWeight: 600, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.1em" }}>
              Gestión de perfiles
            </p>
            <SidebarLink label="Crear una cuenta" onClick={() => navigate("/admin/usuarios/nuevo")} dm={dm} />
            <SidebarLink label="Editar una cuenta" onClick={() => navigate("/admin/usuarios?modo=editar")} dm={dm}  />
            <SidebarLink label="Eliminar una cuenta" onClick={() => navigate("/admin/usuarios?modo=eliminar")} dm={dm} />

            <p style={{ fontSize: 10, color: dm ? "#8a9e8a" : "#888888", fontWeight: 600, margin: "14px 0 6px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
              Semanas académicas
            </p>
            <SidebarLink label="Gestionar semanas" onClick={() => navigate("/admin/semanas")} dm={dm} />
          </div>

          <button
            onClick={() => { logout(); navigate("/"); }}
            style={{ ...btnStyle(dm ? "#28a85a" : "#f97316", "9px 16px", 13), width: "100%", borderRadius: 12, marginBottom: 30 }}
          >
            Cerrar sesión
          </button>
        </aside>

        <main className="dashboard-main" style={{ flex: 1, padding: "0 20px", minWidth: 0 }}>
          <section className="filter-bar" style={{
            background: dm ? "rgba(0,0,0,0.0)" : "rgba(255,255,255,0.14)",
            backdropFilter: "blur(12px)",
            border: dm ? "1px solid rgba(40,168,90,0.3)" : "1px solid #d1d5db",
            borderRadius: 16, padding: "12px 20px", marginBottom: 20,
            display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16, justifyContent: "space-between",
          }}>
            <div className="dias-group" style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <span style={{ fontWeight: 600, fontSize: 14, color: dm ? "#c8d4c8" : "#1a1a1a" }}>Agenda: </span>
              <span style={{ fontSize: 13, color: dm ? "#8a9e8a" : "#555555" }}>Fechas: </span>
              {cargando && dias.length === 0 ? (
                <span style={{ color: dm ? "#8a9e8a" : "#777777", fontSize: 13 }}>Cargando...</span>
              ) : dias.length === 0 ? (
                <span style={{ color: dm ? "#8a9e8a" : "#777777", fontSize: 13 }}>Sin días</span>
              ) : (
                dias.map(dia => {
                  const fecha = fechaDelDia(dia);
                  const activo = diaActivo === dia;
                  return (
                    <button key={dia} onClick={() => setDiaActivo(dia)} className="dia-btn" style={{
                      padding: "5px 14px", borderRadius: 20,
                      border: `2px solid ${activo ? (dm ? "#28a85a" : "#f97316") : dm ? "rgba(40,168,90,0.4)" : "#d1d5db"}`,
                      background: activo ? (dm ? "#28a85a" : "#f97316") : dm ? "rgba(40,168,90,0.08)" : "#f9fafb",
                      color: dm ? "#c8d4c8" : "#1a1a1a", fontSize: 12, fontWeight: 600,
                      cursor: "pointer", fontFamily: "inherit",
                    }}>
                      {fecha ? formatearFecha(fecha) : `Día ${dia}`}
                    </button>
                  );
                })
              )}
            </div>
            <button
              className="btn-nueva-conferencia"
              onClick={() => navigate("/admin/conferencias/nueva")}
              style={btnStyle(dm ? "#28a85a" : "#f97316", "7px 14px", 12)}
            >
              + Nueva conferencia
            </button>
          </section>

          {error ? (
            <div style={{ textAlign: "center", color: "#fca5a5", padding: 48 }}>{error}</div>
          ) : cargando ? (
            <div style={{ textAlign: "center", color: dm ? "#8a9e8a" : "#555555", padding: 48, fontSize: 14 }}>
              Cargando conferencias...
            </div>
          ) : Object.keys(agrupadasPorHora).length === 0 ? (
            <div style={{ textAlign: "center", color: dm ? "#8a9e8a" : "#555555", padding: 48, fontSize: 14 }}>
              No hay conferencias para este día.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {Object.entries(agrupadasPorHora).map(([horario, lista]) => (
                <div key={horario} className="horario-row" style={{ display: "grid", gridTemplateColumns: "130px 1fr", gap: 10, alignItems: "start" }}>
                  <div className="horario-label" style={{
                    background: dm ? "rgba(0,0,0,0.0)" : "rgba(255,255,255,0.15)",
                    backdropFilter: "blur(8px)",
                    border: dm ? "1px solid rgba(40,168,90,0.3)" : "1px solid #d1d5db",
                    borderRadius: 16, padding: "16px 8px",
                    textAlign: "center", fontWeight: 700,
                    fontSize: 13, color: dm ? "#c8d4c8" : "#1a1a1a",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    minHeight: 90, alignSelf: "stretch",
                  }}>
                    {horario}
                  </div>
                  <div className="tarjetas-group" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    {lista.map(c => (
                      <TarjetaAdminDesktop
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

      {confirmEliminar && (
        <div style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: dm ? "#000000" : "#fff", borderRadius: 16, padding: "28px 32px", maxWidth: 380, width: "100%", boxShadow: "0 8px 40px rgba(0,0,0,0.3)", textAlign: "center" }}>
            <p style={{ fontSize: 18, fontWeight: 600, color: dm ? "#c8d4c8" : "#000000", marginBottom: 8 }}>¿Eliminar conferencia?</p>
            <p style={{ fontSize: 14, color: dm ? "#8a9e8a" : "#333333", marginBottom: 24 }}>
              "<strong>{confirmEliminar.nombre}</strong>" se eliminará permanentemente.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setConfirmEliminar(null)} style={btnStyle("rgba(100,100,100,0.4)")}>Cancelar</button>
              <button onClick={() => handleEliminar(confirmEliminar.id)} style={btnStyle("#ef4444")}>Sí, eliminar</button>
            </div>
          </div>
        </div>
      )}

      {modalPassword && (
        <div style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: dm ? "#000000" : "#fff", borderRadius: 16, padding: "28px 32px", maxWidth: 380, width: "100%", boxShadow: "0 8px 40px rgba(0,0,0,0.3)" }}>
            <p style={{ fontSize: 17, fontWeight: 700, color: dm ? "#c8d4c8" : "#000000", marginBottom: 20, textAlign: "center" }}>🔑 Cambiar contraseña</p>
            {["actual", "nueva", "confirmar"].map((campo, i) => (
              <div key={campo} style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 12, color: dm ? "#8a9e8a" : "#000000", fontWeight: 600, marginBottom: 5 }}>
                  {i === 0 ? "Contraseña actual:" : i === 1 ? "Nueva contraseña:" : "Confirmar nueva:"}
                </label>
                <input type="password" value={formPassword[campo]} onChange={e => setFormPassword(prev => ({ ...prev, [campo]: e.target.value }))} style={{
                  width: "100%", padding: "8px 12px", borderRadius: 8,
                  border: `1px solid ${dm ? "#28a85a" : "#f97316"}`,
                  background: dm ? "#000000" : "#f8fafc",
                  color: dm ? "#c8d4c8" : "#000000",
                  fontSize: 13, outline: "none", fontFamily: "inherit", boxSizing: "border-box",
                }} />
              </div>
            ))}
            {errorPassword && <p style={{ color: "#ef4444", fontSize: 12, background: "rgba(254,226,226,0.9)", padding: "7px 10px", borderRadius: 6, marginBottom: 12 }}>{errorPassword}</p>}
            {exitoPassword && <p style={{ color: "#1a9e52", fontSize: 12, background: dm ? "rgba(40,168,90,0.15)" : "#fff7ed", padding: "7px 10px", borderRadius: 6, marginBottom: 12 }}>✅ Contraseña actualizada correctamente.</p>}
            <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 8 }}>
              <button onClick={() => { setModalPassword(false); setFormPassword({ actual: "", nueva: "", confirmar: "" }); setErrorPassword(null); }} style={btnStyle("rgba(100,100,100,0.4)")}>Cancelar</button>
              <button onClick={handleCambiarPassword} disabled={enviandoPass} style={{ ...btnStyle(dm ? "#28a85a" : "#f97316"), opacity: enviandoPass ? 0.6 : 1 }}>{enviandoPass ? "Guardando..." : "Guardar"}</button>
            </div>
          </div>
        </div>
      )}

      {toastProps && <Toast {...toastProps} />}

      <footer style={{ textAlign: "center", fontSize: 12, color: dm ? "#8a9e8a" : "#777777", padding: 14 }}>
        Todos los derechos reservados 2026.
      </footer>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fraunces:wght@700&display=swap');
        
        /* Desktop: mostrar botón descargar en topbar, ocultar en sidebar */
        .btn-descargar-desktop {
          display: inline-block;
        }
        .btn-descargar-mobile {
          display: none !important;
        }
        
        @media (max-width: 768px) {
          .hamburger-btn {
            display: flex !important;
          }
          
          /* Ocultar botón descargar del topbar en móvil */
          .btn-descargar-desktop {
            display: none !important;
          }
          
          /* Mostrar botón descargar en el sidebar en móvil */
          .btn-descargar-mobile {
            margin-top: 40px;
            display: flex !important;
          }
          
          .sidebar {
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            height: 100vh !important;
            width: 260px !important;
            z-index: 150 !important;
            border-radius: 0 !important;
            transition: transform 0.3s cubic-bezier(.4,0,.2,1);
          }
          .sidebar.sidebar-open {
            transform: translateX(0) !important;
          }
          .sidebar.sidebar-closed {
            transform: translateX(-100%) !important;
          }
          
          .dashboard-main {
            padding: 0 12px !important;
          }
          
          .darkmode-label {
            display: none !important;
          }
          
          .logo-umb {
            height: 34px !important;
          }
          
          .filter-bar {
            flex-direction: column !important;
            align-items: stretch !important;
          }
          
          .filter-bar .dias-group {
            width: 100% !important;
            overflow-x: auto !important;
            flex-wrap: nowrap !important;
            padding-bottom: 4px !important;
          }
          
          .filter-bar .dia-btn {
            white-space: nowrap !important;
            font-size: 11px !important;
            padding: 4px 12px !important;
          }
          
          .btn-nueva-conferencia {
            width: 100% !important;
            text-align: center !important;
          }
          
          .horario-row {
            grid-template-columns: 1fr !important;
          }
          
          .horario-label {
            min-height: auto !important;
            padding: 8px 14px !important;
            text-align: left !important;
            justify-content: flex-start !important;
          }
          
          .tarjetas-group {
            flex-direction: column !important;
          }
          
          .tarjeta-conferencia {
            width: 100% !important;
            flex: 0 0 100% !important;
          }
        }
        
        @media (max-width: 480px) {
          .sidebar {
            width: 220px !important;
          }
          
          .sidebar p, .sidebar span, .sidebar button {
            font-size: 12px !important;
          }
        }
      `}</style>
    </div>
  );
}

// ✅ Tarjeta para Desktop Admin con imágenes corregidas
function TarjetaAdminDesktop({ conferencia: c, expandida, dm, onExpand, onEditar, onEliminar }) {
  const fotoUrl = getImageUrl(c.primerConferencistaFoto);
  const logoUrl = getImageUrl(c.logoUrl);

  return (
    <div onClick={onExpand} className="tarjeta-conferencia" style={{
      width: expandida ? 640 : 310,
      flex: `0 0 ${expandida ? 640 : 310}px`,
      background: dm ? "rgba(0,0,0,0.0)" : "#fff7ed",
      backdropFilter: "blur(10px)",
      border: dm ? "1px solid rgba(40,168,90,0.3)" : "1px solid #d1d5db",
      borderRadius: 16, padding: "14px 16px",
      display: "flex", alignItems: "flex-start", gap: 12,
      cursor: "pointer",
      transition: "all 0.3s cubic-bezier(0.2,0.9,0.4,1.1)",
      boxShadow: expandida ? "0 20px 40px rgba(0,0,0,0.28)" : "0 4px 16px rgba(30,90,50,0.12)",
      minWidth: 0,
    }}>
      <div style={{
        width: 52, height: 52, borderRadius: "50%",
        background: dm ? "#28a85a" : "#f97316", flexShrink: 0,
        border: "2px solid #28a85a", overflow: "hidden",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {fotoUrl ? (
          <img src={fotoUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="#fff">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
        )}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontWeight: 700, fontSize: 14, color: dm ? "#c8d4c8" : "#000000", marginBottom: 2, whiteSpace: expandida ? "normal" : "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {c.nombre}
        </p>
        {c.primerConferencistaNombre && (
          <p style={{ fontSize: 12, marginBottom: 2 }}>{expandida ? "" : c.primerConferencistaNombre}</p>
        )}
        <p style={{ fontSize: 12 }}><strong>Ubicación: </strong> {ESCENARIO_LABEL[c.escenario] || c.escenario}</p>
        {expandida && (
          <div onClick={e => e.stopPropagation()} style={{ fontSize: 12, lineHeight: 1.6, marginTop: 12, paddingTop: 10, borderTop: dm ? "1px solid rgba(40,168,90,0.2)" : "1px solid #d1d5db" }}>
            {c.tipo && <p><strong>Tipo:</strong> {TIPO_LABEL[c.tipo] || c.tipo}</p>}
            {c.descripcion && <p style={{ marginTop: 4 }}><strong>Descripción:</strong> {c.descripcion}</p>}
            <p style={{ marginTop: 4 }}><strong>Cupo disponible:</strong> {c.cupoDisponible} lugares</p>
            {c.carrera && c.carrera !== "TODAS" && <p><strong>Dirigida a:</strong> {c.carrera}</p>}
            {c.primerConferencistaNombre && (
              <div style={{ marginTop: 12, paddingTop: 10, borderTop: dm ? "1px solid rgba(40,168,90,0.2)" : "1px solid #d1d5db" }}>
                <p><strong>Conferencista: </strong> {c.primerConferencistaNombre}</p>
                {c.primerConferencistaPerfil && <p style={{ fontSize: 12, opacity: 0.85 }}>{c.primerConferencistaPerfil}</p>}
                {c.primerConferencistaBio && <p style={{ fontSize: 12, marginTop: 4 }}>{c.primerConferencistaBio}</p>}
              </div>
            )}
            {logoUrl && <img src={logoUrl} alt="Logo" style={{ maxWidth: 90, marginTop: 12, borderRadius: 6 }} />}
            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <button onClick={onEditar} style={btnStyle(dm ? "#28a85a" : "#f97316", "8px 18px", 12)}>Editar</button>
              <button onClick={onEliminar} style={btnStyle("#ef4444", "8px 18px", 12)}>Eliminar</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SidebarLink({ label, onClick, dm }) {
  const [hover, setHover] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: "none", border: "none",
        color: hover ? "#28a85a" : (dm ? "#8a9e8a" : "#444444"),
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

function btnStyle(bg, padding = "8px 16px", fontSize = 13) {
  return {
    background: bg, color: "#fff",
    border: "none", borderRadius: 8,
    padding, fontSize, fontWeight: 600,
    cursor: "pointer", fontFamily: "inherit",
    transition: "opacity 0.2s",
  };
}
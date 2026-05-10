// src/pages/estudiante/DashboardEstudiante.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getSemanaActiva, getConferenciasEstudiante } from "../../api/semanaService";
import { inscribirse, cancelarInscripcion } from "../../api/inscripcionService";
import { cambiarPassword } from "../../api/usuarioService";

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

const CARRERA_LABEL = {
  SISTEMAS:   "Ing. en Sistemas Computacionales",
  INNOVACION: "Ing. en Innovación Agrícola Sustentable",
  CONTADURIA: "Lic. en Contaduría",
  TODAS:      "Todas las carreras",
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

export default function DashboardEstudiante() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const [semana, setSemana]             = useState(null);
  const [dias, setDias]                 = useState([]);
  const [diaActivo, setDiaActivo]       = useState(null);
  const [conferencias, setConferencias] = useState([]);
  const [cargando, setCargando]         = useState(true);
  const [error, setError]               = useState(null);
  const [expandida, setExpandida]       = useState(null);
  const [darkMode, setDarkMode]         = useState(false);
  const [sidebarOpen, setSidebarOpen]   = useState(false);

  // Filtros
  const [carrera, setCarrera]     = useState("");
  const [busqueda, setBusqueda]   = useState("");
  const [soloAgenda, setSoloAgenda] = useState(false);

  // IDs de conferencias inscritas
  const [inscritas, setInscritas] = useState(new Set());

  // Modal confirmación inscripción/cancelación
  const [modalConfirm, setModalConfirm] = useState(null); // { conferencia, accion }
  const [procesando, setProcesando]     = useState(false);

  // Modal cambiar contraseña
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

  // ── Cargar conferencias con filtros ───────────────────────────────────────
  useEffect(() => {
    if (!semana || diaActivo === null) return;
    const cargar = async () => {
      setCargando(true);
      setExpandida(null);
      try {
        const data = await getConferenciasEstudiante(semana.id, {  // ✅ después
            dia:      diaActivo,
            carrera:  carrera  || undefined,
            busqueda: busqueda || undefined,
        });
        setConferencias(data);
        setInscritas(new Set(data.filter(c => c.inscrito).map(c => c.id)));
      } catch {
        setError("Error al cargar las conferencias.");
      } finally {
        setCargando(false);
      }
    };
    const timer = setTimeout(cargar, busqueda ? 400 : 0);
    return () => clearTimeout(timer);
  }, [semana, diaActivo, carrera, busqueda]);

  // ── Filtro local de agenda personal ──────────────────────────────────────
  const conferenciasFiltradas = soloAgenda
    ? conferencias.filter(c => inscritas.has(c.id) || c.inscrito)
    : conferencias;

  // ── Agrupar por horario ───────────────────────────────────────────────────
  const agrupadasPorHora = conferenciasFiltradas.reduce((acc, c) => {
    const key = `${formatearHora(c.horaInicio)} - ${formatearHora(c.horaFin)}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(c);
    return acc;
  }, {});

  const fechaDelDia = (dia) => {
    if (!semana?.fechaInicio) return null;
    const d = new Date(semana.fechaInicio + "T00:00:00");
    d.setDate(d.getDate() + dia - 1);
    return d.toISOString().split("T")[0];
  };

  // ── Confirmar inscripción o cancelación ───────────────────────────────────
  const handleConfirmar = async () => {
    if (!modalConfirm) return;
    setProcesando(true);
    try {
      if (modalConfirm.accion === "inscribir") {
        await inscribirse(modalConfirm.conferencia.id);
        setInscritas(prev => new Set([...prev, modalConfirm.conferencia.id]));
        setConferencias(prev =>
          prev.map(c => c.id === modalConfirm.conferencia.id ? { ...c, inscrito: true } : c)
        );
      } else {
        await cancelarInscripcion(modalConfirm.conferencia.id);
        setInscritas(prev => {
          const next = new Set(prev);
          next.delete(modalConfirm.conferencia.id);
          return next;
        });
        setConferencias(prev =>
          prev.map(c => c.id === modalConfirm.conferencia.id ? { ...c, inscrito: false } : c)
        );
      }
      setModalConfirm(null);
    } catch (err) {
      alert(err.response?.data?.mensaje || "Error al procesar la solicitud.");
    } finally {
      setProcesando(false);
    }
  };

  // ── Cambiar contraseña ────────────────────────────────────────────────────
  const handleCambiarPassword = async () => {
    if (!formPassword.actual)   { setErrorPassword("Ingresa tu contraseña actual."); return; }
    if (!formPassword.nueva)    { setErrorPassword("Ingresa la nueva contraseña."); return; }
    if (formPassword.nueva.length < 6) { setErrorPassword("Mínimo 6 caracteres."); return; }
    if (formPassword.nueva !== formPassword.confirmar) { setErrorPassword("Las contraseñas no coinciden."); return; }

    setErrorPassword(null);
    setEnviandoPass(true);
    try {
      await cambiarPassword({
        passwordActual:    formPassword.actual,
        passwordNueva:     formPassword.nueva,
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

  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      position: "relative", color: dm ? "#e8f5ee" : "#0f1c14",
    }}>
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
        <button
          onClick={() => setSidebarOpen(o => !o)}
          className="hamburger-btn"
          style={{ background: "none", border: "none", cursor: "pointer", color: "#fff", fontSize: 22, display: "none", padding: 4 }}
        >☰</button>

        <button
          onClick={() => alert("Descarga de agenda próximamente.")}
          style={btnStyle("#2563eb", "7px 14px", 12)}
        >
          ⬇ Descargar agenda
        </button>

        <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)" }}>
          <img src={LOGO_UMB} alt="UMB" style={{ height: 42 }} onError={e => { e.target.style.display = "none"; }} />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#a8ecc4", fontSize: 12 }}>
          <span>Modo oscuro</span>
          <button onClick={() => setDarkMode(d => !d)} style={{
            width: 36, height: 20, borderRadius: 10,
            background: dm ? "#3ecf76" : "rgba(255,255,255,0.2)",
            border: "none", cursor: "pointer", position: "relative",
          }}>
            <span style={{ position: "absolute", top: 3, left: dm ? 19 : 3, width: 14, height: 14, borderRadius: "50%", background: "#fff", transition: "left 0.25s" }} />
          </button>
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

      {/* ── LAYOUT ── */}
      <div style={{ display: "flex", flex: 1, maxWidth: 1400, margin: "0 auto", width: "100%", padding: "0 0 48px" }}>

        {/* ── SIDEBAR ── */}
        {sidebarOpen && (
          <div onClick={() => setSidebarOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 149, background: "rgba(0,0,0,0.5)" }} />
        )}
        <aside className="sidebar" style={{
          width: 220, flexShrink: 0,
          background: dm ? "rgba(5,20,10,0.95)" : "rgba(255,255,255,0.13)",
          backdropFilter: "blur(16px)",
          borderRight: "1px solid rgba(255,255,255,0.1)",
          display: "flex", flexDirection: "column", alignItems: "center",
          padding: "40px 24px 16px",
          position: "sticky", top: 100, left: 40,
          height: "calc(100vh - 160px)", overflowY: "auto",
          borderRadius: 24, zIndex: 100,
        }}>
          {/* Avatar */}
          <div style={{
            width: 100, height: 100, borderRadius: "50%",
            background: "#2563eb", border: "3px solid #3ecf76",
            display: "flex", alignItems: "center", justifyContent: "center",
            marginBottom: 20, overflow: "hidden",
          }}>
            <svg width="50" height="50" viewBox="0 0 24 24" fill="#fff">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          </div>

          <p style={{ fontWeight: 600, fontSize: 14, color: "#fff", marginBottom: 2, textAlign: "center" }}>
            {usuario?.nombre || "Estudiante"}
          </p>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginBottom: 2, textAlign: "center" }}>
            {usuario?.correo || ""}
          </p>
          {usuario?.carrera && (
            <p style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", marginBottom: 4, textAlign: "center" }}>
              {CARRERA_LABEL[usuario.carrera] || usuario.carrera}
            </p>
          )}
          {usuario?.matricula && (
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 4 }}>
              {usuario.matricula}
            </p>
          )}

          <span style={{
            fontSize: 12, color: "#3ecf76", fontWeight: 700,
            background: "rgba(62,207,118,0.15)", padding: "4px 12px",
            borderRadius: 20, marginBottom: 16,
          }}>
            {usuario?.rol || "ESTUDIANTE"}
          </span>

          <button
            onClick={() => { setModalPassword(true); setErrorPassword(null); setExitoPassword(false); }}
            style={{
              fontSize: 12, fontWeight: 600,
              background: "rgba(37,99,235,0.3)",
              border: "none", color: "#93c5fd", borderRadius: 20,
              padding: "5px 14px", cursor: "pointer",
              fontFamily: "inherit", marginBottom: 8,
            }}
          >
            🔑 Cambiar contraseña
          </button>

          <div style={{ flex: 1 }} />

          <button
            onClick={() => { logout(); navigate("/"); }}
            style={{ ...btnStyle("#2563eb", "9px 16px", 13), width: "100%", borderRadius: 12, marginBottom: 30 }}
          >
            Cerrar sesión
          </button>
        </aside>

        {/* ── CONTENIDO ── */}
        <main style={{ flex: 1, padding: "0 20px", minWidth: 0 }}>

          {/* ── BARRA DE FILTROS ── */}
          <section style={{
            background: dm ? "rgba(5,20,10,0.78)" : "rgba(255,255,255,0.14)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255,255,255,0.18)",
            borderRadius: 16, padding: "12px 20px",
            marginBottom: 20,
            display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16,
          }}>
            <span style={{ fontWeight: 600, fontSize: 14, color: "#fff" }}>Agenda:</span>

            {/* Días */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>Fechas:</span>
              {dias.map(dia => {
                const fecha = fechaDelDia(dia);
                const activo = diaActivo === dia;
                return (
                  <button key={dia} onClick={() => setDiaActivo(dia)} style={{
                    padding: "5px 14px", borderRadius: 20,
                    border: `2px solid ${activo ? "#2563eb" : "rgba(255,255,255,0.3)"}`,
                    background: activo ? "#2563eb" : "rgba(255,255,255,0.12)",
                    color: "#fff", fontSize: 12, fontWeight: 600,
                    cursor: "pointer", transition: "all 0.2s", fontFamily: "inherit",
                  }}>
                    {fecha ? formatearFecha(fecha) : `Día ${dia}`}
                  </button>
                );
              })}
            </div>

            {/* Carrera */}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)", whiteSpace: "nowrap" }}>Carreras:</span>
              <select
                value={carrera}
                onChange={e => { setCarrera(e.target.value); setExpandida(null); }}
                style={{
                  background: "rgba(255,255,255,0.88)", border: "none",
                  borderRadius: 8, padding: "6px 12px",
                  fontSize: 12, color: "#1e293b",
                  outline: "none", cursor: "pointer",
                  fontFamily: "inherit", minWidth: 140,
                }}
              >
                <option value="">Todas</option>
                <option value="SISTEMAS">Ing. en Sistemas Computacionales</option>
                <option value="INNOVACION">Ing. en Innovación Agrícola</option>
                <option value="CONTADURIA">Lic. en Contaduría</option>
              </select>
            </div>

            {/* Búsqueda */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 180 }}>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)", whiteSpace: "nowrap" }}>Buscar:</span>
              <input
                type="text"
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
                placeholder="Conferencia o conferencista..."
                style={{
                  flex: 1, background: "rgba(255,255,255,0.88)",
                  border: "none", borderRadius: 8,
                  padding: "6px 12px", fontSize: 12,
                  color: "#1e293b", outline: "none", fontFamily: "inherit",
                }}
              />
            </div>

            {/* Botón Mi agenda — filtro local */}
            <button
              onClick={() => { setSoloAgenda(v => !v); setExpandida(null); }}
              style={{
                padding: "6px 16px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                border: `2px solid ${soloAgenda ? "#3ecf76" : "rgba(255,255,255,0.3)"}`,
                background: soloAgenda ? "rgba(62,207,118,0.25)" : "rgba(255,255,255,0.12)",
                color: soloAgenda ? "#3ecf76" : "#fff",
                cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s",
                whiteSpace: "nowrap",
              }}
            >
              {soloAgenda ? "✓ Mi agenda" : "📋 Mi agenda"}
            </button>
          </section>

          {/* ── CONFERENCIAS ── */}
          {error ? (
            <div style={{ textAlign: "center", color: "#fca5a5", padding: 48 }}>{error}</div>
          ) : cargando ? (
            <div style={{ textAlign: "center", color: "rgba(255,255,255,0.7)", padding: 48, fontSize: 14 }}>
              Cargando conferencias...
            </div>
          ) : Object.keys(agrupadasPorHora).length === 0 ? (
            <div style={{ textAlign: "center", color: "rgba(255,255,255,0.7)", padding: 48, fontSize: 14 }}>
              {soloAgenda
                ? "Aún no te has registrado en ninguna conferencia."
                : "No hay conferencias para este día con los filtros seleccionados."}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {Object.entries(agrupadasPorHora).map(([horario, lista]) => (
                <div key={horario} style={{ display: "grid", gridTemplateColumns: "130px 1fr", gap: 10, alignItems: "start" }}>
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
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    {lista.map(c => (
                      <TarjetaEstudiante
                        key={c.id}
                        conferencia={c}
                        inscrito={inscritas.has(c.id) || !!c.inscrito}
                        expandida={expandida === c.id}
                        dm={dm}
                        onExpand={() => setExpandida(expandida === c.id ? null : c.id)}
                        onToggleInscripcion={() => setModalConfirm({
                          conferencia: c,
                          accion: (inscritas.has(c.id) || c.inscrito) ? "cancelar" : "inscribir",
                        })}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* ── MODAL CONFIRMAR INSCRIPCIÓN / CANCELACIÓN ── */}
      {modalConfirm && (
        <div style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: dm ? "#0f2a1a" : "#fff", borderRadius: 16, padding: "28px 32px", maxWidth: 380, width: "100%", boxShadow: "0 8px 40px rgba(0,0,0,0.3)", textAlign: "center" }}>
            <p style={{ fontSize: 17, fontWeight: 600, color: dm ? "#e8f5ee" : "#0f1c14", marginBottom: 8 }}>
              {modalConfirm.accion === "inscribir" ? "¿Registrarte en esta conferencia?" : "¿Cancelar tu registro?"}
            </p>
            <p style={{ fontSize: 14, color: dm ? "#8abda0" : "#4b6b56", marginBottom: 6 }}>
              {modalConfirm.accion === "inscribir"
                ? <>Estás por registrarte en <strong>"{modalConfirm.conferencia.nombre}"</strong></>
                : <>¿Estás seguro de que quieres cancelar tu registro de <strong>"{modalConfirm.conferencia.nombre}"</strong>?</>
              }
            </p>
            {modalConfirm.accion === "inscribir" && modalConfirm.conferencia.cupoDisponible != null && (
              <p style={{ fontSize: 12, color: dm ? "#8abda0" : "#64748b", marginBottom: 16 }}>
                Cupo disponible: {modalConfirm.conferencia.cupoDisponible} lugares
              </p>
            )}
            <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 8 }}>
              <button onClick={() => setModalConfirm(null)} style={btnStyle("rgba(100,100,100,0.4)")}>
                Cancelar
              </button>
              <button onClick={handleConfirmar} disabled={procesando}
                style={{ ...btnStyle(modalConfirm.accion === "cancelar" ? "#ef4444" : "#2563eb"), opacity: procesando ? 0.6 : 1 }}>
                {procesando ? "Procesando..." : modalConfirm.accion === "inscribir" ? "Sí, registrarme" : "Sí, cancelar"}
              </button>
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

// ── Tarjeta del estudiante ────────────────────────────────────────────────────
function TarjetaEstudiante({ conferencia: c, inscrito, expandida, dm, onExpand, onToggleInscripcion }) {
  return (
    <div onClick={onExpand} style={{
      width: expandida ? 640 : 310,
      flex: `0 0 ${expandida ? 640 : 310}px`,
      background: dm ? "rgba(15,40,25,0.82)" : "rgba(160,240,190,0.55)",
      backdropFilter: "blur(10px)",
      border: inscrito ? "1.5px solid rgba(62,207,118,0.7)" : "1px solid rgba(255,255,255,0.22)",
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
        border: `2px solid ${inscrito ? "#3ecf76" : "#2563eb"}`,
        overflow: "hidden",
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
        {c.primerConferencistaNombre && !expandida && (
          <p style={{ fontSize: 12, color: dm ? "#8abda0" : "#2d4a36", marginBottom: 2 }}>
            {c.primerConferencistaNombre}
          </p>
        )}
        <p style={{ fontSize: 11, color: dm ? "#6abf88" : "#1a5c34" }}>
          {ESCENARIO_LABEL[c.escenario] || c.escenario}
        </p>

        {/* Checkbox registrarme / registrado */}
        <label
          onClick={e => { e.stopPropagation(); onToggleInscripcion(); }}
          style={{
            display: "flex", alignItems: "center", gap: 6, marginTop: 8,
            cursor: "pointer", fontSize: 12,
            color: inscrito ? "#3ecf76" : (dm ? "#8abda0" : "#2d4a36"),
            fontWeight: inscrito ? 600 : 400,
          }}
        >
          <input
            type="checkbox"
            checked={inscrito}
            onChange={() => {}}
            style={{ accentColor: "#1a9e52", cursor: "pointer" }}
          />
          {inscrito ? "Registrado ✓" : "Registrarme"}
        </label>

        {/* Detalle expandido */}
        {expandida && (
          <div onClick={e => e.stopPropagation()} style={{
            fontSize: 13, lineHeight: 1.6,
            marginTop: 12, paddingTop: 10,
            borderTop: "2px dashed #3ecf76",
            color: dm ? "#b5d9c0" : "#2d4a36",
          }}>
            {c.tipo && <p><strong>Tipo:</strong> {TIPO_LABEL[c.tipo] || c.tipo}</p>}
            {c.descripcion && <p style={{ marginTop: 4 }}><strong>Descripción:</strong> {c.descripcion}</p>}
            {c.cupoDisponible != null && (
              <p style={{ marginTop: 4 }}><strong>Cupo disponible:</strong> {c.cupoDisponible} lugares</p>
            )}
            {c.carrera && c.carrera !== "TODAS" && (
              <p style={{ marginTop: 4 }}><strong>Dirigida a:</strong> {c.carrera}</p>
            )}
            {c.primerConferencistaNombre && (
              <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid rgba(255,255,255,0.2)" }}>
                <p style={{ fontWeight: 700, marginBottom: 2 }}>{c.primerConferencistaNombre}</p>
                {c.primerConferencistaPerfil && (
                  <p style={{ fontSize: 12, opacity: 0.85 }}>{c.primerConferencistaPerfil}</p>
                )}
                {c.primerConferencistaBio && (
                  <p style={{ fontSize: 12, fontStyle: "italic", marginTop: 4, opacity: 0.75 }}>
                    {c.primerConferencistaBio}
                  </p>
                )}
              </div>
            )}
            {c.logoUrl && (
              <img src={c.logoUrl} alt="Logo" style={{ maxWidth: 90, marginTop: 12, borderRadius: 6 }} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function btnStyle(bg, padding = "8px 16px", fontSize = 13) {
  return {
    background: bg, color: "#fff",
    border: "none", borderRadius: 8,
    padding, fontSize, fontWeight: 600,
    cursor: "pointer", fontFamily: "inherit",
  };
}
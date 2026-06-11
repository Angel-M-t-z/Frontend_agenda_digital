// src/pages/VistaPublica.jsx
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getSemanaActiva, getConferencias } from "../api/semanaService";
import { useAuth } from "../context/AuthContext";

const FONDO = "/img/fondo_claro.jpg";

const CARRERAS = [
  { value: "",          label: "Todas" },
  { value: "SISTEMAS",  label: "Ing. en Sistemas Computacionales" },
  { value: "INNOVACION",label: "Ing. en Innovación Agrícola" },
  { value: "CONTADURIA",label: "Lic. en Contaduría" },
];

const ESCENARIO_LABEL = {
  AULA_MAGNA:      "Aula magna",
  SALA_DE_COMPUTO: "Sala de cómputo",
  ZONA_DE_CULTIVOS:"Zona de cultivos",
};

const TIPO_LABEL = {
  INAUGURACION: "Inauguración",
  TALLER:       "Taller",
  CONFERENCIA:  "Conferencia",
};

function formatearFecha(fechaStr) {
  if (!fechaStr) return "";
  const d = new Date(fechaStr + "T00:00:00");
  return d.toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });
}

function formatearHora(hora) {
  if (!hora) return "";
  return hora.slice(0, 5); // "08:00:00" → "08:00"
}

export default function VistaPublica() {
  const navigate = useNavigate();
  const [semana, setSemana]           = useState(null);
  const [dias, setDias]               = useState([]);
  const [diaActivo, setDiaActivo]     = useState(null);
  const [conferencias, setConferencias] = useState([]);
  const [cargando, setCargando]       = useState(true);
  const [error, setError]             = useState(null);
  const [expandida, setExpandida]     = useState(null);
  const [carrera, setCarrera]         = useState("");
  const [busqueda, setBusqueda]       = useState("");
  const { darkMode: dm, toggleDarkMode } = useAuth();

  // ── Cargar semana activa al montar ────────────────────────────────────────
  useEffect(() => {
    const cargarSemana = async () => {
      try {
        const data = await getSemanaActiva();
        setSemana(data);
        // Generar array de días: [1, 2, 3, ...]
        const totalDias = Array.from({ length: data.duracionDias }, (_, i) => i + 1);
        setDias(totalDias);
        setDiaActivo(totalDias[0]);
      } catch (e) {
        setError("No hay una semana académica activa en este momento.");
        setCargando(false);
      }
    };
    cargarSemana();
  }, []);

  // ── Cargar conferencias cuando cambia el día, carrera o búsqueda ──────────
  useEffect(() => {
    if (!semana || diaActivo === null) return;
    const cargar = async () => {
      setCargando(true);
      setExpandida(null);
      try {
        const data = await getConferencias(semana.id, {
          dia: diaActivo,
          carrera: carrera || undefined,
          busqueda: busqueda || undefined,
        });
        setConferencias(data);
      } catch {
        setError("Error al cargar las conferencias.");
      } finally {
        setCargando(false);
      }
    };
    // Pequeño debounce para la búsqueda
    const timer = setTimeout(cargar, busqueda ? 400 : 0);
    return () => clearTimeout(timer);
  }, [semana, diaActivo, carrera, busqueda]);

  // Agrupar conferencias por horario
  const agrupadasPorHora = conferencias.reduce((acc, c) => {
    const key = `${formatearHora(c.horaInicio)} - ${formatearHora(c.horaFin)}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(c);
    return acc;
  }, {});

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      position: "relative",
    }}>
      {/* Fondo */}
      <div style={{
        position: "fixed", inset: 0, zIndex: -2,
        background: dm ? "#000000" : "#f0f2f0",
        
      }} />
      <div style={{
        position: "fixed", inset: 0, zIndex: -1,
        background: dm ? "rgba(0,0,0,0.0)" : "rgba(0,0,0,0.0)",
        transition: "background 0.3s",
      }} />

      {/* ── TOPBAR ── */}
      <header style={{
        position: "sticky", top: 0, zIndex: 100,
        background: dm ? "rgba(0,0,0,0.97)" : "#f0f2f0",
        backdropFilter: "blur(10px)",
        padding: "8px 28px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
      }}>
        {/* Botón descargar */}
        <button
           onClick={() => navigate("/login")}
           style={btnStyle(dm ? "#28a85a" : "#f97316", "8px 18px", 13)}
         >
            Iniciar sesión
        </button>

        {/* Logo centro */}
        <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)" }}>
          <img src="/img/umb_logo.png" alt="UMB" style={{ height: 44 }}
            onError={e => { e.target.style.display = "none"; }} />
        </div>

        {/* Derecha: iniciar sesión + modo oscuro */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          
          <div style={{ display: "flex", alignItems: "center", gap: 7, color: "#c8d4c8", fontSize: 12 }}>
            <span>Modo oscuro</span>
            <button onClick={toggleDarkMode} style={{
              width: 36, height: 20, borderRadius: 10,
              background: dm ? "#28a85a" : "#f97316",
              border: "none", cursor: "pointer", position: "relative",
              transition: "background 0.25s",
            }}>
              <span style={{
                position: "absolute", top: 3,
                left: dm ? 19 : 3, width: 14, height: 14,
                borderRadius: "50%", background: "#fff",
                transition: "left 0.25s",
              }} />
            </button>
          </div>
        </div>
      </header>

      {/* ── TÍTULO ── */}
      <div style={{ textAlign: "center", padding: "24px 16px 12px" }}>
        <h1 style={{
          fontFamily: "'Fraunces', 'Georgia', serif",
          fontSize: "clamp(1.6rem, 3.5vw, 2.6rem)",
          fontWeight: 700, color: dm ? "#c8d4c8" : "#1a1a1a",          
          borderBottom: `3px solid ${dm ? "#28a85a" : "#f97316"}`,
          display: "inline-block", paddingBottom: 8,
          letterSpacing: "0.1em",
        }}>
          SEMANA ACADÉMICA
        </h1>
        {semana && (
          <p style={{ color: dm ? "#8a9e8a" : "#555555", fontSize: 13, marginTop: 6 }}>
            {semana.numero}ª edición · {formatearFecha(semana.fechaInicio)} – {formatearFecha(semana.fechaFin)}
          </p>
        )}
      </div>

      {/* ── CONTENIDO ── */}
      <main style={{ flex: 1, padding: "0 24px 56px", maxWidth: 1350, margin: "0 auto", width: "100%" }}>

        {error ? (
          <div style={{ textAlign: "center", padding: 60 }}>
            <p style={{ color: "#fca5a5", fontSize: 15 }}>{error}</p>
          </div>
        ) : (
          <>
            {/* Filtros */}
            <section className="filter-bar" style={{
              background: dm ? "transparent" : "#ffffff",
              border: dm ? "1px solid rgba(40,168,90,0.3)" : "1px solid #d1d5db",
              borderRadius: 16,
              padding: "14px 24px",
              marginBottom: 24,
              display: "flex", flexWrap: "wrap",
              alignItems: "center", gap: 20,
            }}>
              <span style={{ fontWeight: 600, fontSize: 14, color: dm ? "#c8d4c8" : "#1a1a1a" }}>Agenda:</span>

              {/* Fechas */}
              <div className="dias-group" style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <span style={{ fontSize: 13, color: dm ? "#8a9e8a" : "#555555" }}>Fechas:</span>
                {dias.map(dia => {
                  const fechaReal = semana ? calcularFecha(semana.fechaInicio, dia) : null;
                  const activo = diaActivo === dia;
                  return (
                    <button key={dia} onClick={() => setDiaActivo(dia)} style={{
                      padding: "5px 14px", borderRadius: 20,
                      border: `2px solid ${activo ? (dm ? "#28a85a" : "#f97316") : dm ? "rgba(40,168,90,0.4)" : "#d1d5db"}`,
                      background: activo ? (dm ? "#28a85a" : "#f97316") : dm ? "rgba(40,168,90,0.08)" : "#f9fafb",
                      color: dm ? "#c8d4c8" : "#1a1a1a", fontSize: 12, fontWeight: 600,
                      cursor: "pointer", transition: "all 0.2s",
                      fontFamily: "inherit",
                    }}>
                      {fechaReal ? formatearFecha(fechaReal) : `Día ${dia}`}
                    </button>
                  );
                })}
              </div>

              {/* Carrera */}
              <div className="carrera-group" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 13, color: dm ? "#8a9e8a" : "#555555", whiteSpace: "nowrap" }}>Carreras:</span>
                <select
                  value={carrera}
                  onChange={e => { setCarrera(e.target.value); setExpandida(null); }}
                  style={{
                    background: dm ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.88)", border: dm ? "none" : "1px solid #d1d5db",
                    borderRadius: 8, padding: "6px 12px",
                    fontSize: 12, color: dm ? "#c8d4c8" : "#000000",
                    outline: "none", cursor: "pointer",
                    fontFamily: "inherit", minWidth: 140,
                  }}
                >
                  {CARRERAS.map(c => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>

              {/* Búsqueda */}
              <div className="search-group" style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 200 }}>
                <span style={{ fontSize: 13, color: dm ? "#8a9e8a" : "#555555", whiteSpace: "nowrap" }}>Buscar:</span>
                <input
                  type="text"
                  value={busqueda}
                  onChange={e => setBusqueda(e.target.value)}
                  placeholder="Nombre de conferencia o conferencista"
                  style={{
                    flex: 1, background: dm ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.88)",
                    border: dm ? "none" : "1px solid #d1d5db", borderRadius: 8,
                    padding: "6px 12px", fontSize: 12,
                    color: dm ? "#c8d4c8" : "#000000", outline: "none",
                    fontFamily: "inherit",
                  }}
                />
              </div>
            </section>

            {/* Grid de conferencias */}
            {cargando ? (
              <div style={{ textAlign: "center", padding: 48, color: dm ? "#8a9e8a" : "#555555", fontSize: 14 }}>
                Cargando conferencias...
              </div>
            ) : Object.keys(agrupadasPorHora).length === 0 ? (
              <div style={{ textAlign: "center", padding: 48, color: dm ? "#8a9e8a" : "#555555", fontSize: 14 }}>
                No hay conferencias para este día con los filtros seleccionados.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {Object.entries(agrupadasPorHora).map(([horario, lista]) => (
                  <div key={horario} className="horario-row" style={{
                    display: "grid",
                    gridTemplateColumns: "130px 1fr",
                    gap: 10, alignItems: "start",
                  }}>
                    {/* Etiqueta horario */}
                    <div className="horario-label" style={{
                      background: dm ? "transparent" : "#ffffff",
                      backdropFilter: "blur(8px)",
                      border: dm ? "1px solid rgba(40,168,90,0.3)" : "1px solid #d1d5db",
                      borderRadius: 16, padding: "16px 8px",
                      textAlign: "center", fontWeight: 700,
                      fontSize: 13, color: dm ? "#c8d4c8" : "#1a1a1a",
                      display: "flex", alignItems: "center",
                      justifyContent: "center", minHeight: 90,
                      alignSelf: "stretch",
                    }}>
                      {horario}
                    </div>

                    {/* Tarjetas */}
                    <div className="tarjetas-group" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      {lista.map(c => (
                        <TarjetaConferencia
                          key={c.id}
                          conferencia={c}
                          expandida={expandida === c.id}
                          dm={dm}
                          onExpand={() => setExpandida(expandida === c.id ? null : c.id)}
                          mostrarRegistrar={true}
                          onRegistrar={() => navigate("/login")}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <footer style={{
        textAlign: "center", fontSize: 12,
        color: dm ? "#8a9e8a" : "#666666", padding: "14px",
        borderTop: "1px solid rgba(255,255,255,0.07)",
      }}>
        Todos los derechos reservados 2026.
      </footer>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fraunces:wght@700&display=swap');
      `}</style>
    </div>
  );
}

// ── Componente tarjeta de conferencia ─────────────────────────────────────────
function TarjetaConferencia({ conferencia: c, expandida, dm, onExpand, mostrarRegistrar, onRegistrar }) {
  const primerConferencista = c.primerConferencistaNombre;
  const fotoUrl = c.primerConferencistaFoto;

  return (
    <div
      onClick={onExpand}
      className="tarjeta-conferencia"
      style={{
        width: expandida ? 660 : 310,
        flex: `0 0 ${expandida ? 660 : 310}px`,
        background: dm ? "rgba(0,0,0,0.0)" : "#fff7ed",
        backdropFilter: "blur(10px)",
        border: dm ? "1px solid rgba(40,168,90,0.3)" : "1px solid #d1d5db",
        borderRadius: 16,
        padding: "14px 16px",
        display: "flex", alignItems: "flex-start", gap: 12,
        cursor: "pointer",
        transition: "all 0.3s cubic-bezier(0.2,0.9,0.4,1.1)",
        boxShadow: expandida ? (dm ? "0 20px 40px rgba(0,0,0,0.28)" : "0 8px 24px rgba(0,0,0,0.10)") : "none",
        minWidth: 0,
      }}
    >
      {/* Avatar */}
      <div style={{
        width: 52, height: 52, borderRadius: "50%",
        background: dm ? "#28a85a" : "#f97316", flexShrink: 0,
        border: "2px solid #28a85a",
        overflow: "hidden",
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

      <div style={{ flex: 1, minWidth: 0, color: dm ? "#c8d4c8" : "#000000" }}>
        <p style={{ fontWeight: 700, fontSize: 14, color: dm ? "#c8d4c8" : "#000000", marginBottom: 2, whiteSpace: expandida ? "normal" : "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {c.nombre}
        </p>
        {primerConferencista && (
          <p style={{ fontSize: 12,  marginBottom: 2 }}>
            {expandida ? "" : c.primerConferencistaNombre }
          </p>
        )}
        <p style={{ fontSize: 12 }}>
          <strong>Ubicación: </strong> {ESCENARIO_LABEL[c.escenario] || c.escenario}
        </p>        

        {/* Detalle expandido */}
        {expandida && (
          <div
            onClick={e => e.stopPropagation()}
            style={{
              fontSize: 12,
              lineHeight: 1.6,
              marginTop: 12, paddingTop: 10, borderTop: dm ? "1px solid rgba(40,168,90,0.2)" : "1px solid #d1d5db"
            }}
          >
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
              <div style={{ marginTop: 12, paddingTop: 10, borderTop: dm ? "1px solid rgba(40,168,90,0.2)" : "1px solid #d1d5db" }}>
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

            <p style={{ marginTop: 10, fontSize: 13, color: "white" }}>
              Inicia sesión para registrarte en esta conferencia.
            </p>            
          </div>
        )}

        {/* Checkbox registrarme */}
        {mostrarRegistrar && (
          <label
            onClick={e => { e.stopPropagation(); onRegistrar?.(); }}
            style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, cursor: "pointer", fontSize: 12 }}
          >
            <input type="checkbox" style={{ accentColor: "#1a9e52", cursor: "pointer" }} readOnly />
            Registrarme
          </label>
        )}
      </div>
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function calcularFecha(fechaInicio, dia) {
  if (!fechaInicio) return null;
  const d = new Date(fechaInicio + "T00:00:00");
  d.setDate(d.getDate() + dia - 1);
  return d.toISOString().split("T")[0];
}

function btnStyle(bg, padding = "8px 16px", fontSize = 13) {
  return {
    background: bg, color: "#fff",
    border: "none", borderRadius: 8,
    padding, fontSize, fontWeight: 600,
    cursor: "pointer", fontFamily: "inherit",
  };
}
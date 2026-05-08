// src/pages/VistaPublica.jsx
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getSemanaActiva, getConferencias } from "../api/semanaService";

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
  const [darkMode, setDarkMode]       = useState(false);
  const [semana, setSemana]           = useState(null);
  const [dias, setDias]               = useState([]);
  const [diaActivo, setDiaActivo]     = useState(null);
  const [conferencias, setConferencias] = useState([]);
  const [cargando, setCargando]       = useState(true);
  const [error, setError]             = useState(null);
  const [expandida, setExpandida]     = useState(null);
  const [carrera, setCarrera]         = useState("");
  const [busqueda, setBusqueda]       = useState("");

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

  const dm = darkMode;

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
        backgroundImage: `url(${FONDO})`,
        backgroundSize: "cover", backgroundPosition: "center",
      }} />
      <div style={{
        position: "fixed", inset: 0, zIndex: -1,
        background: dm ? "rgba(0,0,0,0.62)" : "rgba(0,0,0,0.32)",
        transition: "background 0.3s",
      }} />

      {/* ── TOPBAR ── */}
      <header style={{
        position: "sticky", top: 0, zIndex: 100,
        background: dm ? "rgba(5,15,10,0.97)" : "rgba(10,25,15,0.01)",
        backdropFilter: "blur(10px)",
        padding: "8px 28px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
      }}>
        {/* Botón descargar */}
        <button
          onClick={() => alert("Descarga de PDF próximamente.")}
          style={btnStyle("#2563eb", "8px 16px", 13)}
        >
          ⬇ Descargar agenda
        </button>

        {/* Logo centro */}
        <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)" }}>
          <img src="/img/umb_logo.png" alt="UMB" style={{ height: 44 }}
            onError={e => { e.target.style.display = "none"; }} />
        </div>

        {/* Derecha: iniciar sesión + modo oscuro */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <button
            onClick={() => navigate("/login")}
            style={btnStyle("#2563eb", "8px 18px", 13)}
          >
            Iniciar sesión
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 7, color: "#a8ecc4", fontSize: 12 }}>
            <span>Modo oscuro</span>
            <button onClick={() => setDarkMode(d => !d)} style={{
              width: 36, height: 20, borderRadius: 10,
              background: dm ? "#3ecf76" : "rgba(255,255,255,0.25)",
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
          fontWeight: 700, color: "#fff",
          textShadow: "0 2px 20px rgba(0,0,0,0.55)",
          borderBottom: "3px solid #3ecf76",
          display: "inline-block", paddingBottom: 8,
          letterSpacing: "0.1em",
        }}>
          SEMANA ACADÉMICA
        </h1>
        {semana && (
          <p style={{ color: "rgba(255,255,255,0.75)", fontSize: 13, marginTop: 6 }}>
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
            <section style={{
              background: dm ? "rgba(5,20,10,0.78)" : "rgba(255,255,255,0.14)",
              backdropFilter: "blur(14px)",
              border: "1px solid rgba(255,255,255,0.18)",
              borderRadius: 16,
              padding: "14px 24px",
              marginBottom: 24,
              display: "flex", flexWrap: "wrap",
              alignItems: "center", gap: 20,
            }}>
              <span style={{ fontWeight: 600, fontSize: 14, color: "#fff" }}>Agenda:</span>

              {/* Fechas */}
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>Fechas:</span>
                {dias.map(dia => {
                  const fechaReal = semana ? calcularFecha(semana.fechaInicio, dia) : null;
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
                      {fechaReal ? formatearFecha(fechaReal) : `Día ${dia}`}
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
                  {CARRERAS.map(c => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>

              {/* Búsqueda */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 200 }}>
                <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)", whiteSpace: "nowrap" }}>Buscar:</span>
                <input
                  type="text"
                  value={busqueda}
                  onChange={e => setBusqueda(e.target.value)}
                  placeholder="Nombre de conferencia o conferencista"
                  style={{
                    flex: 1, background: "rgba(255,255,255,0.88)",
                    border: "none", borderRadius: 8,
                    padding: "6px 12px", fontSize: 12,
                    color: "#1e293b", outline: "none",
                    fontFamily: "inherit",
                  }}
                />
              </div>
            </section>

            {/* Grid de conferencias */}
            {cargando ? (
              <div style={{ textAlign: "center", padding: 48, color: "rgba(255,255,255,0.7)", fontSize: 14 }}>
                Cargando conferencias...
              </div>
            ) : Object.keys(agrupadasPorHora).length === 0 ? (
              <div style={{ textAlign: "center", padding: 48, color: "rgba(255,255,255,0.7)", fontSize: 14 }}>
                No hay conferencias para este día con los filtros seleccionados.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {Object.entries(agrupadasPorHora).map(([horario, lista]) => (
                  <div key={horario} style={{
                    display: "grid",
                    gridTemplateColumns: "130px 1fr",
                    gap: 10, alignItems: "start",
                  }}>
                    {/* Etiqueta horario */}
                    <div style={{
                      background: dm ? "rgba(5,20,10,0.78)" : "rgba(255,255,255,0.15)",
                      backdropFilter: "blur(8px)",
                      border: "1px solid rgba(255,255,255,0.18)",
                      borderRadius: 16, padding: "16px 8px",
                      textAlign: "center", fontWeight: 700,
                      fontSize: 13, color: "#fff",
                      display: "flex", alignItems: "center",
                      justifyContent: "center", minHeight: 90,
                      alignSelf: "stretch",
                    }}>
                      {horario}
                    </div>

                    {/* Tarjetas */}
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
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
        color: "rgba(255,255,255,0.6)", padding: "14px",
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
      style={{
        width: expandida ? 660 : 310,
        flex: `0 0 ${expandida ? 660 : 310}px`,
        background: dm ? "rgba(15,40,25,0.82)" : "rgba(160,240,190,0.55)",
        backdropFilter: "blur(10px)",
        border: "1px solid rgba(255,255,255,0.22)",
        borderRadius: 16,
        padding: "14px 16px",
        display: "flex", alignItems: "flex-start", gap: 12,
        cursor: "pointer",
        transition: "all 0.3s cubic-bezier(0.2,0.9,0.4,1.1)",
        boxShadow: expandida ? "0 20px 40px rgba(0,0,0,0.28)" : "0 4px 16px rgba(30,90,50,0.12)",
        minWidth: 0,
      }}
    >
      {/* Avatar */}
      <div style={{
        width: 52, height: 52, borderRadius: "50%",
        background: "#2563eb", flexShrink: 0,
        border: "2px solid #3ecf76",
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

      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontWeight: 700, fontSize: 14, color: dm ? "#e8f5ee" : "#0f1c14", marginBottom: 2, whiteSpace: expandida ? "normal" : "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {c.nombre}
        </p>
        {primerConferencista && (
          <p style={{ fontSize: 12, color: dm ? "#8abda0" : "#2d4a36", marginBottom: 2 }}>
            {primerConferencista}
          </p>
        )}
        <p style={{ fontSize: 11, color: dm ? "#6abf88" : "#1a5c34" }}>
          {ESCENARIO_LABEL[c.escenario] || c.escenario}
        </p>

        {/* Checkbox registrarme */}
        {mostrarRegistrar && (
          <label
            onClick={e => { e.stopPropagation(); onRegistrar?.(); }}
            style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, cursor: "pointer", fontSize: 12, color: dm ? "#8abda0" : "#2d4a36" }}
          >
            <input type="checkbox" style={{ accentColor: "#1a9e52", cursor: "pointer" }} readOnly />
            Registrarme
          </label>
        )}

        {/* Detalle expandido */}
        {expandida && (
          <div
            onClick={e => e.stopPropagation()}
            style={{
              marginTop: 14, paddingTop: 12,
              borderTop: "2px dashed #3ecf76",
              fontSize: 13, color: dm ? "#b5d9c0" : "#2d4a36",
              lineHeight: 1.6,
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

            {/* Perfil y biografía del conferencista */}
            {c.primerConferencistaNombre && (
              <div style={{
                marginTop: 12, paddingTop: 10,
                borderTop: "1px solid rgba(255,255,255,0.2)"
              }}>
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

            {/* Logo de la conferencia */}
            {c.logoUrl && (
              <img
                src={c.logoUrl}
                alt="Logo"
                style={{ maxWidth: 90, marginTop: 12, borderRadius: 6 }}
              />
            )}

            <p style={{ marginTop: 10, fontStyle: "italic", opacity: 0.8, fontSize: 12 }}>
              Inicia sesión para registrarte en esta conferencia.
            </p>
            <button
              onClick={() => { window.location.href = "/login"; }}
              style={{ ...btnStyle("#2563eb", "8px 20px", 12), marginTop: 10 }}
            >
              Iniciar sesión
            </button>
          </div>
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
// src/pages/admin/DashboardAdmin.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getConferencias, eliminarConferencia } from "../../api/conferenciaService";

const FONDO = "/img/fondo_claro.jpg"; // ← tu imagen de fondo

// ─── Utilidad: agrupar conferencias por fecha ────────────────────────────────
function agruparPorFecha(lista) {
  const map = new Map();
  lista.forEach((c) => {
    const key = c.fecha || "Sin fecha";
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(c);
  });
  return map;
}

// ─── Utilidad: obtener días únicos ordenados ──────────────────────────────────
function getDiasUnicos(lista) {
  const dias = [...new Set(lista.map((c) => c.fecha || "Sin fecha"))].sort();
  return dias;
}

export default function DashboardAdmin() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const [conferencias, setConferencias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [diaActivo, setDiaActivo] = useState(null);
  const [expandida, setExpandida] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false); // para móvil
  const [confirmEliminar, setConfirmEliminar] = useState(null);

  // Cargar conferencias del backend
  useEffect(() => {
    const cargar = async () => {
      try {
        setCargando(true);
        const data = await getConferencias();
        setConferencias(data);
        const dias = getDiasUnicos(data);
        if (dias.length > 0) setDiaActivo(dias[0]);
      } catch (e) {
        setError("No se pudieron cargar las conferencias.");
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, []);

  const dias = getDiasUnicos(conferencias);
  const conferenciasFiltradas = diaActivo
    ? conferencias.filter((c) => (c.fecha || "Sin fecha") === diaActivo)
    : conferencias;

  const agrupadas = agruparPorFecha(conferenciasFiltradas);

  const handleEliminar = async (id) => {
    try {
      await eliminarConferencia(id);
      setConferencias((prev) => prev.filter((c) => c.id !== id));
      setExpandida(null);
      setConfirmEliminar(null);
    } catch {
      alert("Error al eliminar la conferencia.");
    }
  };

  const dm = darkMode;

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      position: "relative",
      color: dm ? "#e8f5ee" : "#0f1c14",
    }}>
      {/* Fondo */}
      <div style={{
        position: "fixed", inset: 0, zIndex: -2,
        backgroundImage: `url(${FONDO})`,
        backgroundSize: "cover", backgroundPosition: "center",
      }} />
      <div style={{
        position: "fixed", inset: 0, zIndex: -1,
        background: dm ? "rgba(0,0,0,0.62)" : "rgba(0,0,0,0.35)",
        transition: "background 0.3s",
      }} />

      {/* ── TOPBAR ── */}
      <header style={{
        position: "sticky", top: 0, zIndex: 200,
        background: dm ? "rgba(10,25,15,0.95)" : "rgba(10,25,15,0.01)",
        backdropFilter: "blur(8px)",
        padding: "10px 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
      }}>
        {/* Hamburguesa (solo móvil) */}
        <button
          onClick={() => setSidebarOpen((o) => !o)}
          style={{
            background: "none", border: "none", cursor: "pointer",
            color: "#fff", fontSize: 22, display: "none",
            padding: 4,
          }}
          className="hamburger-btn"
          aria-label="Menú"
        >☰</button>

        {/* Logo */}
        <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)" }}>
          <img src="/logo-umb.png" alt="UMB" style={{ height: 40 }}
            onError={(e) => { e.target.style.display = "none"; }} />
        </div>

        <span style={{ color: "#3ecf76", fontWeight: 700, fontSize: 14 }}>Agenda</span>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            onClick={() => navigate("/admin/conferencias/nueva")}
            style={btnStyle("#2563eb")}
          >
            + Nueva conferencia
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#a8ecc4", fontSize: 12 }}>
            <span>Modo oscuro</span>
            <button onClick={() => setDarkMode(d => !d)} style={{
              width: 36, height: 20, borderRadius: 10,
              background: dm ? "#3ecf76" : "rgba(255,255,255,0.2)",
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

      {/* ── TÍTULO HERO ── */}
      <div style={{ textAlign: "center", padding: "28px 16px 16px" }}>
        <h1 style={{
          fontFamily: "'Fraunces', 'Georgia', serif",
          fontSize: "clamp(1.6rem, 3.5vw, 2.8rem)",
          fontWeight: 700, color: "#fff",
          textShadow: "0 2px 24px rgba(0,0,0,0.5)",
          borderBottom: "3px solid #3ecf76",
          display: "inline-block", paddingBottom: 8,
          letterSpacing: "0.08em",
        }}>
          SEMANA ACADÉMICA
        </h1>
      </div>

      {/* ── LAYOUT PRINCIPAL ── */}
      <div style={{ display: "flex", flex: 1, gap: 0, maxWidth: 1400, margin: "0 auto", width: "100%", padding: "0 0 48px" }}>

        {/* ── SIDEBAR ── */}
        <>
          {/* Overlay móvil */}
          {sidebarOpen && (
            <div onClick={() => setSidebarOpen(false)} style={{
              position: "fixed", inset: 0, zIndex: 149,
              background: "rgba(0,0,0,0.5)",
            }} />
          )}
          <aside style={{
            width: 220,
            flexShrink: 0,
            background: dm ? "rgba(10,25,15,0.92)" : "rgba(255,255,255,0.13)",
            backdropFilter: "blur(14px)",
            borderRight: "1px solid rgba(255,255,255,0.12)",
            display: "flex", flexDirection: "column",
            alignItems: "center",
            padding: "28px 16px 24px",
            gap: 0,
            // Móvil: drawer desde la izquierda
            position: "sticky",
            top: 61,
            height: "calc(100vh - 61px)",
            overflowY: "auto",
          }}
            className="sidebar"
          >
            {/* Avatar */}
            <div style={{
              width: 72, height: 72, borderRadius: "50%",
              background: "#2563eb",
              display: "flex", alignItems: "center", justifyContent: "center",
              marginBottom: 12,
              border: "3px solid #3ecf76",
              overflow: "hidden",
            }}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="#fff">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>

            <p style={{ fontWeight: 600, fontSize: 14, color: dm ? "#e8f5ee" : "#fff", marginBottom: 4, textAlign: "center" }}>
              {usuario?.nombre || "Administrador"}
            </p>
            <p style={{ fontSize: 12, color: dm ? "#8abda0" : "rgba(255,255,255,0.7)", marginBottom: 4, textAlign: "center" }}>
              {usuario?.email || ""}
            </p>
            <p style={{
              fontSize: 11, color: "#3ecf76", fontWeight: 600,
              background: "rgba(62,207,118,0.15)", padding: "2px 10px",
              borderRadius: 20, marginBottom: 24,
            }}>
              {usuario?.rol || "Admin"}
            </p>

            <div style={{ width: "100%", borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: 16, display: "flex", flexDirection: "column", gap: 4 }}>
              <SidebarLink label="Editar un perfil" onClick={() => navigate("/admin/usuarios/editar")} />
              <SidebarLink label="Eliminar un perfil" onClick={() => navigate("/admin/usuarios/eliminar")} />
              <SidebarLink label="Crear una cuenta" onClick={() => navigate("/admin/usuarios/nuevo")} />
            </div>

            <button
              onClick={() => { logout(); navigate("/login"); }}
              style={{ ...btnStyle("#2563eb"), marginTop: "auto", width: "100%", marginTop: 28 }}
            >
              Cerrar sesión
            </button>
          </aside>
        </>

        {/* ── CONTENIDO PRINCIPAL ── */}
        <main style={{ flex: 1, padding: "0 24px", minWidth: 0 }}>

          {/* Filtros por día */}
          <section style={{
            background: dm ? "rgba(10,25,15,0.75)" : "rgba(255,255,255,0.15)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255,255,255,0.2)",
            borderRadius: 16,
            padding: "14px 24px",
            marginBottom: 24,
            display: "flex", flexWrap: "wrap",
            alignItems: "center", gap: 20,
          }}>
            <span style={{ fontWeight: 600, fontSize: 14, color: dm ? "#e8f5ee" : "#fff" }}>
              Agenda:
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <span style={{ fontSize: 13, color: dm ? "#8abda0" : "rgba(255,255,255,0.8)" }}>Fechas:</span>
              {cargando ? (
                <span style={{ color: "rgba(255,255,255,0.6)", fontSize: 13 }}>Cargando...</span>
              ) : dias.length === 0 ? (
                <span style={{ color: "rgba(255,255,255,0.6)", fontSize: 13 }}>Sin conferencias</span>
              ) : (
                dias.map((dia) => (
                  <button
                    key={dia}
                    onClick={() => setDiaActivo(dia)}
                    style={{
                      padding: "6px 16px", borderRadius: 20,
                      border: "2px solid",
                      borderColor: diaActivo === dia ? "#2563eb" : "rgba(255,255,255,0.3)",
                      background: diaActivo === dia ? "#2563eb" : "rgba(255,255,255,0.12)",
                      color: "#fff",
                      fontSize: 13, fontWeight: 600,
                      cursor: "pointer",
                      transition: "all 0.2s",
                      fontFamily: "inherit",
                    }}
                  >
                    {formatearFecha(dia)}
                  </button>
                ))
              )}
            </div>
          </section>

          {/* Lista de conferencias */}
          {cargando ? (
            <div style={{ textAlign: "center", color: "#fff", padding: 48, fontSize: 15, opacity: 0.8 }}>
              Cargando conferencias...
            </div>
          ) : error ? (
            <div style={{ textAlign: "center", color: "#f87171", padding: 48 }}>{error}</div>
          ) : conferenciasFiltradas.length === 0 ? (
            <div style={{ textAlign: "center", color: "rgba(255,255,255,0.7)", padding: 48, fontSize: 14 }}>
              No hay conferencias para este día.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[...agrupadas.entries()].map(([hora, lista]) => (
                <div key={hora} style={{
                  display: "grid",
                  gridTemplateColumns: "130px 1fr",
                  gap: 10, alignItems: "start",
                }}>
                  {/* Etiqueta de hora */}
                  <div style={{
                    background: dm ? "rgba(10,25,15,0.75)" : "rgba(255,255,255,0.15)",
                    backdropFilter: "blur(8px)",
                    border: "1px solid rgba(255,255,255,0.18)",
                    borderRadius: 16,
                    padding: "16px 8px",
                    textAlign: "center",
                    fontWeight: 700, fontSize: 13,
                    color: dm ? "#e8f5ee" : "#fff",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    minHeight: 90, alignSelf: "stretch",
                  }}>
                    {hora}
                  </div>

                  {/* Tarjetas */}
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    {lista.map((c) => (
                      <ConferenciaCard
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

      {/* ── MODAL CONFIRMAR ELIMINAR ── */}
      {confirmEliminar && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 500,
          background: "rgba(0,0,0,0.6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: 16,
        }}>
          <div style={{
            background: dm ? "#0f2a1a" : "#fff",
            borderRadius: 16, padding: "28px 32px",
            maxWidth: 380, width: "100%",
            boxShadow: "0 8px 40px rgba(0,0,0,0.3)",
            textAlign: "center",
          }}>
            <p style={{ fontSize: 18, fontWeight: 600, color: dm ? "#e8f5ee" : "#0f1c14", marginBottom: 8 }}>
              ¿Eliminar conferencia?
            </p>
            <p style={{ fontSize: 14, color: dm ? "#8abda0" : "#4b6b56", marginBottom: 24 }}>
              "<strong>{confirmEliminar.nombre}</strong>" se eliminará permanentemente.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setConfirmEliminar(null)} style={btnStyle("rgba(100,100,100,0.3)")}>
                Cancelar
              </button>
              <button onClick={() => handleEliminar(confirmEliminar.id)} style={btnStyle("#ef4444")}>
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      <footer style={{ textAlign: "center", fontSize: 12, color: "rgba(255,255,255,0.6)", padding: 16 }}>
        Todos los derechos reservados 2026.
      </footer>

      {/* Estilos responsive */}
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

// ─── Tarjeta de conferencia ───────────────────────────────────────────────────
function ConferenciaCard({ conferencia: c, expandida, dm, onExpand, onEditar, onEliminar }) {
  return (
    <div
      onClick={onExpand}
      style={{
        width: expandida ? 660 : 320,
        flex: `0 0 ${expandida ? 660 : 320}px`,
        background: dm ? "rgba(20,50,30,0.78)" : "rgba(160,240,190,0.55)",
        backdropFilter: "blur(10px)",
        border: "1px solid rgba(255,255,255,0.22)",
        borderRadius: 16,
        padding: "14px 16px",
        display: "flex", alignItems: "flex-start", gap: 12,
        cursor: "pointer",
        transition: "all 0.3s cubic-bezier(0.2,0.9,0.4,1.1)",
        boxShadow: expandida ? "0 20px 40px rgba(0,0,0,0.28)" : "0 4px 20px rgba(30,90,50,0.12)",
        minWidth: 0,
        position: "relative",
      }}
    >
      {/* Avatar conferencista */}
      <div style={{
        width: 52, height: 52, borderRadius: "50%",
        background: "#2563eb",
        flexShrink: 0, overflow: "hidden",
        border: "2px solid #3ecf76",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {c.conferencistas?.[0]?.fotografiaUrl ? (
          <img src={c.conferencistas[0].fotografiaUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="#fff">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        )}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontWeight: 700, fontSize: 14, color: dm ? "#e8f5ee" : "#0f1c14", marginBottom: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {c.nombre}
        </p>
        {c.conferencistas?.[0] && (
          <p style={{ fontSize: 12, color: dm ? "#8abda0" : "#4b6b56", marginBottom: 2 }}>
            {c.conferencistas[0].nombre}
          </p>
        )}
        <p style={{ fontSize: 11, color: dm ? "#6abf88" : "#2d4a36" }}>
          📍 {formatarEscenario(c.escenario)}
        </p>

        {/* Detalle expandido */}
        {expandida && (
          <div style={{
            marginTop: 14, paddingTop: 12,
            borderTop: "2px dashed #3ecf76",
            fontSize: 13, color: dm ? "#b5d9c0" : "#2d4a36",
            lineHeight: 1.6,
          }}>
            <p><strong>Horario:</strong> {c.horaInicio} – {c.horaFin}</p>
            {c.descripcion && <p style={{ marginTop: 4 }}><strong>Descripción:</strong> {c.descripcion}</p>}
            {c.tipo && <p style={{ marginTop: 4 }}><strong>Tipo:</strong> {formatarTipo(c.tipo)}</p>}
            <p style={{ marginTop: 4 }}><strong>Cupo:</strong> {c.cupoDisponible} / {c.cupo} disponibles</p>

            {/* Conferencistas */}
            {c.conferencistas?.length > 0 && (
              <div style={{ marginTop: 10 }}>
                <p style={{ fontWeight: 600, marginBottom: 4 }}>Conferencistas:</p>
                {c.conferencistas.map((conf, i) => (
                  <p key={i} style={{ fontSize: 12 }}>• {conf.nombre} — {conf.perfil}</p>
                ))}
              </div>
            )}

            {/* Botones de acción — detener propagación para no colapsar */}
            <div style={{ display: "flex", gap: 8, marginTop: 14 }} onClick={(e) => e.stopPropagation()}>
              <button onClick={onEditar} style={btnStyle("#2563eb", "12px 18px", 12)}>
                ✏️ Editar
              </button>
              <button onClick={onEliminar} style={btnStyle("#ef4444", "12px 18px", 12)}>
                🗑️ Eliminar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Componente de link lateral ───────────────────────────────────────────────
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
        textAlign: "left", padding: "6px 4px",
        transition: "color 0.2s",
        fontFamily: "inherit",
        textDecoration: hover ? "underline" : "none",
      }}
    >
      {label}
    </button>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function btnStyle(bg, padding = "8px 16px", fontSize = 13) {
  return {
    background: bg, color: "#fff",
    border: "none", borderRadius: 8,
    padding, fontSize, fontWeight: 600,
    cursor: "pointer", fontFamily: "inherit",
    transition: "opacity 0.2s",
  };
}

function formatearFecha(fecha) {
  if (!fecha || fecha === "Sin fecha") return fecha;
  try {
    const d = new Date(fecha + "T00:00:00");
    return d.toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });
  } catch { return fecha; }
}

function formatarEscenario(e) {
  const map = { AULA_MAGNA: "Aula magna", SALA_DE_COMPUTO: "Sala de cómputo", ZONA_DE_CULTIVOS: "Zona de cultivos" };
  return map[e] || e || "—";
}

function formatarTipo(t) {
  const map = { INAUGURACION: "Inauguración", TALLER: "Taller", CONFERENCIA: "Conferencia" };
  return map[t] || t || "—";
}

// src/pages/admin/GestionSemanas.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getSemanas, crearSemana, activarSemana,
  desactivarSemana, eliminarSemana, actualizarSemana
} from "../../api/semanaService";
import { subirImagen } from "../../api/uploadService";
import { useAuth } from "../../context/AuthContext";
import Toast from "../../components/Toast";
import { useToast } from "../../components/useToast";

const LOGO_UMB = "/img/umb_logo.png";
const ANIO_INICIO = 2014;
const ANIO_ACTUAL = new Date().getFullYear();

function numeroEdicion(anio) {
  return anio - ANIO_INICIO + 1;
}

function semanasOctubreDiciembre(anio) {
  const resultado = [];
  for (let s = 1; s <= 53; s++) {
    const fechas = calcularFechasSemana(anio, s);
    if (!fechas) continue;
    const fin = new Date(fechas.fin + "T00:00:00");
    const mesFin = fin.getMonth();
    if (mesFin === 11) {
      resultado.push({ semana: s, inicio: fechas.inicio, fin: fechas.fin });
    }
  }
  return resultado.slice(0, 3);
}

function calcularFechasSemana(anio, semana) {
  const simple = new Date(anio, 0, 1 + (semana - 1) * 7);
  const dow = simple.getDay();
  const lunes = new Date(simple);
  lunes.setDate(simple.getDate() - (dow === 0 ? 6 : dow - 1));
  const viernes = new Date(lunes);
  viernes.setDate(lunes.getDate() + 4);
  if (lunes.getFullYear() !== anio && viernes.getFullYear() !== anio) return null;
  return {
    inicio: lunes.toISOString().split("T")[0],
    fin: viernes.toISOString().split("T")[0],
  };
}

function formatearFecha(fechaStr) {
  if (!fechaStr) return "—";
  const d = new Date(fechaStr + "T00:00:00");
  return d.toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });
}

function formatearRangoSemana(inicio, fin) {
  const d1 = new Date(inicio + "T00:00:00");
  const d2 = new Date(fin + "T00:00:00");
  const dia1 = d1.getDate();
  const dia2 = d2.getDate();
  const mes = d2.toLocaleDateString("es-MX", { month: "long" });
  const anio = d2.getFullYear();
  return `${dia1} al ${dia2} de ${mes} de ${anio}`;
}

export default function GestionSemanas() {
  const navigate = useNavigate();

  const [semanas, setSemanas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [aniosRegistrados, setAniosRegistrados] = useState([]);
  const [anio, setAnio] = useState("");
  const [semanaSelec, setSemanaSelec] = useState("");
  const [opcionesSemanas, setOpcionesSemanas] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [exito, setExito] = useState(null);
  const [confirmar, setConfirmar] = useState(null);
  const [editando, setEditando] = useState(null);
  const [editAnio, setEditAnio] = useState("");
  const [editSemanaSelec, setEditSemanaSelec] = useState("");
  const [editOpciones, setEditOpciones] = useState([]);
  const [editEnviando, setEditEnviando] = useState(false);
  const [editError, setEditError] = useState(null);
  const [editLogoEstadoFile, setEditLogoEstadoFile] = useState(null);
  const [editLogoJornadaFile, setEditLogoJornadaFile] = useState(null);
  const [editLogoUesFile, setEditLogoUesFile] = useState(null);
  const [editFrasePie, setEditFrasePie] = useState("");
  const [editLogoEstadoPreview, setEditLogoEstadoPreview] = useState(null);
  const [editLogoJornadaPreview, setEditLogoJornadaPreview] = useState(null);
  const [editLogoUesPreview, setEditLogoUesPreview] = useState(null);
  const [logoEstadoFile, setLogoEstadoFile] = useState(null);
  const [logoJornadaFile, setLogoJornadaFile] = useState(null);
  const [logoUesFile, setLogoUesFile] = useState(null);
  const [frasePie, setFrasePie] = useState("");
  const [logoEstadoPreview, setLogoEstadoPreview] = useState(null);
  const [logoJornadaPreview, setLogoJornadaPreview] = useState(null);
  const [logoUesPreview, setLogoUesPreview] = useState(null);
  const { darkMode: dm, toggleDarkMode } = useAuth();
  const { toastProps, mostrarToast } = useToast();

  const handleLogoFile = (setter, previewSetter) => (e) => {
    const file = e.target.files[0];
    if (file) {
      setter(file);
      previewSetter(URL.createObjectURL(file));
    }
  };

  useEffect(() => { cargarSemanas(); }, []);

  const cargarSemanas = async () => {
    setCargando(true);
    try {
      const data = await getSemanas();
      setSemanas(data);
      setAniosRegistrados(data.map(s => s.anio));
    } catch {
      setErrorMsg("Error al cargar las semanas académicas.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (anio) {
      setOpcionesSemanas(semanasOctubreDiciembre(parseInt(anio)));
      setSemanaSelec("");
    } else {
      setOpcionesSemanas([]);
    }
  }, [anio]);

  useEffect(() => {
    if (editAnio) {
      setEditOpciones(semanasOctubreDiciembre(parseInt(editAnio)));
      setEditSemanaSelec("");
    }
  }, [editAnio]);

  const handleCrear = async () => {
    if (!anio) { setErrorMsg("Selecciona un año."); return; }
    if (!semanaSelec) { setErrorMsg("Selecciona una semana."); return; }

    const [fechaInicio, fechaFin] = semanaSelec.split("|");
    const numEdicion = numeroEdicion(parseInt(anio));

    setErrorMsg(null);
    setEnviando(true);
    try {
      const [urlEstado, urlJornada, urlUes] = await Promise.all([
        logoEstadoFile ? subirImagen(logoEstadoFile, "logos") : Promise.resolve(null),
        logoJornadaFile ? subirImagen(logoJornadaFile, "logos") : Promise.resolve(null),
        logoUesFile ? subirImagen(logoUesFile, "logos") : Promise.resolve(null),
      ]);

      await crearSemana({
        numero: numEdicion,
        anio: parseInt(anio),
        fechaInicio,
        fechaFin,
        logoEstadoUrl: urlEstado,
        logoJornadaUrl: urlJornada,
        logoUesUrl: urlUes,
        frasePie: frasePie || null,
      });

      setExito(`Semana académica ${numEdicion}ª creada exitosamente.`);
      setAnio(""); setSemanaSelec("");
      setLogoEstadoFile(null); setLogoJornadaFile(null); setLogoUesFile(null);
      setLogoEstadoPreview(null); setLogoJornadaPreview(null); setLogoUesPreview(null);
      setFrasePie("");
      await cargarSemanas();
      setTimeout(() => setExito(null), 3000);
    } catch (err) {
      setErrorMsg(err.response?.data?.mensaje || "Error al crear la semana.");
    } finally {
      setEnviando(false);
    }
  };

  const handleAccion = async () => {
    if (!confirmar) return;
    try {
      if (confirmar.tipo === "activar") await activarSemana(confirmar.semana.id);
      if (confirmar.tipo === "desactivar") await desactivarSemana(confirmar.semana.id);
      if (confirmar.tipo === "eliminar") await eliminarSemana(confirmar.semana.id);
      await cargarSemanas();
      setConfirmar(null);
    } catch (err) {
      mostrarToast(err.response?.data?.mensaje || "Error al realizar la operación.", "error");
      setConfirmar(null);
    }
  };

  const abrirEditar = (semana) => {
    setEditando(semana);
    setEditAnio(String(semana.anio));
    setEditError(null);
    setEditFrasePie(semana.frasePie || "");
    setEditLogoEstadoPreview(semana.logoEstadoUrl || null);
    setEditLogoJornadaPreview(semana.logoJornadaUrl || null);
    setEditLogoUesPreview(semana.logoUesUrl || null);
    setEditLogoEstadoFile(null);
    setEditLogoJornadaFile(null);
    setEditLogoUesFile(null);
    const ops = semanasOctubreDiciembre(semana.anio);
    setEditOpciones(ops);
    const opActual = ops.find(o => o.inicio === semana.fechaInicio);
    setEditSemanaSelec(opActual ? `${opActual.inicio}|${opActual.fin}` : "");
  };

  const handleActualizar = async () => {
    if (!editAnio) { setEditError("Selecciona un año."); return; }
    if (!editSemanaSelec) { setEditError("Selecciona una semana."); return; }

    const [fechaInicio, fechaFin] = editSemanaSelec.split("|");
    const numEdicion = numeroEdicion(parseInt(editAnio));

    setEditError(null);
    setEditEnviando(true);
    try {
      const [urlEstado, urlJornada, urlUes] = await Promise.all([
        editLogoEstadoFile ? subirImagen(editLogoEstadoFile, "logos") : Promise.resolve(editando.logoEstadoUrl || null),
        editLogoJornadaFile ? subirImagen(editLogoJornadaFile, "logos") : Promise.resolve(editando.logoJornadaUrl || null),
        editLogoUesFile ? subirImagen(editLogoUesFile, "logos") : Promise.resolve(editando.logoUesUrl || null),
      ]);

      await actualizarSemana(editando.id, {
        numero: numEdicion,
        anio: parseInt(editAnio),
        fechaInicio,
        fechaFin,
        logoEstadoUrl: urlEstado,
        logoJornadaUrl: urlJornada,
        logoUesUrl: urlUes,
        frasePie: editFrasePie || null,
      });

      await cargarSemanas();
      setEditando(null);
    } catch (err) {
      setEditError(err.response?.data?.mensaje || "Error al actualizar.");
    } finally {
      setEditEnviando(false);
    }
  };

  const aniosDisponibles = Array.from(
    { length: ANIO_ACTUAL - ANIO_INICIO + 1 },
    (_, i) => ANIO_INICIO + i
  ).filter(a => !aniosRegistrados.includes(a));

  const aniosParaEditar = (semanaActual) => Array.from(
    { length: ANIO_ACTUAL - ANIO_INICIO + 1 },
    (_, i) => ANIO_INICIO + i
  ).filter(a => !aniosRegistrados.includes(a) || a === semanaActual?.anio);

  const theme = {
    panelBg: dm ? "rgba(0,0,0,0.95)" : "#ffffff",
    text: dm ? "#c8d4c8" : "#000000",
    muted: dm ? "#8a9e8a" : "#666666",
    inputBg: dm ? "#000000" : "#ffffff",
    inputBorder: dm ? "#28a85a" : "#f97316",
    inputText: dm ? "#c8d4c8" : "#000000",
    border: dm ? "rgba(40,168,90,0.7)" : "#f97316",
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", fontFamily: "'DM Sans','Segoe UI',sans-serif", position: "relative" }}>
      <div style={{ position: "fixed", inset: 0, zIndex: -2, background: dm ? "#000000" : "#ffffff", transition: "background 0.3s" }} />

      {/* TOPBAR */}
      <header className="simple-topbar" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 24px", zIndex: 10 }}>
        <img src={LOGO_UMB} alt="UMB" style={{ height: 48 }} onError={e => { e.target.style.display = "none"; }} />
        <h2 style={{ color: dm ? "#c8d4c8" : "#1a1a1a", fontSize: 16, fontWeight: 700, letterSpacing: "0.07em" }}>
          GESTIÓN DE SEMANAS ACADÉMICAS
        </h2>
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: dm ? "#c8d4c8" : "#1a1a1a", fontSize: 13 }}>
          <span className="darkmode-label">Modo oscuro</span>
          <button onClick={toggleDarkMode} style={{ width: 36, height: 20, borderRadius: 10, background: dm ? "#28a85a" : "#f97316", border: "none", cursor: "pointer", position: "relative" }}>
            <span style={{ position: "absolute", top: 3, left: dm ? 19 : 3, width: 14, height: 14, borderRadius: "50%", background: "#fff", transition: "left 0.25s" }} />
          </button>
        </div>
      </header>

      <main className="gestion-main" style={{ flex: 1, display: "flex", gap: 20, padding: "16px 24px 40px", maxWidth: 1200, margin: "0 auto", width: "100%" }}>

        {/* Panel izquierdo: crear */}
        <div className="gestion-panel-crear" style={{ width: 340, flexShrink: 0 }}>
          <div style={{ background: theme.panelBg, backdropFilter: "blur(14px)", borderRadius: 16, padding: 24, border: `1px solid ${theme.border}`, boxShadow: "0 4px 24px rgba(0,0,0,0.15)" }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: theme.text, marginBottom: 20 }}>➕ Nueva semana académica</h3>

            <Campo label="Año:" theme={theme}>
              <select style={inputSt(theme)} value={anio} onChange={e => setAnio(e.target.value)}>
                <option value="">Seleccionar año</option>
                {aniosDisponibles.map(a => (<option key={a} value={a}>{a}</option>))}
              </select>
            </Campo>

            {anio && (
              <div style={{ background: dm ? "rgba(0,0,0,0.0)" : "rgba(40,168,90,0.12)", border: "1px solid rgba(40,168,90,0.3)", borderRadius: 8, padding: "10px 14px", marginBottom: 14 }}>
                <p style={{ fontSize: 12, color: theme.muted, marginBottom: 2 }}>Número de edición</p>
                <p style={{ fontSize: 12, fontWeight: 700, color: "#1a9e52" }}>{numeroEdicion(parseInt(anio))}ª Semana Académica</p>
              </div>
            )}

            <Campo label="Semana de diciembre:" theme={theme}>
              <select style={inputSt(theme)} value={semanaSelec} onChange={e => setSemanaSelec(e.target.value)} disabled={!anio}>
                <option value="">{anio ? "Seleccionar semana" : "Primero selecciona un año"}</option>
                {opcionesSemanas.map(op => (
                  <option key={op.semana} value={`${op.inicio}|${op.fin}`}>{formatearRangoSemana(op.inicio, op.fin)}</option>
                ))}
              </select>
            </Campo>

            {semanaSelec && (() => {
              const [ini, fin] = semanaSelec.split("|");
              return (
                <div style={{ background: dm ? "rgba(0,0,0,0.0)" : "rgba(40,168,90,0.15)", border: "1px solid rgba(40,168,90,0.4)", borderRadius: 10, padding: "12px 14px", marginBottom: 14 }}>
                  <p style={{ fontSize: 12, fontWeight: 700, color: "#1a9e52", marginBottom: 6 }}>Fechas seleccionadas</p>
                  <p style={{ fontSize: 13, color: theme.text }}><strong>Inicio:</strong> {formatearFecha(ini)}</p>
                  <p style={{ fontSize: 13, color: theme.text, marginTop: 4 }}><strong>Fin:</strong> {formatearFecha(fin)}</p>
                </div>
              );
            })()}

            <p style={{ fontSize: 12, color: theme.muted, fontWeight: 600, marginBottom: 8, marginTop: 4 }}>Logos del encabezado:</p>
            <div style={{ display: "flex", gap: 16, marginBottom: 14, flexWrap: "wrap" }}>
              {[
                { label: "Logo Estado", preview: logoEstadoPreview, onChange: handleLogoFile(setLogoEstadoFile, setLogoEstadoPreview) },
                { label: "Logo Jornada", preview: logoJornadaPreview, onChange: handleLogoFile(setLogoJornadaFile, setLogoJornadaPreview) },
                { label: "Logo UES", preview: logoUesPreview, onChange: handleLogoFile(setLogoUesFile, setLogoUesPreview) },
              ].map(({ label, preview, onChange }) => (
                <div key={label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <span style={{ fontSize: 10, color: theme.muted, fontWeight: 600 }}>{label}</span>
                  <label style={{
                    width: 52, height: 52, borderRadius: 8,
                    background: preview ? "transparent" : "rgba(37,99,235,0.3)",
                    border: `2px dashed ${preview ? "#28a85a" : theme.inputBorder}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: "pointer", overflow: "hidden", position: "relative",
                  }}>
                    {preview ? <img src={preview} alt={label} style={{ width: "100%", height: "100%", objectFit: "contain" }} /> : <span style={{ fontSize: 20, color: theme.muted }}>+</span>}
                    <input type="file" accept="image/*" onChange={onChange} style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }} />
                  </label>
                </div>
              ))}
            </div>

            <Campo label="Frase del pie de página:" theme={theme}>
              <input style={inputSt(theme)} type="text" value={frasePie} onChange={e => setFrasePie(e.target.value)} placeholder="Ej: Cultura que inspira, conocimiento que transforma" />
            </Campo>

            {errorMsg && <p style={{ color: "#ef4444", fontSize: 12, background: "rgba(254,226,226,0.9)", padding: "7px 10px", borderRadius: 6, marginBottom: 12 }}>{errorMsg}</p>}
            {exito && <p style={{ color: "#1a9e52", fontSize: 12, background: dm ? "rgba(40,168,90,0.15)" : "#fff7ed", padding: "7px 10px", borderRadius: 6, marginBottom: 12 }}>✅ {exito}</p>}

            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={handleCrear} disabled={enviando || !semanaSelec} style={{ ...btnSt("#2563eb"), flex: 1, opacity: (enviando || !semanaSelec) ? 0.6 : 1 }}>{enviando ? "Creando..." : "Crear"}</button>
              <button onClick={() => navigate("/admin/conferencias")} style={btnSt("#64748b")}>Volver</button>
            </div>
          </div>
        </div>

        {/* Panel derecho: historial */}
        <div style={{ flex: 1 }}>
          <div style={{ background: theme.panelBg, backdropFilter: "blur(14px)", borderRadius: 16, padding: 24, border: `1px solid ${theme.border}`, boxShadow: "0 4px 24px rgba(0,0,0,0.15)" }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: theme.text, marginBottom: 20 }}>Historial de semanas académicas</h3>
            {cargando ? (
              <p style={{ color: theme.muted, textAlign: "center", padding: 32 }}>Cargando...</p>
            ) : semanas.length === 0 ? (
              <p style={{ color: theme.muted, textAlign: "center", padding: 32 }}>No hay semanas registradas aún.</p>
            ) : (
              <>
                {/* Vista Desktop - Tabla horizontal */}
                <div className="desktop-view" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {semanas.map(s => (
                    <FilaSemanaDesktop key={s.id} semana={s} dm={dm} theme={theme}
                      onActivar={() => setConfirmar({ tipo: "activar", semana: s })}
                      onDesactivar={() => setConfirmar({ tipo: "desactivar", semana: s })}
                      onEliminar={() => setConfirmar({ tipo: "eliminar", semana: s })}
                      onEditar={() => abrirEditar(s)}
                    />
                  ))}
                </div>

                {/* Vista Mobile - Tarjetas verticales con todas las opciones */}
                <div className="mobile-view" style={{ display: "none", flexDirection: "column", gap: 12 }}>
                  {semanas.map(s => (
                    <TarjetaSemanaMobile key={s.id} semana={s} dm={dm} theme={theme}
                      onActivar={() => setConfirmar({ tipo: "activar", semana: s })}
                      onDesactivar={() => setConfirmar({ tipo: "desactivar", semana: s })}
                      onEliminar={() => setConfirmar({ tipo: "eliminar", semana: s })}
                      onEditar={() => abrirEditar(s)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Modal confirmar acción */}
      {confirmar && (
        <div style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: dm ? "#000000" : "#fff", borderRadius: 16, padding: "28px 32px", maxWidth: 380, width: "100%", boxShadow: "0 8px 40px rgba(0,0,0,0.3)", textAlign: "center" }}>
            <p style={{ fontSize: 17, fontWeight: 600, color: dm ? "#c8d4c8" : "#000000", marginBottom: 8 }}>
              {confirmar.tipo === "activar" && "¿Activar esta semana?"}
              {confirmar.tipo === "desactivar" && "¿Desactivar esta semana?"}
              {confirmar.tipo === "eliminar" && "¿Eliminar esta semana?"}
            </p>
            <p style={{ fontSize: 14, color: dm ? "#8a9e8a" : "#333333", marginBottom: 6 }}><strong>{confirmar.semana.numero}ª Semana Académica {confirmar.semana.anio}</strong></p>
            <p style={{ fontSize: 12, color: dm ? "#8a9e8a" : "#64748b", marginBottom: 8 }}>{formatearFecha(confirmar.semana.fechaInicio)} – {formatearFecha(confirmar.semana.fechaFin)}</p>
            {confirmar.tipo === "activar" && <p style={{ fontSize: 12, color: "#f59e0b", marginBottom: 16 }}>⚠️ Esto desactivará cualquier otra semana activa.</p>}
            {confirmar.tipo === "eliminar" && <p style={{ fontSize: 12, color: "#ef4444", marginBottom: 16 }}>⚠️ Solo se puede eliminar si no tiene conferencias registradas.</p>}
            <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 8 }}>
              <button onClick={() => setConfirmar(null)} style={btnSt("rgba(100,100,100,0.3)")}>Cancelar</button>
              <button onClick={handleAccion} style={btnSt(confirmar.tipo === "eliminar" ? "#ef4444" : "#2563eb")}>
                {confirmar.tipo === "activar" && "Sí, activar"}
                {confirmar.tipo === "desactivar" && "Sí, desactivar"}
                {confirmar.tipo === "eliminar" && "Sí, eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal editar */}
      {editando && (
        <div style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: dm ? "#000000" : "#fff", borderRadius: 16, padding: "28px 32px", maxWidth: 420, width: "100%", boxShadow: "0 8px 40px rgba(0,0,0,0.3)" }}>
            <p style={{ fontSize: 17, fontWeight: 700, color: dm ? "#c8d4c8" : "#000000", marginBottom: 20, textAlign: "center" }}>✏️ Editar semana académica</p>

            <Campo label="Año:" theme={theme}>
              <select style={inputSt(theme)} value={editAnio} onChange={e => setEditAnio(e.target.value)}>
                {aniosParaEditar(editando).map(a => (<option key={a} value={a}>{a}</option>))}
              </select>
            </Campo>

            {editAnio && (
              <div style={{ background: dm ? "rgba(0,0,0,0.0)" : "rgba(40,168,90,0.12)", border: "1px solid rgba(40,168,90,0.3)", borderRadius: 8, padding: "8px 14px", marginBottom: 14 }}>
                <p style={{ fontSize: 13, color: "#1a9e52", fontWeight: 700 }}>{numeroEdicion(parseInt(editAnio))}ª Semana Académica</p>
              </div>
            )}

            <Campo label="Semana de diciembre:" theme={theme}>
              <select style={inputSt(theme)} value={editSemanaSelec} onChange={e => setEditSemanaSelec(e.target.value)}>
                <option value="">Seleccionar semana</option>
                {editOpciones.map(op => (<option key={op.semana} value={`${op.inicio}|${op.fin}`}>{formatearRangoSemana(op.inicio, op.fin)}</option>))}
              </select>
            </Campo>

            <p style={{ fontSize: 12, color: dm ? "#8a9e8a" : "#000000", fontWeight: 600, marginBottom: 8, marginTop: 4 }}>Logos del encabezado:</p>
            <div style={{ display: "flex", gap: 16, marginBottom: 14, justifyContent: "center", flexWrap: "wrap" }}>
              {[
                { label: "Logo Estado", preview: editLogoEstadoPreview, onChange: handleLogoFile(setEditLogoEstadoFile, setEditLogoEstadoPreview) },
                { label: "Logo Jornada", preview: editLogoJornadaPreview, onChange: handleLogoFile(setEditLogoJornadaFile, setEditLogoJornadaPreview) },
                { label: "Logo UES", preview: editLogoUesPreview, onChange: handleLogoFile(setEditLogoUesFile, setEditLogoUesPreview) },
              ].map(({ label, preview, onChange }) => (
                <div key={label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <span style={{ fontSize: 10, color: dm ? "#8a9e8a" : "#000000", fontWeight: 600 }}>{label}</span>
                  <label style={{
                    width: 60, height: 60, borderRadius: 8,
                    background: preview ? "transparent" : "rgba(37,99,235,0.15)",
                    border: `2px dashed ${preview ? "#28a85a" : "#f97316"}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: "pointer", overflow: "hidden", position: "relative",
                  }}>
                    {preview ? <img src={preview} alt={label} style={{ width: "100%", height: "100%", objectFit: "contain" }} /> : <span style={{ fontSize: 22, color: "#94a3b8" }}>+</span>}
                    <input type="file" accept="image/*" onChange={onChange} style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }} />
                  </label>
                </div>
              ))}
            </div>

            <Campo label="Frase del pie:" theme={theme}>
              <input style={inputSt(theme)} type="text" value={editFrasePie} onChange={e => setEditFrasePie(e.target.value)} placeholder="Ej: Cultura que inspira, conocimiento que transforma" />
            </Campo>

            {editError && <p style={{ color: "#ef4444", fontSize: 12, background: "rgba(254,226,226,0.9)", padding: "7px 10px", borderRadius: 6, marginBottom: 12 }}>{editError}</p>}

            <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 8 }}>
              <button onClick={() => setEditando(null)} style={btnSt("rgba(100,100,100,0.3)")}>Cancelar</button>
              <button onClick={handleActualizar} disabled={editEnviando || !editSemanaSelec} style={{ ...btnSt("#2563eb"), opacity: (editEnviando || !editSemanaSelec) ? 0.6 : 1 }}>{editEnviando ? "Guardando..." : "Guardar cambios"}</button>
            </div>
          </div>
        </div>
      )}

      <footer style={{ textAlign: "center", fontSize: 12, color: dm ? "#8a9e8a" : "#666666", padding: "12px" }}>
        Todos los derechos reservados 2026.
      </footer>
      {toastProps && <Toast {...toastProps} />}

      <style>{`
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
          
          .gestion-main {
            flex-direction: column !important;
            padding: 12px !important;
          }
          
          .gestion-panel-crear {
            width: 100% !important;
          }
        }
      `}</style>
    </div>
  );
}

// ── Fila de semana para Desktop (tabla horizontal) ──
function FilaSemanaDesktop({ semana: s, dm, theme, onActivar, onDesactivar, onEliminar, onEditar }) {
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "auto 1fr auto auto auto",
      gap: 14,
      alignItems: "center",
      background: s.activa ? (dm ? "rgba(0,0,0,0.0)" : "#fff7ed") : (dm ? "rgba(0,0,0,0.0)" : "rgba(200,242,215,0.55)"),
      border: s.activa ? "1.5px solid rgba(40,168,90,0.6)" : `1px solid ${theme.border}`,
      borderRadius: 10,
      padding: "12px 16px",
    }}>
      <span style={{
        fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 20, whiteSpace: "nowrap",
        background: s.activa ? "rgba(26,158,82,0.25)" : "rgba(100,116,139,0.2)",
        color: s.activa ? "#1a9e52" : "#64748b",
        border: `1px solid ${s.activa ? "rgba(26,158,82,0.4)" : "rgba(100,116,139,0.3)"}`,
      }}>
        {s.activa ? "● ACTIVA" : "○ Inactiva"}
      </span>

      <div>
        <p style={{ fontWeight: 700, fontSize: 14, color: theme.text }}>{s.numero}ª Semana Académica · {s.anio}</p>
        <p style={{ fontSize: 12, color: theme.muted, marginTop: 2 }}>{formatearFecha(s.fechaInicio)} – {formatearFecha(s.fechaFin)}</p>
      </div>

      {!s.activa ? (
        <button onClick={onActivar} style={btnSt("#2563eb", "6px 14px", 12)}>▶ Activar</button>
      ) : (
        <button onClick={onDesactivar} style={btnSt("#64748b", "6px 14px", 12)}>⏸ Desactivar</button>
      )}

      <button onClick={onEditar} style={btnSt("#f59e0b", "6px 14px", 12)}>✏️ Editar</button>
      <button onClick={onEliminar} style={btnSt("#ef4444", "6px 14px", 12)}>🗑️ Eliminar</button>
    </div>
  );
}

// ── Tarjeta de semana para Mobile (vertical con todas las opciones) ──
function TarjetaSemanaMobile({ semana: s, dm, theme, onActivar, onDesactivar, onEliminar, onEditar }) {
  return (
    <div style={{
      background: s.activa ? (dm ? "rgba(0,0,0,0.0)" : "#fff7ed") : (dm ? "rgba(0,0,0,0.0)" : "rgba(200,242,215,0.55)"),
      border: s.activa ? "1.5px solid rgba(40,168,90,0.6)" : `1px solid ${theme.border}`,
      borderRadius: 12,
      padding: "14px",
    }}>
      {/* Estado y título */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <span style={{
          fontSize: 11, fontWeight: 700, padding: "3px 12px", borderRadius: 20,
          background: s.activa ? "rgba(26,158,82,0.25)" : "rgba(100,116,139,0.2)",
          color: s.activa ? "#1a9e52" : "#64748b",
          border: `1px solid ${s.activa ? "rgba(26,158,82,0.4)" : "rgba(100,116,139,0.3)"}`,
        }}>
          {s.activa ? "● ACTIVA" : "○ Inactiva"}
        </span>
      </div>

      {/* Información principal */}
      <div style={{ marginBottom: 12 }}>
        <p style={{ fontWeight: 700, fontSize: 15, color: theme.text, marginBottom: 4 }}>{s.numero}ª Semana Académica · {s.anio}</p>
        <p style={{ fontSize: 12, color: theme.muted }}>{formatearFecha(s.fechaInicio)} – {formatearFecha(s.fechaFin)}</p>
      </div>

      {/* Botones de acción en fila (responsive wrap) */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
        {!s.activa ? (
          <button onClick={onActivar} style={{ ...btnSt("#2563eb", "8px 16px", 12), flex: "1 1 auto", minWidth: "100px" }}>▶ Activar</button>
        ) : (
          <button onClick={onDesactivar} style={{ ...btnSt("#64748b", "8px 16px", 12), flex: "1 1 auto", minWidth: "100px" }}>⏸ Desactivar</button>
        )}
        <button onClick={onEditar} style={{ ...btnSt("#f59e0b", "8px 16px", 12), flex: "1 1 auto", minWidth: "100px" }}>✏️ Editar</button>
        <button onClick={onEliminar} style={{ ...btnSt("#ef4444", "8px 16px", 12), flex: "1 1 auto", minWidth: "100px" }}>🗑️ Eliminar</button>
      </div>
    </div>
  );
}

function Campo({ label, children, theme }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontSize: 12, color: theme.muted, marginBottom: 5, fontWeight: 600 }}>{label}</label>
      {children}
    </div>
  );
}

const inputSt = (theme) => ({
  width: "100%", padding: "8px 12px", borderRadius: 8,
  border: `1px solid ${theme.inputBorder}`,
  background: theme.inputBg, color: theme.inputText,
  fontSize: 13, outline: "none", fontFamily: "inherit", boxSizing: "border-box",
});

const btnSt = (bg, padding = "9px 20px", fontSize = 13) => ({
  padding, borderRadius: 8, background: bg,
  color: "#fff", border: "none", fontSize,
  fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
});
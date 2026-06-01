// src/pages/admin/NuevaConferencia.jsx
import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getSemanaActiva, crearConferencia } from "../../api/semanaService";
import { subirImagen } from "../../api/uploadService";
import { useAuth } from "../../context/AuthContext";

const TIPOS = [
  { label: "Inauguración", value: "INAUGURACION" },
  { label: "Taller",       value: "TALLER"       },
  { label: "Conferencia",  value: "CONFERENCIA"  },
];

const ESCENARIOS = [
  { label: "Aula magna",       value: "AULA_MAGNA"       },
  { label: "Sala de cómputo",  value: "SALA_DE_COMPUTO"  },
  { label: "Zona de cultivos", value: "ZONA_DE_CULTIVOS" },
];

const CARRERAS = [
  { label: "Todas las carreras",                      value: "TODAS"     },
  { label: "Ing. en Sistemas Computacionales",         value: "SISTEMAS"  },
  { label: "Ing. en Innovación Agrícola Sustentable",  value: "INNOVACION"},
  { label: "Licenciatura en Contaduría",               value: "CONTADURIA"},
];

const initialForm = {
  dia: "", horaInicio: "", horaFin: "", nombre: "",
  descripcion: "", tipo: "", escenario: "", cupo: "",
  carrera: "TODAS", confNombre: "", confPerfil: "", confBio: "",
};

function formatearFecha(fechaInicio, dia) {
  if (!fechaInicio || !dia) return null;
  const d = new Date(fechaInicio + "T00:00:00");
  d.setDate(d.getDate() + dia - 1);
  return d.toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });
}

const LOGO_UMB = "/img/umb_logo.png";

export default function NuevaConferencia() {
  const navigate = useNavigate();
  const [semana, setSemana]           = useState(null);
  const [semanaError, setSemanaError] = useState(null);
  const [form, setForm]               = useState(initialForm);
  const [photoFile, setPhotoFile]     = useState(null);
  const [photoURL, setPhotoURL]       = useState(null);
  const [logoFile, setLogoFile]       = useState(null);
  const [logoURL, setLogoURL]         = useState(null);
  const [subiendoImg, setSubiendoImg] = useState(false);
  const [enviando, setEnviando]       = useState(false);
  const [errorMsg, setErrorMsg]       = useState(null);
  const [confirmarCancelar, setConfirmarCancelar] = useState(false);

  useEffect(() => {
    getSemanaActiva()
      .then(data => setSemana(data))
      .catch(() => setSemanaError("No hay una semana académica activa. Activa una antes de crear conferencias."));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handlePhoto = useCallback((e) => {
    const file = e.target.files[0];
    if (file) { setPhotoFile(file); setPhotoURL(URL.createObjectURL(file)); }
  }, []);

  const handleLogo = useCallback((e) => {
    const file = e.target.files[0];
    if (file) { setLogoFile(file); setLogoURL(URL.createObjectURL(file)); }
  }, []);

  const handleCancelar = () => navigate("/admin/conferencias");

  const handleCrear = async () => {
    if (!semana)          { setErrorMsg("No hay semana académica activa."); return; }
    if (!form.dia)        { setErrorMsg("El día es requerido."); return; }
    if (!form.nombre)     { setErrorMsg("El nombre es requerido."); return; }
    if (!form.horaInicio || !form.horaFin) { setErrorMsg("Las horas son requeridas."); return; }
    if (!form.tipo)       { setErrorMsg("El tipo es requerido."); return; }
    if (!form.escenario)  { setErrorMsg("El escenario es requerido."); return; }
    if (!form.cupo)       { setErrorMsg("El cupo es requerido."); return; }

    setErrorMsg(null);
    setEnviando(true);
    try {
      // Subir imágenes al backend si el usuario las seleccionó
      setSubiendoImg(true);
      const [fotoUrl, logoUrlFinal] = await Promise.all([
        photoFile ? subirImagen(photoFile, "conferencistas") : Promise.resolve(null),
        logoFile  ? subirImagen(logoFile,  "logos")          : Promise.resolve(null),
      ]);
      setSubiendoImg(false);

      const payload = {
        dia:         parseInt(form.dia),
        horaInicio:  form.horaInicio + ":00",
        horaFin:     form.horaFin    + ":00",
        nombre:      form.nombre,
        descripcion: form.descripcion || null,
        tipo:        form.tipo,
        escenario:   form.escenario,
        cupo:        parseInt(form.cupo),
        carrera:     form.carrera,
        logoUrl:     logoUrlFinal,
        conferencistas: form.confNombre ? [{
          nombre:            form.confNombre,
          perfilProfesional: form.confPerfil || null,
          biografia:         form.confBio    || null,
          fotografiaUrl:     fotoUrl,
          logoUrl:           null,
        }] : [],
      };
      await crearConferencia(semana.id, payload);
      alert(`Conferencia "${form.nombre}" creada exitosamente.`);
      navigate("/admin/conferencias");
    } catch (err) {
      const status = err.response?.status;
      setErrorMsg(
        err.response?.data?.mensaje ||
        (status === 403 ? "No tienes permisos." :
         status === 401 ? "Sesión expirada." :
         "Error al crear. Intenta de nuevo.")
      );
    } finally {
      setEnviando(false);
    }
  };

  const isEmpty = !form.nombre && !form.descripcion && !form.tipo &&
    !form.confNombre && !form.confPerfil && !photoURL && !logoURL;

  const { darkMode: dm, toggleDarkMode } = useAuth();

  const theme = {
    topbar:      dm ? "#111"                    : "#2d2d2d",
    panelBg:     dm ? "rgba(20,60,35,0.82)"     : "rgba(160,240,190,0.60)",
    panelBlur:   "blur(10px)",
    text:        dm ? "#e8f5ee"                 : "#0f1c14",
    muted:       dm ? "#8abda0"                 : "#2d4a36",
    inputBg:     dm ? "#1e293b"                 : "#ffffff",
    inputBorder: dm ? "#334155"                 : "#a8d5b5",
    inputText:   dm ? "#f1f5f9"                 : "#1e293b",
  };

  const opcionesDias = semana
    ? Array.from({ length: semana.duracionDias }, (_, i) => i + 1)
    : [];

  return (
    <div style={{
      display: "flex", flexDirection: "column", minHeight: "100vh",
      fontFamily: "'DM Sans', system-ui, sans-serif",
      backgroundImage: 'url("/img/fondo_claro.jpg")',
      backgroundSize: "cover", backgroundPosition: "center",
      backgroundAttachment: "fixed",
      backgroundColor: dm ? "rgba(0,0,0,0.65)" : "rgba(230,250,235,0.30)",
      backgroundBlendMode: "overlay",
    }}>

      {/* ── TOPBAR ── */}
      <div className="simple-topbar" style={{
        background: theme.topbar, color: "#fff",
        padding: "8px 18px", fontSize: 14, fontWeight: 500,
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        {/* Logo en lugar del botón Volver */}
        <img src={LOGO_UMB} alt="UMB" style={{ height: 36 }}
          onError={e => {
            e.target.style.display = "none";
            e.target.nextSibling.style.display = "inline-block";
          }}
        />
        <span style={{ display: "none", background: "#3ecf76", color: "#fff", fontWeight: 700, fontSize: 13, padding: "3px 10px", borderRadius: 5 }}>UMB</span>

        <span>Nueva Conferencia</span>

        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
          Modo oscuro
          <button onClick={toggleDarkMode} style={{
            width: 36, height: 20, borderRadius: 10,
            background: dm ? "#4ade80" : "#555",
            border: "none", cursor: "pointer", position: "relative", transition: "background 0.2s",
          }}>
            <span style={{ position: "absolute", top: 3, left: dm ? 19 : 3, width: 14, height: 14, borderRadius: "50%", background: "#fff", transition: "left 0.2s" }} />
          </button>
        </div>
      </div>

      {/* Aviso si no hay semana activa */}
      {semanaError && (
        <div style={{ background: "#fef2f2", color: "#ef4444", padding: "10px 24px", fontSize: 13, textAlign: "center" }}>
          ⚠️ {semanaError}
        </div>
      )}

      {/* ── GRID PRINCIPAL ── */}
      <div className="form-row-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, padding: 20, flex: 1 }}>

        {/* Panel previsualización */}
        <div style={{
          background: theme.panelBg, borderRadius: 16, padding: 24,
          backdropFilter: theme.panelBlur, WebkitBackdropFilter: theme.panelBlur,
          border: "1px solid rgba(255,255,255,0.22)",
          boxShadow: "0 4px 24px rgba(30,90,50,0.12)",
        }}>
          <h2 style={{ textAlign: "center", fontSize: 16, fontWeight: 600, color: theme.text, marginBottom: 20, letterSpacing: "0.05em" }}>
            PREVISUALIZACIÓN
          </h2>
          {isEmpty ? (
            <p style={{ color: theme.muted, fontSize: 13, fontStyle: "italic" }}>
              Completa el formulario para ver la previsualización...
            </p>
          ) : (
            <div style={{ fontSize: 13, color: theme.text, lineHeight: 1.6 }}>
              {form.tipo    && <p style={{ fontWeight: 700, fontSize: 14 }}>{TIPOS.find(t => t.value === form.tipo)?.label}</p>}
              {form.nombre  && <p style={{ fontWeight: 600, fontSize: 15, marginTop: 2 }}>{form.nombre}</p>}
              {form.descripcion && <p style={{ color: theme.muted, fontStyle: "italic", marginTop: 2 }}>Descripción: {form.descripcion}</p>}
              {form.dia && semana && (
                <p style={{ color: theme.muted, fontStyle: "italic", marginTop: 2 }}>
                  Fecha: {formatearFecha(semana.fechaInicio, parseInt(form.dia)) || `Día ${form.dia}`}
                </p>
              )}
              {(form.horaInicio || form.horaFin) && (
                <p style={{ color: theme.muted, fontStyle: "italic", marginTop: 2 }}>
                  Horario: {form.horaInicio || "?"} – {form.horaFin || "?"}
                </p>
              )}
              {form.escenario && <p style={{ color: theme.muted, fontStyle: "italic", marginTop: 2 }}>Lugar: {ESCENARIOS.find(e => e.value === form.escenario)?.label}</p>}
              {form.cupo      && <p style={{ color: theme.muted, fontStyle: "italic", marginTop: 2 }}>Cupo: {form.cupo} personas</p>}
              {form.carrera && form.carrera !== "TODAS" && (
                <p style={{ color: theme.muted, fontStyle: "italic", marginTop: 2 }}>Carrera: {CARRERAS.find(c => c.value === form.carrera)?.label}</p>
              )}
              {photoURL && (
                <img src={photoURL} alt="Foto" style={{ width: 70, height: 70, borderRadius: "50%", objectFit: "cover", marginTop: 10, border: "2px solid #3ecf76" }} />
              )}
              {form.confNombre && <p style={{ fontWeight: 600, marginTop: 10 }}>{form.confNombre}</p>}
              {form.confPerfil && <p style={{ color: theme.muted, fontStyle: "italic", marginTop: 2 }}>Perfil: {form.confPerfil}</p>}
              {form.confBio    && <p style={{ color: theme.muted, fontStyle: "italic", marginTop: 2 }}>Biografía: {form.confBio}</p>}
              {logoURL && <img src={logoURL} alt="Logo" style={{ maxWidth: 90, marginTop: 10, borderRadius: 6 }} />}
            </div>
          )}
        </div>

        {/* Panel formulario */}
        <div style={{
          background: theme.panelBg, borderRadius: 16, padding: 24, overflowY: "auto",
          backdropFilter: theme.panelBlur, WebkitBackdropFilter: theme.panelBlur,
          border: "1px solid rgba(255,255,255,0.22)",
          boxShadow: "0 4px 24px rgba(30,90,50,0.12)",
        }}>
          <h2 style={{ textAlign: "center", fontSize: 16, fontWeight: 600, color: theme.text, marginBottom: 16, letterSpacing: "0.05em" }}>
            NUEVA CONFERENCIA
          </h2>

          <SectionLabel label="Datos de la Conferencia" theme={theme} first />

          <FormRow label="Día:" theme={theme}>
            <select style={inputStyle(theme)} name="dia" value={form.dia} onChange={handleChange} disabled={!semana}>
              <option value="">Seleccionar día</option>
              {opcionesDias.map(d => (
                <option key={d} value={d}>
                  Día {d}{semana ? ` — ${formatearFecha(semana.fechaInicio, d)}` : ""}
                </option>
              ))}
            </select>
          </FormRow>

          <FormRow label="Horario:" theme={theme}>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flex: 1 }}>
              <TimeSelect
                name="horaInicio"
                value={form.horaInicio}
                onChange={handleChange}
                minHour={8}
                maxHour={17}
                theme={theme}
              />
              <span style={{ color: theme.text, fontSize: 13 }}>–</span>
              <TimeSelect
                name="horaFin"
                value={form.horaFin}
                onChange={handleChange}
                minHour={8}
                maxHour={18}
                theme={theme}
              />
            </div>
          </FormRow>

          <FormRow label="Nombre:" theme={theme}>
            <input style={inputStyle(theme)} type="text" name="nombre" value={form.nombre} onChange={handleChange} placeholder="Ingrese el nombre de la conferencia" />
          </FormRow>

          <FormRow label="Descripción:" theme={theme} alignTop>
            <textarea style={{ ...inputStyle(theme), height: 60, resize: "none" }} name="descripcion" value={form.descripcion} onChange={handleChange} placeholder="Descripción, materiales, requerimientos..." />
          </FormRow>

          <FormRow label="Tipo:" theme={theme}>
            <select style={inputStyle(theme)} name="tipo" value={form.tipo} onChange={handleChange}>
              <option value="">Seleccionar</option>
              {TIPOS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </FormRow>

          <FormRow label="Escenario:" theme={theme}>
            <select style={inputStyle(theme)} name="escenario" value={form.escenario} onChange={handleChange}>
              <option value="">Seleccionar</option>
              {ESCENARIOS.map(e => <option key={e.value} value={e.value}>{e.label}</option>)}
            </select>
          </FormRow>

          <FormRow label="Cupo:" theme={theme}>
            <input style={inputStyle(theme)} type="number" name="cupo" value={form.cupo} onChange={handleChange} placeholder="Número de lugares disponibles" min="1" />
          </FormRow>

          <FormRow label="Carrera:" theme={theme}>
            <select style={inputStyle(theme)} name="carrera" value={form.carrera} onChange={handleChange}>
              {CARRERAS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </FormRow>

          <SectionLabel label="Datos del Conferencista" theme={theme} />

          <FormRow label="Nombre:" theme={theme}>
            <input style={inputStyle(theme)} type="text" name="confNombre" value={form.confNombre} onChange={handleChange} placeholder="Nombre del conferencista" />
          </FormRow>

          <FormRow label="Perfil:" theme={theme}>
            <input style={inputStyle(theme)} type="text" name="confPerfil" value={form.confPerfil} onChange={handleChange} placeholder="Perfil profesional" />
          </FormRow>

          <FormRow label="Biografía:" theme={theme} alignTop>
            <textarea style={{ ...inputStyle(theme), height: 60, resize: "none" }} name="confBio" value={form.confBio} onChange={handleChange} placeholder="Breve biografía del conferencista" />
          </FormRow>

          {/* Archivos — sin CV */}
          <div style={{ display: "flex", gap: 24, justifyContent: "center", marginTop: 14 }}>
            <FileUpload label="Fotografía" accept="image/*" onChange={handlePhoto} />
            <FileUpload label="Logo"       accept="image/*" onChange={handleLogo}  />
          </div>

          {errorMsg && (
            <p style={{ color: "#ef4444", fontSize: 12, textAlign: "center", background: "rgba(254,226,226,0.9)", padding: "7px 10px", borderRadius: 6, marginTop: 12 }}>
              {errorMsg}
            </p>
          )}

          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 18 }}>
            <button onClick={handleCrear} disabled={enviando || !semana}
              style={{ ...btnStyle("#2563eb"), opacity: (enviando || !semana) ? 0.6 : 1 }}>
              {subiendoImg ? "Subiendo imágenes..." : enviando ? "Creando..." : "Crear"}
            </button>
            <button onClick={() => setConfirmarCancelar(true)} style={btnStyle("#64748b")}>Cancelar</button>
          </div>
        </div>
      </div>

      {/* ── MODAL CONFIRMAR CANCELAR ── */}
      {confirmarCancelar && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 500,
          background: "rgba(0,0,0,0.6)",
          display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
        }}>
          <div style={{
            background: dm ? "#0f2a1a" : "#fff",
            borderRadius: 16, padding: "28px 32px",
            maxWidth: 380, width: "100%",
            boxShadow: "0 8px 40px rgba(0,0,0,0.3)",
            textAlign: "center",
          }}>
            <p style={{ fontSize: 18, fontWeight: 600, color: dm ? "#e8f5ee" : "#0f1c14", marginBottom: 8 }}>
              ¿Cancelar registro?
            </p>
            <p style={{ fontSize: 14, color: dm ? "#8abda0" : "#4b6b56", marginBottom: 24 }}>
              Se perderán todos los datos ingresados.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button
                onClick={() => setConfirmarCancelar(false)}
                style={btnStyle("#64748b")}
              >
                Seguir editando
              </button>
              <button
                onClick={handleCancelar}
                style={btnStyle("#ef4444")}
              >
                Sí, cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      <footer style={{ textAlign: "center", fontSize: 12, color: theme.muted, padding: "10px", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
        Todos los derechos reservados 2026.
      </footer>
    </div>
  );
}

function SectionLabel({ label, theme, first }) {
  return (
    <p style={{ fontSize: 12, fontWeight: 600, color: theme.muted, textAlign: "center", margin: first ? "0 0 10px" : "14px 0 8px", borderTop: first ? "none" : `1px solid rgba(255,255,255,0.25)`, paddingTop: first ? 0 : 12 }}>
      {label}
    </p>
  );
}

function FormRow({ label, children, theme, alignTop }) {
  return (
    <div style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: alignTop ? "flex-start" : "center" }}>
      <span style={{ fontSize: 13, color: theme.text, minWidth: 82, paddingTop: alignTop ? 6 : 0 }}>{label}</span>
      {children}
    </div>
  );
}

function FileUpload({ label, accept, onChange }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <span style={{ fontSize: 11, color: "#2d4a36", fontWeight: 500 }}>{label}:</span>
      <label style={{ width: 40, height: 40, borderRadius: 8, background: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", position: "relative", overflow: "hidden" }}>
        <svg width="18" height="18" fill="none" stroke="#fff" strokeWidth="2" viewBox="0 0 24 24">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
        <input type="file" accept={accept} onChange={onChange} style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }} />
      </label>
    </div>
  );
}

function inputStyle(theme) {
  return {
    flex: 1, padding: "6px 10px",
    border: `1px solid ${theme.inputBorder}`,
    borderRadius: 6, fontSize: 13,
    background: theme.inputBg,
    color: theme.inputText,
    width: "100%", outline: "none",
    fontFamily: "inherit",
  };
}

function btnStyle(bg) {
  return {
    padding: "8px 32px", borderRadius: 8,
    fontSize: 13, fontWeight: 600,
    cursor: "pointer", border: "none",
    background: bg, color: "#fff",
    fontFamily: "inherit",
  };
}

// Componente reutilizable — puedes ponerlo al final del archivo o en un archivo aparte
function TimeSelect({ value, onChange, name, minHour, maxHour, theme }) {
  const hours   = Array.from({ length: maxHour - minHour + 1 }, (_, i) => minHour + i);
  const minutes = [0, 10, 20, 30, 40, 50];

  const [selHour, selMin] = value
    ? value.split(":").map(Number)
    : [minHour, 0];

  const handleHour = (e) => {
    const h = e.target.value;
    const m = String(selMin).padStart(2, "0");
    onChange({ target: { name, value: `${h}:${m}` } });
  };

  const handleMin = (e) => {
    const m = e.target.value;
    const h = String(selHour).padStart(2, "0");
    onChange({ target: { name, value: `${h}:${m}` } });
  };

  return (
    <div style={{ display: "flex", gap: 4, alignItems: "center", flex: 1 }}>
      <select style={inputStyle(theme)} value={String(selHour).padStart(2, "0")} onChange={handleHour}>
        {hours.map(h => (
          <option key={h} value={String(h).padStart(2, "0")}>
            {String(h).padStart(2, "0")}
          </option>
        ))}
      </select>
      <span style={{ color: theme.text, fontWeight: 600 }}>:</span>
      <select style={inputStyle(theme)} value={String(selMin).padStart(2, "0")} onChange={handleMin}>
        {minutes.map(m => (
          <option key={m} value={String(m).padStart(2, "0")}>
            {String(m).padStart(2, "0")}
          </option>
        ))}
      </select>
    </div>
  );
}
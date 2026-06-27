// src/pages/admin/EditarConferencia.jsx
import { useState, useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getSemanaActiva, getConferencia, actualizarConferencia } from "../../api/semanaService";
import { subirImagen } from "../../api/uploadService";
import { useAuth } from "../../context/AuthContext";
import Toast from "../../components/Toast";
import { useToast } from "../../components/useToast";
import { getImageUrl } from "../../api/api"; // ✅ Importar la función

const TIPOS = [
  { label: "Inauguración", value: "INAUGURACION" },
  { label: "Taller",       value: "TALLER"       },
  { label: "Conferencia",  value: "CONFERENCIA"  },
];

const CUPO_POR_ESCENARIO = {
  AULA_MAGNA:       100,
  ZONA_DE_CULTIVOS: 150,
  SALA_DE_COMPUTO:  20,
};

const ESCENARIOS = [
  { label: "Aula magna",       value: "AULA_MAGNA"       },
  { label: "Sala de cómputo",  value: "SALA_DE_COMPUTO"  },
  { label: "Zona de cultivos", value: "ZONA_DE_CULTIVOS" },
];

const CARRERAS = [
  { label: "Todas las carreras",                     value: "TODAS"     },
  { label: "Ing. en Sistemas Computacionales",        value: "SISTEMAS"  },
  { label: "Ing. en Innovación Agrícola Sustentable", value: "INNOVACION"},
  { label: "Licenciatura en Contaduría",              value: "CONTADURIA"},
];

function formatearFecha(fechaInicio, dia) {
  if (!fechaInicio || !dia) return null;
  const d = new Date(fechaInicio + "T00:00:00");
  d.setDate(d.getDate() + dia - 1);
  return d.toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });
}

function recortarHora(hora) {
  if (!hora) return "";
  return hora.slice(0, 5);
}

const LOGO_UMB = "/img/umb_logo.png";

export default function EditarConferencia() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [semana, setSemana]           = useState(null);
  const [cargando, setCargando]       = useState(true);
  const [errorCarga, setErrorCarga]   = useState(null);
  const [form, setForm]               = useState(null);
  const [fotoUrlOriginal, setFotoUrlOriginal] = useState(null);
  const [logoUrlOriginal, setLogoUrlOriginal] = useState(null);
  const [photoFile, setPhotoFile]     = useState(null);
  const [logoFile, setLogoFile]       = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [logoPreview, setLogoPreview]   = useState(null);
  const [enviando, setEnviando]       = useState(false);
  const [subiendoImg, setSubiendoImg] = useState(false);
  const [errorMsg, setErrorMsg]       = useState(null);
  const { darkMode: dm, toggleDarkMode } = useAuth();
  const { toastProps, mostrarToast } = useToast();

  useEffect(() => {
    const cargar = async () => {
      try {
        const [semanaData, confData] = await Promise.all([
          getSemanaActiva(),
          getConferencia(id),
        ]);
        setSemana(semanaData);

        const primerConf = confData.conferencistas?.[0];

        setForm({
          dia:         String(confData.dia || ""),
          horaInicio:  recortarHora(confData.horaInicio),
          horaFin:     recortarHora(confData.horaFin),
          nombre:      confData.nombre      || "",
          descripcion: confData.descripcion || "",
          tipo:        confData.tipo        || "",
          escenario:   confData.escenario   || "",
          cupo:        String(confData.cupo || ""),
          carrera:     confData.carrera     || "TODAS",
          confNombre:  primerConf?.nombre            || "",
          confPerfil:  primerConf?.perfilProfesional || "",
          confBio:     primerConf?.biografia         || "",
        });

        const fotoOrig = primerConf?.fotografiaUrl || null;
        const logoOrig = confData.logoUrl          || null;
        setFotoUrlOriginal(fotoOrig);
        setLogoUrlOriginal(logoOrig);
        
        // ✅ Usar getImageUrl para las previews
        setPhotoPreview(getImageUrl(fotoOrig));
        setLogoPreview(getImageUrl(logoOrig));

      } catch {
        setErrorCarga("No se pudo cargar la conferencia.");
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => {
      const updated = { ...prev, [name]: value };
      if (name === "escenario" && value && CUPO_POR_ESCENARIO[value] !== undefined) {
        updated.cupo = String(CUPO_POR_ESCENARIO[value]);
      }
      return updated;
    });
  };

  const handlePhoto = useCallback((e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  }, []);

  const handleLogo = useCallback((e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  }, []);

  const handleActualizar = async () => {
    if (!form.dia)       { setErrorMsg("El día es requerido."); return; }
    if (!form.nombre)    { setErrorMsg("El nombre es requerido."); return; }
    if (!form.horaInicio || !form.horaFin) { setErrorMsg("Las horas son requeridas."); return; }
    if (!form.tipo)      { setErrorMsg("El tipo es requerido."); return; }
    if (!form.escenario) { setErrorMsg("El escenario es requerido."); return; }
    if (!form.cupo)      { setErrorMsg("El cupo es requerido."); return; }

    const cupoMax = CUPO_POR_ESCENARIO[form.escenario];
    if (cupoMax !== undefined && parseInt(form.cupo) > cupoMax) {
      setErrorMsg(`El escenario seleccionado tiene un máximo de ${cupoMax} personas.`);
      return;
    }
    if (parseInt(form.cupo) < 1) { setErrorMsg("El cupo debe ser al menos 1."); return; }

    setErrorMsg(null);
    setEnviando(true);

    try {
      setSubiendoImg(true);
      const [fotoUrl, logoUrl] = await Promise.all([
        photoFile ? subirImagen(photoFile, "conferencistas") : Promise.resolve(fotoUrlOriginal),
        logoFile  ? subirImagen(logoFile,  "logos")          : Promise.resolve(logoUrlOriginal),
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
        logoUrl:     logoUrl,
        conferencistas: form.confNombre ? [{
          nombre:            form.confNombre,
          perfilProfesional: form.confPerfil || null,
          biografia:         form.confBio    || null,
          fotografiaUrl:     fotoUrl,
          logoUrl:           null,
        }] : [],
      };

      await actualizarConferencia(id, payload);
      mostrarToast(`Conferencia "${form.nombre}" actualizada exitosamente.`, "exito");
      setTimeout(() => navigate("/admin/conferencias"), 1800);
    } catch (err) {
      const status = err.response?.status;
      setErrorMsg(
        err.response?.data?.mensaje ||
        (status === 403 ? "No tienes permisos." :
         status === 401 ? "Sesión expirada." :
         "Error al actualizar. Intenta de nuevo.")
      );
    } finally {
      setEnviando(false);
    }
  };

  if (cargando) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "sans-serif" }}>
      <p>Cargando conferencia...</p>
    </div>
  );

  if (errorCarga) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "sans-serif" }}>
      <p style={{ color: "#ef4444" }}>⚠️ {errorCarga}</p>
    </div>
  );

  const theme = {
    topbar:      dm ? "#111"                : "#f0f2f0",
    panelBg:     dm ? "rgba(0,0,0,0.95)"   : "#ffffff",
    panelBlur:   "blur(10px)",
    text:        dm ? "#c8d4c8"            : "#000000",
    muted:       dm ? "#8a9e8a"            : "#666666",
    inputBg:     dm ? "#000000"            : "#ffffff",
    inputBorder: dm ? "#28a85a"            : "#f97316",
    inputText:   dm ? "#c8d4c8"            : "#000000",
  };

  const opcionesDias = semana
    ? Array.from({ length: semana.duracionDias }, (_, i) => i + 1)
    : [];

  const isEmpty = !form?.nombre && !form?.descripcion && !form?.tipo &&
    !form?.confNombre && !form?.confPerfil && !photoPreview && !logoPreview;

  return (
    <div style={{
      display: "flex", flexDirection: "column", minHeight: "100vh",
      fontFamily: "'DM Sans', system-ui, sans-serif",
      background: dm ? "#000000" : "#f0f2f0",
    }}>
      <div className="simple-topbar" style={{
        background: theme.topbar, color: dm ? "#c8d4c8" : "#1a1a1a",
        padding: "8px 18px", fontSize: 14, fontWeight: 500,
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        <img src={LOGO_UMB} alt="UMB" style={{ height: 36 }}
          onError={e => { e.target.style.display = "none"; e.target.nextSibling.style.display = "inline-block"; }} />
        <span style={{ display: "none", background: "#28a85a", color: "#fff", fontWeight: 700, fontSize: 13, padding: "3px 10px", borderRadius: 5 }}>UMB</span>
        <span>Editar Conferencia</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
          <span className="darkmode-label">Modo oscuro</span>
          <button onClick={toggleDarkMode} style={{
            width: 36, height: 20, borderRadius: 10,
            background: dm ? "#4ade80" : "#555",
            border: "none", cursor: "pointer", position: "relative", transition: "background 0.2s"
          }}>
            <span style={{ position: "absolute", top: 3, left: dm ? 19 : 3, width: 14, height: 14, borderRadius: "50%", background: "#fff", transition: "left 0.2s" }} />
          </button>
        </div>
      </div>

      <div className="form-container" style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 20,
        padding: 20,
        flex: 1,
      }}>
        {/* Formulario - arriba en móvil */}
        <div className="form-panel" style={{
          background: theme.panelBg,
          borderRadius: 16,
          padding: 24,
          overflowY: "auto",
          backdropFilter: theme.panelBlur,
          WebkitBackdropFilter: theme.panelBlur,
          border: dm ? "1px solid rgba(40,168,90,0.3)" : "1px solid #d1d5db",
          boxShadow: "0 4px 24px rgba(30,90,50,0.12)",
        }}>
          <h2 style={{ textAlign: "center", fontSize: 16, fontWeight: 600, color: theme.text, marginBottom: 16, letterSpacing: "0.05em" }}>
            EDITAR CONFERENCIA
          </h2>

          <SectionLabel label="Datos de la Conferencia" theme={theme} first />

          <FormRow label="Día:" theme={theme}>
            <select style={inputStyle(theme)} name="dia" value={form.dia} onChange={handleChange}>
              <option value="">Seleccionar día</option>
              {opcionesDias.map(d => (
                <option key={d} value={d}>Día {d}{semana ? ` — ${formatearFecha(semana.fechaInicio, d)}` : ""}</option>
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
            <input style={inputStyle(theme)} type="text" name="nombre" value={form.nombre} onChange={handleChange} placeholder="Nombre de la conferencia" />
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
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3 }}>
              <input
                style={inputStyle(theme)}
                type="number" name="cupo" value={form.cupo}
                onChange={handleChange}
                min="1"
                max={form.escenario ? CUPO_POR_ESCENARIO[form.escenario] : undefined}
              />
              {form.escenario && (
                <span style={{ fontSize: 11, color: dm ? "#8a9e8a" : "#f97316", fontStyle: "italic" }}>
                  Máx. {CUPO_POR_ESCENARIO[form.escenario]} personas
                </span>
              )}
            </div>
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

          <div style={{ display: "flex", gap: 24, justifyContent: "center", marginTop: 14 }}>
            <FileUploadWithStatus
              label="Fotografía"
              accept="image/*"
              onChange={handlePhoto}
              tieneActual={!!fotoUrlOriginal}
              dm={dm}
            />
            <FileUploadWithStatus
              label="Logo"
              accept="image/*"
              onChange={handleLogo}
              tieneActual={!!logoUrlOriginal}
              dm={dm}
            />
          </div>

          {errorMsg && (
            <p style={{ color: "#ef4444", fontSize: 12, textAlign: "center", background: "rgba(254,226,226,0.9)", padding: "7px 10px", borderRadius: 6, marginTop: 12 }}>
              {errorMsg}
            </p>
          )}

          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 18 }}>
            <button onClick={handleActualizar} disabled={enviando}
              style={{ ...btnStyle(dm ? "#28a85a" : "#f97316"), opacity: enviando ? 0.6 : 1 }}>
              {subiendoImg ? "Subiendo imágenes..." : enviando ? "Actualizando..." : "Actualizar"}
            </button>
            <button onClick={() => navigate("/admin/conferencias")} style={btnStyle("#64748b")}>Cancelar</button>
          </div>
        </div>

        {/* Previsualización - abajo en móvil */}
        <div className="preview-panel" style={{
          background: theme.panelBg,
          borderRadius: 16,
          padding: 24,
          backdropFilter: theme.panelBlur,
          WebkitBackdropFilter: theme.panelBlur,
          border: dm ? "1px solid rgba(40,168,90,0.3)" : "1px solid #d1d5db",
          boxShadow: "0 4px 24px rgba(30,90,50,0.12)",
          height: "fit-content",
        }}>
          <h2 style={{ textAlign: "center", fontSize: 16, fontWeight: 600, color: theme.text, marginBottom: 20, letterSpacing: "0.05em" }}>
            PREVISUALIZACIÓN
          </h2>
          {isEmpty ? (
            <p style={{ color: theme.muted, fontSize: 13, fontStyle: "italic", textAlign: "center" }}>
              Los datos aparecerán aquí...
            </p>
          ) : (
            <div style={{ fontSize: 13, color: theme.text, lineHeight: 1.6 }}>
              {form.tipo && <p style={{ fontWeight: 700, fontSize: 14, color: "#f97316" }}>{TIPOS.find(t => t.value === form.tipo)?.label}</p>}
              {form.nombre && <p style={{ fontWeight: 600, fontSize: 15, marginTop: 2 }}>{form.nombre}</p>}
              {form.descripcion && <p style={{ color: theme.muted, fontStyle: "italic", marginTop: 2 }}>📝 {form.descripcion}</p>}
              {form.dia && semana && (
                <p style={{ color: theme.muted, marginTop: 2 }}>📅 {formatearFecha(semana.fechaInicio, parseInt(form.dia)) || `Día ${form.dia}`}</p>
              )}
              {(form.horaInicio || form.horaFin) && (
                <p style={{ color: theme.muted, marginTop: 2 }}>⏰ {form.horaInicio || "?"} – {form.horaFin || "?"} hrs</p>
              )}
              {form.escenario && <p style={{ color: theme.muted, marginTop: 2 }}>📍 {ESCENARIOS.find(e => e.value === form.escenario)?.label}</p>}
              {form.cupo && <p style={{ color: theme.muted, marginTop: 2 }}>👥 Cupo: {form.cupo} personas</p>}
              {form.carrera && form.carrera !== "TODAS" && (
                <p style={{ color: theme.muted, marginTop: 2 }}>🎓 {CARRERAS.find(c => c.value === form.carrera)?.label}</p>
              )}

              {(photoPreview || form.confNombre) && (
                <div style={{ marginTop: 12, paddingTop: 10, borderTop: dm ? "1px solid rgba(40,168,90,0.2)" : "1px solid #d1d5db" }}>
                  {photoPreview && (
                    <img src={photoPreview} alt="Foto" style={{ width: 60, height: 60, borderRadius: "50%", objectFit: "cover", marginBottom: 8, border: "2px solid #28a85a" }} />
                  )}
                  {form.confNombre && <p style={{ fontWeight: 600 }}>👤 {form.confNombre}</p>}
                  {form.confPerfil && <p style={{ color: theme.muted, fontSize: 12 }}>{form.confPerfil}</p>}
                  {form.confBio && <p style={{ color: theme.muted, fontSize: 12, marginTop: 4 }}>{form.confBio}</p>}
                </div>
              )}
              {logoPreview && (
                <div style={{ marginTop: 10 }}>
                  <img src={logoPreview} alt="Logo" style={{ maxWidth: 80, borderRadius: 6 }} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <footer style={{ textAlign: "center", fontSize: 12, color: theme.muted, padding: "10px", borderTop: dm ? "1px solid rgba(40,168,90,0.15)" : "1px solid #d1d5db" }}>
        Todos los derechos reservados 2026.
      </footer>
      {toastProps && <Toast {...toastProps} />}

      <style>{`
        @media (max-width: 768px) {
          .form-container {
            display: flex !important;
            flex-direction: column !important;
          }
          .form-panel {
            order: 1 !important;
          }
          .preview-panel {
            order: 2 !important;
          }
          .darkmode-label {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}

function SectionLabel({ label, theme, first }) {
  return (
    <p style={{ fontSize: 12, fontWeight: 600, color: theme.muted, textAlign: "center", margin: first ? "0 0 10px" : "14px 0 8px", borderTop: first ? "none" : `1px solid ${theme.inputBorder}30`, paddingTop: first ? 0 : 12 }}>
      {label}
    </p>
  );
}

function FormRow({ label, children, theme, alignTop }) {
  return (
    <div style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: alignTop ? "flex-start" : "center", flexWrap: "wrap" }}>
      <span style={{ fontSize: 13, color: theme.text, minWidth: 82, paddingTop: alignTop ? 6 : 0 }}>{label}</span>
      {children}
    </div>
  );
}

function FileUploadWithStatus({ label, accept, onChange, tieneActual, dm }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <span style={{ fontSize: 11, color: dm ? "#c8d4c8" : "#1a1a1a", fontWeight: 500 }}>{label}:</span>
        {tieneActual && (
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#28a85a", display: "inline-block" }} title="Ya tiene imagen" />
        )}
      </div>
      <label style={{ width: 40, height: 40, borderRadius: 8, background: tieneActual ? "#1a9e52" : "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", position: "relative", overflow: "hidden" }}>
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

function TimeSelect({ value, onChange, name, minHour, maxHour, theme }) {
  const hours = Array.from({ length: maxHour - minHour + 1 }, (_, i) => minHour + i);
  const minutes = [0, 10, 20, 30, 40, 50];

  const [selHour, selMin] = value ? value.split(":").map(Number) : [minHour, 0];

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
          <option key={h} value={String(h).padStart(2, "0")}>{String(h).padStart(2, "0")}</option>
        ))}
      </select>
      <span style={{ color: theme.text, fontWeight: 600 }}>:</span>
      <select style={inputStyle(theme)} value={String(selMin).padStart(2, "0")} onChange={handleMin}>
        {minutes.map(m => (
          <option key={m} value={String(m).padStart(2, "0")}>{String(m).padStart(2, "0")}</option>
        ))}
      </select>
    </div>
  );
}
"use strict";

/* ---------- Estado guardado en el teléfono ---------- */

const CLAVE = "verita.v1";
const CLAVE_CASA = "verita.casaEnCurso";

function estadoVacio() {
  return { version: 1, gym: {}, casa: {}, sesiones: [], primeraGym: null, vistaGym: null, ultimaCopia: null };
}

let E = cargar();

function cargar() {
  try {
    const raw = localStorage.getItem(CLAVE);
    if (raw) return Object.assign(estadoVacio(), JSON.parse(raw));
  } catch (e) { /* datos dañados: se arranca de cero */ }
  return estadoVacio();
}

function guardar() {
  localStorage.setItem(CLAVE, JSON.stringify(E));
}

if (navigator.storage && navigator.storage.persist) navigator.storage.persist();

/* ---------- Utilidades ---------- */

const $ = (sel, el = document) => el.querySelector(sel);
const app = () => document.getElementById("app");

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function hoy() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function diasEntre(a, b) {
  return Math.round((new Date(b + "T12:00") - new Date(a + "T12:00")) / 86400000);
}

function fechaLinda(f) {
  const d = new Date(f + "T12:00");
  return d.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "numeric" });
}

function num(n) {
  return String(n).replace(".", ",");
}

/* ---------- Progresión del gimnasio ---------- */

function estGym(id) {
  const ej = GIMNASIO[id];
  if (!E.gym[id]) E.gym[id] = { peso: ej.pesoInicial, objetivo: ej.rango[0], costo: 0, subio: false, ajuste: "" };
  return E.gym[id];
}

function enTecnica() {
  return !E.primeraGym || diasEntre(E.primeraGym, hoy()) < 14;
}

function textoPeso(id, peso) {
  const eq = EQUIPOS[GIMNASIO[id].equipo];
  if (peso === null || peso === undefined) return null;
  return peso === 0 ? eq.cero : eq.fmt(peso);
}

// Color y consejo de cada ejercicio en la tarjeta del día.
function semaforo(id) {
  const st = estGym(id);
  const ej = GIMNASIO[id];
  if (st.peso === null) return { color: "", texto: "Probá un peso cómodo y anotalo al final" };
  const rango = `rango ${ej.rango[0]}-${ej.rango[1]}`;
  if (enTecnica()) return { color: "", texto: `Semanas de técnica: mantené el peso · ${rango}` };
  if (st.subio) return { color: "verde", texto: `¡Subí hoy! Volvés a ${st.objetivo} repeticiones` };
  if (st.costo >= 3) {
    const bajar = Math.max(0, st.peso - EQUIPOS[ej.equipo].paso);
    return { color: "gris", texto: `Costó 3 veces: considerá bajar a ${textoPeso(id, bajar)}` };
  }
  if (st.costo > 0) return { color: "gris", texto: `Mantené peso y repeticiones · ${rango}` };
  return { color: "ambar", texto: `Sumando repeticiones · ${rango}` };
}

function aplicarGym(id, item) {
  const ej = GIMNASIO[id];
  const st = estGym(id);
  const [min, max] = ej.rango;
  const paso = EQUIPOS[ej.equipo].paso;
  const tecnica = enTecnica();
  st.subio = false;
  if (item.peso !== undefined && item.peso !== null) st.peso = item.peso;
  switch (item.res) {
    case "bien":
      st.costo = 0;
      if (st.objetivo < max) st.objetivo += 1;
      else if (!tecnica) { st.peso += paso; st.objetivo = min; st.subio = true; }
      break;
    case "sobro":
      st.costo = 0;
      if (!tecnica) { st.peso += paso; st.objetivo = min; st.subio = true; }
      else st.objetivo = max;
      break;
    case "costo":
      st.costo += 1;
      break;
    case "cambie":
      st.costo = 0;
      break;
  }
}

function diaSugerido() {
  const ult = [...E.sesiones].reverse().find((s) => s.tipo === "A" || s.tipo === "B");
  return ult && ult.tipo === "A" ? "B" : "A";
}

function registroPendiente() {
  const v = E.vistaGym;
  if (!v || v.fecha >= hoy()) return null;
  const hecho = E.sesiones.some((s) => (s.tipo === "A" || s.tipo === "B") && s.fecha >= v.fecha);
  return hecho ? null : v;
}

/* ---------- Navegación ---------- */

function ir(ruta) {
  if (location.hash === ruta) render();
  else location.hash = ruta;
}

window.addEventListener("hashchange", render);

function render() {
  const partes = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  const [vista, a, b, c] = partes;
  cerrarHoja();
  window.scrollTo(0, 0);
  if (vista !== "sesion-casa") soltarPantalla();
  if (vista === "registro") return vistaRegistro(a, b);
  if (vista === "resumen") return vistaResumen();
  if (vista === "sesion-casa") return vistaSesionCasa();
  if (vista === "historial") return vistaHistorial();
  const tab = vista === "hoy" && ["A", "B", "casa"].includes(a) ? a : (localStorage.getItem(CLAVE_CASA) ? "casa" : diaSugerido());
  vistaHoy(tab);
  if (b === "ej" && c) abrirHoja(tab, c);
}

/* ---------- Vista: Hoy ---------- */

function cabecera(titulo, extra = "") {
  return `<header class="cab"><img src="img/marca.png" alt="" class="marca"><h1>${titulo}</h1>${extra}</header>`;
}

function vistaHoy(tab) {
  const sug = diaSugerido();
  const tabs = ["A", "B", "casa"].map((t) => {
    const nombre = t === "casa" ? "Casa" : `Día ${t}`;
    const marca = t === sug ? " <span class='toca'>toca</span>" : "";
    return `<a class="tab ${t === tab ? "activa" : ""}" href="#/hoy/${t}">${nombre}${marca}</a>`;
  }).join("");

  let avisos = "";
  const pend = registroPendiente();
  if (pend && tab !== "casa") {
    avisos += `<div class="aviso"><p>Te quedó sin registrar el <b>Día ${pend.dia}</b> del ${fechaLinda(pend.fecha)}.</p>
      <div class="fila"><a class="btn chico" href="#/registro/${pend.dia}/${pend.fecha}">Registrar</a>
      <button class="btn chico fantasma" data-accion="nofui">No fui</button></div></div>`;
  }
  if (necesitaCopia()) {
    avisos += `<div class="aviso"><p>Hace más de un mes que no guardás una copia de tu registro.</p>
      <div class="fila"><a class="btn chico" href="#/historial">Guardar copia</a></div></div>`;
  }

  let cuerpo;
  if (tab === "casa") cuerpo = cuerpoCasa();
  else {
    if (tab === sug) { E.vistaGym = { dia: tab, fecha: hoy() }; guardar(); }
    cuerpo = cuerpoGym(tab);
  }

  app().innerHTML = `
    ${cabecera(tab === "casa" ? "Sesión en casa" : "Hoy en el gimnasio", `<a class="icono-btn" href="#/historial" aria-label="Historial">☰</a>`)}
    <nav class="tabs">${tabs}</nav>
    ${avisos}
    ${cuerpo}`;

  app().querySelectorAll("[data-tipo]").forEach((b) => {
    b.onclick = () => { E.casaTipo = b.dataset.tipo; guardar(); render(); };
  });
  const nf = $("[data-accion=nofui]");
  if (nf) nf.onclick = () => { E.vistaGym = null; guardar(); render(); };
  app().querySelectorAll("[data-ej]").forEach((el) => {
    el.onclick = () => ir(`#/hoy/${tab}/ej/${el.dataset.ej}`);
  });
}

function cuerpoGym(d) {
  const dia = DIAS[d];
  const tecnica = enTecnica() && E.primeraGym
    ? `<div class="nota">Semanas de técnica hasta el ${fechaLinda(sumarDias(E.primeraGym, 14))}: mantené los pesos.</div>` : "";
  const pares = dia.pares.map((par, i) => `
    <section class="par">
      <div class="par-tit">Par ${i + 1}</div>
      ${par.map((id) => tarjetaGym(id)).join("")}
    </section>`).join("");
  return `
    <p class="sub">${dia.titulo} · ${dia.subtitulo}</p>
    ${tecnica}
    <div class="paso-fijo"><b>Entrada en calor</b> ${dia.calor}</div>
    ${pares}
    <div class="paso-fijo"><b>Descanso</b> 60 a 90 s después de cada par. Dejá 2 o 3 repeticiones en el tanque.</div>
    <div class="paso-fijo"><b>Cierre</b> ${dia.cierre}</div>
    <a class="btn grande" href="#/registro/${d}">Registrar en la bici</a>`;
}

function sumarDias(f, n) {
  const d = new Date(f + "T12:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function tarjetaGym(id) {
  const ej = GIMNASIO[id];
  const st = estGym(id);
  const sem = semaforo(id);
  const peso = textoPeso(id, st.peso);
  const lado = ej.porLado ? " por lado" : "";
  return `
    <button class="tarjeta" data-ej="${id}">
      <div class="t-arriba">
        <span class="t-nombre">${ej.nombre}</span>
        ${sem.color ? `<span class="punto ${sem.color}"></span>` : ""}
      </div>
      <div class="t-medio">
        <span class="t-series">${ej.series} × <b>${st.objetivo}</b>${lado}</span>
        <span class="t-peso ${peso ? "" : "vacio"}">${peso ?? "Elegí peso"}</span>
      </div>
      <div class="t-consejo ${sem.color}">${sem.texto}</div>
      ${st.ajuste ? `<div class="t-ajuste">Ajuste: ${esc(st.ajuste)}</div>` : ""}
      <div class="t-ocupado">Ocupado: ${ej.reemplazo}</div>
    </button>`;
}

function cuerpoCasa() {
  const enCurso = JSON.parse(localStorage.getItem(CLAVE_CASA) || "null");
  const tipo = enCurso && CASAS[enCurso.tipo] ? enCurso.tipo : tipoCasa();
  const CASA = CASAS[tipo];
  const selector = Object.entries(CASAS).map(([k, r]) =>
    `<button class="opc ${k === tipo ? "elegida" : ""}" data-tipo="${k}" ${enCurso ? "disabled" : ""}>${r.nombre} · ${r.subtitulo}</button>`).join("");
  const pares = CASA.pares.map((par, i) => `
    <section class="par">
      <div class="par-tit">Par ${i + 1}</div>
      ${par.map((id) => tarjetaCasa(id, seriesCasa(CASA, id))).join("")}
    </section>`).join("");
  return `
    <div class="selector">${selector}</div>
    <p class="sub">${CASA.subtitulo} · ${CASA.descripcion}</p>
    <a class="btn grande" href="#/sesion-casa">${enCurso ? "Seguir la sesión" : "Empezar la sesión"}</a>
    <div class="paso-fijo"><b>Entrada en calor</b> ${CASA.calor}</div>
    ${pares}`;
}

function tipoCasa() {
  return CASAS[E.casaTipo] ? E.casaTipo : "corta";
}

function seriesCasa(rut, id) {
  return rut.series[id] ?? rut.seriesPorDefecto ?? CASA_EJ[id].series;
}

function estCasa(id) {
  const ej = CASA_EJ[id];
  if (!E.casa[id]) E.casa[id] = { objetivo: ej.rango[0], etapa: 0 };
  return E.casa[id];
}

function unidad(ej) {
  return ej.segundos ? "s" : "";
}

function tarjetaCasa(id, series) {
  const ej = CASA_EJ[id];
  const st = estCasa(id);
  const lado = ej.porLado ? " por lado" : "";
  return `
    <button class="tarjeta" data-ej="${id}">
      <div class="t-arriba"><span class="t-nombre">${ej.nombre}</span></div>
      <div class="t-medio">
        <span class="t-series">${series} × <b>${st.objetivo}${ej.segundos ? " s" : ""}</b>${lado}</span>
      </div>
      <div class="t-consejo">${ej.equipo} · ${ej.etapas[st.etapa]}</div>
    </button>`;
}

/* ---------- Hoja de detalle de un ejercicio ---------- */

function fotos(img) {
  return `<div class="fotos">
    <img src="ejercicios/${img}/0.jpg" alt="Posición inicial" loading="lazy">
    <img src="ejercicios/${img}/1.jpg" alt="Posición final" loading="lazy">
  </div>`;
}

function abrirHoja(tab, id) {
  const esCasa = tab === "casa";
  const ej = esCasa ? CASA_EJ[id] : GIMNASIO[id];
  if (!ej) return;
  let extra = "";
  if (!esCasa) {
    const st = estGym(id);
    extra = `
      <div class="campo">
        <label>Peso de hoy</label>
        ${stepper("peso", st.peso ?? 0, EQUIPOS[ej.equipo].paso, (v) => textoPeso(id, v))}
      </div>
      <div class="campo">
        <label for="ajuste">Ajuste de la máquina</label>
        <input id="ajuste" type="text" placeholder="Ej: asiento en 4, polea en el agujero 7" value="${esc(st.ajuste)}">
      </div>
      <p class="chico-txt">Si la máquina está ocupada: <b>${ej.reemplazo}</b>.</p>`;
  } else {
    extra = `<p class="chico-txt">${ej.equipo}. Etapa actual: <b>${ej.etapas[estCasa(id).etapa]}</b>.</p>`;
  }
  const hoja = document.createElement("div");
  hoja.className = "hoja-fondo";
  hoja.innerHTML = `
    <div class="hoja" role="dialog" aria-label="${ej.nombre}">
      <div class="hoja-cab"><h2>${ej.nombre}</h2><button class="icono-btn" data-cerrar aria-label="Cerrar">✕</button></div>
      ${fotos(ej.img)}
      <ul class="claves">${ej.claves.map((c) => `<li>${c}</li>`).join("")}</ul>
      ${extra}
    </div>`;
  document.body.appendChild(hoja);
  document.body.classList.add("sin-scroll");
  activarSteppers(hoja, { peso: (v) => textoPeso(id, v) });
  const volver = () => history.back();
  hoja.onclick = (e) => { if (e.target === hoja || e.target.closest("[data-cerrar]")) volver(); };
  hoja.querySelectorAll(".fotos img").forEach((im) => { im.onclick = () => im.classList.toggle("grande"); });
  if (!esCasa) {
    const st = estGym(id);
    hoja.querySelector("[data-stepper=peso]").addEventListener("cambio", (e) => {
      st.peso = e.detail; st.subio = false; guardar();
    });
    $("#ajuste", hoja).addEventListener("input", (e) => { st.ajuste = e.target.value.trim(); guardar(); });
  }
}

function cerrarHoja() {
  document.querySelectorAll(".hoja-fondo").forEach((h) => h.remove());
  document.body.classList.remove("sin-scroll");
}

/* ---------- Stepper (− número +) ---------- */

function stepper(nombre, valor, paso, fmt = (v) => num(v), min = 0) {
  return `<div class="stepper" data-stepper="${nombre}" data-valor="${valor}" data-paso="${paso}" data-min="${min}">
    <button type="button" data-d="-1" aria-label="Menos">−</button>
    <output>${fmt(valor)}</output>
    <button type="button" data-d="1" aria-label="Más">+</button>
  </div>`;
}

function activarSteppers(raiz, fmts = {}) {
  raiz.querySelectorAll(".stepper").forEach((s) => {
    const fmt = fmts[s.dataset.stepper] || s._fmt;
    s.querySelectorAll("button").forEach((b) => {
      b.onclick = () => {
        const paso = parseFloat(s.dataset.paso);
        const min = parseFloat(s.dataset.min);
        let v = Math.max(min, Math.round((parseFloat(s.dataset.valor) + paso * parseInt(b.dataset.d)) * 100) / 100);
        s.dataset.valor = v;
        const out = s.querySelector("output");
        out.textContent = fmt ? fmt(v) : out.dataset.fmt === "kg" ? kg(v) : num(v);
        s.dispatchEvent(new CustomEvent("cambio", { detail: v }));
      };
    });
  });
}

// El formato de los steppers de peso depende del ejercicio: se resuelve aparte.
function activarSteppersPeso(raiz) {
  raiz.querySelectorAll(".stepper[data-ej]").forEach((s) => {
    s._fmt = (v) => textoPeso(s.dataset.ej, v);
  });
  activarSteppers(raiz);
}

/* ---------- Vista: Registro de cierre ---------- */

const RESULTADOS = [
  ["bien", "Todo bien"],
  ["sobro", "Sobró"],
  ["costo", "Costó"],
  ["cambie", "Cambié"],
];

function vistaRegistro(d, fecha) {
  const dia = DIAS[d];
  if (!dia) return ir("#/");
  fecha = fecha || hoy();
  const ids = dia.pares.flat();
  const marcas = {};
  const pesos = {};
  const reemplazos = {};

  const filas = ids.map((id) => {
    const ej = GIMNASIO[id];
    const st = estGym(id);
    const sinPeso = st.peso === null;
    const inicial = st.peso ?? (ej.equipo === "placa" ? 10 : 0);
    pesos[id] = sinPeso ? null : st.peso;
    return `
      <div class="reg" data-id="${id}">
        <div class="reg-tit">${ej.nombre}</div>
        <div class="reg-prev">${sinPeso ? "Primera vez: anotá el peso que usaste" : `Previsto: ${textoPeso(id, st.peso)} · ${ej.series} × ${st.objetivo}`}</div>
        <div class="botones">${RESULTADOS.map(([k, t]) => `<button class="opc" data-res="${k}">${t}</button>`).join("")}</div>
        <div class="cambio ${sinPeso ? "" : "oculto"}">
          <label>Peso que usaste</label>
          <div class="stepper" data-stepper="peso" data-ej="${id}" data-valor="${inicial}" data-paso="${EQUIPOS[ej.equipo].paso}" data-min="0">
            <button type="button" data-d="-1" aria-label="Menos">−</button>
            <output>${textoPeso(id, inicial)}</output>
            <button type="button" data-d="1" aria-label="Más">+</button>
          </div>
          <label class="check"><input type="checkbox" data-reemplazo> Usé el reemplazo: ${ej.reemplazo}</label>
        </div>
        <button class="nohice" data-res="nohice">No lo hice</button>
      </div>`;
  }).join("");

  app().innerHTML = `
    ${cabecera("Registro de cierre", `<a class="icono-btn" href="#/hoy/${d}" aria-label="Cerrar">✕</a>`)}
    <p class="sub">${dia.titulo} · ${fechaLinda(fecha)}</p>
    <p class="chico-txt">Un toque por ejercicio. <b>Sobró</b>: llegaste al tope y te quedaban repeticiones. <b>Costó</b>: no llegaste o terminaste al límite.</p>
    ${filas}
    <button class="btn grande" id="guardar" disabled>Guardar registro</button>`;

  activarSteppersPeso(app());

  app().querySelectorAll(".reg").forEach((fila) => {
    const id = fila.dataset.id;
    const sinPeso = estGym(id).peso === null;
    const cambio = $(".cambio", fila);
    const stp = $(".stepper", fila);
    if (sinPeso) pesos[id] = parseFloat(stp.dataset.valor);
    stp.addEventListener("cambio", (e) => { pesos[id] = e.detail; });
    $("[data-reemplazo]", fila).onchange = (e) => { reemplazos[id] = e.target.checked; };
    fila.querySelectorAll("[data-res]").forEach((b) => {
      b.onclick = () => {
        marcas[id] = b.dataset.res;
        fila.querySelectorAll("[data-res]").forEach((x) => x.classList.toggle("elegida", x === b));
        fila.classList.toggle("salteado", b.dataset.res === "nohice");
        cambio.classList.toggle("oculto", !(sinPeso || b.dataset.res === "cambie"));
        if (b.dataset.res === "cambie" || sinPeso) pesos[id] = parseFloat(stp.dataset.valor);
        $("#guardar").disabled = ids.some((x) => !marcas[x]);
      };
    });
  });

  $("#guardar").onclick = () => {
    const items = ids.map((id) => {
      const st = estGym(id);
      const usaCambio = marcas[id] === "cambie" || st.peso === null;
      return {
        ej: id,
        res: marcas[id],
        peso: usaCambio ? pesos[id] : st.peso,
        objetivo: st.objetivo,
        reemplazo: !!reemplazos[id],
      };
    });
    if (!E.primeraGym) E.primeraGym = fecha;
    // Un ejercicio repetido en el día (no pasa hoy, pero por las dudas) se aplica una sola vez.
    items.forEach((it) => { if (it.res !== "nohice") aplicarGym(it.ej, it); });
    E.sesiones.push({ fecha, tipo: d, items });
    if (E.vistaGym && E.vistaGym.fecha <= fecha) E.vistaGym = null;
    guardar();
    sessionStorage.setItem("verita.resumen", JSON.stringify({ tipo: d, ids }));
    location.replace("#/resumen");
  };
}

function vistaResumen() {
  const r = JSON.parse(sessionStorage.getItem("verita.resumen") || "null");
  if (!r) return ir("#/");
  let filas;
  if (r.tipo === "casa") {
    filas = r.ids.map((id) => {
      const ej = CASA_EJ[id];
      const st = estCasa(id);
      return `<li><span>${ej.nombre}</span><b>${st.objetivo}${unidad(ej)} · ${ej.etapas[st.etapa]}</b></li>`;
    }).join("");
  } else {
    filas = r.ids.map((id) => {
      const ej = GIMNASIO[id];
      const st = estGym(id);
      const sem = semaforo(id);
      return `<li><span>${sem.color ? `<span class="punto ${sem.color}"></span>` : ""}${ej.nombre}</span><b>${textoPeso(id, st.peso) ?? "—"} · ${st.objetivo} reps</b></li>`;
    }).join("");
  }
  app().innerHTML = `
    ${cabecera("¡Listo!")}
    <p class="sub">Guardado. Así queda la próxima vez:</p>
    <ul class="resumen">${filas}</ul>
    <a class="btn grande" href="#/">Volver</a>`;
}

/* ---------- Vista: Sesión guiada en casa ---------- */

let timer = null;
let wakeLock = null;

function armarPasos(CASA) {
  const pasos = [{ tipo: "calor" }];
  CASA.pares.forEach((par, ip) => {
    const vueltas = Math.max(...par.map((id) => seriesCasa(CASA, id)));
    for (let s = 1; s <= vueltas; s++) {
      par.forEach((id) => { if (s <= seriesCasa(CASA, id)) pasos.push({ tipo: "serie", ej: id, serie: s }); });
      const ultimo = ip === CASA.pares.length - 1 && s === vueltas;
      if (!ultimo) pasos.push({ tipo: "descanso", seg: CASA.descanso });
    }
  });
  return pasos;
}

function sesionCasa() {
  const raw = localStorage.getItem(CLAVE_CASA);
  if (raw) {
    const viejo = JSON.parse(raw);
    const r = CASAS[viejo.tipo];
    if (r && viejo.rutina === r.version) return viejo;
  }
  const tipo = tipoCasa();
  const s = { fecha: hoy(), paso: 0, hechas: {}, tipo, rutina: CASAS[tipo].version };
  localStorage.setItem(CLAVE_CASA, JSON.stringify(s));
  return s;
}

function guardarSesionCasa(s) {
  localStorage.setItem(CLAVE_CASA, JSON.stringify(s));
}

async function mantenerPantalla() {
  try {
    if ("wakeLock" in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener("release", () => { wakeLock = null; });
    }
  } catch (e) { /* sin permiso: no pasa nada */ }
}

function soltarPantalla() {
  if (timer) { clearInterval(timer); timer = null; }
  if (wakeLock) { wakeLock.release(); wakeLock = null; }
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && location.hash.startsWith("#/sesion-casa")) mantenerPantalla();
});

function vistaSesionCasa() {
  const s = sesionCasa();
  const CASA = CASAS[s.tipo];
  const pasos = armarPasos(CASA);
  mantenerPantalla();
  if (timer) { clearInterval(timer); timer = null; }

  if (s.paso >= pasos.length) return terminarCasa(s, CASA);
  const p = pasos[s.paso];
  const progreso = Math.round((s.paso / pasos.length) * 100);
  const barra = `<div class="progreso"><div style="width:${progreso}%"></div></div>`;
  const cab = cabecera("Sesión en casa", `<button class="icono-btn" id="salir" aria-label="Salir">✕</button>`);

  const avanzar = () => { s.paso += 1; guardarSesionCasa(s); vistaSesionCasa(); window.scrollTo(0, 0); };
  const retroceder = () => { if (s.paso > 0) { s.paso -= 1; guardarSesionCasa(s); vistaSesionCasa(); } };

  if (p.tipo === "calor") {
    app().innerHTML = `${cab}${barra}
      <div class="paso-casa">
        <p class="sub">Entrada en calor · ${CASA.minCalor} min</p>
        <p class="grande-txt">${CASA.calor}</p>
        <button class="btn grande" id="sig">Empezar</button>
      </div>`;
  } else if (p.tipo === "serie") {
    const ej = CASA_EJ[p.ej];
    const st = estCasa(p.ej);
    const clave = `${p.ej}-${p.serie}`;
    const valor = s.hechas[clave] ?? st.objetivo;
    const lado = ej.porLado ? " por lado" : "";
    app().innerHTML = `${cab}${barra}
      <div class="paso-casa">
        <p class="sub">Serie ${p.serie} de ${seriesCasa(CASA, p.ej)} · ${ej.equipo}</p>
        <h2 class="ej-tit">${ej.nombre}</h2>
        ${fotos(ej.img)}
        <ul class="claves">${ej.claves.map((c) => `<li>${c}</li>`).join("")}</ul>
        <p class="objetivo">Objetivo: ${st.objetivo}${ej.segundos ? " segundos" : " repeticiones"}${lado}${st.etapa ? ` · ${ej.etapas[st.etapa]}` : ""}</p>
        ${ej.segundos ? relojSerie() : ""}
        <div id="anotar" class="${ej.segundos ? "oculto" : ""}">
          ${ej.segundos ? `<p class="chico-txt centro">Segundos que aguantaste${lado}</p>` : ""}
          ${stepper("reps", valor, ej.segundos ? 5 : 1, (v) => `${v}${unidad(ej)}`)}
          <button class="btn grande" id="sig">Hecho</button>
        </div>
        <button class="btn fantasma" id="atras">Atrás</button>
      </div>`;
    activarSteppers(app(), { reps: (v) => `${v}${unidad(ej)}` });
    $(".stepper").addEventListener("cambio", (e) => { s.hechas[clave] = e.detail; guardarSesionCasa(s); });
    app().querySelectorAll(".fotos img").forEach((im) => { im.onclick = () => im.classList.toggle("grande"); });
    $("#sig").onclick = () => { s.hechas[clave] = parseFloat($(".stepper").dataset.valor); avanzar(); };
    if (ej.segundos) activarRelojSerie(ej, st.objetivo, (seg, completo) => {
      const stp = $(".stepper");
      stp.dataset.valor = seg;
      stp.querySelector("output").textContent = `${seg}s`;
      s.hechas[clave] = seg;
      guardarSesionCasa(s);
      $("#anotar").classList.remove("oculto");
      if (completo) setTimeout(() => { if (location.hash.startsWith("#/sesion-casa") && $("#anotar")) avanzar(); }, 1500);
    });
  } else {
    const sig = pasos.slice(s.paso + 1).find((x) => x.tipo === "serie");
    const sigTxt = sig ? `${CASA_EJ[sig.ej].nombre}, serie ${sig.serie}` : "";
    if (!s.finDescanso) { s.inicioDescanso = Date.now(); s.finDescanso = s.inicioDescanso + p.seg * 1000; guardarSesionCasa(s); }
    const R = 88, C = 2 * Math.PI * R;
    app().innerHTML = `${cab}${barra}
      <div class="paso-casa centro">
        <p class="sub">Descanso</p>
        <div class="reloj-caja">
          <svg class="reloj" viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="${R}" class="pista"/>
            <circle cx="100" cy="100" r="${R}" class="arco" stroke-dasharray="${C}" stroke-dashoffset="0" transform="rotate(-90 100 100)"/>
          </svg>
          <div class="reloj-num" id="num"></div>
        </div>
        <p class="chico-txt">Sigue: <b>${sigTxt}</b></p>
        <div class="fila">
          <button class="btn chico fantasma" id="mas">+15 s</button>
          <button class="btn chico" id="sig">Saltar</button>
        </div>
      </div>`;
    const arco = $(".arco");
    const salirDescanso = () => { delete s.finDescanso; delete s.inicioDescanso; avanzar(); };
    const tick = () => {
      const resta = Math.max(0, s.finDescanso - Date.now());
      const seg = Math.ceil(resta / 1000);
      $("#num").textContent = `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, "0")}`;
      arco.setAttribute("stroke-dashoffset", String(C * (1 - resta / (s.finDescanso - s.inicioDescanso))));
      if (resta <= 0) { clearInterval(timer); timer = null; avisar(); salirDescanso(); }
    };
    $("#mas").onclick = () => { s.finDescanso += 15000; guardarSesionCasa(s); tick(); };
    $("#sig").onclick = salirDescanso;
    tick();
    timer = setInterval(tick, 250);
  }

  const sigBtn = $("#sig");
  if (sigBtn && !sigBtn.onclick) sigBtn.onclick = avanzar;
  const at = $("#atras");
  if (at) at.onclick = retroceder;
  $("#salir").onclick = () => {
    const b = $("#salir");
    if (b.dataset.confirmar) { soltarPantalla(); ir("#/hoy/casa"); }
    else { b.dataset.confirmar = "1"; b.textContent = "¿Salir?"; b.classList.add("confirmar"); setTimeout(() => { b.textContent = "✕"; delete b.dataset.confirmar; b.classList.remove("confirmar"); }, 3000); }
  };
}

const PREPARACION = 5;

function relojSerie() {
  const R = 88, C = 2 * Math.PI * R;
  return `
    <div class="reloj-caja">
      <svg class="reloj" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="${R}" class="pista"/>
        <circle cx="100" cy="100" r="${R}" class="arco" stroke-dasharray="${C}" stroke-dashoffset="0" transform="rotate(-90 100 100)"/>
      </svg>
      <div class="reloj-num"><span id="num"></span><small id="fase"></small></div>
    </div>
    <button class="btn grande" id="iniciar">Empezar</button>
    <button class="btn fantasma oculto" id="parar">Paré antes</button>`;
}

// Cuenta regresiva: preparación y después el tiempo a aguantar (dos veces si es por lado).
function activarRelojSerie(ej, objetivo, alTerminar) {
  const C = 2 * Math.PI * 88;
  const fases = [
    { txt: "Preparate", seg: PREPARACION, prep: true },
    { txt: ej.porLado ? "Lado 1" : "¡Aguantá!", seg: objetivo },
  ];
  if (ej.porLado) fases.push({ txt: "Cambiá de lado", seg: PREPARACION, prep: true }, { txt: "Lado 2", seg: objetivo });
  const arco = $(".arco");
  const mostrar = (resta, f) => {
    const seg = Math.ceil(resta / 1000);
    $("#num").textContent = `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, "0")}`;
    $("#fase").textContent = f.txt;
    arco.classList.toggle("prep", !!f.prep);
    arco.setAttribute("stroke-dashoffset", String(C * (1 - resta / (f.seg * 1000))));
  };
  mostrar(objetivo * 1000, { txt: "Listo para empezar", seg: objetivo });
  let i = 0, fin = 0, inicioFase = 0, ultimoBip = null, aguantado = [];
  const empezarFase = () => {
    inicioFase = Date.now();
    fin = inicioFase + fases[i].seg * 1000;
    ultimoBip = null;
    if (i > 0) bip(fases[i].prep ? 660 : 1320, 0.25);
  };
  const terminar = (completo, seg) => {
    clearInterval(timer); timer = null;
    $("#parar").classList.add("oculto");
    $("#fase").textContent = completo ? "¡Listo!" : "Parado";
    if (completo) avisar();
    alTerminar(seg, completo);
  };
  const tick = () => {
    const f = fases[i];
    const resta = Math.max(0, fin - Date.now());
    mostrar(resta, f);
    const seg = Math.ceil(resta / 1000);
    if (seg <= 3 && seg > 0 && seg !== ultimoBip) { ultimoBip = seg; bip(880, 0.12); }
    if (resta <= 0) {
      if (!f.prep) aguantado.push(f.seg);
      i += 1;
      if (i >= fases.length) return terminar(true, objetivo);
      empezarFase();
    }
  };
  $("#iniciar").onclick = () => {
    $("#iniciar").classList.add("oculto");
    $("#parar").classList.remove("oculto");
    i = 0; aguantado = [];
    empezarFase();
    tick();
    timer = setInterval(tick, 200);
  };
  $("#parar").onclick = () => {
    const f = fases[i];
    if (!f.prep) aguantado.push(Math.floor((Date.now() - inicioFase) / 1000));
    const hecho = aguantado.length ? Math.min(...aguantado) : 0;
    terminar(false, hecho);
  };
}

function bip(frec, dur) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.frequency.value = frec;
    g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.5, audioCtx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + dur + 0.02);
  } catch (e) { /* sin sonido */ }
  if (navigator.vibrate) navigator.vibrate(80);
}

let audioCtx = null;
function avisar() {
  if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.25, 0.5].forEach((t, i) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.frequency.value = i === 2 ? 1320 : 880;
      g.gain.setValueAtTime(0.0001, audioCtx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.5, audioCtx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + t + 0.2);
      o.connect(g).connect(audioCtx.destination);
      o.start(audioCtx.currentTime + t);
      o.stop(audioCtx.currentTime + t + 0.22);
    });
  } catch (e) { /* sin sonido */ }
}

// El audio en Android solo arranca después de un toque: se "despierta" con el primero.
document.addEventListener("pointerdown", () => {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* nada */ }
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
}, { passive: true });

function terminarCasa(s, CASA) {
  const ids = CASA.pares.flat();
  const items = ids.map((id) => {
    const ej = CASA_EJ[id];
    const series = [];
    for (let n = 1; n <= seriesCasa(CASA, id); n++) series.push(s.hechas[`${id}-${n}`] ?? null);
    return { ej: id, series, objetivo: estCasa(id).objetivo, etapa: estCasa(id).etapa };
  });
  items.forEach((it) => {
    const ej = CASA_EJ[it.ej];
    const st = estCasa(it.ej);
    const hechas = it.series.filter((x) => x !== null);
    if (!hechas.length || hechas.length < it.series.length) return;
    const minimo = Math.min(...hechas);
    const paso = ej.segundos ? 5 : 1;
    if (minimo >= ej.rango[1]) {
      if (st.etapa < ej.etapas.length - 1) { st.etapa += 1; st.objetivo = ej.rango[0]; }
      else st.objetivo = ej.rango[1];
    } else if (minimo >= st.objetivo) {
      st.objetivo = Math.min(ej.rango[1], st.objetivo + paso);
    }
  });
  E.sesiones.push({ fecha: s.fecha, tipo: "casa", variante: s.tipo, items });
  guardar();
  localStorage.removeItem(CLAVE_CASA);
  soltarPantalla();
  sessionStorage.setItem("verita.resumen", JSON.stringify({ tipo: "casa", ids }));
  location.replace("#/resumen");
}

/* ---------- Vista: Historial y copia ---------- */

function necesitaCopia() {
  if (!E.sesiones.length) return false;
  const ref = E.ultimaCopia || E.sesiones[0].fecha;
  return diasEntre(ref, hoy()) > 30;
}

const NOMBRE_RES = { bien: "Todo bien", sobro: "Sobró", costo: "Costó", cambie: "Cambié", nohice: "No lo hice" };

function vistaHistorial() {
  const lista = [...E.sesiones].reverse().map((s) => {
    const titulo = s.tipo === "casa" ? (s.variante === "completa" ? "Casa completa" : "Casa") : `Gimnasio · Día ${s.tipo}`;
    const det = s.items.map((it) => {
      if (s.tipo === "casa") {
        const ej = CASA_EJ[it.ej];
        return `<li><span>${ej ? ej.nombre : it.ej}</span><b>${it.series.map((x) => x ?? "–").join(" · ")}</b></li>`;
      }
      const ej = GIMNASIO[it.ej];
      const peso = it.peso === null || it.peso === undefined ? "" : `${textoPeso(it.ej, it.peso)} · `;
      return `<li><span>${ej ? ej.nombre : it.ej}${it.reemplazo ? " (reemplazo)" : ""}</span><b>${peso}${NOMBRE_RES[it.res] || ""}</b></li>`;
    }).join("");
    return `<details class="ses"><summary><span>${fechaLinda(s.fecha)}</span><b>${titulo}</b></summary><ul class="resumen">${det}</ul></details>`;
  }).join("");

  app().innerHTML = `
    ${cabecera("Historial", `<a class="icono-btn" href="#/" aria-label="Cerrar">✕</a>`)}
    ${lista || `<p class="chico-txt">Todavía no hay sesiones registradas.</p>`}
    <section class="copia">
      <h2>Copia de seguridad</h2>
      <p class="chico-txt">Tu registro vive solo en este teléfono. Guardá una copia una vez por mes (por ejemplo en Google Drive) por si cambiás de celular o se borran los datos del navegador.
      ${E.ultimaCopia ? `Última copia: ${fechaLinda(E.ultimaCopia)}.` : ""}</p>
      <button class="btn grande" id="exportar">Guardar copia</button>
      <label class="btn fantasma" for="importar">Restaurar una copia</label>
      <input type="file" id="importar" accept="application/json,.json" hidden>
      <p class="chico-txt" id="msg"></p>
    </section>
    <p class="creditos">Fotos de ejercicios: <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noopener">Free Exercise DB</a> (dominio público).</p>`;

  $("#exportar").onclick = exportar;
  $("#importar").onchange = (e) => importar(e.target.files[0]);
}

async function exportar() {
  E.ultimaCopia = hoy();
  guardar();
  const nombre = `verita-copia-${hoy()}.json`;
  const blob = new Blob([JSON.stringify(E, null, 1)], { type: "application/json" });
  const archivo = new File([blob], nombre, { type: "application/json" });
  try {
    if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
      await navigator.share({ files: [archivo], title: "Copia de Verita" });
      $("#msg").textContent = "Copia lista.";
      return;
    }
  } catch (e) {
    if (e.name === "AbortError") return;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  $("#msg").textContent = "Copia descargada en la carpeta de descargas.";
}

function importar(file) {
  if (!file) return;
  const lector = new FileReader();
  lector.onload = () => {
    try {
      const datos = JSON.parse(lector.result);
      if (!datos || datos.version !== 1 || !Array.isArray(datos.sesiones)) throw new Error("formato");
      const msg = $("#msg");
      msg.innerHTML = `Esta copia tiene ${datos.sesiones.length} sesiones y reemplaza lo que hay ahora. <button class="btn chico" id="confirmar">Restaurar</button>`;
      $("#confirmar").onclick = () => {
        E = Object.assign(estadoVacio(), datos);
        guardar();
        msg.textContent = "Copia restaurada.";
        setTimeout(() => ir("#/"), 800);
      };
    } catch (e) {
      $("#msg").textContent = "Ese archivo no es una copia de Verita.";
    }
  };
  lector.readAsText(file);
}

/* ---------- Arranque ---------- */

if ("serviceWorker" in navigator) {
  // Cuando llega una versión nueva de la app, la pantalla se recarga sola una vez.
  const habiaVersion = !!navigator.serviceWorker.controller;
  let recargada = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!habiaVersion || recargada || location.hash.startsWith("#/sesion-casa")) return;
    recargada = true;
    location.reload();
  });
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").then((reg) => {
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") reg.update();
      });
    });
  });
}

render();

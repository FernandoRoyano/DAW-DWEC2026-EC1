"use strict";

// Referencias al DOM.
const form = document.getElementById("inscripcion");
const pasos = document.querySelectorAll(".paso");
const controles = form.querySelectorAll("input, select, textarea");
const btnAnterior = document.getElementById("anterior");
const btnSiguiente = document.getElementById("siguiente");
const btnEnviar = document.getElementById("enviar");
const revision = document.getElementById("revision");
const estado = document.getElementById("estado");
const resumenErrores = document.getElementById("resumen-errores");
const almacenamiento = document.getElementById("almacenamiento");
let pasoActual = 1;

// Datos de partida para los desplegables dependientes.
const ACTIVIDADES = {
    norte: ["Natación", "Yoga", "Pilates"],
    sur: ["Pádel", "Tenis", "Baloncesto"],
    este: ["Atletismo", "Ciclismo", "Gimnasia"]
};

const TELEFONO = /^[6789]\d{8}$/;
const POSTAL = /^\d{5}$/;
const MAX_BYTES = 1024 * 1024;
const TIPOS = ["application/pdf", "image/png"];
const campos = form.elements;
const quitar = document.getElementById("quitar");
let enviando = false;

// BLOQUE 1. Navegación.
function mostrarPaso() {
    pasos.forEach(function (paso) {
        const numero = Number(paso.dataset.paso);
        paso.hidden = numero !== pasoActual;
        const indicador = document.getElementById("indicador-" + numero);
        if (paso.hidden) indicador.removeAttribute("aria-current");
        else indicador.setAttribute("aria-current", "step");
    });
    btnAnterior.hidden = pasoActual === 1;
    btnSiguiente.hidden = pasoActual === pasos.length;
    btnEnviar.hidden = pasoActual !== pasos.length;
    resumenErrores.hidden = true;
    estado.textContent = "";
    if (pasoActual === 3) mostrarRevision();
}

// BLOQUE 2. Validación.
function mensajeDe(campo) {
    const validez = campo.validity;
    if (validez.customError) return campo.validationMessage;
    if (validez.badInput) return "Introduce un valor válido.";
    if (validez.valueMissing) return "Este campo es obligatorio.";
    if (validez.typeMismatch) return "Introduce un correo válido, por ejemplo ana@ejemplo.es.";
    if (validez.rangeUnderflow || validez.rangeOverflow || validez.stepMismatch) {
        return "La edad debe ser un número entero entre 16 y 80.";
    }
    return campo.validationMessage;
}
function pintarError(campo) {
    if (campo.type === "radio") return validarTurno();
    // Un error personalizado sigue activo hasta que lo borramos.
    campo.setCustomValidity("");
    campo.setCustomValidity(validarPersonalizado(campo));
    const mensaje = mensajeDe(campo);
    const aviso = document.getElementById(campo.id + "-error");
    if (aviso) aviso.textContent = mensaje;
    campo.setAttribute("aria-invalid", String(Boolean(mensaje)));
    return mensaje === "";
}
function validarPaso(numero) {
    let valido = true;
    // Revisamos todos los campos para mostrar todos los errores a la vez.
    for (const campo of pasos[numero - 1].querySelectorAll("input, select, textarea")) {
        if (campo.disabled || campo.id === "tarde") continue;
        if (!pintarError(campo)) valido = false;
    }
    return valido;
}
function validarPersonalizado(campo) {
    const valor = campo.value;
    if (campo.id === "documento") return validarArchivo(campo);
    if (campo.id === "acepta" && !campo.checked) return "Debes aceptar las condiciones.";
    if (!valor) return ""; // El atributo required ya se encarga de los vacíos.
    switch (campo.id) {
        case "nombre":
            if (valor.trim().length < 3 || valor.length > 80) return "Escribe un nombre de 3 a 80 caracteres.";
            break;
        case "telefono":
            if (!TELEFONO.test(valor)) return "Escribe 9 cifras empezando por 6, 7, 8 o 9.";
            break;
        case "cp":
            if (!POSTAL.test(valor)) return "Escribe las 5 cifras del código postal.";
            break;
        case "clave":
            if (valor.length < 8) return "Utiliza al menos 8 caracteres.";
            break;
        case "clave2":
            if (valor !== campos.clave.value) return "Las contraseñas no coinciden.";
            break;
    }
    return "";
}

// BLOQUE 3. Controles dependientes y archivos.
function actualizarActividades() {
    const lista = ACTIVIDADES[campos.centro.value];
    const actividad = campos.actividad;
    actividad.replaceChildren(new Option(lista ? "Selecciona una actividad" : "Elige primero un centro", ""));
    actividad.disabled = !lista;
    if (lista) {
        for (const nombre of lista) actividad.add(new Option(nombre, nombre));
    }
    actividad.removeAttribute("aria-invalid");
    document.getElementById("actividad-error").textContent = "";
}
function validarTurno() {
    const elegido = campos.manana.checked || campos.tarde.checked;
    const mensaje = elegido ? "" : "Elige un turno.";
    for (const radio of campos.turno) {
        radio.setCustomValidity(mensaje);
        radio.setAttribute("aria-invalid", String(!elegido));
    }
    document.getElementById("turno-error").textContent = mensaje;
    return elegido;
}
function validarArchivo(campo) {
    const archivo = campo.files[0];
    const info = document.getElementById("archivo-info");
    quitar.hidden = !archivo;
    info.textContent = archivo ? `${archivo.name} (${archivo.size} bytes)` : "";
    if (!archivo) return "";
    if (!TIPOS.includes(archivo.type)) return "Selecciona un PDF o PNG.";
    if (archivo.size > MAX_BYTES) return "El archivo supera 1 MiB (1.048.576 bytes).";
    return "";
}

// BLOQUE 4. Revisión y envío.
function mostrarRevision() {
    const datos = new FormData(form);
    revision.textContent = [
        "Nombre: " + datos.get("nombre").trim(),
        "Correo: " + datos.get("correo"),
        "Edad: " + datos.get("edad"),
        "Teléfono: " + datos.get("telefono"),
        "Código postal: " + datos.get("cp"),
        "Centro: " + campos.centro.selectedOptions[0].text,
        "Actividad: " + datos.get("actividad"),
        "Nivel: " + campos.nivel.selectedOptions[0].text,
        "Inicio: " + datos.get("inicio"),
        "Turno: " + (datos.get("turno") === "manana" ? "Mañana" : "Tarde"),
        "Documento: " + (datos.get("documento").name || "Sin adjuntar"),
        "Observaciones: " + (datos.get("comentarios") || "Sin observaciones"),
        "Condiciones: aceptadas",
        "Novedades: " + (campos.novedades.checked ? "Sí" : "No")
    ].join("\n");
}
function simularServidor(datos) {
    return new Promise(function (resolve, reject) {
        setTimeout(function () {
            if (datos.get("correo") === "error@ejemplo.es") {
                reject(new Error("Error simulado. Cambia el correo para volver a intentarlo."));
            } else {
                resolve("Inscripción simulada correctamente. No se han enviado datos reales.");
            }
        }, 800);
    });
}
async function enviarSolicitud() {
    enviando = true;
    const botones = document.querySelectorAll(".acciones button");
    botones.forEach(boton => boton.disabled = true);
    estado.textContent = "Enviando…";
    try {
        estado.textContent = await simularServidor(new FormData(form));
        btnEnviar.hidden = true;
        btnAnterior.hidden = true;
        campos.clave.value = "";
        campos.clave2.value = "";
    } catch (error) {
        estado.textContent = error.message;
    } finally {
        enviando = false;
        botones.forEach(boton => boton.disabled = false);
    }
}

// BLOQUE 5. Persistencia y accesibilidad.
function resumirErrores() {
    resumenErrores.replaceChildren();
    const invalidos = pasos[pasoActual - 1].querySelectorAll('[aria-invalid="true"]');
    resumenErrores.hidden = invalidos.length === 0;
    for (const campo of invalidos) {
        if (campo.id === "tarde") continue;
        const enlace = document.createElement("a");
        enlace.href = "#" + campo.id;
        const etiqueta = campo.type === "radio" ? "Turno" : campo.labels[0].textContent;
        enlace.textContent = etiqueta + ": " + mensajeDe(campo);
        resumenErrores.append(enlace, document.createElement("br"));
    }
}

function reiniciar() {
    form.reset();
    for (const campo of controles) {
        campo.setCustomValidity("");
        campo.removeAttribute("aria-invalid");
    }
    form.querySelectorAll(".error").forEach(aviso => aviso.textContent = "");
    actualizarActividades();
    validarArchivo(campos.documento);
    revision.textContent = "";
    resumenErrores.replaceChildren();
    almacenamiento.textContent = "";
    pasoActual = 1;
    mostrarPaso();
}

// Solo se guardan estos campos al pulsar Guardar.
const guardables = ["nombre", "correo", "edad", "telefono", "centro", "actividad",
    "nivel", "cp", "inicio", "turno", "comentarios"];
const BORRADOR = "deporteConnect.borrador";
function gestionarBorrador(accion) {
    try {
        if (accion === "guardar") {
            const datos = {};
            for (const nombre of guardables) datos[nombre] = campos[nombre].value;
            datos.novedades = campos.novedades.checked;
            localStorage.setItem(BORRADOR, JSON.stringify(datos));
            almacenamiento.textContent = "Guardado en este navegador sin contraseñas, documento ni aceptación.";
        } else if (accion === "borrar") {
            localStorage.removeItem(BORRADOR);
            almacenamiento.textContent = "Borrador eliminado.";
        } else {
            const datos = JSON.parse(localStorage.getItem(BORRADOR));
            if (!datos) {
                almacenamiento.textContent = "No hay ningún borrador.";
                return;
            }
            reiniciar();
            for (const nombre of guardables) {
                campos[nombre].value = datos[nombre] || "";
                // Crear las opciones antes de recuperar la actividad.
                if (nombre === "centro") actualizarActividades();
            }
            campos.novedades.checked = datos.novedades === true;
            almacenamiento.textContent = "Borrador recuperado. Vuelve a introducir la contraseña y revisa las condiciones.";
        }
    } catch {
        almacenamiento.textContent = "No se ha podido acceder al borrador en este navegador.";
    }
}

// BLOQUE 6. Eventos.
for (const campo of controles) {
    campo.addEventListener("focus", function () {
        campo.closest(".field, fieldset").classList.add("en-foco");
    });
    campo.addEventListener("blur", function () {
        campo.closest(".field, fieldset").classList.remove("en-foco");
        pintarError(campo);
        if (!resumenErrores.hidden) resumirErrores();
    });
    campo.addEventListener("input", function () {
        if (campo.hasAttribute("aria-invalid")) pintarError(campo);
        if (campo === campos.clave && (campos.clave2.value || campos.clave2.hasAttribute("aria-invalid"))) {
            pintarError(campos.clave2);
        }
        if (!resumenErrores.hidden) resumirErrores();
    });
    campo.addEventListener("change", function () {
        if (campo === campos.centro) actualizarActividades();
        pintarError(campo);
        if (!resumenErrores.hidden) resumirErrores();
    });
}

quitar.addEventListener("click", function () {
    campos.documento.value = "";
    campos.documento.dispatchEvent(new Event("change"));
    campos.documento.focus();
});
document.getElementById("tema").addEventListener("click", function () {
    document.body.classList.toggle("dark");
});
document.getElementById("reiniciar").addEventListener("click", reiniciar);
for (const accion of ["guardar", "recuperar", "borrar"]) {
    document.getElementById(accion).addEventListener("click", () => gestionarBorrador(accion));
}

function irAlPaso(numero) {
    pasoActual = numero;
    mostrarPaso();
    const titulo = pasos[numero - 1].querySelector("legend");
    titulo.tabIndex = -1;
    titulo.focus();
}
function avanzar() {
    if (validarPaso(pasoActual)) {
        irAlPaso(pasoActual + 1);
    } else {
        resumirErrores();
        resumenErrores.focus();
    }
}
btnAnterior.addEventListener("click", () => irAlPaso(pasoActual - 1));
btnSiguiente.addEventListener("click", avanzar);
form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (enviando) return;
    // Pulsar Intro en un campo también puede disparar submit.
    if (pasoActual < 3) {
        avanzar();
        return;
    }
    if (btnEnviar.hidden) return;
    for (let numero = 1; numero <= pasos.length; numero++) {
        if (!validarPaso(numero)) {
            irAlPaso(numero);
            resumirErrores();
            resumenErrores.focus();
            return;
        }
    }
    enviarSolicitud();
});

actualizarActividades();
mostrarPaso();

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

// TODO: declarar patrones, límites y tipos MIME.

// BLOQUE 1. Navegación.
function mostrarPaso() {
    // TODO: mostrar el paso actual, actualizar botones e indicadores.
}

// BLOQUE 2. Validación.
function mensajeDe(campo) {
    // TODO: consultar validity y devolver un mensaje descriptivo.
}
function pintarError(campo) {
    // TODO: aplicar validación personalizada y actualizar el HTML.
}
function validarPaso(numero) {
    // TODO: recorrer los controles habilitados y devolver un booleano.
}
function validarPersonalizado(campo) {
    // TODO: expresiones regulares y coincidencia de contraseñas.
}

// BLOQUE 3. Controles dependientes y archivos.
function actualizarActividades() {
    // TODO: reconstruir las opciones según el centro seleccionado.
}
function validarTurno() {
    // TODO: comprobar el grupo de botones radio.
}
function validarArchivo(campo) {
    // TODO: comprobar tamaño y tipo; mostrar información del archivo.
}

// BLOQUE 4. Revisión y envío.
function mostrarRevision() {
    // TODO: construir el resumen con FormData sin contraseñas.
}
function simularServidor(datos) {
    // TODO: devolver una promesa con éxito o error reproducible.
}
async function enviarSolicitud() {
    // TODO: gestionar espera, errores y bloqueo del doble envío.
}

// BLOQUE 5. Persistencia y accesibilidad.
// TODO: guardar, recuperar y borrar borrador; tema y reinicio.
// TODO: resumen de errores enlazado.

// BLOQUE 6. Eventos.
// TODO: registrar click, focus, blur, input y change.
form.addEventListener("submit", function (event) {
    event.preventDefault();
    // TODO: validar todos los pasos y enviar la solicitud.
});

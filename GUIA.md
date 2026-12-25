# DeporteConnect: guía para entender y explicar la práctica

Abre `index.html` en Chrome y `app.js` en tu editor. Puedes seguir los seis bloques del JavaScript mientras pruebas el formulario. La etiqueta `script` tiene `defer`, así que cuando se ejecuta el código ya existen los elementos del HTML.

## 1. ¿Cómo avanzo sin perder los datos?

`pasoActual` empieza en 1. `mostrarPaso()` compara ese número con el `data-paso` de cada sección. Si son distintos, le pone `hidden`. Al ocultar un campo, el navegador conserva su valor. Por eso puedes volver atrás aunque nunca pulses Guardar.

`aria-current="step"` identifica el indicador activo y el CSS lo pinta de verde. `Anterior` permite volver incluso si hay errores. `Siguiente` llama a `avanzar()`, que solo cambia de paso si `validarPaso()` devuelve `true`.

**Prueba:** escribe solo el nombre y pulsa Siguiente. Verás varios errores juntos porque el bucle revisa todos los campos habilitados, incluso después de encontrar el primer fallo.

## 2. ¿Cómo sabe JavaScript si un campo es válido?

El HTML incluye reglas como `required`, `type="email"` y `min="16"`. `novalidate` permite que nuestro código controle el envío y los mensajes. El navegador sigue proporcionando `campo.validity`: por ejemplo, `valueMissing` indica que falta un dato obligatorio y `stepMismatch` detecta una edad como 16,5 porque el paso predeterminado es 1.

Sigue el recorrido de un teléfono incorrecto:

1. Al salir del campo, `blur` llama a `pintarError(campo)`.
2. `setCustomValidity("")` borra el error personalizado anterior. Sin esto, un valor ya corregido podría seguir marcado como inválido.
3. `validarPersonalizado()` prueba el teléfono con `/^[6789]\d{8}$/`. `^` marca el inicio, `[6789]` exige una de esas cuatro cifras, `\d{8}` pide ocho cifras más y `$` marca el final. En total son nueve. Para el código postal, `/^\d{5}$/` exige cinco y permite empezar por cero.
4. Si el teléfono falla, `setCustomValidity(mensaje)` lo marca como inválido. `mensajeDe()` obtiene el texto y `pintarError()` lo escribe en `telefono-error`. `aria-invalid` comunica el estado a las tecnologías de asistencia.
5. Al corregirlo, `input` vuelve a comprobarlo mientras escribes. Prueba a cambiar `512345678` por `612345678`.

El nombre se comprueba con `trim()` para que los espacios de los extremos no cuenten para el mínimo. Las contraseñas se comparan literalmente. Si cambias la primera, el evento `input` vuelve a validar la segunda porque su validez depende de la primera.

## 3. ¿Qué cambia en el segundo paso?

- Al elegir Norte, `campos.centro.value` vale `"norte"`. `ACTIVIDADES["norte"]` devuelve la lista de deportes. `replaceChildren()` sustituye las opciones por una inicial con valor vacío. Un bucle añade las nuevas. Si vuelves a dejar el centro vacío, `disabled` bloquea la actividad.
- Los dos botones de turno comparten `name="turno"`. Basta con que uno tenga `checked` a `true`. Ambos comparten un solo mensaje. Para las casillas también se usa `checked`: aceptar las condiciones es obligatorio y recibir novedades es opcional.
- `files[0]` contiene el primer archivo seleccionado. Si no existe, el documento opcional es válido. Se comprueba `type` (tipo MIME indicado por el navegador) y `size` (bytes). El límite es `1024 * 1024`. Se rechaza con `>` porque el tamaño exacto sí está permitido. `accept` orienta el selector de archivos. En una aplicación real el servidor también tendría que verificar el contenido.

## 4. ¿Qué ocurre al enviar?

`mostrarRevision()` usa `FormData` para leer los datos por su atributo `name`. Se eligen los campos que aparecerán en pantalla y se usa `textContent` para mostrar texto, incluso si alguien introduce etiquetas HTML en observaciones.

El evento `submit` llama a `preventDefault()` para evitar la recarga. También puede dispararse con Intro, por eso se comprueba el paso actual. Al final se validan de nuevo los pasos y `await` espera la promesa de `simularServidor()`. Durante la espera se bloquean los botones. `catch` muestra el error y `finally` vuelve a habilitar los controles.

**Prueba:** usa `error@ejemplo.es` para provocar el fallo previsto. Vuelve atrás, cambia el correo y envía otra vez. Todo ocurre en el navegador; ninguna inscripción es real.

## 5. ¿En qué se diferencian Guardar y Reiniciar?

Guardar convierte una selección de datos en texto con `JSON.stringify()` y la almacena en `localStorage`. Recuperar usa `JSON.parse()` y reconstruye primero las opciones del centro para poder elegir la actividad guardada. Hay que volver a introducir las contraseñas, adjuntar el documento si procede y aceptar las condiciones.

Reiniciar limpia el formulario actual. Borrar borrador elimina la copia del navegador. Si trabajas en un ordenador compartido, usa datos ficticios y borra el borrador al terminar.

## 6. Eventos que puedes demostrar en clase

| Evento | Acción para verlo |
|---|---|
| `click` | Pulsa Anterior o Siguiente. |
| `focus` | Entra en Nombre y observa el subrayado de la etiqueta. |
| `blur` | Sal del nombre vacío con Tab. |
| `input` | Escribe Ana y observa cómo se quita el error. |
| `change` | Cambia de Norte a Sur y comprueba que desaparece Yoga. |
| `submit` | Pulsa Enviar inscripción y observa el estado sin recargar la página. |

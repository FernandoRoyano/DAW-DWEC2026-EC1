# DeporteConnect — Documento explicativo de la resolución

Este documento explica **qué se pedía**, **cómo está resuelto** y, sobre todo, **por qué** cada decisión está tomada así. El objetivo no es describir el código línea a línea, sino demostrar que se comprende el razonamiento detrás de él y que se puede defender.

---

## 1. Qué se pedía

Desarrollar la lógica JavaScript de un formulario de inscripción deportiva municipal en **tres pasos**, partiendo de una plantilla con la interfaz (HTML/CSS) ya hecha y las funciones vacías:

1. **Navegación y eventos (3 pts):** mostrar solo el paso activo, actualizar indicadores y botones, conservar datos al retroceder, impedir avanzar con errores, usar `click`, `focus`, `blur`, `input`, `change`, `submit` y evitar el envío real con `preventDefault()`.
2. **Validación de datos personales (3,5 pts):** nombre, correo, edad, teléfono, código postal, contraseña y repetición; usando `validity`, `setCustomValidity()`, mensajes junto a cada campo, `aria-invalid` y expresiones regulares.
3. **Actividad y controles dinámicos (3,5 pts):** selects en cascada según el centro, obligatoriedad de centro/actividad/nivel/fecha/turno/aceptación, validación conjunta de radios, `checked` en casillas y documento opcional (PDF/PNG, máx. 1 MiB).

No hay servidor ni base de datos: todo ocurre en el navegador y el envío es simulado.

---

## 2. Organización del proyecto

| Archivo | Responsabilidad |
|---|---|
| `index.html` | Estructura, semántica y restricciones nativas (tipos, `required`, `min`, `max`, `minlength`...). También define los `id`/`name` que usa JS. |
| `styles.css` | Presentación. Reacciona a estados que ya existen en el HTML (`hidden`, `aria-current`, `aria-invalid`, `.dark`, `.en-foco`). |
| `app.js` | Lógica: navegación, validación, controles dinámicos, revisión, envío simulado, borrador y eventos. |

`app.js` está organizado en los mismos bloques del enunciado:

- **Constantes y estado** (patrones, límites, referencias).
- **Bloque 1:** navegación (`mostrarPaso`).
- **Bloque 2:** validación (`mensajeDe`, `pintarError`, `validarPaso`, `validarPersonalizado`).
- **Bloque 3:** controles dinámicos y archivo (`actualizarActividades`, `validarTurno`, `validarArchivo`).
- **Bloque 4:** revisión y envío (`mostrarRevision`, `simularServidor`, `enviarSolicitud`).
- **Bloque 5:** persistencia y accesibilidad (`resumirErrores`, `reiniciar`, `gestionarBorrador`).
- **Bloque 6:** eventos, `submit` e inicialización.

**Idea de fondo:** el HTML declara las reglas básicas, CSS las representa, JS las completa y coordina el flujo. Ninguna capa hace el trabajo de otra.

---

## 3. Decisiones y porqués

### 3.1 Constantes y estado

- **`TELEFONO = /^[6789]\d{8}$/` y `POSTAL = /^\d{5}$/`.** Los patrones se declaran como constantes para no repetirlos y para documentar la regla en un único sitio. Se usan `^` y `$` para exigir la longitud completa: sin ellos, `test()` aceptaría cadenas que contengan el patrón en medio.
- **`MAX_BYTES = 1024 * 1024`.** Se expresa como operación para que se lea que son 1024 × 1024 bytes (1 MiB = 1.048.576 bytes). La comparación es `>`, de modo que el tamaño exacto sí está permitido.
- **`TIPOS = ["application/pdf", "image/png"]`.** Se comprueba el **tipo MIME** que el navegador asigna al archivo, no solo la extensión.
- **`campos = form.elements`.** Atajo para acceder a los campos por su `name` (`campos.centro`, `campos.turno`...). Es dinámico: si se añadieran campos, aparecerían solos.
- **`quitar = document.getElementById("quitar")`.** El botón para quitar el documento se añadió al HTML porque el enunciado pide poder quitar el archivo y limpiar su error. Sin ese elemento, el script fallaría.
- **`enviando = false`.** Bandera para bloquear envíos dobles (por ejemplo, si se pulsa Enviar dos veces o se pulsa Intro mientras se envía).

### 3.2 Navegación

- **`mostrarPaso()` decide qué fieldset se ve** comparando `data-paso` con `pasoActual` y usando la propiedad `hidden`.
- **¿Por qué `hidden` y no `display:none` desde JS?** Porque `hidden` es un atributo estándar: oculta el elemento **y** lo saca del árbol de accesibilidad. Además, el CSS refuerza `[hidden] { display:none !important; }` para que ninguna regla visual lo pise.
- **¿Por qué los datos se conservan al retroceder?** Ocultar un campo con `hidden` no destruye su valor; el navegador mantiene el estado de los controles. No hay que guardar ni restaurar nada.
- **Indicadores:** se marca el paso activo con `aria-current="step"` y el CSS lo pinta a partir de ese atributo. Así el estado visual y el estado accesible son el mismo; no pueden desincronizarse.
- **Botones:** `Anterior` se oculta en el paso 1, `Siguiente` en el último y `Enviar` solo aparece en el último. Se calcula en cada llamada a `mostrarPaso()` en lugar de ir cambiándolos a mano por la aplicación: una sola fuente de verdad.
- **Al cambiar de paso** se oculta el resumen de errores y se limpia el mensaje de estado. Si se entra al paso 3, se llama a `mostrarRevision()`.
- **`irAlPaso(numero)`** actualiza el estado, repinta y **mueve el foco al `<legend>`** del nuevo paso con `tabIndex = -1`. Es una práctica de accesibilidad: al cambiar de pantalla, el lector de pantalla debe anunciar dónde está el usuario.
- **`avanzar()` valida el paso actual antes de avanzar.** Si falla, muestra y enfoca el resumen de errores. **Anterior no valida**: volver atrás nunca debe impedirse.

### 3.3 Validación

Se usan **dos capas complementarias**:

1. **Restricciones nativas de HTML** (`required`, `type="email"`, `min`, `max`, `minlength`...). El navegador calcula el objeto `campo.validity` y sus banderas (`valueMissing`, `typeMismatch`, `rangeUnderflow`, `rangeOverflow`, `stepMismatch`, `badInput`...).
2. **Reglas propias en JS** (`validarPersonalizado`) para lo que HTML no cubre: regex de teléfono/CP, nombre sin espacios, igualdad de contraseñas, tipo/tamaño de archivo.

- **¿Por qué `novalidate` en el `<form>`?** Para desactivar la UI nativa (burbujas del navegador, bloqueo del `submit`) y controlar nosotros el mensaje, el idioma y el aspecto. Importante: `novalidate` **no** desactiva la API de validación; `validity`, `setCustomValidity()` y `checkValidity()` siguen funcionando.
- **`mensajeDe(campo)`** traduce el estado de validez a un texto en este orden: error personalizado (`customError` → `validationMessage`), valor no interpretable (`badInput`), obligatorio vacío (`valueMissing`), correo mal formado (`typeMismatch`), edad fuera de rango o decimal (`rangeUnderflow`/`rangeOverflow`/`stepMismatch`) y, como último recurso, el mensaje nativo del navegador.
- **`pintarError(campo)`** es el corazón de la validación por campo:
  - Si es un radio, delega en `validarTurno()` porque los radios se validan como grupo.
  - **Primero borra** el error personalizado con `setCustomValidity("")` y **después** aplica el resultado de `validarPersonalizado()`. Si no se borrara antes, un mensaje antiguo quedaría pegado aunque el valor ya fuera válido.
  - Escribe el mensaje en el `<small id="campo-error">` correspondiente (convención `campo.id + "-error"`).
  - Pone `aria-invalid` a `"true"`/`"false"`: lo leen los lectores de pantalla y el CSS pinta el contorno rojo.
  - Devuelve `true` si el campo es válido.
- **`validarPaso(numero)`** recorre **todos** los controles del fieldset (no se detiene en el primer error) para que el usuario vea todos los problemas a la vez. Salta los deshabilitados (no se validan ni se envían) y el radio `tarde` (el grupo se valida una sola vez al processar `manana`).
- **`validarPersonalizado(campo)`** decisiones concretas:
  - `documento` → delega en `validarArchivo`.
  - `acepta` sin marcar → mensaje propio.
  - Si el valor está vacío devuelve `""`: de los vacíos obligatorios ya se encarga `required`; no se duplican mensajes.
  - **Nombre:** `valor.trim().length < 3` porque `minlength` cuenta también los espacios; un nombre de solo espacios debe rechazarse.
  - **Teléfono y CP:** `TELEFONO.test(valor)` y `POSTAL.test(valor)`.
  - **Contraseña:** longitud mínima 8 (coherente con `minlength="8"`).
  - **Repetición:** `valor !== campos.clave.value`; es una regla cruzada que HTML no puede expresar.
- **Revalidación en vivo:** en `input` solo se revalida si el campo **ya tenía** `aria-invalid` (es decir, ya se había validado antes). Así no aparecen errores mientras el usuario escribe por primera vez. Cuando el usuario sale (`blur`) o confirma (`change`), sí se valida siempre.
- **Caso especial contraseñas:** al modificar `clave`, si `clave2` tiene valor o ya fue validada, se revalida `clave2`, porque su validez depende de la primera. Sin esto, cambiar la contraseña podría dejar una confirmación marcada como válida cuando ya no coincide.
- **Radios:** comparten `name="turno"` (grupo excluyente). `validarTurno()` comprueba `checked` en ambos, aplica el mismo mensaje con `setCustomValidity` y `aria-invalid` a los dos y pinta un único mensaje en `turno-error`.
- **Resumen de errores (`resumirErrores`):** recoge los campos del paso actual con `aria-invalid="true"` y crea enlaces `#id` con el texto "Etiqueta: mensaje". Es un patrón de accesibilidad: el usuario ve todos los errores juntos y puede saltar al campo. Se salta `tarde` para no duplicar el error del grupo de radios.

### 3.4 Selects en cascada

- **`ACTIVIDADES`** es un objeto que asocia cada centro con su lista de deportes; es la fuente de datos del enunciado.
- **`actualizarActividades()`** lee el centro seleccionado y:
  - Vacía las opciones anteriores con `replaceChildren(new Option(...))` y pone una opción inicial vacía. Se usa `replaceChildren` porque sustituye todos los hijos de una vez y evita opciones duplicadas o restos de un centro anterior.
  - `actividad.disabled = !lista`: si no hay centro, el select queda deshabilitado. Además, un control `disabled` no se valida ni se envía, lo cual encaja con la regla de negocio.
  - Si hay lista, añade una `Option` por actividad con `new Option(nombre, nombre)` (texto visible = valor).
  - Limpia `aria-invalid` y el mensaje de error de actividad, porque al cambiar de centro la selección anterior ya no es válida.
- **`value` frente a `text`:** el `value` es el dato interno limpio (`norte`, `iniciacion`), que se usa para lógica y `FormData`; el texto visible puede llevar tildes. En la revisión se muestra el texto con `selectedOptions[0].text`.
- Se ejecuta al cambiar `centro` (`change`), al reiniciar, al recuperar un borrador y al cargar la página.

### 3.5 Documento opcional

- **No lleva `required`:** es opcional por enunciado.
- **`accept=".pdf,.png"`** solo filtra el diálogo del sistema; **no es seguridad**: el usuario puede seleccionar "Todos los archivos" y el tipo MIME lo declara el navegador. Por eso `validarArchivo()` comprueba `TIPOS.includes(archivo.type)` y `archivo.size > MAX_BYTES`. En un sistema real el servidor también tendría que comprobarlo.
- **`validarArchivo(campo)`:**
  - `campo.files[0]` es el archivo seleccionado (o `undefined`).
  - Muestra/oculta el botón `quitar` y escribe `nombre (bytes)` en `#archivo-info` (región `role="status"`, se anuncia al lector).
  - Sin archivo devuelve `""` (válido).
  - Comprueba tipo y tamaño y devuelve el mensaje correspondiente.
- **Quitar el archivo:** no se puede modificar la lista `files` directamente (es de solo lectura); el único mecanismo es asignar `value = ""`. Además, cambiar el valor por código **no dispara `change`**, por eso se lanza `dispatchEvent(new Event("change"))` manualmente para que se limpien info y error.
- Se valida al seleccionar (`change`) y al avanzar (`validarPaso` recorre también el `input type="file"`).

### 3.6 Revisión y envío

- **`mostrarRevision()`** usa `new FormData(form)` para leer los campos por su `name`. El resumen se escribe con **`textContent`** y no con `innerHTML`: si alguien escribe etiquetas HTML en observaciones, se muestran como texto y no se ejecutan (evita XSS).
- Detalles del resumen: nombre con `trim`, centro y nivel con `selectedOptions[0].text`, turno traducido (`manana` → "Mañana"), documento con `.name || "Sin adjuntar"`, observaciones con `|| "Sin observaciones"`, condiciones fijas y novedades según `checked`.
- **No se muestran contraseñas** en la revisión.
- **`simularServidor(datos)`** devuelve una `Promise` con `setTimeout` de 800 ms. Si el correo es `error@ejemplo.es` se rechaza con un `Error`; en cualquier otro caso se resuelve con un mensaje de éxito. Es un fallo reproducible para probar el camino de error.
- **`enviarSolicitud()`** es `async`:
  - Marca `enviando = true` y deshabilita los botones de `.acciones`.
  - Muestra "Enviando…" en la región de estado.
  - `try`: `await simularServidor(...)`; si va bien, oculta Enviar y Anterior y vacía las contraseñas de los inputs.
  - `catch`: muestra `error.message`.
  - `finally`: pase lo que pase, `enviando = false` y vuelve a habilitar los botones. Así un fallo no deja la interfaz bloqueada.
- **`submit`:** `preventDefault()` evita la recarga. Si se pulsa Intro en un campo (pasos 1 o 2), el `submit` se comporta como "Siguiente" llamando a `avanzar()`. En el paso 3 se revalidan **todos** los pasos por si algo cambió; si alguno falla, se salta a él, se muestra el resumen y se enfoca. Si todo es correcto, se llama a `enviarSolicitud()`.

### 3.7 Persistencia y borrador

- **¿Por qué `localStorage`?** El enunciado pide guardar sin servidor; `localStorage` persiste en el navegador entre recargas.
- **Clave `deporteConnect.borrador`** para no interferir con otras aplicaciones del mismo origen.
- **`guardables` excluye `clave`, `clave2`, `documento` y `acepta`:**
  - Las contraseñas no se guardan nunca en almacenamiento del navegador (seguridad y privacidad).
  - El archivo no es serializable en JSON y podría ser sensible.
  - La aceptación de condiciones es una manifestación de voluntad que debe reaffirmarse al recuperar.
- **Guardar:** crea un objeto con `campos[nombre].value` de cada campo guardable, añade `novedades` como booleano (`checked`), y lo guarda con `JSON.stringify`.
- **Recuperar:** `JSON.parse(localStorage.getItem(...))`; si no hay nada, avisa. Si hay, llama primero a `reiniciar()` para partir de limpio y luego asigna los valores. **Detalle clave:** cuando el campo que se está asignando es `centro`, se llama a `actualizarActividades()` para crear las opciones de actividad; así la iteración siguiente ya puede asignar `actividad`. Si se asignara `actividad` antes de crear sus opciones, el select no tendría esa opción y el valor se perdería.
- **Novedades:** se restaura con `datos.novedades === true` (comparación estricta para no aceptar valores raros).
- **`try/catch`:** `localStorage` puede fallar (modo privado, cuota, bloqueo) o contener JSON corrupto; se muestra un mensaje en vez de romper la aplicación.
- **Diferencia entre botones:** **Reiniciar** limpia solo el formulario actual (y vuelve al paso 1); **Borrar borrador** elimina el almacenamiento. Son acciones distintas y así se explica en la interfaz.
- **`reiniciar()`** hace `form.reset()`, borra errores personalizados, `aria-invalid`, textos `.error`, resetea actividades y archivo, limpia revisión/resumen/mensajes, vuelve al paso 1 y repinta.

### 3.8 Accesibilidad

No es un extra; está integrada en el diseño:

- `lang="es"` en el HTML.
- Cada campo tiene `<label for>` y `<small id="campo-error">` enlazado con `aria-describedby`.
- `fieldset` + `legend` agrupan los pasos y el grupo de radios.
- `aria-invalid` refleja el estado de error (y el CSS lo usa).
- `role="alert"` en el resumen de errores (se anuncia de forma asertiva) y `role="status"` en estado, archivo y almacenamiento (anuncio educado).
- `tabindex="-1"` en el resumen de errores y en los `legend` permite enfocarlos por código sin meterlos en el orden de Tab.
- Al cambiar de paso, el foco va al título del paso.
- El resumen de errores incluye enlaces que llevan directamente al campo.
- No se depende solo del color: hay texto de error acompañando al contorno rojo.
- `:focus-visible` garantiza un foco visible y claro con teclado.

### 3.9 CSS

- **Estilos dirigidos por estado:** `[aria-current=step]`, `[aria-invalid=true]`, `[hidden]`, `button:disabled`, `body.dark`. El CSS no decide la lógica; reacciona a estados que ya están en el HTML. Ventaja: una sola fuente de verdad.
- **`box-sizing: border-box` global:** con `width: 100%` + padding + borde, los campos miden exactamente el 100% y no desbordan.
- **`font: inherit` en inputs/selects/textarea/botones:** los controles de formulario no heredan la fuente del documento por defecto.
- **`:focus-visible`:** anillo naranja solo cuando el foco llega por teclado, sin ensuciar el clic de ratón.
- **`[hidden] { display: none !important; }`:** regla defensiva. La hoja del navegador ya oculta `[hidden]`, pero cualquier regla de autor con `display` (por ejemplo, un contenedor `flex`) la pisaría; `!important` garantiza que `hidden` siempre gane.
- **`.revision { white-space: pre-line; }`:** el resumen se construye con `join("\n")`; `pre-line` respeta esos saltos de línea. `overflow-wrap: anywhere` permite partir nombres de archivo o textos largos sin desbordar.
- **`header` con `padding: 1.5rem max(1rem, calc((100% - 800px)/2))`:** alinea el contenido de la cabecera con la columna de 800 px en pantallas grandes y deja un mínimo de 1rem en móvil; responsive sin media queries.
- **Tema oscuro:** el botón alterna la clase `dark` en `<body>`; las reglas `body.dark ...` tienen más especificidad y sobrescriben los colores base, con colores de error y enlace ajustados para mantener contraste.

---

## 4. Pruebas para demostrar que funciona

| Prueba | Resultado esperado |
|---|---|
| Avanzar con el nombre vacío | Se muestran todos los errores del paso 1 a la vez y se enfoca el resumen |
| Escribir solo espacios en el nombre | Error: no basta con 3 espacios (`trim`) |
| Correo `ana@` | Error de formato (`typeMismatch`) |
| Edad `15`, `81` o `16.5` | Error de edad entera entre 16 y 80 |
| Teléfono `512345678` | Error; al cambiarlo a `612345678` se corrige solo |
| Código postal `0800` | Error; `08001` es válido (empieza por cero y no se pierde) |
| Contraseña `12345678` y repetición distinta | Error de coincidencia; al cambiar la primera se revalida la segunda |
| Centro Norte → actividades | Natación, Yoga, Pilates. Cambiar a Sur → Pádel, Tenis, Baloncesto |
| Centro vacío | Select de actividad deshabilitado; el paso no avanza |
| Sin turno | Error conjunto en el grupo de radios |
| Sin aceptar condiciones | Error "Debes aceptar las condiciones." |
| Archivo `.txt` | Error de tipo ("Selecciona un PDF o PNG.") |
| Archivo de 2 MiB | Error de tamaño; 1 MiB exacto se acepta |
| Pulsar "Quitar documento" | Se limpia archivo, info y error |
| Revisión en paso 3 | Datos correctos, sin contraseñas, documento "Sin adjuntar" si no hay |
| Enviar con `error@ejemplo.es` | Error simulado; los botones se rehabilitan y se puede reintentar |
| Enviar con correo normal | "Inscripción simulada correctamente..." y se ocultan botones de envío |
| Guardar → Reiniciar → Recuperar | Vuelven los datos guardados; no vuelven contraseñas, documento ni aceptación |
| Borrar borrador → Recuperar | "No hay ningún borrador." |
| Botón de tema | Alterna claro/oscuro |
| Navegar con Tab | Foco visible; el resumen de errores y los legend se enfocan al ser necesario |

---

## 5. Buenas prácticas aplicadas y límites

- **Validación en cliente = experiencia de usuario, no seguridad.** Cualquiera puede saltársela; en un sistema real el servidor debe revalidar y almacenar las contraseñas con hash. Por eso tampoco se guardan contraseñas en `localStorage`.
- **`textContent` en lugar de `innerHTML`** para datos del usuario (revisión, errores): evita inyección de HTML/XSS.
- **Estado en atributos estándar** (`hidden`, `aria-*`, `checked`, `disabled`) y variables claras (`pasoActual`, `enviando`).
- **Funciones pequeñas y con un propósito** (`validarPaso`, `pintarError`, `actualizarActividades`...), fáciles de probar y explicar.
- **Posibles mejoras (sin que afecten a lo pedido):** variables CSS para colores, persistir también el tema elegido, `prefers-color-scheme` como tema inicial, `autocomplete` en los campos, `pattern` además de la regex JS, y un `role="list"` en el progreso por compatibilidad con Safari/VoiceOver.

---

## 6. Sobre el uso de IA

Durante la resolución se ha utilizado IA como apoyo para consultar dudas y contrastar enfoques. El código resultante se ha revisado y probado, y este documento recoge el razonamiento de cada decisión para poder explicar su funcionamiento y justificar por qué está hecho así. Todas las pruebas de la tabla anterior se pueden reproducir en el navegador.

---

## 7. Glosario mínimo

- **DOM:** representación en memoria del HTML que JavaScript puede leer y modificar.
- **`validity`:** objeto que expone el estado de validación nativa de un control.
- **`setCustomValidity`:** añade un mensaje de error propio a un control (vacío = sin error).
- **`FormData`:** recoge los campos del formulario por su `name` para revisión o envío.
- **Regex:** patrón para comprobar texto (`/^[6789]\d{8}$/`).
- **`Promise` / `async-await`:** manejo de operaciones asíncronas (aquí, el envío simulado con retardo).
- **`localStorage`:** almacenamiento persistente del navegador por origen.
- **ARIA:** atributos (`aria-invalid`, `aria-describedby`, `aria-current`...) que aportan información semántica a las tecnologías de asistencia.

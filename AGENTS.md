# Mi agenda interactiva — contexto para Codex

Recopilación: 1 de diciembre de 2026. Idioma del producto y del trabajo: español.

## Cómo usar este archivo

Este documento conserva decisiones del proyecto, no certifica que todas estén implementadas. Antes de modificar la aplicación, inspecciona el código, el estado de Git y las instrucciones aplicables. Conserva los cambios del usuario. Las instrucciones actuales del usuario prevalecen sobre este contexto histórico.

- **Confirmado:** petición explícita del usuario en las conversaciones revisadas. No equivale a terminado.
- **Propuesta:** idea sugerida sin aceptación explícita localizada, o presentada expresamente para el futuro.
- **Pendiente:** decisión, integración o validación que todavía necesita resolverse o comprobarse.
- **Reportado:** comportamiento o prueba descritos por el asistente o el README; no constituyen una nueva verificación.

No conviertas una maqueta, un botón, una captura, una respuesta del asistente o una lista de funcionalidades en prueba de funcionamiento. No presentes una propuesta como requisito aprobado. No implementes todo este documento de forma automática: aplica lo pertinente a la tarea solicitada.

## ZIP y exportación del proyecto — instrucción del usuario de 1 de diciembre de 2026

No generar ni actualizar ZIP de la agenda durante el desarrollo del proyecto inicial, incluido `mi-agenda-deploy.zip`. Queda revocada cualquier instrucción anterior de mantener un ZIP actualizado. El usuario hará el ZIP de exportación cuando finalice el proyecto inicial. No ejecutar automáticamente flujos de empaquetado o publicación que regeneren ese ZIP. Esta regla no afecta a las copias JSON de datos de la aplicación ni a la generación de `dist/local-bundle.js` para la apertura local.

## Fuentes y alcance

### Actualización confirmada: Inicio y navegación (diciembre de 2026)

El usuario aprobó añadir Inicio con cuatro bloques (tareas prioritarias, estudio de hoy, próximos exámenes y horario), navegación lateral plegable en escritorio y navegación inferior Inicio/Agenda/Pendientes/Más en móvil. Conservar el cuaderno, anillas, vistas y stickers. Personalizar permite elegir Inicio o Mi agenda como pantalla de apertura. Los resúmenes comparten datos y cálculos con las vistas existentes; no crear copias independientes. Cambios implementados localmente; 23 pruebas automáticas aprobadas. Revisión visual y dispositivo físico pendientes; no publicado y sin ZIP.

Se revisaron las conversaciones disponibles del proyecto Agenda Interactiva, incluyendo los mensajes anteriores de la conversación de desarrollo:

1. **Diseñar agenda digital**, ChatGPT, `6b087ff7-19fc-83eb-9832-1b1bef894de9`: idea inicial y corrección de la prioridad automática. [Conversación](chatgpt-conversation://6b087ff7-19fc-83eb-9832-1b1bef894de9).
2. **Construir prototipo de Mi agenda**, Codex, `01a2194c-f9db-7281-86d1-8733cd53a9b8`: encargo del prototipo y cambios posteriores sobre estética, horario, reconocimiento, personalización, acceso de prueba, estudio, notas y apertura local.
3. **Crear contexto agenda**, ChatGPT, `6b0f45d4-babc-83ed-b858-490f300449cf`: petición de reunir el contexto; la lectura devuelve también el título genérico «New chat». [Conversación](chatgpt-conversation://6b0f45d4-babc-83ed-b858-490f300449cf).
4. **Comprueba el acceso al proyecto**, Codex, `01a233a7-c8bd-7332-9430-e68b419b9a68`: comprobación de carpeta; no aporta decisiones funcionales nuevas.
5. Petición actual de crear este AGENTS.md, incluyendo privacidad de menor y criterios UX y pruebas.

Se leyeron además `README.md` y `package.json` y se comprobó la estructura local. No se auditó el funcionamiento del código ni se ejecutaron pruebas de la aplicación para redactar este archivo. Las imágenes adjuntas antiguas no se han inspeccionado en esta recopilación; su contenido visual exacto no se debe reconstruir por suposición. No se incluyen correos personales ni fotografías de la menor.

## Propósito y alcance confirmado

El nombre elegido es **Mi agenda interactiva**. Es una agenda escolar y planificador para ayudar a la alumna a organizar deberes, exámenes y estudio, reduciendo la duplicación de lo anotado a mano en su agenda de clase.

Debe poder personalizarse para cada alumno: materias, códigos, dificultad, colores y horario. No asumir el curso, el horario real ni la disponibilidad diaria a partir de ejemplos. Los datos de demostración deben estar claramente identificados y poder eliminarse.

El objetivo de distribución incluye Android mediante Play Store y uso en iPhone mediante enlace web. El encargo inicial pide prototipo web adaptable a iPhone y escritorio, arquitectura PWA y almacenamiento local. Esto no demuestra que exista un paquete Android ni una publicación en tiendas.

## Requisitos confirmados

### Calendario, libro y navegación

- Calendario con vistas de dos días, semana y resumen mensual; navegación por fechas.
- Estética de agenda de papel, anillas y efecto de pasar hojas. La petición posterior concreta sombras/perspectiva en escritorio y deslizamiento suave en móvil.
- En móvil vertical, la petición más reciente exige **un día por pantalla**, deslizamiento horizontal y anillas en el lateral izquierdo. No considerar suficiente apilar las dos hojas si sigue ocurriendo en el código.
- Navegación inferior fija en móvil, cómoda para el pulgar. Pestañas ligeras con fondos neutros e indicador de la activa.
- Cabecera compacta, con protagonismo del cuaderno. Quitar textos decorativos innecesarios, el subtítulo «Un pequeño paso cada día» y el aviso general de prototipo. Esto no autoriza a ocultar límites reales del reconocimiento o los recordatorios.
- Usar «Estudiar hoy», evitando «Un ratito de estudio» y un tono infantil. Fecha con «de» en minúscula.
- Controles claros para pasar página; lápiz o menú para editar, evitando flechas que parezcan enlaces externos.
- El botón `+` de una página debe ofrecer **Añadir deberes** y **Añadir examen**. El asistente reportó que el examen toma la fecha de esa página; verificarlo al tocar ese flujo.
- Mantener apertura local mediante doble clic en `dist/index.html`, además del acceso mediante enlace. No confundir apertura local con todas las capacidades de una PWA servida por HTTPS.

### Horario y asignaturas

- Horario escolar editable con botón de edición; mostrar los días de la semana y permitir horario opcional los sábados y domingos.
- Poder editar nombres y número de asignaturas, incluyendo optativas; no limitar el curso a siete materias.
- Poder elegir el orden de las asignaturas **en cada día**, no un orden único para toda la semana.
- La configuración, relativamente estable durante el curso, debe poder ocultarse y no dominar la pantalla.
- La tabla escolar se propuso como referencia y después el usuario aclaró que **no es obligatorio usar una tabla**.
- En Personalizar, reunir nombre, color, código/abreviatura y dificultad de cada materia, con acción para añadir asignatura. Mostrar la dificultad de forma fácil de comparar; se sugirieron botones 1–6 o estrellas como alternativas de interacción.
- No sustituir un horario real guardado por el ficticio de demostración.

### Prioridad automática de deberes

La corrección del usuario rechaza dejar al alumno la elección diaria de la prioridad. La petición explícita del prototipo concreta este orden:

1. Tareas vencidas y con entrega hoy.
2. Tareas de asignaturas que se imparten mañana, respetando una fecha límite explícita.
3. Resto de tareas pendientes.

Dentro de cada grupo: dificultad descendente; después fecha límite y antigüedad. Orden inicial solicitado: **Matemáticas → Biología en inglés → otras asignaturas de dificultad media → Lengua → Francés → Inglés**. La dificultad se configura en ajustes, no mediante una elección diaria de prioridad.

El README describe una interpretación concreta: entrega explícita posterior a mañana mantiene la tarea en el tercer grupo; sin fecha explícita, se calcula la siguiente clase posterior al día en que se mandaron los deberes. Si no existe esa clase, la tarea queda sin fecha en pendientes. Tratar esto como comportamiento documentado que debe verificarse y conservarse salvo cambio solicitado, no como permiso para inventar fechas.

No reemplazar esta lógica por un orden global exclusivamente por entrega ni por un botón opcional de «elige por dónde empezar». Reprogramar el día de trabajo no debe cambiar silenciosamente la fecha límite ni eliminar la urgencia de una tarea vencida.

### Deberes y pendientes

- Deberes persistentes y marcables como realizados; panel global de pendientes.
- Una tarea sin completar no debe desaparecer al cambiar de día o de página.
- Aviso suave tipo post-it para tareas anteriores sin hacer, con acciones para llevar el trabajo a hoy o a la próxima clase.
- Diferenciar el día de trabajo de la fecha de entrega. Si no hay próxima clase configurada, no inventarla.
- Estimación de duración de cada tarea y contador del tiempo empleado.
- Los contadores de progreso deben aclarar el intervalo que representan; no mezclar sin explicación tareas visibles con completadas de otros días.

### Reconocimiento manuscrito, códigos y dictado

- Objetivo: fotografiar la agenda escolar y convertir las anotaciones manuscritas en tareas, interpretando asignatura, página y ejercicios. Ejemplos iniciales del usuario: `M` para Matemáticas y `L` para Lengua.
- El primer encargo aplazó el OCR real. Después el usuario pidió continuar con **Reconocimiento inteligente**: cámara, OCR manuscrito, diccionario de abreviaturas, correcciones y dictado, disponible en **iPhone y Android**. Por tanto, sigue siendo un requisito solicitado, no una función descartada ni una integración demostrada.
- Acceso destacado «Escanear agenda» junto a «Añadir deberes», sin depender de una pestaña completa de reconocimiento. Configuración de códigos integrada con las materias.
- El usuario reportó que el dictado no pedía permiso ni transcribía. Debe funcionar o explicar de manera clara la falta de soporte, el permiso denegado o el error, conservando una alternativa de entrada manual.
- La consulta sobre Gemini/visión multimodal y su coste fue una exploración, **no una elección de proveedor ni autorización de gasto o de envío de fotos**. No conservar como hecho la afirmación de que es prácticamente gratuito.
- Tener códigos configurados no garantiza reconocer correctamente la letra. Una foto de apoyo, una transcripción manual o el dictado no son OCR de imagen. Reconocer trazos dibujados en pantalla tampoco equivale a reconocer una fotografía manuscrita.

### Exámenes, estudio y repaso

- Mostrar próximos exámenes y días restantes mediante una barra o aviso visible.
- Planificar estudio por contenido y días disponibles. Caso base solicitado: 10 páginas en 5 días, 2 páginas al día, si no se reserva repaso.
- Trabajar con primera y última página, ambas incluidas. El usuario reportó repartos que superaban el rango: no duplicar ni inventar páginas, ni exceder la última página.
- Autoevaluación rápida: **Leído**, **Esquema**, **Me lo sé**, accesible también desde los bloques de «Estudiar hoy» en la agenda.
- Detalles del plan de cada examen en desplegable para evitar que varios exámenes produzcan una pantalla excesivamente larga.
- Reorganización de sesiones incumplidas, aceptada expresamente tras una propuesta: detectar páginas pendientes de sesiones pasadas, contar los días previos al examen, repartir exactamente lo pendiente, mostrar el nuevo plan para revisión y conservar las marcas previas.
- No invadir la fecha del examen con nuevas sesiones ni duplicar páginas ya completadas.
- Reloj sencillo y programador de horario de estudio en configuración. Ejemplo solicitado: estudio de 16:00 a 18:00 y aviso a las 15:55.

**Reglas reportadas, a validar y no confundir con nuevas decisiones del usuario:** el último cambio describe sesión completada cuando tiene las tres marcas, historial de autoevaluaciones al reorganizar, nuevas marcas separadas, reserva de repaso si caben días, aviso de coincidencia con otros exámenes y mensaje si ya no quedan días previos. La compensación automática de la carga entre varios exámenes no está acreditada. Revisar si la definición de «completada» resulta adecuada antes de ampliarla a otros modelos de estudio.

### Notas: calificaciones y anotaciones

- **Calificaciones confirmadas:** registrar notas a partir de los exámenes de la agenda. Verlas reunidas en una tabla con asignatura, fecha y nota editable; calcular media y resaltar resultados que mejorar.
- El umbral inferior a 5 y la media de notas registradas son decisiones reportadas por el asistente, no una definición explícita de ponderaciones académicas. No inventar pesos, medias oficiales o equivalencias.
- **Anotaciones:** el usuario pidió líneas en la página diaria, como en «Para no olvidar». No confundir estas notas libres con las calificaciones.
- Dibujo, fotos en notas y diario privado surgieron como propuestas; no son requisitos aprobados por extensión de la palabra «notas».

### Temas y stickers

- Temas crema/marrón, colorido, pastel y personalizado. Más tarde se pidió probar fondo blanco y se incluyó Blanco entre las opciones de personalización.
- Aesthetic/Papel: referencia crema `#F9F6F0` y marrón `#5C4033`; Vibrante/Pop: colores vivos tipo resaltador. Modo creador con Fondo, Tinta y Detalles y conservación de la elección.
- Cada tarjeta de tema debe mostrar tres muestras reales de su paleta. Modo creador con disposición equilibrada, sin título duplicado y vista previa del contraste.
- Bandeja inferior desplegable de stickers SVG: etiquetas «¡Importante!», «Entregar», «Excursión», «Cumpleaños» y decorativos como estrellas, café, libros y caritas. Uso por arrastre, con interacción accesible en móvil.
- La denominación «funcionales» no establece por sí sola que las etiquetas creen eventos. El README las describe como recordatorios visuales; confirmar antes de añadir automatismos.
- Gestión de datos clara: exportar, importar y eliminar ejemplos con aspecto diferenciado; confirmación para eliminar ejemplos. Índice interno de configuración: Apariencia, Asignaturas y OCR, Copia de seguridad.

## Propuestas y decisiones todavía abiertas

- Motor de OCR/visión, procesamiento local o remoto, costes, límites y política de tratamiento de imágenes. Google Cloud Vision, Gemini, Workers o módulos nativos aparecieron como candidatos, no como selección definitiva.
- PWA, empaquetado Android y distribución final: el destino es confirmado, pero Capacitor, proveedores de sincronización, IndexedDB y bibliotecas de paso de página fueron propuestas técnicas. No imponerlas por estar mencionadas en el historial.
- Sincronización entre dispositivos y push real en segundo plano: previstos para una etapa posterior; no prometer que el guardado local sincroniza ni que un temporizador abierto equivale a push.
- Repaso adaptado al dominio, reserva del último día, reparto según extraescolares y fines de semana, y compensación de varios exámenes: definir reglas completas y casos límite. Parte del repaso figura en lo reportado, pero no todo ese plan avanzado.
- Recompensas, paquetes de stickers desbloqueables y temas exclusivos: expresamente ideas futuras. Colecciones especiales/Kiwi e importar PNG: propuestas.
- Modo «agenda escolar» o «agenda normal»: posibilidad futura del usuario.
- Preparar mochila, proyectos divididos en pasos, biblioteca de recursos, rutinas, objetivos, integración con actividades educativas y vista de curso: propuestas iniciales no confirmadas como encargo.
- De las cinco mejoras sugeridas posteriormente, solo se localizó aceptación de reorganizar sesiones de examen. Plan según tiempo disponible, cierre del día, estimaciones aprendidas y resumen imprimible siguen como propuestas.
- Precisar tratamiento de festivos/vacaciones, horario real, copias entre dispositivos, conflictos entre pestañas, escala/ponderación de notas y permisos de notificación.

## Privacidad de la menor y criterios de implementación

La privacidad se solicita expresamente en esta recopilación. Los siguientes criterios son salvaguardas de trabajo, no una certificación legal ni evidencia de que ya estén implementados:

- Usar datos ficticios en ejemplos, capturas, pruebas y documentación. No añadir al repositorio correos personales, fotos de la agenda real, calificaciones reales ni credenciales.
- En el historial se autorizó acceso de prueba mediante una visitante concreta manteniendo el sitio privado. No convertir ese antecedente en autorización para abrirlo al público, cambiar permisos o publicar nuevas versiones sin atender al encargo vigente.
- Antes de integrar un servicio externo de OCR/dictado, aclarar qué se envía, a quién, para qué y durante cuánto tiempo se conserva. Minimizar datos y eliminación de imágenes cuando dejen de ser necesarias; no transmitirlas silenciosamente.
- Mantener claves fuera del código cliente, archivos publicados, capturas y registros. No prometer procesamiento local si el navegador o proveedor usa un servicio remoto.
- No confundir almacenamiento local con copia de seguridad, cifrado, sincronización ni anonimato. Proteger los datos existentes al actualizar y al migrar el esquema.
- Revisar permisos de cámara, micrófono y avisos, con explicación comprensible y alternativa cuando se denieguen. Cualquier requisito legal de una publicación para menores debe revisarse por separado antes de esa distribución.
- Un OCR debe presentar borradores editables antes de guardar y señalar incertidumbre; nunca inventar números de ejercicio, fechas o materias ilegibles. Este flujo procede de la propuesta inicial y se adopta aquí como criterio de calidad para la integración pendiente.

## Criterios UX y de aceptación para futuros cambios

Estos criterios traducen las solicitudes en comprobaciones; **no son resultados de pruebas ejecutadas**.

| Área | Comprobación mínima |
| --- | --- |
| Calendario | Dos días/semana/mes; cambios de mes y año; fecha correcta; un día por pantalla en móvil vertical; navegación táctil y por controles. |
| Prioridad | Vencidas/hoy antes de mañana y resto; dificultad y desempates; fecha explícita posterior respetada; materia ausente del horario y fin de semana sin fechas inventadas. |
| Pendientes | Tarea sin completar sigue visible tras cambiar fecha y recargar; mover trabajo a hoy/próxima clase conserva la entrega y urgencia. |
| Horario | Nombres y cantidad variables; orden diferente por día; fin de semana opcional; edición ocultable y persistente. |
| Estudio | 10 páginas/5 días sin repaso; rango inclusivo no iniciado en 1; restos, pocas páginas, un día, cero días y fechas inválidas; sin páginas extra. |
| Reorganización | Conserva páginas completadas e historial; reparto exacto de pendientes; revisión antes de aplicar; no genera sesiones posteriores al examen; coincidencias visibles. |
| Calificaciones | Tabla conjunta, edición, media consistente con valores registrados; vacíos no tratados como cero; regla de resaltado explícita. |
| OCR y dictado | iPhone y Android reales; letra irregular y foto deficiente; código desconocido y número dudoso; permiso denegado, falta de soporte y fallo de red; revisar antes de guardar. |
| Avisos | Horario configurable y aviso cinco minutos antes; permisos; explicar y probar diferencias entre app abierta, suspendida y cerrada. |
| Personalización | Paletas reales, vista previa, contraste legible, persistencia sin perder tareas; stickers sin tapar controles. |
| Datos | Recarga, actualización, migración, exportación/importación y eliminación de ejemplos; no borrar datos propios por accidente; verificar límites entre pestañas. |
| Accesibilidad | Teclado, foco visible, etiquetas de controles, lector de pantalla, tamaño táctil y movimiento reducido; no depender solo de color o arrastre. |
| Distribución | Apertura local separada de pruebas HTTP/HTTPS, instalación y modo sin conexión; verificación física iPhone/Android antes de afirmar compatibilidad. |

Comunicar qué se probó, en qué entorno y qué falta. Diferenciar revisión estática, pruebas automáticas, navegador de escritorio, sitio publicado y dispositivo físico. No atribuir a una comprobación de sintaxis una validación de UX o de funcionamiento móvil.

## Evidencia local y guía para trabajar en el repositorio

Comprobado al redactar: la raíz Git es la subcarpeta **`mi-agenda`**, no su carpeta contenedora Agenda Interactiva. Allí están `README.md`, `package.json`, `server.mjs`, `dist/`, `scripts/` y `tests/`. La consulta de estado previa a añadir este archivo no mostró cambios pendientes.

Rutas presentes para orientar la inspección (no implican validación funcional):

- `dist/index.html`, `app.js`, `core.js`, `style.css`.
- `dist/enhancements.js`, `enhancements.css`, `recognition.js`.
- `dist/manifest.webmanifest`, `sw.js`, `icon.svg`, `local-bundle.js`.
- `scripts/build-file-bundle.mjs`.
- `tests/core.test.mjs`, `enhancements.test.mjs`, `recovery.test.mjs`.

Comandos declarados o documentados, que se deben volver a verificar cuando se utilicen:

```sh
npm start
npm test
node scripts/build-file-bundle.mjs
```

`package.json` declara servidor con `node server.mjs` y pruebas con `node --test tests/*.test.mjs`. El README indica puerto local 4173 y regeneración del paquete de apertura directa al cambiar módulos de `dist`. El contenido publicable está documentado en `dist`; no situar este AGENTS.md ahí ni incluir datos privados en paquetes de despliegue.

**Estado reportado, no revalidado en esta recopilación:** el README describe persistencia con localStorage, exportación/importación JSON, falta de fusión entre pestañas y reconocimiento basado en foto de apoyo/transcripción/dictado; no acredita OCR real de fotos manuscritas. También reporta 18 pruebas automáticas y algunas comprobaciones en navegador, dejando pendientes dispositivo físico, instalación, uso sin conexión, copias y accesibilidad. Contiene descripciones anteriores del horario y la vista móvil que pueden haber quedado desactualizadas; contrastarlas con el código y con las solicitudes posteriores de este documento.

La conversación de desarrollo reporta despliegues privados, mejoras de notas y dictado, apertura local y reorganización de estudio. No se comprobó aquí la versión actualmente servida ni sus permisos. No afirmar que nunca se publicó, ni que lo publicado coincide hoy con el repositorio.

Antes de una nueva tarea: inspeccionar solo las áreas afectadas, conservar datos y cambios existentes, implementar el encargo concreto, ejecutar las verificaciones pertinentes y actualizar la documentación si cambia una regla. No marcar requisitos como terminados sin evidencia, ni convertir esta recopilación en una autorización general de publicación o de contratación de servicios.

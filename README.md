# Mi agenda interactiva · prototipo 02

Aplicación estática sin dependencias de ejecución. Las referencias visuales se traducen en papel crema, encuadernación de anillas, pestañas, notas y pegatinas. Las imágenes originales no se redistribuyen.

## Abrir y desarrollar

Para abrir la agenda directamente en el navegador, haz doble clic en `dist/index.html`; la página detecta `file://` y carga un paquete clásico local. Para probarla por HTTP/HTTPS, las funciones del navegador y la PWA, ejecuta `npm start` y abre http://127.0.0.1:4173. Tras cambiar los módulos de `dist`, regenera el paquete de apertura directa con `node scripts/build-file-bundle.mjs`. El directorio publicable es `dist`.

## Funciones

- Dos días, semana y mes; navegación por fechas y transición al pasar hojas. En móvil vertical las dos hojas se apilan y se ocultan las anillas centrales.
- Temas Aesthetic/Papel, Vibrante/Pop, pastel y modo creador con tres colores independientes: fondo, tinta y detalles.
- Crear, editar, completar, reabrir y eliminar deberes. Panel global de pendientes.
- Horario editable por asignaturas presentes en cada día, sin horas ni periodos lectivos en esta fase.
- Prioridad obligatoria: grupo 1 vencidas y entregas hoy; grupo 2 clase mañana con entrega mañana o sin fecha explícita; grupo 3 resto. Dentro del grupo: dificultad descendente, fecha límite ascendente y antigüedad. Las fechas explícitas posteriores a mañana mantienen la tarea en el tercer grupo. Sin fecha explícita se usa la siguiente clase posterior a la fecha en que se mandaron; si no existe, permanece sin fecha en pendientes. El horario no contempla festivos ni vacaciones todavía.
- Dificultades iniciales: matemáticas 6; biología en inglés 5; otras 4; lengua 3; francés 2; inglés 1. Editables únicamente en Personalizar, sin selector diario de prioridad.
- Exámenes, cuenta atrás, reparto exacto de páginas y autoevaluación por sesión. Si queda una sesión pasada sin las tres marcas de autoevaluación, el panel muestra una propuesta revisable para distribuir las páginas pendientes hasta el día anterior al examen. Las páginas ya completadas quedan reservadas; el progreso previo se conserva en un historial y las marcas nuevas empiezan aparte. Si coinciden varios exámenes, la propuesta avisa de las sesiones que se solapan y no modifica los otros planes. Si ya no quedan días antes del examen, no inventa sesiones posteriores: indica que se edite la fecha o se registre lo estudiado.
- Notas por fecha, pegatinas originales SVG en bandeja inferior: ¡Importante!, Entregar, Excursión, Cumpleaños, estrella, café, libros y carita. Se añaden por toque o arrastre; se mueven entre hojas, giran y eliminan. También pueden moverse con las flechas del teclado. Las etiquetas son recordatorios visuales y no crean eventos. Las pegatinas anteriores se conservan.
- Persistencia localStorage con versión de esquema y exportación/importación JSON. No hay cuentas, servicios externos ni sincronización. Las copias sustituyen el estado tras confirmar. No usar dos pestañas a la vez: no hay fusión de cambios concurrentes.
- Ejemplos etiquetados y eliminables desde Personalizar. El horario inicial es ficticio. Se generan fechas relativas al primer acceso, no un horario real de Lucía.

## Arquitectura y PWA

`core.js` contiene reglas puras de fechas, orden y estudio; `app.js`, interfaz y almacenamiento; `style.css`, temas y adaptación. `manifest.webmanifest` y `sw.js` preparan instalación y caché de recursos en HTTPS/localhost. El service worker no almacena datos personales: éstos permanecen separados de la caché de aplicación.

La instalación real en Safari/iPhone y Android, los iconos PNG específicos y el funcionamiento sin conexión requieren validación de dispositivo antes de distribuir. El icono vectorial es provisional. La transición anima una hoja con perspectiva 3D y sombra central; en móvil usa desplazamiento lateral y admite un gesto horizontal. Respeta la preferencia de movimiento reducido. No es una simulación física de papel. No se ha empaquetado una aplicación Play Store.

Reconocimiento inicial: captura local de foto como referencia, dictado del navegador cuando está disponible, transcripción editable, diccionario de códigos/correcciones y preparación de tareas antes de guardarlas. También ofrece escritura con el dedo y reconoce trazos solo en navegadores que implementen la API experimental. La foto no se procesa con OCR manuscrito en esta versión: la web actual no ofrece una API interoperable para leer escritura de una imagen en Safari iOS y Chrome Android. No se sube la foto. Una integración nativa basada en ML Kit sería necesaria para reconocimiento manuscrito real de fotos en ambas plataformas. Dictado requiere la API del navegador y puede depender de conexión/permisos.

## Verificación

18 pruebas automáticas superadas (13 anteriores y 5 nuevas de reorganización de estudio): orden entre grupos y por dificultad; protección de fechas explícitas; desempates; siguiente clase y fin de semana; configuración de dificultad; 10 páginas en 5 días; resto y repaso; un solo día y pocas páginas; reajuste exacto de páginas atrasadas; conservación de sesiones completas y autoevaluaciones previas; reserva de repaso; ausencia de días previos al examen; cambio de mes/año y horario de verano. Comprobación de sintaxis de app.js y sw.js superada.

Verificación real en el navegador integrado: agenda abierta; tema de papel; controles del modo creador; vista de 390 × 844 y de 1280 × 900; bandeja SVG; añadir una estrella y conservarla al recargar; arrastrarla de una hoja a otra y conservar su posición al recargar; trasladar una tarea de ejemplo a hoy manteniendo la entrega vencida. Queda pendiente probar en iPhone físico, gestos táctiles reales, instalación, funcionamiento sin conexión, importación/exportación y accesibilidad con lector de pantalla. Antes de usar con datos importantes, conservar una copia exportada.

## Pendientes de días anteriores

Un post-it reúne tareas no completadas cuyo día de trabajo o entrega ha quedado atrás. Cada tarea puede programarse para hoy o para su próxima clase, sin modificar la fecha límite. Si no hay clase en el horario, esa opción se desactiva. La prioridad automática se conserva; una entrega vencida sigue en el grupo urgente aunque se programe su trabajo para más adelante. Las tareas programadas vuelven a aparecer en el aviso si pasa ese día y siguen sin completar. El aviso puede ocultarse hasta el día siguiente.

El sistema de recompensas y paquetes desbloqueables queda como propuesta futura: no está implementado ni simulado.


## Reconocimiento de apuntes

En la pestaña Reconocer, la cámara o galería añade una foto de apoyo y el usuario transcribe o dicta una línea por tarea. El diccionario asigna códigos personales (M, BG, etc.) a materias; antes de guardar, cada borrador permite elegir asignatura y corregir título. Los diccionarios viven en localStorage. La API de escritura digital se detecta en tiempo de ejecución y no se presenta como universal. Para OCR de fotografía manuscrita en iPhone y Android falta añadir el módulo nativo ML Kit (Digital Ink reconoce trazos en pantalla, no fotos; para fotos haría falta Text Recognition o un motor de escritura manuscrita apropiado) y empaquetado Capacitor.

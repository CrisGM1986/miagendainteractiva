# Mi agenda interactiva · prototipo 01

Aplicación estática sin dependencias de ejecución. Las referencias visuales se traducen en papel crema, encuadernación de anillas, pestañas, notas y pegatinas. Las imágenes originales no se redistribuyen.

## Abrir y desarrollar

Con Node.js instalado, abre esta carpeta y ejecuta `npm start`. Abre http://127.0.0.1:4173. Para las comprobaciones de lógica: `npm test`. El directorio publicable es `dist`. Usa un servidor HTTP; no abras index.html directamente porque usa módulos.

## Funciones

- Dos días, semana y mes; navegación por fechas y transición al pasar hojas. En móvil vertical las dos hojas se apilan y se ocultan las anillas centrales.
- Temas natural, colorido, pastel y personalizado (color principal y tonos derivados).
- Crear, editar, completar, reabrir y eliminar deberes. Panel global de pendientes.
- Horario editable por asignaturas presentes en cada día, sin horas ni periodos lectivos en esta fase.
- Prioridad obligatoria: grupo 1 vencidas y entregas hoy; grupo 2 clase mañana con entrega mañana o sin fecha explícita; grupo 3 resto. Dentro del grupo: dificultad descendente, fecha límite ascendente y antigüedad. Las fechas explícitas posteriores a mañana mantienen la tarea en el tercer grupo. Sin fecha explícita se usa la siguiente clase posterior a la fecha en que se mandaron; si no existe, permanece sin fecha en pendientes. El horario no contempla festivos ni vacaciones todavía.
- Dificultades iniciales: matemáticas 6; biología en inglés 5; otras 4; lengua 3; francés 2; inglés 1. Editables únicamente en Personalizar, sin selector diario de prioridad.
- Exámenes, cuenta atrás y reparto exacto de páginas en días naturales anteriores al examen, con repaso opcional. Autoevaluación por sesión: lectura, esquema y dominio. Cambiar los parámetros del plan reinicia sus marcas. No se redistribuyen automáticamente las sesiones incumplidas ni se compensan otros exámenes.
- Notas y stickers básicos por fecha. Las pegatinas se añaden y eliminan con un toque; no se arrastran ni se redimensionan.
- Persistencia localStorage con versión de esquema y exportación/importación JSON. No hay cuentas, servicios externos ni sincronización. Las copias sustituyen el estado tras confirmar. No usar dos pestañas a la vez: no hay fusión de cambios concurrentes.
- Ejemplos etiquetados y eliminables desde Personalizar. El horario inicial es ficticio. Se generan fechas relativas al primer acceso, no un horario real de Lucía.

## Arquitectura y PWA

`core.js` contiene reglas puras de fechas, orden y estudio; `app.js`, interfaz y almacenamiento; `style.css`, temas y adaptación. `manifest.webmanifest` y `sw.js` preparan instalación y caché de recursos en HTTPS/localhost. El service worker no almacena datos personales: éstos permanecen separados de la caché de aplicación.

La instalación real en Safari/iPhone y Android, los iconos PNG específicos y el funcionamiento sin conexión requieren validación de dispositivo antes de distribuir. El icono vectorial es provisional. La transición es una animación CSS del libro, no una simulación física de papel. No se ha empaquetado una aplicación Play Store.

OCR manuscrito, sincronización y push se indican como no disponibles: no se solicitan permisos de cámara ni notificaciones, no se envían fotos y no hay respuestas simuladas.

## Verificación

9 pruebas automáticas superadas: orden entre grupos y por dificultad; protección de fechas explícitas; desempates; siguiente clase y fin de semana; configuración de dificultad; 10 páginas en 5 días; resto y repaso; un solo día y pocas páginas; cambio de mes/año y horario de verano. Comprobación de sintaxis de app.js y sw.js superada.

El navegador integrado agotó el tiempo al acceder al servidor local; no constituye una validación visual ni de persistencia en un navegador real. Queda pendiente probar en iPhone físico, instalación, funcionamiento sin conexión, importación/exportación y accesibilidad con lector de pantalla. Antes de usar con datos importantes, conservar una copia exportada.

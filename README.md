# Temario Bomberos Madrid

App web de estudio para preparar la oposición de bombero/a conductor/a especialista del Ayuntamiento de Madrid (bases publicadas en el BOAM n.º 9.919, de 11 de julio de 2025).

> **Aviso:** esta es una herramienta de estudio personal y **no oficial**. No está hecha, revisada ni respaldada por el Ayuntamiento de Madrid ni por su Cuerpo de Bomberos. El icono (casco con libro) es un diseño propio de esta app; el escudo de la Villa de Madrid que aparece en él pertenece a su titular. El contenido es un resumen propio del temario y puede contener errores: la referencia válida son siempre las bases de la convocatoria y la normativa y los manuales oficiales.

## Qué hace

- **Hoy**: tarjetas nuevas y repasos espaciados (FSRS), con una pregunta de un dato distinto cada vez.
- **Practicar**: tests por temas o a medida, preguntas de exámenes oficiales, repaso de lo que se resiste y simulacro (90 preguntas en 90 minutos, con más peso para los temas que más cayeron en los exámenes de 2026 y 2021; cada fallo resta 1/3 de acierto).
- **Temario**: los 35 temas (los 36 a 40, de distritos, no están). Cada tema se puede leer como apuntes y abrir su PDF para subrayarlo.
- **Progreso**: cuánto recuerdas, nota aproximada si el examen fuera hoy y temas en los que más fallas.

Funciona en móvil, tablet y PC, se puede instalar como app y se puede usar sin conexión después de haber entrado una vez. El progreso se guarda en el dispositivo y se sincroniza con la cuenta.

## Cómo está hecha

Los archivos de la raíz (`index.html`, `app.js`, `datos.js`, `sw.js`, `estatico/`) **se generan**: no se editan a mano.

```
fuente/        lo que se edita
  app.js, app.css, index.html, sw.js
  version.json      versión y fecha
  temas/tNN.json    tarjetas y preguntas de cada tema
  datos/*.json      tablas, trucos, páginas del PDF, mapas y guías
herramientas/
  montar.py    comprueba el contenido y genera la raíz
  pruebas.py   abre la app en un navegador y prueba lo principal
  hechos.py    agrupa las preguntas que piden el mismo dato
```

Para cambiar algo:

```
python3 herramientas/montar.py
python3 herramientas/pruebas.py
```

Las preguntas nuevas de una tarjeta se añaden siempre **al final** de su lista: el progreso guarda qué preguntas se han acertado por su posición. Si cambia un PDF, hay que subir `PDFV` en `fuente/app.js` para que los dispositivos lo descarguen de nuevo.

Se trabaja en la rama `desarrollo`; GitHub Pages publica `main`.

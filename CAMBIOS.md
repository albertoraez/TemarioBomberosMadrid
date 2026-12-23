# Cambios de la rama `desarrollo` (0.1.69) frente a la versión publicada (0.1.68)

Trabajo de la noche del 23 de diciembre de 2026. Nada de esto está publicado: `main` sigue igual.

## Contenido

| Cambio | Motivo |
|---|---|
| Repuestas unas 1.100 líneas que faltaban en 27 PDF | Había frases cortadas a la mitad. Los artículos y apartados que tu PDF original tapa porque no entran en las bases siguen tapados. El texto se ha escrito en su sitio exacto; ninguna página cambia de número y tus subrayados siguen valiendo. Los dispositivos volverán a descargar los PDF |
| 216 preguntas nuevas | Tarjetas con muy pocas preguntas o con datos que no se preguntaban |
| 1.182 preguntas retocadas | Unas 500 tenían una respuesta que no encajaba con el enunciado («¿Qué es una isla?» → «Dentro del perímetro»). En otras 625 la correcta se adivinaba por ser la más larga: se han escrito opciones falsas creíbles |
| Respuesta corregida: «¿Qué es mejor, pasarse o quedarse corto al frenar?» (tema 28) | Daba por buena «Quedarse corto»; el manual dice lo contrario |
| Pregunta de examen E26-95 | Una opción llevaba pegada la portada del examen. Es la única oficial que se ha tocado, y solo para quitar eso |
| Temas que se contradicen (CO, frecuencia respiratoria, relleno capilar, PAS, exceso de plazas) | Ahora el enunciado dice de qué manual o norma sale, la tarjeta avisa y hay una tabla nueva que los compara |
| Avisos de norma antigua (triángulos y V-16, chaleco, exceso de ocupación, inhibidores) | El manual es anterior al cambio. La respuesta sigue siendo la del temario |
| Artículo 92 del Reglamento de Circulación: autocaravanas | Apartado añadido por el RD 518/2026 |
| Datos añadidos a 5 tarjetas | Salían en preguntas de examen y la tarjeta no los explicaba |

## Método de estudio

| Cambio | Motivo |
|---|---|
| El plan ya no se atasca al acercarse el examen | Simulado hasta febrero de 2028, con 20 minutos casi todos los días quedaban unas 130 tarjetas sin ver. Ahora da tiempo a todas |
| El freno reduce las nuevas a la mitad, pero nunca las para | En la simulación, pararlas deja temario sin ver y baja la nota |
| La previsión de vueltas se calcula simulando día a día | La de antes prometía 9 vueltas cuando salían 3 o 4 |
| Los repasos van antes que las nuevas | Si cortas a mitad, lo que queda sin hacer es lo menos urgente |
| Para dominar una tarjeta hacen falta 3 datos distintos | Dos preguntas sobre lo mismo contaban como dos |
| Al fallar, se repregunta el mismo dato con otras palabras | Antes podía preguntar otra cosa y el fallo quedaba sin comprobar |
| Fallar y salir cuenta como fallo | Antes se borraba |
| «Cómo vas», «Temas en los que más fallas» y «Tarjetas que se te resisten» | Para saber dónde poner el tiempo |
| Los test se guardan a medias | Si cierras la app, sigues donde estabas y con el reloj parado |
| Simulacro repartido como los exámenes | De 1 a 5 preguntas por tema según lo que cayó en 2026 (cuenta el doble) y 2021, con una arriba o abajo de margen. Antes pesaban más los temas con más preguntas en la app |
| Test cortos con todos los temas elegidos por igual | Antes salían más los temas con más preguntas. «Mis fallos» sigue empezando por lo que más fallas |

## Fallos arreglados

- 15 preguntas de cuatro opciones ponían siempre la correcta en la A.
- Restaurar una copia después de borrar el progreso no servía: la sincronización lo volvía a borrar.
- El primer ajuste que cambiabas al abrir la app no llegaba a los demás dispositivos.
- Dos cuentas en el mismo dispositivo mezclaban su progreso.
- Con opciones largas, «Continuar» quedaba fuera de la pantalla.
- Al día siguiente seguía la pantalla de ayer.
- En el ordenador, el teclado contestaba test en pausa o avanzaba la sesión con el PDF abierto.
- «Tarjeta completa» pintaba en rojo la respuesta buena.
- «Salir» en el mapa del tema daba por vista una tarjeta que no habías leído.
- «Estudiar este tema a continuación» cambiaba el plan para siempre sin avisar.

## Diseño, rapidez y uso sin conexión

- Arranca unas tres veces más rápido en un móvil lento.
- Se abre y se estudia sin conexión. Los dibujos se guardan solos; los PDF, con un botón en Ajustes.
- La sincronización gasta muchos menos datos: solo baja o sube si hay cambios.
- El botón Atrás del móvil vuelve a la pantalla anterior en vez de cerrar la app.
- Aviso cuando hay una versión nueva.
- En los test, lo elegido se marca en azul: el rojo queda para los fallos.
- Mejor contraste, botones más fáciles de tocar y tablet a ancho completo.

## Para el mantenimiento

- `fuente/` y `herramientas/`: el código se edita por partes y se monta con un comando. Antes todo estaba en un solo archivo.
- `herramientas/pruebas.py`: 97 comprobaciones automáticas, incluida una simulación de 13 meses de estudio.

## Lo que no se ha hecho

- Temas 36 a 40, como pediste.
- El PDF del tema 27 está en tu cuenta privada y no se ha revisado: puede tener los mismos huecos.
- No se ha probado en un iPhone o Android reales, solo en Chrome con pantallas de esos tamaños.
- No se han tocado los datos de Supabase.

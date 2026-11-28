# Guía de calle · Arrels Fundació — Entrega para el jurado

Carpeta preparada para abrir y presentar la demostración de la guía pública de recursos de calle de Arrels Fundació (Barcelona), con respaldo completo sin conexión.

## Contenido de esta carpeta

1. **`presentacion-demo-en-vivo.pdf`** — Presentación final (5 diapositivas principales + 2 de reserva con costes y autoría del equipo).
2. **`guia-duchas-ciutat-vella.pdf`** — Guía personalizada A4 (11 páginas) generada desde el botón de la web con el motor PDF de Guy Kahalani (`arrels-pdf-generator-api`) para la búsqueda **Duchas + Ciutat Vella**: incluye exactamente los 6 centros reales `[6, 8, 10, 11, 22, 25]` y los 3 Servicios Sociales `[1, 2, 3]`, sin fichas ficticias.
3. **`guia-completa-arrels.pdf`** — Guía completa A4 (72 páginas) generada desde el botón de la web con el motor PDF de Guy Kahalani (`arrels-pdf-generator-api`), sin fichas ficticias (`[41]` excluida).
   - *Nota de cobertura transparente:* cubre 39 de las 40 referencias reales de partida; la referencia `[4]` (`Centro de día Meridiana`) queda excluida por el validador geográfico oficial de Barcelona (`CartoBCN`) porque la fuente declara distrito `Sant Andreu` mientras sus coordenadas (`41.41495, 2.18657`) caen `46,18 m` dentro de `Sant Martí`. La web informa de esta discrepancia sin alterar los datos originales y la incluirá automáticamente al corregirse en origen.
4. **`LEEME.md`** — Esta hoja de apertura y alternativas sin conexión.

## Cómo abrir la demo

### En red local (Wi-Fi del evento)
- **Guía pública (móvil o escritorio):** `http://192.168.30.98:8421/`
- **Vista de demostración con la sede publicada (`Espai Paral·lel Dutxes · FICTICI`):** `http://192.168.30.98:8421/?demo=1&resource=res_41`
- **Vista del jurado con filtro Duchas (actualización automática cada 8 s):** `http://192.168.30.98:8421/?demo=1&services=duchas`

### Alternativa local en el mismo equipo (`localhost`, no depende de la Wi-Fi)
- **Guía pública:** `http://127.0.0.1:8421/`
- **Vista de demostración (`res_41`):** `http://127.0.0.1:8421/?demo=1&resource=res_41`
- **Vista del jurado (Duchas):** `http://127.0.0.1:8421/?demo=1&services=duchas`

## Alternativas sin conexión (Plan B)

- **Presentación:** abrir directamente `presentacion-demo-en-vivo.pdf` desde esta carpeta.
- **Hojas PDF A4 listas para consultar o imprimir:** abrir directamente `guia-duchas-ciutat-vella.pdf` o `guia-completa-arrels.pdf`.
- **Consulta en el navegador sin red:** cualquier pestaña ya abierta y cualquier PDF descargado desde la web quedan guardados localmente en el navegador (Service Worker + caché `IndexedDB` por búsqueda exacta, con fecha de descarga y sin sustituir una búsqueda por otra). Si cae la API externa de publicación, el servidor sigue sirviendo la última copia aprobada con aviso explícito y fecha.

## Notas de alcance y autoría

- **Fuente de datos aprobados, API y panel de revisión/publicación:** Moreno Lawrence.
- **Motor generador de guías PDF A4:** Guy Kahalani (`arrels-pdf-generator-api`).
- **Asistente conversacional:** Alex Fernández (enlace oficial de WhatsApp `https://wa.me/15551653752` visible y verificado en el botón «Preguntar por WhatsApp» de la guía pública; respuesta automática del bot aún pendiente de validación recibiendo un mensaje en WhatsApp).
- **Web pública móvil, mapa híbrido con pictogramas, consulta sin conexión e integración:** Héctor y equipo de la web.

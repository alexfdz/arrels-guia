# Guía de Calle Arrels · Hoja de entrega final (Hack the Map · Barcelona)

**Versión entregada (reserva auditada):** `main@47437df` (+ cierre H4 en el mismo repositorio)
**Publicación aprobada verificada:** `2026-11-28T13:48:45.388Z` (`28/11/2026, 14:48:45` hora de Barcelona)
**Cobertura pública ordinaria:** **40 centros reales (`[1]`–`[40]`: 37 recursos + 3 Servicios Sociales) y 76 servicios**, con el centro ficticio 41 oculto en la guía, el mapa y los PDF públicos.

---

## 1. Enlaces de la demostración (servidor en puerto `8421`)

> **Aviso importante de red:** las direcciones `192.168.30.98` son **locales a la red Wi-Fi del evento** (dependen de estar conectado a la misma Wi-Fi y de que este portátil mantenga el servidor arrancado).

| Uso | URL en la Wi-Fi del evento | URL en el portátil de demo |
| --- | --- | --- |
| **Guía pública (40 centros reales, sin fichas ficticias)** | `http://192.168.30.98:8421/` | `http://127.0.0.1:8421/` |
| **Demo en directo · alta sede real con Duchas (pictograma ducha)** | `http://192.168.30.98:8421/?services=duchas` | `http://127.0.0.1:8421/?services=duchas` |
| **Demo en directo · alta sede real con Comer (pictograma plato)** | `http://192.168.30.98:8421/?services=alimentacion` | `http://127.0.0.1:8421/?services=alimentacion` |
| **Vista de demostración con sedes ficticias (antes y después)** | `http://192.168.30.98:8421/?demo=1&services=duchas` | `http://127.0.0.1:8421/?demo=1&services=duchas` |
| **Enlace directo de ensayo · ficha 41 (`FICTICI · sin atención al público`)** | `http://192.168.30.98:8421/?resource=res_41` | `http://127.0.0.1:8421/?resource=res_41` |
| **PDF público completo (40/40 reales, reserva sin red)** | `http://192.168.30.98:8421/api/public/pdf?mode=full` | `http://127.0.0.1:8421/api/public/pdf?mode=full` |
| **PDF filtrado · Duchas + Ciutat Vella (paridad exacta web/PDF)** | `http://192.168.30.98:8421/api/public/pdf?mode=filtered&services=duchas&districts=Ciutat+Vella` | `http://127.0.0.1:8421/api/public/pdf?mode=filtered&services=duchas&districts=Ciutat+Vella` |

### Guion rápido de la escena en directo (alta de nueva sede)
1. **Antes de publicar:** deja abierta en la pantalla del jurado la URL prefiltrada según el servicio que vayas a dar de alta:
   - Si la sede nueva es **real** y ofrece **Duchas**: `http://192.168.30.98:8421/?services=duchas` (o `?services=alimentacion` si ofrece **Comer**).
   - Si la sede nueva lleva etiqueta **`FICTICI` / demo**: abre `http://192.168.30.98:8421/?demo=1&services=duchas` (o `?demo=1&services=alimentacion`), así el jurado ve aparecer el pin con estilo `FICTICI` sin contaminar la guía ordinaria (`/`) ni el PDF.
2. **Al publicar desde el panel del equipo:** **no recargues manualmente la página**. La web consulta la API cada **8 segundos** sin caché (`no-store`). En el ensayo aislado la sede nueva apareció en **~2,6 s** y un segundo servicio sobre la misma sede actualizó el pin (sin duplicarlo) en **~6,4 s**.
3. **Si el pin nuevo cae fuera del encuadre del mapa:** arriba aparece automáticamente una franja verde (**«Nuevo centro publicado en directo»**) con el botón **«Centrar en mapa»** (lleva el mapa directamente al pin nuevo en zoom 15) y **«Ver ficha»**. También puedes pulsar **«Ajustar»** o **«BCN»** en la esquina superior derecha del mapa.
4. **Plan B sin conexión / si cae el túnel:** abre `presentacion-arrels.pdf` y los PDFs locales `guia-arrels-duchas-ciutat-vella.pdf` y `guia-arrels-completa-40.pdf` de esta misma carpeta.

### Para personas que cierran el navegador y se quedan sin internet
- En la red **Wi-Fi HTTP del evento** (sin HTTPS), los navegadores permiten mantener la guía mientras la pestaña siga abierta, pero no reabrirla desde cero tras cerrar el navegador sin red.
- **Solución fiable sin conexión:** descargar la **Hoja PDF** desde el botón principal (*«Hoja PDF (sin red)»*) o compartir directamente los archivos incluidos en esta carpeta:
  - `guia-arrels-duchas-ciutat-vella.pdf` (búsqueda *Duchas + Ciutat Vella*: `[6, 8, 10, 11, 22, 25]` + Servicios Sociales `[1, 2, 3]`)
  - `guia-arrels-completa-40.pdf` (guía completa: `[1]`–`[40]`)

---

## 2. Arranque local y recuperación de la última publicación aprobada

Requisitos: **Python 3.9+** (sin dependencias externas para arrancar ni generar PDF).

```bash
# Arranque estándar (conectado a la API pública vigente y accesible en la Wi-Fi del evento)
python3 -B server.py --host 0.0.0.0 --port 8421
```

### Cambiar de host de la API pública en un solo lugar
- Por parámetro al arrancar:
  ```bash
  python3 -B server.py --host 0.0.0.0 --port 8421 --public-api-base https://NUEVO-HOST-DEL-EQUIPO
  ```
- O editando la única constante `DEFAULT_PUBLIC_API_BASE` en `guia_arrels/public_source.py`.

### Qué ocurre si cae el túnel o la API del piloto (recuperación)
1. **Automático tras la primera descarga válida:** el servidor guarda la última publicación pública aprobada en `data/public_api_last_snapshot.json` (fuera de Git). Si el túnel cae o el servidor se reinicia, cualquier visitante nuevo sigue viendo los 40 centros reales, el mapa y el PDF con el estado explícito **«Última copia disponible»** y la fecha de publicación/guardado.
2. **Carga manual desde exportación pública auténtica:** si se despliega en una máquina limpia mientras el piloto no responde, se puede inicializar el respaldo verificado con:
   ```bash
   python3 -B server.py --host 0.0.0.0 --port 8421 --seed-approved-snapshot /ruta/publicacion-arrels.json
   ```

---

## 3. Contenido de esta carpeta de entrega (sin credenciales ni datos privados)

- `presentacion-arrels.html` — Presentación de 5 diapositivas en formato fijo 16:9 (abre **100 % sin internet** con sus imágenes en `assets/`; navegación con flechas `←`/`→`, `Espacio` o pantalla completa).
- `presentacion-arrels.pdf` — Copia estática PDF 16:9 de las 5 diapositivas lista para proyectar o enviar.
- `guia-arrels-completa-40.pdf` — Guía completa impresa en A4 blanco y negro (`40/40` referencias reales `[1]`–`[40]`, sin ficha 41).
- `guia-arrels-duchas-ciutat-vella.pdf` — PDF filtrado de la búsqueda *Duchas + Ciutat Vella* (`[6, 8, 10, 11, 22, 25]` + Servicios Sociales `[1, 2, 3]`).
- `assets/` — Logo oficial de Arrels (`Logo_Arrels_negre.png`) y capturas reales de la versión entregada.

*Nota de atribución:* esta entrega cubre la **web pública, el mapa híbrido offline, el generador PDF A4 y la integración con la API pública**. La gestión del panel/API piloto y el canal de WhatsApp corresponden a los compañeros responsables de esos módulos.

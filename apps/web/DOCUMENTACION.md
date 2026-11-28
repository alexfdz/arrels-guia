# Guía de Calle Arrels · Hack the Map (Barcelona)

Prototipo funcional completo para el reto de **Arrels Fundació** (*Hack the Map · 28 de noviembre de 2026*), construido desde la perspectiva de una trabajadora de Arrels que recibe cambios de horario de entidades y necesita **comparar antes y después, corregir, devolver o aprobar** desde una pantalla sencilla, garantizando que **el mapa digital y el PDF imprimible conservan la versión anterior hasta su validación**.

Lema oficial: **`#nadiedurmiendoenlacalle`**

> **Paquete de entrega final (H4, listo para proyectar y compartir sin credenciales):** consulta la carpeta [`entrega-final-arrels/`](./entrega-final-arrels/) — contiene la presentación offline de 5 diapositivas (`presentacion-arrels.html` + `presentacion-arrels.pdf`), las 2 guías PDF sin conexión (`guia-arrels-completa-40.pdf` y `guia-arrels-duchas-ciutat-vella.pdf`) y la hoja de entrega (`HOJA-ENTREGA.md`).

---

## 1. Arranque en frío (1 comando, cero dependencias externas)

Requisitos reales: **Python 3.9+** (librería estándar: `http.server`, `sqlite3`, `zlib`). `Pillow` (ya disponible en el entorno) se usa opcionalmente para incrustar `Logo_Arrels_negre.png` en el PDF; si no estuviera instalada, el PDF sigue generándose en texto/vector sin fallar.

```bash
python3 -B server.py
```

Opciones útiles:
- Cambiar puerto: `python3 -B server.py --port 8425` (o `PORT=8425 python3 -B server.py`)
- Usar una base de datos limpia aparte: `python3 -B server.py --db .tmp_eval/demo.db`

Al arrancar por primera vez sobre una base de datos nueva, se carga automáticamente una muestra real procedente de `https://www.arrelsfundacio.org/es/guia-practica/` (14 fichas activas: 11 recursos + 3 puntos de Servicios Sociales) y **2 propuestas `[DEMO]` pendientes** en la bandeja de revisión para poder probar el circuito de inmediato.

---

## 2. Accesos locales de demo por rol

Con el servidor en marcha en `http://127.0.0.1:8421`:

| Rol | URL local | Cuenta requerida | Para qué sirve |
| --- | --- | --- | --- |
| **Persona usuaria / ciudadanía (Guía pública)** | `http://127.0.0.1:8421/` | **Ninguna** (sin registro ni cookies de seguimiento) | Consultar mapa vectorial offline-ready + listado, filtrar por varios servicios y distritos, ver siempre Servicios Sociales, guardar copia sin conexión y descargar PDF completo o filtrado. |
| **Integración en WordPress de Arrels** | `http://127.0.0.1:8421/?embed=1` | **Ninguna** | Vista limpia lista para enlazar o incrustar desde `arrelsfundacio.org/guia-practica/`. |
| **Trabajadora de Arrels (Backoffice)** | `http://127.0.0.1:8421/arrels` | `laura` / `arrels2026` (revisora)<br>`equip` / `arrels2026` (administración) | Bandeja de revisión (comparativa ANTES vs DESPUÉS, vista previa pública, corregir, devolver o aprobar), gestión de recursos/servicios (crear, editar, activar/desactivar sin borrar), notas internas separadas, historial y exportar/importar. |
| **Entidad colaboradora (URL compartible)** | `http://127.0.0.1:8421/entidad`<br>(o `/entidad?recurso=<id>`) | **Ninguna** (URL compartible, solo crea propuestas `pending`) | Enviar un cambio de horario pre-rellenado o proponer un recurso nuevo. Nunca altera la guía pública hasta que Arrels lo apruebe. |

---

## 3. Circuito principal (demo cronometrada de 3 minutos)

1. **Sesión pública (sin cuenta) — ANTES de aprobar (`http://127.0.0.1:8421/`):**
   - Comprobar **Centro de día Meridiana (Sant Martí)**: en duchas figura el horario publicado oficial (`De lunes a sábado de 9 h a 11 h`).
   - Filtrar por **`Duchas e higiene` + `Ciutat Vella` + `Sant Martí`** y pulsar **«Descargar PDF filtrado»**. Confirmar que el PDF lleva el logo de Arrels, mapa vectorial monocromo, fecha de generación, bloque de Servicios Sociales y el horario antiguo (`9 h a 11 h`).
   - Probar un filtro con **0 coincidencias** (ej. `Consigna` + `Les Corts`): comprobar el aviso claro y que el bloque **Servicios Sociales de referencia** sigue visible en mapa, lista y PDF.
   - Pulsar **«Guardar copia sin conexión»**: se guarda únicamente el catálogo público validado con marca de fecha y hora para consultar sin datos móviles.
2. **Sesión separada de trabajadora de Arrels (`/arrels`, `laura` / `arrels2026`):**
   - Abrir **«1. Bandeja de revisión»**.
   - Seleccionar la propuesta `[DEMO]` de **Hospital de Campanya Santa Anna** (con dato de animales marcado como `Desconocido`), escribir motivo y pulsar **«Devolver a la entidad»** -> la guía pública permanece intacta.
   - Seleccionar la propuesta `[DEMO]` de **Centro de día Meridiana**: revisar la tabla **ANTES vs DESPUÉS**, la caja **SOLO USO INTERNO ARRELS** (contacto de coordinación), la **Vista previa de qué leerá la persona usuaria**, corregir un detalle inline en el bloque 3 (sigue pendiente) y finalmente pulsar **«Aprobar y publicar en mapa y PDF»**.
3. **Volver a la sesión pública (recargar `/`) — DESPUÉS de aprobar:**
   - Recargar la página: el mapa y la ficha de Meridiana ya muestran el nuevo horario validado; Santa Anna sigue con el original; ninguna nota ni contacto interno aparece en la web, el snapshot offline ni el PDF.
   - Descargar de nuevo el PDF filtrado y comprobar que recoge automáticamente el nuevo horario.

---

## 4. Pruebas automatizadas y muestras PDF listas sin conexión

### Suite automatizada (entorno aislado en directorio temporal)
```bash
SANDBOX=1 PYTHONDONTWRITEBYTECODE=1 python3 -B -m unittest discover -s tests -v
```

### Muestras PDF generadas en `samples/` (abren 100 % sin red e imprimen en blanco y negro)
- `samples/guia-arrels-completa-demo.pdf` — Guía completa publicada con mapa vectorial de Barcelona, logo y fecha.
- `samples/guia-arrels-filtrada-ciutatvella-santmarti.pdf` — Selección personalizada (`Duchas e higiene, Consigna` en `Ciutat Vella, Sant Martí`).
- `samples/guia-arrels-cero-coincidencias.pdf` — Selección con `0` coincidencias (`Consigna` en `Les Corts`) demostrando la permanencia del bloque de Servicios Sociales.
- `samples/evidencia-pdf-antes-aprobacion.pdf` y `samples/evidencia-pdf-despues-aprobacion.pdf` — Evidencia capturada en navegador del mismo filtro antes y después de la aprobación de Laura.

---

## 5. Procedencia de datos y manejo de valores desconocidos

- **Fuente real:** Páginas oficiales de `https://www.arrelsfundacio.org/es/guia-practica/` (`higiene/`, `protege-tus-cosas/`, `alimentarte/`, `descansar/`, `recursos-mujeres/`, `animales/`), consultadas el **28/11/2026**. Cada ficha conserva `source_label`, `source_url` y `last_verified_at`.
- **Valores desconocidos:** Ningún teléfono, política de acceso con animales o adaptación a mujeres ausente en la fuente ha sido inventado; figuran explícitamente como `unknown` (`Desconocido`) y se pueden dejar así al editar o proponer cambios.
- **Cambios de demostración:** Las dos propuestas precargadas en bandeja llevan la etiqueta explícita `[DEMO]` y no reemplazan a los datos publicados mientras no se aprueben. No se envía ningún dato al Jotform real.

---

## 6. Contrato exacto de entrada/salida y sustitución de catálogo

### Endpoints principales
- `GET /api/public/guide?services=duchas,consigna&districts=Ciutat+Vella,Sant+Mart%C3%AD&women=0&pets=0&q=` -> JSON estrictamente público (`resources`, `social_services`, `counts`, `map_geometry`, `generated_at`). Nunca emite `internal_notes` ni `internal_contact`.
- `GET /api/public/pdf?mode=full|filtered&services=...&districts=...` -> `application/pdf` generado al vuelo desde SQLite publicado.
- `GET /api/public/offline-snapshot` -> Volcado JSON público (sin campos internos) para guardado offline en el dispositivo.
- `POST /api/proposals` -> Recibe una propuesta de entidad (`target_resource_id` opcional + `submitted_by_name`, `submitted_by_contact`, `entity_comment`, `payload`) y crea una fila `status='pending'` sin tocar las tablas publicadas.
- `POST /api/auth/login` -> Inicia sesión `HttpOnly` para `/api/admin/*`.
- `GET /api/admin/proposals`, `PUT /api/admin/proposals/<id>`, `POST /api/admin/proposals/<id>/approve`, `POST /api/admin/proposals/<id>/return`.
- `GET/POST/PUT /api/admin/resources`, `POST /api/admin/resources/<id>/toggle`, `POST /api/admin/services/<id>/toggle`.
- `GET /api/admin/export.json`, `GET /api/admin/export.csv`, `POST /api/admin/import`.

### Esquema de catálogo JSON (`arrels-guia-v1`) para sustituir la muestra sin tocar la interfaz
```json
{
  "schema_version": "arrels-guia-v1",
  "resources": [
    {
      "slug": "identificador-unico",
      "name": "Nombre del recurso",
      "district": "Ciutat Vella",
      "address": "c/ Ejemplo, 10, Barcelona",
      "transit": "Metro L3 Liceu",
      "lat": 41.3805,
      "lon": 2.1722,
      "public_contact": "",
      "public_observations": "Acceso directo sin derivación.",
      "is_social_services": false,
      "is_active": true,
      "source_label": "Catálogo oficial Arrels",
      "internal_contact": "Solo uso interno Arrels",
      "internal_notes": "Solo uso interno Arrels",
      "services": [
        {
          "service_key": "duchas",
          "service_type": "duchas",
          "days_schedule": "Lunes a viernes 9 h–12 h",
          "conditions": "Cita previa",
          "women_adapted": "unknown",
          "pets_allowed": "unknown",
          "is_active": true
        }
      ]
    }
  ]
}
```
Desde **Backoffice → Pestaña 3 → Importar catálogo JSON** (marcando sustitución limpia), un catálogo autorizado reemplaza al de muestra sin tocar HTML, CSS ni Python.

---

## 7. Uso sin conexión (offline) para personas con pocos recursos

1. **Guía en papel / PDF descargado:** Un clic descarga un PDF ligero (~13–22 KB) con mapa vectorial en blanco y negro, direcciones, Metro, horarios, condiciones, bloque de Servicios Sociales y fecha de generación. Una vez descargado o impreso en Arrels, funciona **100 % sin conexión**.
2. **Copia offline en móvil:** Con Wi-Fi puntual (p. ej. en el Centre Obert de Arrels o una biblioteca), el botón **«Guardar copia sin conexión»** almacena el catálogo público validado + geometría vectorial del mapa en `localStorage` junto con el Service Worker (`/sw.js`), mostrando siempre la **fecha exacta de la copia** y sin guardar jamás notas internas.

---

## 8. Estimación de puesta en marcha, operación, costes y migración

### Supuestos de partida
- Volumen real de Arrels: **40–80 recursos**, **75–150 servicios**, 2–6 personas editoras de Arrels, ~50–500 consultas diarias públicas (tráfico muy ligero: una única instancia VPS o contenedor pequeño sobra ampliamente).
- Stack 100 % código abierto sin licencias de pago (Python + SQLite + HTML/CSS/JS estándar + mapa vectorial propio sin cuotas de Google Maps API ni Mapbox).

### Puesta en marcha (una sola vez)

| Partida | Coste estimado | Detalle / supuestos |
| --- | --- | --- |
| Implantación en servidor con HTTPS + dominio/subdominio (`guia.arrelsfundacio.org`) | **0 €** (equipo interno/voluntariado) o **600–1.500 €** (10–20 h consultoría única) | Despliegue en VPS europeo (Hetzner/OVH/Scaleway) con Caddy/Nginx + HTTPS automático Let's Encrypt, migración de contraseñas a PBKDF2/Argon2 por usuaria y carga del Excel/catálogo completo. |
| Integración en WordPress de Arrels | **0 €** | Enlace directo o bloque `<iframe>` apuntando a `https://guia.arrelsfundacio.org/?embed=1`. |
| Formación al equipo de Arrels (2 h) | **0 €** (incluida en entrega/voluntariado) | Operación 100 % por interfaz web sin perfil técnico. |

### Operación anual recurrente

| Concepto | Coste mensual | Coste anual | De qué depende |
| --- | --- | --- | --- |
| Servidor VPS gestionado básico (2 vCPU, 2 GB RAM, UE) | 5 € – 12 € | **60 € – 144 €** | Proveedor elegido (p. ej. Hetzner Cloud ~5 €/mes; opciones con descuento ONG/TechSoup pueden acercarlo a 0–5 €/mes). |
| Copias de seguridad automáticas diarias (snapshots cifrados) | 1 € – 3 € | **12 € – 36 €** | Retención deseada (7–30 días); la BD entera pesa `< 5 MB`. |
| Mapas, generación de PDF y base de datos | **0 €** | **0 €** | Sin APIs de mapas de pago ni SaaS cerrados (SQLite + SVG + PDF nativo). |
| Mantenimiento técnico evolutivo / parches SO | 0 € – 80 € (bolsa puntual) | **0 € – 600 €/año** | Si Arrels dispone de soporte IT/voluntariado interno (0 €) o contrata 4–8 h anuales de mantenimiento preventivo. |
| **Total operativo mínimo sostenible** | **~6 € – 15 €/mes** | **~72 € – 180 €/año** | Sin contar bolsa opcional de nuevas mejoras (p. ej. traducción multiidioma automática). |

### Quién mantiene el sistema
- **Día a día (100 % no técnico):** Las trabajadoras y voluntarias de Arrels desde `/arrels` (revisar bandeja, corregir, devolver, aprobar, desactivar recursos). No requieren tocar código, Word ni WordPress.
- **Mantenimiento técnico puntual (2–4 veces/año):** Persona de soporte IT de Arrels o voluntariado técnico para actualizar el sistema operativo del servidor y verificar copias de seguridad.

### Cómo recuperar, exportar o migrar la información
- **Copia de seguridad inmediata (1 archivo):** Toda la información vive en `data/arrels_guia.db` (SQLite estándar). Copiar ese archivo con el servidor detenido o mediante `sqlite3 data/arrels_guia.db ".backup backup.db"` conserva recursos, servicios, propuestas e historial completo.
- **Exportación abierta desde la interfaz (sin técnico):** En `/arrels` → pestaña **«3. Historial, Exportar e Importar»**:
  - **Exportar JSON completo (`arrels-guia-v1`)** para migración a cualquier otra plataforma o restauración íntegra.
  - **Exportar CSV (UTF-8 con BOM)** compatible directamente con Excel y LibreOffice Calc.
- **Recuperación tras desastre:** Levantar `python3 -B server.py --db /ruta/backup.db` en cualquier servidor Linux/macOS restaura todo el servicio en menos de 2 minutos.

---

## 9. Coordinación AETHER y alcance efectivo

- **Estado verificado:** Se comprobó la salud del servidor MCP `aether-sovereign` (`aether_status` → `HEALTHY`) manteniendo estrictamente el aislamiento del concurso (sin alta en flota, sin acceso a ATLAS/chats ni a proyectos ajenos, sin publicación externa).
- **Modo efectivo:** Al invocar `aether_verify_sandbox` sobre este repositorio local, AETHER respondió fail-closed (`UNREGISTERED_REPO_PATH`) al requerir registro previo en NexusDB (`aether_adopt_project`), operación no autorizada por las reglas del concurso (`AGENTS.md`). Siguiendo la instrucción explícita de `AGENTS.md`, se procedió localmente aplicando la misma disciplina de verificación (puerta estática AST sobre todos los `.py`, ejecución `SANDBOX=1 PYTHONDONTWRITEBYTECODE=1`, pruebas en dos sesiones independientes de navegador y aceptación independiente en frío).

---

## 10. Ficha de cierre y aceptación independiente (`d3d4470`)

### 1. Resumen de producto y topología
- **Reto / Duración objetivo:** *Hack the Map · Arrels Fundació* (corte interno 11:30; tiempo total ejecutado `26:30`, de `10:38` a `11:04`).
- **Usuario y decisión principal:** Trabajadora de Arrels (`Laura`) que recibe un cambio de horario de una entidad y debe decidir con seguridad si **corregir, devolver o aprobar** antes de que cambie lo que ven las personas en la calle (mapa y PDF).
- **Producto e interfaz elegidos (y descarte):** Aplicación web local monolítica de 3 vistas conectadas a una sola BD SQLite (`/` guía pública offline-ready ES/CA con mapa vectorial SVG + PDF nativo, `/arrels` bandeja de revisión con comparativa ANTES/DESPUÉS + CRUD sin borrado, `/entidad` formulario compartible). Se descartaron frameworks pesados, APIs de mapas de pago y dependencias de navegador/Word para PDF, priorizando coste casi nulo, cero dependencias externas y legibilidad monocroma sin conexión.
- **Topología ejecutada:** `individual` para construcción (plazo `< 60 min`, núcleo acoplado) + 2 subagentes `browser` aislados (sesión pública sin cuenta vs sesión backoffice Arrels) + 1 subagente independiente limpio (`d3d4470`) para aceptación en frío.
- **Modelos efectivos observados:** Coordinador/constructor (Gemini 4 Neon), sesiones de navegador (Flash), evaluador en frío independiente (Pro).

### 2. Aceptación independiente en frío (solo siguiendo `README.md`)
- **Evaluador ajeno:** Subagente independiente sin lectura previa del código fuente (`11950931-b114-42cc-a68e-3e89e3a61861`), siguiendo únicamente `README.md`.
- **Caso elegido para desmentir la promesa principal:** Intento de bypass de autorización (`401` sin sesión en `/api/admin/*`), `POST /api/proposals` forzando `"status": "approved"` e inyectando notas/contactos internos + payload hostil con XSS (`<script>alert(1)</script>`), caracteres especiales PDF (`(`, `)`, `\`, `€`, acentos) y campos vacíos/`unknown`, verificando aislamiento pre-aprobación (mapa, snapshot offline y PDF), aprobación autenticada, escape seguro, 0 coincidencias + Servicios Sociales y persistencia tras 2 reinicios.
- **Resultado esperado (fijado antes de ejecutar):** Rechazo `401` sin sesión; creación exclusiva como `pending` sin alterar guía ni PDF antes de aprobar; tras aprobar, publicación íntegra con escape HTML/PDF seguro, cero fugas internas, Servicios Sociales siempre visibles, persistencia tras reinicio y `unittest` en verde.
- **Resultado obtenido:** Todas las llamadas `/api/admin/*` sin sesión devolvieron `401`; `POST /api/proposals` creó `#3` en `pending` ignorando `"status": "approved"`; pre-aprobación y tras reinicio #1 hubo `0` fugas y se mantuvo el horario previo; tras login (`laura`/`arrels2026`) y aprobación, mapa, snapshot y PDF reflejaron el cambio con `0` fugas internas, escape HTML/PDF intacto (`bad_paren_lines=0`), 0 coincidencias manteniendo los 3 Servicios Sociales, persistencia tras reinicio #2 y `4/4` tests en `2.710s`.
- **Tiempo empleado:** `02:45` · **Ayuda necesitada:** `ninguna` · **Primer fallo observado:** `ninguno` · **Acción tomada:** `entrega directa`.

### 3. Separación obligatoria de cierre
- **Pruebas ejecutadas (verificadas):**
  - Suite automatizada `SANDBOX=1 PYTHONDONTWRITEBYTECODE=1 python3 -B -m unittest discover -s tests -v`: `4/4 OK` (`2.712s`).
  - Puerta estática AST sobre los 8 archivos Python (`0` incidencias).
  - Prueba real en navegador con **dos sesiones independientes** (`e6497f01` pública sin cuenta + `117c2395` backoffice Arrels): verificado en vivo que mapa y PDF muestran `9 h a 11 h` antes de aprobar, conservan intacto Santa Anna tras devolverlo, y actualizan mapa y PDF a `8:30 h a 11:30 h [DEMO VALIDADO ARRELS]` tras corregir y aprobar; comprobados 0 coincidencias + Servicios Sociales, catalán/castellano, copia sin conexión y viewport móvil `375x812`.
  - Inspección visual y extracción `pypdf` de `samples/evidencia-pdf-antes-aprobacion.pdf`, `samples/evidencia-pdf-despues-aprobacion.pdf`, `samples/guia-arrels-filtrada-ciutatvella-santmarti.pdf` y `samples/guia-arrels-cero-coincidencias.pdf`.
  - Aceptación independiente en frío (`PASS` en `02:45`).
- **Pitch / claridad de demo (juicio de presentación):** Recorrido nítido en 3 minutos (problema de traspaso manual Jotform→Excel→Word→WordPress → prueba real en dos pestañas con el cambio de horario de Meridiana y descarga de PDF antes/después → valor social inmediato: sin registro, offline, B/N y sostenible por ~72–180 €/año).
- **Capacidades pendientes / no verificadas:**
  - Traducción automática de textos libres introducidos en fichas (la interfaz digital alterna ES/CA, pero el contenido de cada servicio se almacena hoy en un solo texto en castellano).
  - Envío automático de correos electrónicos/recordatorios periódicos a entidades (el motivo de devolución queda registrado en BD/bandeja, pero el aviso por email/teléfono es manual en esta fase).
  - Despliegue en servidor HTTPS productivo con credenciales productivas (Argon2/PBKDF2 y rotación de contraseñas fuera de las cuentas demo locales).
  - Verificación física en impresora láser en papel real (se validó visualmente el contraste monocromo en el PDF renderizado).
  - Registro del repositorio en la flota global AETHER (no autorizado por las bases del concurso).

---

## 11. Segunda pasada de usabilidad (v2) y conservación de v1

- **Copia reproducible de v1 conservada en Git:** etiqueta `v1-corte-1130` (commit `1f69484`). Cualquier persona puede volver a la v1 exacta con `git checkout v1-corte-1130`.
- **Auditoría real de v1 en móvil (`375×812`, sin ubicación) antes de editar:**
  - La primera ficha quedaba a `Y = 2027 px` tras 30 controles, `.map-card` con `position: sticky` llegaba a `640 px` (78,8 % de la pantalla) tapando tarjetas y sin cierre, no había enlaces `tel:` ni separación de servicios co-ubicados (Ducha vs Consigna), y bajar el PDF exigía **6.000 px de scroll de vuelta (10 gestos)**. Total antes: **18–19 acciones** (**10 pasos lógicos**).
- **Dos obstáculos principales corregidos en v2:**
  1. **Saturación superior y regreso de 6.000 px hasta el PDF:** cabecera compacta con lenguaje cotidiano (*«1. ¿Qué necesitas hoy?»*, *«2. ¿En qué distrito de Barcelona?»*), enlaces de entidad/Arrels desplazados al pie, filtros avanzados plegables y **barra fija inferior en móvil** con una acción principal siempre a 1 toque (**«Llevar esta guía (PDF)»**) más accesos directos a **«Sin datos»** y **«Serv. Soc.»**. Primera ficha ahora en `Y = 788 px` y `0 px` de scroll de vuelta al PDF.
  2. **Mapa pegado tapando tarjetas y ficha incompleta:** retirado `position: sticky` en móvil con selector **«Ver lista / Ver mapa»**, pines SVG ampliados con índice numerado con dirección bajo el mapa (navegable por teclado `Tab`/`Enter`/`Escape`), y **ficha unificada** estructurada en *«¿Dónde puedo ir?»*, *«¿Cuándo puedo ir?»* y *«¿Qué necesito para que me atiendan?»*, con `← Volver a los resultados` preservando filtros y selección, botones a un toque (`Llamar tel:`, `Google Maps`, animales y mujeres), indicación explícita cuando falta un dato y bloques separados por servicio (`Duchas` vs `Consigna`).
- **Mejora del PDF B/N para lectura solo en papel:** la leyenda del mapa muestra ahora **número + nombre + dirección** (ej. `1. Arrels Fundació · c/ Riereta, 24`) y cada tarjeta separa claramente cada servicio con *DÓNDE IR / Cuándo ir / Qué necesitas*.
- **Evidencia de la prueba de segunda pasada (cambio solo en duchas preservando consigna):**
  - PDF filtrado antes de aprobar: `samples/evidencia-v2-duchas-antes.pdf`
  - PDF filtrado recién generado tras aprobar (nuevo horario de duchas + horario de consigna intacto): `samples/evidencia-v2-duchas-despues-consigna-intacta.pdf`
  - Suite automatizada ampliada: `5/5 OK` (`tests/test_arrels.py`, incluido `test_05_shower_only_update_preserves_consigna_in_map_and_pdf`).

---

## 12. Tercera pasada de producto (v3): mapa híbrido OpenStreetMap + anti-viajes en vano + PDF «10 segundos»

- **Puntos de guardado reproducibles en Git:**
  - `v1-corte-1130` (`1f69484`): primer corte funcional.
  - `v2-segunda-pasada` (`686a45a`): mejora móvil, ficha unificada y preservación de consigna.
  - `v3-producto-final`: esta versión.

### Decisión creativa y problema resuelto
- **Problema observado en móvil (`375×812`) con el escenario real** (*«Necesito ducharme y guardar mi mochila entre Ciutat Vella y Sant Martí antes de quedarme sin internet»*): en v2, los filtros seguían ocultando el mapa y la primera ficha por debajo del primer pantallazo, los 5 resultados parecían pines idénticos sin avisar qué centros **no tenían consigna** (`Meridiana`, `Santa Anna`, `CAS Baluard`), los requisitos bloqueantes (*cita previa el lunes a las 9 h*, *solo consumo activo*, *solo mujeres*) quedaban enterrados en texto corrido, y el PDF cortaba nombres en la leyenda lateral.
- **Alternativas valoradas:** (A) asistente multipaso en 4 pantallas vs. **(B) elegida: «Mapa + Hoja de Bolsillo» estilo Google Maps con semáforo de cobertura/requisitos y mapa híbrido.** Se eligió (B) para que la persona vea el mapa real y el primer centro en la primera pantalla sin perder contexto al cambiar filtros.
- **Cartografía abierta, atribución, claves y costes:**
  - Online: teselas raster abiertas de **OpenStreetMap** (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`). **Atribución:** `© OpenStreetMap contributors` (visible en el mapa y en el pie). **Clave API:** ninguna. **Coste:** **0 €** (uso moderado estándar bajo política de teselas OSM; para tráfico alto en producción se recomienda cache proxy propio o proveedor libre con atribución OSM).
  - **Al cortar la red (probado deteniendo el servidor en vivo):** la app muestra el aviso ámbar con la fecha/hora de la copia guardada (`localStorage`, solo datos públicos), sigue filtrando los 14 recursos, mantiene los 8 pines clicables y abre fichas completas sobre el **respaldo vectorial nativo de Barcelona** (distritos, avenidas principales `La Rambla`, `Av. Paral·lel`, `Gran Via`, `Av. Diagonal`, `Av. Meridiana`, `Pg. Pujades`, barrios y paradas de Metro) más las teselas cacheadas por `/sw.js`. El PDF descargado abre 100 % sin red.
- **Mantenimiento diario y corrección de errores para Arrels (sin perfil técnico):**
  - *Quién actualiza:* cualquier trabajadora o voluntaria autorizada desde `/arrels` (`laura` / `equip`).
  - *Cómo corregir un error o cambio de horario recibido hoy por teléfono:* en `/arrels` → **«Aviso rápido por teléfono: cambiar solo el horario de un servicio hoy»** elige el centro y únicamente el servicio afectado (p. ej. `Duchas`), verifica en pantalla qué otros servicios (`Consigna`) quedan intactos y publica o envía a bandeja en 10 segundos. Si el error viene de una entidad en bandeja, usa el bloque **«3. Corregir propuesta antes de aprobar»** o devuelve con motivo sin tocar lo publicado.
  - *Costes recurrentes:* iguales a la sección 8 (**~72–180 €/año** de VPS + backups; **0 €** en mapas, PDF y base de datos).
- **Evidencia de la Prueba Decisiva (v3):**
  - Antes de aprobar: `samples/prueba-decisiva-v3-antes.pdf`
  - Después de aprobar (nuevo horario de duchas + horario de consigna intacto + mapa ampliado + tabla 10 segundos sin direcciones cortadas): `samples/prueba-decisiva-v3-despues-consigna-intacta.pdf`
- **Auditoría en frío desde cero (solo siguiendo `README.md`) y correcciones aplicadas antes del cierre:**
  - *Fallo más perjudicial detectado para una persona en la calle:* (1) al redactar un horario con `"sin cita previa"`, el detector de alertas generaba un falso positivo **`! Requiere cita previa antes de acudir`** en web y PDF; y (2) el panel rápido de `/arrels` solo editaba `days_schedule` sin mostrar `conditions`, pudiendo dejar una cita antigua contradictoria.
  - *Corregido y cubierto por `test_06_negated_cita_accent_search_and_tel_extraction`:* respeto explícito de negaciones (`sin cita previa`, `no requiere cita`, `sense cita prèvia`), edición conjunta de horario + condiciones en el aviso rápido de `/arrels`, prevención en `/sw.js` de devolver HTML cuando se pulsa `Hoja PDF` sin conexión, búsqueda insensible a acentos y `·` (`paralel`, `forum`, `ciutat vella`), recálculo de alertas en modo offline, extracción del primer número en `tel:` y ajuste de cabecera flexible en `/arrels`. Suite final: **`6/6 OK`**.


---

## 13. Hito 1: Horarios fiables, protección ante propuestas concurrentes y excepciones de un solo día (Barcelona)

- **Referencia auditada conservada en Git:** `v3-producto-final` (`dc6acbf`).
- **Dos problemas resueltos en Hito 1:**
  1. **Propuestas nacidas de una versión anterior (fusión en 3 vías + resolución explícita de conflictos):** cada propuesta guarda `base_version` y `base_snapshot_json`. Al aprobar una propuesta antigua:
     - Los cambios **compatibles** ya publicados en otros campos o servicios (p. ej., un horario de duchas aprobado mientras llega otra propuesta que solo cambia el nombre del centro) se **conservan automáticamente** y se explican en pantalla antes de aprobar.
     - Si dos propuestas modifican el **mismo dato u horario**, el backend bloquea la sobrescritura con **HTTP `409 Conflict`** y la bandeja muestra las tres versiones (original, publicada actual y propuesta) con selección explícita obligatoria y vista previa en vivo antes de publicar.
  2. **Excepciones de un solo día con caducidad automática en fecha de Barcelona (`Europe/Madrid`):** tanto el formulario de entidades (`/entidad`) como el panel rápido de corrección de Arrels (`/arrels`) preguntan en lenguaje sencillo **«Solo este día»** o **«Horario habitual»**. Para «Solo este día» muestran la fecha elegida y cuándo volverá el horario ordinario, almacenan la excepción en `service_exceptions` sin alterar el horario habitual y caducan automáticamente al día siguiente en web, snapshot offline y PDF (también comprobable con `?date=AAAA-MM-DD`).
  3. **Corrección segura de publicaciones equivocadas:** en `/arrels` la trabajadora puede retirar una excepción puntual o corregir un horario habitual con vista previa pública en vivo y preservando intactos el resto de cambios aprobados (nombre, otros servicios como Consigna).
- **Evidencia PDF generada en Hito 1:**
  - `samples/hito1-caso-c-excepcion-un-dia.pdf` — Excepción puntual de duchas (`14:37`–`15:19` solo el `28/11/2026`, vuelta al horario habitual el `29/11/2026`, consigna intacta y cero fugas internas).
  - `samples/hito1-caso-d-correccion.pdf` — Tras corrección desde interfaz por la trabajadora, conservando el nombre aprobado previamente y la consigna.
- **Suite automatizada ampliada:** `10/10 OK` (`tests/test_arrels.py`, incluyendo `test_07`..`test_10` para los casos A, B, C y D).


---

## 14. Hito 1.5: Protección de propuestas antiguas migradas desde `dc6acbf` (sin `base_version` ni instantánea)

- **Problema corregido:** las propuestas pendientes creadas antes de Hito 1 (`base_version = 0`, `base_snapshot_json = ''`) podían sobrescribir cambios posteriores (p. ej. un horario de duchas recién publicado) al aprobarse desde `/arrels`.
- **Solución en dos niveles (sin alterar la base local ni sus pendientes):**
  1. **Base histórica verificable (`inferred_only_v1`):** cuando `version_history` demuestra de forma inequívoca que solo existía `v1` al recibirse la propuesta (p. ej., `v1.created_at <= propuesta.created_at < v2.created_at`), se aplica fusión en 3 vías conservando automáticamente los cambios posteriores compatibles y bloqueando con conflicto explícito los campos contradictorios.
  2. **Origen desconocido (`unknown_base`, fail-closed HTTP `409`):** cuando la versión de partida no puede probarse con fiabilidad, nunca se sobrescribe la ficha actual: la interfaz explica en lenguaje sencillo que se desconoce la versión de partida, muestra dato publicado vs. recibido y permite confirmar campo por campo (con botón rápido *«Marcar todo como Conservar lo publicado ahora»*) qué cambio aplicar conservando el resto. Si la ficha vuelve a cambiar mientras la revisora decide (`expected_current_version`), el servidor rechaza con `409 VERSION_MISMATCH` y pide revisar la nueva versión.
- **Evidencia y regresión:** `12/12 OK` (`tests/test_arrels.py`, incluidos `test_11` y `test_12` generando la BD real con `git archive dc6acbf`) y muestra PDF en `samples/hito1-5-migracion-dc6acbf.pdf`.


---

## 15. Hito 2: Importación asistida desde archivos reales de Arrels (Excel/Word 2026), referencias editoriales `[N]` y privacidad

- **Reserva funcional conservada en Git:** `hito-1-5-migracion-segura` (`3feb7c0`).
- **Fuente real que alimentó la demo local:** lectura estrictamente local (sin modificar originales ni incluirlos en Git) del Excel de respuestas `BDD Recursos - Guia de carrer (2).xlsx`, el Word editorial `ES_GuiaCarrer_2026 (2).docx` y la referencia visual del plano `Guia de carrer_br (2).pdf`, cargando la muestra acotada en **propuestas pendientes de revisión** (nunca publicación directa) sobre una copia desechable de ensayo (`--trial`).
- **Privacidad estricta:** el importador stdlib (`guia_arrels/arrels_import.py`) descarta automáticamente todas las columnas privadas (`Qui truca`, `Persona de contacte`, `Correu electrònic`, `Submission ID`, `Edit Link`) y limpia correos o enlaces Jotform. Ningún dato interno ni el Excel completo entran en Git, JSON público, copia offline ni PDF.
- **Idempotencia en doble importación:** cada propuesta importada guarda `source_key` y `source_fingerprint` (SHA-256 canónico). Reimportar el mismo archivo antes o después de aprobar produce **0 duplicados** y **0 propuestas redundantes**, protegiendo las correcciones manuales posteriores de Arrels; solo si el archivo trae un valor distinto crea una nueva propuesta pendiente.
- **Ambigüedades y referencias editoriales `[N]`:**
  - **Centro de día Meridiana (`[Ref. 4]`):** visible en ficha, mapa y PDF diferenciada del número temporal de filtro (`#1`); separa explícitamente *Descanso / Centro de día* (`9–19 h`) de *Duchas* (`9–11 h` L–S + cita presencial lunes) y avisa en bandeja de las 4 filas históricas en `Av. Meridiana, 197`, la exclusión de `Av. Meridiana, 238` (`[16]` Menjador Social Navas), la variación de nombre (`SERVEI INTEGRAL MERIDIANA`) y la duda *Consigna vs. Correspondencia*.
  - **Passeig de Pujades, 29 (`[Ref. 1]`):** presenta la discrepancia **SIS / SOASS** y el horario ampliado del lunes (`8 h–18 h`) como propuesta pendiente de decisión de Arrels.
  - **Metzineres (`[Ref. 8]`):** correspondencia inequívoca 1 a 1 (`c/ de la Lluna, 3`).
- **Modo copia de ensayo (`--trial`):** `python3 -B server.py --db .tmp_eval/ensayo.db --trial` etiqueta toda aprobación como `[APROBACIÓN SIMULADA · COPIA DE ENSAYO]`.
- **Túnel remoto y decisión pendiente sobre el panel de publicación:** la comprobación de solo lectura sobre `https://d5f74ee673f7de.app.lhr.life` devolvió `HTTP 502 no tunnel`, por lo que la demo local se completó de extremo a extremo sin depender del túnel ni enviar datos a webhooks/paneles remotos. Queda pendiente de decisión con el equipo si la publicación definitiva se integrará contra un panel remoto vigente (cuando haya URL operativa y exportación pública contrastable) o si esta aplicación local/VPS servirá directamente como fuente única para web y PDF de Arrels.
- **Evidencia PDF de ensayo sin datos privados:** `samples/hito2-ensayo-meridiana-ref4.pdf`.
- **Suite automatizada:** `14/14 OK` (`tests/test_arrels.py`, incluidos `test_13` y `test_14`).


---

## 16. Hito 2.5: Conexión a la API pública aprobada del equipo, enlace directo a `res_41` y refresco en vivo

- **Configuración de la base de la API en un solo lugar:** `DEFAULT_PUBLIC_API_BASE` en `guia_arrels/public_source.py` (por defecto `https://glass-value-orleans-infections.trycloudflare.com`), sustituible al arrancar con `--public-api-base <URL>` o la variable de entorno `ARRELS_PUBLIC_API_BASE` (o `--public-api-base local` para modo SQLite local).
  ```bash
  # Modo conectado a la fuente pública aprobada (escucha en red local + localhost)
  python3 -B server.py --host 0.0.0.0 --port 8421

  # Cambiar de host en un solo parámetro
  python3 -B server.py --host 0.0.0.0 --port 8421 --public-api-base https://OTRO-HOST.ejemplo

  # Inicializar el respaldo duradero del servidor desde una exportación JSON pública auténtica
  python3 -B server.py --host 0.0.0.0 --port 8421 --seed-approved-snapshot /ruta/exportacion-publica-aprobada.json
  ```
- **Tres estados claros de publicación y respaldo duradero en disco:**
  1. **Información en directo (`live`):** datos recién obtenidos de la fuente pública aprobada (con fecha/hora de publicación y comprobación automática cada 30 s y al volver a la pestaña).
  2. **Última copia disponible (`cached_backup`):** si el túnel o la API en directo caen, el servidor sirve la última copia pública auténtica persistida en `data/public_api_last_snapshot.json` (fuera de Git), protegiendo incluso a un visitante nuevo tras un reinicio del servidor, e indicando la fecha de la copia en el aviso superior, junto a cada horario en web y en el PDF generado.
  3. **Ninguna copia disponible (`unavailable_no_copy`):** si la fuente en directo no responde y no existe copia pública auténtica guardada en el servidor ni en el dispositivo, se muestra un panel explícito con el teléfono y dirección presencial de Arrels sin mezclar nunca mocks ni la semilla local de 14 fichas.
- **Consumo de `allForDisplay`, ocultación ordinaria de la ficha 41 (`FICTICI`) y enlace de ensayo:**
  - La guía pública ordinaria, el mapa ordinario y el PDF público (`/api/public/pdf`) muestran únicamente los **40 centros reales (`[1]`–`[40]`: 37 centros + 3 Servicios Sociales, 76 servicios)** y **ocultan** la ficha ficticia `res_41`.
  - La ficha 41 conserva su **enlace directo estable** (`/?resource=res_41` o `/recurso/res_41`) y su identidad **`FICTICI · sin atención al público`** (mostrando su pin `41·F` en el mapa únicamente mientras está abierta por enlace directo, y ocultándolo de nuevo al volver).
  - Servicios Sociales (`[1]` SOASS, `[2]` SAIER, `[3]` CAE) permanecen visibles al filtrar e incluso con 0 resultados.
- **Diferencia entre `localhost`/HTTPS y Wi-Fi HTTP para reapertura móvil sin conexión:**
  - En **`http://127.0.0.1` (`localhost`) o en cualquier dominio `https://`**, el navegador considera el origen *contexto seguro*, registra el Service Worker (`static/sw.js`, `arrels-guia-public-v4`) y permite **cerrar/recargar la web sin red** leyendo las 40 fichas y el mapa vectorial desde caché + `localStorage`.
  - En una **IP de red local por HTTP plano (`http://192.168.x.x:8421`)**, los navegadores bloquean el registro de Service Workers por política de contexto seguro: mientras la pestaña siga abierta funciona `localStorage` sin red, pero para **reabrir la URL desde cero sin conexión en el móvil de otro dispositivo** hace falta servirla sobre **HTTPS** (o llevar el PDF ya descargado, que abre 100 % sin conexión en cualquier móvil).
- **Preservación del trabajo local de Arrels:** el backoffice local `/arrels`, el formulario `/entidad` y `data/arrels_guia.db` (con sus propuestas pendientes) permanecen intactos.
- **Suite automatizada ampliada:** `17/17 OK` (`tests/test_arrels.py`, incluidos `test_15`, `test_16` y `test_17` para ocultación de `res_41` en vista/PDF ordinarios, respaldo tras reinicio, estado `unavailable_no_copy` y carga de exportación pública auténtica).


---

## 17. Hito 3: Cercanía móvil sin fricción, prioridad al servicio elegido y claridad sin conexión (`390 px`)

- **Reserva auditada conservada:** `hito-2-5-piloto-real` (`6538107`).
- **Obstáculos reales medidos antes en `390×844` (recorrido del Constructor desde Metro Paral·lel / Raval):**
  1. Sin ordenación por cercanía ni selector manual rápido (`[4]` Meridiana en Sant Andreu aparecía antes que `[6]` Arrels en Paral·lel); llegar al detalle, mapa, ruta y copia offline requería **11 pulsaciones** (8 mínimo sin ficha).
  2. Tarjetas de `705 px` y ficha detallada de `2.175 px` que empujaban los botones hacia abajo y carecían de `Ver en mapa` dentro de la ficha; `Cómo llegar` abría coordenadas crudas sin modo a pie.
  3. Contradicción en centros con cita previa (`! Tienes que pedir cita` seguido de `Acceso directo.`).
  4. Confirmación de `Guardar sin red` fuera de pantalla al estar abajo y sin explicar claramente la diferencia entre pestaña abierta en Wi-Fi HTTP y `Hoja PDF` descargada.
- **Mejoras aplicadas (sin nuevas dependencias cartográficas):**
  - **Selector «Cerca de mí» 100 % en el dispositivo:** botón voluntario de GPS (`navigator.geolocation` en contexto seguro, sin enviar coordenadas al servidor; rechazo gestionado con aviso sereno) + **10 puntos de referencia en 1 toque** (*Paral·lel / Raval*, *Catalunya / Gòtic*, *Arc de Triomf*, *Poble-sec*, *Navas*, etc.) que funcionan siempre en Wi-Fi HTTP y sin conexión, ordenando por **distancia aproximada en línea recta** (`~320 m (en línea recta, aprox.)`).
  - **Prioridad visual al servicio elegido y cero contradicciones:** horario + píldora explícita (`✓ Sin cita previa` / `! Necesita cita previa: ...`) + cierres temporales al inicio; tarjetas reducidas de `705 px` a `~400 px` y ficha de `2.175 px` a `~1.030 px` (otros servicios plegados en `<details>`), con `Cómo llegar (a pie)` (`travelmode=walking` + `origin`) y `Ver en mapa` directos en la ficha.
  - **Aviso móvil visible en pantalla (`#offline-toast`):** explica en lenguaje cotidiano que la pestaña abierta conserva la guía y ofrece acceso directo a **Descargar Hoja PDF (sin red)** para reabrirla incluso tras cerrar el navegador.
- **Evidencia PDF filtrado sin conexión:** `samples/hito3-pdf-duchas-ciutat-vella.pdf` (6 págs., `20.117` bytes, paridad exacta con la web: `[6, 8, 10, 11, 22, 25]` + Servicios Sociales `[1, 2, 3]`, excluyendo centros solo de ropero `[26, 33]` y `41`/`FICTICI`).
- **Privacidad de GPS en enlaces externos:** cuando el usuario activa la ubicación voluntaria del dispositivo (`mode === 'gps'`), se mantiene la ordenación local por distancia pero el enlace externo *«Cómo llegar (a pie)»* incluye únicamente destino y `travelmode=walking` (sin parámetro `origin=`); los puntos públicos elegidos manualmente (p. ej. *Paral·lel / Raval*) sí pueden pasarse como origen.
- **Límite declarado con honestidad:** todas las mediciones de H3 corresponden a **recorridos del Constructor**; la facilidad de uso con personas reales en situación de calle queda pendiente de validar en pruebas presenciales con Arrels.
- **Suite automatizada:** `20/20 OK` (`tests/test_arrels.py`, incluidos `test_18`, `test_19` de paridad exacta Web=PDF para `Duchas` y `Ropero`, y `test_20` de privacidad de enlace GPS/denegado/manual).

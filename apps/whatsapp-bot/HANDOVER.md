# Traspaso: bot de WhatsApp de la guía de calle

> Última actualización: 2026-12-01
> Escrito al cerrar la sesión de Claude `arrels-whatsapp`, que montó el bot durante Hack the Map
> (2026-11-28). El estado de la sección 3 se comprobó el 2026-12-01 a las 20:11. Este repositorio
> es público (D-0008): aquí no hay secretos y nunca deben ponerse.

## 1. Qué es

Un bot que responde por WhatsApp (y por un chat web) preguntas sobre la guía de calle de Arrels:
- **Entrada:** texto o nota de voz, en cualquier idioma.
- **Datos:** solo lo que hay en la guía publicada por el backoffice del equipo.
- **Modelo:** el modelo de lenguaje solo interpreta la pregunta y elige servicios.
- **Respuesta:** nombre, dirección, metro, mapa y horario salen siempre de los datos.
- **Privacidad:** no guarda teléfonos ni mensajes.

Funcionó en directo en la demo del 2026-11-28 a las 17:10. Hizo la sincronización con el
backoffice (un cambio aprobado en el panel salía en la siguiente pregunta, 2 s después) y
respondió notas de voz.

## 2. Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Código del bot | `~/projects/personal/arrels-guia/apps/whatsapp-bot` (monorepo `alexfdz/arrels-guia`, rama `main`) |
| Repo antiguo | `~/projects/personal/arrels-whatsapp`: solo archivo, sin más commits |
| Ramas de pruebas | `whatsapp-bot/python-worker` (Cloudflare Python Worker: no cabe en el plan gratuito, ver §7) y `whatsapp-bot/ts-worker` (puerto a TypeScript, de la sesión `arrels`; estado sin revisar) |
| Proxies de URL fija | `infra/edge/` (Workers `whatsapp-bot.arrels.workers.dev` y `backoffice.arrels.workers.dev`, rutas en el KV `arrels-edge-routes`) |
| Configuración local, no versionada | `apps/whatsapp-bot/.env`: claves de Groq y Meta, token de Cloudflare, `GUIA_API_URL`, `LLM_MODEL`. Plantilla en `.env.example` |
| Datos locales, no versionados | `apps/whatsapp-bot/data/`: `guia.json` (copia de la guía 2026, sacada del .docx), `geocode-cache.json`, `stats.jsonl` (estadística anónima) |
| Servicios en el Mac | `~/Library/LaunchAgents/com.arrels.guia-bot.plist` (uvicorn) y `com.arrels.guia-tunnel.plist` (`scripts/run_tunnel.sh`) |
| Logs | `~/Library/Logs/arrels/guia-bot.log` y `guia-tunnel.log` |
| Propuesta para Arrels (privada) | <https://claude.ai/artifact/V7XvYtBjGJn3zA811rAmco> |
| Proyección de costes (privada) | <https://claude.ai/artifact/K3SDYSde5bJ41bNZ4Lb14h>. Cuentas en la KB, R-0089 |
| KB | `kb/` del monorepo: I-0012, F-0068…F-0072, F-0074, F-0078…F-0086, F-0088, Q-0015…Q-0018, R-0080…R-0084, R-0089…R-0092 |

## 3. Estado actual (2026-12-01, 20:11)

| Pieza | Estado |
|---|---|
| Servicios launchd `guia-bot` y `guia-tunnel` | Corriendo |
| Bot en local (`localhost:8000`) | 200 |
| URL fija del bot (`whatsapp-bot.arrels.workers.dev`) | 200. El túnel se había quedado colgado y lo reinicié a las 20:11 |
| Backend del equipo (`penny-puts-…trycloudflare.com`) | **Caído** (no responde), igual que `backoffice.arrels.workers.dev`, que da 530 |
| Lo que responde el bot ahora | Contesta con la copia local de la guía y avisa de que «No he podido comprobar los horarios actuales». No conoce los centros de prueba que solo existen en el backend (p. ej. «Espai Paral·lel Dutxes») |
| Última respuesta por WhatsApp en el log | 2026-11-29 05:10 |
| Modelo | `openai/gpt-oss-20b` en Groq, plan gratuito (§7.3) |
| Token de Meta | Permanente, de un usuario de sistema (`guia-bot`) |

## 4. Cómo funciona

- **Flujo:** Meta (WhatsApp Cloud API) → `POST /webhook` → firma comprobada con el App secret →
  la nota de voz se transcribe con Groq Whisper → el agente (`agent.py`) llama al modelo con una
  sola herramienta, `buscar_servicios` (`catalog.py`) → `render.py` monta **un único mensaje** →
  Graph API.
- **Solo la guía:**
  - El modelo devuelve IDs y textos traducidos. Un ID que no vino en la búsqueda se descarta.
  - Nombre, dirección, metro, mapa y avisos salen de los datos.
  - Una traducción que cambie cualquier número (horas, días, teléfonos) se sustituye por el
    original en castellano.
  - La intro no puede llevar números.
- **Datos en directo:**
  - `backend.py` lee `GET /api/public/resources` (solo `allForDisplay`) en **cada mensaje**,
    sin caché.
  - Si falla, contesta con la última copia buena o `data/guia.json` y lo marca como no
    verificado.
  - Los avisos generales salen de la copia local (la API ya tiene `generalNotices`, F-0088,
    aún sin usar).
- **Búsqueda:**
  - Filtros cerrados: categoría, etiqueta, distrito, mujeres, animales, nombre, número y
    abierto ahora.
  - Si no hay resultados, se quitan filtros por orden: primero el distrito, luego «abierto
    ahora» y después etiqueta o categoría.
  - Los centros nombrados en el mensaje se detectan sin depender del modelo
    (`mentioned_centres`) y van primero.
- **Respuesta:**
  - Una tarjeta por centro.
  - En emergencias, 112 y todos los avisos de las categorías buscadas.
  - Si se quitó «abierto ahora», una línea fija avisa de que ahora no hay nada abierto.
  - Pie fijo con SOASS y la guía.
- **Privacidad:**
  - El bot no tiene memoria entre mensajes.
  - El número de teléfono solo se usa para responder.
  - `stats.jsonl` guarda día, canal, idioma, tipo y filtros. No guarda texto ni teléfono.
  - Las ubicaciones que mande alguien no se usan.
  - Página `/privacidad`.
- **Chat web:** `/chat` (con `WEB_CHAT=1`) usa el mismo agente. Útil como plan B de la demo.

## 5. Operación

```bash
cd ~/projects/personal/arrels-guia/apps/whatsapp-bot

# Probar sin WhatsApp
uv run --env-file .env guia-bot "¿Qué horario tiene el centro número 6?"

# Tests, lint y tipos (también los pasan los hooks de prek en la raíz del monorepo)
uv run pytest && uv run ruff check . && uv run ty check

# Batería de preguntas difíciles: gasta cuota de Groq, unas 3.000 tokens por pregunta
uv run --env-file .env python scripts/challenge.py scripts/challenge_questions.json /tmp/out.jsonl

# Servicios
launchctl kickstart -k gui/$(id -u)/com.arrels.guia-bot     # reiniciar bot (tras cambiar .env)
launchctl kickstart -k gui/$(id -u)/com.arrels.guia-tunnel  # túnel nuevo + ruta actualizada
launchctl bootout gui/$(id -u)/com.arrels.guia-bot          # parar (ídem con guia-tunnel)
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.arrels.guia-bot.plist  # arrancar
tail -f ~/Library/Logs/arrels/guia-bot.log
```

- **Comprobar que funciona de punta a punta:**
  - `curl -s -o /dev/null -w "%{http_code}" https://whatsapp-bot.arrels.workers.dev/chat` debe
    dar 200.
  - Luego, un «hola» por WhatsApp al número de prueba (+1 555 165 3752) desde un móvil de la
    lista de destinatarios.
- **Cambiar de backend:**
  - Edita `GUIA_API_URL` en `.env` y reinicia el bot.
  - Lo ideal es `https://backoffice.arrels.workers.dev`, reapuntando la ruta con
    `infra/edge/set-route.sh backoffice <url>`.
  - Para comprobar que la ruta es la buena, compara `lastPublishedAt` de `/api/public/meta`.
- **Cambiar de modelo:** pon `LLM_MODEL` en `.env` y cualquier endpoint compatible con OpenAI
  en `LLM_BASE_URL`. La transcripción usa el mismo endpoint (§8).

## 6. Configuración externa

- **Meta**
  - **App:** `guia-calle`, ya publicada. La URL de privacidad es
    `https://whatsapp-bot.arrels.workers.dev/privacidad`.
  - **Webhook:** `https://whatsapp-bot.arrels.workers.dev/webhook`, suscrito al campo
    `messages`.
  - **La app está suscrita a la cuenta de WhatsApp (WABA)** con
    `POST /{WABA_ID}/subscribed_apps`. El WABA_ID es el «Messaging account ID» de API Setup.
  - **Número de prueba:** +1 555 165 3752. Solo contesta a los móviles de la lista de
    destinatarios, unos 5 como máximo (se gestiona en API Setup → To). A los demás les da el
    error 131030.
  - **Token:** permanente, del usuario de sistema `guia-bot` (Business settings → System
    users), con `whatsapp_business_messaging` y `whatsapp_business_management`.
- **Groq:** cuenta personal en plan gratuito. Los límites son por modelo y organización: 200.000
  tokens al día y 8.000 por minuto por modelo. El 2026-11-28 no se podía pasar al plan
  Developer.
- **Cloudflare:**
  - Hay Workers con URL fija (`infra/edge/`).
  - `scripts/run_tunnel.sh` escribe la ruta en el KV con la API de Cloudflare, así que necesita
    `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` en `.env`.
  - No llama a `*.workers.dev`, porque desde este Mac a veces no se llega (§7.5).

## 7. Lo que pasó en la jornada (y qué aprender)

1. **Meta no entregaba mensajes reales**, aunque el webhook estaba verificado y suscrito. Faltaban
   dos cosas: publicar la app (sin publicar solo llegan las pruebas del panel) y suscribirla a
   la WABA. Ya está en el README.
2. **El token temporal de Meta caducó a las 16:00**, unas dos horas después de generarlo. Desde
   entonces se usa el token permanente.
3. **Se agotó la cuota diaria de `gpt-oss-120b`** (200.000 tokens) a las 16:49, entre pruebas,
   la batería de preguntas y los ensayos. Se pasó a `gpt-oss-20b`.
   - Al ser más pequeño, no usaba el filtro por nombre. Por eso se añadió la detección de
     centros nombrados.
   - Se probó `qwen/qwen3.8-27b` como alternativa y fue peor (no buscó en una pregunta en
     francés).
4. **Los procesos se morían con la sesión de Claude.** Pasó con `nohup`, con `disown` y con
   tmux. Desde entonces corren como servicios launchd.
5. **Desde este Mac no se llegaba a `*.workers.dev`** el 2026-11-28 por la tarde. Las conexiones
   a 188.114.96.5 y 188.114.97.5 caducaban; probablemente era el bloqueo de IPs de Cloudflare
   durante el fútbol.
   - Meta, desde fuera, sí llegaba.
   - `run-tunnel.sh` se reiniciaba en bucle al fallar `set-route.sh`. Por eso existe
     `scripts/run_tunnel.sh`.
6. **El backend cambió de túnel varias veces** (`wherever-…`, `glass-value-…`, `penny-puts-…`) y
   se cayó al terminar. El bot lo aguanta, pero conviene que siempre se pase por la URL fija.
7. **Lo que encontró la batería de 17 preguntas** (`scripts/challenge.py`):
   - «dónde dormir esta noche» ofrecía centros de día;
   - «abogado / multa» se trataba como fuera de tema;
   - en violencia de pareja no siempre salían el 016 y el 900 900 120;
   - un centro con varios servicios salía repetido.

   Todo está corregido (commit `dfe9f3e`).

## 8. Pendientes (por prioridad)

**Seguridad y operación**
- [ ] **Rotar `UPDATE_SECRET_WHATSAPP_BOT`** (`infra/edge/.env` + `deploy.py`). Apareció en la
  salida de un `pgrep` durante el diagnóstico del 2026-11-28. `run_tunnel.sh` no lo usa.
- [ ] **Usar un token de Cloudflare con el mínimo permiso** (solo escritura en ese KV) para el
  `.env` del bot, en vez del token de despliegue.
- [ ] **Decidir si los servicios launchd siguen activos en el portátil.** Si no, para los dos con
  `bootout` (§5).
- [ ] **Proteger `/chat` contra el abuso** (límite por IP) o desactivarlo (`WEB_CHAT`) mientras
  la URL fija sea pública: gasta la cuota de Groq.

**Funcionamiento**
- [ ] **Cuando el backend vuelva**, poner `GUIA_API_URL=https://backoffice.arrels.workers.dev` y
  reapuntar la ruta `backoffice` a su túnel.
- [ ] **Leer `generalNotices` de la API** (F-0088) en lugar de los avisos de `data/guia.json`.
- [ ] **Salir del plan gratuito de Groq:** su plan de pago cuando se pueda, o Claude Haiku. Para
  Haiku hacen falta `STT_BASE_URL`/`STT_API_KEY` separados, porque Anthropic no transcribe
  audio. Después, repetir la batería de preguntas.
- [ ] **Fallos que quedan del modelo:**
  - a veces responde en castellano a una pregunta en inglés que no trata de la guía;
  - con «soy mujer y es sábado» ofrece solo servicios para mujeres aunque estén cerrados.
- [ ] **Ampliar la batería** a 150–300 preguntas revisadas con Arrels.
- [ ] **Sugerir a Arrels que añada el 024** (prevención del suicidio) a la guía. El bot no puede
  añadir nada que no esté en la guía.

**Producción** (detalle en la propuesta y la proyección de costes)
- [ ] **Alojamiento:** un servidor pequeño en la UE o Cloud Run con el código actual. En el plan
  gratuito de Workers no cabe (2 s de CPU al importar, el límite es 10 ms). Si se aloja sin
  disco permanente, `stats.jsonl` tiene que pasar a una base de datos.
- [ ] **Meta en producción:**
  - número propio (que no sea el de las abogadas);
  - **elegir almacenamiento en la UE o «no storage» antes de registrar el número**;
  - método de pago o tope;
  - pedir la exención para ONG cuando exista el formulario (Q-0015).
- [ ] **Antes de abrirlo a usuarios:** evaluación de impacto en protección de datos (EIPD) y
  contratos de encargado (Meta, Groq u otro proveedor, alojamiento). También decidir de quién
  son las cuentas y las claves (Q-0017).

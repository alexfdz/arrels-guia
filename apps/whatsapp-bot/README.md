# Guía de calle por WhatsApp

Prototipo del hackathon Hack the Map (2026-11-28) para Arrels Fundació. Permite consultar la guía
de calle escribiendo o mandando un audio a un número de WhatsApp, en cualquier idioma. El bot
responde **solo con servicios de la guía**: nombre, dirección, metro, horario y enlace a Google
Maps.

## Cómo responde

1. WhatsApp entrega el mensaje al webhook (`/webhook`). Si es un audio, se transcribe.
2. El modelo de lenguaje interpreta la pregunta y llama a una única herramienta,
   `buscar_servicios`, con filtros cerrados: categoría, etiqueta, distrito, mujeres, animales
   o nombre. No tiene acceso a internet ni a nada más.
3. El modelo devuelve los IDs de los servicios elegidos y, si la persona no escribe en
   castellano, el texto del horario traducido.
4. El servidor monta la respuesta a partir de los datos:
   - Nombre, dirección, metro y enlace al mapa salen siempre de los datos.
   - Un ID que la búsqueda no haya devuelto se descarta.
   - Una traducción que no conserve exactamente los mismos números (horas, días, teléfonos) se
     sustituye por el texto original en castellano.
5. Se envía **un único mensaje** por pregunta, porque cada respuesta de WhatsApp puede tener
   coste.

## Privacidad

- No hay memoria: cada mensaje se responde de forma independiente.
- No se guarda el número de teléfono, el texto ni el audio. El número solo se usa para
  responder.
- Solo se registra una estadística anónima en `data/stats.jsonl`: el día, el canal (texto o
  voz), el idioma, el tipo de respuesta y los filtros de búsqueda.
- Si alguien comparte su ubicación, no se usa: el bot le pide el barrio o la estación de metro.

## Datos

Mientras no exista la base de datos del backoffice, `scripts/extract_guide.py` convierte el
`.docx` de la guía 2026 en `data/guia.json` (76 servicios, 13 avisos) y geocodifica las
direcciones con Nominatim. `data/` está fuera de git porque la guía tiene todos los derechos
reservados.

```bash
uv run python -I scripts/extract_guide.py <ruta>/es-guia-carrer-2026.docx data/guia.json
```

**Con `GUIA_API_URL`, el bot lee en directo la API pública del backoffice del equipo**
(`/api/public/resources`). Esa API solo devuelve fichas que Arrels ha validado y publicado, y el
bot la vuelve a leer en cada mensaje: lo que Arrels aprueba aparece en la siguiente pregunta,
aunque sea la misma conversación. La API indica además si cada servicio está abierto ahora
(filtro `abierto_ahora`). Se puede pedir un centro por nombre o por su número del mapa. Si la
API no responde, el bot contesta con la última copia buena (o `data/guia.json`) y avisa de que
no ha podido comprobar los horarios actuales. Los avisos generales (comedores municipales, teléfonos de violencia
de género, 112) no están en la API y siguen saliendo de la copia local.

## Puesta en marcha

1. `cp .env.example .env` y rellenar las claves. Por defecto se usa Groq (plan gratuito); sirve
   cualquier proveedor compatible con OpenAI cambiando `LLM_BASE_URL` y `LLM_MODEL`.
2. Probar sin WhatsApp:

   ```bash
   uv run --env-file .env guia-bot "¿Dónde puedo desayunar con mi perro?"
   ```

3. Arrancar el servidor y publicarlo con un túnel:

   ```bash
   uv run --env-file .env uvicorn guia_bot.app:app --port 8000
   ~/projects/personal/arrels-edge/run-tunnel.sh whatsapp-bot 8000
   ```

   El túnel rápido de Cloudflare cambia de URL cada vez que se reinicia. Con el script de
   `arrels-edge`, la URL nueva se registra en un Worker con dirección fija
   (`https://whatsapp-bot.arrels.workers.dev`), que es la que va en Meta. El backoffice del equipo
   se publica igual en `https://backoffice.arrels.workers.dev` (valor de `GUIA_API_URL`).

4. En Meta, ir a WhatsApp → Configuration → Webhook y poner como Callback URL
   `https://<túnel>/webhook`, con el mismo `WHATSAPP_VERIFY_TOKEN`. Después, suscribirse al
   campo `messages`.
5. Publicar la app (App settings → Basic: URL de privacidad `https://<túnel>/privacidad` y
   categoría; después, Publish). Sin publicar, Meta solo envía los webhooks de prueba del panel.
6. Suscribir la app a la cuenta de WhatsApp (WABA). El panel no siempre lo hace, y sin ello los
   mensajes reales no llegan aunque el webhook esté verificado:

   ```bash
   curl -X POST -H "Authorization: Bearer $WHATSAPP_TOKEN" \
     "https://graph.facebook.com/$GRAPH_API_VERSION/<WABA_ID>/subscribed_apps"
   ```

   Para comprobarlo: un `GET` a la misma URL debe listar la app.

## Desarrollo

```bash
uv run pytest && uv run ruff check . && uv run ty check
```

Los hooks de `prek` ejecutan todo esto antes de cada commit.

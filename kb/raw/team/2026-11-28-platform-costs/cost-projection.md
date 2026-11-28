Hack the Map · propuesta del equipo

# Proyección de costes

Cuánto pagaría Arrels al mes y al año por toda la plataforma: el backoffice con su API, la web con el mapa y el PDF, y el bot de WhatsApp. Está calculado para 1.000, 2.000, 8.000 y 60.000 preguntas al mes.

Propuesta del equipo para Arrels Fundació · Hack the Map · 28-11-2026 · Precios consultados el 28-11-2026 · 1 USD = 0,9127 EUR (Banco Central Europeo, 27-11-2026) · Importes sin IVA

- Hasta 1.000 preguntas al mes, toda la plataforma cuesta entre 1 € al mes (con planes gratuitos) y 10 € al mes (con un servidor de pago y copias de seguridad).
- Por encima de 1.000 respuestas al mes, casi todo el coste es la tarifa de WhatsApp: 0,0166 € por respuesta a un móvil español. Con 8.000 preguntas es el 88 % de la factura y con 60.000, el 95 %.
- Si Meta reconoce a Arrels como entidad sin ánimo de lucro, las respuestas son gratis hasta el 31-12-2027 y la plataforma cuesta entre 10 y 56 € al mes. Esa exención todavía no se puede solicitar.
- La IA, la voz, el alojamiento y el número suman unos 56 € al mes con 60.000 preguntas. Lo que no aparece en la factura es el tiempo de la persona que lo mantenga.

## Resumen: total al mes

Una pregunta es un mensaje de una persona y una respuesta del bot. Suponemos que el 20 % llegan como nota de voz. Los totales incluyen todos los componentes y están redondeados al euro. El detalle con céntimos está más abajo.

| Total al mes | 1.000 preguntas | 2.000 | 8.000 | 60.000 |
| --- | --- | --- | --- | --- |
| MínimoPlanes gratuitos mientras aguantan. Sin exención de Meta | 1 € | 19 € | 123 € | 1.032 € |
| Mínimo, con exención de Meta | 1 € | 3 € | 7 € | 53 € |
| RecomendadoServidor de pago, copias de seguridad e IA de pago. Sin exención de Meta | 10 € | 28 € | 132 € | 1.035 € |
| Recomendado, con exención de Meta | 10 € | 11 € | 16 € | 56 € |
| Con programas para ONGExención de Meta y alojamiento donado. Depende de solicitudes que no están concedidas | 4 € | 5 € | 9 € | 49 € |

| Total al año (mes × 12) | 1.000 preguntas | 2.000 | 8.000 | 60.000 |
| --- | --- | --- | --- | --- |
| Mínimo, sin exención | 12 € | 230 € | 1.481 € | 12.388 € |
| Mínimo, con exención | 12 € | 31 € | 86 € | 635 € |
| Recomendado, sin exención | 124 € | 333 € | 1.584 € | 12.425 € |
| Recomendado, con exención | 124 € | 134 € | 189 € | 673 € |
| Con programas para ONG | 45 € | 55 € | 110 € | 594 € |

- Los cuatro volúmenes son escenarios, no una previsión de uso.
- La exención de Meta termina el 31-12-2027. A partir de 2028, las filas «con exención» pasan a ser las de «sin exención», salvo que Meta la prorrogue.
- Los costes únicos de puesta en marcha y las horas de mantenimiento van aparte, más abajo.

## Las tres configuraciones

| Componente | Mínimo | Recomendado | Con programas para ONG |
| --- | --- | --- | --- |
| **WhatsApp** | Conexión directa con Meta. 1.000 respuestas gratis al mes por número; después, 0,0166 € cada una | Igual | Exención de Meta: gratis y sin límite hasta el 31-12-2027 |
| **IA** | Plan gratuito de Groq hasta unas 1.000 preguntas al mes; por encima, Groq de pago | Groq de pago desde el primer día | Igual que el recomendado |
| **Voz a texto** | Plan gratuito de Groq; de pago cuando la IA pasa a pago | Groq de pago | Igual que el recomendado |
| **Bot** | Plan gratuito de Google Cloud Run. Con 60.000 preguntas no llega: servidor pequeño de 5,49 € | Servidor pequeño en la UE, compartido con el backoffice | Alojamiento cubierto por Project Galileo o por créditos de Azure o AWS |
| **Backoffice, API y base de datos** | Plan gratuito de Cloud Run y base de datos gratuita, sin copias de seguridad | El mismo servidor, con copia diaria | Cubierto por los mismos créditos |
| **Web, mapa y PDF** | Alojamiento estático gratuito | Igual | Igual |
| **Número de teléfono** | La línea móvil más barata: 1 € al mes | Línea de contrato: 3 € al mes | Igual que el recomendado |
| **Dominio** | Subdominio de la web de Arrels: 0 € | Igual | Igual |
| Coste fijo al mes | 1,00 €6,49 € con 60.000 preguntas | 9,59 € | 3,00 € |

Recomendamos la segunda. Los planes gratuitos sirven para un piloto, pero tienen tres problemas para un servicio abierto: el de Groq se agota con poco uso, el alojamiento gratuito no incluye copias de seguridad y sus condiciones pueden cambiar sin aviso. La diferencia son unos 9 € al mes.

## Detalle del recomendado

| Al mes | 1.000 preguntas | 2.000 | 8.000 | 60.000 |
| --- | --- | --- | --- | --- |
| WhatsApp, sin exención(preguntas − 1.000) × 0,0166 € | 0,00 € | 16,60 € | 116,20 € | 979,40 € |
| IA · Groq de pago, gpt-oss-120b0,80 $ por cada 1.000 preguntas | 0,73 € | 1,47 € | 5,87 € | 44,03 € |
| Voz a texto · Groq Whisper turbo20 % de notas de voz, 20 s cada una | 0,04 € | 0,08 € | 0,32 € | 2,43 € |
| ServidorBot, backoffice, API y base de datos | 5,49 € | 5,49 € | 5,49 € | 5,49 € |
| Copias de seguridad del servidor20 % del precio del servidor sin verificar | 1,10 € | 1,10 € | 1,10 € | 1,10 € |
| Web, mapa y PDF | 0,00 € | 0,00 € | 0,00 € | 0,00 € |
| Número de teléfono | 3,00 € | 3,00 € | 3,00 € | 3,00 € |
| Dominio, correo de entrada y avisos de caída | 0,00 € | 0,00 € | 0,00 € | 0,00 € |
| Total sin exención de Meta | 10,36 € | 27,74 € | 131,98 € | 1.035,45 € |
| Total con exención de Meta | 10,36 € | 11,14 € | 15,78 € | 56,05 € |

### Detalle del mínimo

| Al mes | 1.000 preguntas | 2.000 | 8.000 | 60.000 |
| --- | --- | --- | --- | --- |
| WhatsApp, sin exención | 0,00 € | 16,60 € | 116,20 € | 979,40 € |
| IAGratis solo en el primer escenario | 0,00 € | 1,47 € | 5,87 € | 44,03 € |
| Voz a texto | 0,00 € | 0,08 € | 0,32 € | 2,43 € |
| Bot, backoffice, API y base de datosCloud Run gratis; con 60.000, servidor pequeño | 0,00 € | 0,00 € | 0,00 € | 5,49 € |
| Web, mapa y PDF | 0,00 € | 0,00 € | 0,00 € | 0,00 € |
| Número de teléfono | 1,00 € | 1,00 € | 1,00 € | 1,00 € |
| Total sin exención de Meta | 1,00 € | 19,15 € | 123,40 € | 1.032,35 € |
| Total con exención de Meta | 1,00 € | 2,55 € | 7,20 € | 52,95 € |

La fila «con programas para ONG» del resumen es IA + voz + número: 3,77 €, 4,55 €, 9,20 € y 49,46 €.

## Componente por componente

### WhatsApp

- Meta cobra por cada mensaje que el bot entrega. Los mensajes que recibe, las confirmaciones de lectura y el indicador de «escribiendo» son gratis.
- Cada número tiene 1.000 respuestas gratis al mes. No se acumulan. Después, cada respuesta a un móvil +34 cuesta 0,0166 € (tarifa vigente desde el 01-10-2026).
- El bot envía un solo mensaje por pregunta. Nunca escribe primero y no usa plantillas, que se pagan aparte.
- La tarifa depende del prefijo del móvil que recibe la respuesta, no de dónde está Arrels. Marruecos: 0,0190 €. Rumanía: 0,0239 €. Hay países más baratos: «resto de África», 0,0033 €.
- Sin método de pago en Meta, el bot deja de responder al llegar a 1.000 respuestas ese mes. Sirve como tope de gasto, pero deja preguntas sin contestar.
- Conectamos directamente con Meta, sin intermediario. Twilio añadiría 0,005 $ por mensaje enviado o recibido y 360dialog, 49 € al mes por número.

| WhatsApp al mes | 1.000 preguntas | 2.000 | 8.000 | 60.000 |
| --- | --- | --- | --- | --- |
| Sin exención, todo a móviles +34 | 0,00 € | 16,60 € | 116,20 € | 979,40 € |
| Con exención de Meta | 0,00 € | 0,00 € | 0,00 € | 0,00 € |
| Si el 30 % va a SIM de MarruecosTarifa media 0,01732 € (+4,3 %) | 0,00 € | 17,32 € | 121,24 € | 1.021,88 € |
| Si el 30 % va a SIM de RumaníaTarifa media 0,01879 € (+13,2 %) | 0,00 € | 18,79 € | 131,53 € | 1.108,61 € |
| Si el 30 % va a SIM del «resto de África»Tarifa media 0,01261 € (−24,0 %) | 0,00 € | 12,61 € | 88,27 € | 743,99 € |

El 71,8 % de las personas que duermen en la calle en Barcelona son de nacionalidad extranjera (encuesta de Arrels, junio de 2025), pero no sabemos cuántas usan una SIM de otro país. Con un 30 % de SIM extranjeras, el coste cambia entre −24 % y +13 % según el país. Suponemos que las 1.000 respuestas gratis se reparten en la misma proporción sin verificar.

**La exención.** Meta mantiene gratis las respuestas, sin límite, del 01-10-2026 al 31-12-2027 para organizaciones sin ánimo de lucro que ella misma identifica. No hay formulario: Meta dice que está preparando una forma de pedir la revisión. Se puede comprobar si Arrels la tiene en el campo `service_pricing_policy` de la cuenta, que valdría `PAID_EXEMPT`.

### IA (modelo de lenguaje)

El prototipo usa el modelo gpt-oss-120b en Groq. Medido hoy con el bot medido 28-11-2026:

- Saludo: 1 llamada, unos 1.040 tokens de entrada y 140 de salida.
- Pregunta con búsqueda: 2 llamadas, entre 2.081 y 2.807 tokens de entrada y entre 275 y 1.268 de salida, con el razonamiento incluido.
- Entre el 5 % y el 10 % de las preguntas necesita una llamada más.

- Pregunta con búsqueda, punto medio: 2.444 de entrada y 772 de salida.
- Mezcla de 90 % búsquedas y 10 % saludos: 0,9 × 2.444 + 0,1 × 1.040 = 2.304 de entrada; 0,9 × 772 + 0,1 × 140 = 709 de salida.
- Reintentos: 7,5 % × media pregunta con búsqueda (1.222 + 386) = 92 de entrada y 29 de salida estimación.
- Media por pregunta: unos **2.400 tokens de entrada y 740 de salida**, 3.140 en total, en 2 llamadas.
- Groq de pago: 0,15 $ por millón de entrada y 0,60 $ por millón de salida. 2.400 × 0,15 + 740 × 0,60 = 804 $ por millón de preguntas, es decir, **0,80 $ (0,73 €) por cada 1.000 preguntas**.
- Con los extremos medidos, entre 0,47 $ y 1,15 $ por cada 1.000 preguntas.

La propuesta de WhatsApp usaba una estimación prudente de 1,34 $ por cada 1.000 respuestas. Con los tokens medidos hoy sale 0,80 $.

### Voz a texto

- Groq whisper-large-v3-turbo cuesta 0,04 $ por hora de audio. Cada petición se factura como mínimo por 10 segundos.
- Suponemos notas de 15 a 20 segundos y contamos 20 segundos por nota. Así queda cubierto el mínimo de 10 segundos de las notas más cortas.
- Cuenta: preguntas × 20 % × 20 s ÷ 3.600 × 0,04 $. Con 60.000 preguntas: 12.000 notas, 66,7 horas, 2,67 $ (2,43 €). Con notas de 15 segundos serían 2,00 $.

### Alojamiento del bot

Hoy el bot corre en un portátil, detrás de una dirección fija de Cloudflare. Vale para la demo, pero si el portátil se apaga, el bot deja de responder. Por cada pregunta, Meta hace unas 4 llamadas al servidor: el mensaje y tres avisos de estado (enviado, entregado y leído). Son 4.000, 8.000, 32.000 y 240.000 llamadas al mes.

**El bot no cabe en el plan gratuito de Cloudflare Workers** medido 28-11-2026. La primera petición gasta unos 2 segundos de procesador solo en cargar la librería de OpenAI y los modelos de pydantic, y el plan gratuito permite 10 milisegundos por petición. Tampoco se puede adelantar esa carga al despliegue, porque la librería usa números aleatorios al cargarse y Workers no lo permite en el arranque. En la prueba, ninguna llamada llegó a Groq. Quedan tres caminos:

1. **Workers de pago con el código actual.** Mínimo de 5 $ al mes por cuenta (4,56 €). Permite 30 segundos de procesador por petición, ampliables a 5 minutos, e incluye 10 millones de peticiones y 30 millones de milisegundos de procesador al mes. En el peor caso, si todas las peticiones pagaran los 2 segundos de arranque, serían 5,68 $ con 8.000 preguntas y 14 $ con 60.000. No lo hemos probado en el plan de pago sin verificar. Habría que guardar la estadística anónima en una base de datos, porque hoy se escribe en un fichero.
2. **Google Cloud Run en su plan gratuito, o un servidor pequeño, con el código actual sin cambios.** El plan gratuito de Cloud Run da 2 millones de peticiones y 180.000 segundos de procesador al mes. Calculamos que llega para unas 18.000 a 36.000 preguntas al mes estimación. Un servidor pequeño en la UE (Hetzner) cuesta 5,49 € al mes y no tiene esos límites.
3. **Reescribir el bot sin la librería de OpenAI ni pydantic,** con llamadas HTTP directas, para intentar que quepa en el plan gratuito de Workers. No está probado y requiere desarrollo sin verificar.

En los totales usamos la opción (b): Cloud Run gratuito en el mínimo y el servidor pequeño en el recomendado. Entre (a) y (b) el total cambia menos de 5 € al mes.

Dos cosas por comprobar en Cloud Run. Por defecto solo da procesador mientras atiende una petición, y el bot contesta a Meta antes de preparar la respuesta. Además, su disco no es permanente, así que la estadística anónima se perdería en cada reinicio.

### Backoffice, API pública y base de datos

- Es la fuente única de datos de la guía: 40 centros y 76 servicios. El equipo de Arrels valida y publica los cambios en un panel. Un punto de entrada recibe avisos de las entidades.
- Hoy corre en el portátil de una persona del equipo. Creemos que está hecho en Node, porque sirve en el puerto 3001, pero no lo hemos confirmado. Tampoco sabemos qué base de datos usa sin verificar.
- La carga es pequeña: una lectura por cada pregunta del bot, las visitas al mapa y al PDF, y unos pocos cambios al mes.
- **Mínimo:** un contenedor en el plan gratuito de Cloud Run y una base de datos gratuita. La de Supabase da 500 MB, se pausa tras una semana sin actividad y no incluye copias de seguridad.
- **Recomendado:** el mismo servidor de 5,49 € que el bot, con la base de datos dentro y copia diaria. Además, una exportación semanal de los datos a otro sitio: la API ya exporta a CSV.
- Una base de datos gestionada con copias diarias (Supabase Pro) cuesta desde 25 $ al mes (22,82 €). Es más del triple que el servidor con sus copias (6,59 €), y para 40 centros no hace falta.

### Web, mapa y PDF

- Son páginas estáticas que leen la misma API. El alojamiento estático de Cloudflare es gratuito y sin límite de peticiones.
- El PDF se genera cuando alguien lo pide. Si se genera en el navegador, no cuesta nada. Si lo genera el servidor, cabe en el mismo servidor o en el plan gratuito.
- No hemos confirmado qué proveedor de mapas usa la web. Los mapas públicos de OpenStreetMap son gratuitos, pero no garantizan el servicio sin verificar.
- El chat web es el mismo bot sin la tarifa de WhatsApp. Cada pregunta cuesta solo la IA: 0,0007 €. Antes de abrirlo hay que protegerlo contra el abuso.

### Número, dominio y otros

- **Número.** Hace falta un número propio que pueda recibir un SMS o una llamada para verificarlo. No necesita datos. Los comparadores dan líneas desde 1 € al mes y de contrato por 3 € al mes sin verificar. Un fijo que Arrels ya tenga también sirve y costaría 0 €. Una tarjeta de prepago puede caducar si no se recarga, y con ella se perdería el número.
- **Dominio.** Un subdominio de la web de Arrels cuesta 0 €. Un dominio nuevo, entre 10 y 15 € al año sin verificar.
- **Correo de entrada.** Los avisos de las entidades pueden llegar por el formulario del backoffice o por correo. Cloudflare reenvía correo a un programa sin coste sin verificar.
- **Avisos de caída.** Hay servicios gratuitos que avisan si la API o el bot dejan de responder sin verificar.
- **IVA.** Los importes van sin IVA, salvo la línea móvil. Si Arrels no puede deducirlo, hay que sumar un 21 % a los servicios.

## Dónde se rompe cada plan gratuito

| Plan gratuito | Límite | Hasta dónde llega |
| --- | --- | --- |
| **WhatsApp** | 1.000 respuestas al mes por número | Se acaba en la respuesta 1.001. Ya no cubre el escenario de 2.000 |
| **Groq, IA**gpt-oss-120b | 200.000 tokens al día, 8.000 por minuto, 1.000 peticiones al día y 30 por minuto | 200.000 ÷ 3.140 = unas 64 preguntas al día (entre 50 y 87) y 2 o 3 por minuto. Con 1.000 al mes (33 al día) aguanta, salvo en días con el doble de uso. Con 2.000 al mes (67 al día) ya no llega |
| **Groq, voz**whisper-large-v3-turbo | 2.000 audios y 28.800 segundos al día; 7.200 segundos por hora; 20 audios por minuto | 1.440 notas de 20 s al día. Con 60.000 preguntas al mes son 400 notas al día. No es el límite que se rompe |
| **Cloudflare Workers** | 100.000 peticiones al día y 10 ms de procesador por petición | Por peticiones llegaría a 25.000 preguntas al día. Por procesador, el bot actual no cabe con ningún volumen (medido hoy) |
| **Google Cloud Run** | 2 millones de peticiones, 180.000 segundos de procesador y 360.000 GiB-segundo al mes | Unas 18.000 a 36.000 preguntas al mes, si cada una ocupa entre 5 y 10 segundos. Cubre hasta 8.000; con 60.000 no llega |
| **Supabase**base de datos | 500 MB, 2 proyectos, pausa tras una semana sin actividad, sin copias | Por tamaño sobra. El riesgo es la pausa y no tener copias |
| **Cloudflare D1 y KV**para la estadística anónima | D1: 100.000 filas escritas al día. KV: 1.000 escrituras al día | D1 sobra. KV se quedaría corto a partir de 1.000 preguntas al día (30.000 al mes) |
| **Portátiles y túnel**la demo de hoy | Ninguno técnico | Si el portátil se apaga, el servicio se cae. No sirve con ningún volumen |

- Los límites de Groq son por modelo y por organización. El chat web, las pruebas y la evaluación gastan de la misma cuota.
- Cuando el plan gratuito de Groq se agota, el bot contesta «Ahora no puedo responder». Ese mensaje también cuenta como respuesta de WhatsApp.
- No proponemos otros planes gratuitos de IA: el de Gemini usa los datos para mejorar sus productos, y eso no vale para estos mensajes.

## Cómo bajar el coste

| Ahorro al mes | 2.000 preguntas | 8.000 | 60.000 |
| --- | --- | --- | --- |
| Conseguir la exención de Meta | 16,60 € | 116,20 € | 979,40 € |
| Llevar al chat web al 30 % de las preguntasLas de profesionales y voluntariado | 9,96 € | 39,84 € | 298,80 € |
| Un modelo a mitad de precioPor ejemplo, gpt-oss-20b | 0,73 € | 2,94 € | 22,01 € |
| Caché del prompt de sistema, como máximo | 0,27 € | 1,10 € | 8,21 € |

- **Pedir la exención** en cuanto Meta abra el procedimiento. Es la medida que más ahorra, con diferencia.
- **Chat web para profesionales y voluntariado.** Suelen tener ordenador o datos. Una pregunta por el chat web cuesta 0,0007 €; por WhatsApp, fuera de las 1.000 gratis, 0,0173 €. Con el 30 % en el chat web: (0,7 × 8.000 − 1.000) × 0,0166 = 76,36 € en lugar de 116,20 €.
- **Un mensaje por respuesta.** El bot ya lo hace. Si enviara además un pin de ubicación o el PDF, serían dos mensajes: con 8.000 preguntas, 249,00 € en lugar de 116,20 €.
- **Elegir el modelo.** Con los mismos tokens, por cada 1.000 preguntas: gpt-oss-20b, 0,40 $; gpt-5-nano, 0,42 $; Claude Haiku 5.5, entre 0,61 y 0,85 $; Mistral Small 4, 0,80 $ precio sin verificar. Solo está medido gpt-oss-120b. La diferencia es de pocos euros al mes, así que conviene elegir por la calidad de las respuestas y por dónde se procesan los datos.
- **Caché del prompt de sistema.** Las instrucciones del bot son iguales en todas las preguntas del día. Groq cobra la mitad por los tokens de entrada repetidos y lo hace de forma automática. Como máximo ahorra 2.000 tokens por pregunta: 0,15 $ por cada 1.000 preguntas, el 19 % del coste de la IA. No hemos medido cuánto se aplica ya sin verificar. En Claude Haiku 5.5 la lectura de caché cuesta la décima parte que la entrada normal.
- **Tope de gasto.** Sin método de pago en Meta, el gasto de WhatsApp no pasa de 0 €. A cambio, el bot se calla al llegar a 1.000 respuestas.
- **Segundo número.** Las 1.000 respuestas gratis son por número. Un número aparte para profesionales tendría las suyas. No hemos comprobado si Meta pone condiciones sin verificar.

## Costes únicos

- **Tarjeta SIM o alta de línea:** entre 0 y 10 € sin verificar.
- **Dominio nuevo,** solo si no se usa un subdominio de Arrels: entre 10 y 15 € al año sin verificar.
- **Pruebas antes de abrir:** una batería de 300 preguntas cuesta 300 × 0,0008 $ = 0,24 $ cada vez que se ejecuta.
- **Tasa de TechSoup,** si se piden los créditos de AWS: una página de TechSoup habla de 95 $ sin verificar.
- **Sin coste en dinero, pero con trabajo:** la cuenta de Meta Business, pasar los dos servidores de los portátiles a un alojamiento, la evaluación de impacto en protección de datos y los contratos de encargado con Meta, el proveedor de IA y el alojamiento.

## Lo que no sale en la factura

Las horas son una estimación razonada. No las hemos medido.

- **Puesta en marcha, una vez:** entre 3 y 8 jornadas de una persona técnica para la cuenta de Meta, el número, el despliegue y las pruebas. La evaluación de impacto y los contratos necesitan además tiempo jurídico que no sabemos estimar.
- **Mantenimiento:** entre 2 y 6 horas al mes. Incluye revisar la factura y la estadística, actualizar el código, renovar credenciales, atender caídas y seguir los cambios de Meta, que cambió sus precios en julio de 2025 y en octubre de 2026. Con servidor propio hay que sumar de 1 a 3 horas al mes para actualizar el sistema y probar que las copias se pueden restaurar.
- **Datos de la guía:** validar los cambios en el panel sustituye al trabajo actual con el formulario, el Excel y el Word. No lo contamos como coste nuevo.
- **Una persona responsable:** alguien tiene que hacerse cargo de la parte técnica, sea voluntaria, del equipo de Arrels o un proveedor. A cualquier tarifa profesional, esas horas cuestan más que la factura de los escenarios de 1.000 y 2.000 preguntas.

## Programas para ONG

| Programa | Qué da | ¿Puede pedirlo una fundación española? |
| --- | --- | --- |
| **Meta, exención de WhatsApp** | Respuestas gratis y sin límite hasta el 31-12-2027 | Lo decide Meta. Nombra a las organizaciones comunitarias sin ánimo de lucro. Todavía no hay forma de pedirlo |
| **Cloudflare Project Galileo** | Las ventajas del plan Business sin coste. La página nombra Workers entre ellas | La página no pone límite de país. Admite organizaciones de derechos humanos y sociedad civil. Se pide a través de una entidad asociada o por formulario. No dice si cubre el uso de pago de Workers |
| **AWS, créditos** | Hasta 5.000 $ por año fiscal, según AWS. Una página de TechSoup habla de 1.000 $ con una tasa de 95 $. No cubre Marketplace | Fuera de EE. UU. se pide a la entidad asociada de TechSoup en cada país. No hemos confirmado que TechSoup España lo tramite sin verificar |
| **Microsoft Azure, créditos** | 2.000 $ al año, según la página de Microsoft en español | La página no detalla los requisitos por país. Un artículo antiguo de TechSoup España hablaba de 3.500 $ sin verificar |
| **Google for Nonprofits** | Workspace sin coste. Los créditos de Google Cloud son discrecionales | España figura como país admitido con requisitos adicionales. TechSoup dejó de validar para Google en 2023 sin verificar |
| **Anthropic y OpenAI** | Descuentos en planes por usuario | No cubren la API, así que no bajan el coste del bot |

El programa que cambia la factura es el de Meta. El alojamiento recomendado cuesta 6,59 × 12 = 79 € al año. Los créditos de Azure o AWS lo cubrirían, pero obligan a desplegar en esa nube y a renovar la solicitud cada año. No sabemos si esos créditos sirven también para pagar el modelo de IA sin verificar.

## Supuestos y cuentas

- Una respuesta del bot por pregunta. El 20 % de las preguntas son notas de voz de 15 a 20 segundos.
- El 90 % de las preguntas lleva búsqueda y el 10 % son saludos.
- En el caso base, todas las respuestas van a móviles +34.
- Mes de 30 días. Año = mes × 12.
- Cambio: 1 EUR = 1,0957 USD, tipo de referencia del BCE del 27-11-2026. 1 USD = 0,9127 EUR.
- El chat web no está incluido en los cuatro volúmenes. Cada pregunta por ese canal suma 0,0007 €.

- WhatsApp: (preguntas − 1.000) × 0,0166 €. Con 60.000: 59.000 × 0,0166 = 979,40 €.
- IA: preguntas × 0,000804 $ × 0,9127. Con 60.000: 48,24 $ = 44,03 €.
- Voz: preguntas × 0,2 × 20 ÷ 3.600 × 0,04 $ × 0,9127. Con 60.000: 2,67 $ = 2,43 €.
- Fijo del recomendado: 5,49 + 1,10 + 3,00 = 9,59 €.
- Recomendado con 8.000 preguntas: 9,59 + 5,87 + 0,32 = 15,78 €. Con WhatsApp: 15,78 + 116,20 = 131,98 €.
- Peso de WhatsApp: 116,20 ÷ 131,98 = 88 %. Con 60.000: 979,40 ÷ 1.035,45 = 95 %.
- Plan gratuito de Groq: 200.000 ÷ 3.140 = 64 preguntas al día. 8.000 ÷ 3.140 = 2,5 por minuto.
- Cloud Run: 180.000 ÷ 10 s = 18.000 preguntas al mes. Con 5 s por pregunta, 36.000.
- Workers de pago, peor caso con 60.000 preguntas: 240.000 × 2.000 ms = 480 millones de ms. (480 − 30) × 0,02 $ = 9 $, más los 5 $ de base.

## Sin verificar

- **El backoffice.** No hemos confirmado en qué está hecho ni qué base de datos usa. El coste supone que corre en un contenedor o en un servidor pequeño.
- **La exención de Meta.** No sabemos si Meta identificará a Arrels. No hay procedimiento para pedirla.
- **Las SIM extranjeras.** No sabemos qué parte de las personas usa una, ni cómo reparte Meta las 1.000 respuestas gratis entre países.
- **Los tokens.** Están medidos hoy con pocas preguntas y solo con gpt-oss-120b. El tamaño de los reintentos es un supuesto. Los costes con otros modelos son cálculos, no mediciones.
- **Las notas de voz.** El 20 % y los 15 a 20 segundos son supuestos. No hay datos de uso real.
- **Groq.** No hemos confirmado si una cuenta de pago conserva algo de cuota gratuita, ni si el plan de pago tiene cuota mensual. Suponemos pago por uso. Tampoco si la caché automática se aplica a las instrucciones del bot.
- **Alojamiento del bot.** La opción (a) no está probada en el plan de pago. La opción (c) no está probada y requiere desarrollo. En la (b), el cálculo de Cloud Run es nuestro y falta comprobar cómo trata el trabajo que el bot hace después de contestar a Meta. No pudimos leer la página de precios de Cloud Run.
- **Hetzner.** El precio de 5,49 € está verificado. El de las copias (20 %) no aparece en la página que leímos, ni las características del servidor.
- **Línea móvil y dominio.** Los precios vienen de comparadores, no de las operadoras. El del dominio es orientativo.
- **Programas para ONG.** Falta confirmar con TechSoup España y con cada proveedor qué puede pedir una fundación española, los importes y si los créditos cubren el modelo de IA.
- **Mapa y PDF.** No sabemos qué proveedor de mapas usa la web ni cómo se genera el PDF.
- **Avisos por correo.** No sabemos si el filtrado automático de los avisos usa IA. Si la usa, ese coste no está incluido, aunque el volumen sería pequeño.
- **Mistral.** El precio viene de un resumen de su página, no de la página.
- **IVA.** No hemos revisado cómo aplica a Arrels.
- **Horas.** Las horas de puesta en marcha y mantenimiento son estimaciones.

## Fuentes

Todas consultadas el 28-11-2026, salvo que se indique otra fecha.

- Meta, [Pricing on the WhatsApp Business Platform](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) (actualizado el 18-11-2026) y tarifas en EUR vigentes desde el 01-10-2026, enlazadas en esa página.
- Groq, [modelos y precios](https://console.groq.com/docs/models), [voz a texto](https://console.groq.com/docs/speech-to-text) (mínimo de 10 segundos) y [caché de prompts](https://console.groq.com/docs/prompt-caching). Límites del plan gratuito: consola de la cuenta del prototipo.
- Anthropic, [precios de Claude](https://platform.claude.com/docs/en/about-claude/pricing). OpenAI, [precios](https://developers.openai.com/api/docs/pricing). Mistral, [precios](https://docs.mistral.ai/inference/pricing) (a través de un resumen).
- Cloudflare, [precios de Workers, D1 y KV](https://developers.cloudflare.com/workers/platform/pricing/), [límites de Workers](https://developers.cloudflare.com/workers/platform/limits/), [Python Workers](https://developers.cloudflare.com/workers/languages/python/) y [Project Galileo](https://www.cloudflare.com/galileo/).
- Google Cloud, [plan gratuito](https://docs.cloud.google.com/free/docs/free-cloud-features). La página de [precios de Cloud Run](https://cloud.google.com/run/pricing) no se pudo leer.
- Hetzner, [Cloud](https://www.hetzner.com/cloud) y [copias de seguridad](https://docs.hetzner.com/cloud/servers/backups-snapshots/overview/). Supabase, [precios](https://supabase.com/pricing).
- AWS, [Nonprofit Credit Program](https://aws.amazon.com/government-education/nonprofits/nonprofit-credit-program/). TechSoup, [AWS](https://page.techsoup.org/aws) y [Google for Nonprofits](https://support.techsoup.org/hc/en-001/articles/46094195149851-Does-TechSoup-support-Google-for-Nonprofits). TechSoup España, [programa de Microsoft](https://techsoup.es/content/cambios-importantes-en-el-programa-de-donaciones-de-microsoft-que-tu-entidad-debe-conocer) (artículo antiguo).
- Microsoft, [Azure para organizaciones sin ánimo de lucro](https://www.microsoft.com/es-es/nonprofits/azure). Google, [Google for Nonprofits](https://www.google.com/nonprofits/about/program-overview). Anthropic, [Claude for Nonprofits](https://www.anthropic.com/news/claude-for-nonprofits). OpenAI, [ChatGPT for Nonprofits](https://help.openai.com/en/articles/9359041-chatgpt-for-nonprofits).
- Banco Central Europeo, [tipos de cambio de referencia](https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml) del 27-11-2026.
- Líneas móviles: [Selectra](https://selectra.es/internet-telefono/movil/barato), [Roams](https://roams.es/telefonia/rankings/tarifa-movil-barata/) y [Xataka Móvil](https://www.xatakamovil.com/comparativa-de-tarifas/me-he-hecho-master-tarifas-casi-gratis-para-contratar-mejor-linea-que-apenas-uso) (comparadores).
- [Twilio](https://www.twilio.com/en-us/whatsapp/pricing) (septiembre de 2026) y [360dialog](https://360dialog.com/pricing) (27-11-2026).
- Arrels Fundació, [Viure al carrer a Barcelona, n.º 6](https://img.arrelsfundacio.org/wp-content/uploads/2026/07/20260520-arrels-informe-2025-v5-comprimido.pdf) (2026).
- Mediciones del prototipo de WhatsApp y de la prueba en Cloudflare Workers, hechas por el equipo el 28-11-2026.

Proyección hecha por el equipo en el hackathon Hack the Map, el 28-11-2026, como propuesta para Arrels Fundació. Los precios cambian: conviene repetir las cuentas antes de decidir.
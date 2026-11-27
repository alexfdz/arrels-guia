# Arrels: acceso a servicios básicos y guía "(Sobre)vivir en la calle en Barcelona"

Investigación para la base de conocimiento del hackathon "Hack the Map" (Capitole Consulting + Arrels).
Fecha de consulta de todas las fuentes: 2026-11-27. Las citas usan claves `[Sx]`; la tabla completa
con URL está en la sección 9. En los PDF se indica la página del PDF (`p. N`), no la numeración impresa.
Lo marcado como **Inferencia:** es interpretación propia, no un dato publicado.

Clave rápida de las fuentes principales:
- [S1] https://www.arrelsfundacio.org/es/el-acceso-a-los-servicios-basicos-para-las-personas-que-viven-en-la-calle-es-cada-vez-mas-dificil-en-barcelona/
- [S3] https://www.arrelsfundacio.org/es/guia-practica/ (índice de la guía web, ES)
- [S4]–[S14] subpáginas ES de la guía (`/es/guia-practica/<categoría>/`)
- [S24] https://img.arrelsfundacio.org/wp-content/uploads/2026/07/20260520-arrels-informe-2025-v5-comprimido.pdf

---

## 1. Resumen

- El 13/11/2026 Arrels publicó la nota institucional "El acceso a los servicios básicos para las personas
  que viven en la calle es cada vez más difícil en Barcelona", firmada por "Arrels Fundació" [S1][S2]. Es
  la presentación de la actualización 2026 de la guía *(Sobre)vivir en la calle en Barcelona*.
- Según la nota, la guía 2026 recoge 40 recursos públicos y privados con 76 servicios básicos a los que se
  puede ir directamente, sin que un trabajador/a social haga una derivación [S1].
- Los datos de la nota indican menos acceso directo que en 2024: duchas de acceso directo de 17 a 15,
  peluquería de 7 a 1, comida de mediodía de 12 a 6. Los desayunos se mantienen en 13. Los espacios de
  descanso diurno son los mismos, pero tienen más requisitos y menos horas, sobre todo en los recursos
  municipales [S1].
- La edición 2026 de la guía **es solo web**: 11 páginas temáticas en ES y CA, más una versión EN que no
  se actualiza desde 2023–2024 [S3][S15][S16]. No encontré PDF ni versión impresa de 2026 (no consta). Sí
  hay PDF de las ediciones de 2019 (guía y mapa) y 2020 (mapa) [S18][S19][S20][S22].
- Cada entrada de la web sigue un patrón fijo: nombre, `Dirección` (con enlace a Google Maps),
  `¿Cómo llegar?`, `Horario` y `Otros`. Con unas pocas líneas de código saqué unas 229 apariciones de
  entradas, que corresponden a unas 53 entidades o servicios distintos, porque hay muchos duplicados entre
  categorías [S4–S14].
- Como dataset está semiestructurado y tiene errores de copia y pega, direcciones y transportes que no
  coinciden entre páginas, versiones CA/ES desincronizadas y horarios en texto libre. Lo que más rápido se
  queda obsoleto son los horarios, las reglas de cita previa y los requisitos [S4–S14][S15].
- El contenido web de Arrels está protegido ("todos los derechos reservados"). Para reutilizarlo como open
  data hace falta una autorización expresa y por escrito [S27].
- El Ajuntament no publica una guía equivalente consolidada (no consta). Lo que hay son fichas de servicio
  en la web de Serveis Socials [S28–S30] y el dataset abierto "Llista d'equipaments de serveis socials"
  (CC BY 4.0, con coordenadas) [S31]. La guía de Sant'Egidio *On menjar, dormir, rentar-se* es más amplia
  (unas 500 direcciones, en papel), pero no filtra por acceso directo [S33][S34].
- Arrels ya tiene otros activos cartográficos: la app ciudadana **Arrels Localizador** para avisar de
  personas que duermen en la calle [S25] y un **mapa colaborativo de arquitectura hostil** en Google My
  Maps, con unos 1.678 elementos [S26].

---

## 2. Artículo: acceso a servicios básicos

### 2.1 Ficha

| Campo | Valor | Fuente |
|---|---|---|
| Título | El acceso a los servicios básicos para las personas que viven en la calle es cada vez más difícil en Barcelona | [S1] |
| Fecha | 13/11/2026 (`article:published_time` 2026-11-13T08:44:34Z; la versión CA salió el mismo día a las 08:43Z) | [S1][S2] |
| Autor | Institucional: "Arrels Fundació" (byline y `schema.org/author`). Portavoces citados: un miembro del equipo de calle y la directora de Arrels | [S1] |
| Idiomas | ES y CA (versión CA: "L'accés als serveis bàsics…") | [S1][S2] |
| Enlaces | Un único enlace, "Descarga la guía", que lleva a la guía web (no a un PDF) | [S1][S2] |
| Informe o PDF enlazado | Ninguno. Los datos de la encuesta proceden del informe n.º 6 *Viure al carrer a Barcelona* (jul. 2026), que la nota no enlaza | [S1][S24] |

### 2.2 Datos

| Indicador | Valor | Fuente |
|---|---|---|
| Años editando la guía | 7 (primera edición en 2019) | [S1] |
| Recursos recogidos en la guía 2026 | 40 recursos públicos y privados | [S1] |
| Servicios básicos recogidos en la guía 2026 | 76 (descanso diurno, alimentación, ducha, lavado de ropa, guardar bolsa y documentación…) | [S1] |
| Personas en calle orientadas por Arrels "el año pasado" (2025) | 1.101; 744 en el centro abierto y 357 por otras vías | [S1] |
| No pueden cubrir las necesidades más básicas (encuesta 2025) | 26 % | [S1]; [S24] p. 5 y p. 16 |
| Les cuesta (difícil o muy difícil) encontrar un lugar cubierto para descansar de día | 58 % | [S1]; [S24] p. 16 |
| Dificultad para acceder a un ropero | 49 % | [S1] |
| Dificultad para acceder a servicios higiénicos | 41 % | [S1] |
| Dificultad para guardar pertenencias o documentación | "más de la mitad" [S1]; 54 % [S24] p. 16 | [S1][S24] |
| Otros resultados de la encuesta (no citados en la nota) | Comer caliente, 54,7 % difícil o muy difícil; contactar con su referente social, 55 %; hacer trámites de documentación, 62 %; conseguir dinero, 83 % (n=633) | [S24] p. 16 |
| Espacios de descanso diurno, 2024 → 2026 | Mismo número de servicios, con más requisitos (en algunos solo se puede descansar si se usa otro servicio, p. ej. la ducha) y horarios reducidos, en recursos municipales | [S1] |
| Personas que viven en la calle en Barcelona | unas 2.000 | [S1] |
| Plazas residenciales (municipales + entidades) | 2.800, todas ocupadas | [S1] |
| Acceso a los centros de primera acogida municipales | En 2019 había 3 de acceso directo con lista de espera; hoy solo con derivación de un trabajador/a social del Ayuntamiento | [S1]; el 2019 se confirma en [S18] p. 3 |
| Tiempo para conseguir plaza en un centro de acogida municipal | Entre 6 y 8 meses (con atención previa de servicios sociales) | [S1] |
| Duchas de acceso directo | 17 (2024) → 15 (2026) | [S1]. La web cuadra: 5 duchas públicas + 10 privadas [S6] |
| Peluquería | 7 (2024) → 1 (2026) | [S1]. En la web solo aparece CAS Baluard, los miércoles [S6] |
| Servicios donde guardar documentación | 7 | [S1]. La web solo lista 3 en "Guardar tu documentación" [S7]. Ver sección 8 |
| Consignas de pertenencias | 3 servicios, de 3 entidades sociales. La de Arrels es la mayor: guarda bolsas y maletas de 233 personas | [S1] |
| Consigna pública de larga duración | No existe | [S1] |
| Desayunos | 13 centros, igual que en 2024 | [S1] |
| Comida de mediodía | 12 (2024) → 6 (2026) | [S1] |
| Duchas y lavandería | "Insuficientes" (no se da la cifra de lavanderías) | [S1] |
| Fuentes, lavabos públicos, cargadores o wifi | No consta en la nota. Solo aparece la petición de una "red de lavabos" | [S1] |
| Desglose por distritos | No consta en la nota ni en la guía web (no hay campo de distrito) | [S1][S3–S14] |
| Aspectos positivos | Más entidades y servicios con mirada sobre agresiones, discriminación y violencia de género; bastante orientación en trámites (padrón, empleo) y orientación social, administrativa y jurídica | [S1] |

### 2.3 Metodología (cómo obtuvo Arrels los datos)

- **Actualización de la guía.** Arrels dice que la guía le sirve también para hacer "una fotografía" de
  los recursos de acceso directo. Las cifras de 2026 frente a 2024 salen de comparar ediciones [S1]. El
  criterio de inclusión es que la persona sea mayor de edad y pueda ir directamente, sin derivación [S1][S3].
  Cómo se verifica cada recurso (llamadas, visitas, consulta a las entidades) **no consta** en la nota ni en
  la web.
- **Datos de atención propios.** Las 1.101 personas orientadas en 2025 salen del registro de Arrels [S1].
- **Encuesta de calle 2025 (informe n.º 6).** Se hizo los días 17, 18 y 19 de junio de 2025, con un
  dispositivo mixto de día: encuestas en recursos de entidades y en el espacio público. Hubo 676
  entrevistas y 670 válidas, con la colaboración de 15 entidades sociales. La muestra equivale a casi la
  mitad de las personas detectadas en junio de 2025 por el SASSEP municipal [S24] p. 6. El bloque de
  necesidades básicas tiene n=633 [S24] p. 16. El propio informe advierte que es una aproximación
  descriptiva y no una estimación estadística estricta [S24] p. 6.
- **Precedente de 2019.** La primera guía incorporó unos 50 consejos de cinco personas que habían vivido
  en la calle hasta hacía poco [S23].

### 2.4 Afirmaciones principales

- Cada vez es más difícil acceder a los servicios básicos sin el apoyo de un trabajador/a social. El caso
  más claro es el descanso diurno [S1].
- Los servicios no dan abasto porque ha crecido el número de personas en la calle. Por eso aparecen
  derivaciones externas o internas [S1].
- Ir de un recurso a otro y ajustarse a los requisitos de cada uno agrava la situación. Hacen falta
  recursos de acceso directo que se adapten a la persona y permitan crear vínculo [S1].

### 2.5 Reivindicaciones a las administraciones

1. **Más vivienda pública** para personas en la calle. La vivienda pública no llega al 2 % del parque de
   Barcelona. Se piden promociones específicas y colaboración entre administración y entidades para ampliar
   el modelo Housing First [S1].
2. **Más espacios de baja exigencia**: pequeños espacios nocturnos en cada barrio, a los que se pueda entrar
   con las pertenencias [S1].
3. **Servicios básicos para todas las personas**: más consignas de larga duración y una red de lavabos y de
   higiene (duchas) [S1]. Arrels se apoya en la propuesta de ley de sinhogarismo que se tramita en el
   Parlament. Según la nota, los municipios de más de 1.000 habitantes deberían garantizar consigna,
   lavandería y alimentación digna, y los de más de 10.000 también duchas [S1].
4. Más recursos, "de manera estratégica", sin cargar la responsabilidad sobre las personas afectadas
   (paráfrasis de la directora) [S1].

---

## 3. Guía práctica: qué es, formato, ediciones, distribución

### 3.1 Qué es y a quién va dirigida

- Es una guía de recursos públicos y privados de Barcelona a los que pueden ir directamente las personas
  mayores de edad que viven en la calle, sin derivación. Explica dónde dormir, comer o ducharse, qué hacer
  ante una agresión y cómo defender derechos básicos [S3].
- **Público secundario:** vecinas y vecinos con hogar que quieren informarse y orientar a quien vive en la
  calle [S3]. En 2019 incluía además una sección "¿Eres un ciudadano o una ciudadana preocupado/a?" [S18] p. 11.
- **Uso interno:** Arrels la usa para orientar a las personas que llegan a su centro abierto o contactan
  por otras vías [S1].
- La portada de la web destaca tres puntos de entrada municipales: el servicio municipal para personas en
  la calle (Pg. Pujades 29), el SAIER (C/ Tarragona 141) para personas extracomunitarias con menos de dos
  años en España, y las plazas de invierno de diciembre a marzo (C/ Ramon Turró 161-167). También ofrece
  orientación presencial en Arrels (C/ Riereta 24, tel. 93 441 29 90) [S3].

### 3.2 Formato e idiomas

| Aspecto | Situación (nov. 2026) | Fuente |
|---|---|---|
| Formato actual | Web (WordPress): una página índice y 11 subpáginas temáticas. Sin mapa interactivo (no hay `iframe` ni mapa embebido); solo enlaces individuales a Google Maps | [S3–S14] |
| PDF o impreso 2026 | No consta. Busqué en los índices ES/CA/EN, en la nota ES/CA, en "Publicaciones" y en "Material útil" [S36] | [S1–S3][S15][S16][S36] |
| Idiomas | CA (`/guia-practica/`), ES (`/es/guia-practica/`), EN (`/en/resource-guide/`) | [S3][S15][S16] |
| Actualización ES | Fecha visible en cada página, "Última actualización": del 12/08/2026 (Alimentarte, Higiene) al 11/11/2026 (Derechos, Mujeres, Animales, Agresiones, Drogas, Trabajo, Sanidad) | [S4–S14] |
| Actualización CA | Del 11/08/2026 (Descansar) al 09/11/2026. Las fechas y los recuentos no coinciden con ES | [S15] |
| Actualización EN | Desfasada: "Last update" entre 09/02/2023 y 28/10/2024; tres páginas sin fecha. No tiene la página de agresiones (10 categorías en lugar de 11) | [S16] |
| Compartir | En cada subpágina hay botones de Facebook, X, TikTok y **WhatsApp** | [S4–S14] |

**Inferencia:** el catalán parece el idioma de origen. Las páginas ES contienen restos en catalán, como
las etiquetas "Horari" y "Altres", "Dimarts … i dijous" o "Última actualització" [S9][S10][S11][S14].

### 3.3 Ediciones conocidas

| Edición | Formato | Contenido | Fuente |
|---|---|---|---|
| Abril/mayo 2019 (CA) | Mapa PDF a doble cara (`mapacarrer2019_arrelsfundacio.pdf`) | Mapa de recursos en catalán | [S20] |
| Junio 2019 (ES) "Vivir en la calle en Barcelona" | Guía PDF de 11 páginas (portada de 135×210 mm y pliegos dobles) + mapa PDF de 2 caras de 535×415 mm | "Más de 70 recursos" y unos 50 consejos de personas que viven o han vivido en la calle | [S17][S18][S19][S23] |
| Agosto 2020 (ES) "(Sobre)vivir en la calle en Barcelona. Mapa práctico de recursos" | Mapa PDF de 2 caras | 42 servicios en 36 recursos. Avisos de cierres y cambios por la covid; en muchos sitios, comida para llevar | [S21][S22] p. 1 |
| 2021 | Web | **Inferencia:** el paso a guía web parece de 2021. La imagen de portada es `guia_carrer_arrels2021` (subida en 2021/07) y las fotos de categorías son de 2021/05–06 | [S3][S15] |
| Dic. 2023 | Web | **Inferencia:** las categorías "Atención sanitaria" y "Si consumes droga" se añadieron hacia 2023-12, por la fecha de subida de sus iconos | [S3] |
| 2024 | Web | Es la línea base de comparación de la nota (17 duchas, 7 peluquerías, 12 comidas) | [S1] |
| Nov. 2026 | Web (ES/CA) | 40 recursos y 76 servicios | [S1] |

La frecuencia de actualización **no consta** como política. **Inferencia:** las fechas por página
(ago.–nov. 2026) apuntan a revisiones continuas por página, con un balance público aproximadamente cada
dos años (2024 → 2026). En un comentario de 2020 Arrels admitía que "la información se desactualiza muy
rápido en tiempos de covid-19" [S21].

### 3.4 Distribución y mantenimiento

- Arrels la usa en su centro abierto y en la orientación por otras vías [S1]. En 2019 empezó a repartirla
  entre las personas en la calle [S35].
- La mantiene Arrels Fundació [S1][S3]. **Inferencia:** se encargan el equipo de calle y el centro
  abierto. En 2019 quien explicaba la guía era la responsable de ese equipo [S23], y en 2026 se cita a un
  miembro del equipo de calle [S1].
- Tiradas, puntos de reparto físico y otras entidades que la usen: **no consta**.

---

## 4. Estructura de la guía (web ES, noviembre 2026)

Recuento propio hecho analizando el HTML de las 11 subpáginas ES. Las cifras son apariciones de entradas;
la misma entidad se repite en varias páginas.

| Categoría (página) | Subsecciones | Nº aprox. de entradas | Campos | Notas |
|---|---|---|---|---|
| Descansar [S4] | Dónde descansar durante el día | 11 | Dirección, ¿Cómo llegar?, Horario, Otros | 6 de 11 son para personas con consumo activo de drogas. La intro avisa de que los albergues municipales piden derivación y tienen lista de espera |
| Alimentarte [S5] | Comedores públicos (4), Otros comedores / desayunos (11), Comer (3), Merendar/cenar (14) | 32 | Ídem | A los comedores municipales se puede ir por cuenta propia un máximo de 3 días al año (la misma regla que en 2019 [S18] p. 3) |
| Higiene [S6] | Duchas públicas (5), Duchas privadas (10), Conseguir o lavar la ropa (13), Cortarse el pelo (1) | 29 | Ídem | Reglas de cita muy concretas (p. ej. "ir el lunes a las 9 h"). Franjas reservadas a mujeres |
| Protege tus cosas [S7] | Consignas de larga duración (3), Consignas de día (4), Correspondencia (4), Guardar documentación (3) | 14 | Ídem | La consigna de Heura tiene un máximo de 3 meses |
| Buscar trabajo [S8] | Lugares donde te ayudan a buscar trabajo | 11 | Ídem | Incluye SOC y Barcelona Activa |
| Conoce tus derechos [S9] | Empadrónate (solo texto), Ir al médico (1), Servicios Sociales (4), Si sales de la cárcel (1), Prestación económica (texto con enlaces), Padrón/ayudas/situación administrativa (12), Orientación jurídica (11), Quejas (2), Personas migradas (4) | 35 | Ídem | Bloques de texto explicativo sobre el padrón sin domicilio fijo, la tarjeta sanitaria y prestaciones (IMV, SOC, Seguridad Social) |
| Recursos para mujeres [S10] | Descanso (5), Comida (2), Ducha (6), Proteger cosas (3), Trabajo (1), Violencia de género (3), Orientación legal (1), Trabajo sexual (3) | 24 | Ídem | Es una vista transversal, no hay recursos nuevos |
| ¿Tienes un animal? [S11] | Dónde puedes entrar con tu animal | 16 | Ídem | Es una vista transversal. En las entradas se distingue entre "puedes entrar" y "puede quedarse en la entrada" |
| Agresiones [S12] | Agresión o discriminación (8), Violencia de género (6) | 14 | Ídem | Teléfonos 016 y 900 900 120 en el texto |
| Si consumes drogas [S13] | 12 subsecciones (descanso, comida, ducha, ropa, pelo, consignas, documentación, correspondencia, trabajo, derechos, mujeres, animales) | ≈37 | Ídem | Es una vista transversal. Teléfono gratuito de la Generalitat 900 900 540 |
| Atención sanitaria [S14] | Atención sanitaria (1), Orientación sanitaria (5) | 6 | Dirección, ¿Cómo llegar?, **Servicios de salud y horarios**, Otros | Es la única página con una etiqueta de campo distinta. Ver los errores en la sección 5 |
| **Total** | | **≈229 apariciones, unas 53 entidades o servicios distintos** | | Tras deduplicar, las 4 páginas de necesidades básicas (Descansar, Alimentarte, Higiene, Protege) tienen unas 32 entidades y 85 pares entidad×subsección |

Las cifras 40/76 de la nota no cuadran 1:1 con estos recuentos. **Inferencia:** Arrels cuenta "recursos"
y "servicios" con su propio criterio, quizá excluyendo las vistas transversales y los servicios de orientación.

**Campos por entrada (ES)** [S4–S14]:

| Campo | Cobertura | Formato |
|---|---|---|
| Nombre (encabezado H3) | 100 % | Texto libre, con variantes del mismo nombre ("Centro/Centre", "Arrels Fundación/Fundació") |
| `Dirección:` | 229/229 | Texto, casi siempre con enlace a Google Maps: 142 `maps.app.goo.gl`, 69 `google.com/maps`, 21 `goo.gl/maps`, 2 `share.google`. Probé tres enlaces cortos y aún redirigen a URL con lat/long |
| `¿Cómo llegar?` | 229/229 | Línea y parada de Metro o FGC. No hay autobús |
| `Horario:` | 221/229 | Texto libre: días, franjas, cita previa, franjas para mujeres, servicios incluidos |
| `Otros:` | 186/229 | Texto libre: población destinataria, animales, requisitos, servicios adicionales |
| Teléfono | ≈7 entradas | No es un campo. Aparece dentro del texto |
| Coste | — | No es un campo. Se da por hecho que es gratuito; "gratuito" solo se menciona en teléfonos y asesoría jurídica |
| ¿Hace falta derivación? | — | No es un campo, porque por diseño todo es de acceso directo. Los requisitos (cita, hablar antes con un educador/a, tarjeta sanitaria) van en texto libre: "cita" aparece en unas 41 entradas |
| Distrito, barrio, coordenadas | — | No existen como campos |

Menciones dentro del texto libre (sobre unas 227 entradas): animales/perro, unas 78; mujeres, unas 58;
consumo de drogas, unas 64 [S4–S14].

**Iconos, mapas y diseño accesible**
- Web: cada categoría tiene una imagen o icono en el índice (`duchas.png`, `consigna.png`, `mujeres.png`,
  `mascotas.png`, etc., subidos en 2020/08). Al final de 10 páginas hay una caja "Ten en cuenta…" con
  consejos numerados. El texto va en segunda persona y con frases cortas [S3–S14].
- Mapa de 2020: una cara con el listado numerado por secciones e iconos de metro/bus y horario. La leyenda
  marca "servicio donde descansar durante el día", "servicio específico para mujeres" y "servicio con
  acceso para perros". La otra cara es un plano de Barcelona con los límites de distrito y chinchetas
  numeradas [S22] p. 1–2.
- Guía de 2019: entradas numeradas que remiten al mapa y cajas "PERSONAS QUE VIVEN EN LA CALLE DICEN…" con
  consejos de personas con experiencia [S18] p. 3–9. En 2019 los recursos cerrados se señalaban en línea
  con "CERRADO" [S18] p. 4.
- Lectura fácil certificada, pictogramas por campo, audio o idiomas más allá de CA/ES/EN: **no consta**.

### 4.1 Ejemplos representativos (servicios públicos; parafraseados)

1. **Centro de día Meridiana** (Higiene > Duchas públicas) [S6, actualizado el 12/08/2026]. Av. Meridiana,
   197. Metro L1 Navas. Duchas de lunes a sábado de 9 h a 11 h; hay que ir el lunes a las 9 h para que den
   cita para toda la semana. También tiene ropero y un espacio específico para mujeres. Si vas con un
   animal, puede quedarse en la entrada.
2. **Servicio de Orientación y Atención al Sinhogarismo (SOASS)** (Conoce tus derechos > Ir a Servicios
   Sociales) [S9, actualizado el 11/11/2026]. Paseo Pujades, 29. Metro L1 Arc de Triomf. De lunes a viernes
   de 8 h a 14 h, y martes y jueves también de 16 h a 19 h. Se puede ir directamente; es el servicio
   municipal para adultos en la calle nacidos en España o comunitarios. Las personas extracomunitarias con
   menos de dos años en España deben ir al SAIER. Ojo: el índice de la guía llama a esta misma oficina
   "Servicio de Inserción Social (SIS)" [S3]. Open Data BCN da otro horario: de lunes a jueves de 8:30 a
   13:30 y de 16 a 19 h, y el viernes de 8:30 a 13:30 (registro modificado el 11/04/2025) [S31].
3. **Comedor social de Paralelo** (Alimentarte > Comedores públicos) [S5, actualizado el 12/08/2026].
   Av. del Paral·lel, 97B. Metro L2/L3 Paral·lel. Todos los días de 12 h a 14 h. Se puede ir por cuenta
   propia un máximo de 3 días al año; después hace falta derivación. En el registro municipal del mismo
   comedor solo se indica acceso con derivación de servicios sociales, más un teléfono [S31]. Es un buen
   ejemplo de cómo una misma regla aparece de forma distinta según la fuente.

---

## 5. La guía como dataset

**Nivel de estructura.** Es semiestructurada. El HTML sigue un patrón estable (H2 = subsección, H3 =
nombre, párrafos con las etiquetas `Dirección:`, `¿Cómo llegar?`, `Horario:` y `Otros:`). Un parser
sencillo extrae las 229 entradas ES con sus campos [S4–S14]. No hay identificadores, coordenadas, distrito,
taxonomía de servicio ni campos booleanos (animales, solo mujeres, consumo, cita).

**Problemas de calidad que detecté** (todos verificables en las páginas citadas):
- *Copia y pega erróneo.* En Atención sanitaria, "Consulta en el Hospital de Campaña Santa Anna" tiene la
  dirección y el texto de Assís (Via Augusta 405). Sant Gervasi y Assís aparecen descritos como "espacio
  específico para personas que … consumen droga", el mismo texto que Àmbit Prevenció [S14].
- *El mismo recurso con datos distintos según la página.* Heura aparece en Av. República Argentina 24
  [S4][S7] y en Av. República Argentina 1 D [S6]. Assís, en Via Augusta 405 y 405-407, y con "Ferrocarril
  L12", "Metro L6" o "Ferrocarril L6" [S4][S6][S7]. REDAN, con L3 Lesseps y con L4 Alfons X [S4][S6].
  Àmbit Prevenció, con L3 Liceu y con L2/L3 Paral·lel [S7][S14]. El CAE da como horario de solicitud
  10–13 h en el índice [S3] y 9–12 h en Derechos [S9].
- *Nombres inconsistentes y entradas duplicadas.* SIS y SOASS para la misma oficina [S3][S9]. "Obra
  Mercedaria" y "Obra Mercedària" aparecen dos veces en la misma subsección [S6]. Hay encabezados H3 vacíos
  como artefacto del editor [S4–S14].
- *Idiomas desincronizados.* ES y CA no coinciden en número ni en orden de entradas. Por ejemplo,
  Animales tiene 16 entradas en ES y 17 en CA, y la versión CA incluye a Santa Lluïsa de Marillac. Las
  fechas de actualización también difieren. La versión EN es de 2023–2024 [S11][S15][S16].

**Qué caduca antes (de más a menos volátil).** **Inferencia**, basada en las fuentes:
1. Reglas de cita previa y requisitos, como el día de la semana para pedir cita, hablar antes con un
   educador/a o, en los centros de día municipales, el certificado negativo de tuberculosis [S6][S29].
2. Horarios y franjas: cambios por temporada (CAE de diciembre a marzo, refugio climático de agosto a
   septiembre) y recortes como los que señala la nota [S1][S9][S32].
3. Qué servicios existen. Entre 2024 y 2026 la peluquería pasó de 7 a 1 y la comida de 12 a 6 [S1]. En
   2020 la covid obligó a reeditar el mapa [S21][S22].
4. Direcciones y transporte: cambian menos, pero aun así hay incoherencias internas.

**Qué haría falta para convertirla en open data.** **Inferencia**:
- **Permiso.** El aviso legal reserva todos los derechos y prohíbe reproducir o transformar el contenido
  sin autorización escrita [S27]. Haría falta un acuerdo con Arrels y una licencia explícita (p. ej.
  CC BY 4.0, como Open Data BCN [S31]).
- **Extracción.** Un scraper de las 11×3 páginas. Es un trabajo de horas: el parser de esta investigación
  tiene unas 40 líneas.
- **Modelo de datos.** Separar Organización / Ubicación / Servicio con identificadores estables. Encaja
  con el estándar Open Referral HSDS para directorios de servicios sociales. Campos propuestos: tipo de
  servicio, acceso (directo / cita / derivación), requisitos, población (mujeres, consumo activo,
  extracomunitarios), animales (entra / se queda en la puerta / no), horarios en formato estructurado (p.
  ej. sintaxis OSM `opening_hours`), temporada, idiomas, `fecha_verificación` y `verificado_por`.
- **Geocodificación.** Resolver los enlaces cortos de Google Maps (siguen redirigiendo a URL con
  coordenadas) o geocodificar la dirección. El distrito y el barrio se sacan de las coordenadas.
- **Normalización.** Deduplicar unas 229 apariciones en unas 53 entidades, unificar nombres CA/ES y
  enlazar con el `register_id` de Open Data BCN en los equipamientos municipales [S31].
- **Lo más costoso:** convertir los horarios en texto libre a un formato estructurado y mantenerlos al día.
  Esto requiere trabajo humano con el equipo de Arrels, no solo código.

---

## 6. Recursos equivalentes y comparación

- **Ajuntament de Barcelona.** No encontré una "Guia de recursos per a persones sense llar" consolidada y
  vigente (**no consta**). Busqué en barcelona.cat, ajuntament.barcelona.cat/serveissocials y con
  buscadores. Lo que publica:
  - Web de Serveis Socials, apartado sobre sensellarisme: enumera servicios especializados (SASSEP,
    SOASS, SAIER, CUESB, etc.) y teléfonos generales (900 922 357 para cita con servicios sociales, 010,
    900 70 30 30) [S28].
  - Ficha "Serveis d'atenció diürna per a persones sense llar" [S29]. Lista 7 centros (Zona Franca,
    Sarrià-Sant Gervasi, Nou Barris, Poble Sec, Horta, Meridiana y Santa Lluïsa de Marillac), con la
    dirección y si admiten animales. Indica que los servicios diurnos son de acceso directo, pero que la
    comida de mediodía requiere derivación. Exige un certificado negativo de tuberculosis vigente (cita
    por correo con el CCEE Drassanes-Vall d'Hebron). El espacio de higiene funciona hasta mediodía y no
    admite animales. El centro de Horta sale aquí, pero no en la guía web de Arrels de 2026 (sí estaba en
    el mapa de 2020 [S22]).
  - Ficha del SOASS: se puede acceder por iniciativa propia o por derivación; equipamiento en Pg. Pujades
    29 [S30].
  - Noticia del 29/07/2026: refugio climático de día en el Ptge. Dos de Maig 17, del 1/8 al 14/9, de 10 a
    19 h, 75 plazas, acceso libre [S32].
- **Open Data BCN, "Llista d'equipaments de serveis socials"** [S31]. CSV (UTF-16) y JSON, licencia CC BY
  4.0, frecuencia declarada "setmanal". 1.195 filas y 1.161 identificadores; registros modificados hasta
  el 20/11/2026. Trae dirección, distrito, barrio, lat/long, teléfono y horario en HTML. La mayoría de los
  registros no son específicos de sinhogarismo (residencias y centros de día para personas mayores). Sí
  incluye 21 "Menjadors socials" y fichas como el SOASS, el SASSEP, el Centre d'Acolliment Nocturn y el
  refugio climático de 2026.
- **Comunitat de Sant'Egidio, *On menjar, dormir, rentar-se / Dónde comer, dormir, lavarse*.** La edición
  de 2024 es la 18.ª en Barcelona: un libro de bolsillo de 228 páginas con índices en catalán y castellano
  y algunas secciones en inglés. Indica metro y bus, teléfono, horario, población destinataria y tipo de
  acceso ("Accés directe" o "Accés derivat"). Pide correcciones por correo [S33] p. 2–7. Según Betevé, la
  edición de 2025 tiene unas 500 direcciones y 3.000 ejemplares gratuitos [S34].

| | Arrels (web 2026) | Ajuntament (web Serveis Socials) | Open Data BCN | Sant'Egidio (2024/2025) |
|---|---|---|---|---|
| Criterio | Solo acceso directo, para personas adultas | Fichas por servicio municipal | Inventario de equipamientos | Exhaustiva, con acceso directo y con derivación |
| Volumen | ≈53 entidades, 229 apariciones | 7 centros diurnos + fichas de servicio | 1.161 equipamientos (pocos sobre sinhogarismo) | ≈500 direcciones |
| Formato | HTML | HTML | CSV/JSON | Libro impreso / PDF (2024) |
| Geodatos | Enlaces a Google Maps | No | Lat/long | No (metro y bus) |
| Idiomas | CA/ES (EN desfasado) | CA (otros no verificados) | Multilingüe en metadatos | CA/ES con partes en EN |
| Licencia | Todos los derechos reservados | No verificada | CC BY 4.0 | Prohibida la reproducción total; la parcial se permite citando la fuente |
| Aporta además | Requisitos reales y consejos de calle | Requisitos oficiales (p. ej. tuberculosis) | IDs y coordenadas oficiales | Cobertura amplia y teléfonos |

---

## 7. Inferencias para el hackathon

Todo este apartado es **Inferencia**.

- El valor diferencial de la guía de Arrels es el filtro "a dónde puedo ir hoy sin derivación", más los
  requisitos reales (cita el lunes a las 9 h, franjas para mujeres, animales). Un mapa útil debería
  modelar estos campos de forma estructurada y no solo puntos en un plano.
- Un dataset semilla viable sería: scraping de la guía de Arrels (con permiso) + equipamientos municipales
  de Open Data BCN (IDs y coordenadas oficiales) + resolución de los enlaces de Google Maps. Las
  discrepancias entre fuentes (horario del SOASS, acceso a los comedores) pueden servir de cola de
  verificación para el equipo de Arrels.
- La frescura es el problema central. Convendría que cada servicio tuviera una fecha de verificación
  visible, un flujo sencillo para avisar de cambios (profesionales y personas usuarias) y un estado de
  "temporal o estacional". Mejor si los datos se guardan en archivos versionados (CSV/JSON en git), que
  son transparentes y reutilizables por agentes.
- Funciones con impacto directo según los datos: "abierto ahora o en la próxima hora" (lo hace posible un
  horario estructurado); filtros por mujeres, animales y consumo activo; una vista de "huecos", es decir,
  dónde y cuándo no hay ducha, comida o consigna (solo 15 duchas, 1 peluquería y 3 consignas de
  pertenencias [S1]).
- Para el canal y el dispositivo, la encuesta incluye "cargar el móvil" y "acceder a internet" como
  necesidades con dificultad [S24] p. 16, y la web ya permite compartir por WhatsApp. Haría falta una
  versión imprimible u offline, porque el papel sigue siendo relevante (Sant'Egidio imprime 3.000
  ejemplares [S34]).
- Arrels ya tiene activos cartográficos reutilizables o enlazables: el mapa colaborativo de arquitectura
  hostil (KML público, unas 1.678 marcas, carpeta "2026" con 333) [S26] y la app Localizador (iOS/Android)
  [S25]. La app trata ubicaciones de personas, que son datos sensibles; no conviene mezclarla con un mapa
  público de recursos.
- Multilingüe: la versión EN muestra lo difícil que es mantener tres idiomas a mano. Un modelo con campos
  estructurados y textos cortos traducibles reduciría el desfase.

---

## 8. Preguntas abiertas

1. ¿Hay una versión impresa o en PDF de la edición 2026? ¿Con qué tirada y dónde se reparte? (No consta.)
2. ¿Cómo cuenta Arrels "recursos" (40) y "servicios" (76)? La web da unas 53 entidades y 229 apariciones.
3. La nota dice que se puede guardar documentación en 7 servicios, pero la sección web solo lista 3. ¿Qué
   otros cuentan?
4. ¿Cómo se verifica cada entrada (llamada, visita, comunicación de la entidad) y con qué periodicidad?
   ¿Qué idioma es el maestro (parece el CA)?
5. ¿Autorizaría Arrels a liberar la guía con una licencia abierta? ¿Con qué condiciones de atribución y
   mantenimiento?
6. ¿Por qué no está el Centro de día Horta, que sí está en la lista municipal [S29]? ¿Se excluye por el
   requisito de tuberculosis o por otro motivo?
7. ¿Cómo tratar en el mapa el requisito municipal del certificado de tuberculosis [S29], que la guía de
   Arrels no menciona en las entradas de duchas públicas?
8. ¿Qué horario del SOASS es el vigente, el de la guía de Arrels [S9] o el de Open Data BCN [S31]?
9. ¿Debe el hackathon incluir infraestructura urbana que la guía no cubre (fuentes, lavabos públicos,
   wifi, puntos de carga)? La nota pide una red de lavabos [S1]. No verifiqué los datasets municipales
   correspondientes.
10. ¿Cómo presentar los servicios para personas con consumo activo (6 de los 11 espacios de descanso
    diurno) sin generar falsas expectativas a quien no cumple el perfil?

---

## 9. Fuentes

| ID | Título | Autor/organización | Fecha | Tipo | URL |
|---|---|---|---|---|---|
| S1 | El acceso a los servicios básicos para las personas que viven en la calle es cada vez más difícil en Barcelona | Arrels Fundació | 2026-11-13 | web | https://www.arrelsfundacio.org/es/el-acceso-a-los-servicios-basicos-para-las-personas-que-viven-en-la-calle-es-cada-vez-mas-dificil-en-barcelona/ |
| S2 | L'accés als serveis bàsics per a les persones que viuen al carrer és cada vegada més difícil a Barcelona | Arrels Fundació | 2026-11-13 | web | https://www.arrelsfundacio.org/lacces-als-serveis-basics-per-a-les-persones-que-viuen-al-carrer-es-cada-vegada-mes-dificil-a-barcelona/ |
| S3 | Guía '(Sobre)vivir en la calle en Barcelona' (índice ES) | Arrels Fundació | sin fecha (consultado 2026-11-27) | web | https://www.arrelsfundacio.org/es/guia-practica/ |
| S4 | Descansar | Arrels Fundació | act. 06/10/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/descansar/ |
| S5 | Alimentarte | Arrels Fundació | act. 12/08/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/alimentarte/ |
| S6 | Higiene | Arrels Fundació | act. 12/08/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/higiene/ |
| S7 | Protege tus cosas | Arrels Fundació | act. 06/10/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/protege-tus-cosas/ |
| S8 | Buscar trabajo | Arrels Fundació | act. 11/11/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/buscar-trabajo/ |
| S9 | Conoce tus derechos | Arrels Fundació | act. 11/11/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/tus-derechos/ |
| S10 | Recursos para mujeres | Arrels Fundació | act. 11/11/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/recursos-mujeres/ |
| S11 | ¿Tienes un animal? | Arrels Fundació | act. 11/11/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/animales/ |
| S12 | Si has sufrido una agresión | Arrels Fundació | act. 11/11/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/agresiones/ |
| S13 | Si consumes drogas | Arrels Fundació | act. 11/11/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/drogas/ |
| S14 | Acceso a la atención sanitaria | Arrels Fundació | act. 11/11/2026 | web | https://www.arrelsfundacio.org/es/guia-practica/atencion-sanitaria/ |
| S15 | Guia '(Sobre)viure al carrer a Barcelona' (CA, índice + 11 subpáginas) | Arrels Fundació | act. 11/08–09/11/2026 | web | https://www.arrelsfundacio.org/guia-practica/ |
| S16 | Living on the Street – resource guide (EN, índice + 10 subpáginas) | Arrels Fundació | act. 2023–2024 | web | https://www.arrelsfundacio.org/en/resource-guide/ |
| S17 | Guía 'Vivir en la calle en Barcelona' (página de publicación) | Arrels Fundació | 2019-05-07 | web | https://www.arrelsfundacio.org/es/guia-vivir-en-la-calle-en-barcelona/ |
| S18 | Vivir en la calle en Barcelona. Guía práctica (edición junio 2019) | Arrels Fundació | 2019-06 | pdf | https://img.arrelsfundacio.org/wp-content/uploads/2019/06/guia_junio2019-1.pdf |
| S19 | Mapa práctico de recursos (junio 2019) | Arrels Fundació | 2019-06 | pdf | https://img.arrelsfundacio.org/wp-content/uploads/2019/06/mapa_junio2019-1.pdf |
| S20 | Mapa del carrer 2019 (CA) | Arrels Fundació | 2019-04/05 | pdf | https://img.arrelsfundacio.org/wp-content/uploads/2019/05/mapacarrer2019_arrelsfundacio.pdf |
| S21 | Mapa de recursos '(Sobre)vivir en la calle en Barcelona' (página + comentarios) | Arrels Fundació | 2020-08-25 | web | https://www.arrelsfundacio.org/es/mapa-sobrevivir-en-la-calle-en-barcelona-agosto2020/ |
| S22 | (Sobre)vivir en la calle en Barcelona. Mapa práctico de recursos (agosto 2020) | Arrels Fundació | 2020-08 | pdf | https://img.arrelsfundacio.org/wp-content/uploads/2020/08/Mapa_Sobrevivir-en-la-calle_agosto2020.pdf |
| S23 | Arrels edita la guía 'Vivir en la calle en Barcelona' con consejos prácticos de personas sin hogar | Arrels Fundació | 2019-05-07 | web | https://www.arrelsfundacio.org/es/arrels-edita-la-guia-vivir-en-la-calle-en-barcelona-con-consejos-practicos-de-personas-sin-hogar/ |
| S24 | Viure al carrer a Barcelona. Radiografia d'una ciutat sense llar, n.º 6 (datos 2025) | Arrels Fundació | 2026-07 | pdf | https://img.arrelsfundacio.org/wp-content/uploads/2026/07/20260520-arrels-informe-2025-v5-comprimido.pdf |
| S25 | Localizador (app Arrels Localizador + formulario) | Arrels Fundació | sin fecha | web | https://www.arrelsfundacio.org/es/colaborar/localizador/ |
| S26 | Arquitectura hostil + mapa colaborativo (Google My Maps, exportación KML) | Arrels Fundació | sin fecha (carpeta "2026") | web / dataset | https://www.arrelsfundacio.org/es/arquitectura-hostil/ · https://www.google.com/maps/d/kml?mid=1J3WyZi3NDbFKn1CgsVTvpiZL2ThF2do&forcekml=1 |
| S27 | Aviso legal (propiedad intelectual) | Arrels Fundació | sin fecha | web | https://www.arrelsfundacio.org/es/aviso-legal/ |
| S28 | Persones en situació de sensellarisme (canal de Serveis Socials) | Ajuntament de Barcelona | sin fecha | web | https://ajuntament.barcelona.cat/serveissocials/ca/canal/persones-en-situacio-de-sensellarisme |
| S29 | Serveis d'atenció diürna per a persones sense llar | Ajuntament de Barcelona | sin fecha | web | https://ajuntament.barcelona.cat/serveissocials/ca/canal/servei-datencio-diurna-persones-en-situacio-de-sensellarisme |
| S30 | Servei d'Orientació i Atenció Social al Sensellarisme (SOASS) | Ajuntament de Barcelona | sin fecha | web | https://ajuntament.barcelona.cat/serveissocials/ca/vull-que-matengui-un-professional-datencio-social/servei-dorientacio-i-atencio-social-al-sensellarisme-soass |
| S31 | Llista d'equipaments de serveis socials de la ciutat de Barcelona | Ajuntament de Barcelona (Open Data BCN) | registros hasta 2026-11-20 | dataset (CSV/JSON, CC BY 4.0) | https://opendata-ajuntament.barcelona.cat/data/es/dataset/equipament-serveis-socials |
| S32 | Obre un refugi de dia per a persones sensellar | Ajuntament de Barcelona (InfoBarcelona) | 2026-07-29 | web | https://www.barcelona.cat/infobarcelona/ca/tema/emergencia-climatica/obre-un-refugi-de-dia-per-a-persones-sensellar_40354.html |
| S33 | On menjar, dormir, rentar-se – Barcelona 2024 (18.ª edición) | Comunitat de Sant'Egidio | 2023-12 (ed. 2024) | pdf | https://santegidio.org/downloads/Guia_donde_2024_santegidio_barcelona.pdf |
| S34 | Guia 2025 "On menjar, dormir i rentar-se" de Sant'Egidio | Betevé | ~2025-12 (inferido por las imágenes) | web | https://beteve.cat/societat/guia-2025-sant-egidi-serveis-sense-llar/ |
| S35 | Arrels Fundació publica una guia per a persones sense sostre | Betevé | sin fecha (inferido 2019) | web | https://beteve.cat/societat/arrels-fundacio-guia-sensesostre/ |
| S36 | Publicaciones / Material útil | Arrels Fundació | consultado 2026-11-27 | web | https://www.arrelsfundacio.org/es/informate/publicaciones/ · https://www.arrelsfundacio.org/es/informate/material/ |

**No accesibles o no encontrados:** PDF del Consulado de Colombia "recursos básicos para personas sin hogar"
(HTTP 403); PDF municipales "Serveis Necessitats Bàsiques" y "servicios-necesidades-basicas-es" (HTTP 404);
PDF o versión impresa de la guía de Arrels 2026 (no localizado); política de actualización y metodología
de verificación de la guía (no publicada).

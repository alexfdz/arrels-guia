# Retos del sinhogarismo en Barcelona y retos de Fundació Arrels

> Documento de investigación para la base de conocimiento de "Hack the Map" (Capitole Consulting + Fundació Arrels).
> Fecha de corte: 27/11/2026. Idioma: español. Las fuentes primarias suelen estar en catalán; las citas literales se han traducido o parafraseado y no superan dos frases.
>
> Convenciones:
> - Cada cifra lleva año y un enlace `[F#]` a su fuente (tabla completa en la sección 9).
> - **Inferencia:** marca conclusiones propias que no aparecen literalmente en las fuentes.
> - **Contradicción:** marca discrepancias entre fuentes, o dentro de una misma fuente.
> - **No consta:** dato buscado y no encontrado (se indica dónde se buscó).
> - No se incluyen historias personales identificables.

---

## 1. Resumen

- **Récord de personas durmiendo en la calle.** El recuento nocturno de Arrels del 3/12/2025 localizó **1.982 personas** durmiendo al raso en Barcelona, un 43,2 % más que en su recuento de diciembre de 2023 (1.384). Es una cifra de mínimos: no incluye a las 63 personas del aeropuerto ni a las ~100 alojadas en el dispositivo de frío [F2]. Las cifras municipales son más bajas: 1.547 en junio de 2025 según el SASSEP [F1], y "casi 1.800" según el Ajuntament en una fecha no verificada [F45].
- **El sinhogarismo en sentido amplio es mucho mayor que la calle.** En mayo de 2024 la XAPSLL contaba 4.365 personas sin hogar: 1.245 en la calle, 260 en asentamientos y 2.860 en recursos [F22]. La prensa estima en 2026 unas **8.000 personas** si se suman albergues, pensiones y asentamientos [F39].
- **Perfil (encuesta de Arrels, junio de 2025, n=670).** El 87,6 % son hombres, con una edad media de 42,7 años. Un 20,5 % tiene entre 18 y 29 años (15 % en 2023). El 71,8 % es de nacionalidad extranjera (56,4 % extracomunitaria). El 32,8 % no está empadronado (+7,1 puntos respecto a 2023) y el 75 % no tiene ingresos regulares [F1].
- **Cada vez más entradas recientes y menos salidas.** El 36,6 % lleva menos de 6 meses en la calle, pero uno de cada seis lleva más de 5 años. Solo el 23,8 % tiene una salida prevista (28,1 % en 2023) y el 72,6 % no espera acceder a ningún alojamiento [F1].
- **La red está saturada.** Hay ~2.800 plazas residenciales y todas están ocupadas. Desde 2019 ya no hay acceso directo a los albergues municipales: hace falta una derivación de servicios sociales que puede tardar **6–8 meses**. Entre 2024 y 2026 han bajado los servicios de comida al mediodía (de 12 a 6) y las duchas de acceso directo (de 17 a 15) [F7].
- **Las necesidades básicas no están cubiertas.** El 26 % no puede cubrirlas. Declaran dificultad para descansar de día (58 %), guardar pertenencias o documentos (54 %), hacer trámites (62 %), cargar el móvil (39 %) y conectarse a internet (39 %) [F1].
- **Violencia y aporofobia.** El 83,3 % ha sufrido algún delito, agresión o discriminación y al 80 % le han robado. El 41,4 % de las mujeres ha sufrido agresiones sexuales. Dos de cada tres victimizaciones no se denuncian [F8].
- **Mortalidad.** Entre 2015 y 2025 murieron en Barcelona 682 personas que vivían o habían vivido en la calle. Quienes vivían en la calle murieron de media a los **49 años** (las mujeres, a los 45), unos 34 años antes que la media de la ciudad. El 60 % murió en la propia calle [F9].
- **Presión normativa y policial.** Arrels denuncia multas y retirada de pertenencias desde el Pla Endreça (2023) [F41]. También critica la reforma de la ordenanza de convivencia aprobada a finales de 2025, que endurece las sanciones [F3][F20], y los desalojos de 2025, que han desplazado a la gente hacia la periferia y zonas industriales [F2].
- **Arrels vive un récord de demanda con financiación mayoritariamente privada.** En 2025 atendió a 3.337–3.338 personas. Ingresó 6,29 M€: un 69 % privado y un 31 % público (Ajuntament 17 %, Generalitat 13 %). Cuenta con 102 trabajadores y unos 355 voluntarios estables, y necesita 500–600 voluntarios extra para cada recuento [F3][F4][F5][F10].
- **Reivindicaciones centrales de Arrels:**
  - aprobar la Llei de sensellarisme, bloqueada en el Parlament desde hace unos cuatro años;
  - abrir espacios de baja exigencia en cada distrito o barrio;
  - más vivienda pública y Housing First;
  - padrón proactivo, sin condicionar a él el acceso a los servicios;
  - una ordenanza que no criminalice;
  - servicios básicos universales (taquillas de larga duración, duchas, lavandería);
  - registros oficiales de muertes y de aporofobia.

  Fuentes: [F2][F7][F8][F9].
- **Para el hackathon.** Las oportunidades más claras están en la información sobre servicios: actualizada, verificable, multilingüe, sin conexión y apta para móviles básicos o papel. También en el apoyo logístico a entidades y en la medición agregada. La línea roja es **no mapear nunca dónde duerme una persona** (ver sección 7).

---

## 2. Magnitud y evolución

### 2.1 Tabla de indicadores

| Indicador | Valor | Año | Ámbito | Fuente |
|---|---|---|---|---|
| Personas durmiendo en la calle, recuento ciudadano XAPSLL | 658 | 2008 | BCN | [F22] |
| Ídem | 838 | 2011 | BCN | [F22] |
| Ídem | 941 | 2016 | BCN | [F22] |
| Ídem (**Contradicción:** la tabla 1 del mismo informe da 956) | 1.027 | 2017 | BCN | [F22] |
| Ídem | 956 | 2018 | BCN | [F22] |
| Ídem (último recuento de calle de la XAPSLL) | 895 | 2021 | BCN | [F22] |
| Personas en la calle, estimación SASSEP (personas distintas detectadas en un mes, mayo) | 1.063 | 2022 | BCN | [F22] |
| Ídem | 1.244 | 2023 | BCN | [F22] |
| Ídem | 1.245 | 2024 | BCN | [F22][F54] |
| Ídem (informe de prospección de junio) | 1.547 | 2025 | BCN | [F1] (nota 1) |
| Personas en la calle según el Ajuntament ("casi 1.800", +33 %) | ~1.800 | fecha no visible (prob. fin 2025–inicio 2026) | BCN | [F45] |
| Recuento nocturno de Arrels (noche del 12 al 13/6, 549 voluntarios) | 1.195 | 2019 | BCN | [F16] |
| Recuento de Arrels (mayo, covid) | 1.239 | 2020 | BCN | [F17] |
| Ídem | 1.064 | 2021 | BCN | [F17] |
| Ídem (15/6, 522 voluntarios, 61 barrios) | 1.231 | 2022 | BCN | [F15] |
| Ídem (13/12) | 1.384 | 2023 | BCN | [F13] |
| Ídem (3/12, más de 600 voluntarios, 73 barrios) | **1.982** | 2025 | BCN | [F2] |
| Personas durmiendo en el aeropuerto del Prat (no sumadas al total) | 63 | 2025 | El Prat | [F2] |
| Personas en asentamientos (SASSEP) | 265 / 695 / 383 / 340 / 260 | 2008 / 2011 / 2016 / 2021 / 2024 | BCN | [F22] |
| Número de asentamientos irregulares (no de personas) | 60 (objetivo 2030: 0) | 2024 | BCN | [F54] |
| Personas alojadas en recursos de la XAPSLL | 1.190 / 1.907 / 3.268 (incluye 549 plazas covid) / 2.808 / 2.913 / 2.860 | 2008 / 2016 / 2020 / 2021 / 2023 / 2024 | BCN | [F22] |
| Total de personas sin hogar XAPSLL (calle + asentamientos + recursos) | 2.113 / 3.231 / 4.043 / 4.477 / 4.365 | 2008 / 2016 / 2021 / 2023 / 2024 | BCN | [F22][F54] |
| Plazas públicas o concertadas del total de 2.860 | 1.841 (64 %); privadas 1.019 | 2024 | BCN | [F22] |
| Plazas residenciales (municipales y de entidades), todas ocupadas | ~2.800 | 2026 | BCN | [F7] |
| Estimación amplia de personas sin hogar (~2.000 en calle, ~3.000 en albergues, ~3.500 en pensiones, ~400 en asentamientos) | ~8.000 | 2026 | BCN | [F39][F51] |
| Empadronados sin domicilio fijo | ~4.000 / 24.022 / 45.913 / 46.600 / **48.832** | 2016 / ene-2022 / ene-2024 / nov-2025 / may-2026 | BCN | [F35][F44] |
| …de ellos, sin vínculo con servicios sociales | 41.313 | may-2026 | BCN | [F35] |
| Gasto municipal en sinhogarismo | 51 M€ (+31 % en dos años) | 2025 | BCN | [F39] |
| Presupuesto de la Generalitat para sinhogarismo (todo el territorio) | 34,5 M€ | 2026 (previsto) | Cataluña | [F39] |
| Objetivo municipal para 2030 | <500 personas (ver contradicción en 2.3) | 2030 | BCN | [F54] |
| Personas en situación de calle en el área metropolitana y municipios de más de 20.000 habitantes | 6.724 (2.424 en asentamientos) | prob. 2025 | Cataluña (parcial) | [F45] |
| Tasa de personas sin hogar usuarias de centros, por 100.000 habitantes | 42,6 (España: 86,6) | 2022 | Cataluña / España | [F25] |
| Personas sin hogar usuarias de centros de alojamiento o restauración | 28.552 (7.277 en espacio público o alojamientos de fortuna) | 2022 | España | [F25] |
| Muertes de personas que vivían o habían vivido en la calle | 682 (204 vivían en la calle) | 2015–2025 | BCN | [F9] |
| Muertes de personas sin hogar en el último año | 84 / 69 | 2024 / oct-2025 | BCN | [F17][F32] |
| Muertes conocidas por Arrels en lo que va de año | 21 (11 vivían en la calle; 8 murieron en ella) | hasta el 25/8/2026 | BCN | [F43] |
| Personas atendidas por Arrels | 2.564 / >2.600 / >2.100 / 3.283 / 3.218 / 3.337 | 2019 / 2020 / 2021 / 2023 / 2024 / 2025 | BCN | [F17][F21][F3] |

### 2.2 Recuentos por distrito (Arrels)

| Distrito | 2023 | 2025 | Variación |
|---|---|---|---|
| Sants-Montjuïc | 209 | **489** | +134 % |
| Eixample | 302 | 389 | +28,8 % |
| Ciutat Vella | 339 | 372 | ↑ (deja de ser el primero) |
| Sant Martí | 198 | 335 | +69,2 % |
| Les Corts | 44 | 74 | +68,2 % |
| Sarrià-Sant Gervasi | 78 | 68 (dato derivado: "10 menos") | ↓ |
| Gràcia | 57 | 67 | ↑ |
| Horta-Guinardó | 44 | 66 | +50 % |
| Nou Barris | 64 | 62 | ≈ |
| Sant Andreu | 49 | 60 | ↑ |
| **Total** | **1.384** | **1.982** | **+43,2 %** |

Fuente: [F2]. En 2025 se encontró a personas en 47 barrios donde no había nadie en 2023. Crece la presencia en Montjuïc, la Zona Franca y Bon Pastor, y aparecen grupos y tiendas de campaña [F2]. En 2022 la distribución era: Ciutat Vella 344 (28 %), Eixample 297 (24 %) y Sants-Montjuïc 183 (15 %) [F15].

### 2.3 Metodologías y contradicciones

**Métodos de conteo:**
- **Recuento ciudadano XAPSLL.** Una sola noche, más de 700 voluntarios que recorren itinerarios que cubren toda la ciudad. Se ha hecho seis veces: 2008, 2011, 2016, 2017, 2018 y 2021. El mismo día se hace el **recuento de equipamientos** (plazas ocupadas en recursos), que es anual desde 2011, para evitar contar dos veces a la misma persona [F22].
- **Estimación SASSEP (Ajuntament).** Informes mensuales de los equipos de calle municipales, que cuentan las personas *distintas* detectadas durante un mes. Desde 2023 sustituye al recuento de calle en las series de la XAPSLL [F22].
- **Recuento de Arrels.** Una noche, unas 4 horas, más de 600 voluntarios en parejas con un mapa de zona, en los 73 barrios. Solo cuenta a quien se ve, sin despertar a nadie. Es una cifra **de mínimos**: excluye a quienes están en asentamientos cerrados o naves, en el aeropuerto o en el dispositivo de frío [F2][F10]. El próximo es la noche del 10/12/2026 y piden 500 voluntarios [F10].
- **Encuesta de Arrels ("Viure al carrer a Barcelona").** Se hace de día en junio, en recursos de 15 entidades (60 % de las encuestas) y directamente en la calle (40 %). Solo incluye a personas que durmieron al raso la noche anterior (ETHOS 1.1). La muestra no es probabilística (n=670 en 2025), en papel y móvil, y los datos son autodeclarados [F1]. En 2026 se encuestó a 694 personas, pero los resultados aún no constan [F11].
- **INE, Encuesta a las Personas sin Hogar 2022.** Personas de 18 años o más usuarias de centros de alojamiento o restauración en municipios de más de 20.000 habitantes, entrevistadas entre febrero y marzo de 2022. Quien no usa servicios queda fuera [F25].
- **Recuentos nocturnos piloto del Ministerio (2023).** 27 municipios. Arrels lo cita para indicar que el 44 % de las personas sin hogar son españolas [F1][F27]; el informe no se ha leído directamente.
- **Tipología ETHOS (FEANTSA).** Cuatro categorías conceptuales: sin techo, sin vivienda, vivienda insegura y vivienda inadecuada. Las cifras de "calle" corresponden a la categoría 1 (sin techo), y la encuesta de Arrels se limita a la subcategoría 1.1 [F26][F1].

**Contradicciones detectadas:**
- **Arrels frente al Ajuntament en 2025.** Arrels contó 1.982 en diciembre de 2025, el SASSEP 1.547 en junio de 2025 y el Ajuntament habla de "casi 1.800 (+33 %)" sin fecha clara [F2][F1][F45]. Las fechas y los métodos son distintos (una noche frente a un mes). El +33 % no cuadra con ninguna serie publicada (1.245 × 1,33 ≈ 1.656).
- **2023.** Arrels contó 1.384 en diciembre y el SASSEP estimó 1.244 en mayo [F13][F22].
- **2017.** La misma Diagnosi 2024 da 956 en una tabla y 1.027 en otra; el informe Agenda 2030 usa 1.026 [F22][F54].
- **Errores de prensa.** Un resumen de Ara en inglés compara el recuento de 2025 con uno "de diciembre de 2024" que no existe [F30]. Nació atribuye el 1.384 a los servicios municipales, cuando es el recuento de Arrels de 2023 [F38].
- **Objetivo de 2030.** El informe Agenda 2030 del Ajuntament dice en el texto "menos de 500 personas durmiendo en la calle", pero el indicador 1.1.2 lo aplica al *total* de personas sin hogar (4.365 en 2024) [F54].
- **Edad media de muerte.** Las cifras de 49 años (2015–2025, solo personas que vivían en la calle) [F9], "antes de los 60" [F32] y 57 años (campaña de placas, últimos 8 años; dato de prensa) se refieren a poblaciones y periodos distintos.
- **Cifras propias de Arrels:**
  - personas atendidas en 2025: 3.337 en el resumen [F3], 3.338 en la infografía de la memoria y 3.388 en la carta de la directora [F4], probablemente una errata;
  - personas nuevas en 2025: 1.524 [F3] frente a 1.656 [F4];
  - voluntarios: 358 [F3], 355 [F4] y ~340 [F1];
  - visitas en calle en 2024: 7.219 [F17] frente a 7.268 [F21];
  - personas atendidas en 2024: 3.218 [F21] frente a las 3.229 que se deducen de "+108" [F3].
- **Ingresos de las personas alojadas en la XAPSLL.** Entre 2023 y 2024 la renta garantizada pasa del 1,7 % al 10,4 % y el IMV del 12,2 % al 2,5 % [F22]. Parece un error de clasificación y conviene no usar estas cifras sin verificarlas.
- **Muertes de 2026.** VilaWeb da 11 en el subtítulo y 21 en el cuerpo [F43]. Las 11 corresponden a personas que vivían en la calle.

---

## 3. Perfil

Salvo que se indique otra cosa, los datos vienen de la encuesta de Arrels de junio de 2025 (personas que durmieron al raso la noche anterior; n entre 633 y 667 según la pregunta) [F1].

| Dimensión | Dato (año) | Fuente |
|---|---|---|
| Género | Hombres 87,6 %; mujeres 10,6 % (9,4 % cis, 1,2 % trans); no binarios 1,3 % (2025) | [F1] |
| Mujeres en recursos residenciales de la XAPSLL | 29 %; hombres 54 %; menores 14,1 % (2024) | [F22] |
| Edad | Media de 42,7 años (43,4 en 2023). 18–29: 20,5 % (15 % en 2023). 36–55: 48 %. Más de 55: 19,1 % (2025) | [F1] |
| Personas de 65 años o más atendidas | ~256 (45 en la calle y 210 en recursos) (2024) | [F22] |
| Nacionalidad | Extranjera 71,8 %: extracomunitaria 56,4 %, comunitaria 15,4 % (20,6 % en 2023). Española 27,4 % (2025) | [F1] |
| Nacionalidad en recursos de la XAPSLL | Española 28,5 %. No comunitaria 58,4 %. Irregulares 30,5 % del total. Solicitantes de protección internacional 3,1 % (2024) | [F22] |
| Situación administrativa | El 75,2 % tiene documento de identidad de su país. No cumplen los requisitos para trámites de extranjería el 68 % de los extracomunitarios y el 44,7 % de los comunitarios. Un 9 % ha pedido asilo (7,6 % en España, pendiente de resolución) (2025) | [F1] |
| Empadronamiento | Empadronado: 63 % (53,1 % en Barcelona y 9,9 % en otro municipio). No empadronado: 32,8 % (25,7 % en 2023) (2025) | [F1] |
| Motivo de no estar empadronado | Sin documentación 53,5 %; denegación del municipio 12,1 %; no sabe qué es el padrón 9,1 %; decisión propia 5,6 % (2025) | [F1] |
| Estudios | Como máximo primaria: 37 %. Incluye un 2 % que no sabe leer ni escribir y un 15 % con primaria incompleta. Estudios superiores: 16 % (2025) | [F1] |
| Ingresos | Sin ingresos regulares: 75 %. Prestaciones sociales: 12 % del total. Pensión: 6,5 %. Trabajo formal: 1 %. Trabajo informal: 2 %. Entre quienes tienen ingresos, el 58 % es de nacionalidad española y el 8 % extracomunitaria (2025) | [F1] |
| Motivo de pérdida del último alojamiento (respuesta múltiple) | Migración 18 %; problemas de vivienda 18 %; pérdida del trabajo 16 %; familia 15 %; separación 14 %; desahucio 7 %; no poder pagar 7 %; drogas 6 %; violencia 3,5 %; hospitalización 3,5 %; prisión 3 %; fin de la tutela de menores 1,5 % (2025) | [F1] |
| Último alojamiento estable | Alquiler 26,8 %; propiedad 8,5 %; con familiares o amigos 17,7 %; vivienda ocupada 5,6 %; albergue 13,3 %; pensión u hostal 6,6 %; vivienda con apoyo 4,4 %. Un 24,3 % pasó por recursos temporales antes de volver a la calle (2025) | [F1] |
| Tiempo en la calle | Media de 3 años y 6 meses (4a5m en 2023; máximo de 5a6m en 2020). Menos de 6 meses: 36,6 % (29,5 % en 2023). Más de 5 años: ~16 %, uno de cada seis (2025) | [F1] |
| Recurrencia | El 34,3 % ya había vivido en la calle antes; de ellos, el 23,8 % cuatro o más veces (2025) | [F1] |
| Salida prevista | 23,8 % (28,1 % en 2023). De quienes tienen una, el 34,2 % espera plaza en un albergue (2025) | [F1] |
| Jóvenes que han pasado por centros de protección de menores | 15 % del total; 41 % entre los menores de 25 años (2023) | [F13] |
| Salud autopercibida | El 42 % la valora negativamente (menos del 20 % en la población general). ~4 de cada 10 tienen una enfermedad crónica: trastorno mental 33,1 %, infecciosa 23,5 %, musculoesquelética 17,9 % (2023–2024) | [F12] |
| Salud, contexto estatal (usuarios de centros) | Tarjeta sanitaria 80,5 % (68 % entre extranjeros). Síntomas depresivos 59,6 %. Enfermedad crónica 37,4 %. Trastorno mental diagnosticado 9,4 %. **Discapacidad 20,5 %**. Consumo alto de alcohol 3,9 %. Consumo de drogas en el último mes 18,3 % (2022, España) | [F25] |
| Discapacidad en la población de calle de Barcelona | **No consta.** Arrels no publica el dato en [F1] ni en [F12]; la XAPSLL [F22] tampoco. El INE (20,5 %, España) es el único dato disponible | — |

**Dónde duermen.** Ver la tabla 2.2. Los desalojos de 2025 (Ciutadella, Estació del Nord, Parc Joan Miró y el centro de primera acogida de Nou Barris) han empujado a la gente hacia los márgenes y las zonas industriales. Esto dificulta llegar a los servicios y que los equipos de calle encuentren a las personas [F2]. Se detectan más agrupaciones al anochecer, como forma de protección [F30].

**Inferencia:** el perfil ha cambiado: hay más jóvenes, más extracomunitarios sin padrón y más entradas recientes. Las barreras actuales son sobre todo administrativas (padrón, documentos, extranjería) y de información en las primeras semanas, además de la falta de vivienda.

---

## 4. Barreras y riesgos

### 4.1 Acceso a servicios básicos (ducha, WC, agua, comida, taquillas, lavandería, carga, wifi)

- **Dificultad declarada** (respuestas "difícil" más "muy difícil", 2025, n=633) [F1]:
  - conseguir dinero: 83 %;
  - hacer un trámite de documentación: 62 %;
  - descansar a cubierto durante el día: 58 %;
  - contactar con su referente social: 55 %;
  - comer caliente: 54,7 %;
  - guardar pertenencias o documentación: 54 %;
  - ropero: 49 %;
  - ropa de abrigo: 44 %;
  - ir al lavabo: 42 %;
  - higiene: 41 %;
  - cargar el móvil: 39 %;
  - acceder a internet: 39 %;
  - comer: 38 %.
- **Quienes acaban de llegar están peor.** El 44,4 % de quienes llevan menos de un mes en la calle no cubre sus necesidades básicas, frente al 26 % del total [F1].
- **La oferta se reduce** (comparación de las guías de Arrels de 2024 y 2026) [F7]:
  - duchas de acceso directo: de 17 a 15;
  - peluquería: de 7 a 1;
  - comidas al mediodía: de 12 a 6;
  - desayunos: 13, sin cambios;
  - en los espacios de descanso, algunos exigen usar otro servicio y los municipales han reducido horarios.
- **Taquillas.** No hay ningún servicio público de taquillas de larga duración. La consigna de Arrels, una de las tres de entidades, guarda bolsas de 233 personas [F7]; en 2025 la usaron 358 personas [F4]. Siete servicios municipales permiten guardar documentos [F7].
- **Uso del centro abierto de Arrels en 2025:** 2.697–2.699 personas; servicios higiénicos 620–621; ropero 1.540–1.542; orientación 744, unas 2 al día [F3][F4].
- **En verano** hay menos recursos abiertos y otros reducen horario, así que la gente pasa más horas en la calle [F43].
- **Agua y refugios** (datos abiertos). Barcelona publica un dataset de fuentes de agua potable [F52] y otro de la red de refugios climáticos [F53]. **No consta** un dataset abierto de lavabos públicos ni de duchas o servicios sociales para personas sin hogar (se buscó en Open Data BCN y datos.gob.es).

### 4.2 Empadronamiento y documentación

- El 32,8 % no está empadronado y el principal motivo es la falta de documentación (53,5 %) [F1].
- **Padrón en sedes de entidades.** En mayo de 2024 el Ajuntament dejó de permitir el empadronamiento colectivo en sedes de entidades que no ofrecen cama. Afectó a unas 1.700 personas, que tuvieron que rehacer el trámite [F35][F36]. Las entidades temían perder meses de tarjeta sanitaria y retrasos en las regularizaciones; los trámites alternativos tardaban más de 3 meses [F36].
- **Controles periódicos del padrón sin domicilio fijo.** El Ajuntament ha pasado de controles aleatorios a periódicos: hasta tres visitas y una llamada. Si no se localiza a la persona en 7–8 meses, se le da de baja. Arrels advierte que la gente se mueve y que le roban o pierde el teléfono [F35].
- **Citas.** La Síndica de Barcelona recoge esperas de al menos 3 meses para una cita en el SAIER o el SIS, necesaria para el informe de residencia. Mientras tanto, no hay tarjeta sanitaria (fecha no visible) [F48].
- **Correspondencia.** El Ajuntament prepara avisos por SMS para quien tiene correo en el centro donde está empadronado: unos 7.500 SMS al mes, ~375 €/mes. La primera licitación quedó desierta [F44].
- **Robo de documentación.** Al 80 % le han robado dinero, pertenencias o documentación [F8], y la pérdida de documentos agrava la exclusión administrativa [F1].
- **Regularización extraordinaria de 2026** (plazo hasta el 30/6/2026). No está pensada para quien vive en la calle. Cuesta reunir certificados de antecedentes, se han perdido o robado NIE, y la renovación exigirá una oferta de trabajo de un año. Muchas personas ni siquiera saben que existe [F34].

### 4.3 Tarjeta sanitaria y prestaciones (IMV, RGC)

- El 25 % no tiene cobertura sanitaria pública; los más excluidos son mujeres, jóvenes y extranjeros (Arrels, 2024) [F12]. En el contexto estatal, el 80,5 % de los usuarios de centros tiene tarjeta (INE, 2022) [F25].
- **Altas hospitalarias.** Solo al 13 % de quienes fueron hospitalizados se le ofreció alojamiento al recibir el alta. Menos de un tercio vio a una trabajadora social durante el ingreso. El 23 % no toma medicación que tiene prescrita (2024) [F12].
- **Prestaciones.** Solo el 12 % de las personas en la calle cobra alguna (2025) [F1]. Entre las alojadas en recursos de la XAPSLL, el 46 % no tiene ingresos y las transferencias públicas llegan al 30,6 % (2024) [F22].
- La valoración de la dependencia está diseñada para personas con domicilio y una red familiar; quienes tienen una "dependencia social" quedan fuera (XAPSLL, 2024) [F22].
- **No consta** un dato específico sobre solicitudes de IMV o RGC denegadas a personas en la calle en Barcelona (se buscó en [F1], [F22] y en prensa).

### 4.4 Mercado de vivienda y saturación de albergues

- Todas las ~2.800 plazas residenciales están ocupadas. Desde 2019 se necesita una derivación de servicios sociales, que tarda 6–8 meses, para acceder a los centros de primera acogida [F7].
- La vivienda pública es menos del 2 % del parque de Barcelona [F7].
- En 2024 el número de personas alojadas en pisos bajó ligeramente. Las entidades dicen que cada vez les cuesta más mantener sus programas de pisos por la subida de los alquileres [F22].
- Muchos recursos son temporales y rotatorios: en algunos casos la estancia máxima es de dos años [F1].
- Arrels alojó a 264 personas en 2025 (15 empezaron a vivir en un piso). La Llar Pere Barnés ha acogido a unas 400 personas en 18 años [F4].
- Operación Frío 2025–2026: pasó de 100 a 178 plazas, más 12 profesionales (enero de 2026) [F33].

### 4.5 Arquitectura hostil

- El mapa colaborativo de Arrels, hecho en Google Maps con fotos, recoge más de **1.200 elementos en Barcelona** y más de 1.500 si se suman los municipios del entorno. Más de 300 se añadieron en el primer trimestre de 2026 (prensa, 12/3/2026) [F40][F19].
- ERC propuso un informe técnico, hecho con Arrels, sobre tipo, ubicación y titularidad de estos elementos, una guía de diseño inclusivo y un plan para sustituirlos. **No consta** la decisión final del Ajuntament [F40].
- **Contradicción:** la misma noticia habla de "más de mil" y de "más de 1.200" elementos [F40].

### 4.6 Policía, ordenanzas, multas y retirada de pertenencias

- **Pla Endreça (desde julio de 2023).** Las personas atendidas por Arrels recibieron unas 30 multas en un año, de importes más altos que antes, y algunas acumulan miles de euros [F41]. Hay testimonios de retirada de mantas, colchones, documentos, móviles y medicación, y de pérdida de turnos de comida por los desalojos repetidos [F41]. El plan no recoge datos sobre las personas sin hogar afectadas [F41].
- **Ordenanza de convivencia.** La reforma se aprobó definitivamente a finales de 2025 y, según Arrels, sube las multas [F3]. Arrels pidió [F20]:
  - excluir de la ordenanza las actividades de "sostenimiento de la vida" (dormir, asearse, lavar la ropa en fuentes, usar los bancos);
  - derogar las secciones sobre mendicidad;
  - prohibir el decomiso arbitrario de pertenencias;
  - incluir la aporofobia como forma de discriminación;
  - que el observatorio de convivencia recoja datos sobre el impacto de las sanciones.

  **No consta** qué alegaciones se aceptaron: el dictamen no se ha leído.
- **Desalojos de 2025.** En agosto se desalojó a unas cuarenta personas del Parc de l'Estació del Nord [F42]; también hubo desalojos en Ciutadella, Parc Joan Miró y Nou Barris [F2]. La directora de Arrels sostiene que estas medidas agravan el problema en vez de resolverlo [F2].
- La Síndica de Barcelona recomendó registrar las actuaciones policiales para que sean trazables (2024) [F41].

### 4.7 Aporofobia y violencia

- **Encuesta de Arrels 2025** (monográfico núm. 2, septiembre de 2026) [F8]:
  - algún delito, agresión o discriminación: 83,3 %;
  - robos: 80 %;
  - insultos o amenazas: 61,6 %;
  - agresiones físicas: 48,4 %;
  - agresiones sexuales: 41,4 % de las mujeres y 4,6 % de los hombres;
  - unas dos de cada tres victimizaciones no se denuncian, sobre todo porque se cree que "no sirve de nada";
  - el 24,7 % identifica una motivación aporófoba.
- **Infradetección judicial.** En las resoluciones judiciales de 2018 a 2022, la aporofobia solo aparece como motivación en el 0,6 % de los casos [F8].
- **Contexto estatal.** El INE 2022 da un 50,3 % de víctimas de algún delito o agresión; entre ellas, el 21,9 % de las mujeres sufrió una agresión sexual [F25]. Hatento (2015) da un 47 % de víctimas de incidentes o delitos de odio, con repetición en el 81,3 % de los casos. Los agresores suelen ser hombres de 18 a 35 años, y un 10 % de las víctimas denuncia humillaciones policiales [F29].
- **No consta** un dato reciente de HOGAR SÍ/Hatento posterior a 2015. Se buscó en hogarsi.org a través del buscador y en prensa.

### 4.8 Muertes en la calle

- **Informe "Viure al carrer mata" (2015–2025)** [F9][F49]:
  - 682 muertes de personas que vivían o habían vivido en la calle; 204 de ellas vivían en la calle;
  - edad media de muerte: 49 años (mujeres 45, hombres 50), frente a 83 en la ciudad (2025);
  - quienes habían accedido a un alojamiento murieron a los 62 años de media;
  - dos de cada tres muertes de personas en la calle ocurrieron antes de los 55 años;
  - el 60 % de las personas que vivían en la calle murió en la calle;
  - causas: médicas 43 %; externas 27% (violencia, sobredosis, suicidio). La sobredosis pesa especialmente entre las mujeres.
- **Por año:** 84 en 2024 [F17]; 69 en el año anterior a octubre de 2025 [F32]; 21 hasta el 25/8/2026, cuatro de ellas en julio y agosto de personas que vivían en la calle [F43].
- **No consta** un registro oficial de mortalidad de personas sin hogar. Arrels reclama crearlo [F9].

### 4.9 Clima: calor y frío

- **Calor.** Del 1/8 al 14/9/2026 abrió un refugio diurno climatizado de 75 plazas, de 10 a 19 h. Si se llena, se aplican turnos priorizando a las personas más vulnerables [F24]. Ara recoge que la directora de Arrels alerta del impacto directo del calor sobre quien no puede descansar (julio de 2026) [F37]. En verano de 2026 murieron 4 personas que vivían en la calle, aunque la fuente no atribuye la causa al calor [F43].
- **Frío.** El dispositivo preventivo funciona desde el 2/12/2025 con ~100 plazas, ampliadas a 178 [F33]. En el invierno de 2025–2026 murieron un hombre en Badalona y otro en Barcelona en los días más fríos [F43]. Arrels pide alojamiento estable en vez de medidas estacionales [F43].
- La red general de refugios climáticos (datos abiertos) no está pensada específicamente para personas sin hogar [F53]. **Inferencia:** sus horarios y normas de uso pueden no encajar con esta población. No se ha verificado.

### 4.10 Riesgos específicos de mujeres y personas LGTBI

- En la calle, las mujeres son el 10,6 % y las mujeres trans el 1,2 %; los no binarios, el 1,3 % [F1]. En los recursos de la XAPSLL, las mujeres son el 29 % [F22]. El sinhogarismo femenino se esconde más (en casas de otros, relaciones de dependencia, sobreocupación), pero cuando llega a la calle suele ser más grave [F1].
- Las mujeres sufren más casi todas las formas de victimización: agresión sexual 41,4 % [F8]. Desconfían de la policía y la justicia [F8].
- El 16 % de las mujeres encuestadas en 2023 perdió la vivienda por violencia [F42].
- Su edad media de muerte es de 45 años, y la sobredosis pesa más en su caso [F9].
- La mayoría de recursos no está adaptada a identidades no normativas, que los evitan por miedo al acoso [F1].
- El 1,6 % de las personas migrantes salió de su país por discriminación por orientación sexual [F1].
- El Ajuntament cita recursos específicos para mujeres, como La Llavor y La Violeta [F54].

### 4.11 Brecha digital

- **Encuesta en el centro abierto de Arrels** (citada por betevé, fecha no visible, ~nov. 2026) [F44]:
  - un ~20 % no tiene móvil;
  - más del 30 % de quienes lo tienen tiene problemas para cargarlo o conectarse;
  - el 56 % tiene dificultades con los trámites administrativos.
- **Encuesta de calle 2025.** Cargar el móvil es difícil para el 39 % y acceder a internet, para otro 39 % [F1].
- **Contexto estatal** (INE 2012 y 2022, analizado en RiiTE en 2025) [F28]:
  - acceso a internet: 46,1 % en 2012 y 73,2 % en 2022;
  - brecha con la población general: 21,3 puntos;
  - el smartphone es el principal dispositivo de acceso (80,4 %).
- **Riesgos documentados:** robo de móviles (80 % ha sufrido robos [F8]) y teléfonos perdidos que impiden localizar a la persona en los controles del padrón [F35].
- **No consta** un estudio específico sobre la "administración digital por defecto" (cita previa online) en esta población de Barcelona. Se buscó en Ajuntament, Síndic y prensa. **Inferencia:** las esperas de cita del SAIER y el SIS [F48] y el plan de SMS [F44] indican que las notificaciones y citas dependen cada vez más del móvil.

### 4.12 Acceso a la información (qué servicios hay, horarios, requisitos)

- El 81 % de quienes llevan menos de un mes en la calle no había recibido ninguna atención social. Lo mismo le pasaba al 56 % de los menores de 25 años en los seis meses anteriores (2023) [F13].
- La guía web de Arrels ("(Sobre)viure al carrer a Barcelona") recoge 40 recursos y 76 servicios básicos (actualización de 2026) [F7]:
  - está en catalán, castellano e inglés e incluye horarios y requisitos;
  - **no muestra fecha de actualización** ni un canal para notificar cambios, y no consta versión PDF [F18];
  - una versión anterior hablaba de más de 70 recursos y 50 consejos de personas con experiencia en la calle [F18].
- Existen guías paralelas. La de la Comunidad de Sant Egidio de 2025 recoge 500 direcciones en papel, con 3.000 ejemplares [F47]. **Inferencia:** la información está fragmentada en varias guías de distintas organizaciones, con calendarios de actualización distintos.
- Hay más personas en zonas periféricas, lo que dificulta tanto que conozcan los servicios como que los equipos de calle los encuentren [F2].

### 4.13 Barreras lingüísticas

- **No consta** ningún dato sobre las lenguas que hablan las personas en la calle en Barcelona. Se buscó en [F1], [F13], [F22] y en prensa.
- **Hecho:** el 71,8 % es extranjero y el 56,4 % extracomunitario [F1]. Un 14 % de las personas nacidas fuera salió de su país por conflictos políticos o bélicos [F1].
- **Inferencia:** es probable que haya una necesidad importante de información en lenguas no europeas, por ejemplo árabe, darija, urdu o wolof, pero no se ha verificado. La guía de Arrels solo está en catalán, castellano e inglés [F18].
- **Hecho:** un 2 % no sabe leer ni escribir y un 15 % no terminó primaria [F1].

---

## 5. Retos de Arrels como organización

### 5.1 Financiación y dependencia de fondos

- **2025** (cifras pendientes de auditoría) [F5][F4]:
  - ingresos de 6.289.646 € y gastos de 6.137.384 €;
  - privado 69 %: cuotas de socios 18 %, legados 14 %, donaciones puntuales 13 %, empresas y entidades 11 %, otros 7 %, aportaciones de residentes 6 %;
  - público 31 %: Ajuntament 17 %, Generalitat 13 %, otras administraciones 1 %;
  - gasto: alojamiento y apoyo social 55 %, primera acogida y equipos de calle 22 %, estructura 10 %, sensibilización e incidencia 8 %, taller 5 %.
- **2024** [F6]: ingresos de 5,60 M€ y gastos de 6,06 M€, es decir, un déficit de ~0,46 M€. Privado 67 % y público 33 %.
- 6.058 socios y donantes en 2025 [F4].
- **Contradicción:** la página de cuentas de 2025 habla de "cierto déficit", pero las cifras publicadas dan superávit [F5].
- **Inferencia:**
  - los legados (14 %) son volátiles;
  - el 30 % público depende de dos administraciones con las que Arrels mantiene conflictos de incidencia (sección 5.6);
  - el déficit de 2024 sugiere tensión entre una demanda récord y unos ingresos limitados.

### 5.2 Demanda creciente y saturación de la red pública

- Atención récord en 2025: 3.337–3.338 personas, 1.524–1.656 de ellas nuevas. El centro abierto recibió a 2.699 personas (+5 %). Arrels recibió 3.166 avisos de vecinos, servicios y administraciones [F3][F4].
- Arrels no puede derivar con agilidad: las plazas están llenas y la derivación tarda 6–8 meses [F7].
- La directora habla de saturación y de mucha gente nueva a la que no conocen (sept. 2025) [F42].

### 5.3 Coordinación con el Ajuntament, la Generalitat y otras entidades

- Arrels forma parte de la XAPSLL y de su comisión de diagnóstico [F22]. También del espacio de la Síndica [F45] y de la Taula de ciutat sobre sensellarisme del Ajuntament [F1].
- Arrels denuncia un "vacío competencial" entre municipios y Generalitat [F1]. El Ajuntament reclama una visión supramunicipal y la Generalitat no facilitó a la prensa el detalle de su gasto [F39]. Arrels critica que no se sepa cómo se han ejecutado los 14 M€ para comprar pisos [F39].
- Hay coordinación operativa con el Ajuntament para repartirse trámites, por ejemplo en la regularización de 2026 [F34].
- El pleno extraordinario del 19/12/2025 aprobó una propuesta de Junts [F23]:
  - un plan de 60 M€;
  - un centro de baja exigencia por distrito;
  - reforzar Housing First;
  - una estrategia para personas con menos de 6 meses en la calle;
  - sesiones periódicas de seguimiento con las entidades de la XAPSLL.

  Tiene **carácter de impulso político, no ejecutivo**. Arrels dice que vigilará su aplicación [F3].

### 5.4 Voluntariado: captación y retención

- En 2025 tenía unos 355–358 voluntarios estables [F3][F4].
- Cada campaña anual necesita además voluntarios puntuales: más de 600 para el recuento de 2025, 500 pedidos para el de 2026, 271 para la encuesta de 2025 y más de 400 para la de 2026. Desde 2016 han participado más de 6.500 personas en las encuestas [F2][F10][F1][F11].
- Requisitos del voluntariado del recuento: ser mayor de edad, tener un móvil con internet y batería cargada, y recibir formación previa por email o vídeo [F10].
- **No consta** ningún dato de retención o rotación del voluntariado (se buscó en la web de Arrels y en prensa). **Inferencia:** el modelo depende de picos masivos de voluntariado formado en pocos días, lo que es un reto logístico recurrente.

### 5.5 Mantener la información actualizada, recoger datos y medir el impacto

- **Guía práctica.** Se actualizó en 2026 y documenta los cambios de 2024 a 2026 en duchas, comidas y peluquería [F7]. **Inferencia:**
  - la actualización es manual y periódica;
  - no hay fecha visible por ficha ni canal de corrección [F18];
  - hay cambios estacionales de horario [F43] que una guía estática no recoge.
- **Producción de datos propia.** Arrels genera datos que la administración no tiene: recuento, encuesta anual, registro de muertes, mapa de arquitectura hostil y monográficos sobre salud y violencia [F2][F1][F9][F19][F8][F12]. El mapa de arquitectura hostil se basa en Google Maps [F19].
- **Calidad y coherencia de los datos.** Arrels publica cifras distintas para un mismo indicador (ver 2.3). **Inferencia:** hacen falta una fuente única de datos y un mejor control de versiones.
- **Demandas a la administración sobre datos** [F9][F8][F41]:
  - registro estable de muertes con definiciones comunes;
  - indicadores de aporofobia;
  - registrar la situación de sinhogarismo en los registros policiales, judiciales y sanitarios;
  - el Pla Endreça no mide el impacto sobre las personas sin hogar.
- **Retos que Arrels se marca para 2026** [F4]:
  - coordinación sanitaria (incluida Salut Sense Sostre);
  - **prospecciones nocturnas mensuales**;
  - consolidar una red europea de abogados de calle (Dinamarca, Italia, Hungría);
  - memoria de las más de 600 personas muertas en la última década;
  - aportar su conocimiento a las administraciones.

### 5.6 Incidencia política y conflictos con administraciones

- **Conflictos documentados:**
  - Pla Endreça (2023–2024) [F41];
  - fin del padrón en sedes de entidades (2024) [F36][F35];
  - desalojos de 2025 [F2][F42];
  - reforma de la ordenanza de convivencia (2025) [F20][F3];
  - controles de aeropuerto (mencionados por la Generalitat; **no consta** el detalle) [F45].
- **Ley catalana.** La proposición de ley de medidas urgentes contra el sinhogarismo lleva ~4 años en el Parlament, en fase de enmiendas, y la Síndica la describe como "encallada" [F2][F50]. La versión que cita Arrels exigiría taquillas, lavandería y comida en municipios de más de 1.000 habitantes y duchas en los de más de 10.000 [F7]. **No consta** su aprobación a 27/11/2026.
- **Síndica de Greuges de Catalunya.** Propone un acuerdo de país para acabar con el sinhogarismo de calle en 2035 [F50][F45]:
  - 35 medidas;
  - entre el 0,15 % y el 0,2 % del presupuesto de la Generalitat;
  - 1.500 plazas antes de 2028;
  - servicios mínimos obligatorios antes de 2027.

  La lista completa **no consta**: el artículo de 3Cat da error 403.

### 5.7 Comunicación y lucha contra el estigma

- **Encuesta ciudadana de Arrels** (2.006 entrevistas online en ciudades catalanas de más de 100.000 habitantes, 2023) [F14]:
  - el 84 % ve el sinhogarismo como un problema prioritario;
  - el 75 % considera que dormir en la calle vulnera el derecho a la vivienda;
  - solo el 18 % cree suficiente la atención actual;
  - el 41 % nunca saluda a una persona sin hogar;
  - el 53 % a veces evita hablarle y el 12 % siempre lo hace;
  - al 44 % le molesta que le pidan dinero o ayuda;
  - los jóvenes de 18 a 24 años responsabilizan más a la propia persona.
- El 78 % de la ciudadanía está de acuerdo en que las ordenanzas deben proteger y no sancionar (encuesta del año anterior, citada en 2024) [F41].
- Arrels critica el discurso que vincula sinhogarismo con salud pública o seguridad para justificar desalojos [F30].
- El 8 % del gasto se dedica a sensibilización e incidencia [F5].

### 5.8 Escasez de vivienda para sus programas

- Las entidades tienen cada vez más difícil mantener sus pisos por los precios del alquiler [F22].
- Arrels aplica Housing First desde 2014 en Barcelona y en varios municipios del área metropolitana (web de Arrels, vía buscador; no leída directamente).
- En 2025 solo 15 personas empezaron a vivir en un piso, de un total de 264 alojadas [F4].
- **No consta** cuántos pisos gestiona Arrels ni su lista de espera (se buscó en la memoria de 2025 y la web).

---

## 6. Reivindicaciones de Arrels (las más recientes)

| Reivindicación | Fecha / documento | Fuente |
|---|---|---|
| Invertir en vivienda pública con soluciones para personas en la calle, con distintos niveles de apoyo; más Housing First junto con las entidades | dic. 2025 / nov. 2026 | [F2][F7] |
| Reformar la Mesa de Emergencia Social para que las personas que viven en la calle puedan acceder a vivienda social | dic. 2025 | [F2] |
| Espacios de baja exigencia de día y de noche **en cada distrito o barrio**, pequeños, donde se pueda estar con las pertenencias y que admitan animales, alcohol o chatarra. Deben tener duchas, taquillas y salas climatizadas | dic. 2025 / ago. 2026 / nov. 2026 | [F2][F38][F43][F7] |
| Red urbana de alojamientos estables de baja exigencia y proximidad, en lugar de albergues masificados con lista de espera | jul. 2026 | [F1] |
| No condicionar el acceso a servicios al padrón y hacer empadronamiento proactivo | dic. 2025 | [F2] |
| Ordenanzas de civismo que no criminalicen. Excluir de las sanciones las actividades de supervivencia, derogar la sección sobre mendicidad y prohibir el decomiso de pertenencias | 2025 | [F2][F20] |
| Mejor coordinación entre administraciones para cerrar el vacío competencial | dic. 2025 / jul. 2026 | [F2][F1] |
| **Aprobar la Llei de sensellarisme** sin desvirtuarla y con presupuesto | dic. 2025 / jul. 2026 | [F2][F1] |
| Atención temprana para quien lleva poco en la calle (realojo rápido, tramitación acelerada de prestaciones, salud mental y adicciones), también en la propia calle | jul. 2026 | [F1] |
| Política de desinstitucionalización con protocolos: jóvenes extutelados, salidas de prisión y altas hospitalarias con garantía de alojamiento | jul. 2026 / nov. 2024 | [F1][F12] |
| Vivienda estable, entendida como algo comparable a los 5 años que garantiza la LAU, y no recursos rotatorios de hasta 2 años | jul. 2026 | [F1] |
| Servicios básicos universales: taquillas de larga duración, red de lavabos y duchas, lavandería y comida digna | nov. 2026 | [F7] |
| Indicadores y registro de la aporofobia; formación de los cuerpos de seguridad; protocolos por género y edad; taquillas seguras; sensibilización en las escuelas | sept. 2026 | [F8] |
| Prevención de la mortalidad: registro estable de muertes, revisión permanente de cada muerte, coordinación salud–social en momentos críticos, reducción de daños y protocolos de duelo y de gestión de pertenencias | oct. 2026 | [F9] |
| Cobertura sanitaria universal y protocolos flexibles; protocolizar las altas hospitalarias | nov. 2024 | [F12] |
| Inversión mínima de 100 M€ en 2026: 50 M€ para los ayuntamientos y 50 M€ para comprar pisos | may. 2026 | [F39] |

---

## 7. Implicaciones para el hackathon

### 7.1 Problemas abordables (cada uno ligado a evidencia)

1. **Directorio vivo de servicios básicos con fecha de verificación.** Fichas con horario, requisitos, si hace falta derivación, idioma y estado ("verificado el dd/mm"), mantenidas por entidades.
   - Evidencia: los servicios cambian (comidas de 12 a 6, duchas de 17 a 15, horarios de verano) [F7][F43]; la guía web no tiene fecha visible ni canal de cambios [F18]; existen guías paralelas [F47].
2. **Ruta de los primeros días en la calle.** Un "qué hacer primero" para quien acaba de llegar: dónde comer hoy, ducharse, guardar papeles, empadronarse y pedir la tarjeta sanitaria.
   - Evidencia: el 36,6 % lleva menos de 6 meses [F1]; el 44,4 % de quienes llevan menos de un mes no cubre sus necesidades [F1]; el 81 % no ha recibido atención social [F13].
3. **Mapa de servicios, nunca de personas.** Fuentes de agua [F52], refugios climáticos [F53], duchas, lavabos, consignas y puntos de carga o wifi, con filtros por "abierto ahora" y "sin requisitos".
   - Evidencia: dificultad para cargar el móvil o conectarse (39 %), para descansar de día (58 %) y para usar lavabos (42 %) [F1].
4. **Asistente de trámites en lenguaje claro y multilingüe.** Padrón sin domicilio fijo, tarjeta sanitaria, informe de residencia, regularización, IMV o RGC: checklist de documentos y dónde pedir cita. Debe poder imprimirse.
   - Evidencia: el 32,8 % no tiene padrón y al 53,5 % de ellos le faltan documentos [F1]; al 62 % le cuesta hacer trámites [F1]; hay esperas de 3 meses o más [F48]; muchos desconocen la regularización [F34].
5. **Información de consignas y custodia de documentos.** Hacer visible la poca oferta (Arrels 233–358 usuarios; 7 servicios municipales) y su disponibilidad. Cualquier "custodia digital" debe evaluarse con mucho cuidado (ver riesgos).
   - Evidencia: al 80 % le han robado y al 54 % le cuesta guardar documentos [F8][F1][F7].
6. **Herramienta logística para el recuento y la encuesta anuales.** Asignar zonas y parejas, formación, registro sin conexión y recuento agregado por tramo de calle o barrio, sin guardar la ubicación individual.
   - Evidencia: más de 600 voluntarios con móvil, en una noche [F2][F10]; encuestas en papel y móvil [F1]; prospecciones nocturnas mensuales planificadas para 2026 [F4].
7. **Alertas climáticas y de recursos por SMS o difusión sin smartphone.** Avisos de refugio de calor u Operación Frío, cambios de horario y cierres.
   - Evidencia: el refugio de 75 plazas [F24]; frío de 100 a 178 plazas [F33]; cuatro muertes en verano de 2026 [F43]; ~20 % sin móvil [F44]; el SMS de correspondencia del Ajuntament quedó desierto [F44].
8. **Mejora del mapa colaborativo de arquitectura hostil.** Formulario guiado, deduplicación, categorías y exportación para el informe técnico.
   - Evidencia: más de 1.200 elementos en Google Maps y la propuesta de ERC [F40][F19].
9. **Panel de datos agregados para incidencia.** Series históricas, recuentos por distrito y muertes por año, con la metodología explicada y una fuente única para las cifras de Arrels.
   - Evidencia: cifras contradictorias entre fuentes y en las propias publicaciones (sección 2.3).
10. **Herramientas internas para entidades: registro de muertes y de victimizaciones (aporofobia).** Formularios estandarizados y agregación anonimizada.
    - Evidencia: Arrels reclama estos registros [F9][F8]; el 0,6 % judicial frente al 24,7 % autodeclarado [F8].
11. **Sensibilización basada en datos.** Contenidos que respondan a los sesgos que muestra la encuesta ciudadana (41 % nunca saluda) [F14].

### 7.2 Riesgos éticos y de diseño (obligatorios)

- **Nunca mapear dónde duerme una persona ni agrupaciones identificables.** El riesgo es documentado: desalojos y desplazamientos [F2][F42], retirada de pertenencias [F41] y una victimización del 83,3 % [F8]. Los recuentos deben agregarse por barrio o distrito, con umbrales mínimos.
- **Datos especialmente sensibles.** Salud, origen, situación administrativa irregular y victimización son datos de categoría especial o de alto riesgo (RGPD). La regla debe ser minimizar, no recoger identificadores, consentimiento informado y nada de datos personales en la demo. **Inferencia:** existe riesgo de uso indebido por terceros, incluidos fines de control migratorio o policial.
- **Frescura de los datos.** Un directorio desactualizado manda a la gente a un servicio cerrado: pierde tiempo y confianza. Hace falta fecha de verificación visible, una persona responsable por ficha y caducidad automática [F7][F43].
- **Sin conexión y dispositivos básicos.** El 20 % no tiene móvil y al 39 % le cuesta cargarlo o conectarse [F44][F1]. Las soluciones deben funcionar en papel imprimible, SMS, web ligera o PWA sin conexión, y a través de pantallas en centros o de mediadores.
- **Baja alfabetización.** Un 2 % no sabe leer y escribir y un 15 % no terminó primaria [F1]. Conviene usar iconos, audio y lenguaje fácil.
- **Multilingüe.** El 71,8 % es extranjero [F1]. No basta con catalán, castellano e inglés (ver 4.13; las lenguas concretas **no constan**).
- **Robo y pérdida de dispositivos** [F8][F35]. No hay que depender de cuentas personales ni de contraseñas.
- **Codiseño con personas con experiencia en la calle.** La guía de Arrels ya incorpora consejos de personas que han vivido en la calle [F18]. Hay que evitar soluciones que sustituyan la atención humana o la relación de confianza [F34].
- **Sostenibilidad.** ¿Quién mantiene la herramienta después del hackathon? **Inferencia:** Arrels destina un 10 % a estructura [F5] y su capacidad técnica no consta.

---

## 8. Preguntas abiertas

1. ¿Existe una Diagnosi XAPSLL 2026 o un recuento de equipamientos de 2025 o 2026? **No consta** en barcelona.cat ni en prensa a 27/11/2026.
2. ¿Cuál es la cifra oficial y fechada del Ajuntament para 2025–2026 ("casi 1.800, +33 %")? ¿Con qué base se calcula?
3. ¿Se aprobará la Llei de sensellarisme? ¿Con qué servicios mínimos y qué financiación?
4. ¿Qué alegaciones de Arrels se aceptaron en la ordenanza de convivencia (dictamen de diciembre de 2025)?
5. ¿Qué lenguas hablan las personas en la calle en Barcelona y qué tasa real tienen de móvil, smartphone, datos y carga? Lo citado en [F44] procede de una encuesta interna sin publicar.
6. ¿Qué herramientas internas usa Arrels (CRM, registro de atención, guía)? ¿Qué formato de datos podría compartir?
7. ¿Cómo se mantiene hoy la guía práctica? ¿Con qué frecuencia y por quién? ¿Hay un canal para que otras entidades notifiquen cambios?
8. ¿Cuántos pisos gestiona Arrels, con qué lista de espera y con qué coste de alquiler?
9. ¿Se ejecutará el centro de baja exigencia por distrito aprobado el 19/12/2025? ¿Cuándo y dónde?
10. ¿Qué ha pasado con la propuesta de ERC sobre arquitectura hostil (marzo de 2026)?
11. ¿Cuál es el contenido completo del acuerdo de país de la Síndica (35 medidas) y en qué estado está?
12. Fundació Mambré, Sant Joan de Déu Serveis Socials y HOGAR SÍ: **no constan** datos recientes de 2025–2026 sobre sus programas o sobre aporofobia (búsqueda limitada en prensa y repositorios).

---

## 9. Fuentes

| ID | Título | Autor / organización | Fecha | Tipo | URL |
|---|---|---|---|---|---|
| F1 | Viure al carrer a Barcelona. Radiografia d'una ciutat sense llar (núm. 6) | Arrels Fundació | jul. 2026 (datos de jun. 2025) | pdf | https://img.arrelsfundacio.org/wp-content/uploads/2026/07/20260520-arrels-informe-2025-v5-comprimido.pdf |
| F2 | 1.982 persones dormen al carrer a Barcelona | Arrels Fundació | 10/12/2025 | web | https://www.arrelsfundacio.org/1-982-persones-dormen-al-carrer-a-barcelona/ |
| F3 | 2025: un any en què hem atès més persones i el sensellarisme ha crescut a Barcelona | Arrels Fundació | 08/01/2026 | web | https://www.arrelsfundacio.org/resum2025/ |
| F4 | Memòria 2025 | Arrels Fundació | 25/03/2026 | pdf | https://img.arrelsfundacio.org/wp-content/uploads/2026/03/Memoria-2025.pdf |
| F5 | Comptes clars (exercici 2025, pendent d'auditoria) | Arrels Fundació | 2026 | web | https://www.arrelsfundacio.org/qui-som/comptes-clars/ |
| F6 | Straight accounting (exercici 2024) | Arrels Fundació | 2025 | web | https://www.arrelsfundacio.org/en/about-us/straight-accounting/ |
| F7 | L'accés als serveis bàsics per a les persones que viuen al carrer és cada vegada més difícil a Barcelona | Arrels Fundació | 13/11/2026 | web | https://www.arrelsfundacio.org/lacces-als-serveis-basics-per-a-les-persones-que-viuen-al-carrer-es-cada-vegada-mes-dificil-a-barcelona/ |
| F8 | El 80 % de les persones que viuen al carrer han patit situacions de violència (monogràfic núm. 2) | Arrels Fundació | 30/09/2026 | web | https://www.arrelsfundacio.org/el-80-de-les-persones-que-viuen-al-carrer-han-patit-situacions-de-violencia/ |
| F9 | Les persones que viuen al carrer moren, de mitjana, als 49 anys ("Viure al carrer mata 2015-2025") | Arrels Fundació | 28/10/2026 | web | https://www.arrelsfundacio.org/les-persones-que-viuen-al-carrer-moren-de-mitjana-als-49-anys/ |
| F10 | Participa en el recompte de persones que viuen al carrer a Barcelona (2026) | Arrels Fundació | 12/11/2026 | web | https://www.arrelsfundacio.org/participa-en-el-recompte-de-persones-que-viuen-al-carrer-a-barcelona-2/ |
| F11 | Enquestem 694 persones que dormen als carrers de Barcelona | Arrels Fundació | 26/06/2026 | web | https://www.arrelsfundacio.org/enquestem-694-persones-que-dormen-als-carrers-de-barcelona/ |
| F12 | Només al 13 % de les persones que viuen al carrer se'ls ofereix allotjament després de l'alta hospitalària | Arrels Fundació | 26/11/2024 | web | https://www.arrelsfundacio.org/nomes-al-13-de-les-persones-que-viuen-al-carrer-sels-ofereix-allotjament-despres-de-lalta-hospitalaria/ |
| F13 | El 81 % de les persones que porten menys d'un mes al carrer no ha rebut cap tipus d'atenció social | Arrels Fundació | 03/07/2024 | web | https://www.arrelsfundacio.org/el-81-de-les-persones-que-porten-menys-dun-mes-al-carrer-no-ha-rebut-cap-tipus-datencio-social/ |
| F14 | Què pensa la ciutadania sobre les persones que viuen al carrer? | Arrels Fundació | 21/11/2023 | web | https://www.arrelsfundacio.org/enquesta-ciutadania-2023/ |
| F15 | Augmenten a 1.231 les persones que viuen al carrer a Barcelona | Arrels Fundació | 06/07/2022 | web | https://www.arrelsfundacio.org/augmenten-a-1-231-les-persones-que-viuen-al-carrer-a-barcelona/ |
| F16 | Cens 2019: 339 històries de carrer i 1.195 persones dormint al ras | Arrels Fundació | 13/06/2019 | web | https://www.arrelsfundacio.org/cens2019/ |
| F17 | Categoria "Dades" (índice de noticias: 2020 1.239; 2021 1.064; 2024 7.219 visitas; "84 llars per protegir el record") | Arrels Fundació | 2019–2026 | web | https://arrelsfundacio.org/category/noticies/dades |
| F18 | (Sobre)viure al carrer a Barcelona: guia pràctica (ca / es) | Arrels Fundació | 2026 (sin fecha de actualización) | web | https://www.arrelsfundacio.org/guia-practica/ · https://www.arrelsfundacio.org/es/guia-practica/ |
| F19 | Hostile architecture (mapa colaborativo) | Arrels Fundació | s. f. | web | https://www.arrelsfundacio.org/en/hostile-architecture |
| F20 | Aportacions a la reforma de l'Ordenança de convivència | Arrels Fundació (portal de transparencia del Ajuntament) | dic. 2025 | pdf | https://ajuntament.barcelona.cat/transparencia/sites/default/files/2025-12/Arrels%20Fundaci%C3%B3.pdf |
| F21 | Annual report 2024 | Arrels Fundació | 2025 | web | https://www.arrelsfundacio.org/en/annual-report-2024/ |
| F22 | Diagnosi 2024. La situació del sensellarisme a Barcelona. Evolució i relació entre sensellarisme i envelliment | XAPSLL / Institut Metròpoli (A. Sales et al.) | oct. 2024 | pdf | https://barcelona.cat/barcelonainclusiva/ca/2024/10/DiagnosiXAPSLL2024web.pdf |
| F23 | Plenari del Consell Municipal, sessió extraordinària 19/12/2025: Acords | Ajuntament de Barcelona | 22/12/2025 | pdf | https://ajuntament.barcelona.cat/sites/default/files/2026-01/CPlenari%20EXT-19-12-25-Acords.pdf |
| F24 | Obre un refugi de dia per a persones sensellar | Ajuntament de Barcelona (Info Barcelona) | 29/07/2026 | web | https://www.barcelona.cat/infobarcelona/ca/tema/emergencia-climatica/obre-un-refugi-de-dia-per-a-persones-sensellar_40354.html |
| F25 | Encuesta a las personas sin hogar. Año 2022 (nota de prensa) | INE | 19/10/2022 | pdf | https://www.ine.es/prensa/epsh_2022.pdf |
| F26 | ETHOS – European Typology of Homelessness and Housing Exclusion | FEANTSA | 2005 (revisada en 2017) | web | https://www.feantsa.org/en/toolkit/2005/04/01/ethos-typology-on-homelessness-and-housing-exclusion |
| F27 | Proyecto piloto de recuentos nocturnos de personas sin hogar 2023 (Informe final). *No leído directamente; citado vía F1* | Ministerio de Derechos Sociales | 2024 | pdf | https://www.dsca.gob.es/sites/default/files/derechos-sociales/servicios-sociales/docs/Inf-final_RNs.2023_FIN.pdf |
| F28 | Del albergue al smartphone: transformaciones en la conectividad digital del sinhogarismo en España (RiiTE 19) | D. P. López-Carmona; F. E. Haz-Gómez | 01/12/2025 | web (artículo académico) | https://revistas.um.es/riite/article/view/686841 |
| F29 | Casi la mitad de las personas sin hogar en España ha sufrido delitos de odio (Observatorio Hatento) | La Marea | 15/06/2015 | press | https://www.lamarea.com/2015/06/15/casi-la-mitad-de-las-personas-sin-hogar-en-espana-ha-sufrido-delitos-de-odio |
| F30 | Around 2,000 people sleep the streets of Barcelona, 43 % more than two years ago | Ara (EN) | 10/12/2025 | press | https://en.ara.cat/society/around-2-000-people-sleep-the-streets-of-barcelona-43-more-than-two-years-ago_1_5588182.amp.html |
| F31 | Arrels assists 3,337 homeless people in Barcelona in 2025 | Ara (EN) | 08/01/2026 | press | https://en.ara.cat/society/arrels-assists-3-337-homeless-people-in-barcelona-in-2025-hundred-more-than-the-previous-year_25_5612298.html |
| F32 | Música y una casa de cartón para quienes han muerto en la calle | Ara (ES) | 29/10/2025 | press | https://es.ara.cat/sociedad/emergencia-social/musica-casa-carton-han-muerto-calle_1_5545050.html |
| F33 | Barcelona will add 78 more places to care for homeless people on days of intense cold | Ara (EN) | 14/01/2026 | press | https://en.ara.cat/society/barcelona-will-add-78-more-places-to-care-for-homeless-people-days-of-intense-cold_1_5618150.amp.html |
| F34 | La regularización de inmigrantes no está pensada para quien vive en la calle | Ara (ES) | 20/05/2026 | press | https://es.ara.cat/sociedad/inmigracion/regularizacion-inmigrantes-no-pensada-vive-calle_1_5740050.html |
| F35 | 49.000 barceloneses dados de alta en un padrón ficticio | Ara (ES) | 28/06/2026 | press | https://es.ara.cat/sociedad/emergencia-social/49-000-barceloneses-dados-alta-padron-ficticio_1_5782959.html |
| F36 | Barcelona dará de baja a los empadronados en sedes de ONG | Ara (ES) | 08/05/2024 | press | https://es.ara.cat/sociedad/barcelona/barcelona-dara-baja-empadronados-sedes-ong_1_5022019.html |
| F37 | Homelessness grows and spreads through Barcelona | Ara (EN) | 07/07/2026 | press | https://en.ara.cat/society/homelessness-grows-and-spreads-through-barcelona_1_5792030.html |
| F38 | Gairebé 2.000 persones ja dormen al carrer a Barcelona | Nació Digital | 10/12/2025 | press | https://naciodigital.cat/societat/gairebe-2000-persones-ja-dormen-al-carrer-a-barcelona.html |
| F39 | Els diners contra el sensellarisme: l'Ajuntament de Barcelona gasta en solitari més que la Generalitat | Nació Digital | 09/05/2026 | press | https://naciodigital.cat/societat/els-diners-contra-el-sensellarisme-lajuntament-de-barcelona-gasta-en-solitari-mes-que-la-generalitat.html |
| F40 | Un cens públic dels edificis que fan la vida impossible als sensesostre | Nació Digital | 12/03/2026 | press | https://naciodigital.cat/societat/un-cens-public-dels-edificis-que-fan-la-vida-impossible-als-sensesostre-nova-proposta-sobre-la-taula-de-collboni.html |
| F41 | Sancions més dures, estrès i intimidació policíaca: el pla Endreça de Collboni s'acarnissa amb els sense-sostre | VilaWeb | 13/06/2024 | press | https://www.vilaweb.cat/noticies/pla-endreca-collboni-acarnissa-sense-sostres-arrels/ |
| F42 | Més dones i joves: creix el sensellarisme a Barcelona enmig d'una saturació dels serveis socials | VilaWeb | 19/09/2025 | press | https://www.vilaweb.cat/noticies/mes-dones-joves-creix-sensellarisme-barcelona-saturacio-serveis-socials/ |
| F43 | Un enterrament digne […]: "Dormir al carrer mata" (muertes de 2026; no se reproduce la historia personal) | VilaWeb | 25/08/2026 | press | URL omitida: la noticia gira en torno a una persona concreta (KB pública) |
| F44 | L'Ajuntament implanta avisos per SMS per a persones sense domicili fix | betevé | fecha no visible (~nov. 2026) | press | https://beteve.cat/societat/ajuntament-implanta-avisos-sms-persones-sense-domicili-fix/ |
| F45 | La síndica de greuges demana un gran acord de país contra el sensellarisme | betevé | fecha no visible (prob. dic. 2025–ene. 2026) | press | https://beteve.cat/societat/sindica-greuges-demana-gran-acord-pais-sensellarisme/ |
| F46 | La llei contra el sensellarisme busca erradicar el fenomen de les persones dormint al carrer | betevé | fecha no visible (posterior a dic. 2025) | press | https://beteve.cat/societat/llei-contra-sensellarisme-busca-erradicar-fenomen-persones-dormint-carrer/ |
| F47 | Guia 2025 de Sant Egidi: on menjar, dormir i rentar-se | betevé | fecha no visible (~dic. 2025) | press | https://beteve.cat/societat/guia-2025-sant-egidi-serveis-sense-llar/ |
| F48 | La Sindicatura de Greuges, preocupada pels problemes d'empadronament de les persones sense llar | betevé | fecha no visible | press | https://beteve.cat/societat/sindicatura-greuges-preocupada-problemes-dempadronament-persones-sense-llar/ |
| F49 | Homeless people in Barcelona die 34 years earlier than city average | Catalan News (ACN) | 28/10/2026 | press | https://www.catalannews.com/society-science/item/homeless-people-in-barcelona-die-34-years-earlier-than-city-average |
| F50 | La síndica de greuges proposa un acord de país per acabar amb el sensellarisme el 2035 (**403; solo fragmentos del buscador**) | 3Cat | prob. otoño de 2026 | press | https://www.3cat.cat/3catinfo/la-sindica-de-greuges-proposa-un-acord-de-pais-per-acabar-amb-el-sensellarisme-el-2035/noticia-amp/3429461/ |
| F51 | Almenys 8.000 persones sense llar a Barcelona (**403; solo fragmentos del buscador**) | 3Cat / Catalunya Ràdio | prob. 2026 | press | https://www.3cat.cat/3catinfo/almenys-8000-persones-sense-llar-a-barcelona-soc-una-persona-treballadora-i-estic-al-carrer/noticia-amp/3407910/ |
| F52 | Fonts d'aigua de la ciutat de Barcelona | Open Data BCN (Ajuntament) | actualización continua | dataset | https://opendata-ajuntament.barcelona.cat/data/en/dataset/fonts |
| F53 | Xarxa de refugis climàtics a la ciutat de Barcelona | Ajuntament de Barcelona (datos.gob.es) | actualización continua | dataset | https://datos.gob.es/ca/catalogo/l01080193-red-de-refugios-climaticos-en-la-ciudad-de-barcelona |
| F54 | Informe Local Voluntari Agenda 2030 Barcelona 2024-2025 | Ajuntament de Barcelona | oct. 2025 | pdf | https://ajuntament.barcelona.cat/agenda2030/sites/default/files/2025-10/VLR_2024_2025_Agenda_2030_Barcelona-CA.pdf |

**Acceso fallido o parcial:**
- 3Cat (403 en todas sus URL): F50, F51, "Quanta gent dorm al ras? Retrat del sensellarisme a Catalunya" y "Barcelona endureix l'empadronament…".
- PDF de alegaciones o dictamen de la ordenanza (Dictamen OMOC): no leído.
- Informe del Ministerio sobre recuentos nocturnos (F27): no leído.
- Fecha exacta de varias noticias de betevé: no visible.

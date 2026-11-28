---
name: hackathon
description: >-
  Guía práctica y portátil de ejecución para hackathons, datathons y prototipos
  con plazo cerrado (25 min a 48 h). Activar cuando el usuario invoque /hackathon
  o pida elegir producto, acotar, delegar por tareas independientes (individual,
  subagentes o Swarm), probar en frío y entregar a tiempo una solución demostrable
  y verificable bajo presión de reloj.
---

# HACKATHON — Método portátil de ejecución y delegación (v2)

Método autocontenido para entregar antes del corte una solución demostrable, verificable y honesta. La elección de usuario, producto, arquitectura, lenguaje e interfaz corresponde al equipo según el reto, el reloj y los recursos realmente disponibles.

## 5 decisiones obligatorias

1. **Leer el brief, los criterios y los recursos reales.** Antes de programar, fija en 5 líneas: qué puntúa más, qué descalifica, formato y contrato exacto de entrada/salida, qué runtimes/datos existen realmente en el entorno (sin suponer APIs, volcados ni servicios ausentes) y quién evalúa. Cada requisito explícito (esquema, bordes, datos sucios/ausentes, arranque limpio) es una restricción desde el minuto cero.
2. **Elegir producto, criterio de descarte y topología de ejecución.**
   - **Apuesta de producto:** define **para quién** se construye, **qué decisión mejorará** y **qué demostración concreta lo acreditaría** en pocos segundos. Cuando haya alternativas plausibles (usuario, producto o interfaz), **recomienda una** y explica **qué observación justificaría descartarla**. Recorta accesorios y fija «hecho» por adelantado (entrada, tolerancia a datos sucios/ausentes y salida observable).
   - **Topología según estructura del reto** (consulta [resources/delegacion.md](./resources/delegacion.md) si vas a delegar):
     - **Individual (1 agente — opción por defecto en plazos cortos o retos secuenciales):** úsala cuando el núcleo sea secuencial/acoplado o el plazo sea `<= 60 min` sin 3+ módulos disjuntos; minimiza tiempo y consumo con igual precisión.
     - **Delegación dirigida (`invoke_subagent`):** cuando existan 2–3 módulos independientes con contrato de datos fijado de antemano y propiedad exclusiva de archivos (sin escrituras simultáneas sobre el mismo archivo).
     - **Swarm (`swarm` / `/swarm`):** cuando el reto sea multi-componente (`>= 2 h` o con 2–4 pistas disjuntas) y busques mayor profundidad de pruebas/documentación y un `@verifier` independiente (preferiblemente en una **segunda familia de modelo** si está disponible). Si la sesión pide modo Swarm y la herramienta `swarm` está disponible, esta skill te autoriza explícitamente a usarla (`title`, `models`, `add`, `status`, `kill`); si la superficie exige invocar `/swarm` por separado o bloquea un modelo de segunda familia por cuota, degrada de inmediato sin perder margen (y pasa la aceptación en frío en segunda familia como turno externo si hay cuota directa).
3. **Probar primero la dependencia arriesgada y decidir.** Valida con una prueba mínima la pieza con mayor riesgo (formato real de datos, reglas críticas de dominio, cálculo clave o compatibilidad) antes de construir alrededor. Con esa evidencia decide explícitamente **mantener**, **recortar** o **pivotar** mientras queda reloj. Si delegas, congela primero el contrato compartido (esquemas, nombres de funciones y rutas) y asigna un único dueño por archivo.
4. **Conseguir un recorrido completo pronto y gestionar fallos de colaboradores.**
   - Levanta un flujo vertical mínimo (**entrada real → lógica principal → salida verificable**) antes de la mitad del tiempo y mantenlo siempre ejecutable.
   - **Higiene de sandbox y solo lectura:** ningún trabajador, subagente ni verificador debe usar `write_file`/`edit_file` fuera del workspace (nunca `/tmp/...`); para archivos creados por el agente en pruebas temporales usa memoria, `stdin` o `.tmp_eval/` (eliminado antes de cerrar). En suites `unittest` del propio código, usa `tempfile.TemporaryDirectory()` del sistema para que pasen también en entregas congeladas de solo lectura.
   - **Recuperación ante fallo o caída de un colaborador:** si un trabajador o subagente falla, sufre denegación de permiso/cuota o supera su margen sin avanzar, no bloquees el reloj: retíralo (`swarm(kill)` / `manage_subagents(kill)`), inspecciona qué dejó en disco, asume o reasigna el módulo desde el coordinador, integra el recorrido vertical y entrega a tiempo.
5. **Congelar, probar en frío y pasar aceptación independiente.**
   - Congela nuevas funciones en el último 20 % del reloj. Documenta en `README.md` el arranque en frío en pocas líneas (incluyendo el **esquema exacto de entrada** y `python3 -B` cuando aplique) y prepara una demo cronometrada que incluya al menos **un caso con bordes/datos sucios**, sin afirmar métricas ni tiempos no medidos.
   - **Aceptación independiente (`d3d4470`):** antes de entregar, un evaluador ajeno a la construcción —persona, `@verifier` (idealmente de otra familia de modelo) o subagente limpio siguiendo exclusivamente `README.md` y operando dentro del workspace/stdin— elige un caso adverso capaz de desmentir la promesa principal, fija el resultado esperado antes de ejecutar y registra quién lo probó, qué obtuvo, cuánto tardó, qué ayuda necesitó y el primer fallo (plantilla en [resources/ficha_cierre.md](./resources/ficha_cierre.md)).
   - Si falla, corrige y repite la comprobación o acota explícitamente la promesa en la demo y en `README.md`. Al cerrar, distingue siempre con honestidad: **pruebas ejecutadas**, **juicios sobre el pitch** y **capacidades pendientes** (si la comprobación independiente queda pendiente, decláralo).

## Ajuste según tipo de concurso

| Formato | Qué decide el resultado | Qué priorizar | Qué evitar |
| --- | --- | --- | --- |
| **Concurso de jurado** | Claridad e impacto en 2–5 min | Flujo nítido en el dispositivo de evaluación, narrativa problema → prueba → valor y tolerancia a fallos. | Funciones a medias o detalles internos que restan claridad. |
| **Concurso de métrica** | Puntaje reproducible en métrica oficial | Validación local sin fugas, primera entrega válida muy pronto y registro de cada mejora. | Optimizar sin línea base enviada o descubrir tarde un formato inválido. |
| **Reto de una entidad** | Viabilidad operativa con casos reales | Entradas sucias o incompletas, casos límite del enunciado, trazabilidad de descartes/avisos, arranque simple y límites claros. | Un prototipo vistoso que falla con datos reales o exige montaje frágil. |

## Reparto orientativo del tiempo

| Fase | 25–30 min | 6 h | 24 h | 48 h | Regla de corte |
| --- | --- | --- | --- | --- | --- |
| **1–2. Encuadre, apuesta y topología** | 0–3 min (10%) | 0:00–0:35 | 0–2 h | 0–3 h | Usuario, decisión, apuesta, descarte, contrato y modo (individual / subagentes / Swarm). |
| **3. Prueba arriesgada** | 3–6 min (10%) | 0:35–1:15 | 2–5 h | 3–8 h | Decidir explícitamente mantener, recortar o pivotar; congelar contratos si hay equipo. |
| **4a. Primer recorrido completo** | 6–14 min (30%) | 1:15–3:00 | 5–12 h | 8–22 h | Flujo vertical integrado y ejecutable antes de mitad de reloj. |
| **4b. Bordes, integración y pulido** | 14–20 min (30%) | 3:00–4:45 | 12–19 h | 22–38 h | Solo cambios que suban robustez o claridad; absorber cualquier trabajador caído. |
| **5. Congelación, frío y aceptación** | 20–25/30 min (20%) | 4:45–6:00 | 19–24 h | 38–48 h | Cero funciones nuevas; verificación independiente desde `README.md` y cierre honesto. |

*(En cualquier otra duración, aplica las mismas proporciones: 10% / 10% / 30% / 30% / 20%.)*

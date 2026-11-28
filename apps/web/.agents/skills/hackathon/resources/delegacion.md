# Guía operativa de delegación, Swarm y recuperación ante fallos

Referencia portátil para la Decisión 2b y la Decisión 4 de [SKILL.md](../SKILL.md).

## 1. Cuándo usar cada topología

| Situación del reto | Topología recomendada | Motivo |
| --- | --- | --- |
| Máquina de estados única, lógica fuertemente secuencial o plazo muy corto con < 2 módulos separables | **Individual (1 agente)** | Evita sobrecoste de contratos y coordinación cuando paso $k$ depende del estado exacto de $k-1$. |
| 2–3 componentes independientes con contratos claros (p. ej., ingesta/validación + motor de decisión + UI/CLI) | **Delegación dirigida (`invoke_subagent`)** | Solape real entre módulos en paralelo con baja sobrecarga y propiedad exclusiva de archivos. |
| 2–4 pistas independientes + necesidad de auditoría independiente o verificación cruzada de otra familia de modelo | **Swarm (`swarm` / `/swarm`)** | Tablero compartido, trabajadores nombrados con límites claros y `@verifier` independiente (opcionalmente en otra familia de modelo). |

## 2. Reglas de contrato antes de delegar

Antes de lanzar el primer trabajador o subagente, el coordinador define y congela en el brief del trabajador:
1. **Propiedad exclusiva de archivos:** lista exacta de rutas que el trabajador puede crear/editar y rutas que **NO** puede tocar. Ningún archivo tiene dos escritores simultáneos.
2. **Contrato de interfaz exacto:** nombres de módulos, funciones, firmas, tipos de retorno, códigos de salida o esquema JSON compartido.
3. **Criterio verificable de «hecho»:** prueba concreta que el trabajador debe ejecutar antes de reportar (p. ej. `python3 -m unittest ...`).
4. **Presupuesto de reloj:** tiempo objetivo del bloque para que ningún trabajador consuma el bloque final de congelación.

## 3. Activación de Swarm y verificador de segunda familia

- **Dos secuencias válidas en Antigravity CLI (y paridad con App):**
  - *Swarm nativo completo (recomendado en App para abrir el panel visual Swarm y con `@monitor` en CLI):* iniciar con `/swarm Aplica ./.agents/skills/hackathon/SKILL.md al siguiente reto: <brief>`.
  - *Swarm ligero desde `/hackathon` (en CLI):* iniciar con `/hackathon` pidiendo usar la herramienta `swarm` directamente (menor sobrecoste de tokens cuando no hace falta `@monitor`).
- **Pasos de coordinación:**
  1. Llama `swarm(action="title", title="...")` para nombrar el tablero.
  2. Si quieres un `@verifier` de **otra familia de modelo**, consulta `swarm(action="models")` y pasa `model="<slug>"` al crear `@verifier`. **Plan B ante cuota `0%` de 3P en `swarm(add)`:** si `swarm(models)` marca `0%` para modelos de segunda familia pese a tener cuota directa en otro chat o CLI (`--model claude-sonnet-5-5-high`), construye e integra en Swarm con el modelo principal y ejecuta la aceptación independiente en frío desde un chat/sesión limpia de la segunda familia siguiendo únicamente `README.md`.
  3. Lanza los trabajadores en paralelo (en la misma ronda de llamadas) con propiedad exclusiva de archivos (`workspace="inherit"` cuando cada trabajador escribe archivos disjuntos; `workspace="share"` solo si necesitan ramas separadas que luego fusionarás).
  4. Tras integrar el recorrido vertical, despierta o instruye a `@verifier` para que pruebe **en frío siguiendo únicamente `README.md`** con casos adversos no vistos.
- **Degradación sin pérdida de tiempo:** si en tu superficie la herramienta `swarm` no está disponible o falla al iniciar, pasa directamente a `invoke_subagent` o modo individual y regístralo en el cierre.

## 4. Higiene de sandbox y entregas en solo lectura (obligatoria)

- **Nunca escribas ni pidas escribir archivos con `write_file`/`edit_file` fuera del workspace del proyecto** (p. ej., prohibido escribir en `/tmp/...`). Bajo `--sandbox`, cualquier intento de escritura fuera del workspace puede provocar un bloqueo o cancelar al trabajador en modo headless.
- Para datos temporales creados por un agente evaluador en sandbox: usa `stdin`, memoria en Python (`python3 -B`) o una carpeta temporal local dentro del proyecto (p. ej. `.tmp_eval/`) eliminada antes del cierre final.
- En pruebas automatizadas dentro de `tests/` (p. ej. `unittest`), usa `tempfile.TemporaryDirectory()` estándar del sistema en lugar de fijar `dir=REPO_ROOT`, para que la suite siga pasando incluso cuando la entrega congelada se evalúe en un directorio de solo lectura.

## 5. Protocolo de recuperación ante caída o bloqueo de un colaborador

Si un subagente o trabajador de Swarm falla, devuelve error de herramienta/cuota, entra en bucle o supera su margen de reloj sin producir el entregable:
1. **No esperes indefinidamente:** corta la espera en cuanto detectes error terminal o superes el margen de fase.
2. **Inspecciona el estado en disco:** comprueba qué archivos dejó escritos y si pasan sintaxis/tests parciales; descarta o repara archivos rotos.
3. **Retira o reemplaza:** en Swarm, usa `swarm(action="kill", name="...")` solo cuando no quede trabajo por rescatar; si falta poco tiempo, el coordinador asume directamente la pieza en alcance mínimo seguro.
4. **Preserva el cierre:** prioriza siempre un recorrido vertical integrado y verificado antes del corte frente a rescatar funciones accesorias. Registra la caída y la recuperación en la ficha de cierre.

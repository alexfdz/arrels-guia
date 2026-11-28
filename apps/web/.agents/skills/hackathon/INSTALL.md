# Traslado y uso de la skill `/hackathon` (v2)

Carpeta autocontenida sin rutas absolutas ni dependencias externas.

## 1. Instalación en cualquier proyecto nuevo (con raíz Git propia)

Copia únicamente la carpeta `hackathon` dentro de `.agents/skills/` en la raíz del proyecto destino:

```bash
mkdir -p /ruta/al/proyecto/.agents/skills
cp -R .agents/skills/hackathon /ruta/al/proyecto/.agents/skills/hackathon
```

*(Opcional para disponibilidad global en todos tus proyectos locales en Antigravity App y CLI: `cp -R .agents/skills/hackathon ~/.gemini/config/skills/hackathon`.)*

## 2. Secuencias de uso verificadas

- **Modo estándar (recomendado por defecto en retos `<= 60 min` o secuenciales):**
  Abre el proyecto en Antigravity App o CLI, inicia un chat nuevo y escribe `/hackathon` seguido de tu brief (o selecciónalo en el menú `/`).
- **Modo Swarm (recomendado en retos multi-componente `>= 2 h`):**
  - *En Antigravity App (abre el panel visual Swarm) y CLI con `@monitor`:*
    ```text
    /swarm Aplica ./.agents/skills/hackathon/SKILL.md al siguiente reto: <brief>
    ```
  - *En Antigravity CLI (Swarm ligero sin `@monitor`):* `/hackathon` indicando en el brief que active la herramienta `swarm`.
  - *Verificador en segunda familia si `swarm(add)` bloquea modelos 3P por cuota:* construye e integra en Swarm con el modelo principal y abre una sesión limpia en la segunda familia (p. ej. Claude Sonnet 5.5 High) para pasar la aceptación en frío leyendo únicamente `README.md`.
- **Arranque alternativo sin expansión `/`:** indica al agente `Lee ./.agents/skills/hackathon/SKILL.md y aplícalo a este reto:` seguido del brief (usar siempre `./` evita lecturas especulativas fuera del workspace en sandbox).

## 3. Verificación rápida tras copiar

Comprueba que no existan rutas absolutas ni enlaces rotos:

```bash
ls -la .agents/skills/hackathon .agents/skills/hackathon/resources
test -f .agents/skills/hackathon/SKILL.md && echo "PORTABLE_OK"
```

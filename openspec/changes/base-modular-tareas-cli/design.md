# Design

## Context

<!-- Current state and constraints that shape the approach. See proposal.md for motivation - don't restate it -->

El proyecto no contiene código de aplicación; solo existe la estructura de OpenSpec (`openspec/`). Este cambio define la base ejecutable mínima para un CLI de tareas en Node.js, alineada con `openspec/changes/base-modular-tareas-cli/proposal.md` y `openspec/changes/base-modular-tareas-cli/specs/task-cli-foundation/spec.md`.

Restricciones y observaciones:
- Node.js debe bastar para ejecutar y validar (sin dependencias externas).
- El manifiesto debe ser ESM (`"type": "module"`).
- La persistencia local se materializa en `tareas.json` en tiempo de ejecución, pero ese archivo no debe versionarse.
- La base no implementa comandos de negocio de tareas; solo estructura, delegación y validación.

## Goals / Non-Goals

**Goals:**
- Establecer un esqueleto modular con responsabilidades claras: entrada (`bin/`), comandos (`src/commands.js`) y persistencia (`src/store.js`).
- Hacer el CLI ejecutable con `node bin/tareas.js` y con el binario declarado `tareas`.
- Proveer una validación automatizada (`node --test` vía `npm test`) que verifique los contratos estructurales de la spec.
- Mantener el repositorio limpio de artefactos locales (`node_modules/`, `tareas.json`).

**Non-Goals:**
- Implementar comandos funcionales de tareas (crear/listar/editar/completar/eliminar).
- Definir un formato de datos de tareas o lógica de dominio más allá de la separación de la capa de almacenamiento.
- Agregar dependencias, frameworks CLI, empaquetado/publicación o CI.

## Decisions

### 1) Manifiesto ESM con scripts y bin explícitos
- **Decisión:** Crear `package.json` con `"type": "module"`, `bin.tareas` = `./bin/tareas.js`, `scripts.start` = `node bin/tareas.js`, `scripts.test` = `node --test`.
- **Rationale:** Cumple literalmente los requisitos de la spec y habilita ejecución/validación con herramientas nativas de Node.
- **Alternativas consideradas:**
  - CommonJS (`require`): rechazado porque la spec exige ESM.
  - Test runner externo (vitest/jest): rechazado por añadir dependencias innecesarias para una base mínima.

### 2) Punto de entrada delgado que solo delega
- **Decisión:** `bin/tareas.js` contendrá únicamente el shebang `#!/usr/bin/env node`, la importación ESM de `src/commands.js` y la invocación de la función de ejecución exportada (pasando `process.argv` si aplica). No importará `fs`/`node:fs` ni referenciará `tareas.json`.
- **Rationale:** Garantiza el contrato de ejecutable y la separación de responsabilidades exigida por la spec.
- **Alternativas consideradas:**
  - Parseo/dispatch inline en el binario: rechazado porque concentraría lógica de comandos en la entrada.
  - Cargar el store desde el binario: rechazado porque rompería el aislamiento de persistencia.

### 3) `src/commands.js` como API de despacho mínima
- **Decisión:** `src/commands.js` exportará una función de ejecución (por ejemplo `run`/`main`) usada por el binario. Para esta base, la función completará con éxito (exit code 0) sin realizar operaciones de negocio ni acceso a filesystem; la capa queda lista para recibir comandos en cambios futuros.
- **Rationale:** Satisface "módulo ESM importable" y "despacho a través del módulo de comandos" sin adelantar comportamiento fuera de alcance.
- **Alternativas consideradas:**
  - Implementar un comando de ayuda completo: no necesario para la spec; se puede añadir después sin cambiar la estructura.
  - Export default implícito: se prefiere una exportación nombrada clara para facilitar la prueba de importación.

### 4) `src/store.js` encapsula toda la E/S de `tareas.json`
- **Decisión:** `src/store.js` será el único módulo de aplicación que importa `node:fs` (o `node:fs/promises`) y que conoce la ruta/nombre `tareas.json`. Expondrá una interfaz mínima (p. ej. lectura/escritura o asegurado del archivo) sin acoplarla a comandos concretos.
- **Rationale:** Centraliza la persistencia y hace verificable la regla "único responsable de leer/escribir `tareas.json`".
- **Alternativas consideradas:**
  - Acceso a archivo directo desde comandos: rechazado por violar la spec.
  - Usar una base de datos: sobredimensionado y contrario al alcance.

### 5) Validación automatizada basada en contratos (node:test)
- **Decisión:** Añadir una prueba (p. ej. `test/foundation.test.js`) ejecutada por `npm test` (`node --test`) que verifique:
  - `package.json`: campos exactos (`type`, `bin.tareas`, `scripts.start`, `scripts.test`).
  - `bin/tareas.js`: primera línea exacta del shebang.
  - Estructura: existencia de `bin/tareas.js`, `src/commands.js`, `src/store.js`.
  - Separación: `bin/tareas.js` importa `commands.js` y no importa `fs` ni menciona `tareas.json`; `src/commands.js` no importa `fs`; `src/store.js` referencia `tareas.json` y usa fs.
  - `.gitignore`: contiene `node_modules/` y `tareas.json`.
  - Ejecución: `node bin/tareas.js` sale con código 0.
  Las aserciones fallarán con mensajes que identifiquen el requisito incumplido.
- **Rationale:** La spec exige una validación automatizada de la base; comprobar contratos de texto/estructura y la ejecución real cubre todos los requisitos de forma determinista.
- **Alternativas consideradas:**
  - Script shell/manual: no portable ni integrado a `npm test`.
  - Solo pruebas de ejecución: insuficientes para garantizar separación de responsabilidades y contenido exacto del manifiesto/shebang.

### 6) `.gitignore` mínimo
- **Decisión:** Crear `.gitignore` con las entradas exactas requeridas: `node_modules/` y `tareas.json`.
- **Rationale:** Evita versionar dependencias y datos locales generados.
- **Alternativas consideradas:** Añadir más patrones; se omiten para no ampliar el alcance.

## Risks / Trade-offs

- [La prueba por inspección de texto puede ser rígida] → Mantener reglas alineadas a los contratos de la spec (patrones claros como imports de `node:fs`/`fs` y referencia a `tareas.json`) y mensajes de fallo explícitos por requisito.
- [La base no ofrece funcionalidad al usuario final] → Aceptado: el alcance es deliberadamente estructural; los comandos se añadirán en cambios posteriores sobre esta separación.
- [Diferencias de salto de línea/encoding en Windows] → Leer archivos como texto y normalizar saltos de línea en las comprobaciones (p. ej. comparar la primera línea tras trim de `\r`).
- [El store queda poco ejercitado en runtime] → La spec valida su existencia/encapsulación por contrato; el comportamiento de persistencia se probará cuando se introduzcan comandos que lo usen.

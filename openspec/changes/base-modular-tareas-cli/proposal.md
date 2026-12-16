# Proposal

## Why

El proyecto parte sin código de aplicación y necesita una base ejecutable y modular para el CLI de tareas antes de incorporar comandos de negocio. Un esqueleto mínimo con manifiesto ESM, punto de entrada, capa de comandos y capa de persistencia evita mezclar responsabilidades desde el inicio y permite verificar los requisitos estructurales de forma repetible.

## What Changes

- Crear `package.json` como manifiesto ESM (`"type": "module"`) con el ejecutable `bin.tareas` apuntando a `./bin/tareas.js`, `scripts.start` igual a `node bin/tareas.js` y `scripts.test` igual a `node --test`.
- Crear `bin/tareas.js` como punto de entrada ejecutable, con `#!/usr/bin/env node` como primera línea, que delega la ejecución en `src/commands.js`.
- Crear `src/commands.js` como capa de lógica de comandos y `src/store.js` como capa encargada de la persistencia local en `tareas.json`.
- Crear `.gitignore` con `node_modules/` y `tareas.json` para excluir dependencias instaladas y datos locales generados.
- Incorporar una validación automatizada, ejecutable mediante `npm test`, que compruebe el manifiesto, el shebang, la presencia y separación de módulos y las entradas de `.gitignore`.
- Dejar fuera de alcance los comandos funcionales de gestión de tareas (alta, listado, edición, completado o eliminación); esta base solo establece la estructura y el punto de entrada mínimo.

## Capabilities

### New Capabilities

- `task-cli-foundation`: contratos de empaquetado ESM, punto de entrada ejecutable, separación entre comandos y persistencia, higiene del repositorio y validación de la base del CLI de tareas.

### Modified Capabilities

<!-- No existen capacidades previas en el proyecto. -->

## Impact

- Archivos nuevos: `package.json`, `bin/tareas.js`, `src/commands.js`, `src/store.js`, `.gitignore` y las pruebas de validación de la base.
- No se agregan dependencias externas; la ejecución y las pruebas usan Node.js y `node --test`.
- El archivo local `tareas.json` se crea en tiempo de ejecución y queda excluido del control de versiones.
- No se modifican capacidades existentes ni se define todavía el comportamiento de los comandos de tareas.

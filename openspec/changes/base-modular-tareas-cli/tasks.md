# Tasks

## 1. Manifiesto del paquete y configuración del repositorio

- [x] 1.1 Crear `package.json` con `"name": "tareas-cli"`, `"version": "1.0.0"`, `"private": true`, `"type": "module"`, `"bin": { "tareas": "./bin/tareas.js" }` y `"scripts": { "start": "node bin/tareas.js", "test": "node --test" }`. Verificar inspeccionando el JSON que los cuatro campos exigidos (`type`, `bin.tareas`, `scripts.start`, `scripts.test`) tienen exactamente esos valores.
- [x] 1.2 Crear `.gitignore` con las entradas `node_modules/` y `tareas.json`, una por línea. Verificar leyendo el archivo que ambas entradas existen y que no se añadieron patrones fuera del alcance.

## 2. Capas de la base modular

- [x] 2.1 Implementar `src/store.js` como módulo ESM y único punto de acceso al sistema de archivos y a `tareas.json`, exportando `loadTasks` y `saveTasks` como interfaz mínima de persistencia (lectura que devuelve `[]` si el archivo no existe y escritura de un array como JSON). Verificar importándolo como ESM, comprobando que expone ambas funciones y que referencia `tareas.json` y APIs de archivo sin crear el archivo durante la importación.
- [x] 2.2 Implementar `src/commands.js` como módulo ESM que exporta la función nombrada `run`, la cual devuelve `0` para la base sin ejecutar comandos de negocio ni importar módulos del sistema de archivos. Verificar importando el módulo y ejecutando `run` con argumentos vacíos, obteniendo `0`, y revisando que no importa `fs`/`node:fs` ni menciona `tareas.json`.
- [x] 2.3 Implementar `bin/tareas.js` con `#!/usr/bin/env node` como primera línea exacta, importación ESM de `src/commands.js` e invocación de `run` para asignar el código de salida del proceso, sin lógica de comandos ni acceso directo a archivos. Verificar ejecutando `node bin/tareas.js` y comprobando que termina con código de salida `0`.

## 3. Validación automatizada e integral

- [x] 3.1 Crear `test/foundation.test.js` con `node:test` y `node:assert/strict` para comprobar: campos exactos de `package.json`; existencia de `bin/tareas.js`, `src/commands.js`, `src/store.js` y `.gitignore`; primera línea exacta del shebang; que `bin/tareas.js` importa `commands.js` y ni él ni `src/commands.js` importan `fs`/`node:fs` o mencionan `tareas.json`; que `src/store.js` usa archivos y referencia `tareas.json`; entradas `node_modules/` y `tareas.json` en `.gitignore`; y que `node bin/tareas.js` termina con código `0`. Verificar que `node --test test/foundation.test.js` descubre el archivo y todas las aserciones pasan.
- [x] 3.2 Ejecutar la validación integral de la base: correr `npm test` y confirmar que todos los casos de `test/foundation.test.js` pasan con código de salida `0`; correr `npm start` y confirmar que termina con código `0`; y comprobar que la validación no creó `tareas.json` en la raíz del proyecto. Contrastar el resultado con cada requisito: manifiesto ESM con `bin.tareas`, `start` y `test` correctos; shebang en la primera línea de `bin/tareas.js`; presencia y separación de `src/store.js` y `src/commands.js`; y `.gitignore` con `node_modules/` y `tareas.json`.

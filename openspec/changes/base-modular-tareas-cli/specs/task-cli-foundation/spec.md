# Spec Delta

## Purpose

Define la base empaquetable, ejecutable y modular de un CLI de tareas en Node.js, para que el proyecto pueda iniciarse y validarse de forma reproducible antes de incorporar comandos de gestión.

## ADDED Requirements

### Requirement: Manifiesto ESM y comandos npm

El manifiesto `package.json` SHALL declarar `"type": "module"`, el binario `tareas` apuntando a `./bin/tareas.js`, `scripts.start` igual a `node bin/tareas.js` y `scripts.test` igual a `node --test`.

#### Scenario: Campos obligatorios del manifiesto

- **WHEN** se inspecciona `package.json` como JSON
- **THEN** `type` es `"module"`, `bin.tareas` es `"./bin/tareas.js"`, `scripts.start` es `"node bin/tareas.js"` y `scripts.test` es `"node --test"`

### Requirement: Punto de entrada con shebang

El archivo `bin/tareas.js` SHALL existir y su primera línea SHALL ser exactamente `#!/usr/bin/env node`.

#### Scenario: Primera línea ejecutable

- **WHEN** se lee la primera línea de `bin/tareas.js`
- **THEN** su contenido es exactamente `#!/usr/bin/env node`, sin espacios ni contenido previo

### Requirement: Delegación del punto de entrada

`bin/tareas.js` SHALL actuar como punto de entrada ejecutable que delega el despacho en `src/commands.js` y no SHALL implementar lógica de comandos ni acceso directo a la persistencia.

#### Scenario: El binario invoca la capa de comandos

- **WHEN** se ejecuta `node bin/tareas.js` sin argumentos
- **THEN** el proceso termina con código de salida `0` y la ejecución se resuelve a través del módulo de comandos `src/commands.js`

#### Scenario: El binario no concentra responsabilidades

- **WHEN** se inspecciona el código fuente de `bin/tareas.js`
- **THEN** importa `src/commands.js` y no importa módulos de sistema de archivos ni referencia directamente `tareas.json`

### Requirement: Capa de comandos separada

La lógica de comandos SHALL residir en `src/commands.js`, que SHALL ser un módulo ESM importable y no SHALL acceder directamente al sistema de archivos para persistir tareas.

#### Scenario: Módulo de comandos importable

- **WHEN** se importa `src/commands.js` como módulo ESM
- **THEN** la importación se completa sin errores y el módulo expone la función de ejecución usada por el punto de entrada

### Requirement: Persistencia aislada en el almacén

La persistencia local SHALL estar encapsulada en `src/store.js`, que SHALL ser el único módulo de la aplicación que lee o escribe `tareas.json`.

#### Scenario: Único responsable de la persistencia

- **WHEN** se inspecciona el código fuente de `src/store.js`, `src/commands.js` y `bin/tareas.js`
- **THEN** `src/store.js` existe como módulo ESM, referencia `tareas.json` y usa el sistema de archivos, mientras que `src/commands.js` y `bin/tareas.js` no importan módulos de sistema de archivos

### Requirement: Exclusión de artefactos locales

El repositorio SHALL incluir un archivo `.gitignore` que excluya `node_modules/` y `tareas.json`.

#### Scenario: Entradas de ignorado presentes

- **WHEN** se inspeccionan las líneas de `.gitignore`
- **THEN** existen las entradas `node_modules/` y `tareas.json`

### Requirement: Validación automatizada de la base

El proyecto SHALL incluir una prueba automatizada, ejecutada mediante `npm test`, que compruebe todos los requisitos de esta capacidad y falle cuando alguno no se cumpla.

#### Scenario: Base válida

- **WHEN** se ejecuta `npm test` sobre la base implementada
- **THEN** todas las comprobaciones de manifiesto, shebang, módulos, separación de responsabilidades, `.gitignore` y ejecución del punto de entrada pasan y el comando termina con código de salida `0`

#### Scenario: Requisito incumplido

- **WHEN** falta un archivo obligatorio, cambia un campo requerido del manifiesto, se altera el shebang o falta una entrada de `.gitignore`
- **THEN** la suite de validación falla y señala el requisito incumplido

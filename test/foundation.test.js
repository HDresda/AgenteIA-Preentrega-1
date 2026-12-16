import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));

test('package.json declara el manifiesto ESM y los comandos requeridos', () => {
  const pkg = JSON.parse(read('package.json'));

  assert.equal(pkg.type, 'module', 'package.json: "type" debe ser "module"');
  assert.equal(pkg.bin?.tareas, './bin/tareas.js', 'package.json: "bin.tareas" debe ser "./bin/tareas.js"');
  assert.equal(pkg.scripts?.start, 'node bin/tareas.js', 'package.json: "scripts.start" debe ser "node bin/tareas.js"');
  assert.equal(pkg.scripts?.test, 'node --test', 'package.json: "scripts.test" debe ser "node --test"');
});

test('existen los archivos base requeridos', () => {
  for (const file of ['bin/tareas.js', 'src/commands.js', 'src/store.js', '.gitignore']) {
    assert.ok(exists(file), `debe existir el archivo requerido: ${file}`);
  }
});

test('bin/tareas.js tiene el shebang exacto en la primera línea', () => {
  const firstLine = read('bin/tareas.js').split(/\r?\n/, 1)[0];
  assert.equal(firstLine, '#!/usr/bin/env node', 'bin/tareas.js: la primera línea debe ser exactamente "#!/usr/bin/env node"');
});

test('bin/tareas.js delega en commands.js y no accede a persistencia', () => {
  const bin = read('bin/tareas.js');

  assert.match(bin, /commands\.js/, 'bin/tareas.js debe importar/delegar en src/commands.js');
  assert.doesNotMatch(bin, /(?:from\s+['"](?:node:)?fs['"]|require\(\s*['"](?:node:)?fs['"]\))/, 'bin/tareas.js no debe importar módulos de sistema de archivos');
  assert.doesNotMatch(bin, /tareas\.json/, 'bin/tareas.js no debe referenciar tareas.json directamente');
});

test('src/commands.js no accede directamente al sistema de archivos', () => {
  const commands = read('src/commands.js');

  assert.doesNotMatch(commands, /(?:from\s+['"](?:node:)?fs['"]|require\(\s*['"](?:node:)?fs['"]\))/, 'src/commands.js no debe importar módulos de sistema de archivos');
  assert.doesNotMatch(commands, /tareas\.json/, 'src/commands.js no debe referenciar tareas.json');
});

test('src/store.js encapsula la persistencia en tareas.json', () => {
  const store = read('src/store.js');

  assert.match(store, /tareas\.json/, 'src/store.js debe referenciar tareas.json');
  assert.match(store, /(?:from\s+['"](?:node:)?fs['"]|require\(\s*['"](?:node:)?fs['"]\))/, 'src/store.js debe usar el módulo de sistema de archivos');
});

test('.gitignore excluye artefactos locales', () => {
  const lines = read('.gitignore')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  assert.ok(lines.includes('node_modules/'), '.gitignore debe incluir "node_modules/"');
  assert.ok(lines.includes('tareas.json'), '.gitignore debe incluir "tareas.json"');
});

test('node bin/tareas.js termina con código de salida 0', () => {
  const result = spawnSync(process.execPath, ['bin/tareas.js'], {
    cwd: root,
    encoding: 'utf8',
  });

  assert.equal(result.error, undefined, `bin/tareas.js no debe fallar al ejecutarse: ${result.error?.message ?? ''}`);
  assert.equal(result.status, 0, `bin/tareas.js debe salir con código 0. stdout: ${result.stdout}\nstderr: ${result.stderr}`);
});

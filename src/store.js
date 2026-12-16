import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TASKS_FILE = path.resolve(__dirname, '..', 'tareas.json');

export function loadTasks() {
  if (!existsSync(TASKS_FILE)) {
    return [];
  }

  const raw = readFileSync(TASKS_FILE, 'utf8');
  const data = JSON.parse(raw);
  return Array.isArray(data) ? data : [];
}

export function saveTasks(tasks) {
  const data = Array.isArray(tasks) ? tasks : [];
  writeFileSync(TASKS_FILE, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

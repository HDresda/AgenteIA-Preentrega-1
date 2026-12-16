#!/usr/bin/env node
import { run } from '../src/commands.js';

const exitCode = run(process.argv.slice(2));
process.exitCode = exitCode;

#!/usr/bin/env node
// Runner CLI rápido do Oráculo Procedural 3D (usa exatamente o mesmo motor do servidor MCP)
// Uso: node mcp/cli.mjs [--nodes 12] [--json] "Sua pergunta aqui"

import { runFullOracleCast } from './server.mjs';

const args = process.argv.slice(2);
let nodes = 12;
let format = 'markdown';
const qParts = [];

for (let i = 0; i < args.length; i++) {
  if ((args[i] === '--nodes' || args[i] === '-n') && args[i + 1]) {
    nodes = Number(args[++i]) || 12;
  } else if (args[i] === '--json') {
    format = 'json';
  } else {
    qParts.push(args[i]);
  }
}

const question = qParts.join(' ').trim();
const out = runFullOracleCast({ nodes, question, format });
process.stdout.write(`${out}\n`);

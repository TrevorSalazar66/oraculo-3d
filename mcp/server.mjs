#!/usr/bin/env node
// Servidor MCP Local (stdio · JSON-RPC 2.0) — Oráculo Procedural 3D (Matriz Cúbica Fractal 1.800³)
// Zero dependências externas: importa diretamente o motor oficial em src/data/ e src/engine/.
//
// Ferramentas expostas:
// 1) oraculo_tiragem            — Executa tiragem gravitacional completa (Passado, Presente, Futuro)
// 2) oraculo_consultar_celula   — Consulta qualquer uma das 557 células (Signo Puro + 4D + Links)
// 3) oraculo_face_herdada       — Interpreta qualquer caminho B1 → B2 → B3 → B4 → B5
// 4) oraculo_comparar_interacao — Calcula interação direcional A → B e B → A (▲ ■ ⚖ ◈)
// 5) oraculo_resolver_coordenada — Resolve qualquer célula (gx, gy, gz) no supercubo 1.800³

import { createInterface } from 'node:readline';

import {
  BLOCKS,
  SUPERCUBE_EDGE,
  SUPERCUBE_VOLUME,
  resolveNormalizedPoint,
  searchAllCatalog,
} from '../src/data/index.js';
import {
  advanceCastStage,
  createCastSimulation,
  sampleCellPhysics,
  stepCastSimulation,
} from '../src/engine/physics.js';
import { buildEmergingConstellations } from '../src/engine/constellation.js';
import { classifyAngleAspect, classifyPolarityScore } from '../src/engine/aspects.js';
import { interpretConstellation, interpretPath } from '../src/engine/interpreter.js';
import { evaluatePairInteraction } from '../src/engine/interactions.js';
import {
  SYMBOL_LEGEND,
  buildCastAnalytics,
  buildCellDepthReading,
  buildExternalReferences,
  buildSynthesisDepthReading,
} from '../src/engine/depth.js';
import { buildReadingExportText } from '../src/ui/castView.js';

const SERVER_INFO = {
  name: 'oraculo-3d',
  version: '1.0.0',
};

const PROTOCOL_VERSION = '2025-03-26';

// ===== HELPERS DO MOTOR =====

function findCellByQuery(query, preferredLevel = null) {
  if (!query) return null;
  const q = String(query).trim();
  const qLow = q.toLowerCase();

  // 1) Busca por ID exato
  for (let i = 0; i < BLOCKS.length; i++) {
    if (preferredLevel && i + 1 !== preferredLevel) continue;
    const exactId = BLOCKS[i].cells.find(c => c.id.toLowerCase() === qLow);
    if (exactId) return { cell: exactId, level: i + 1, levelIndex: i };
  }
  // 2) Busca por nome exato
  for (let i = 0; i < BLOCKS.length; i++) {
    if (preferredLevel && i + 1 !== preferredLevel) continue;
    const exactName = BLOCKS[i].cells.find(c => c.name.toLowerCase() === qLow);
    if (exactName) return { cell: exactName, level: i + 1, levelIndex: i };
  }
  // 3) Busca por substring no catálogo completo
  const results = searchAllCatalog(q);
  if (preferredLevel) {
    const inLevel = results.find(r => r.level === preferredLevel);
    if (inLevel) return inLevel;
  }
  return results[0] || null;
}

function summarizeCastSlot(sim, slot) {
  const getMark = (node) => (slot === 'past' ? node.past : slot === 'present' ? node.present : node.future);
  const readyNodes = sim.nodes.filter(n => getMark(n) !== null);
  const items = sim.nodes.map((node) => {
    const mark = getMark(node);
    return mark ? { index: node.index, pos: mark.pos, resolved: mark.resolved } : null;
  });
  const graph = buildEmergingConstellations(items);
  const resolvedList = readyNodes.map(n => getMark(n).resolved);
  const readyNodeNums = readyNodes.map(n => n.index + 1);
  const overview = resolvedList.length > 0 ? interpretConstellation(resolvedList, readyNodeNums) : null;

  let polSum = 0;
  for (const res of resolvedList) {
    const chain = res.layers.map(l => l.cell);
    const ints = res.layers.map(l => l.intensity);
    const vecs = res.layers.map(l => l.localVec);
    polSum += interpretPath(chain, ints, vecs).angularPolarity.score;
  }
  const avgPol = resolvedList.length > 0 ? Number((polSum / resolvedList.length).toFixed(2)) : 0;
  const polLabel = classifyPolarityScore(avgPol).polarityLabel;

  return { readyCount: readyNodes.length, total: sim.nodes.length, graph, overview, avgPol, polLabel, items };
}

export function runFullOracleCast({ nodes = 12, question = '', format = 'markdown' } = {}) {
  // Normaliza quantidade para múltiplo de 3 entre 6 e 30
  const rawN = Number(nodes) || 12;
  const clamped = Math.max(6, Math.min(30, Math.round(rawN / 3) * 3));
  const sim = createCastSimulation(clamped);

  const runUntilPause = (maxSteps = 1800) => {
    for (let i = 0; i < maxSteps && !sim.stagePaused; i++) {
      stepCastSimulation(sim, 1 / 30);
    }
  };

  // Ato 1: Passado (+50% F₀)
  runUntilPause(1200);
  // Ato 2: Presente (0% F₀)
  advanceCastStage(sim);
  runUntilPause(1400);
  // Ato 3: Futuro (-50% F₀ ou Órbita Estável)
  advanceCastStage(sim);
  runUntilPause(2000);

  const sPast = summarizeCastSlot(sim, 'past');
  const sPres = summarizeCastSlot(sim, 'present');
  const sFut = summarizeCastSlot(sim, 'future');
  const analytics = buildCastAnalytics(sim, sPast, sPres, sFut);
  const synthDepth = buildSynthesisDepthReading(sim, question, sPast, sPres, sFut, analytics);

  if (format === 'json') {
    return JSON.stringify(
      {
        question: question || null,
        nodesCount: sim.nodes.length,
        coreGravity: sim.gravity,
        rngSource: sim.rngSource,
        synthesis4D: synthDepth,
        analytics,
        acts: {
          past: {
            readyCount: sPast.readyCount,
            avgPol: sPast.avgPol,
            polLabel: sPast.polLabel,
            overview: sPast.overview?.overview,
            triaCount: sPast.overview?.triaCount,
            constellations: sPast.graph.constellations.length,
            edges: sPast.graph.edges.length,
            isolated: sPast.graph.isolated.map(i => i + 1),
          },
          present: {
            readyCount: sPres.readyCount,
            avgPol: sPres.avgPol,
            polLabel: sPres.polLabel,
            overview: sPres.overview?.overview,
            triaCount: sPres.overview?.triaCount,
            constellations: sPres.graph.constellations.length,
            edges: sPres.graph.edges.length,
            isolated: sPres.graph.isolated.map(i => i + 1),
          },
          future: {
            readyCount: sFut.readyCount,
            avgPol: sFut.avgPol,
            polLabel: sFut.polLabel,
            overview: sFut.overview?.overview,
            triaCount: sFut.overview?.triaCount,
            constellations: sFut.graph.constellations.length,
            edges: sFut.graph.edges.length,
            isolated: sFut.graph.isolated.map(i => i + 1),
          },
        },
      },
      null,
      2
    );
  }

  return buildReadingExportText(sim, question, sPast, sPres, sFut, synthDepth, analytics);
}

// ===== DEFINIÇÃO DAS FERRAMENTAS MCP =====

const TOOLS = [
  {
    name: 'oraculo_tiragem',
    description:
      'Executa uma tiragem gravitacional completa no Oráculo Procedural 3D (Supercubo 1.800³, CSPRNG, 30 focos gravitacionais, 3 atos: Passado +50% F₀, Presente 0% F₀ e Futuro -50%/Órbita). Retorna constelações de 6 faces, aspectos angulares 3D, pontos críticos, estrelas isoladas, herança hierárquica B1→B5, fichas completas dos nodos, links externos e síntese em 4 dimensões.',
    inputSchema: {
      type: 'object',
      properties: {
        question: {
          type: 'string',
          description: 'Pergunta ou intenção da consulta oracular.',
        },
        nodes: {
          type: 'integer',
          description: 'Quantidade de nodos lançados (múltiplo de 3 entre 6 e 30; padrão: 12). Use 6-12 para foco direto ou 15-30 para panorama profundo.',
          default: 12,
        },
        format: {
          type: 'string',
          enum: ['markdown', 'json'],
          description: 'Formato de retorno: markdown (relatório completo idêntico ao .md do site) ou json (estruturado). Padrão: markdown.',
          default: 'markdown',
        },
      },
    },
  },
  {
    name: 'oraculo_consultar_celula',
    description:
      'Consulta qualquer uma das 557 células-base do catálogo do Oráculo 3D (B1 a B5) por nome, ID ou palavra-chave. Retorna o Signo Puro, perfil elemental/Tria Prima/domínio, leitura profunda em 4 dimensões e links externos de estudo.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Nome, ID ou trecho de busca (ex.: "Osíris", "Astaroth", "Vehuiah", "A Torre", "Calcinação", "Fehu").',
        },
        level: {
          type: 'integer',
          description: 'Opcional: restringe a busca a um bloco específico (1 a 5).',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'oraculo_face_herdada',
    description:
      'Interpreta o caminho fractal completo B1 → B2 → B3 → B4 → B5 (Face Herdada), mostrando como cada camada superior molda e transforma o signo final — incluindo química, aspectos 3D, interações verticais passo a passo, possibilidades e leitura profunda em 4 dimensões.',
    inputSchema: {
      type: 'object',
      properties: {
        b1: { type: 'string', description: 'Nome ou ID da célula de Bloco 1 (Clima-Raiz, ex.: "Terra · Sal").' },
        b2: { type: 'string', description: 'Opcional: nome ou ID de Bloco 2 (Motor Psíquico/Alquímico, ex.: "Calcinação" ou "Saturno").' },
        b3: { type: 'string', description: 'Opcional: nome ou ID de Bloco 3 (Tarot/Kabbalah/Hebraico, ex.: "A Torre").' },
        b4: { type: 'string', description: 'Opcional: nome ou ID de Bloco 4 (Enoquiano/Runas/Cigano, ex.: "Fehu").' },
        b5: { type: 'string', description: 'Opcional: nome ou ID de Bloco 5 (Entidade, ex.: "Osíris" ou "Andras").' },
      },
      required: ['b1'],
    },
  },
  {
    name: 'oraculo_comparar_interacao',
    description:
      'Calcula a interação relacional direcional (A → B e B → A) entre dois signos quaisquer das 557 células, retornando os 4 operadores (▲ Potencializa / ▲! Satura, ■ Restringe, ⚖ Equilibra, ◈ Modifica), produto alquímico, simetria/assimetria e interpretação simbólica.',
    inputSchema: {
      type: 'object',
      properties: {
        signA: { type: 'string', description: 'Nome ou ID do primeiro signo (A).' },
        signB: { type: 'string', description: 'Nome ou ID do segundo signo (B).' },
        angle: { type: 'number', description: 'Opcional: ângulo 3D em graus (0, 60, 90, 120, 150, 180).' },
      },
      required: ['signA', 'signB'],
    },
  },
  {
    name: 'oraculo_resolver_coordenada',
    description:
      'Resolve uma coordenada exata (gx, gy, gz) dentro do Supercubo 1.800³ (0..1799 em cada eixo, total de 5.832.000.000 células indivisíveis) para seu caminho B1→B5, densidade física, vetor de empurrão celular e leitura profunda.',
    inputSchema: {
      type: 'object',
      properties: {
        gx: { type: 'integer', description: 'Coordenada X global (0 a 1799).' },
        gy: { type: 'integer', description: 'Coordenada Y global (0 a 1799).' },
        gz: { type: 'integer', description: 'Coordenada Z global (0 a 1799).' },
      },
      required: ['gx', 'gy', 'gz'],
    },
  },
];

const RESOURCES = [
  {
    uri: 'oraculo://legenda',
    name: 'Legenda Oficial do Oráculo 3D',
    description: 'Operadores relacionais, aspectos angulares 3D, escala de polaridade (-1 a +1) e parâmetros físicos.',
    mimeType: 'application/json',
  },
  {
    uri: 'oraculo://arquitetura',
    name: 'Resumo Arquitetural da Matriz 1.800³',
    description: 'Estrutura das 5 camadas cúbicas perfeitas (3³ → 4³ → 5³ → 5³ → 6³) e estatísticas do catálogo.',
    mimeType: 'application/json',
  },
];

// ===== EXECUTOR DE FERRAMENTAS =====

export function handleToolCall(name, args = {}) {
  if (name === 'oraculo_tiragem') {
    const text = runFullOracleCast({
      nodes: args.nodes ?? 12,
      question: args.question ?? '',
      format: args.format ?? 'markdown',
    });
    return { content: [{ type: 'text', text }] };
  }

  if (name === 'oraculo_consultar_celula') {
    const found = findCellByQuery(args.query, args.level || null);
    if (!found) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Nenhuma célula encontrada para "${args.query}".` }],
      };
    }
    const { cell, level } = found;
    const depth = buildCellDepthReading(cell, level, null);
    const refs = buildExternalReferences(cell, level);
    const md = [
      `# B${level} · ${cell.name} (${cell.category})`,
      `**ID:** \`${cell.id}\` · **Posição em B${level}:** (${cell.x}, ${cell.y}, ${cell.z})`,
      `**Descrição:** ${cell.description}`,
      '',
      '## Leitura Profunda do Signo Puro (4 Dimensões)',
      `- **⚙ Prática:** ${depth.pratica}`,
      `- **✦ Esotérica & Alquímica:** ${depth.esoterica}`,
      `- **◎ Psicológica & Arquetípica:** ${depth.psicologica}`,
      `- **◈ Filosófica:** ${depth.filosofica}`,
      '',
      `## Referências Externas`,
      refs.map(r => `- [${r.label}](${r.url})`).join('\n'),
    ].join('\n');
    return { content: [{ type: 'text', text: md }] };
  }

  if (name === 'oraculo_face_herdada') {
    const rawInputs = [
      [args.b1, 1],
      [args.b2, 2],
      [args.b3, 3],
      [args.b4, 4],
      [args.b5, 5],
    ];
    const chain = [];
    for (const [q, lvl] of rawInputs) {
      if (!q) break;
      const f = findCellByQuery(q, lvl);
      if (!f) {
        return {
          isError: true,
          content: [{ type: 'text', text: `Célula não encontrada em B${lvl}: "${q}".` }],
        };
      }
      chain.push(f.cell);
    }
    if (chain.length === 0) {
      return { isError: true, content: [{ type: 'text', text: 'Informe ao menos b1.' }] };
    }
    const interp = interpretPath(chain);
    const leaf = chain[chain.length - 1];
    const depth = buildCellDepthReading(leaf, chain.length, interp);
    const refs = buildExternalReferences(leaf, chain.length);

    const lines = [
      `# Face Herdada: ${chain.map((c, i) => `B${i + 1}:${c.name}`).join(' → ')}`,
      `**Química:** ${interp.chemistry.badge} · **Polaridade Angular:** ${interp.angularPolarity.polarityLabel} (${interp.angularPolarity.score > 0 ? '+' : ''}${interp.angularPolarity.score})`,
      `**Instância:** ${interp.instanceLabel}`,
      '',
      `## Narrativa Sobreposta`,
      interp.layeredNarrative,
      interp.specialNuance ? `\n> **Nuance Especial:** ${interp.specialNuance}` : '',
      '',
      `## Possibilidades`,
      `- **Fluxo:** ${interp.possibilities.flow}`,
      `- **Saturação / Atrito:** ${interp.possibilities.tension}`,
      `- **Chave Prática:** ${interp.possibilities.action}`,
      '',
      `## Leitura Profunda (4 Dimensões)`,
      `- **⚙ Prática:** ${depth.pratica}`,
      `- **✦ Esotérica & Alquímica:** ${depth.esoterica}`,
      `- **◎ Psicológica & Arquetípica:** ${depth.psicologica}`,
      `- **◈ Filosófica:** ${depth.filosofica}`,
      '',
      `## Referências (${leaf.name})`,
      refs.map(r => `- [${r.label}](${r.url})`).join('\n'),
    ];
    return { content: [{ type: 'text', text: lines.join('\n') }] };
  }

  if (name === 'oraculo_comparar_interacao') {
    const a = findCellByQuery(args.signA);
    const b = findCellByQuery(args.signB);
    if (!a || !b) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Signo não encontrado (${!a ? args.signA : args.signB}).` }],
      };
    }
    const asp = args.angle !== undefined && args.angle !== null ? classifyAngleAspect(Number(args.angle)) : null;
    const pair = evaluatePairInteraction(
      { cell: a.cell, level: a.level },
      { cell: b.cell, level: b.level },
      { aspect: asp, mode: 'horizontal' }
    );
    const md = [
      `# Interação Relacional: ${a.cell.name} (B${a.level}) ↔ ${b.cell.name} (B${b.level})`,
      `**Manchete:** ${pair.pairHeadline}${asp ? ` · **Aspecto:** ${asp.symbol} ${asp.angle}° ${asp.name}` : ''}`,
      `- **A → B (${a.cell.name} sobre ${b.cell.name}):** ${pair.aToB.symbol} ${pair.aToB.label} — ${pair.aToB.summary}`,
      `- **B → A (${b.cell.name} sobre ${a.cell.name}):** ${pair.bToA.symbol} ${pair.bToA.label} — ${pair.bToA.summary}`,
      `- **Síntese do Par:** ${pair.pairSummary}`,
    ].join('\n');
    return { content: [{ type: 'text', text: md }] };
  }

  if (name === 'oraculo_resolver_coordenada') {
    const clampG = (v) => Math.max(0, Math.min(SUPERCUBE_EDGE - 1, Math.floor(Number(v) || 0)));
    const gx = clampG(args.gx);
    const gy = clampG(args.gy);
    const gz = clampG(args.gz);
    const u = (gx + 0.5) / SUPERCUBE_EDGE;
    const v = (gy + 0.5) / SUPERCUBE_EDGE;
    const w = (gz + 0.5) / SUPERCUBE_EDGE;
    const resolved = resolveNormalizedPoint(u, v, w);
    const phys = sampleCellPhysics(u * 1800 - 900, v * 1800 - 900, w * 1800 - 900);
    const chain = resolved.layers.map(l => l.cell);
    const interp = interpretPath(chain, resolved.layers.map(l => l.intensity), resolved.layers.map(l => l.localVec));
    const depth = buildCellDepthReading(chain[4], 5, interp);

    const md = [
      `# Célula (${gx}, ${gy}, ${gz}) no Supercubo 1.800³`,
      `**Caminho:** ${resolved.layers.map(l => `B${l.level}:${l.cell.name} (${l.intensity}%)`).join(' → ')}`,
      `**Física Celular:** Densidade ρ=${phys.density.toFixed(2)} · Empurrão mínimo ${phys.nudgeForce.toFixed(2)} na ${phys.face.label}`,
      `**Polaridade:** ${interp.angularPolarity.polarityLabel} (${interp.angularPolarity.score > 0 ? '+' : ''}${interp.angularPolarity.score})`,
      '',
      interp.layeredNarrative,
      '',
      `- **⚙ Prática:** ${depth.pratica}`,
      `- **✦ Esotérica:** ${depth.esoterica}`,
      `- **◎ Psicológica:** ${depth.psicologica}`,
      `- **◈ Filosófica:** ${depth.filosofica}`,
    ].join('\n');
    return { content: [{ type: 'text', text: md }] };
  }

  return {
    isError: true,
    content: [{ type: 'text', text: `Ferramenta desconhecida: ${name}` }],
  };
}

// ===== PROTOCOLO JSON-RPC 2.0 OVER STDIO =====

function sendMessage(obj) {
  process.stdout.write(`${JSON.stringify(obj)}\n`);
}

export function handleJsonRpcMessage(msg) {
  if (!msg || typeof msg !== 'object') return null;
  const { id, method, params } = msg;

  // Notificações (sem id) não recebem resposta
  if (id === undefined || id === null) {
    return null;
  }

  try {
    if (method === 'initialize') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: params?.protocolVersion || PROTOCOL_VERSION,
          capabilities: {
            tools: { listChanged: false },
            resources: { subscribe: false, listChanged: false },
          },
          serverInfo: SERVER_INFO,
        },
      };
    }

    if (method === 'ping') {
      return { jsonrpc: '2.0', id, result: {} };
    }

    if (method === 'tools/list') {
      return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
    }

    if (method === 'tools/call') {
      const res = handleToolCall(params?.name, params?.arguments || {});
      return { jsonrpc: '2.0', id, result: res };
    }

    if (method === 'resources/list') {
      return { jsonrpc: '2.0', id, result: { resources: RESOURCES } };
    }

    if (method === 'resources/read') {
      const uri = params?.uri;
      if (uri === 'oraculo://legenda') {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(SYMBOL_LEGEND, null, 2) }],
          },
        };
      }
      if (uri === 'oraculo://arquitetura') {
        const arch = {
          supercubeEdge: SUPERCUBE_EDGE,
          totalLeafCells: SUPERCUBE_VOLUME,
          catalogBaseEntries: BLOCKS.reduce((acc, b) => acc + b.cells.length, 0),
          layers: BLOCKS.map(b => ({ level: b.level, size: b.size, cells: b.cells.length, title: b.title })),
        };
        return {
          jsonrpc: '2.0',
          id,
          result: {
            contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(arch, null, 2) }],
          },
        };
      }
      return { jsonrpc: '2.0', id, error: { code: -32602, message: `Recurso não encontrado: ${uri}` } };
    }

    return { jsonrpc: '2.0', id, error: { code: -32601, message: `Método não suportado: ${method}` } };
  } catch (err) {
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32603, message: err?.message || 'Erro interno no servidor MCP Oráculo 3D' },
    };
  }
}

// Inicia loop stdio apenas quando executado diretamente como processo MCP
const isDirectRun =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));

if (isDirectRun) {
  const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const msg = JSON.parse(trimmed);
      const reply = handleJsonRpcMessage(msg);
      if (reply) sendMessage(reply);
    } catch {
      sendMessage({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'JSON inválido' } });
    }
  });
}

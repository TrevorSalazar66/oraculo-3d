import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

import {
  BLOCKS,
  CELL_MAPS,
  SUPERCUBE_EDGE,
  SUPERCUBE_VOLUME,
  getCellAt,
  resolveNormalizedPoint,
  searchAllCatalog,
} from '../src/data/index.js';
import { getSemanticProfile } from '../src/engine/semantics.js';
import { interpretConstellation, interpretPath } from '../src/engine/interpreter.js';
import {
  B1_FOCUS_GRAVITY,
  B1_STATIC_FOCI,
  CORE_GRAVITY_MAX,
  CORE_GRAVITY_MIN,
  DODECAHEDRON_VECTORS,
  LAUNCH_FORCE_MAX,
  LAUNCH_FORCE_MIN,
  WANDER_FOCUS_GRAVITY,
  advanceCastStage,
  createCastSimulation,
  sampleCellPhysics,
  stepCastSimulation,
} from '../src/engine/physics.js';
import { buildEmergingConstellations } from '../src/engine/constellation.js';
import {
  angleBetweenVectors3D,
  classifyAngleAspect,
  classifyPolarityScore,
  computeVectorAspect,
} from '../src/engine/aspects.js';
import {
  computeNodeConstellationField,
  evaluateDirectedInteraction,
  evaluatePairInteraction,
  evaluateTemporalArc,
} from '../src/engine/interactions.js';
import {
  SYMBOL_LEGEND,
  buildCastAnalytics,
  buildCellDepthReading,
  buildConstellationDepthReading,
  buildExternalReferences,
  buildSynthesisDepthReading,
  extractSymbolicEssence,
} from '../src/engine/depth.js';
import { buildReadingExportText } from '../src/ui/castView.js';
import { handleJsonRpcMessage } from '../mcp/server.mjs';

test('Catálogo completo: 5 camadas cúbicas perfeitas totalizando 557 entradas', () => {
  assert.equal(BLOCKS.length, 5);
  assert.equal(SUPERCUBE_EDGE, 1800);
  assert.equal(SUPERCUBE_VOLUME, 5_832_000_000);

  const expectedSizes = [3, 4, 5, 5, 6];
  let total = 0;

  BLOCKS.forEach((block, i) => {
    const N = expectedSizes[i];
    assert.equal(block.size, N);
    assert.equal(block.cells.length, N ** 3);
    assert.equal(CELL_MAPS[i].size, N ** 3);
    total += block.cells.length;

    for (const c of block.cells) {
      assert.ok(c.id && c.name && c.description);
      assert.strictEqual(getCellAt(i, c.x, c.y, c.z), c);
    }
  });

  assert.equal(total, 557);
});

test('Bloco 5 reorganizado: alinhamento elemental e sem colagem vertical Anjo#29/Astaroth', () => {
  const b5 = BLOCKS[4];
  const anjo29 = b5.cells.find(c => c.id === 'b5_anjo_29');
  const astaroth = b5.cells.find(c => c.id === 'b5_goetia_29');
  assert.ok(anjo29 && astaroth);
  assert.ok(anjo29.x !== astaroth.x || anjo29.z !== astaroth.z, 'Anjo #29 e Astaroth não devem ficar colados na mesma coluna (x,z)');

  // Verifica cache semântico e busca normalizada
  const firstCall = getSemanticProfile(BLOCKS[0].cells[0], 1);
  const secondCall = getSemanticProfile(BLOCKS[0].cells[0], 1);
  assert.strictEqual(firstCall, secondCall);

  const resAstaroth = searchAllCatalog('astaroth');
  assert.ok(resAstaroth.length > 0 && resAstaroth[0].cell.id === 'b5_goetia_29');
  const resVenus = searchAllCatalog('venus');
  assert.ok(resVenus.length > 0 && resVenus[0].cell.name === 'Vênus');
});

test('Motor de Aspectos Angulares 3D: ângulos exatos e polaridade distinta por caminho', () => {
  assert.equal(Math.round(angleBetweenVectors3D({ x: 1, y: 0, z: 0 }, { x: 1, y: 0, z: 0 })), 0);
  assert.equal(Math.round(angleBetweenVectors3D({ x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 })), 90);
  assert.equal(Math.round(angleBetweenVectors3D({ x: 1, y: 0, z: 0 }, { x: -1, y: 0, z: 0 })), 180);

  assert.equal(classifyAngleAspect(0).id, 'conjuncao');
  assert.equal(classifyAngleAspect(60).id, 'sextil');
  assert.equal(classifyAngleAspect(90).id, 'quadratura');
  assert.equal(classifyAngleAspect(120).id, 'trigono');
  assert.equal(classifyAngleAspect(150).id, 'quincuncio');
  assert.equal(classifyAngleAspect(180).id, 'oposicao');

  const asp90 = computeVectorAspect({ x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: 1 });
  assert.equal(asp90.id, 'quadratura');

  // Prova prática: dois caminhos que terminam na mesma entidade B5, mas com vetores alinhados (0°) vs opostos (180°)
  const leaf = BLOCKS[4].cells[0];
  const chain = [BLOCKS[0].cells[0], BLOCKS[1].cells[0], BLOCKS[2].cells[0], BLOCKS[3].cells[0], leaf];
  const alignedVecs = [
    { x: 1, y: 0, z: 0 },
    { x: 1, y: 0, z: 0 },
    { x: 1, y: 0, z: 0 },
    { x: 1, y: 0, z: 0 },
    { x: 1, y: 0, z: 0 },
  ];
  const opposedVecs = [
    { x: 1, y: 0, z: 0 },
    { x: -1, y: 0, z: 0 },
    { x: 1, y: 0, z: 0 },
    { x: -1, y: 0, z: 0 },
    { x: 1, y: 0, z: 0 },
  ];

  const interpPos = interpretPath(chain, [80, 80, 80, 80, 80], alignedVecs);
  const interpNeg = interpretPath(chain, [80, 80, 80, 80, 80], opposedVecs);
  assert.ok(interpPos.angularPolarity.score >= 0.45 && interpPos.angularPolarity.score <= 1.0);
  assert.ok(interpNeg.angularPolarity.score <= -0.45 && interpNeg.angularPolarity.score >= -1.0);
  assert.notEqual(interpPos.angularPolarity.polarityLabel, interpNeg.angularPolarity.polarityLabel);
});

test('Motor físico: trava nos 3 marcos (Passado, Presente, Futuro) e prossegue indefinidamente depois', () => {
  assert.equal(DODECAHEDRON_VECTORS.length, 20);
  assert.equal(B1_STATIC_FOCI.length, 26, 'Devem existir 26 focos gravitacionais estáticos nos blocos externos de B1');
  assert.equal(B1_STATIC_FOCI[0].gravity, B1_FOCUS_GRAVITY);
  const sim = createCastSimulation(30);
  const sim2 = createCastSimulation(6);
  assert.ok(
    sim.gravity >= CORE_GRAVITY_MIN && sim.gravity <= CORE_GRAVITY_MAX,
    `Gravidade do núcleo deve estar em [${CORE_GRAVITY_MIN}, ${CORE_GRAVITY_MAX}], obtido ${sim.gravity}`
  );
  assert.equal(sim.wanderingFoci.length, 3, 'Devem existir 3 focos gravitacionais errantes');
  assert.equal(sim.wanderingFoci[0].gravity, WANDER_FOCUS_GRAVITY);
  const w0Start = { ...sim.wanderingFoci[0].pos };
  assert.ok(sim.dodecaQuat && sim2.dodecaQuat);
  assert.ok(
    Math.abs(sim.dodecaQuat.x - sim2.dodecaQuat.x) > 1e-6 ||
      Math.abs(sim.dodecaQuat.y - sim2.dodecaQuat.y) > 1e-6,
    'Cada tiragem deve sortear uma rotação 3D distinta para o dodecaedro'
  );
  // Verifica que o empuxo celular mínimo está presente e todas as 6 faces ocorrem de forma equilibrada
  const faceHits = new Set();
  for (let i = 0; i < 300; i++) {
    const s = sampleCellPhysics(
      ((i * 197) % 1600) - 800,
      ((i * 389) % 1600) - 800,
      ((i * 613) % 1600) - 800
    );
    assert.ok(s.nudgeForce >= 0.05 && s.nudgeForce <= 0.16);
    faceHits.add(s.face.id);
  }
  assert.equal(faceHits.size, 6, 'Todas as 6 faces (±X, ±Y, ±Z) devem ocorrer no empuxo celular');
  assert.equal(sim.nodes.length, 30);
  assert.equal(sim.stage, 'to_past');
  assert.equal(sim.stagePaused, false);

  const seenWave1Vectors = new Set();
  for (let i = 0; i < 20; i++) {
    const n = sim.nodes[i];
    assert.ok(n.initialForce >= LAUNCH_FORCE_MIN && n.initialForce <= LAUNCH_FORCE_MAX);
    assert.ok(!seenWave1Vectors.has(n.vectorId));
    seenWave1Vectors.add(n.vectorId);
  }

  const runUntilStagePause = (maxSteps = 900) => {
    for (let step = 0; step < maxSteps && !sim.stagePaused; step++) {
      stepCastSimulation(sim, 1 / 30);
      const occupied = new Set();
      for (const n of sim.nodes) {
        const g = n.currentResolved.globalCoord;
        const key = `${g.x},${g.y},${g.z}`;
        assert.ok(!occupied.has(key), `Colisão celular detectada em ${key}`);
        occupied.add(key);
      }
    }
  };

  // 1) Trava automaticamente quando TODOS os 30 nodos marcam Passado (+50%)
  runUntilStagePause();
  assert.equal(sim.stage, 'at_past');
  assert.equal(sim.paused, true);
  assert.equal(sim.stagePaused, true);
  assert.equal(sim.nodes.filter(n => n.past !== null).length, 30);
  // Confirma que os focos errantes realmente se moveram em suas órbitas geométricas
  const w0Moved = Math.hypot(
    sim.wanderingFoci[0].pos.x - w0Start.x,
    sim.wanderingFoci[0].pos.y - w0Start.y,
    sim.wanderingFoci[0].pos.z - w0Start.z
  );
  assert.ok(w0Moved > 20, 'Focos errantes devem percorrer órbitas reais durante a simulação');

  // 2) Prosseguir -> Presente (0%)
  assert.equal(advanceCastStage(sim), 'to_present');
  assert.equal(sim.paused, false);
  runUntilStagePause();
  assert.equal(sim.stage, 'at_present');
  assert.equal(sim.paused, true);
  assert.equal(sim.stagePaused, true);
  assert.equal(sim.nodes.filter(n => n.present !== null).length, 30);

  // 3) Prosseguir -> Futuro (-50% ou Órbita Estável)
  assert.equal(advanceCastStage(sim), 'to_future');
  runUntilStagePause(1500);
  assert.equal(sim.stage, 'at_future');
  assert.equal(sim.paused, true);
  assert.equal(sim.stagePaused, true);
  assert.equal(sim.nodes.filter(n => n.future !== null).length, 30);

  // 4) Prosseguir após Futuro -> modo livre indefinido (não trava mais sozinho)
  assert.equal(advanceCastStage(sim), 'free');
  const timeBeforeFree = sim.time;
  for (let i = 0; i < 120; i++) stepCastSimulation(sim, 1 / 30);
  assert.equal(sim.stage, 'free');
  assert.equal(sim.paused, false);
  assert.equal(sim.stagePaused, false);
  assert.ok(sim.time > timeBeforeFree + 2);
});

test('Constelações emergentes nos 3 pontos temporais e interpretador de caminho', () => {
  const sim = createCastSimulation(18);
  for (let i = 0; i < 600 && !sim.stagePaused; i++) stepCastSimulation(sim, 1 / 30);
  assert.equal(sim.stage, 'at_past');

  // Constelação parcial (simulando alguns nodos ainda pendentes)
  const partialItems = sim.nodes.map((n, idx) =>
    idx < 6 ? { index: n.index, pos: n.past.pos, resolved: n.past.resolved } : null
  );
  const partialGraph = buildEmergingConstellations(partialItems);
  assert.equal(partialGraph.readyCount, 6);
  const partialGrouped = partialGraph.constellations.reduce((acc, c) => acc + c.nodes.length, 0);
  assert.equal(partialGrouped + partialGraph.isolated.length, 6);

  // Constelação completa no ponto temporal Passado
  const pastItems = sim.nodes.map(n => ({ index: n.index, pos: n.past.pos, resolved: n.past.resolved }));
  const graph = buildEmergingConstellations(pastItems);
  assert.equal(graph.readyCount, 18);

  const groupedCount = graph.constellations.reduce((acc, c) => acc + c.nodes.length, 0);
  assert.equal(groupedCount + graph.isolated.length, 18);

  const chain = pastItems[0].resolved.layers.map(l => l.cell);
  const interp = interpretPath(chain, pastItems[0].resolved.layers.map(l => l.intensity));
  assert.equal(interp.stack.length, 5);
  assert.ok(interp.layeredNarrative.length > 20);

  const cInterp = interpretConstellation(pastItems.slice(0, 3).map(it => it.resolved));
  assert.ok(cInterp.overview.length > 10);
});

test('Dicionário & Faces Herdadas: mesma célula sob terrenos distintos gera faces distintas', () => {
  const astaroth = BLOCKS[4].cells.find(c => c.id === 'b5_goetia_29');
  assert.ok(astaroth);

  const fogoEnxofre = getCellAt(0, 0, 2, 0);
  const terraSal = getCellAt(0, 0, 0, 2);
  const eter = getCellAt(0, 1, 1, 1);

  const faceFogo = interpretPath([fogoEnxofre, BLOCKS[1].cells[0], BLOCKS[2].cells[0], BLOCKS[3].cells[0], astaroth]);
  const faceTerra = interpretPath([terraSal, BLOCKS[1].cells[0], BLOCKS[2].cells[0], BLOCKS[3].cells[0], astaroth]);
  const faceEter = interpretPath([eter, BLOCKS[1].cells[0], BLOCKS[2].cells[0], BLOCKS[3].cells[0], astaroth]);

  assert.notEqual(faceFogo.layeredNarrative, faceTerra.layeredNarrative);
  assert.notEqual(faceFogo.chemistry.kind, faceEter.chemistry.kind);
  assert.ok(faceFogo.verticalInteraction && faceFogo.stack[4].interaction);
});

test('Motor de Interações Relacionais: 4 operadores, assimetria A→B vs B→A e rede de até 6 faces por nodo', () => {
  const saturno = BLOCKS[1].cells.find(c => c.name === 'Saturno');
  const marte = BLOCKS[1].cells.find(c => c.name === 'Marte');
  const sol = BLOCKS[1].cells.find(c => c.name === 'Sol');
  const jupiter = BLOCKS[1].cells.find(c => c.name === 'Júpiter');
  const venus = BLOCKS[1].cells.find(c => c.name === 'Vênus');
  const plutao = BLOCKS[1].cells.find(c => c.name === 'Plutão');
  assert.ok(saturno && marte && sol && jupiter && venus && plutao);

  // Assimetria: Saturno (Terra·Sal·Estrutura) restringe Marte (Fogo·Enxofre·Impulso), mas Marte modifica/pressiona Saturno
  const satMarte = evaluatePairInteraction(
    { cell: saturno, level: 2 },
    { cell: marte, level: 2 },
    { aspect: classifyAngleAspect(90) }
  );
  assert.equal(satMarte.aToB.op, 'restringe');
  assert.equal(satMarte.bToA.op, 'modifica');
  assert.equal(satMarte.symmetric, false);

  // Potencialização (Sol + Júpiter em Trígono)
  const solJup = evaluateDirectedInteraction(
    { cell: sol, level: 2 },
    { cell: jupiter, level: 2 },
    { aspect: classifyAngleAspect(120) }
  );
  assert.equal(solJup.op, 'potencializa');

  // Saturação não-moral (Marte + Marte em Conjunção 0°)
  const marteSat = evaluateDirectedInteraction(
    { cell: marte, level: 2, intensity: 85 },
    { cell: marte, level: 2, intensity: 85 },
    { aspect: classifyAngleAspect(0) }
  );
  assert.equal(marteSat.op, 'potencializa');
  assert.equal(marteSat.saturated, true);

  // Equilíbrio (Vênus mediando Marte em Sextil 60°)
  const venMarte = evaluateDirectedInteraction(
    { cell: venus, level: 2 },
    { cell: marte, level: 2 },
    { aspect: classifyAngleAspect(60) }
  );
  assert.equal(venMarte.op, 'equilibra');

  // Modificação (Plutão transformando Vênus em Quincúncio 150°)
  const pluVenus = evaluateDirectedInteraction(
    { cell: plutao, level: 2 },
    { cell: venus, level: 2 },
    { aspect: classifyAngleAspect(150) }
  );
  assert.equal(pluVenus.op, 'modifica');

  // Teste geométrico de 6 faces: um nodo central cercado por 6 vizinhos exatos em ±X, ±Y, ±Z conecta-se a todos os 6 (Cubo Fechado 6/6)
  const centerRes = resolveNormalizedPoint(0.5, 0.5, 0.5);
  const offset = 150;
  const ringItems = [
    { index: 0, pos: { x: 0, y: 0, z: 0 }, resolved: centerRes },
    { index: 1, pos: { x: offset, y: 0, z: 0 }, resolved: resolveNormalizedPoint(0.62, 0.5, 0.5) },
    { index: 2, pos: { x: -offset, y: 0, z: 0 }, resolved: resolveNormalizedPoint(0.38, 0.5, 0.5) },
    { index: 3, pos: { x: 0, y: offset, z: 0 }, resolved: resolveNormalizedPoint(0.5, 0.62, 0.5) },
    { index: 4, pos: { x: 0, y: -offset, z: 0 }, resolved: resolveNormalizedPoint(0.5, 0.38, 0.5) },
    { index: 5, pos: { x: 0, y: 0, z: offset }, resolved: resolveNormalizedPoint(0.5, 0.5, 0.62) },
    { index: 6, pos: { x: 0, y: 0, z: -offset }, resolved: resolveNormalizedPoint(0.5, 0.5, 0.38) },
  ];
  const g6 = buildEmergingConstellations(ringItems);
  const hubField = g6.nodeFields[0];
  assert.equal(hubField.occupiedCount, 6, 'Nodo central cercado nas 6 faces deve conectar exatamente 6/6 faces');
  assert.equal(hubField.freeCount, 0);
  assert.equal(hubField.axialPatterns.length, 3, 'Todas as 3 duplas de faces opostas devem ser detectadas');
  assert.ok(g6.constellations[0].dynamics.summary.length > 10);

  // Nenhum nodo em simulação real excede 6 faces nem ocupa a mesma face duas vezes
  const sim = createCastSimulation(30);
  for (let i = 0; i < 900 && !sim.stagePaused; i++) stepCastSimulation(sim, 1 / 30);
  const pastItems = sim.nodes.map(n => ({ index: n.index, pos: n.past.pos, resolved: n.past.resolved }));
  const g30 = buildEmergingConstellations(pastItems);
  for (const field of g30.nodeFields) {
    assert.ok(field.occupiedCount <= 6);
  }
  const seenFacePerNode = new Set();
  for (const e of g30.edges) {
    assert.ok(e.faceA && e.faceB && e.interaction);
    const ka = `${e.a}:${e.faceA}`;
    const kb = `${e.b}:${e.faceB}`;
    assert.ok(!seenFacePerNode.has(ka), `Face duplicada no nodo ${ka}`);
    assert.ok(!seenFacePerNode.has(kb), `Face duplicada no nodo ${kb}`);
    seenFacePerNode.add(ka);
    seenFacePerNode.add(kb);
  }

  // Arco temporal Passado -> Presente
  assert.equal(advanceCastStage(sim), 'to_present');
  for (let i = 0; i < 900 && !sim.stagePaused; i++) stepCastSimulation(sim, 1 / 30);
  const arc = evaluateTemporalArc(sim.nodes[0]);
  assert.ok(arc.pastToPresent && ['potencializa', 'restringe', 'equilibra', 'modifica'].includes(arc.pastToPresent.op));
});

test('Leitura Profunda (4 Dimensões) e Referências Abertas Externas para todas as 557 células', () => {
  // 1) Todas as 557 células devem gerar links válidos (incluindo Wikipédia PT e Morte Súbita) e 4 dimensões
  let checked = 0;
  BLOCKS.forEach((block, i) => {
    for (const cell of block.cells) {
      const refs = buildExternalReferences(cell, i + 1);
      assert.ok(refs.length >= 3, `Faltam referências externas em ${cell.id}`);
      assert.ok(refs.some(r => r.url.startsWith('https://pt.wikipedia.org/')));
      assert.ok(refs.some(r => r.url.startsWith('https://mortesubita.net/')));
      const dPure = buildCellDepthReading(cell, i + 1, null);
      assert.ok(dPure.pratica.length > 40 && dPure.esoterica.length > 40 && dPure.psicologica.length > 40 && dPure.filosofica.length > 40);
      checked++;
    }
  });
  assert.equal(checked, 557);

  // 2) Leitura de Face Herdada diferencia-se da leitura pura
  const astaroth = BLOCKS[4].cells.find(c => c.id === 'b5_goetia_29');
  const chain = [getCellAt(0, 0, 2, 0), BLOCKS[1].cells[0], BLOCKS[2].cells[0], BLOCKS[3].cells[0], astaroth];
  const interp = interpretPath(chain);
  const dPure = buildCellDepthReading(astaroth, 5, null);
  const dFace = buildCellDepthReading(astaroth, 5, interp);
  assert.notEqual(dPure.pratica, dFace.pratica);
  assert.notEqual(dPure.esoterica, dFace.esoterica);

  // 3) Leitura profunda de Constelação e Síntese dos 3 Atos
  const sim = createCastSimulation(18);
  for (let i = 0; i < 900 && !sim.stagePaused; i++) stepCastSimulation(sim, 1 / 30);
  const pastItems = sim.nodes.map(n => ({ index: n.index, pos: n.past.pos, resolved: n.past.resolved }));
  const graph = buildEmergingConstellations(pastItems);
  if (graph.constellations.length > 0) {
    const cDepth = buildConstellationDepthReading(graph.constellations[0], pastItems, graph);
    assert.ok(cDepth.pratica.length > 60 && cDepth.esoterica.length > 60 && cDepth.psicologica.length > 60 && cDepth.filosofica.length > 60);
  }
  const sPast = {
    readyCount: 18,
    total: 18,
    graph,
    overview: interpretConstellation(pastItems.map(x => x.resolved), pastItems.map(x => x.index + 1)),
    polLabel: 'Abertura / Mediação',
    avgPol: 0.18,
    items: pastItems,
  };
  const empty = { readyCount: 0, total: 18, graph: { constellations: [], edges: [], isolated: [] }, overview: null, polLabel: '—', avgPol: 0, items: [] };
  const sDepth = buildSynthesisDepthReading(sim, 'Qual o foco deste mês?', sPast, empty, empty);
  assert.ok(sDepth.pratica.includes('Qual o foco deste mês?'));
  assert.ok(sDepth.esoterica.length > 60 && sDepth.psicologica.length > 60 && sDepth.filosofica.length > 60);
});

test('Síntese 100% ancorada em dados reais: focos gravitacionais, críticos, isoladas, aspectos e legenda', () => {
  const sim = createCastSimulation(18);
  const advanceAll = (max = 1200) => {
    for (let i = 0; i < max && !sim.stagePaused; i++) stepCastSimulation(sim, 1 / 30);
  };
  advanceAll(); // Passado
  advanceCastStage(sim);
  advanceAll(); // Presente
  advanceCastStage(sim);
  advanceAll(1600); // Futuro
  assert.equal(sim.stage, 'at_future');

  // Cada marco deve registrar o foco gravitacional dominante (Núcleo, B1 ou Errante)
  for (const n of sim.nodes) {
    assert.ok(n.past.dominantFocus && ['core', 'b1', 'wanderer'].includes(n.past.dominantFocus.kind));
    assert.ok(n.present.dominantFocus && ['core', 'b1', 'wanderer'].includes(n.present.dominantFocus.kind));
    assert.ok(n.future.dominantFocus && ['core', 'b1', 'wanderer'].includes(n.future.dominantFocus.kind));
  }

  const mkSlot = (slot) => {
    const items = sim.nodes.map(n => ({ index: n.index, pos: n[slot].pos, resolved: n[slot].resolved }));
    const graph = buildEmergingConstellations(items);
    const overview = interpretConstellation(items.map(x => x.resolved), items.map(x => x.index + 1));
    return { readyCount: 18, total: 18, graph, overview, polLabel: 'Abertura / Mediação', avgPol: 0.12, items };
  };

  const sPast = mkSlot('past');
  const sPres = mkSlot('present');
  const sFut = mkSlot('future');
  const analytics = buildCastAnalytics(sim, sPast, sPres, sFut);
  const depth = buildSynthesisDepthReading(sim, 'Teste beta', sPast, sPres, sFut, analytics);

  // Todas as 4 dimensões devem citar dados concretos desta tiragem (nodos N#, F₀, G, etc.)
  assert.ok(depth.pratica.includes('N#'), 'Prática deve citar nodos concretos (N#)');
  assert.ok(depth.esoterica.includes('Migração real da Tria Prima'), 'Esotérica deve analisar a migração real da Tria Prima');
  assert.ok(depth.psicologica.includes('escala -1 a +1'), 'Psicológica deve citar polaridade com escala');
  assert.ok(depth.filosofica.includes(`G=${sim.gravity}`), 'Filosófica deve citar gravidade real da tiragem');

  // Se houver estrelas isoladas no Futuro, todas devem aparecer nomeadas na Prática
  for (const iso of analytics.stageDetails.future.isolatedStars) {
    assert.ok(depth.pratica.includes(`N#${iso.nodeNumber}`), `Estrela isolada N#${iso.nodeNumber} deve ser listada na Prática`);
  }

  // Se houver pontos críticos, devem estar nomeados no overview (não apenas contagem genérica)
  if (sFut.overview.criticalNodes.length > 0) {
    const firstCrit = sFut.overview.criticalNodes[0];
    assert.ok(sFut.overview.overview.includes(`N#${firstCrit.nodeNumber}`), 'Overview deve nomear o ponto crítico');
  }

  // Legenda completa
  assert.equal(SYMBOL_LEGEND.operators.length, 5);
  assert.equal(SYMBOL_LEGEND.aspects.length, 6);
  assert.equal(SYMBOL_LEGEND.polarityScale.bands.length, 4);
  assert.ok(SYMBOL_LEGEND.physics.length >= 5);
});

test('Regressão de qualidade: escala de polaridade, isoladas 0/6f, pivô real, sem duplicação B1=B5, essência limpa e .md completo', () => {
  // 1) Escala única de polaridade [-1.00, +1.00]
  assert.equal(classifyPolarityScore(0.09).polarityLabel, 'Abertura · Mediação');
  assert.equal(classifyPolarityScore(0.14).polarityLabel, 'Abertura · Mediação');
  assert.equal(classifyPolarityScore(0.61).polarityLabel, 'Exaltação · Fluxo Pleno');
  assert.equal(classifyPolarityScore(-0.10).polarityLabel, 'Prova · Atrito Dinâmico');
  assert.equal(classifyPolarityScore(-0.50).polarityLabel, 'Detrimento · Sombra Emergente');

  // 2) Estrela Isolada (0/6 faces) NUNCA pode ser rotulada como Ponte/Articulador
  const sampleItem = { index: 0, pos: { x: 100, y: 0, z: 0 }, resolved: resolveNormalizedPoint(0.6, 0.5, 0.5) };
  const isoField = computeNodeConstellationField(0, [sampleItem], []);
  assert.equal(isoField.occupiedCount, 0);
  assert.equal(isoField.role, 'Estrela Isolada (0/6 faces)');
  assert.equal(isoField.roleShort, 'Isolada');

  // 3) Essência simbólica limpa (sem prefixo "Entidade nº X da Goetia" ou "Anjos (Yesod) (fatia ...)")
  const shax = BLOCKS[4].cells.find(c => c.id === 'b5_goetia_44');
  const rochel = BLOCKS[4].cells.find(c => c.name.includes('Rochel'));
  assert.ok(shax && rochel);
  const shaxEss = extractSymbolicEssence(shax.description, 0);
  const rochelEss = extractSymbolicEssence(rochel.description, 0);
  assert.ok(!shaxEss.includes('Entidade nº'), `Prefixo técnico vazou em Shax: ${shaxEss}`);
  assert.ok(!rochelEss.includes('fatia Enxofre'), `Prefixo técnico vazou em Rochel: ${rochelEss}`);
  assert.ok(shaxEss.length > 20 && rochelEss.length > 20);

  // 4) Sem duplicação literal quando B1 e B5 têm o mesmo domínio (ex.: Fogo·Enxofre + entidade de impulso)
  const fogoEnxofre = getCellAt(0, 0, 2, 0);
  const vehuiah = BLOCKS[4].cells.find(c => c.id === 'b5_anjo_1');
  const sameDomInterp = interpretPath([fogoEnxofre, BLOCKS[1].cells[0], BLOCKS[2].cells[0], BLOCKS[3].cells[0], vehuiah]);
  const sameDomDepth = buildCellDepthReading(vehuiah, 5, sameDomInterp);
  assert.ok(!sameDomDepth.psicologica.includes('impulso & vontade colore o modo como você vivencia impulso & vontade'));
  assert.ok(!/Nesta face herdada \([^)]+\), [A-ZÁÉÍÓÚÂÊÔÃÕ]/.test(sameDomDepth.pratica), 'Não deve haver maiúscula após vírgula');
  const philSentences = sameDomDepth.filosofica.split('. ').map(s => s.trim());
  assert.equal(new Set(philSentences).size, philSentences.length, 'Frase filosófica não deve duplicar');

  // 5) Pivô principal ordenado por maior nº de faces + Markdown completo com Herança Hierárquica e sem "1 elos"
  const sim = createCastSimulation(18);
  const advanceAll = (max = 1400) => {
    for (let i = 0; i < max && !sim.stagePaused; i++) stepCastSimulation(sim, 1 / 30);
  };
  advanceAll();
  advanceCastStage(sim);
  advanceAll();
  advanceCastStage(sim);
  advanceAll(1600);

  const mkSlot = (slot) => {
    const items = sim.nodes.map(n => ({ index: n.index, pos: n[slot].pos, resolved: n[slot].resolved }));
    const graph = buildEmergingConstellations(items);
    const overview = interpretConstellation(items.map(x => x.resolved), items.map(x => x.index + 1));
    const avgPol = 0.15;
    return {
      readyCount: 18,
      total: 18,
      graph,
      overview,
      avgPol,
      polLabel: classifyPolarityScore(avgPol).polarityLabel,
      items,
    };
  };
  const sPast = mkSlot('past');
  const sPres = mkSlot('present');
  const sFut = mkSlot('future');
  const analytics = buildCastAnalytics(sim, sPast, sPres, sFut);
  for (let i = 1; i < analytics.activeHubs.length; i++) {
    assert.ok(analytics.activeHubs[i - 1].occupiedFaces >= analytics.activeHubs[i].occupiedFaces, 'activeHubs deve estar ordenado por maior nº de faces');
  }

  const synth = buildSynthesisDepthReading(sim, 'Teste regressão', sPast, sPres, sFut, analytics);
  assert.ok(!/\. [a-zà-ÿ]/.test(synth.filosofica), `Minúscula após ponto final na Síntese Filosófica: ${synth.filosofica}`);

  const md = buildReadingExportText(sim, 'Teste regressão', sPast, sPres, sFut, synth, analytics);
  assert.ok(md.includes('Operadores Relacionais (4 Base + Saturação)'));
  assert.ok(md.includes('## Herança Hierárquica por Nodo'));
  assert.ok(!/\b1 elos\b/.test(md), 'Markdown não deve conter "1 elos"');
});

test('Caminho completo B2→B4 altera o significado real mesmo com mesmo B1 e mesmo B5 (ex.: dois Osíris)', () => {
  const terraSal = getCellAt(0, 0, 0, 2);
  const osiris = BLOCKS[4].cells.find(c => c.name.includes('Osíris'));
  assert.ok(terraSal && osiris);

  // Dois caminhos com EXATAMENTE o mesmo B1 (Terra·Sal) e o mesmo B5 (Osíris), mas B2, B3 e B4 distintos
  const pathA = [terraSal, BLOCKS[1].cells[0], BLOCKS[2].cells[10], BLOCKS[3].cells[5], osiris];
  const pathB = [terraSal, BLOCKS[1].cells[25], BLOCKS[2].cells[60], BLOCKS[3].cells[95], osiris];

  const interpA = interpretPath(pathA);
  const interpB = interpretPath(pathB);
  const depthA = buildCellDepthReading(osiris, 5, interpA);
  const depthB = buildCellDepthReading(osiris, 5, interpB);

  // Narrativa sobreposta e todas as 3 possibilidades devem diferir
  assert.notEqual(interpA.layeredNarrative, interpB.layeredNarrative);
  assert.notEqual(interpA.possibilities.flow, interpB.possibilities.flow);
  assert.notEqual(interpA.possibilities.tension, interpB.possibilities.tension);
  assert.notEqual(interpA.possibilities.action, interpB.possibilities.action);

  // Todas as 4 dimensões (Prática, Esotérica, Psicológica, Filosófica) devem diferir e citar B2 e B3 reais
  assert.notEqual(depthA.pratica, depthB.pratica);
  assert.notEqual(depthA.esoterica, depthB.esoterica);
  assert.notEqual(depthA.psicologica, depthB.psicologica);
  assert.notEqual(depthA.filosofica, depthB.filosofica);

  assert.ok(depthA.pratica.includes(pathA[1].name) && depthA.pratica.includes(pathA[2].name));
  assert.ok(depthB.pratica.includes(pathB[1].name) && depthB.pratica.includes(pathB[2].name));
  assert.ok(depthA.esoterica.includes(pathA[1].name) && depthA.esoterica.includes(pathA[2].name));
  assert.ok(depthA.psicologica.includes(pathA[1].name) && depthA.psicologica.includes(pathA[2].name));
  assert.ok(depthA.filosofica.includes(pathA[1].name) && depthA.filosofica.includes(pathA[2].name));

  // Regressão: Constelação Equilibrada (0▲ · 0■ · 2⚖ · 0◈) NUNCA pode cair em "Potencialização (0▲)"
  const eqItems = [
    { index: 0, pos: { x: 100, y: 0, z: 0 }, resolved: resolveNormalizedPoint(0.2, 0.5, 0.5) },
    { index: 1, pos: { x: 150, y: 0, z: 0 }, resolved: resolveNormalizedPoint(0.8, 0.5, 0.5) },
  ];
  const eqConst = {
    id: 8,
    nodes: [0, 1],
    edges: [],
    dominantElement: 'Água',
    dominantTria: 'Mercúrio',
    dynamics: {
      opCounts: { potencializa: 0, restringe: 0, equilibra: 2, modifica: 0 },
      saturatedEdges: 0,
      hubNodeIndex: 0,
      regimeLabel: 'Rede Equilibrada / Harmônica',
    },
  };
  const eqDepth = buildConstellationDepthReading(eqConst, eqItems, { nodeFields: [null, null] });
  assert.ok(eqDepth.pratica.includes('Equilíbrio (2⚖)'), `Esperava Equilíbrio (2⚖), obtido: ${eqDepth.pratica}`);
  assert.ok(!eqDepth.pratica.includes('0▲'), `Não pode cair em 0▲: ${eqDepth.pratica}`);
});

test('Servidor MCP local (stdio JSON-RPC 2.0): initialize, tools/list, resources e todas as 5 ferramentas', () => {
  const initRes = handleJsonRpcMessage({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
  assert.equal(initRes.result.serverInfo.name, 'oraculo-3d');

  const listRes = handleJsonRpcMessage({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.equal(listRes.result.tools.length, 5);

  const resList = handleJsonRpcMessage({ jsonrpc: '2.0', id: 3, method: 'resources/list' });
  assert.equal(resList.result.resources.length, 2);

  const legRead = handleJsonRpcMessage({ jsonrpc: '2.0', id: 4, method: 'resources/read', params: { uri: 'oraculo://legenda' } });
  assert.ok(legRead.result.contents[0].text.includes('Potencializa'));

  // 1) oraculo_tiragem
  const castRes = handleJsonRpcMessage({
    jsonrpc: '2.0',
    id: 5,
    method: 'tools/call',
    params: { name: 'oraculo_tiragem', arguments: { question: 'Teste MCP', nodes: 6 } },
  });
  const castTxt = castRes.result.content[0].text;
  assert.ok(castTxt.includes('Teste MCP') && castTxt.includes('## Herança Hierárquica por Nodo'));

  // 2) oraculo_consultar_celula
  const cellRes = handleJsonRpcMessage({
    jsonrpc: '2.0',
    id: 6,
    method: 'tools/call',
    params: { name: 'oraculo_consultar_celula', arguments: { query: 'Osíris' } },
  });
  assert.ok(cellRes.result.content[0].text.includes('Osíris'));

  // 3) oraculo_face_herdada
  const faceRes = handleJsonRpcMessage({
    jsonrpc: '2.0',
    id: 7,
    method: 'tools/call',
    params: {
      name: 'oraculo_face_herdada',
      arguments: { b1: 'Terra · Sal', b2: 'Calcinação', b3: 'A Torre', b4: 'Fehu', b5: 'Osíris' },
    },
  });
  const faceTxt = faceRes.result.content[0].text;
  assert.ok(faceTxt.includes('Calcinação') && faceTxt.includes('A Torre') && faceTxt.includes('Osíris'));

  // 4) oraculo_comparar_interacao
  const interRes = handleJsonRpcMessage({
    jsonrpc: '2.0',
    id: 8,
    method: 'tools/call',
    params: { name: 'oraculo_comparar_interacao', arguments: { signA: 'Saturno', signB: 'Marte', angle: 90 } },
  });
  assert.ok(interRes.result.content[0].text.includes('Saturno') && interRes.result.content[0].text.includes('Marte'));

  // 5) oraculo_resolver_coordenada
  const coordRes = handleJsonRpcMessage({
    jsonrpc: '2.0',
    id: 9,
    method: 'tools/call',
    params: { name: 'oraculo_resolver_coordenada', arguments: { gx: 900, gy: 900, gz: 900 } },
  });
  assert.ok(coordRes.result.content[0].text.includes('(900, 900, 900)'));
});

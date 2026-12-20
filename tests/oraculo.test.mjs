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
  DODECAHEDRON_VECTORS,
  LAUNCH_FORCE_MAX,
  LAUNCH_FORCE_MIN,
  advanceCastStage,
  createCastSimulation,
  stepCastSimulation,
} from '../src/engine/physics.js';
import { buildEmergingConstellations } from '../src/engine/constellation.js';
import {
  angleBetweenVectors3D,
  classifyAngleAspect,
  computeVectorAspect,
} from '../src/engine/aspects.js';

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
  assert.ok(interpPos.angularPolarity.score > 1.0);
  assert.ok(interpNeg.angularPolarity.score < -1.0);
  assert.notEqual(interpPos.angularPolarity.polarityLabel, interpNeg.angularPolarity.polarityLabel);
});

test('Motor físico: trava nos 3 marcos (Passado, Presente, Futuro) e prossegue indefinidamente depois', () => {
  assert.equal(DODECAHEDRON_VECTORS.length, 20);
  const sim = createCastSimulation(30);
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
});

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

test('Fidelidade bit-a-bit de perfis semânticos, resolução 3D e busca após otimizações', () => {
  const profiles = BLOCKS.flatMap((b, i) => b.cells.map(c => getSemanticProfile(c, i + 1)));
  const hProfiles = crypto.createHash('sha256').update(JSON.stringify(profiles)).digest('hex');
  assert.equal(hProfiles, 'df2781c674b1d1e3556197e02e91fd3660ff0987bac532feca518945df3a144a');

  // Verifica que o cache retorna a mesma referência imutável
  const firstCall = getSemanticProfile(BLOCKS[0].cells[0], 1);
  const secondCall = getSemanticProfile(BLOCKS[0].cells[0], 1);
  assert.strictEqual(firstCall, secondCall);

  const pts = [0.01, 0.25, 0.5, 0.75, 0.99].map(v => resolveNormalizedPoint(v, 1 - v, (v * 0.7) % 1));
  const hPts = crypto.createHash('sha256').update(JSON.stringify(pts)).digest('hex');
  assert.equal(hPts, 'a774c7aaec1bad38869824ff312d373b54a0cbb7ab1ec7272f76e3b5d78f6f26');

  const searches = ['gelo', 'venus', 'oxum', 'kether', 'asmoday', 'fogo'].map(q =>
    searchAllCatalog(q).map(r => r.cell.id)
  );
  const hSearch = crypto.createHash('sha256').update(JSON.stringify(searches)).digest('hex');
  assert.equal(hSearch, '0f39697476a7f53c437d4d0f844936c968c8316fe5e6b51286fcd112ce500982');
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

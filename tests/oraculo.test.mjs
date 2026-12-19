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

test('Motor físico: dodecaedro, forças válidas, exclusão celular e marcos temporais', () => {
  assert.equal(DODECAHEDRON_VECTORS.length, 20);
  const sim = createCastSimulation(12);
  assert.equal(sim.nodes.length, 12);

  const seenVectors = new Set();
  for (const n of sim.nodes) {
    assert.ok(n.initialForce >= LAUNCH_FORCE_MIN && n.initialForce <= LAUNCH_FORCE_MAX);
    assert.ok(!seenVectors.has(n.vectorId));
    seenVectors.add(n.vectorId);
  }

  // Avança simulação por ~6 segundos virtuais (180 frames de 33ms)
  for (let step = 0; step < 180; step++) {
    stepCastSimulation(sim, 1 / 30);
    // Verifica exclusão estrita de 1 nodo por bloco indivisível
    const occupied = new Set();
    for (const n of sim.nodes) {
      const g = n.currentResolved.globalCoord;
      const key = `${g.x},${g.y},${g.z}`;
      assert.ok(!occupied.has(key), `Colisão celular detectada em ${key}`);
      occupied.add(key);
    }
  }

  const pastCount = sim.nodes.filter(n => n.past !== null).length;
  const presentCount = sim.nodes.filter(n => n.present !== null).length;
  assert.ok(pastCount > 0, 'Pelo menos um nodo deve atingir +50% (Passado)');
  assert.ok(presentCount > 0, 'Pelo menos um nodo deve atingir 0% (Presente)');
});

test('Constelações emergentes e interpretador de caminho', () => {
  const sim = createCastSimulation(18);
  for (let i = 0; i < 60; i++) stepCastSimulation(sim, 1 / 30);

  const items = sim.nodes.map(n => ({ index: n.index, pos: n.pos, resolved: n.currentResolved }));
  const graph = buildEmergingConstellations(items);

  const groupedCount = graph.constellations.reduce((acc, c) => acc + c.nodes.length, 0);
  assert.equal(groupedCount + graph.isolated.length, 18);

  const chain = items[0].resolved.layers.map(l => l.cell);
  const interp = interpretPath(chain, items[0].resolved.layers.map(l => l.intensity));
  assert.equal(interp.stack.length, 5);
  assert.ok(interp.layeredNarrative.length > 20);

  const cInterp = interpretConstellation(items.slice(0, 3).map(it => it.resolved));
  assert.ok(cInterp.overview.length > 10);
});

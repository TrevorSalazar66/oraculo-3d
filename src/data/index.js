import { BLOCO_1 } from './bloco1.js';
import { BLOCO_2 } from './bloco2.js';
import { BLOCO_3 } from './bloco3.js';
import { BLOCO_4 } from './bloco4.js';
import { BLOCO_5 } from './bloco5.js';

export const BLOCKS = [BLOCO_1, BLOCO_2, BLOCO_3, BLOCO_4, BLOCO_5];
export const BLOCK_SIZES = BLOCKS.map(b => b.size); // [3, 4, 5, 5, 6]
export const SUPERCUBE_EDGE = BLOCK_SIZES.reduce((a, b) => a * b, 1); // 1800
export const SUPERCUBE_VOLUME = SUPERCUBE_EDGE ** 3; // 5_832_000_000

// Índice rápido (x,y,z) -> cell por nível (Map legado + grade flat O(1) sem alocação de strings)
export const CELL_MAPS = BLOCKS.map(block => {
  const map = new Map();
  for (const c of block.cells) {
    map.set(`${c.x},${c.y},${c.z}`, c);
  }
  return map;
});

const CELL_GRIDS = BLOCKS.map(block => {
  const N = block.size;
  const grid = new Array(N * N * N);
  for (const c of block.cells) {
    grid[(c.y * N + c.z) * N + c.x] = c;
  }
  return grid;
});

export function getCellAt(levelIndex, x, y, z) {
  const N = BLOCK_SIZES[levelIndex];
  if (x < 0 || x >= N || y < 0 || y >= N || z < 0 || z >= N) return undefined;
  return CELL_GRIDS[levelIndex][(y * N + z) * N + x];
}

/**
 * Resolve uma coordenada normalizada u, v, w ∈ [0, 1) no supercubo 1.800³
 * em todas as 5 camadas recursivas + intensidade local (%) em cada camada.
 * Intensidade local = proximidade ao centro geométrico do subcubo daquela camada (100% no centro, ~0% no vértice extremo).
 */
export function resolveNormalizedPoint(u, v, w) {
  let lu = Math.min(0.999999, Math.max(0, u));
  let lv = Math.min(0.999999, Math.max(0, v));
  let lw = Math.min(0.999999, Math.max(0, w));

  const layers = [];
  for (let i = 0; i < BLOCKS.length; i++) {
    const N = BLOCKS[i].size;
    const su = lu * N;
    const sv = lv * N;
    const sw = lw * N;

    const ix = Math.min(N - 1, Math.floor(su));
    const iy = Math.min(N - 1, Math.floor(sv));
    const iz = Math.min(N - 1, Math.floor(sw));

    // Fração interna dentro da célula atual ∈ [0, 1)
    lu = su - ix;
    lv = sv - iy;
    lw = sw - iz;

    // Distância ao centro (0.5, 0.5, 0.5) normalizada pela distância máxima (sqrt(3)/2 ≈ 0.866025)
    const dx = lu - 0.5;
    const dy = lv - 0.5;
    const dz = lw - 0.5;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const intensity = Math.max(0, Math.min(100, Math.round((1 - dist / 0.8660254) * 100)));

    const cell = getCellAt(i, ix, iy, iz);
    layers.push({
      level: i + 1,
      size: N,
      coord: { x: ix, y: iy, z: iz },
      localVec: { x: dx, y: dy, z: dz },
      cell,
      intensity,
    });
  }

  const gx = Math.min(SUPERCUBE_EDGE - 1, Math.floor(u * SUPERCUBE_EDGE));
  const gy = Math.min(SUPERCUBE_EDGE - 1, Math.floor(v * SUPERCUBE_EDGE));
  const gz = Math.min(SUPERCUBE_EDGE - 1, Math.floor(w * SUPERCUBE_EDGE));

  return {
    globalCoord: { x: gx, y: gy, z: gz },
    normalized: { u, v, w },
    layers,
  };
}

// Índice pré-normalizado para busca instantânea nas 557 entradas sem re-normalizar a cada tecla
const normalizeText = (str) =>
  str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const SEARCH_INDEX = [];
BLOCKS.forEach((block, levelIndex) => {
  for (const cell of block.cells) {
    SEARCH_INDEX.push({
      levelIndex,
      level: block.level,
      blockTitle: block.shortTitle,
      cell,
      normName: normalizeText(cell.name),
      normCat: normalizeText(`${cell.category} ${cell.subgroup}`),
      normDesc: normalizeText(cell.description),
    });
  }
});

/**
 * Busca global por texto em todas as 557 entradas dos 5 blocos
 */
export function searchAllCatalog(query) {
  const q = normalizeText(query.trim());
  if (!q) return [];
  const qSpace = `${q} `;
  const scored = [];
  for (let i = 0; i < SEARCH_INDEX.length; i++) {
    const entry = SEARCH_INDEX[i];
    let score = 0;
    if (entry.normName === q || entry.normName.startsWith(qSpace) || entry.normName.startsWith(q)) score = 100;
    else if (entry.normName.includes(q)) score = 70;
    else if (entry.normCat.includes(q)) score = 40;
    else if (entry.normDesc.includes(q)) score = 15;
    if (score > 0) {
      scored.push({
        score,
        levelIndex: entry.levelIndex,
        level: entry.level,
        blockTitle: entry.blockTitle,
        cell: entry.cell,
      });
    }
  }
  scored.sort((a, b) => b.score - a.score || a.levelIndex - b.levelIndex);
  return scored.slice(0, 40);
}

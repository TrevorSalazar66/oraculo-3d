import { BLOCO_1 } from './bloco1.js';
import { BLOCO_2 } from './bloco2.js';
import { BLOCO_3 } from './bloco3.js';
import { BLOCO_4 } from './bloco4.js';
import { BLOCO_5 } from './bloco5.js';

export const BLOCKS = [BLOCO_1, BLOCO_2, BLOCO_3, BLOCO_4, BLOCO_5];
export const BLOCK_SIZES = BLOCKS.map(b => b.size); // [3, 4, 5, 5, 6]
export const SUPERCUBE_EDGE = BLOCK_SIZES.reduce((a, b) => a * b, 1); // 1800
export const SUPERCUBE_VOLUME = SUPERCUBE_EDGE ** 3; // 5_832_000_000

// Índice rápido (x,y,z) -> cell por nível
export const CELL_MAPS = BLOCKS.map(block => {
  const map = new Map();
  for (const c of block.cells) {
    map.set(`${c.x},${c.y},${c.z}`, c);
  }
  return map;
});

export function getCellAt(levelIndex, x, y, z) {
  return CELL_MAPS[levelIndex].get(`${x},${y},${z}`);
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

/**
 * Busca global por texto em todas as 557 entradas dos 5 blocos
 */
export function searchAllCatalog(query) {
  const q = query.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (!q) return [];
  const scored = [];
  BLOCKS.forEach((block, levelIndex) => {
    for (const cell of block.cells) {
      const normName = cell.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const normCat = `${cell.category} ${cell.subgroup}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const normDesc = cell.description.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      let score = 0;
      if (normName === q || normName.startsWith(q + ' ') || normName.startsWith(q)) score = 100;
      else if (normName.includes(q)) score = 70;
      else if (normCat.includes(q)) score = 40;
      else if (normDesc.includes(q)) score = 15;
      if (score > 0) {
        scored.push({ score, levelIndex, level: block.level, blockTitle: block.shortTitle, cell });
      }
    }
  });
  scored.sort((a, b) => b.score - a.score || a.levelIndex - b.levelIndex);
  return scored.slice(0, 40);
}

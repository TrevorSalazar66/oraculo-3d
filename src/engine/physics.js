// Motor Físico do Modo Tiragem — Supercubo 1.800 × 1.800 × 1.800
// - Núcleo Gravitacional central (0,0,0) com força gravitacional G = 100
// - Dodecaedro regular invisível dentro do núcleo com exatamente 20 vetores unitários de disparo
// - Força inicial aleatória e única por nodo no intervalo [200, 750]
// - Cada bloco indivisível possui densidade própria (derivada do caminho B1→B5) e
//   um vetor de empurrão mínimo para uma das 6 faces (±X, ±Y, ±Z) baseado no significado celular

import { resolveNormalizedPoint } from '../data/index.js';
import { getSemanticProfile } from './semantics.js';

export const CORE_GRAVITY = 100; // Força gravitacional declarada do Núcleo
export const LAUNCH_FORCE_MIN = 200;
export const LAUNCH_FORCE_MAX = 750;
export const HALF_SPAN = 900; // Supercubo [-900, +900]³ => 1.800 células por aresta

// 20 vértices exatos de um dodecaedro regular normalizados (vetores de lançamento)
const PHI = (1 + Math.sqrt(5)) / 2;
const INV_PHI = 1 / PHI;

const RAW_DODECAHEDRON = [
  // 8 vértices (±1, ±1, ±1)
  [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1],
  [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1],
  // 4 vértices (0, ±1/φ, ±φ)
  [0, INV_PHI, PHI], [0, INV_PHI, -PHI], [0, -INV_PHI, PHI], [0, -INV_PHI, -PHI],
  // 4 vértices (±1/φ, ±φ, 0)
  [INV_PHI, PHI, 0], [INV_PHI, -PHI, 0], [-INV_PHI, PHI, 0], [-INV_PHI, -PHI, 0],
  // 4 vértices (±φ, 0, ±1/φ)
  [PHI, 0, INV_PHI], [PHI, 0, -INV_PHI], [-PHI, 0, INV_PHI], [-PHI, 0, -INV_PHI],
];

export const DODECAHEDRON_VECTORS = RAW_DODECAHEDRON.map(([x, y, z], idx) => {
  const len = Math.hypot(x, y, z);
  return {
    id: idx + 1,
    x: x / len,
    y: y / len,
    z: z / len,
  };
});

// 6 faces cardinais possíveis para o vetor de empurrão celular
export const CELL_FACES = [
  { id: '+X', label: 'Face +X (Ar / Leste)', x: 1, y: 0, z: 0 },
  { id: '-X', label: 'Face -X (Fogo·Terra / Oeste)', x: -1, y: 0, z: 0 },
  { id: '+Y', label: 'Face +Y (Enxofre / Topo)', x: 0, y: 1, z: 0 },
  { id: '-Y', label: 'Face -Y (Sal / Base)', x: 0, y: -1, z: 0 },
  { id: '+Z', label: 'Face +Z (Água / Sul)', x: 0, y: 0, z: 1 },
  { id: '-Z', label: 'Face -Z (Fogo / Norte)', x: 0, y: 0, z: -1 },
];

// Tabelas de peso de densidade por camada hierárquica
const TRIA_DENSITY = { enxofre: 0.14, mercurio: 0.28, sal: 0.46 };
const ELEM_DENSITY = {
  'fogo-ar': 0.08,
  ar: 0.10,
  fogo: 0.13,
  'ar-agua': 0.16,
  eter: 0.19,
  agua: 0.22,
  'fogo-terra': 0.28,
  'terra-agua': 0.31,
  terra: 0.36,
};
const DOMAIN_DENSITY = {
  fluxo: 0.04,
  lucidez: 0.05,
  ruptura: 0.06,
  impulso: 0.07,
  abundancia: 0.08,
  misterio: 0.10,
  vinculo: 0.11,
  transmutacao: 0.12,
  soberania: 0.13,
  estrutura: 0.16,
};

// Mapeamento de domínio/elemento celular -> face preferencial de empurrão mínimo
const DOMAIN_FACE_INDEX = {
  impulso: 2,      // +Y (Enxofre / ascensão)
  soberania: 2,    // +Y
  estrutura: 3,    // -Y (Sal / assentamento)
  misterio: 3,     // -Y
  lucidez: 0,      // +X (Ar / clareza)
  fluxo: 4,        // +Z (Água / escoamento)
  vinculo: 4,      // +Z
  ruptura: 5,      // -Z (Fogo / choque)
  transmutacao: 1, // -X (Magma / forja)
  abundancia: 0,   // +X
};

// Hash determinístico leve para garantir micro-variação única por bloco indivisível (gx, gy, gz)
function cellMicroHash(gx, gy, gz) {
  let h = (gx * 73856093) ^ (gy * 19349663) ^ (gz * 83492791);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295; // [0, 1]
}

/**
 * Converte posição física (x, y, z) ∈ [-900, +900]³ para normalizada (u, v, w) ∈ [0, 1)³
 */
export function physToNorm(x, y, z) {
  const clamp = (val) => Math.min(0.999999, Math.max(0.000001, (val + HALF_SPAN) / (HALF_SPAN * 2)));
  return { u: clamp(x), v: clamp(y), w: clamp(z) };
}

/**
 * Consulta as propriedades físicas reais do bloco indivisível na posição (x, y, z):
 * - Densidade única (calculada a partir de todo o caminho B1 → B2 → B3 → B4 → B5)
 * - Vetor de empurrão mínimo para uma das 6 faces (baseado no significado celular de B5)
 */
export function sampleCellPhysics(x, y, z) {
  const { u, v, w } = physToNorm(x, y, z);
  const resolved = resolveNormalizedPoint(u, v, w);
  const layers = resolved.layers;
  const p1 = getSemanticProfile(layers[0].cell, 1);
  const p2 = getSemanticProfile(layers[1].cell, 2);
  const p3 = getSemanticProfile(layers[2].cell, 3);
  const p4 = getSemanticProfile(layers[3].cell, 4);
  const p5 = getSemanticProfile(layers[4].cell, 5);

  const { x: gx, y: gy, z: gz } = resolved.globalCoord;
  const micro = cellMicroHash(gx, gy, gz);

  // Densidade hierárquica ponderada: B1 (peso maior) -> B5 (refino celular) + assinatura única
  const d1 = (TRIA_DENSITY[p1.tria] || 0.25) + (ELEM_DENSITY[p1.element] || 0.18); // ~0.22..0.82
  const d2 = (DOMAIN_DENSITY[p2.domain] || 0.08) * 0.75 + (TRIA_DENSITY[p2.tria] || 0.25) * 0.35;
  const d3 = (DOMAIN_DENSITY[p3.domain] || 0.08) * 0.50 + (ELEM_DENSITY[p3.element] || 0.18) * 0.25;
  const d4 = (DOMAIN_DENSITY[p4.domain] || 0.08) * 0.35 + (TRIA_DENSITY[p4.tria] || 0.25) * 0.15;
  const d5 = (DOMAIN_DENSITY[p5.domain] || 0.08) * 0.25 + (TRIA_DENSITY[p5.tria] || 0.25) * 0.12;
  const uniqueOffset = (micro - 0.5) * 0.04; // cada bloco indivisível é estritamente único

  const density = Math.max(0.22, Math.min(1.45, d1 + d2 + d3 + d4 + d5 + uniqueOffset));

  // Face de empurrão mínimo derivada do significado celular (B5 + modulação de B4)
  let faceIdx = DOMAIN_FACE_INDEX[p5.domain];
  if (faceIdx === undefined) faceIdx = Math.floor(micro * 6);
  // Entidades Sal (Goetia) tendem a empurrar lateral/base; Anjos (Enxofre) para topo/frente
  if (layers[4].cell.category === '72 Goetia' && p5.domain === 'vinculo') faceIdx = 3;
  if (layers[4].cell.category === '72 Anjos' && p5.domain === 'estrutura') faceIdx = 2;
  // Micro-variação de face baseada no quadrante celular de B5 para evitar uniformidade rígida
  if (micro > 0.72) {
    const altIdx = DOMAIN_FACE_INDEX[p4.domain];
    if (altIdx !== undefined) faceIdx = altIdx;
  }

  const face = CELL_FACES[faceIdx];
  // Força mínima do mínimo: ~0.14 a 0.32 (fração minúscula frente a G=100 e F₀=200..750)
  const nudgeForce = 0.14 + (layers[4].intensity / 100) * 0.11 + micro * 0.07; // [0.14 .. 0.32]

  return {
    resolved,
    density,
    face,
    nudgeForce,
    leafProfile: p5,
  };
}

/**
 * Cria uma nova tiragem com `count` nodos (1..20), cada um com vetor do dodecaedro
 * e força inicial [200..750] garantidamente distintos entre si.
 */
export function createCastSimulation(count = 5) {
  const n = Math.max(1, Math.min(20, count));

  // Embaralha os 20 vetores do dodecaedro sem repetição
  const pool = [...DODECAHEDRON_VECTORS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const chosenVecs = pool.slice(0, n);

  // Gera forças iniciais distintas no intervalo [200, 750]
  const usedForces = new Set();
  const forces = [];
  for (let i = 0; i < n; i++) {
    let f;
    let tries = 0;
    do {
      f = Math.round(LAUNCH_FORCE_MIN + Math.random() * (LAUNCH_FORCE_MAX - LAUNCH_FORCE_MIN));
      tries++;
    } while (usedForces.has(f) && tries < 50);
    usedForces.add(f);
    forces.push(f);
  }

  const nodes = chosenVecs.map((vec, idx) => {
    const initialForce = forces[idx];
    // Ligeiro deslocamento inicial fora da singularidade exata (r = 18 células na direção do vetor)
    const startR = 18;
    const x = vec.x * startR;
    const y = vec.y * startR;
    const z = vec.z * startR;

    const sample = sampleCellPhysics(x, y, z);

    return {
      index: idx,
      vectorId: vec.id,
      launchVec: vec,
      initialForce, // [200 .. 750]
      pos: { x, y, z },
      vel: {
        x: vec.x * initialForce,
        y: vec.y * initialForce,
        z: vec.z * initialForce,
      },
      phase: 'launching', // 'launching' -> 'decelerating' -> 'apogee' -> 'drifting' -> 'orbiting'
      phaseLabel: 'Lançamento',
      age: 0,
      maxRadius: startR,
      minSpeedAfterLaunch: initialForce,
      apogeeReached: false,
      apogeePos: null,
      apogeeResolved: null,
      apogeeTime: null,
      orbitLocked: false,
      orbitCycles: 0,
      prevAngle: 0,
      accumulatedAngle: 0,
      currentSpeed: initialForce,
      currentRadius: startR,
      currentDensity: sample.density,
      currentFace: sample.face,
      currentNudge: sample.nudgeForce,
      currentResolved: sample.resolved,
      trail: [{ x, y, z }],
      trailAccum: 0,
    };
  });

  return {
    gravity: CORE_GRAVITY,
    time: 0,
    paused: false,
    speedMultiplier: 1,
    nodes,
  };
}

// Constantes calibradas para o espaço [-900, +900]³ com G = 100 e F₀ ∈ [200, 750]
// Permite que F₀=200 alcance ~300–420 e F₀=750 alcance ~760–885, atravessando todos os 27 macro-setores!
const GRAV_COUPLING = 185000;
const SOFTENING_SQ = 310 * 310;
const DENSITY_DRAG = 0.24;     // Desaceleração real pela densidade hierárquica do bloco indivisível
const NUDGE_GAIN = 240.0;      // Converte empurrão mínimo (0.14..0.32) em micro-aceleração acumulada celular
const BOUNDARY_LIMIT = 885;    // Fronteira interna do supercubo 1.800³
const ORBIT_DAMPING = 0.08;    // Circularização suave quando entra em órbita gravitacional

/**
 * Avança a simulação física em `dt` segundos (sub-passos fixos para precisão orbital)
 */
export function stepCastSimulation(sim, rawDt) {
  if (sim.paused) return;
  // Escala temporal suave (0.72x) para que o olho acompanhe o lançamento, freio, parada e deriva
  const scaledDt = Math.min(0.05, rawDt) * sim.speedMultiplier * 0.72;
  const subSteps = 3;
  const dt = scaledDt / subSteps;

  for (let s = 0; s < subSteps; s++) {
    sim.time += dt;

    for (const node of sim.nodes) {
      node.age += dt;
      const { x, y, z } = node.pos;
      const rSq = x * x + y * y + z * z;
      const r = Math.sqrt(rSq) || 0.001;

      // 1) Consulta o bloco indivisível atual (densidade hierárquica + empurrão de face)
      const cellPhys = sampleCellPhysics(x, y, z);
      node.currentDensity = cellPhys.density;
      node.currentFace = cellPhys.face;
      node.currentNudge = cellPhys.nudgeForce;
      node.currentResolved = cellPhys.resolved;

      // 2) Atração gravitacional do Núcleo (G = 100) em direção a (0,0,0)
      const gravMag = (sim.gravity * GRAV_COUPLING) / Math.pow(rSq + SOFTENING_SQ, 1.5);
      let ax = -x * gravMag;
      let ay = -y * gravMag;
      let az = -z * gravMag;

      // 3) Empurrão mínimo da face celular (baseado no significado do bloco indivisível)
      const nudgeFactor = node.orbitLocked ? 0.30 : 1.0;
      const nf = cellPhys.nudgeForce * NUDGE_GAIN * nudgeFactor;
      ax += cellPhys.face.x * nf;
      ay += cellPhys.face.y * nf;
      az += cellPhys.face.z * nf;

      // 4) Integração semi-implícita (Symplectic Euler)
      node.vel.x += ax * dt;
      node.vel.y += ay * dt;
      node.vel.z += az * dt;

      // 5) Desaceleração pela densidade própria do bloco indivisível
      if (!node.orbitLocked) {
        const drag = Math.exp(-cellPhys.density * DENSITY_DRAG * dt);
        node.vel.x *= drag;
        node.vel.y *= drag;
        node.vel.z *= drag;
      } else {
        // Órbita gravitacional estabilizada sob G = 100: equilibra velocidade tangencial com a gravidade
        const vx = node.vel.x;
        const vy = node.vel.y;
        const vz = node.vel.z;
        const ux = x / r, uy = y / r, uz = z / r;
        const vRad = vx * ux + vy * uy + vz * uz;
        let tx = vx - vRad * ux;
        let ty = vy - vRad * uy;
        let tz = vz - vRad * uz;
        const tMag = Math.hypot(tx, ty, tz) || 0.001;
        const vCirc = Math.sqrt(Math.max(35, (sim.gravity * GRAV_COUPLING * rSq) / Math.pow(rSq + SOFTENING_SQ, 1.5)));
        const targetTangential = tMag + (vCirc - tMag) * (ORBIT_DAMPING * 14 * dt);
        const dampedRad = vRad * Math.exp(-1.5 * dt);
        node.vel.x = (tx / tMag) * targetTangential + dampedRad * ux;
        node.vel.y = (ty / tMag) * targetTangential + dampedRad * uy;
        node.vel.z = (tz / tMag) * targetTangential + dampedRad * uz;
      }

      // Atualiza posição
      node.pos.x += node.vel.x * dt;
      node.pos.y += node.vel.y * dt;
      node.pos.z += node.vel.z * dt;

      // 6) Contenção suave dentro do supercubo [-885, +885]³
      for (const axis of ['x', 'y', 'z']) {
        if (node.pos[axis] > BOUNDARY_LIMIT) {
          node.pos[axis] = BOUNDARY_LIMIT;
          node.vel[axis] = -Math.abs(node.vel[axis]) * 0.42;
        } else if (node.pos[axis] < -BOUNDARY_LIMIT) {
          node.pos[axis] = -BOUNDARY_LIMIT;
          node.vel[axis] = Math.abs(node.vel[axis]) * 0.42;
        }
      }

      // 7) Fases reais: Lançamento → Desaceleração → Parada (Apogeu) → Deriva Gravitacional → Em Órbita
      const newR = Math.hypot(node.pos.x, node.pos.y, node.pos.z);
      const speed = Math.hypot(node.vel.x, node.vel.y, node.vel.z);
      node.currentRadius = newR;
      node.currentSpeed = speed;
      if (newR > node.maxRadius) node.maxRadius = newR;

      const newRadSpeed = (node.vel.x * node.pos.x + node.vel.y * node.pos.y + node.vel.z * node.pos.z) / (newR || 1);

      if (!node.apogeeReached) {
        if (node.age < 0.45) {
          node.phase = 'launching';
          node.phaseLabel = 'Lançamento';
        } else if (newRadSpeed > 12 && node.age < 5.5) {
          node.phase = 'decelerating';
          node.phaseLabel = 'Desaceleração';
        } else {
          node.apogeeReached = true;
          node.apogeeTime = node.age;
          node.apogeePos = { ...node.pos };
          node.apogeeResolved = node.currentResolved;
          node.phase = 'apogee';
          node.phaseLabel = 'Parada · Apogeu';

          // Se chegou muito radial ao apogeu, o vetor de empurrão celular inicia a deriva curva
          const ux = node.pos.x / (newR || 1);
          const uy = node.pos.y / (newR || 1);
          const uz = node.pos.z / (newR || 1);
          const vRad = node.vel.x * ux + node.vel.y * uy + node.vel.z * uz;
          const tx = node.vel.x - vRad * ux;
          const ty = node.vel.y - vRad * uy;
          const tz = node.vel.z - vRad * uz;
          const tMag = Math.hypot(tx, ty, tz);
          const vCircHere = Math.sqrt(Math.max(40, (sim.gravity * GRAV_COUPLING * newR * newR) / Math.pow(newR * newR + SOFTENING_SQ, 1.5)));
          if (tMag < vCircHere * 0.72) {
            let cx = uy * cellPhys.face.z - uz * cellPhys.face.y;
            let cy = uz * cellPhys.face.x - ux * cellPhys.face.z;
            let cz = ux * cellPhys.face.y - uy * cellPhys.face.x;
            let cLen = Math.hypot(cx, cy, cz);
            if (cLen < 0.05) {
              cx = -uz; cy = 0.25; cz = ux;
              cLen = Math.hypot(cx, cy, cz) || 1;
            }
            const boost = vCircHere * 0.78 - tMag;
            node.vel.x += (cx / cLen) * boost;
            node.vel.y += (cy / cLen) * boost;
            node.vel.z += (cz / cLen) * boost;
          }
        }
      } else {
        const sinceApogee = node.age - node.apogeeTime;
        if (sinceApogee < 0.85) {
          node.phase = 'apogee';
          node.phaseLabel = 'Parada · Apogeu';
        } else if (sinceApogee < 2.8) {
          node.phase = 'drifting';
          node.phaseLabel = 'Deriva Gravitacional';
        } else {
          node.orbitLocked = true;
          node.phase = 'orbiting';
          node.phaseLabel = 'Em Órbita';
        }
      }
    }
  }

  // Registra pontos do rastro 3D (com limite de 180 pontos para rodar liso a 60fps no celular)
  for (const node of sim.nodes) {
    const last = node.trail[node.trail.length - 1];
    const moveDist = Math.hypot(node.pos.x - last.x, node.pos.y - last.y, node.pos.z - last.z);
    if (moveDist >= 10) {
      node.trail.push({ x: node.pos.x, y: node.pos.y, z: node.pos.z });
      if (node.trail.length > 180) {
        node.trail.shift();
      }
    }
  }
}

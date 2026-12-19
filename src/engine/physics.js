// Motor Físico do Modo Tiragem — Supercubo 1.800 × 1.800 × 1.800
// Regras fundamentais:
// 1) Núcleo Gravitacional central (0,0,0) com força gravitacional G = 100
// 2) Dodecaedro regular invisível dentro do núcleo com 20 vetores unitários de disparo
// 3) Força inicial aleatória e única por nodo em [200, 750], vetor único por nodo
// 4) Cada bloco indivisível possui densidade própria (do caminho B1→B5) + empurrão mínimo para 1 das 6 faces
// 5) Cada nodo é um ponto mínimo menor que um bloco; cada bloco abriga no máximo 1 nodo simultaneamente
// 6) 3 Marcos Temporais de Leitura baseados na força projetada no vetor original de lançamento:
//    - Passado / Causa / Origem: força residual atinge exatamente +50% de F₀
//    - Presente / Atual: força residual atinge 0% de F₀ (perde toda a força original)
//    - Futuro / Consequência: força residual atinge -50% de F₀ OU estabiliza em Órbita Estável (loop previsível)

import { resolveNormalizedPoint } from '../data/index.js';
import { getSemanticProfile } from './semantics.js';

export const CORE_GRAVITY = 100;
export const LAUNCH_FORCE_MIN = 200;
export const LAUNCH_FORCE_MAX = 750;
export const HALF_SPAN = 900; // [-900, +900]³ => 1.800 células por aresta

const PHI = (1 + Math.sqrt(5)) / 2;
const INV_PHI = 1 / PHI;

const RAW_DODECAHEDRON = [
  [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1],
  [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1],
  [0, INV_PHI, PHI], [0, INV_PHI, -PHI], [0, -INV_PHI, PHI], [0, -INV_PHI, -PHI],
  [INV_PHI, PHI, 0], [INV_PHI, -PHI, 0], [-INV_PHI, PHI, 0], [-INV_PHI, -PHI, 0],
  [PHI, 0, INV_PHI], [PHI, 0, -INV_PHI], [-PHI, 0, INV_PHI], [-PHI, 0, -INV_PHI],
];

export const DODECAHEDRON_VECTORS = RAW_DODECAHEDRON.map(([x, y, z], idx) => {
  const len = Math.hypot(x, y, z);
  return { id: idx + 1, x: x / len, y: y / len, z: z / len };
});

export const CELL_FACES = [
  { id: '+X', label: 'Face +X (Ar / Leste)', x: 1, y: 0, z: 0 },
  { id: '-X', label: 'Face -X (Fogo·Terra / Oeste)', x: -1, y: 0, z: 0 },
  { id: '+Y', label: 'Face +Y (Enxofre / Topo)', x: 0, y: 1, z: 0 },
  { id: '-Y', label: 'Face -Y (Sal / Base)', x: 0, y: -1, z: 0 },
  { id: '+Z', label: 'Face +Z (Água / Sul)', x: 0, y: 0, z: 1 },
  { id: '-Z', label: 'Face -Z (Fogo / Norte)', x: 0, y: 0, z: -1 },
];

const TRIA_DENSITY = { enxofre: 0.14, mercurio: 0.28, sal: 0.46 };
const ELEM_DENSITY = {
  'fogo-ar': 0.08, ar: 0.10, fogo: 0.13, 'ar-agua': 0.16,
  eter: 0.19, agua: 0.22, 'fogo-terra': 0.28, 'terra-agua': 0.31, terra: 0.36,
};
const DOMAIN_DENSITY = {
  fluxo: 0.04, lucidez: 0.05, ruptura: 0.06, impulso: 0.07, abundancia: 0.08,
  misterio: 0.10, vinculo: 0.11, transmutacao: 0.12, soberania: 0.13, estrutura: 0.16,
};
const DOMAIN_FACE_INDEX = {
  impulso: 2, soberania: 2, estrutura: 3, misterio: 3, lucidez: 0,
  fluxo: 4, vinculo: 4, ruptura: 5, transmutacao: 1, abundancia: 0,
};

function cellMicroHash(gx, gy, gz) {
  let h = (gx * 73856093) ^ (gy * 19349663) ^ (gz * 83492791);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

export function physToNorm(x, y, z) {
  const clamp = (val) => Math.min(0.999999, Math.max(0.000001, (val + HALF_SPAN) / (HALF_SPAN * 2)));
  return { u: clamp(x), v: clamp(y), w: clamp(z) };
}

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

  const d1 = (TRIA_DENSITY[p1.tria] || 0.25) + (ELEM_DENSITY[p1.element] || 0.18);
  const d2 = (DOMAIN_DENSITY[p2.domain] || 0.08) * 0.75 + (TRIA_DENSITY[p2.tria] || 0.25) * 0.35;
  const d3 = (DOMAIN_DENSITY[p3.domain] || 0.08) * 0.50 + (ELEM_DENSITY[p3.element] || 0.18) * 0.25;
  const d4 = (DOMAIN_DENSITY[p4.domain] || 0.08) * 0.35 + (TRIA_DENSITY[p4.tria] || 0.25) * 0.15;
  const d5 = (DOMAIN_DENSITY[p5.domain] || 0.08) * 0.25 + (TRIA_DENSITY[p5.tria] || 0.25) * 0.12;
  const uniqueOffset = (micro - 0.5) * 0.04;

  const density = Math.max(0.22, Math.min(1.45, d1 + d2 + d3 + d4 + d5 + uniqueOffset));

  let faceIdx = DOMAIN_FACE_INDEX[p5.domain];
  if (faceIdx === undefined) faceIdx = Math.floor(micro * 6);
  if (layers[4].cell.category === '72 Goetia' && p5.domain === 'vinculo') faceIdx = 3;
  if (layers[4].cell.category === '72 Anjos' && p5.domain === 'estrutura') faceIdx = 2;
  if (micro > 0.72) {
    const altIdx = DOMAIN_FACE_INDEX[p4.domain];
    if (altIdx !== undefined) faceIdx = altIdx;
  }

  const face = CELL_FACES[faceIdx];
  // Empurrão mínimo do mínimo baseado no significado celular do bloco indivisível
  const nudgeForce = 0.14 + (layers[4].intensity / 100) * 0.11 + micro * 0.07;

  return {
    resolved,
    density,
    face,
    nudgeForce,
    leafProfile: p5,
  };
}

export const NODE_COUNT_OPTIONS = [6, 9, 12, 15, 18, 21, 24, 27, 30];

export function createCastSimulation(count = 6) {
  const n = Math.max(3, Math.min(30, count));

  // Embaralha os 20 vetores do dodecaedro (até 20: 100% únicos; 21..30: 2ª onda defasada com forças distintas)
  const shuffleVecs = () => {
    const arr = [...DODECAHEDRON_VECTORS];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const wave1 = shuffleVecs();
  const wave2 = shuffleVecs();
  const chosenVecs = [];
  for (let i = 0; i < n; i++) {
    chosenVecs.push(i < 20 ? wave1[i] : wave2[i - 20]);
  }

  // Forças iniciais distintas em [200, 750] (e se um vetor repetir na 2ª onda, garante ΔF₀ >= 80)
  const usedForces = new Set();
  const vecForceMap = new Map();
  const forces = [];
  for (let i = 0; i < n; i++) {
    const vid = chosenVecs[i].id;
    const prevF = vecForceMap.get(vid);
    let f;
    let tries = 0;
    do {
      f = Math.round(LAUNCH_FORCE_MIN + Math.random() * (LAUNCH_FORCE_MAX - LAUNCH_FORCE_MIN));
      tries++;
    } while (
      (usedForces.has(f) || (prevF !== undefined && Math.abs(f - prevF) < 85)) &&
      tries < 80
    );
    usedForces.add(f);
    vecForceMap.set(vid, f);
    forces.push(f);
  }

  const occupiedStart = new Set();
  const nodes = chosenVecs.map((vec, idx) => {
    const initialForce = forces[idx];
    const wave = idx < 20 ? 1 : 2;
    const launchDelay = wave === 1 ? 0 : 0.22; // 2ª onda sai 220ms depois para nunca colidir no núcleo
    const startR = wave === 1 ? 16 : 24;
    let x = vec.x * startR;
    let y = vec.y * startR;
    let z = vec.z * startR;

    // Garante exclusão celular desde o primeiro instante (1 nodo por bloco indivisível)
    let sample = sampleCellPhysics(x, y, z);
    let key = `${sample.resolved.globalCoord.x},${sample.resolved.globalCoord.y},${sample.resolved.globalCoord.z}`;
    while (occupiedStart.has(key)) {
      x += vec.x * 1.6;
      y += vec.y * 1.6;
      z += vec.z * 1.6;
      sample = sampleCellPhysics(x, y, z);
      key = `${sample.resolved.globalCoord.x},${sample.resolved.globalCoord.y},${sample.resolved.globalCoord.z}`;
    }
    occupiedStart.add(key);

    return {
      index: idx,
      wave,
      launchDelay,
      vectorId: vec.id,
      launchVec: vec,
      initialForce,
      pos: { x, y, z },
      vel: {
        x: vec.x * initialForce,
        y: vec.y * initialForce,
        z: vec.z * initialForce,
      },
      phase: 'launching',
      phaseLabel: 'Lançamento (+100%)',
      age: 0,
      maxRadius: startR,
      currentSpeed: initialForce,
      currentRadius: startR,
      forceRatio: 1.0,
      currentDensity: sample.density,
      currentFace: sample.face,
      currentNudge: sample.nudgeForce,
      currentResolved: sample.resolved,

      past: null,
      present: null,
      future: null,

      orbitLocked: false,
      radiusHistory: [],
      orbitStableSeconds: 0,
      exclusionCount: 0,

      trail: [{ x, y, z }],
      trailVersion: 0,
    };
  });

  return {
    gravity: CORE_GRAVITY,
    time: 0,
    paused: false,
    stage: 'to_past', // 'to_past' | 'at_past' | 'to_present' | 'at_present' | 'to_future' | 'at_future' | 'free'
    stagePaused: false,
    speedMultiplier: 1,
    nodes,
  };
}

/**
 * Avança manualmente do marco travado atual para o próximo estágio da tiragem:
 * at_past -> to_present -> at_present -> to_future -> at_future -> free (indefinido)
 */
export function advanceCastStage(sim) {
  if (!sim) return null;
  if (sim.stage === 'at_past') {
    sim.stage = 'to_present';
  } else if (sim.stage === 'at_present') {
    sim.stage = 'to_future';
  } else if (sim.stage === 'at_future') {
    sim.stage = 'free';
  } else {
    return sim.stage;
  }
  sim.stagePaused = false;
  sim.paused = false;
  return sim.stage;
}

// Constantes calibradas para [-900, +900]³ com G = 100 e F₀ ∈ [200, 750]
const GRAV_COUPLING = 225000;
const SOFTENING_SQ = 285 * 285;
const DENSITY_DRAG = 0.30;
const NUDGE_GAIN = 260.0;
const BOUNDARY_LIMIT = 885;
const ORBIT_DAMPING = 0.08;

/**
 * Garante a regra estrita: cada bloco indivisível (gx, gy, gz) abriga no máximo 1 nodo por vez.
 */
function enforceSingleNodePerBlock(sim) {
  const occupied = new Set();
  for (const node of sim.nodes) {
    let g = node.currentResolved.globalCoord;
    let key = `${g.x},${g.y},${g.z}`;
    if (occupied.has(key)) {
      // Desloca 1 célula livre ao longo do vetor de empurrão celular / velocidade
      const fx = node.currentFace.x || 1;
      const fy = node.currentFace.y;
      const fz = node.currentFace.z;
      let tries = 0;
      while (occupied.has(key) && tries < 12) {
        tries++;
        node.pos.x = Math.max(-BOUNDARY_LIMIT, Math.min(BOUNDARY_LIMIT, node.pos.x + (fx || (tries % 2 ? 1 : -1)) * 1.15));
        node.pos.y = Math.max(-BOUNDARY_LIMIT, Math.min(BOUNDARY_LIMIT, node.pos.y + fy * 1.15));
        node.pos.z = Math.max(-BOUNDARY_LIMIT, Math.min(BOUNDARY_LIMIT, node.pos.z + fz * 1.15));
        const resampled = sampleCellPhysics(node.pos.x, node.pos.y, node.pos.z);
        node.currentDensity = resampled.density;
        node.currentFace = resampled.face;
        node.currentNudge = resampled.nudgeForce;
        node.currentResolved = resampled.resolved;
        g = resampled.resolved.globalCoord;
        key = `${g.x},${g.y},${g.z}`;
      }
      node.exclusionCount++;
    }
    occupied.add(key);
  }
}

export function stepCastSimulation(sim, rawDt) {
  if (sim.paused) return;
  const scaledDt = Math.min(0.05, rawDt) * sim.speedMultiplier * 0.72;
  const subSteps = 3;
  const dt = scaledDt / subSteps;

  for (let s = 0; s < subSteps; s++) {
    sim.time += dt;

    for (const node of sim.nodes) {
      if (sim.time < (node.launchDelay || 0)) continue;
      node.age += dt;
      const { x, y, z } = node.pos;
      const rSq = x * x + y * y + z * z;
      const r = Math.sqrt(rSq) || 0.001;

      // 1) Consulta densidade hierárquica + vetor de empurrão celular mínimo
      const cellPhys = sampleCellPhysics(x, y, z);
      node.currentDensity = cellPhys.density;
      node.currentFace = cellPhys.face;
      node.currentNudge = cellPhys.nudgeForce;
      node.currentResolved = cellPhys.resolved;

      // 2) Atração gravitacional do Núcleo (G = 100)
      const gravMag = (sim.gravity * GRAV_COUPLING) / Math.pow(rSq + SOFTENING_SQ, 1.5);
      let ax = -x * gravMag;
      let ay = -y * gravMag;
      let az = -z * gravMag;

      // 3) Vetor de empurrão mínimo para uma das 6 faces baseado no significado celular
      const nudgeFactor = node.orbitLocked ? 0.30 : 1.0;
      const nf = cellPhys.nudgeForce * NUDGE_GAIN * nudgeFactor;
      ax += cellPhys.face.x * nf;
      ay += cellPhys.face.y * nf;
      az += cellPhys.face.z * nf;

      // 4) Integração Symplectic Euler
      node.vel.x += ax * dt;
      node.vel.y += ay * dt;
      node.vel.z += az * dt;

      // 5) Desaceleração pela densidade própria do bloco indivisível + membrana suave de borda
      if (!node.orbitLocked) {
        const edgeDist = Math.max(Math.abs(x), Math.abs(y), Math.abs(z));
        const edgeCushion = edgeDist > 805 ? Math.pow((edgeDist - 805) / 80, 2) * 2.2 : 0;
        const drag = Math.exp(-(cellPhys.density * DENSITY_DRAG + edgeCushion) * dt);
        node.vel.x *= drag;
        node.vel.y *= drag;
        node.vel.z *= drag;
        // Se muito próximo da fronteira externa, reforça retorno suave em direção ao núcleo
        if (edgeDist > 835) {
          const pushIn = ((edgeDist - 835) / 50) * 180 * dt;
          node.vel.x -= (x / r) * pushIn;
          node.vel.y -= (y / r) * pushIn;
          node.vel.z -= (z / r) * pushIn;
        }
      } else {
        const vx = node.vel.x, vy = node.vel.y, vz = node.vel.z;
        const ux = x / r, uy = y / r, uz = z / r;
        const vRad = vx * ux + vy * uy + vz * uz;
        let tx = vx - vRad * ux;
        let ty = vy - vRad * uy;
        let tz = vz - vRad * uz;
        const tMag = Math.hypot(tx, ty, tz) || 0.001;
        const vCirc = Math.sqrt(Math.max(40, (sim.gravity * GRAV_COUPLING * rSq) / Math.pow(rSq + SOFTENING_SQ, 1.5)));
        const targetT = tMag + (vCirc - tMag) * (ORBIT_DAMPING * 14 * dt);
        const dampedRad = vRad * Math.exp(-1.5 * dt);
        node.vel.x = (tx / tMag) * targetT + dampedRad * ux;
        node.vel.y = (ty / tMag) * targetT + dampedRad * uy;
        node.vel.z = (tz / tMag) * targetT + dampedRad * uz;
      }

      node.pos.x += node.vel.x * dt;
      node.pos.y += node.vel.y * dt;
      node.pos.z += node.vel.z * dt;

      // 6) Fronteira interna do Supercubo [-885, +885]³
      for (const axis of ['x', 'y', 'z']) {
        if (node.pos[axis] > BOUNDARY_LIMIT) {
          node.pos[axis] = BOUNDARY_LIMIT;
          node.vel[axis] = -Math.abs(node.vel[axis]) * 0.42;
        } else if (node.pos[axis] < -BOUNDARY_LIMIT) {
          node.pos[axis] = -BOUNDARY_LIMIT;
          node.vel[axis] = Math.abs(node.vel[axis]) * 0.42;
        }
      }

      // Reamostra bloco final pós-movimento
      const postPhys = sampleCellPhysics(node.pos.x, node.pos.y, node.pos.z);
      node.currentDensity = postPhys.density;
      node.currentFace = postPhys.face;
      node.currentNudge = postPhys.nudgeForce;
      node.currentResolved = postPhys.resolved;
    }

    // 7) Exclusão estrita: máximo 1 nodo por bloco indivisível simultaneamente
    enforceSingleNodePerBlock(sim);

    // 8) Avaliação dos 3 Marcos Temporais de Leitura (+50%, 0%, -50% ou Órbita Estável)
    for (const node of sim.nodes) {
      if (sim.time < (node.launchDelay || 0)) continue;
      const newR = Math.hypot(node.pos.x, node.pos.y, node.pos.z);
      const speed = Math.hypot(node.vel.x, node.vel.y, node.vel.z);
      node.currentRadius = newR;
      node.currentSpeed = speed;
      if (newR > node.maxRadius) node.maxRadius = newR;

      // Projeção da velocidade atual sobre o vetor original de lançamento (fração de F₀)
      const projVel =
        node.vel.x * node.launchVec.x +
        node.vel.y * node.launchVec.y +
        node.vel.z * node.launchVec.z;
      const ratio = projVel / node.initialForce;
      node.forceRatio = ratio;

      // MARCO 1 — PASSADO / CAUSA / ORIGEM: exatamente metade (+50%) da força original
      if (!node.past && ratio <= 0.50) {
        node.past = {
          pos: { ...node.pos },
          resolved: node.currentResolved,
          time: node.age,
          speed,
          radius: newR,
          density: node.currentDensity,
          forceRatio: ratio,
        };
      }

      // MARCO 2 — PRESENTE / ATUAL: perde toda a força original de lançamento (0%)
      if (!node.present && ratio <= 0.0) {
        node.present = {
          pos: { ...node.pos },
          resolved: node.currentResolved,
          time: node.age,
          speed,
          radius: newR,
          density: node.currentDensity,
          forceRatio: ratio,
        };

        // Momento tangencial orgânico derivado do empurrão celular acumulado:
        // Se F₀ for baixo/médio e pouco desviado, pode cair forte rumo a -50%;
        // se desviou o suficiente pelas faces celulares, entra em deriva curva e órbita!
        const ux = node.pos.x / (newR || 1);
        const uy = node.pos.y / (newR || 1);
        const uz = node.pos.z / (newR || 1);
        const vRad = node.vel.x * ux + node.vel.y * uy + node.vel.z * uz;
        const tx = node.vel.x - vRad * ux;
        const ty = node.vel.y - vRad * uy;
        const tz = node.vel.z - vRad * uz;
        const tMag = Math.hypot(tx, ty, tz);

        // Nodos que viajaram longe acumulam maior desvio tangencial celular -> órbita estável;
        // nodos mais internos / pouco desviados podem cair direto sob G=100 atingindo -50% F₀!
        if (newR > 420 && tMag < 120) {
          let cx = uy * node.currentFace.z - uz * node.currentFace.y;
          let cy = uz * node.currentFace.x - ux * node.currentFace.z;
          let cz = ux * node.currentFace.y - uy * node.currentFace.x;
          const cLen = Math.hypot(cx, cy, cz) || 1;
          const nudgeLift = Math.min(130, (newR - 360) * 0.24);
          node.vel.x += (cx / cLen) * nudgeLift;
          node.vel.y += (cy / cLen) * nudgeLift;
          node.vel.z += (cz / cLen) * nudgeLift;
        }
      }

      // MARCO 3 — FUTURO / CONSEQUÊNCIA: -50% da força original OU Órbita Estável (padrão fixo)
      if (node.present && !node.future) {
        const sincePresent = node.age - node.present.time;

        // Gatilho A: Retorno gravitacional atingiu -50% da força original!
        if (ratio <= -0.50) {
          node.future = {
            pos: { ...node.pos },
            resolved: node.currentResolved,
            time: node.age,
            speed,
            radius: newR,
            density: node.currentDensity,
            forceRatio: ratio,
            trigger: 'neg50',
            triggerLabel: 'Retorno -50% F₀',
          };
          // Após atingir -50%, permite entrar em órbita suave para continuar visível no espaço 3D
          node.orbitLocked = true;
        } else {
          // Monitora estabilidade orbital (variação radial padronizada / loop previsível)
          if (sincePresent > 1.2) {
            node.radiusHistory.push(newR);
            if (node.radiusHistory.length > 45) node.radiusHistory.shift();

            if (node.radiusHistory.length >= 36) {
              let minR = Infinity, maxR = -Infinity;
              for (const rv of node.radiusHistory) {
                if (rv < minR) minR = rv;
                if (rv > maxR) maxR = rv;
              }
              const relSpread = (maxR - minR) / Math.max(120, newR);
              // Se a variação radial se estabilizou em padrão previsível ou passou tempo suficiente em deriva estável
              if (relSpread < 0.22 || sincePresent >= 3.4) {
                node.orbitLocked = true;
                node.orbitStableSeconds += dt;
              }
            }
          }

          // Gatilho B: Órbita Estável confirmada (padrão fixo permanente / loop previsível)!
          if (node.orbitLocked && node.orbitStableSeconds >= 0.45) {
            node.future = {
              pos: { ...node.pos },
              resolved: node.currentResolved,
              time: node.age,
              speed,
              radius: newR,
              density: node.currentDensity,
              forceRatio: ratio,
              trigger: 'stable_orbit',
              triggerLabel: 'Órbita Estável (Loop)',
            };
          }
        }
      } else if (node.future && !node.orbitLocked) {
        node.orbitLocked = true;
      }

      // Atualiza rótulo legível da fase atual
      if (!node.past) {
        node.phase = 'launching';
        node.phaseLabel = `Lançamento (${Math.round(ratio * 100)}%)`;
      } else if (!node.present) {
        node.phase = 'decelerating';
        node.phaseLabel = `Desaceleração (${Math.round(ratio * 100)}%)`;
      } else if (!node.future) {
        node.phase = 'drifting';
        node.phaseLabel = `Deriva (${Math.round(ratio * 100)}%)`;
      } else {
        node.phase = 'orbiting';
        node.phaseLabel = node.future.trigger === 'neg50' ? 'Futuro -50% · Órbita' : 'Órbita Estável';
      }
    }

    // 9) Trava automática quando TODOS os nodos marcam o ponto temporal do estágio atual
    if (sim.stage === 'to_past' && sim.nodes.every(n => n.past !== null)) {
      sim.stage = 'at_past';
      sim.paused = true;
      sim.stagePaused = true;
      break;
    }
    if (sim.stage === 'to_present' && sim.nodes.every(n => n.present !== null)) {
      sim.stage = 'at_present';
      sim.paused = true;
      sim.stagePaused = true;
      break;
    }
    if (sim.stage === 'to_future' && sim.nodes.every(n => n.future !== null)) {
      sim.stage = 'at_future';
      sim.paused = true;
      sim.stagePaused = true;
      break;
    }
  }

  // Registra pontos do rastro 3D
  for (const node of sim.nodes) {
    const last = node.trail[node.trail.length - 1];
    const moveDist = Math.hypot(node.pos.x - last.x, node.pos.y - last.y, node.pos.z - last.z);
    if (moveDist >= 10) {
      node.trail.push({ x: node.pos.x, y: node.pos.y, z: node.pos.z });
      if (node.trail.length > 200) node.trail.shift();
      node.trailVersion++;
    }
  }
}

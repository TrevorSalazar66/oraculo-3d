// Motor Físico do Modo Tiragem — Supercubo 1.800 × 1.800 × 1.800 (Gravidade Multi-Foco N-Corpos)
// Regras fundamentais:
// 1) Núcleo Gravitacional central (0,0,0) com G aleatório em [50, 75] a cada tiragem (ponto de lançamento)
// 2) 26 Focos Gravitacionais Estáticos no centro de cada um dos outros 26 blocos de B1 com G = 35
//    (não ocupam células — apenas exercem atração local em cada território)
// 3) 3 Focos Gravitacionais Errantes com G = 10 movendo-se em padrões orbitais geométricos aleatórios
//    (não ocupam células — geram perturbação dinâmica contínua no espaço 3D)
// 4) Dodecaedro regular invisível dentro do núcleo (20 vetores), rotacionado aleatoriamente em SO(3) via CSPRNG
// 5) Força inicial aleatória e única por nodo (CSPRNG), vetor único por nodo na 1ª onda
// 6) Cada bloco indivisível possui densidade própria (B1→B5) + empurrão mínimo para 1 das 6 faces
// 7) Exclusão estrita: cada bloco indivisível abriga no máximo 1 nodo simultaneamente
// 8) 3 Marcos Temporais: Passado (+50% F₀), Presente (0% F₀), Futuro (-50% F₀ ou Órbita Estável)

import { resolveNormalizedPoint } from '../data/index.js';
import { getSemanticProfile } from './semantics.js';

export const CORE_GRAVITY_MIN = 50;
export const CORE_GRAVITY_MAX = 75;
export const CORE_GRAVITY = 62; // valor nominal médio; cada tiragem sorteia sim.gravity ∈ [50, 75]
export const B1_FOCUS_GRAVITY = 35;
export const WANDER_FOCUS_GRAVITY = 10;
export const LAUNCH_FORCE_MIN = 350;
export const LAUNCH_FORCE_MAX = 920;
export const HALF_SPAN = 900; // [-900, +900]³ => 1.800 células por aresta

/**
 * Gerador criptográfico de alta entropia (Web Crypto / Node Crypto CSPRNG).
 * Substitui Math.random() para garantir 32 bits de entropia real do SO em cada sorteio da tiragem.
 */
export function cryptoRandom() {
  const c = globalThis.crypto;
  if (c && typeof c.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    c.getRandomValues(buf);
    return buf[0] / 4294967296;
  }
  return Math.random();
}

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

// 26 Focos Gravitacionais Estáticos no centro exato de cada macro-bloco externo de B1
// (coordenadas {-600, 0, +600}³ exceto (0,0,0), que já é o Núcleo Central)
export const B1_STATIC_FOCI = (() => {
  const coords = [-600, 0, 600];
  const foci = [];
  let id = 1;
  for (const x of coords) {
    for (const y of coords) {
      for (const z of coords) {
        if (x === 0 && y === 0 && z === 0) continue;
        const u = (x + HALF_SPAN) / (HALF_SPAN * 2);
        const v = (y + HALF_SPAN) / (HALF_SPAN * 2);
        const w = (z + HALF_SPAN) / (HALF_SPAN * 2);
        const b1Cell = resolveNormalizedPoint(u, v, w).layers[0].cell;
        foci.push({
          id: id++,
          x,
          y,
          z,
          gravity: B1_FOCUS_GRAVITY,
          sectorName: b1Cell.shortName || b1Cell.name,
          sectorFullName: b1Cell.name,
          label: `Foco B1 · ${b1Cell.shortName || b1Cell.name} (G=${B1_FOCUS_GRAVITY})`,
        });
      }
    }
  }
  return Object.freeze(foci);
})();

// Rotação uniforme aleatória em SO(3) (Shoemake) via CSPRNG
function randomUnitQuaternion() {
  const u1 = cryptoRandom();
  const u2 = cryptoRandom() * Math.PI * 2;
  const u3 = cryptoRandom() * Math.PI * 2;
  const s1 = Math.sqrt(1 - u1);
  const s2 = Math.sqrt(u1);
  return {
    x: s1 * Math.sin(u2),
    y: s1 * Math.cos(u2),
    z: s2 * Math.sin(u3),
    w: s2 * Math.cos(u3),
  };
}

function rotateVecByQuat(v, q) {
  const tx = 2 * (q.y * v.z - q.z * v.y);
  const ty = 2 * (q.z * v.x - q.x * v.z);
  const tz = 2 * (q.x * v.y - q.y * v.x);
  return {
    id: v.id,
    x: v.x + q.w * tx + (q.y * tz - q.z * ty),
    y: v.y + q.w * ty + (q.z * tx - q.x * tz),
    z: v.z + q.w * tz + (q.x * ty - q.y * tx),
  };
}

// Cria 3 Focos Gravitacionais Errantes (G = 10) com padrões orbitais geométricos aleatórios em 3D
const WANDER_PATTERNS = ['lissajous', 'torus_knot', 'spirograph'];
const WANDER_COLORS = ['#fb7185', '#2dd4bf', '#facc15'];
const HARMONIC_TRIPLES = [
  [1, 2, 3], [2, 3, 5], [1, 3, 2], [3, 2, 4], [2, 5, 3], [1, 4, 3],
];

export function evaluateWandererPosition(w, t) {
  const a = w.phase + t * w.omega;
  let lx = 0;
  let ly = 0;
  let lz = 0;

  if (w.pattern === 'lissajous') {
    lx = w.rx * Math.sin(w.fx * a + w.px);
    ly = w.ry * Math.sin(w.fy * a + w.py);
    lz = w.rz * Math.cos(w.fz * a + w.pz);
  } else if (w.pattern === 'torus_knot') {
    const rTube = w.rx * 0.68 + w.ry * 0.32 * Math.cos(w.fy * a);
    lx = rTube * Math.cos(w.fx * a);
    ly = w.rz * 0.62 * Math.sin(w.fy * a + w.py);
    lz = rTube * Math.sin(w.fx * a);
  } else {
    // Espirógrafo 3D (epicicloide espacial)
    const r1 = w.rx * 0.66;
    const r2 = w.ry * 0.34;
    lx = r1 * Math.cos(a) + r2 * Math.cos(w.fy * a + w.px);
    ly = w.rz * 0.72 * Math.sin(w.fz * a + w.py);
    lz = r1 * Math.sin(a) - r2 * Math.sin(w.fy * a + w.pz);
  }

  const rot = rotateVecByQuat({ x: lx, y: ly, z: lz }, w.quat);
  const clamp = (v) => Math.max(-820, Math.min(820, v));
  return { x: clamp(rot.x), y: clamp(rot.y), z: clamp(rot.z) };
}

function createWanderingFoci() {
  const out = [];
  for (let i = 0; i < 3; i++) {
    const pattern = WANDER_PATTERNS[Math.floor(cryptoRandom() * WANDER_PATTERNS.length)];
    const triple = HARMONIC_TRIPLES[Math.floor(cryptoRandom() * HARMONIC_TRIPLES.length)];
    const w = {
      id: i + 1,
      gravity: WANDER_FOCUS_GRAVITY,
      pattern,
      color: WANDER_COLORS[i],
      quat: randomUnitQuaternion(),
      rx: 340 + cryptoRandom() * 380,
      ry: 320 + cryptoRandom() * 380,
      rz: 320 + cryptoRandom() * 380,
      fx: triple[0],
      fy: triple[1],
      fz: triple[2],
      px: cryptoRandom() * Math.PI * 2,
      py: cryptoRandom() * Math.PI * 2,
      pz: cryptoRandom() * Math.PI * 2,
      phase: cryptoRandom() * Math.PI * 2,
      omega: (0.34 + cryptoRandom() * 0.42) * (cryptoRandom() < 0.5 ? 1 : -1),
      pos: { x: 0, y: 0, z: 0 },
      orbitPreview: [],
    };
    w.pos = evaluateWandererPosition(w, 0);
    // Amostra a curva orbital fechada para visualização opcional na cena 3D
    const steps = 96;
    const period = (Math.PI * 2) / Math.abs(w.omega);
    for (let s = 0; s <= steps; s++) {
      w.orbitPreview.push(evaluateWandererPosition(w, (s / steps) * period));
    }
    out.push(w);
  }
  return out;
}

export const CELL_FACES = [
  { id: '+X', label: 'Face +X (Ar / Leste)', x: 1, y: 0, z: 0 },
  { id: '-X', label: 'Face -X (Terra·Forja / Oeste)', x: -1, y: 0, z: 0 },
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

// Mapeamento semântico equilibrado das 6 faces do bloco indivisível (sem viés de eixo)
// 0:+X (Ar), 1:-X (Terra/Forja), 2:+Y (Enxofre/Topo), 3:-Y (Sal/Base), 4:+Z (Água), 5:-Z (Fogo)
function resolveSemanticFaceIndex(p5, p4, micro) {
  if (p5.element === 'fogo' || p5.element === 'fogo-ar') {
    return p5.tria === 'enxofre' && (p5.domain === 'soberania' || p5.domain === 'abundancia') ? 2 : 5;
  }
  if (p5.element === 'ar' || p5.element === 'ar-agua') {
    return p5.domain === 'misterio' ? 4 : 0;
  }
  if (p5.element === 'agua') {
    return p5.tria === 'sal' && p5.domain === 'estrutura' ? 3 : 4;
  }
  if (p5.element === 'terra' || p5.element === 'fogo-terra' || p5.element === 'terra-agua') {
    return p5.tria === 'sal' && (p5.domain === 'estrutura' || p5.domain === 'misterio') ? 3 : 1;
  }
  if (p5.tria === 'enxofre') return 2;
  if (p5.tria === 'sal') return 3;
  if (p4.element === 'fogo') return 5;
  if (p4.element === 'terra') return 1;
  if (p4.element === 'ar') return 0;
  if (p4.element === 'agua') return 4;
  return Math.floor(micro * 6) % 6;
}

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

  let faceIdx = resolveSemanticFaceIndex(p5, p4, micro);
  if (micro > 0.68) {
    if (p5.tria === 'enxofre') faceIdx = 2;
    else if (p5.tria === 'sal') faceIdx = 3;
    else faceIdx = resolveSemanticFaceIndex(p4, p5, micro);
  } else if (micro < 0.22 && (faceIdx === 2 || faceIdx === 3)) {
    if (p4.element.includes('fogo')) faceIdx = 5;
    else if (p4.element.includes('terra')) faceIdx = 1;
    else if (p4.element.includes('ar')) faceIdx = 0;
    else if (p4.element.includes('agua')) faceIdx = 4;
  }

  const face = CELL_FACES[faceIdx];
  // Empurrão mínimo do mínimo baseado no significado celular do bloco indivisível (0.05..0.15)
  const nudgeForce = 0.05 + (layers[4].intensity / 100) * 0.06 + micro * 0.04;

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

  // Sorteia a força gravitacional do Núcleo Central em [50, 75] via CSPRNG para esta tiragem
  const coreGravity = Math.round(
    CORE_GRAVITY_MIN + cryptoRandom() * (CORE_GRAVITY_MAX - CORE_GRAVITY_MIN)
  );

  // Gira o dodecaedro regular em uma orientação 3D aleatória (SO(3) via CSPRNG) a cada tiragem
  const dodecaQuat = randomUnitQuaternion();
  const rotatedDodeca = DODECAHEDRON_VECTORS.map((v) => rotateVecByQuat(v, dodecaQuat));
  const wanderingFoci = createWanderingFoci();

  // Embaralha os 20 vetores do dodecaedro rotacionado via CSPRNG
  const shuffleVecs = () => {
    const arr = [...rotatedDodeca];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(cryptoRandom() * (i + 1));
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

  // Forças iniciais distintas em [380, 860] via CSPRNG (se um vetor repetir na 2ª onda, ΔF₀ >= 85)
  const usedForces = new Set();
  const vecForceMap = new Map();
  const forces = [];
  for (let i = 0; i < n; i++) {
    const vid = chosenVecs[i].id;
    const prevF = vecForceMap.get(vid);
    let f;
    let tries = 0;
    do {
      f = Math.round(LAUNCH_FORCE_MIN + cryptoRandom() * (LAUNCH_FORCE_MAX - LAUNCH_FORCE_MIN));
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
    const launchDelay = wave === 1 ? 0 : 0.22;
    const startR = wave === 1 ? 16 : 24;
    let x = vec.x * startR;
    let y = vec.y * startR;
    let z = vec.z * startR;

    // Exclusão celular desde o primeiro instante (1 nodo por bloco indivisível)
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
      currentFocus: {
        kind: 'core',
        id: 0,
        label: `Núcleo Central (G=${coreGravity})`,
        gravity: coreGravity,
        distance: Math.round(startR),
        pullShare: 1,
      },
      wandererPeak: null,

      past: null,
      present: null,
      future: null,

      orbitLocked: false,
      posHistory: [],
      orbitStableSeconds: 0,
      exclusionCount: 0,

      trail: [{ x, y, z }],
      trailVersion: 0,
    };
  });

  return {
    gravity: coreGravity,
    b1Foci: B1_STATIC_FOCI,
    wanderingFoci,
    dodecaQuat,
    dodecaVectors: rotatedDodeca,
    rngSource:
      globalThis.crypto && typeof globalThis.crypto.getRandomValues === 'function'
        ? 'CSPRNG (crypto.getRandomValues)'
        : 'Math.random',
    time: 0,
    paused: false,
    stage: 'to_past', // 'to_past' | 'at_past' | 'to_present' | 'at_present' | 'to_future' | 'at_future' | 'free'
    stagePaused: false,
    speedMultiplier: 1,
    nodes,
  };
}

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

// Constantes físicas calibradas para Gravidade Multi-Foco no Supercubo [-900, +900]³:
// - Núcleo Central (0,0,0): G = 100
// - 26 Centros Estáticos de B1 ({-600,0,+600}³): G = 35 (capturam e curvam nodos fora do Núcleo!)
// - 3 Focos Errantes em órbitas geométricas aleatórias: G = 10
// - Empurrão celular mínimo (NUDGE_GAIN = 58 => ~3..8 u/s²)
const CORE_COUPLING = 250000;
const CORE_SOFT_SQ = 260 * 260;
const B1_COUPLING = 230000;
const B1_SOFT_SQ = 175 * 175;
const WANDER_COUPLING = 260000;
const WANDER_SOFT_SQ = 145 * 145;
const DENSITY_DRAG = 0.22;
const NUDGE_GAIN = 58.0;
const BOUNDARY_LIMIT = 885;

function enforceSingleNodePerBlock(sim) {
  const occupied = new Set();
  for (const node of sim.nodes) {
    let g = node.currentResolved.globalCoord;
    let key = `${g.x},${g.y},${g.z}`;
    if (occupied.has(key)) {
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

    // Atualiza posição dos 3 Focos Gravitacionais Errantes (G = 10) em suas órbitas geométricas
    for (const w of sim.wanderingFoci) {
      w.pos = evaluateWandererPosition(w, sim.time);
    }

    for (const node of sim.nodes) {
      if (sim.time < (node.launchDelay || 0)) continue;
      node.age += dt;
      const { x, y, z } = node.pos;
      const rSq = x * x + y * y + z * z;
      const r = Math.sqrt(rSq) || 0.001;

      // 1) Densidade hierárquica + vetor de empurrão celular mínimo
      const cellPhys = sampleCellPhysics(x, y, z);
      node.currentDensity = cellPhys.density;
      node.currentFace = cellPhys.face;
      node.currentNudge = cellPhys.nudgeForce;
      node.currentResolved = cellPhys.resolved;

      // 2A) Atração gravitacional do Núcleo Central (0,0,0 · G ∈ [50, 75])
      const coreMag = (sim.gravity * CORE_COUPLING) / Math.pow(rSq + CORE_SOFT_SQ, 1.5);
      let ax = -x * coreMag;
      let ay = -y * coreMag;
      let az = -z * coreMag;
      const coreAccel = r * coreMag;
      let totalGravAccel = coreAccel;
      let bestFocus = {
        kind: 'core',
        id: 0,
        label: `Núcleo Central (G=${sim.gravity})`,
        gravity: sim.gravity,
        distance: Math.round(r),
        accel: coreAccel,
      };

      // 2B) Atração dos 26 Focos Gravitacionais Estáticos nos centros de B1 (G = 35, sem ocupar célula)
      for (let i = 0; i < B1_STATIC_FOCI.length; i++) {
        const f = B1_STATIC_FOCI[i];
        const dx = f.x - x;
        const dy = f.y - y;
        const dz = f.z - z;
        const dSq = dx * dx + dy * dy + dz * dz;
        const mag = (f.gravity * B1_COUPLING) / Math.pow(dSq + B1_SOFT_SQ, 1.5);
        ax += dx * mag;
        ay += dy * mag;
        az += dz * mag;
        const d = Math.sqrt(dSq);
        const fAccel = d * mag;
        totalGravAccel += fAccel;
        if (fAccel > bestFocus.accel) {
          bestFocus = {
            kind: 'b1',
            id: f.id,
            sectorName: f.sectorName,
            label: f.label,
            gravity: f.gravity,
            distance: Math.round(d),
            accel: fAccel,
          };
        }
      }

      // 2C) Atração dos 3 Focos Gravitacionais Errantes (G = 10, sem ocupar célula)
      let bestWanderThisStep = null;
      for (let i = 0; i < sim.wanderingFoci.length; i++) {
        const w = sim.wanderingFoci[i];
        const dx = w.pos.x - x;
        const dy = w.pos.y - y;
        const dz = w.pos.z - z;
        const dSq = dx * dx + dy * dy + dz * dz;
        const mag = (w.gravity * WANDER_COUPLING) / Math.pow(dSq + WANDER_SOFT_SQ, 1.5);
        ax += dx * mag;
        ay += dy * mag;
        az += dz * mag;
        const d = Math.sqrt(dSq);
        const wAccel = d * mag;
        totalGravAccel += wAccel;
        if (!bestWanderThisStep || wAccel > bestWanderThisStep.accel) {
          bestWanderThisStep = {
            id: w.id,
            pattern: w.pattern,
            label: `Errante #${w.id} (${w.pattern}, G=${w.gravity})`,
            gravity: w.gravity,
            distance: Math.round(d),
            accel: wAccel,
          };
        }
        if (wAccel > bestFocus.accel) {
          bestFocus = {
            kind: 'wanderer',
            id: w.id,
            pattern: w.pattern,
            label: `Errante #${w.id} (${w.pattern}, G=${w.gravity})`,
            gravity: w.gravity,
            distance: Math.round(d),
            accel: wAccel,
          };
        }
      }

      const denomGrav = totalGravAccel || 1;
      node.currentFocus = {
        kind: bestFocus.kind,
        id: bestFocus.id,
        sectorName: bestFocus.sectorName || null,
        pattern: bestFocus.pattern || null,
        label: bestFocus.label,
        gravity: bestFocus.gravity,
        distance: bestFocus.distance,
        pullShare: Number((bestFocus.accel / denomGrav).toFixed(2)),
      };
      if (bestWanderThisStep) {
        const wShare = Number((bestWanderThisStep.accel / denomGrav).toFixed(2));
        if (
          !node.wandererPeak ||
          wShare > node.wandererPeak.maxShare ||
          (wShare === node.wandererPeak.maxShare && bestWanderThisStep.distance < node.wandererPeak.minDist)
        ) {
          node.wandererPeak = {
            id: bestWanderThisStep.id,
            pattern: bestWanderThisStep.pattern,
            label: bestWanderThisStep.label,
            maxShare: wShare,
            minDist: bestWanderThisStep.distance,
            time: Number(node.age.toFixed(2)),
          };
        }
      }

      // 3) Vetor de empurrão mínimo para uma das 6 faces baseado no significado celular
      const nf = cellPhys.nudgeForce * NUDGE_GAIN * (node.orbitLocked ? 0.5 : 1.0);
      ax += cellPhys.face.x * nf;
      ay += cellPhys.face.y * nf;
      az += cellPhys.face.z * nf;

      // 4) Integração Symplectic Euler
      node.vel.x += ax * dt;
      node.vel.y += ay * dt;
      node.vel.z += az * dt;

      // 5) Desaceleração pela densidade própria do bloco + membrana suave na borda do supercubo
      const edgeDist = Math.max(Math.abs(x), Math.abs(y), Math.abs(z));
      const edgeCushion = edgeDist > 805 ? Math.pow((edgeDist - 805) / 80, 2) * 2.0 : 0;
      const dragRate = node.orbitLocked ? 0.08 : cellPhys.density * DENSITY_DRAG + edgeCushion;
      const drag = Math.exp(-dragRate * dt);
      node.vel.x *= drag;
      node.vel.y *= drag;
      node.vel.z *= drag;

      if (edgeDist > 835) {
        const pushIn = ((edgeDist - 835) / 50) * 160 * dt;
        node.vel.x -= (x / r) * pushIn;
        node.vel.y -= (y / r) * pushIn;
        node.vel.z -= (z / r) * pushIn;
      }

      // Limite suave de velocidade máxima para evitar slingshots numéricos extremos
      const spNow = Math.hypot(node.vel.x, node.vel.y, node.vel.z);
      if (spNow > 1050) {
        const k = 1050 / spNow;
        node.vel.x *= k;
        node.vel.y *= k;
        node.vel.z *= k;
      }

      node.pos.x += node.vel.x * dt;
      node.pos.y += node.vel.y * dt;
      node.pos.z += node.vel.z * dt;

      // 6) Fronteira interna do Supercubo [-885, +885]³
      for (const axis of ['x', 'y', 'z']) {
        if (node.pos[axis] > BOUNDARY_LIMIT) {
          node.pos[axis] = BOUNDARY_LIMIT;
          node.vel[axis] = -Math.abs(node.vel[axis]) * 0.48;
        } else if (node.pos[axis] < -BOUNDARY_LIMIT) {
          node.pos[axis] = -BOUNDARY_LIMIT;
          node.vel[axis] = Math.abs(node.vel[axis]) * 0.48;
        }
      }

      const postPhys = sampleCellPhysics(node.pos.x, node.pos.y, node.pos.z);
      node.currentDensity = postPhys.density;
      node.currentFace = postPhys.face;
      node.currentNudge = postPhys.nudgeForce;
      node.currentResolved = postPhys.resolved;
    }

    // 7) Exclusão estrita: máximo 1 nodo por bloco indivisível simultaneamente
    enforceSingleNodePerBlock(sim);

    // 8) Avaliação dos 3 Marcos Temporais (+50%, 0%, -50% ou Órbita Estável em torno de qualquer foco)
    for (const node of sim.nodes) {
      if (sim.time < (node.launchDelay || 0)) continue;
      const newR = Math.hypot(node.pos.x, node.pos.y, node.pos.z);
      const speed = Math.hypot(node.vel.x, node.vel.y, node.vel.z);
      node.currentRadius = newR;
      node.currentSpeed = speed;
      if (newR > node.maxRadius) node.maxRadius = newR;

      const projVel =
        node.vel.x * node.launchVec.x +
        node.vel.y * node.launchVec.y +
        node.vel.z * node.launchVec.z;
      const ratio = projVel / node.initialForce;
      node.forceRatio = ratio;

      // MARCO 1 — PASSADO (+50% F₀)
      if (!node.past && ratio <= 0.50) {
        node.past = {
          pos: { ...node.pos },
          resolved: node.currentResolved,
          time: node.age,
          speed,
          radius: newR,
          density: node.currentDensity,
          forceRatio: ratio,
          dominantFocus: { ...node.currentFocus },
        };
      }

      // MARCO 2 — PRESENTE (0% F₀)
      if (!node.present && ratio <= 0.0) {
        node.present = {
          pos: { ...node.pos },
          resolved: node.currentResolved,
          time: node.age,
          speed,
          radius: newR,
          density: node.currentDensity,
          forceRatio: ratio,
          dominantFocus: { ...node.currentFocus },
        };
      }

      // MARCO 3 — FUTURO (-50% F₀ OU Órbita Estável local/multi-foco)
      if (node.present && !node.future) {
        const sincePresent = node.age - node.present.time;

        if (ratio <= -0.50) {
          node.future = {
            pos: { ...node.pos },
            resolved: node.currentResolved,
            time: node.age,
            speed,
            radius: newR,
            density: node.currentDensity,
            forceRatio: ratio,
            dominantFocus: { ...node.currentFocus },
            trigger: 'neg50',
            triggerLabel: 'Retorno -50% F₀',
          };
          node.orbitLocked = true;
        } else {
          // Detecta órbita/captura estável em torno de QUALQUER foco (Núcleo ou qualquer um dos 26 B1!)
          if (sincePresent > 0.9) {
            node.posHistory.push({ x: node.pos.x, y: node.pos.y, z: node.pos.z });
            if (node.posHistory.length > 42) node.posHistory.shift();

            if (node.posHistory.length >= 30) {
              // Calcula o centroide local da oscilação/órbita e verifica se o nodo orbita ou estabilizou ali
              let cx = 0, cy = 0, cz = 0;
              for (const p of node.posHistory) {
                cx += p.x;
                cy += p.y;
                cz += p.z;
              }
              const inv = 1 / node.posHistory.length;
              cx *= inv; cy *= inv; cz *= inv;

              let minD = Infinity, maxD = -Infinity;
              for (const p of node.posHistory) {
                const d = Math.hypot(p.x - cx, p.y - cy, p.z - cz);
                if (d < minD) minD = d;
                if (d > maxD) maxD = d;
              }
              const avgD = (minD + maxD) * 0.5;
              const relSpread = (maxD - minD) / Math.max(85, avgD);
              const isLocalOrbit = (relSpread < 0.34 && avgD < 420) || (speed < 95 && sincePresent > 1.8);

              if (isLocalOrbit || sincePresent >= 4.2) {
                node.orbitLocked = true;
                node.orbitStableSeconds += dt;
              }
            }
          }

          if (node.orbitLocked && node.orbitStableSeconds >= 0.42) {
            const focusShort =
              node.currentFocus.kind === 'b1'
                ? `B1 ${node.currentFocus.sectorName}`
                : node.currentFocus.kind === 'wanderer'
                  ? `Errante #${node.currentFocus.id}`
                  : 'Núcleo';
            node.future = {
              pos: { ...node.pos },
              resolved: node.currentResolved,
              time: node.age,
              speed,
              radius: newR,
              density: node.currentDensity,
              forceRatio: ratio,
              dominantFocus: { ...node.currentFocus },
              trigger: 'stable_orbit',
              triggerLabel: `Órbita Estável (${focusShort})`,
            };
          }
        }
      } else if (node.future && !node.orbitLocked) {
        node.orbitLocked = true;
      }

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
        node.phaseLabel = node.future.trigger === 'neg50' ? 'Futuro -50% · Deriva' : 'Órbita Estável';
      }
    }

    // 9) Trava automática nos 3 atos temporais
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

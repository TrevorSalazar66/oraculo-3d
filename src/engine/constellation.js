// Motor de Constelações Emergentes — Passo a Passo por Alcance Celular + 6 Faces Cúbicas + Interação Relacional
// - Cada nodo recebe um raio de alcance próprio (em células do supercubo 1.800³) derivado do
//   significado do caminho hierárquico B1 → B2 → B3 → B4 → B5.
// - Cada bloco indivisível possui exatamente 6 faces (+X, -X, +Y, -Y, +Z, -Z): um nodo pode se
//   conectar a até 6 outros nodos (no máximo 1 vizinho por face) dentro do seu alcance.
// - Cada elo recebe interação direcional (A → B e B → A: Potencializa, Restringe, Equilibra, Modifica),
//   e cada nodo recebe seu Campo Composto das 6 Faces (somando todos os pares que incidem sobre ele).

import { getSemanticProfile } from './semantics.js';
import { computeVectorAspect } from './aspects.js';
import {
  FACE_META,
  computeNodeConstellationField,
  evaluatePairInteraction,
  rankFacesBetween,
  summarizeConstellationDynamics,
} from './interactions.js';

export const CONSTELLATION_COLORS = [
  '#38bdf8', '#f472b6', '#fbbf24', '#34d399', '#c084fc',
  '#fb923c', '#2dd4bf', '#a3e635', '#f87171', '#818cf8',
];

const ELEM_REACH = {
  'fogo-ar': 530,   // Raio/Plasma: alta propagação nas bordas
  ar: 510,          // Ar: comunicação e conexão ampla
  'ar-agua': 465,   // Névoa: permeabilidade difusa
  fogo: 440,        // Fogo: irradiação direcionada
  agua: 420,        // Água: vínculo fluido
  'fogo-terra': 375,// Magma: denso e localizado
  'terra-agua': 355,// Gelo/Lama: preservação contida
  terra: 325,       // Terra: ancorado e de curto alcance
  eter: 250,        // Núcleo/Éter: alta gravidade local (conexões íntimas e curtas)
};

const TRIA_REACH_MULT = {
  mercurio: 1.12, // Ponte/mediação amplia alcance de conexão
  enxofre: 1.00,  // Impulso focado
  sal: 0.84,      // Fixação encurta alcance (exige vizinhança real)
};

const DOMAIN_REACH_BONUS = {
  fluxo: 32,
  vinculo: 36,
  lucidez: 28,
  abundancia: 20,
  transmutacao: 14,
  soberania: 8,
  impulso: 6,
  ruptura: -8,
  misterio: -22,
  estrutura: -26,
};

function elemParts(el) {
  switch (el) {
    case 'fogo': return ['fogo'];
    case 'ar': return ['ar'];
    case 'agua': return ['agua'];
    case 'terra': return ['terra'];
    case 'fogo-ar': return ['fogo', 'ar'];
    case 'fogo-terra': return ['fogo', 'terra'];
    case 'ar-agua': return ['ar', 'agua'];
    case 'terra-agua': return ['terra', 'agua'];
    default: return ['eter'];
  }
}

function isOppositeElem(a, b) {
  return (
    (a === 'fogo' && b === 'agua') ||
    (a === 'agua' && b === 'fogo') ||
    (a === 'ar' && b === 'terra') ||
    (a === 'terra' && b === 'ar')
  );
}

/**
 * Calcula o alcance de conexão (em células do supercubo 1.800³) e o máximo de ligações
 * de um nodo com base no caminho hierárquico completo B1 → B2 → B3 → B4 → B5.
 */
export function computeNodeReach(resolved) {
  const layers = resolved.layers;
  const p1 = getSemanticProfile(layers[0].cell, 1);
  const p2 = getSemanticProfile(layers[1].cell, 2);
  const p3 = getSemanticProfile(layers[2].cell, 3);
  const p4 = getSemanticProfile(layers[3].cell, 4);
  const p5 = getSemanticProfile(layers[4].cell, 5);

  const base = ELEM_REACH[p1.element] || 260;
  const triaMult = TRIA_REACH_MULT[p1.tria] || 1.0;

  // Contribuições graduais das camadas internas B2..B5
  const b2Mod = (DOMAIN_REACH_BONUS[p2.domain] || 0) * 0.55;
  const b3Mod = (DOMAIN_REACH_BONUS[p3.domain] || 0) * 0.35;
  const b4Mod = (DOMAIN_REACH_BONUS[p4.domain] || 0) * 0.25;
  const b5Mod = (DOMAIN_REACH_BONUS[p5.domain] || 0) * 0.25;

  // Anjos (fluxo/Enxofre) e Panteões (Mercúrio) conectam levemente mais longe que Goetia (compressão/Sal)
  let b5CatMod = 0;
  if (layers[4].cell.category === '72 Anjos') b5CatMod = 18;
  else if (layers[4].cell.category === '72 Goetia') b5CatMod = -22;
  else b5CatMod = 8;

  // Intensidade local média dá leve nitidez ao alcance (±12 células)
  const avgInt = layers.reduce((acc, l) => acc + l.intensity, 0) / layers.length;
  const intMod = ((avgInt - 50) / 50) * 14;

  const radius = Math.round(
    Math.max(185, Math.min(585, base * triaMult + b2Mod + b3Mod + b4Mod + b5Mod + b5CatMod + intMod))
  );

  // Capacidade física do cubo indivisível: até 6 conexões simultâneas (1 por face: ±X, ±Y, ±Z)
  const maxLinks = 6;

  return {
    radius,
    maxLinks,
    profiles: [p1, p2, p3, p4, p5],
  };
}

/**
 * Calcula a afinidade hierárquica entre dois nodos (A e B),
 * modulando o alcance efetivo entre eles e classificando o tipo de vínculo.
 */
export function computePairAffinity(reachA, reachB, resA, resB) {
  const [a1, a2, a3, a4, a5] = reachA.profiles;
  const [b1, b2, b3, b4, b5] = reachB.profiles;

  const partsA = elemParts(a1.element);
  const partsB = elemParts(b1.element);

  let mult = 1.0;
  const reasons = [];
  let sharedElem = false;
  let oppElem = false;

  if (partsA.includes('eter') || partsB.includes('eter')) {
    mult += 0.10;
    reasons.push('Eixo Éter');
  } else {
    for (const pa of partsA) {
      for (const pb of partsB) {
        if (pa === pb) sharedElem = true;
        if (isOppositeElem(pa, pb)) oppElem = true;
      }
    }
    if (sharedElem) {
      mult += 0.16;
      reasons.push(`Ressonância ${a1.elementLabel}`);
    } else if (oppElem) {
      mult -= 0.22;
      reasons.push(`Contraste ${a1.elementLabel}×${b1.elementLabel}`);
    } else {
      mult += 0.05;
      reasons.push('Elementos complementares');
    }
  }

  // Tria Prima em B1
  if (a1.tria === b1.tria) {
    mult += 0.09;
    reasons.push(`Regime ${a1.triaShort}`);
  } else if ((a1.tria === 'enxofre' && b1.tria === 'sal') || (a1.tria === 'sal' && b1.tria === 'enxofre')) {
    mult -= 0.08;
    reasons.push('Tensão Enxofre×Sal');
  }

  // Afinidades nas camadas internas B2..B5
  if (a2.domain === b2.domain) {
    mult += 0.08;
    reasons.push(`Motor ${a2.domainLabel}`);
  }
  if (resA.layers[2].cell.category === resB.layers[2].cell.category) {
    mult += 0.04;
  }
  if (resA.layers[3].cell.category === resB.layers[3].cell.category) {
    mult += 0.06;
    reasons.push(resA.layers[3].cell.category);
  }
  if (resA.layers[4].cell.category === resB.layers[4].cell.category) {
    mult += 0.08;
    reasons.push(resA.layers[4].cell.category);
  }
  if (a5.domain === b5.domain) {
    mult += 0.06;
  }

  mult = Math.max(0.66, Math.min(1.34, mult));

  let kind = 'afinidade';
  if (oppElem) kind = 'tensao';
  else if (mult >= 1.18) kind = 'ressonancia';
  else if (mult <= 0.94) kind = 'limiar';

  return {
    multiplier: mult,
    kind,
    reason: reasons.slice(0, 2).join(' · ') || 'Proximidade espacial',
  };
}

/**
 * Constrói o grafo de constelações emergentes passo-a-passo para um conjunto de nodos.
 * `items` = [{ index, pos: {x,y,z}, resolved }]
 * Retorna:
 * - nodeReaches: alcance de cada nodo
 * - edges: lista de arestas aceitas (com grupo/cor, distância, alcance efetivo e afinidade)
 * - constellations: lista de constelações (grupos com >= 2 nodos)
 * - isolated: índices de nodos solitários (sem conexão dentro do alcance)
 */
export function buildEmergingConstellations(items) {
  const n = items.length;
  const nodeReaches = items.map(it => (it ? computeNodeReach(it.resolved) : null));
  let readyCount = 0;

  // 1) Coleta todos os pares dentro do alcance efetivo modulado por afinidade
  const candidates = [];
  for (let i = 0; i < n; i++) {
    if (!items[i]) continue;
    readyCount++;
    for (let j = i + 1; j < n; j++) {
      if (!items[j]) continue;
      const pi = items[i].pos;
      const pj = items[j].pos;
      const dist = Math.hypot(pi.x - pj.x, pi.y - pj.y, pi.z - pj.z);

      const aff = computePairAffinity(nodeReaches[i], nodeReaches[j], items[i].resolved, items[j].resolved);
      const aspect = computeVectorAspect(pi, pj);
      const aspectReachMod =
        aspect.id === 'conjuncao' || aspect.id === 'trigono'
          ? 1.07
          : aspect.id === 'sextil'
            ? 1.04
            : aspect.id === 'quadratura' || aspect.id === 'oposicao'
              ? 0.96
              : 1.0;
      const baseAvg = (nodeReaches[i].radius + nodeReaches[j].radius) * 0.5;
      const effectiveReach = Math.round(baseAvg * aff.multiplier * aspectReachMod);

      if (dist <= effectiveReach) {
        candidates.push({
          a: i,
          b: j,
          dist: Math.round(dist),
          effectiveReach,
          strength: Math.max(0.15, Math.min(1, 1 - dist / (effectiveReach + 1))),
          affinity: aff,
          aspect,
        });
      }
    }
  }

  // 2) Ordena passo-a-passo: pares mais próximos / mais fortes primeiro
  candidates.sort((u, v) => (u.dist / u.effectiveReach) - (v.dist / v.effectiveReach));

  // 3) Monta arestas passo-a-passo respeitando o limite físico de 6 faces por cubo (1 conexão por face)
  //    e controle de componente (Union-Find) para evitar colapso numa única massa.
  const degree = new Array(n).fill(0);
  const usedFaces = Array.from({ length: n }, () => new Set());
  const adj = Array.from({ length: n }, () => []);
  const parent = Array.from({ length: n }, (_, i) => i);
  const compSize = new Array(n).fill(1);
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const edges = [];

  for (const cand of candidates) {
    if (degree[cand.a] >= nodeReaches[cand.a].maxLinks) continue;
    if (degree[cand.b] >= nodeReaches[cand.b].maxLinks) continue;

    // Escolhe a face livre de A voltada para B e a face livre de B voltada para A (preferindo faces opostas)
    const facesA = rankFacesBetween(items[cand.a].pos, items[cand.b].pos);
    const facesB = rankFacesBetween(items[cand.b].pos, items[cand.a].pos);
    let chosenFaceA = null;
    let chosenFaceB = null;

    for (const fa of facesA) {
      if (usedFaces[cand.a].has(fa.face)) continue;
      const opp = FACE_META[fa.face].opposite;
      if (!usedFaces[cand.b].has(opp) && facesB.some(fb => fb.face === opp)) {
        chosenFaceA = fa.face;
        chosenFaceB = opp;
        break;
      }
    }
    if (!chosenFaceA) {
      chosenFaceA = facesA.find(fa => !usedFaces[cand.a].has(fa.face))?.face || null;
      chosenFaceB = facesB.find(fb => !usedFaces[cand.b].has(fb.face))?.face || null;
    }
    if (!chosenFaceA || !chosenFaceB) continue;

    const ra = find(cand.a);
    const rb = find(cand.b);

    // Passo-a-passo: dentro da mesma constelação permite fechar ciclos/pivôs (até 6 faces) se próximo
    if (ra === rb) {
      if (!(cand.dist <= cand.effectiveReach * 0.76 || cand.affinity.kind === 'ressonancia')) {
        continue;
      }
    } else {
      // Evita que tudo colapse numa única super-constelação: quanto maior a soma, mais próximos precisam estar
      const mergedSize = compSize[ra] + compSize[rb];
      if (mergedSize > 6 && cand.dist > cand.effectiveReach * 0.65) continue;
      if (mergedSize > 10) continue;
      parent[rb] = ra;
      compSize[ra] = mergedSize;
    }

    const interaction = evaluatePairInteraction(items[cand.a].resolved, items[cand.b].resolved, {
      aspect: cand.aspect,
      faceA: chosenFaceA,
      faceB: chosenFaceB,
      mode: 'horizontal',
    });

    usedFaces[cand.a].add(chosenFaceA);
    usedFaces[cand.b].add(chosenFaceB);
    degree[cand.a]++;
    degree[cand.b]++;
    adj[cand.a].push(cand.b);
    adj[cand.b].push(cand.a);
    edges.push({
      ...cand,
      faceA: chosenFaceA,
      faceB: chosenFaceB,
      interaction,
    });
  }

  // Calcula o Campo Composto das 6 Faces para cada nodo pronto
  const nodeFields = items.map((it, idx) =>
    it ? computeNodeConstellationField(idx, items, edges) : null
  );

  // 4) Extrai componentes conexos (Constelações distintas + Nodos Isolados)
  const visited = new Array(n).fill(false);
  const constellations = [];
  const isolated = [];
  const nodeGroupMap = new Array(n).fill(-1);

  for (let i = 0; i < n; i++) {
    if (!items[i] || visited[i]) continue;
    const comp = [];
    const queue = [i];
    visited[i] = true;
    while (queue.length > 0) {
      const cur = queue.shift();
      comp.push(cur);
      for (const nb of adj[cur]) {
        if (!visited[nb]) {
          visited[nb] = true;
          queue.push(nb);
        }
      }
    }
    comp.sort((a, b) => a - b);
    if (comp.length >= 2) {
      const cIdx = constellations.length;
      const color = CONSTELLATION_COLORS[cIdx % CONSTELLATION_COLORS.length];
      for (const member of comp) nodeGroupMap[member] = cIdx;

      const compEdges = edges.filter(e => nodeGroupMap[e.a] === cIdx && nodeGroupMap[e.b] === cIdx);
      // Síntese simbólica breve desta constelação
      const elemCounts = {};
      const triaCounts = {};
      for (const m of comp) {
        const p1 = nodeReaches[m].profiles[0];
        elemCounts[p1.elementLabel] = (elemCounts[p1.elementLabel] || 0) + 1;
        triaCounts[p1.triaShort] = (triaCounts[p1.triaShort] || 0) + 1;
      }
      const domElem = Object.entries(elemCounts).sort((a, b) => b[1] - a[1])[0][0];
      const domTria = Object.entries(triaCounts).sort((a, b) => b[1] - a[1])[0][0];
      const hasTension = compEdges.some(e => e.affinity.kind === 'tensao');
      const dynamics = summarizeConstellationDynamics(comp, compEdges, nodeFields);

      constellations.push({
        id: cIdx + 1,
        color,
        nodes: comp,
        edges: compEdges,
        dominantElement: domElem,
        dominantTria: domTria,
        hasTension,
        dynamics,
        summary: `${comp.length} nodos ligados (${compEdges.length} elo${compEdges.length > 1 ? 's' : ''}) · ${dynamics.regimeLabel} · eixo ${domElem} em ${domTria}.`,
      });
    } else {
      isolated.push(i);
    }
  }

  // Anota cor da constelação em cada aresta
  for (const e of edges) {
    const g = nodeGroupMap[e.a];
    e.constellationIdx = g;
    e.color = g >= 0 ? constellations[g].color : '#94a3b8';
  }

  return {
    nodeReaches,
    nodeFields,
    edges,
    constellations,
    isolated,
    nodeGroupMap,
    readyCount,
  };
}

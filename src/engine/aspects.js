// Motor de Aspectos Angulares 3D (Álgebra Vetorial pura a partir do Núcleo ou Centro de Bloco)
// Aplica a lógica de ângulos e orbes (0°, 60°, 90°, 120°, 150°, 180°) sem depender de astrologia tradicional:
// - Inter-nodos: ângulo entre dois nodos a partir do Núcleo Gravitacional (0,0,0)
// - Intra-nodo (recursivo): ângulo entre o vetor local da camada superior e o da camada interna

export const ASPECT_DEFS = [
  {
    id: 'conjuncao',
    name: 'Conjunção',
    symbol: '☌',
    angle: 0,
    orb: 12,
    polarity: 2,
    state: 'exaltacao',
    role: 'Fusão / Exaltação Direta',
    meaning: 'As duas forças apontam no mesmo vetor e se somam em concentração máxima.',
    color: '#38bdf8',
  },
  {
    id: 'sextil',
    name: 'Sextil',
    symbol: '⚹',
    angle: 60,
    orb: 10,
    polarity: 1,
    state: 'abertura',
    role: 'Cooperação / Via Aberta',
    meaning: 'Abertura harmônica lateral que rende fruto quando há iniciativa consciente.',
    color: '#34d399',
  },
  {
    id: 'quadratura',
    name: 'Quadratura',
    symbol: '□',
    angle: 90,
    orb: 10,
    polarity: -1,
    state: 'atrito',
    role: 'Atrito / Prova Dinâmica',
    meaning: 'Corte transversal entre vetores: gera fricção, bloqueio ou ação decisiva sob pressão.',
    color: '#f59e0b',
  },
  {
    id: 'trigono',
    name: 'Trígono',
    symbol: '△',
    angle: 120,
    orb: 10,
    polarity: 2,
    state: 'fluxo',
    role: 'Fluxo / Ressonância Pura',
    meaning: 'Ressonância fluida de baixa resistência: a força circula e se sustenta naturalmente.',
    color: '#22c55e',
  },
  {
    id: 'quincuncio',
    name: 'Quincúncio',
    symbol: '⚻',
    angle: 150,
    orb: 7,
    polarity: -0.5,
    state: 'ajuste',
    role: 'Desvio / Ajuste Oculto',
    meaning: 'Vetores assimétricos que não se espelham diretamente e exigem adaptação fina.',
    color: '#a855f7',
  },
  {
    id: 'oposicao',
    name: 'Oposição',
    symbol: '☍',
    angle: 180,
    orb: 12,
    polarity: -2,
    state: 'detrimento',
    role: 'Polarização / Detrimento',
    meaning: 'Vetores em direções opostas: inversão, espelhamento tenso ou sombra emergente.',
    color: '#ef4444',
  },
];

/**
 * Calcula o ângulo em graus [0, 180] entre dois vetores 3D usando produto escalar.
 * Retorna null se algum vetor for nulo (ex.: exatamente no centro geométrico).
 */
export function angleBetweenVectors3D(u, v) {
  if (!u || !v) return null;
  const magU = Math.hypot(u.x, u.y, u.z);
  const magV = Math.hypot(v.x, v.y, v.z);
  if (magU < 1e-6 || magV < 1e-6) return null;
  const dot = (u.x * v.x + u.y * v.y + u.z * v.z) / (magU * magV);
  const clamped = Math.max(-1, Math.min(1, dot));
  return (Math.acos(clamped) * 180) / Math.PI;
}

/**
 * Classifica um ângulo [0..180°] em um Aspecto 3D com força proporcional à proximidade do ângulo exato.
 */
export function classifyAngleAspect(deg) {
  if (deg === null || deg === undefined || Number.isNaN(deg)) {
    return {
      id: 'nucleo',
      name: 'Eixo Central',
      symbol: '◎',
      angle: 0,
      exactDiff: 0,
      strength: 1,
      polarity: 0,
      state: 'centro',
      role: 'Ponto Central / Catálise',
      meaning: 'Alinhado diretamente sobre o centro geométrico do bloco.',
      color: '#c084fc',
    };
  }

  let best = null;
  let bestDiff = Infinity;

  for (const def of ASPECT_DEFS) {
    const diff = Math.abs(deg - def.angle);
    if (diff <= def.orb && diff < bestDiff) {
      best = def;
      bestDiff = diff;
    }
  }

  if (best) {
    const strength = Math.max(0.2, Number((1 - bestDiff / (best.orb + 0.001)).toFixed(2)));
    return {
      ...best,
      angle: Math.round(deg),
      exactDiff: Number(bestDiff.toFixed(1)),
      strength,
    };
  }

  // Ângulo fora das orbes principais: relação livre/neutra
  const rounded = Math.round(deg);
  return {
    id: 'livre',
    name: 'Ângulo Livre',
    symbol: '∠',
    angle: rounded,
    exactDiff: 0,
    strength: 0.35,
    polarity: deg < 75 ? 0.35 : deg > 125 ? -0.35 : 0,
    state: 'neutro',
    role: 'Passagem Livre / Independente',
    meaning: 'Relação angular aberta fora de orbe fechada: atua sem travamento nem amplificação forçada.',
    color: '#94a3b8',
  };
}

/**
 * Calcula o aspecto 3D entre dois vetores (u, v) saindo de um centro comum.
 */
export function computeVectorAspect(u, v) {
  const deg = angleBetweenVectors3D(u, v);
  return classifyAngleAspect(deg);
}

/**
 * Vetor de uma célula (x, y, z) em relação ao centro geométrico de um cubo N³.
 */
export function cellOffsetVector(cell, size) {
  const center = (size - 1) / 2;
  return {
    x: cell.x - center,
    y: cell.y - center,
    z: cell.z - center,
  };
}

/**
 * Resume a polaridade angular acumulada de um caminho fractal B1 -> ... -> Bk.
 * Permite que dois caminhos com o mesmo signo final tenham resultados distintos
 * (Exaltação/Fluxo vs. Prova/Atrito vs. Detrimento/Inversão) de acordo com os ângulos internos.
 */
/**
 * Classifica uma nota numérica de polaridade angular na escala oficial [-1.00, +1.00].
 * Fonte única de verdade usada nas fichas dos nodos, na Síntese, na Legenda e no Markdown.
 */
export function classifyPolarityScore(rawScore) {
  const score = Math.max(-1, Math.min(1, Number((rawScore || 0).toFixed(2))));

  if (score >= 0.45) {
    return {
      score,
      polarityLabel: 'Exaltação · Fluxo Pleno',
      polarityColor: '#22c55e',
      summary: 'Os vetores das camadas internas alinham-se em harmonia (Conjunção/Trígono/Sextil): o caminho exalta e potencializa a expressão limpa do signo.',
    };
  }
  if (score >= 0.05) {
    return {
      score,
      polarityLabel: 'Abertura · Mediação',
      polarityColor: '#38bdf8',
      summary: 'Inclinação angular favorável com margem de ajuste: o caminho abre via prática quando conduzido com clareza.',
    };
  }
  if (score > -0.45) {
    return {
      score,
      polarityLabel: 'Prova · Atrito Dinâmico',
      polarityColor: '#f59e0b',
      summary: 'Vetores em corte transversal ou ajuste (Quadratura/Quincúncio): o caminho exige ação consciente, disciplina ou redirecionamento para destravar.',
    };
  }
  return {
    score,
    polarityLabel: 'Detrimento · Sombra Emergente',
    polarityColor: '#ef4444',
    summary: 'Oposição ou inversão vetorial acumulada entre camadas: o signo opera em detrimento/atrito severo, invertendo sua facilidade natural em teste ou excesso.',
  };
}

/**
 * Resume a polaridade angular acumulada de um caminho fractal B1 -> ... -> Bk
 * na escala padronizada [-1.00, +1.00].
 */
export function summarizePathAspects(stepAspects) {
  if (!stepAspects || stepAspects.length === 0) {
    return {
      score: 0,
      polarityLabel: 'Raiz Neutra',
      polarityColor: '#94a3b8',
      summary: 'Camada-raiz sem inclinação interna acumulada.',
    };
  }

  let weightedSum = 0;
  let totalWeight = 0;
  for (let i = 0; i < stepAspects.length; i++) {
    const a = stepAspects[i];
    // Camadas mais próximas da raiz (B1->B2) têm peso ligeiramente maior na direção global
    const weight = 1.2 - i * 0.15;
    // Normaliza a.polarity ([-2, +2]) para [-1, +1]
    weightedSum += (a.polarity / 2) * a.strength * weight;
    totalWeight += weight;
  }

  const score = totalWeight > 0 ? weightedSum / totalWeight : 0;
  return classifyPolarityScore(score);
}

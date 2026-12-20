import { BLOCKS } from '../data/index.js';
import { getSemanticProfile } from './semantics.js';
import {
  cellOffsetVector,
  computeVectorAspect,
  summarizePathAspects,
} from './aspects.js';
import {
  evaluateDirectedInteraction,
  summarizeVerticalInteractions,
} from './interactions.js';

const LAYER_ROLES = [
  'Clima-Raiz (B1)',
  'Motor Psíquico/Alquímico (B2)',
  'Arquétipo Hermético-Cabalístico (B3)',
  'Lente Oracular/Gráfica (B4)',
  'Entidade / Força Encarnada (B5)',
];

// Quantidade total de instâncias independentes de cada bloco na árvore recursiva
export const INSTANCE_COUNTS = [
  1,          // B1: 1 cubo raiz (27 macro-blocos)
  27,         // B2: 27 instâncias (1 por macro-bloco de B1)
  1728,       // B3: 27 × 64 = 1.728 instâncias
  216000,     // B4: 1.728 × 125 = 216.000 instâncias
  27000000,   // B5: 216.000 × 125 = 27.000.000 instâncias de cubos de Entidades!
];

// Componentes elementais básicos para detectar ressonância, fusão ou atrito
function elementComponents(el) {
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

function isOpposite(a, b) {
  return (
    (a === 'fogo' && b === 'agua') ||
    (a === 'agua' && b === 'fogo') ||
    (a === 'ar' && b === 'terra') ||
    (a === 'terra' && b === 'ar')
  );
}

/**
 * Avalia a química simbólica (não-moral) entre o clima-raiz/ancestrais e o signo atual
 */
function analyzeChemistry(rootProfile, parentProfile, currentProfile) {
  const rComps = elementComponents(rootProfile.element);
  const cComps = elementComponents(currentProfile.element);

  if (rComps.includes('eter') || cComps.includes('eter')) {
    return {
      kind: 'catalise',
      badge: 'Catálise / Eixo Central',
      badgeColor: '#c084fc',
      summary:
        'O eixo do Éter atua como amplificador neutro: o signo atual expressa-se de modo direto e concentrado, sem distorção lateral.',
    };
  }

  let shared = 0;
  let opposites = 0;
  for (const r of rComps) {
    for (const c of cComps) {
      if (r === c) shared++;
      if (isOpposite(r, c)) opposites++;
    }
  }

  const sameTria = rootProfile.tria === currentProfile.tria;
  const oppTria =
    (rootProfile.tria === 'enxofre' && currentProfile.tria === 'sal') ||
    (rootProfile.tria === 'sal' && currentProfile.tria === 'enxofre');

  // Caso especial de alta saturação/compressão (ex.: Terra·Sal + Vênus/Terra/Goetia ou Fogo·Enxofre + Fogo·Enxofre)
  if (shared > 0 && sameTria) {
    return {
      kind: 'saturacao',
      badge: 'Ressonância Máxima / Saturação',
      badgeColor: '#f97316',
      summary: `Acúmulo direto de ${currentProfile.elementLabel} sob o mesmo regime de ${currentProfile.triaShort}: a força é amplificada ao extremo. Em equilíbrio entrega potência pura; em excesso, gera sombra emergente por saturação ou fixação.`,
    };
  }

  if (opposites > 0 && oppTria) {
    return {
      kind: 'atrito_extremo',
      badge: 'Atrito Polar / Choque de Regimes',
      badgeColor: '#ef4444',
      summary: `Tensão dupla: o elemento ${currentProfile.elementLabel} cruza seu oposto (${rootProfile.elementLabel}) enquanto ${currentProfile.triaShort} tensiona ${rootProfile.triaShort}. Isso cria um campo de fricção criativa — força transformação, ruptura ou bloqueio se não houver mediação.`,
    };
  }

  if (opposites > 0) {
    return {
      kind: 'atrito',
      badge: 'Contraste Elemental / Alquimia',
      badgeColor: '#f59e0b',
      summary: `O signo traz ${currentProfile.elementLabel} para dentro de um território de ${rootProfile.elementLabel}. O contraste térmico/estrutural impede acomodação e exige síntese consciente entre polos opostos.`,
    };
  }

  if (shared > 0) {
    return {
      kind: 'afinidade',
      badge: 'Afinidade & Modulação',
      badgeColor: '#22c55e',
      summary: `Ressonância elemental com ${rootProfile.elementLabel}, mas modulada pela diferença de regime (${rootProfile.triaShort} → ${currentProfile.triaShort}): a energia circula bem sem saturar rapidamente.`,
    };
  }

  // Elementos vizinhos / complementares (ex: Fogo+Ar, Água+Terra)
  return {
    kind: 'fusao',
    badge: 'Fusão Complementar',
    badgeColor: '#38bdf8',
    summary: `Composição fértil entre ${rootProfile.elementLabel} (raiz) e ${currentProfile.elementLabel} (signo atual), mediada pelo caminho via ${parentProfile.domainLabel.toLowerCase()}.`,
  };
}

/**
 * Gera nuances específicas quando detecta combinações clássicas de sobreposição (ex: Terra·Sal + Vínculo/Vênus)
 */
function buildSpecialNuance(chain, profiles) {
  const root = profiles[0];
  const cur = profiles[profiles.length - 1];
  const curCell = chain[chain.length - 1];

  if (root.element.includes('terra') && root.tria === 'sal' && cur.domain === 'vinculo') {
    return `Sobreposição de alta densidade (ex. Terra·Sal comprimindo ${curCell.name}): o impulso afetivo/atrativo perde leveza e se adensa em desejo possessivo, apego material ou luxúria/fixação quando sem circulação — mas, canalizado, gera fidelidade sólida e beleza tangível.`;
  }
  if (root.element.includes('fogo') && root.tria === 'enxofre' && (cur.element === 'terra-agua' || cur.element === 'agua')) {
    return `Choque térmico (Fogo·Enxofre sobre ${cur.elementLabel}): o calor ativo encontra preservação/fluidez. Pode gerar vapor (catarse emocional), derretimento de rigidez antiga ou atrito entre agir rápido e sentir fundo.`;
  }
  if (root.tria === 'sal' && curCell.category === '72 Anjos') {
    return `Força angélica (Enxofre/fluxo) ancorada em base de Sal: traz clareza organizadora diretamente para o plano concreto, estruturando rotinas, decisões materiais e limites práticos.`;
  }
  if (root.tria === 'enxofre' && curCell.category === '72 Goetia') {
    return `Entidade telúrica da Goetia (Sal/compressão) acionada sob ignição de Enxofre: potência bruta, ambição veloz e desejo indomado — exige lucidez e contorno firme para não virar dispersão combativa.`;
  }
  if (root.element === 'terra-agua' && curCell.category === 'Elder Futhark') {
    return `Território de afinidade rúnica nativa (Gelo/Lama · Niflheim): a runa opera em máxima nitidez simbólica, preservando potencial latente sob a superfície.`;
  }
  return null;
}

/**
 * Interpreta o caminho fractal completo `chain = [cellB1, ..., cellBk]`
 * (com intensidades opcionais [0..100] e vetores locais 3D opcionais para cálculo de aspectos recursivos)
 */
export function interpretPath(chain, intensities = null, localVecs = null) {
  if (!chain || chain.length === 0) return null;

  const levelIndex = chain.length - 1;
  const currentCell = chain[levelIndex];
  const profiles = chain.map((cell, i) => getSemanticProfile(cell, i + 1));
  const rootCell = chain[0];
  const rootProfile = profiles[0];
  const parentCell = levelIndex > 0 ? chain[levelIndex - 1] : rootCell;
  const parentProfile = levelIndex > 0 ? profiles[levelIndex - 1] : rootProfile;
  const curProfile = profiles[levelIndex];

  // Vetor geométrico de cada camada em relação ao centro do seu bloco (permite aspectos angulares recursivos)
  const layerVecs = chain.map((cell, i) => {
    const lv = localVecs && localVecs[i];
    if (lv && Math.hypot(lv.x, lv.y, lv.z) > 1e-4) return lv;
    return cellOffsetVector(cell, BLOCKS[i].size);
  });

  const stepAspects = [];
  const stepInteractions = [];
  for (let i = 1; i < chain.length; i++) {
    const asp = computeVectorAspect(layerVecs[i - 1], layerVecs[i]);
    stepAspects.push(asp);
    stepInteractions.push(
      evaluateDirectedInteraction(
        { cell: chain[i - 1], level: i, intensity: intensities ? intensities[i - 1] : null },
        { cell: chain[i], level: i + 1, intensity: intensities ? intensities[i] : null },
        { aspect: asp, mode: 'vertical' }
      )
    );
  }
  const angularPolarity = summarizePathAspects(stepAspects);
  const verticalInteraction = summarizeVerticalInteractions(stepInteractions);

  const instanceTotal = INSTANCE_COUNTS[levelIndex];
  const instanceLabel =
    levelIndex === 0
      ? 'Bloco Raiz · 27 macro-blocos primários'
      : `1 de ${instanceTotal.toLocaleString('pt-BR')} instâncias independentes de B${levelIndex + 1}`;

  // Se está no Bloco 1 (sem camadas superiores)
  if (levelIndex === 0) {
    return {
      instanceTotal,
      instanceLabel,
      pureSign: {
        name: currentCell.name,
        category: currentCell.category,
        description: currentCell.description,
        profile: curProfile,
      },
      chemistry: {
        kind: 'raiz',
        badge: `Base Primária · ${curProfile.triaShort}`,
        badgeColor: currentCell.color,
        summary: `Este é um dos 27 climas-raiz da matriz. Tudo o que existe nos 216.000.000 de subcubos abaixo dele (de B2 até B5) herda esta atmosfera de ${curProfile.elementLabel} em regime de ${curProfile.triaShort}.`,
      },
      angularPolarity,
      verticalInteraction,
      layeredNarrative: `Como camada de base, ${currentCell.name} define o terreno e a temperatura energética para todos os blocos internos (64 motores de B2, 125 códigos de B3, 125 oráculos de B4 e 216 entidades de B5 que existem exclusivamente sob este endereço).`,
      specialNuance: null,
      possibilities: {
        flow: `Em equilíbrio: manifesta ${curProfile.flow}, servindo de campo fértil para os símbolos internos.`,
        tension: `Sob saturação (nodo muito próximo ao centro ou acumulado): tende a ${curProfile.tension}.`,
        action: curProfile.question,
      },
      stack: [
        {
          level: 1,
          role: LAYER_ROLES[0],
          cell: currentCell,
          profile: curProfile,
          intensity: intensities ? intensities[0] : null,
          aspect: null,
          interaction: null,
          effect: `Define a atmosfera-raiz de ${curProfile.elementLabel} em ${curProfile.triaShort}.`,
        },
      ],
    };
  }

  // Camadas B2..B5 (há caminho superior real!)
  const chemistry = analyzeChemistry(rootProfile, parentProfile, curProfile);
  const specialNuance = buildSpecialNuance(chain, profiles);
  const lastAspect = stepAspects[stepAspects.length - 1];

  // Narrativa sobreposta passo a passo
  const middleParts = [];
  if (chain.length >= 3) {
    middleParts.push(`canalizado pelo motor de ${chain[1].name} (${profiles[1].domainLabel.toLowerCase()})`);
  }
  if (chain.length >= 4) {
    middleParts.push(`filtrado pelo arquétipo ${chain[2].name}`);
  }
  if (chain.length >= 5) {
    middleParts.push(`traduzido na lente oracular de ${chain[3].name}`);
  }

  const bridgeText =
    middleParts.length > 0
      ? `, ${middleParts.join(', ')}`
      : '';

  const aspectClause = lastAspect
    ? ` Geometricamente, entra em ${lastAspect.name} (${lastAspect.angle}°, ${lastAspect.role.toLowerCase()}) em relação à camada superior (${parentCell.name}), resultando em polaridade global de ${angularPolarity.polarityLabel}.`
    : '';
  const verticalClause = verticalInteraction?.lastStep
    ? ` Na cadeia de signos, ${verticalInteraction.lastStep.summary}`
    : '';

  const layeredNarrative = `Aqui, o signo puro "${currentCell.name}" não opera isolado — ele existe especificamente dentro da instância gerada pelo clima-raiz "${rootCell.name}" (${rootProfile.elementLabel} · ${rootProfile.triaShort})${bridgeText}. Na prática, o campo de ${rootProfile.domainLabel.toLowerCase()} e o filtro de ${parentCell.name} moldam como ${currentCell.name} se manifesta: direcionando sua essência (${curProfile.domainLabel.toLowerCase()}) sob um regime de ${rootProfile.triaShort}.${aspectClause}${verticalClause}`;

  // 3 Possibilidades concretas de interpretação
  const parentClause =
    chain.length >= 3 ? ` e articulado por ${parentCell.name}` : '';
  const flow = `Em fluxo (${chemistry.badge.split(' / ')[0]} · ${angularPolarity.polarityLabel}): "${currentCell.name}" expressa ${curProfile.flow}, potencializado pelo terreno de ${rootCell.name}${parentClause}.`;

  const tension = `Sob saturação ou atrito: o acúmulo entre ${rootCell.name} e ${currentCell.name} pode deslocar a leitura para ${curProfile.tension} — sinal de excesso de ${rootProfile.triaShort.toLowerCase()} ou inversão angular (${lastAspect ? `${lastAspect.angle}° ${lastAspect.name}` : 'sem contrapeso'}).`;

  const action =
    chain.length >= 3
      ? `Chave de leitura: ${curProfile.question} (observando como "${parentCell.name}" atua como gatilho imediato sob ${rootCell.name}).`
      : `Chave de leitura: ${curProfile.question} (observando como o terreno de "${rootCell.name}" molda essa força).`;

  const stack = chain.map((cell, i) => {
    const p = profiles[i];
    const asp = i > 0 ? stepAspects[i - 1] : null;
    const inter = i > 0 ? stepInteractions[i - 1] : null;
    let effect = '';
    if (i === 0) effect = `Atmosfera global: ${p.elementLabel} em regime ${p.triaShort}.`;
    else if (inter) effect = inter.summary;
    else if (i === 1) effect = `Motor de ação/psique: move a energia via ${p.domainLabel.toLowerCase()}.`;
    else if (i === 2) effect = `Estrutura hermética: dá contorno arquetípico (${p.elementLabel}).`;
    else if (i === 3) effect = `Sinal oracular direto: traduz o processo em imagem/evento concreto.`;
    else effect = `Entidade/pulso indivisível: encarna o endereço final neste caminho único.`;

    return {
      level: i + 1,
      role: LAYER_ROLES[i],
      cell,
      profile: p,
      intensity: intensities ? intensities[i] : null,
      aspect: asp,
      interaction: inter,
      effect,
    };
  });

  return {
    instanceTotal,
    instanceLabel,
    pureSign: {
      name: currentCell.name,
      category: currentCell.category,
      description: currentCell.description,
      profile: curProfile,
    },
    chemistry,
    angularPolarity,
    verticalInteraction,
    layeredNarrative,
    specialNuance,
    possibilities: { flow, tension, action },
    stack,
  };
}

function extractEssence(desc = '') {
  if (!desc) return '';
  let clean = desc.replace(/\s+/g, ' ').trim();
  clean = clean.replace(/^Entidade nº \d+ da Goetia \([^)]*\)\.\s*/i, '');
  clean = clean.replace(/^[^.]+\(fatia [^)]*\)\.\s*/i, '');
  clean = clean.replace(/^(?:Rei|Duque|Príncipe|Marquês|Presidente|Conde|Cavaleiro)(?:\/[A-Za-zÀ-ÿ]+)?\s*·\s*(?:(?:Leste|Oeste|Norte|Sul)\s*·\s*)?/i, '');
  return clean.replace(/\.$/, '').trim();
}

/**
 * Síntese geral de uma constelação ou marco de múltiplos nodos disparados.
 * Aceita opcionalmente `nodeNumbers` (1-based) para nomear exatamente os pontos críticos.
 */
export function interpretConstellation(firedNodes, nodeNumbers = null) {
  if (!firedNodes || firedNodes.length === 0) return null;

  const triaCount = { enxofre: 0, mercurio: 0, sal: 0 };
  const elemCount = {};
  const criticalNodes = [];

  const nodeSummaries = firedNodes.map((node, idx) => {
    const chain = node.layers.map(l => l.cell);
    const intensities = node.layers.map(l => l.intensity);
    const localVecs = node.layers.map(l => l.localVec);
    const interp = interpretPath(chain, intensities, localVecs);
    const nodeNumber = nodeNumbers && nodeNumbers[idx] != null ? nodeNumbers[idx] : idx + 1;

    const b1Cell = node.layers[0].cell;
    const b5Cell = node.layers[node.layers.length - 1].cell;
    const b1Prof = interp.stack[0].profile;
    triaCount[b1Prof.tria] = (triaCount[b1Prof.tria] || 0) + 1;
    elemCount[b1Prof.elementLabel] = (elemCount[b1Prof.elementLabel] || 0) + 1;

    // Identifica a camada mais intensa (mais próxima do centro do seu subcubo)
    let peakLayer = node.layers[0];
    for (const l of node.layers) {
      if (l.intensity > peakLayer.intensity) peakLayer = l;
    }

    const reasons = [];
    if (peakLayer.intensity >= 75) {
      reasons.push(`pico ${peakLayer.intensity}% em B${peakLayer.level} (${peakLayer.cell.name})`);
    }
    if (interp.chemistry.kind === 'saturacao') {
      reasons.push('Ressonância Máxima / Saturação');
    } else if (interp.chemistry.kind === 'atrito_extremo') {
      reasons.push('Atrito Polar / Choque de Regimes');
    }
    if (interp.angularPolarity.score <= -0.45) {
      reasons.push(`Detrimento angular (${interp.angularPolarity.score})`);
    }

    if (reasons.length > 0) {
      criticalNodes.push({
        idx,
        nodeNumber,
        b1Short: b1Cell.name,
        b5Name: b5Cell.name,
        b5Short: b5Cell.name,
        b5Category: b5Cell.category,
        b5Essence: extractEssence(b5Cell.description),
        peakLayerLevel: peakLayer.level,
        peakIntensity: peakLayer.intensity,
        chemistryKind: interp.chemistry.kind,
        chemistryBadge: interp.chemistry.badge,
        polarityScore: interp.angularPolarity.score,
        polarityLabel: interp.angularPolarity.polarityLabel,
        reason: reasons.join(' · '),
      });
    }

    return { idx, nodeNumber, interp, peakLayer };
  });

  const dominantTria = Object.entries(triaCount).sort((a, b) => b[1] - a[1])[0];
  const dominantElem = Object.entries(elemCount).sort((a, b) => b[1] - a[1])[0];

  const triaMap = {
    enxofre: 'Enxofre (impulso ativo / ignição)',
    mercurio: 'Mercúrio (mediação / fluxo / adaptação)',
    sal: 'Sal (cristalização / estrutura concreta)',
  };

  let criticalText = 'A distribuição entre camadas está equilibrada, favorecendo fluxo e integração sem saturação excessiva.';
  if (criticalNodes.length > 0) {
    const listed = criticalNodes
      .map(c => `N#${c.nodeNumber} (${c.b5Short} em ${c.b1Short}: ${c.reason})`)
      .join('; ');
    criticalText = `Há ${criticalNodes.length} ponto(s) crítico(s) de alta concentração ou atrito: ${listed}.`;
  }

  const overview = `${firedNodes.length} nodos com predominância de ${triaMap[dominantTria[0]]} (${dominantTria[1]}/${firedNodes.length}) e foco elemental em ${dominantElem[0]} (${dominantElem[1]}). ${criticalText}`;

  return {
    overview,
    triaCount,
    elemCount,
    dominantTria: dominantTria[0],
    dominantElem: dominantElem[0],
    criticalNodes,
    nodeSummaries,
  };
}

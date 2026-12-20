// Motor de Interações Relacionais entre Signos (4 Operadores + Rede de 6 Faces Cúbicas)
// Estabelece critérios determinísticos e não-morais para quando signos:
//   1) POTENCIALIZAM (amplificação / exaltação — ou hiper-potencialização/saturação em excesso)
//   2) RESTRINGEM (contenção / freio / limite / atrito)
//   3) EQUILIBRAM (contrapeso / mediação / estabilização)
//   4) MODIFICAM (transmutação / desvio qualitativo / 3º estado alquímico)
//
// Opera nos 3 planos da Matriz Cúbica Fractal:
//   - Horizontal (Constelações): pares A↔B E campo composto de até 6 vizinhos (6 faces de um bloco)
//   - Vertical (Faces Herdadas): cada degrau B1→B2→B3→B4→B5
//   - Temporal (Arco do Nodo): Passado (+50%) → Presente (0%) → Futuro (-50% / Órbita)

import { getSemanticProfile } from './semantics.js';
import { computeVectorAspect } from './aspects.js';

export const INTERACTION_OPS = {
  potencializa: {
    id: 'potencializa',
    label: 'Potencializa',
    shortLabel: 'Potencializa',
    verb: 'potencializa',
    symbol: '▲',
    color: '#22c55e',
    role: 'Amplificação / Exaltação',
  },
  restringe: {
    id: 'restringe',
    label: 'Restringe',
    shortLabel: 'Restringe',
    verb: 'restringe',
    symbol: '■',
    color: '#ef4444',
    role: 'Contenção / Freio / Limite',
  },
  equilibra: {
    id: 'equilibra',
    label: 'Equilibra',
    shortLabel: 'Equilibra',
    verb: 'equilibra',
    symbol: '⚖',
    color: '#38bdf8',
    role: 'Contrapeso / Mediação',
  },
  modifica: {
    id: 'modifica',
    label: 'Modifica',
    shortLabel: 'Modifica',
    verb: 'modifica',
    symbol: '◈',
    color: '#c084fc',
    role: 'Transmutação / Desvio de Natureza',
  },
};

export const FACE_META = {
  '+X': { id: '+X', opposite: '-X', axis: 'X', short: '+X Leste (Ar)', biasOp: 'equilibra', axisName: 'Eixo X (Ar ↔ Fogo·Terra)' },
  '-X': { id: '-X', opposite: '+X', axis: 'X', short: '-X Oeste (Forja)', biasOp: 'modifica', axisName: 'Eixo X (Ar ↔ Fogo·Terra)' },
  '+Y': { id: '+Y', opposite: '-Y', axis: 'Y', short: '+Y Topo (Enxofre)', biasOp: 'potencializa', axisName: 'Eixo Y (Enxofre ↔ Sal)' },
  '-Y': { id: '-Y', opposite: '+Y', axis: 'Y', short: '-Y Base (Sal)', biasOp: 'restringe', axisName: 'Eixo Y (Enxofre ↔ Sal)' },
  '+Z': { id: '+Z', opposite: '-Z', axis: 'Z', short: '+Z Sul (Água)', biasOp: 'equilibra', axisName: 'Eixo Z (Água ↔ Fogo)' },
  '-Z': { id: '-Z', opposite: '+Z', axis: 'Z', short: '-Z Norte (Fogo)', biasOp: 'potencializa', axisName: 'Eixo Z (Água ↔ Fogo)' },
};

export const FACE_ORDER = ['+Y', '-Y', '+X', '-X', '+Z', '-Z'];

// Matriz Funcional 10×10 assimétrica: DOMAIN_MATRIX[ator][alvo] => [operador, frase curta do efeito]
// P = potencializa, R = restringe, E = equilibra, M = modifica
const OP_CODE = { P: 'potencializa', R: 'restringe', E: 'equilibra', M: 'modifica' };

const DOMAIN_MATRIX = {
  impulso: {
    impulso: ['P', 'acelera e multiplica o ímpeto de ação'],
    vinculo: ['M', 'aquece o vínculo e o converte em desejo ativo ou conquista'],
    estrutura: ['M', 'pressiona a forma fixa, forjando ou rachando rigidezes'],
    ruptura: ['P', 'dispara o corte e acelera a ruptura decisiva'],
    lucidez: ['P', 'transforma clareza mental em execução imediata'],
    misterio: ['R', 'atropela o silêncio e força exposição prematura'],
    transmutacao: ['P', 'fornece calor de ignição para acelerar a alquimia'],
    abundancia: ['P', 'expande o alcance e ativa a conquista de frutos'],
    soberania: ['P', 'dá vigor executivo e coragem à autoridade'],
    fluxo: ['P', 'imprime velocidade e direção clara à travessia'],
  },
  vinculo: {
    impulso: ['E', 'suaviza a pressa e canaliza a vontade para cooperação'],
    vinculo: ['P', 'intensifica o magnetismo, a reciprocidade e a atração'],
    estrutura: ['E', 'humaniza os limites e dá propósito afetivo à forma'],
    ruptura: ['R', 'amortece o corte por apego ou busca de conciliação'],
    lucidez: ['M', 'colore a razão com empatia, estética e valor pessoal'],
    misterio: ['P', 'aprofunda a intimidade intuitiva e a sintonia sutil'],
    transmutacao: ['E', 'sustenta a cura emocional durante a mudança de fase'],
    abundancia: ['P', 'fertiliza a colheita por meio de alianças e atração'],
    soberania: ['E', 'tempera o comando com diplomacia e legitimidade afetiva'],
    fluxo: ['E', 'cria sintonia relacional e confiança durante o percurso'],
  },
  estrutura: {
    impulso: ['R', 'impõe freio, método e contorno rígido à velocidade'],
    vinculo: ['E', 'dá compromisso, constância e contorno seguro ao afeto'],
    estrutura: ['P', 'consolida e adensa ainda mais a base material'],
    ruptura: ['R', 'resiste ao corte e segura o que já estava estabelecido'],
    lucidez: ['P', 'organiza o raciocínio em método e sistema sustentável'],
    misterio: ['R', 'tenta enquadrar o oculto em regras fixas e mensuráveis'],
    transmutacao: ['R', 'desacelera a mutação, exigindo etapas concretas e lentas'],
    abundancia: ['E', 'administra a expansão para evitar desperdício ou dispersão'],
    soberania: ['P', 'alicerça a autoridade com lei, constância e responsabilidade'],
    fluxo: ['R', 'estreita o canal e fixa marcos firmes no movimento'],
  },
  ruptura: {
    impulso: ['M', 'redireciona a vontade para demolição e quebra de padrão'],
    vinculo: ['R', 'corta dependências, testa lealdades ou expõe fissuras'],
    estrutura: ['R', 'desmonta paredes rígidas e expõe pontos frágeis da base'],
    ruptura: ['P', 'amplifica o choque e precipita catarse total'],
    lucidez: ['P', 'corta ilusões com verdade direta e discernimento cirúrgico'],
    misterio: ['M', 'rasga o véu de forma súbita, revelando o que estava oculto'],
    transmutacao: ['P', 'destrava a estagnação para que o novo ciclo comece'],
    abundancia: ['R', 'poda excessos e interrompe crescimentos insustentáveis'],
    soberania: ['R', 'desafia o comando instalado e testa a integridade do centro'],
    fluxo: ['M', 'desvia abruptamente a rota e impõe mudança de curso'],
  },
  lucidez: {
    impulso: ['E', 'dá mira, estratégia e discernimento antes do disparo'],
    vinculo: ['E', 'esclarece expectativas e separa afeto genuíno de projeção'],
    estrutura: ['P', 'aperfeiçoa a arquitetura com lógica e precisão técnica'],
    ruptura: ['E', 'transforma choque reativo em corte cirúrgico consciente'],
    lucidez: ['P', 'aguça a clareza analítica e a articulação simbólica'],
    misterio: ['M', 'traduz sinais sutis em linguagem, símbolo e mapa legível'],
    transmutacao: ['E', 'traz consciência ao processo alquímico sem se perder nele'],
    abundancia: ['E', 'qualifica a expansão com critério e boa leitura de cenário'],
    soberania: ['P', 'fortalece o governo com sabedoria estratégica e justiça'],
    fluxo: ['P', 'ilumina o trajeto e facilita escolhas precisas em movimento'],
  },
  misterio: {
    impulso: ['R', 'suspende a ação direta e pede escuta antes de avançar'],
    vinculo: ['M', 'envolve a relação em magnetismo oculto, subtexto ou segredo'],
    estrutura: ['M', 'dissolve certezas rígidas e abre frestas para o desconhecido'],
    ruptura: ['M', 'submerge o conflito para o plano latente e silencioso'],
    lucidez: ['R', 'nubla a lógica linear e desafia explicações puramente racionais'],
    misterio: ['P', 'adensa o limiar onírico, a incubação e a percepção profunda'],
    transmutacao: ['P', 'nutre a gestação silenciosa necessária à metamorfose'],
    abundancia: ['M', 'desloca o ganho do visível para reservas ocultas ou latentes'],
    soberania: ['M', 'torna a autoridade discreta, velada ou de bastidores'],
    fluxo: ['M', 'conduz a travessia por névoa e intuição em vez de mapa fixo'],
  },
  transmutacao: {
    impulso: ['M', 'converte energia bruta em processo de cura ou reinvenção'],
    vinculo: ['M', 'transforma o pacto, encerrando formas antigas para renovar o elo'],
    estrutura: ['M', 'remodela a estrutura por dentro sem deixá-la cristalizar'],
    ruptura: ['E', 'reaproveita os escombros do corte como matéria-prima nova'],
    lucidez: ['M', 'expande a mente para além de categorias binárias antigas'],
    misterio: ['P', 'aprofunda a descida ao oculto para extrair ouro da sombra'],
    transmutacao: ['P', 'acelera a alquimia em cascata de renovação profunda'],
    abundancia: ['M', 'recicla recursos e muda a fonte de prosperidade'],
    soberania: ['M', 'redefine o centro de poder por amadurecimento interno'],
    fluxo: ['P', 'mantém a travessia viva, orgânica e capaz de adaptação'],
  },
  abundancia: {
    impulso: ['P', 'fornece combustível amplo e entusiasmo para expandir'],
    vinculo: ['P', 'torna o encontro generoso, fértil e prazeroso'],
    estrutura: ['M', 'expande os contornos da estrutura para abrigar mais frutos'],
    ruptura: ['E', 'abre alternativas abundantes que reduzem o custo da perda'],
    lucidez: ['M', 'amplia a visão para sínteses maiores e novos horizontes'],
    misterio: ['E', 'traz confiança fértil ao que ainda está em gestação'],
    transmutacao: ['P', 'multiplica os ganhos resultantes da mudança de fase'],
    abundancia: ['P', 'gera transbordamento fértil — exigindo medida para não inflar'],
    soberania: ['P', 'coroa o comando com prosperidade e alcance generoso'],
    fluxo: ['P', 'engrossa a corrente e facilita trocas de alto rendimento'],
  },
  soberania: {
    impulso: ['E', 'orienta a força bruta sob propósito firme e responsabilidade'],
    vinculo: ['M', 'eleva o vínculo a aliança de honra, proteção ou hierarquia clara'],
    estrutura: ['P', 'dá legitimidade e comando central à ordem construída'],
    ruptura: ['R', 'impõe ordem central para conter dispersões ou revoltas'],
    lucidez: ['P', 'transforma discernimento em decisão soberana e julgamento claro'],
    misterio: ['R', 'traz luz central ao que preferia permanecer na penumbra'],
    transmutacao: ['E', 'conduz a mudança com eixo firme para não perder identidade'],
    abundancia: ['E', 'distribui e governa os recursos com proporção e justiça'],
    soberania: ['P', 'concentra autoridade máxima — alto risco de rigidez se sem contrapeso'],
    fluxo: ['E', 'dá norte estável para que o movimento não vire deriva'],
  },
  fluxo: {
    impulso: ['E', 'ajusta o ritmo da ação para evitar precipitação ou desgaste'],
    vinculo: ['P', 'mantém a troca leve, contínua e em circulação saudável'],
    estrutura: ['E', 'flexibiliza a estrutura para que resista sem quebrar'],
    ruptura: ['E', 'dá escoamento à pressão, suavizando impactos bruscos'],
    lucidez: ['P', 'faz a comunicação circular e conectar pontos distantes'],
    misterio: ['E', 'permite atravessar o desconhecido sem paralisia'],
    transmutacao: ['P', 'facilita a passagem natural de um estado ao próximo'],
    abundancia: ['P', 'mantém a prosperidade circulando em vez de estagnar'],
    soberania: ['E', 'impede que a autoridade endureça, trazendo adaptabilidade'],
    fluxo: ['P', 'amplifica mobilidade e troca contínua — pede âncora para não dispersar'],
  },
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

// Elementos adjacentes geram um 3º estado alquímico real (os 4 sobrepostos do Bloco 1!)
function detectAlchemicalProduct(elA, elB) {
  const partsA = elemParts(elA);
  const partsB = elemParts(elB);
  const set = new Set([...partsA, ...partsB]);
  if (set.has('eter')) return null;

  const hasF = set.has('fogo');
  const hasA = set.has('ar');
  const hasW = set.has('agua');
  const hasT = set.has('terra');

  // Apenas quando combinam 2 elementos adjacentes distintos (não idênticos e não opostos puros)
  if (elA === elB) return null;
  if (hasF && hasA && !hasW && !hasT) return 'Raio / Plasma (Ignição Veloz)';
  if (hasF && hasT && !hasA && !hasW) return 'Magma / Forja (Calor Moldador)';
  if (hasA && hasW && !hasF && !hasT) return 'Névoa / Limiar (Percepção Difusa)';
  if (hasT && hasW && !hasF && !hasA) return 'Gelo / Lama (Preservação Densa)';
  return null;
}

// Alimentação direcional clássica: Ar alimenta Fogo; Água nutre Terra; Fogo aquece Ar; Terra dá leito à Água
function isFeedingElement(actorEl, targetEl) {
  const pa = elemParts(actorEl);
  const pb = elemParts(targetEl);
  for (const a of pa) {
    for (const b of pb) {
      if (a === 'ar' && b === 'fogo') return 'alimenta a chama';
      if (a === 'agua' && b === 'terra') return 'fertiliza o solo';
      if (a === 'fogo' && b === 'ar') return 'expande o sopro';
      if (a === 'terra' && b === 'agua') return 'dá leito ao fluxo';
    }
  }
  return null;
}

function shortEssence(desc = '') {
  if (!desc) return '';
  let clean = desc.replace(/\s+/g, ' ').trim();
  clean = clean.replace(/^Entidade nº \d+ da Goetia \([^)]*\)\.\s*/i, '');
  clean = clean.replace(/^[^.]+\(fatia [^)]*\)\.\s*/i, '');
  clean = clean.replace(/^(?:Rei|Duque|Príncipe|Marquês|Presidente|Conde|Cavaleiro)(?:\/[A-Za-zÀ-ÿ]+)?\s*·\s*(?:(?:Leste|Oeste|Norte|Sul)\s*·\s*)?/i, '');
  return clean.replace(/\.$/, '').trim();
}

function normalizeSignInput(input) {
  if (!input) return null;
  if (input.profile && input.name) return input;
  if (input.cell && input.level) {
    return {
      name: input.cell.name,
      shortName: input.cell.shortName || input.cell.name,
      category: input.cell.category,
      description: input.cell.description || '',
      essence: shortEssence(input.cell.description || ''),
      level: input.level,
      profile: getSemanticProfile(input.cell, input.level),
      intensity: input.intensity ?? null,
    };
  }
  if (input.layers && input.layers.length > 0) {
    // Resolved node completo (usa B5 como signo encarnado + contexto B1)
    const b1 = input.layers[0];
    const b5 = input.layers[input.layers.length - 1];
    const p1 = getSemanticProfile(b1.cell, 1);
    const p5 = getSemanticProfile(b5.cell, b5.level);
    return {
      name: b5.cell.name,
      shortName: b5.cell.shortName || b5.cell.name,
      rootName: b1.cell.shortName || b1.cell.name,
      category: b5.cell.category,
      description: b5.cell.description || '',
      essence: shortEssence(b5.cell.description || ''),
      level: b5.level,
      profile: p5,
      rootProfile: p1,
      intensity: b5.intensity ?? 50,
    };
  }
  return null;
}

/**
 * Avalia a interação DIRECIONAL (Ator -> Alvo): o que o Signo A faz ao Signo B.
 * `context` opcional: { aspect, faceId, mode: 'horizontal' | 'vertical' | 'temporal' }
 */
export function evaluateDirectedInteraction(rawActor, rawTarget, context = {}) {
  const actor = normalizeSignInput(rawActor);
  const target = normalizeSignInput(rawTarget);
  if (!actor || !target) return null;

  const pa = actor.profile;
  const pt = target.profile;
  const aspect = context.aspect || null;
  const faceMeta = context.faceId ? FACE_META[context.faceId] : null;

  const scores = {
    potencializa: 0,
    restringe: 0,
    equilibra: 0,
    modifica: 0,
  };
  const drivers = [];

  // 1) Matriz funcional 10×10 (peso principal da dinâmica simbólica assimétrica)
  const entry = DOMAIN_MATRIX[pa.domain]?.[pt.domain] || ['E', 'interage de forma complementar'];
  const domOp = OP_CODE[entry[0]];
  const domPhrase = entry[1];
  scores[domOp] += 2.2;

  // 2) Química Elemental
  const partsA = elemParts(pa.element);
  const partsT = elemParts(pt.element);
  let sharedElem = false;
  let oppElem = false;
  const alchemicalProduct = detectAlchemicalProduct(pa.element, pt.element);
  const feedingText = isFeedingElement(pa.element, pt.element);

  if (partsA.includes('eter') || partsT.includes('eter')) {
    scores.potencializa += 0.9;
    scores.equilibra += 0.7;
    drivers.push('catálise do Éter');
  } else {
    for (const a of partsA) {
      for (const t of partsT) {
        if (a === t) sharedElem = true;
        if (isOppositeElem(a, t)) oppElem = true;
      }
    }

    if (sharedElem && !oppElem) {
      scores.potencializa += 1.5;
      drivers.push(`afinidade ${pa.elementLabel}`);
    } else if (oppElem) {
      if (aspect && (aspect.id === 'sextil' || aspect.id === 'trigono')) {
        scores.equilibra += 1.5;
        drivers.push(`opostos ${pa.elementLabel}×${pt.elementLabel} mediados em ${aspect.name}`);
      } else {
        scores.restringe += 1.6;
        drivers.push(`contraste elemental ${pa.elementLabel}×${pt.elementLabel}`);
      }
    } else if (alchemicalProduct) {
      scores.modifica += 1.45;
      if (feedingText) scores.potencializa += 0.65;
      drivers.push(`fusão em ${alchemicalProduct.split(' (')[0]}`);
    }
  }

  // 3) Dinâmica assimétrica da Tria Prima
  let sameTria = false;
  if (pa.tria === pt.tria) {
    sameTria = true;
    scores.potencializa += 1.05;
  } else if (pa.tria === 'sal' && pt.tria === 'enxofre') {
    // Sal comprime/freia Enxofre
    scores.restringe += 1.35;
    drivers.push('Sal contendo Enxofre');
  } else if (pa.tria === 'enxofre' && pt.tria === 'sal') {
    // Enxofre aquece/pressiona/modifica Sal
    scores.modifica += 1.05;
    scores.restringe += 0.45;
    drivers.push('Enxofre pressionando Sal');
  } else if (pa.tria === 'mercurio') {
    // Mercúrio atua como ponte/mediador natural
    scores.equilibra += 1.25;
    drivers.push('mediação de Mercúrio');
  } else if (pt.tria === 'mercurio') {
    // Enxofre acelera Mercúrio; Sal estabiliza Mercúrio
    if (pa.tria === 'enxofre') scores.potencializa += 0.65;
    else scores.equilibra += 0.7;
  }

  // 4) Modulação do Aspecto Angular 3D (se presente)
  if (aspect) {
    if (aspect.id === 'conjuncao') {
      scores.potencializa += 1.4 * aspect.strength;
      drivers.push(`${aspect.symbol} ${aspect.angle}° ${aspect.name}`);
    } else if (aspect.id === 'trigono') {
      scores.potencializa += 0.9 * aspect.strength;
      scores.equilibra += 0.9 * aspect.strength;
      drivers.push(`${aspect.symbol} ${aspect.angle}° ${aspect.name}`);
    } else if (aspect.id === 'sextil') {
      scores.equilibra += 1.15 * aspect.strength;
      scores.potencializa += 0.45 * aspect.strength;
      drivers.push(`${aspect.symbol} ${aspect.angle}° ${aspect.name}`);
    } else if (aspect.id === 'quadratura') {
      scores.restringe += 1.35 * aspect.strength;
      scores.modifica += 0.45 * aspect.strength;
      drivers.push(`${aspect.symbol} ${aspect.angle}° ${aspect.name}`);
    } else if (aspect.id === 'quincuncio') {
      scores.modifica += 1.55 * aspect.strength;
      drivers.push(`${aspect.symbol} ${aspect.angle}° ${aspect.name}`);
    } else if (aspect.id === 'oposicao') {
      scores.restringe += 1.55 * aspect.strength;
      if (pa.tria === 'mercurio' || pt.tria === 'mercurio') scores.equilibra += 0.6;
      drivers.push(`${aspect.symbol} ${aspect.angle}° ${aspect.name}`);
    }
  }

  // 5) Viés sutil da Face Cúbica (em constelações de 6 faces)
  if (faceMeta) {
    scores[faceMeta.biasOp] += 0.35;
  }

  // Seleciona operador dominante
  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const op = ranked[0][0];
  const topScore = ranked[0][1];
  const totalScore = ranked.reduce((acc, [, v]) => acc + v, 0) || 1;
  const strength = Math.max(0.25, Math.min(1, Number((topScore / Math.max(3.6, totalScore * 0.68)).toFixed(2))));

  // Regra não-moral de saturação: potencialização excessiva sem freio (mesmo elemento + mesma Tria ou Conjunção forte)
  const highIntensity =
    actor.intensity !== null && target.intensity !== null && (actor.intensity + target.intensity) * 0.5 >= 68;
  const saturated =
    op === 'potencializa' &&
    ((sharedElem && sameTria && pa.tria !== 'mercurio') ||
      (aspect && aspect.id === 'conjuncao' && sharedElem) ||
      (pa.domain === pt.domain && sameTria && highIntensity));

  const meta = INTERACTION_OPS[op];
  const label = saturated ? 'Hiper-potencializa (Satura)' : meta.label;
  const shortLabel = saturated ? 'Satura' : meta.shortLabel;
  const symbol = saturated ? '▲!' : meta.symbol;
  const color = saturated ? '#f97316' : meta.color;

  // Constrói frase interpretativa limpa
  const reasonStr = drivers.slice(0, 2).join(' · ');
  let summary = '';
  if (saturated) {
    summary = `${actor.shortName} satura ${target.shortName}: ${domPhrase}, mas o acúmulo de ${pa.elementLabel}/${pa.triaShort} exige contrapeso para não virar excesso.`;
  } else if (op === 'modifica' && alchemicalProduct) {
    summary = `${actor.shortName} modifica ${target.shortName} (${alchemicalProduct}): ${domPhrase}.`;
  } else {
    summary = `${actor.shortName} ${meta.verb} ${target.shortName}: ${domPhrase}${reasonStr ? ` (${reasonStr})` : ''}.`;
  }

  return {
    op,
    label,
    shortLabel,
    verb: saturated ? 'satura' : meta.verb,
    symbol,
    color,
    role: saturated ? 'Amplificação Extrema / Saturação' : meta.role,
    saturated,
    strength,
    scores: {
      potencializa: Number(scores.potencializa.toFixed(2)),
      restringe: Number(scores.restringe.toFixed(2)),
      equilibra: Number(scores.equilibra.toFixed(2)),
      modifica: Number(scores.modifica.toFixed(2)),
    },
    alchemicalProduct,
    drivers,
    summary,
  };
}

/**
 * Avalia um par completo (A ↔ B) nos dois sentidos (A → B e B → A),
 * destacando simetria ou assimetria relacional.
 */
export function evaluatePairInteraction(rawA, rawB, context = {}) {
  const signA = normalizeSignInput(rawA);
  const signB = normalizeSignInput(rawB);
  if (!signA || !signB) return null;

  const aToB = evaluateDirectedInteraction(signA, signB, {
    ...context,
    faceId: context.faceA || context.faceId || null,
  });
  const bToA = evaluateDirectedInteraction(signB, signA, {
    ...context,
    faceId: context.faceB || null,
  });

  const symmetric = aToB.op === bToA.op && aToB.saturated === bToA.saturated;
  const dominant = aToB.strength >= bToA.strength ? aToB : bToA;
  const alchemicalProduct = aToB.alchemicalProduct || bToA.alchemicalProduct || null;

  let pairHeadline = '';
  if (symmetric) {
    if (aToB.saturated) pairHeadline = 'Saturação Mútua (Acúmulo Extremo)';
    else if (aToB.op === 'potencializa') pairHeadline = 'Potencialização Mútua';
    else if (aToB.op === 'restringe') pairHeadline = 'Restrição Mútua (Bloqueio / Atrito)';
    else if (aToB.op === 'equilibra') pairHeadline = 'Equilíbrio Recíproco';
    else pairHeadline = alchemicalProduct ? `Transmutação Mútua · ${alchemicalProduct.split(' (')[0]}` : 'Modificação Mútua';
  } else {
    pairHeadline = `Assimétrico: ${signA.shortName} ${aToB.verb} ↔ ${signB.shortName} ${bToA.verb}`;
  }

  const essenceClause =
    signA.essence && signB.essence
      ? ` Em termos simbólicos concretos: ${signA.shortName} (${signA.category}: ${signA.essence}) encontra ${signB.shortName} (${signB.category}: ${signB.essence}).`
      : '';

  const pairSummary = symmetric
    ? `${signA.shortName} e ${signB.shortName} se ${aToB.op === 'potencializa' ? 'potencializam' : aToB.op === 'restringe' ? 'restringem' : aToB.op === 'equilibra' ? 'equilibram' : 'modificam'} mutuamente. ${aToB.summary}${essenceClause}`
    : `${aToB.summary} Em retorno, ${bToA.summary}${essenceClause}`;

  return {
    signA,
    signB,
    aToB,
    bToA,
    symmetric,
    dominantOp: dominant.op,
    dominantColor: dominant.color,
    dominantSymbol: dominant.symbol,
    saturated: aToB.saturated || bToA.saturated,
    alchemicalProduct,
    pairHeadline,
    pairSummary,
  };
}

/**
 * Determina a ordem de preferência das 6 faces de um cubo apontando de `fromPos` para `toPos`.
 * Retorna faces válidas cujo cosseno direcional permite conexão física sem forçar ângulo traseiro.
 */
export function rankFacesBetween(fromPos, toPos) {
  const dx = toPos.x - fromPos.x;
  const dy = toPos.y - fromPos.y;
  const dz = toPos.z - fromPos.z;
  const dist = Math.hypot(dx, dy, dz) || 1;

  const candidates = [
    { face: dx >= 0 ? '+X' : '-X', align: Math.abs(dx) / dist },
    { face: dy >= 0 ? '+Y' : '-Y', align: Math.abs(dy) / dist },
    { face: dz >= 0 ? '+Z' : '-Z', align: Math.abs(dz) / dist },
  ].sort((a, b) => b.align - a.align);

  // A face dominante sempre é válida; faces secundárias (diagonais) só se alinham se componente >= 0.36
  return candidates.filter((c, idx) => idx === 0 || c.align >= 0.36);
}

/**
 * Calcula o Campo Relacional Composto de um nodo conectado a 0..6 vizinhos (nas 6 faces do seu bloco).
 * Permite ler como MÚLTIPLOS pares agindo sobre o mesmo nodo se somam, se cancelam ou se transmutam!
 */
export function computeNodeConstellationField(nodeIndex, items, edges) {
  const faceSlots = {
    '+Y': null,
    '-Y': null,
    '+X': null,
    '-X': null,
    '+Z': null,
    '-Z': null,
  };

  const incoming = [];
  const outgoing = [];
  const countsIn = { potencializa: 0, restringe: 0, equilibra: 0, modifica: 0, saturated: 0 };
  const weightsIn = { potencializa: 0, restringe: 0, equilibra: 0, modifica: 0 };

  for (const e of edges) {
    if (e.a !== nodeIndex && e.b !== nodeIndex) continue;
    const isA = e.a === nodeIndex;
    const otherIdx = isA ? e.b : e.a;
    const myFace = isA ? e.faceA : e.faceB;
    const otherFace = isA ? e.faceB : e.faceA;
    const inAct = isA ? e.interaction?.bToA : e.interaction?.aToB;
    const outAct = isA ? e.interaction?.aToB : e.interaction?.bToA;
    const otherItem = items[otherIdx];
    const otherName = otherItem ? otherItem.resolved.layers[4].cell.shortName : `N#${otherIdx + 1}`;
    const otherRoot = otherItem ? otherItem.resolved.layers[0].cell.shortName : '';

    const linkInfo = {
      neighborIndex: otherIdx,
      neighborName: otherName,
      neighborRoot: otherRoot,
      face: myFace,
      neighborFace: otherFace,
      dist: e.dist,
      aspect: e.aspect,
      incoming: inAct,
      outgoing: outAct,
      edge: e,
    };

    if (myFace && faceSlots[myFace] === null) {
      faceSlots[myFace] = linkInfo;
    }

    if (inAct) {
      incoming.push(linkInfo);
      countsIn[inAct.op]++;
      weightsIn[inAct.op] += inAct.strength;
      if (inAct.saturated) countsIn.saturated++;
    }
    if (outAct) {
      outgoing.push(linkInfo);
    }
  }

  const occupiedCount = incoming.length;
  const freeCount = Math.max(0, 6 - occupiedCount);

  // Papel estrutural conforme ocupação das 6 faces (0/6 = Isolada, 1/6 = Ponta, 2/6 = Ponte, 3..5/6 = Pivô, 6/6 = Cubo Fechado)
  let role = 'Estrela Isolada (0/6 faces)';
  let roleShort = 'Isolada';
  if (occupiedCount === 1) {
    role = 'Ponta / Vetor Terminal (1/6 face)';
    roleShort = 'Ponta';
  } else if (occupiedCount === 2) {
    role = 'Ponte / Articulador (2/6 faces)';
    roleShort = 'Ponte';
  } else if (occupiedCount >= 3 && occupiedCount <= 5) {
    role = `Pivô de Convergência (${occupiedCount}/6 faces)`;
    roleShort = 'Pivô';
  } else if (occupiedCount >= 6) {
    role = 'Cubo Fechado · Núcleo Pleno (6/6 faces)';
    roleShort = 'Cubo 6/6';
  }

  // Detecta eixos opostos ocupados simultaneamente (+X/-X, +Y/-Y, +Z/-Z)
  const axialPatterns = [];
  const axisPairs = [
    ['+Y', '-Y', 'Eixo Vertical (Enxofre ↔ Sal)'],
    ['+X', '-X', 'Eixo Lateral X (Ar ↔ Forja)'],
    ['+Z', '-Z', 'Eixo Frontal Z (Água ↔ Fogo)'],
  ];

  for (const [f1, f2, axisLabel] of axisPairs) {
    const l1 = faceSlots[f1];
    const l2 = faceSlots[f2];
    if (l1 && l2 && l1.incoming && l2.incoming) {
      const op1 = l1.incoming.op;
      const op2 = l2.incoming.op;
      if (op1 === 'restringe' && op2 === 'restringe') {
        axialPatterns.push({
          axis: axisLabel,
          kind: 'compressao',
          label: `Compressão Axial em ${axisLabel}`,
          detail: `N#${l1.neighborIndex + 1} (${f1}) e N#${l2.neighborIndex + 1} (${f2}) restringem este nodo em pinça por faces opostas.`,
        });
      } else if (
        (op1 === 'potencializa' && op2 === 'restringe') ||
        (op1 === 'restringe' && op2 === 'potencializa')
      ) {
        axialPatterns.push({
          axis: axisLabel,
          kind: 'cabo_de_guerra',
          label: `Cabo de Guerra em ${axisLabel}`,
          detail: `N#${l1.neighborIndex + 1} (${f1}: ${l1.incoming.shortLabel}) e N#${l2.neighborIndex + 1} (${f2}: ${l2.incoming.shortLabel}) puxam o nodo em direções opostas.`,
        });
      } else if (op1 === 'equilibra' || op2 === 'equilibra' || (op1 === 'potencializa' && op2 === 'potencializa')) {
        axialPatterns.push({
          axis: axisLabel,
          kind: 'eixo_estavel',
          label: `Eixo Sustentado em ${axisLabel}`,
          detail: `N#${l1.neighborIndex + 1} (${f1}) e N#${l2.neighborIndex + 1} (${f2}) formam um eixo contínuo atravessando este bloco.`,
        });
      } else {
        axialPatterns.push({
          axis: axisLabel,
          kind: 'eixo_alquimico',
          label: `Eixo Transmutativo em ${axisLabel}`,
          detail: `N#${l1.neighborIndex + 1} (${f1}: ${l1.incoming.shortLabel}) e N#${l2.neighborIndex + 1} (${f2}: ${l2.incoming.shortLabel}) reconfiguram o nodo pelos dois lados.`,
        });
      }
    }
  }

  // Estado resultante líquido das forças combinadas (1..6 vizinhos)
  let netState = {
    id: 'autonomo',
    label: 'Força Autônoma',
    color: '#94a3b8',
    summary: 'Nenhuma das 6 faces conectou-se a vizinhos neste marco — o signo opera de forma independente, sem amplificação nem freio externo.',
  };

  if (occupiedCount > 0) {
    const pot = weightsIn.potencializa;
    const res = weightsIn.restringe;
    const eq = weightsIn.equilibra;
    const mod = weightsIn.modifica;
    const hasCompression = axialPatterns.some(p => p.kind === 'compressao');

    if ((countsIn.potencializa >= 3 || countsIn.saturated >= 2 || (countsIn.saturated >= 1 && pot >= 1.6)) && res < 0.7 && eq < 0.7) {
      netState = {
        id: 'saturado_rede',
        label: 'Saturado por Acúmulo em Rede',
        color: '#f97316',
        summary: `Recebe forte amplificação em ${countsIn.potencializa} face(s) sem contrapeso proporcional: alta potência concentrada, mas em risco de transbordamento/sombra.`,
      };
    } else if (hasCompression || (res > pot + 0.5 && res >= mod && res >= eq)) {
      netState = {
        id: 'contido',
        label: hasCompression ? 'Comprimido em Pinça Axial' : 'Contido / Sob Freio',
        color: '#ef4444',
        summary: `A rede exerce contenção predominante (${countsIn.restringe} face(s) restringindo): o signo precisa vencer atrito ou operar dentro de limites estritos.`,
      };
    } else if (pot > res + 0.35 && pot >= mod && pot >= eq) {
      netState = {
        id: 'exaltado_rede',
        label: res > 0 ? 'Potencializado com Freio Lúcido' : 'Exaltado pela Rede',
        color: '#22c55e',
        summary: res > 0
          ? `Recebe impulso de ${countsIn.potencializa} face(s) enquanto ${countsIn.restringe} face(s) dão contorno — força alta e direcionada.`
          : `Amplificado em ${countsIn.potencializa} face(s): o signo atua com alcance e clareza elevados na constelação.`,
      };
    } else if (mod >= pot && mod >= res && mod >= eq && countsIn.modifica > 0) {
      netState = {
        id: 'transmutado',
        label: 'Em Transmutação Composta',
        color: '#c084fc',
        summary: `Modificado por ${countsIn.modifica} face(s) vizinha(s): a natureza original do signo é redirecionada e ganha função alquímica nova na rede.`,
      };
    } else if (eq > 0 && (countsIn.equilibra >= 2 || Math.abs(pot - res) <= 0.6)) {
      netState = {
        id: 'equilibrado',
        label: 'Em Equilíbrio Dinâmico',
        color: '#38bdf8',
        summary: `As ${occupiedCount} faces conectadas se compensam (${countsIn.potencializa}▲ · ${countsIn.restringe}■ · ${countsIn.equilibra}⚖ · ${countsIn.modifica}◈), mantendo o nodo estável.`,
      };
    } else {
      netState = {
        id: 'dialetico',
        label: 'Em Dialética Multipolar',
        color: '#fbbf24',
        summary: `Recebe vetores mistos em ${occupiedCount}/6 faces (${countsIn.potencializa}▲ · ${countsIn.restringe}■ · ${countsIn.equilibra}⚖ · ${countsIn.modifica}◈) — ponto de síntese ativa.`,
      };
    }
  }

  return {
    nodeIndex,
    occupiedCount,
    freeCount,
    role,
    roleShort,
    faceSlots,
    incoming,
    outgoing,
    countsIn,
    axialPatterns,
    netState,
  };
}

/**
 * Resume a dinâmica relacional de uma Constelação inteira (2..N nodos, múltiplos pares e pivôs de até 6 faces).
 */
export function summarizeConstellationDynamics(constellationNodes, compEdges, nodeFields) {
  const opCounts = { potencializa: 0, restringe: 0, equilibra: 0, modifica: 0 };
  let saturatedEdges = 0;
  let asymmetricEdges = 0;

  for (const e of compEdges) {
    if (!e.interaction) continue;
    opCounts[e.interaction.aToB.op]++;
    opCounts[e.interaction.bToA.op]++;
    if (e.interaction.saturated) saturatedEdges++;
    if (!e.interaction.symmetric) asymmetricEdges++;
  }

  // Encontra o pivô (nodo com mais faces conectadas nesta constelação)
  let hubField = null;
  for (const nIdx of constellationNodes) {
    const f = nodeFields[nIdx];
    if (f && (!hubField || f.occupiedCount > hubField.occupiedCount)) {
      hubField = f;
    }
  }

  const ranked = Object.entries(opCounts).sort((a, b) => b[1] - a[1]);
  const domOp = ranked[0][0];
  const totalDir = ranked.reduce((acc, [, v]) => acc + v, 0) || 1;
  const domRatio = ranked[0][1] / totalDir;

  let regimeLabel = 'Rede em Dialética Mista';
  let regimeColor = '#fbbf24';
  if (saturatedEdges > 0 && domOp === 'potencializa') {
    regimeLabel = 'Rede em Alta Concentração / Saturação';
    regimeColor = '#f97316';
  } else if (domRatio >= 0.42) {
    const map = {
      potencializa: ['Rede Potencializadora', '#22c55e'],
      restringe: ['Rede em Contenção / Prova', '#ef4444'],
      equilibra: ['Rede Equilibrada / Harmônica', '#38bdf8'],
      modifica: ['Rede Alquímica / Transmutativa', '#c084fc'],
    };
    [regimeLabel, regimeColor] = map[domOp];
  }

  const hubTxt =
    hubField && hubField.occupiedCount >= 2
      ? ` Eixo central em N#${hubField.nodeIndex + 1} (${hubField.occupiedCount}/6 faces · ${hubField.netState.label}).`
      : '';

  const asymTxt =
    asymmetricEdges > 0
      ? ` ${asymmetricEdges} elo(s) assimétrico(s) onde um signo age diferente do retorno.`
      : '';

  return {
    opCounts,
    saturatedEdges,
    asymmetricEdges,
    hubNodeIndex: hubField ? hubField.nodeIndex : constellationNodes[0],
    hubFaces: hubField ? hubField.occupiedCount : 0,
    regimeLabel,
    regimeColor,
    summary: `${regimeLabel} (${opCounts.potencializa}▲ · ${opCounts.restringe}■ · ${opCounts.equilibra}⚖ · ${opCounts.modifica}◈).${hubTxt}${asymTxt}`,
  };
}

/**
 * Resume o efeito acumulado das interações verticais no caminho B1 → B2 → ... → Bk
 */
export function summarizeVerticalInteractions(stepInteractions) {
  if (!stepInteractions || stepInteractions.length === 0) {
    return {
      dominantOp: 'equilibra',
      label: 'Camada-Raiz',
      color: '#94a3b8',
      counts: { potencializa: 0, restringe: 0, equilibra: 0, modifica: 0 },
      summary: 'Bloco primário sem camadas superiores incidindo sobre ele.',
    };
  }

  const counts = { potencializa: 0, restringe: 0, equilibra: 0, modifica: 0 };
  const weights = { potencializa: 0, restringe: 0, equilibra: 0, modifica: 0 };
  let anySat = false;

  stepInteractions.forEach((it, idx) => {
    if (!it) return;
    const w = 1.2 - idx * 0.12;
    counts[it.op]++;
    weights[it.op] += it.strength * w;
    if (it.saturated) anySat = true;
  });

  const domOp = Object.entries(weights).sort((a, b) => b[1] - a[1])[0][0];
  const meta = INTERACTION_OPS[domOp];
  const label = anySat && domOp === 'potencializa' ? 'Caminho Saturador' : `Caminho que ${meta.label}`;
  const color = anySat && domOp === 'potencializa' ? '#f97316' : meta.color;
  const last = stepInteractions[stepInteractions.length - 1];

  return {
    dominantOp: domOp,
    saturated: anySat && domOp === 'potencializa',
    label,
    symbol: anySat && domOp === 'potencializa' ? '▲!' : meta.symbol,
    color,
    counts,
    lastStep: last,
    summary: last ? last.summary : '',
  };
}

/**
 * Avalia o Arco Temporal de um mesmo nodo: Passado (+50%) → Presente (0%) → Futuro (-50% / Órbita)
 */
export function evaluateTemporalArc(node) {
  let pastToPresent = null;
  let presentToFuture = null;

  if (node.past && node.present) {
    const aspect = computeVectorAspect(node.past.pos, node.present.pos);
    pastToPresent = evaluateDirectedInteraction(node.past.resolved, node.present.resolved, {
      aspect,
      mode: 'temporal',
    });
  }
  if (node.present && node.future) {
    const aspect = computeVectorAspect(node.present.pos, node.future.pos);
    presentToFuture = evaluateDirectedInteraction(node.present.resolved, node.future.resolved, {
      aspect,
      mode: 'temporal',
    });
  }

  return { pastToPresent, presentToFuture };
}

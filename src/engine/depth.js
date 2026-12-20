// Motor de Leitura Profunda em 4 Dimensões (Prática · Esotérica · Psicológica · Filosófica)
// + Gerador de Links de Referência Aberta (Wikipédia PT/EN, Morte Súbita, Hermetic Library, World History)
// Complementa e aprofunda — sem substituir — a leitura estrutural da Matriz Cúbica Fractal.

import { getSemanticProfile } from './semantics.js';
import { evaluateTemporalArc } from './interactions.js';

// ===== 1) LENTES DE PROFUNDIDADE POR DOMÍNIO FUNCIONAL =====
const DOMAIN_DEPTH = {
  impulso: {
    pratica: 'Pede iniciativa concreta, corte de adiamentos e foco em um alvo específico. A energia rende melhor quando convertida em movimento mensurável e coragem executiva, evitando dispersar força em várias frentes simultâneas.',
    esoterica: 'Opera como centelha ígnea de ignição (Princípio Ativo / Vontade Direcionada). Na tradição hermética, representa o instante em que a intenção deixa a latência e rompe a inércia da matéria para inaugurar um vetor novo.',
    psicologica: 'Mobiliza a libido de conquista, a afirmação do ego saudável e a energia vital bruta. Quando inconsciente, aparece como impaciência, reatividade defensiva ou necessidade de provar valor pela pressa.',
    filosofica: 'Coloca em questão a relação entre potência e ato: todo começo exige assumir o risco do erro, pois esperar certeza absoluta é apenas uma forma sofisticada de paralisia.',
  },
  vinculo: {
    pratica: 'Chama atenção para alianças, reciprocidade, negociação estética e acordos afetivos ou profissionais. O resultado depende da qualidade da troca: nutrir o que é mútuo e revisar onde há concessão excessiva ou apego.',
    esoterica: 'Atua pelo princípio hermético da Atração e da Coesão Magnética (a força venusiana que une opostos em forma harmônica). Sela pactos sutis entre mundos e traduz o desejo em beleza manifesta.',
    psicologica: 'Toca o território do apego, do espelhamento afetivo, da busca por pertencimento e da projeção da Anima/Animus. Convida a distinguir conexão genuína de dependência emocional ou carência mascarada de afeto.',
    filosofica: 'Lembra que ninguém se realiza isolado: o encontro com o outro é o espelho onde reconhecemos nossos limites, nossos valores e a diferença entre amar livremente e possuir.',
  },
  estrutura: {
    pratica: 'Exige método, constância, limites claros, orçamento de tempo/recursos e consolidação de bases. É terreno de construção durável — menos sobre velocidade e mais sobre sustentação de longo prazo.',
    esoterica: 'Expressa a lei saturnina da Forma e da Cristalização (Sal filosófico): o recipiente alquímico (vaso hermético) que impede a energia sutil de evaporar antes de completar sua obra.',
    psicologica: 'Trabalha o superego construtivo, a segurança interna e a capacidade de conter impulsos sem repressão rígida. Na sombra, manifesta-se como medo do novo, controle excessivo ou apego a rotinas já mortas.',
    filosofica: 'Evoca o paradoxo da liberdade: fronteiras conscientes não são prisões, mas o contorno que dá forma, peso e dignidade à existência — desde que não confundamos o alicerce com o teto.',
  },
  ruptura: {
    pratica: 'Sinaliza quebra necessária de padrões desgastados, decisões cirúrgicas e encerramento de compromissos que já não se sustentam. Adiar o corte apenas aumenta o custo do colapso inevitável.',
    esoterica: 'Corresponde à força marcial/uraniana da Separação (Solve) e do relâmpago que limpa o campo antes da semeadura. Na alquimia, nada se transmuta sem antes desfazer a casca antiga.',
    psicologica: 'Confronta defesas cristalizadas do ego, provocando catarse e queda de ilusões confortáveis. O desconforto não é punição, mas o atrito natural de abandonar uma identidade que ficou pequena.',
    filosofica: 'Propõe que destruir o obsoleto é parte inseparável de criar: a crise revela o que era apenas fachada e preserva apenas o que tem raiz verdadeira.',
  },
  lucidez: {
    pratica: 'Favorece análise fria, comunicação transparente, escrita, estudo estratégico e revisão de contratos ou planos. Antes de agir, vale nomear exatamente os fatos e separar hipótese de evidência.',
    esoterica: 'Manifesta a corrente mercurial do Logos, da Palavra que ordena o caos e da visão panorâmica do Ar. É o poder simbólico de dar nome às forças — e, ao nomeá-las, adquirir domínio lúcido sobre elas.',
    psicologica: 'Ativa a função pensamento e o observador interno capaz de se distanciar da tempestade emocional. Seu risco é a hiper-racionalização: explicar tudo perfeitamente para não sentir nem arriscar.',
    filosofica: 'Investiga o valor da verdade como instrumento de liberdade: compreender o mapa não substitui caminhar o território, mas impede repetir os mesmos labirintos de olhos fechados.',
  },
  misterio: {
    pratica: 'Indica que há informações ainda ocultas, processos em gestação silenciosa ou fatores de bastidor que pedem paciência e observação fina antes de conclusões definitivas.',
    esoterica: 'Abre o véu lunar e abissal do Limiar — o domínio do silêncio iniciático, dos sonhos, da incubação e da percepção que precede a linguagem racional.',
    psicologica: 'Traz à tona conteúdos do inconsciente profundo, memórias sutis e intuições que o ego linear tenta ignorar. O equilíbrio está em escutar o simbólico sem se perder em fantasias ou paranoias.',
    filosofica: 'Honra os limites do saber humano: nem tudo o que é real é imediatamente visível, e saber conviver com a pergunta aberta sem ansiedade é sinal de maturidade.',
  },
  transmutacao: {
    pratica: 'Aponta um processo real de adaptação, cura, reciclagem de recursos ou reinvenção de método. Em vez de descartar o problema, o ganho vem de converter a dificuldade atual em matéria-prima para a próxima fase.',
    esoterica: 'É o coração da Grande Obra Alquímica (Solve et Coagula): fermentação, destilação e renascimento cíclico onde a densidade bruta (Nigredo) é refinada até virar ouro vivo.',
    psicologica: 'Representa a integração da sombra e o luto fértil de ciclos encerrados. A psique reorganiza feridas, falhas ou crises em sabedoria encarnada e resiliência autêntica.',
    filosofica: 'Ensina a ética da impermanência ativa: nada se perde na natureza simbólica — tudo se transforma quando aceitamos participar conscientemente da mudança em vez de resistir a ela.',
  },
  abundancia: {
    pratica: 'Sinaliza fase de colheita, expansão de alcance, generosidade estratégica e circulação de recursos ou oportunidades. Exige boa medida para reinvestir e partilhar sem inflar expectativas.',
    esoterica: 'Carrega a bênção jupiteriana da Multiplicação e da Cornucópia: a energia que floresce quando um ciclo é alimentado em harmonia com seu propósito.',
    psicologica: 'Expande a confiança básica na vida e dissolve a mentalidade de escassez. Sob excesso, pode despertar inflação do ego, indulgência ou promessas maiores do que a base suporta.',
    filosofica: 'Convida a refletir sobre suficiência e proporção: prosperidade real não é acúmulo estático, mas fluxo fértil que enriquece quem dá e quem recebe.',
  },
  soberania: {
    pratica: 'Chama você ao centro de comando: assumir responsabilidade direta, definir critérios justos, liderar pelo exemplo e sustentar a própria palavra sem terceirizar escolhas cruciais.',
    esoterica: 'Reflete o eixo solar de Tiphareth e da Coroa: a autoridade legítima que nasce do alinhamento entre vontade superior, coração íntegro e ação concreta.',
    psicologica: 'Expressa a individuação madura (o Self organizando a personalidade) em oposição ao autoritarismo frágil. Pede firmeza sem rigidez e dignidade sem isolamento orgulhoso.',
    filosofica: 'Questiona o que significa governar a si mesmo: verdadeira soberania não é dominar os outros, mas responder com integridade pelo próprio centro em meio às pressões externas.',
  },
  fluxo: {
    pratica: 'Recomenda mobilidade, flexibilidade de agenda, escuta do ritmo certo e abertura a trocas, viagens ou ajustes rápidos de rota. Forçar o passo ou travar demais rompe a cadência natural.',
    esoterica: 'Encarna a corrente viva das Águas e dos Ventos de Travessia — a arte taoista e mercurial de navegar correntes sutis sem lutar contra a maré.',
    psicologica: 'Estimula adaptabilidade emocional e confiança no processo contínuo, reduzindo a ansiedade de controle. Seu desafio é manter uma âncora interna para que flexibilidade não vire deriva.',
    filosofica: 'Dialoga com o devir heraclitiano: o rio nunca é o mesmo, e a sabedoria consiste em discernir quando sustentar o leme e quando deixar a correnteza revelar o próximo meandro.',
  },
};

// ===== 2) CONTEXTO ESOTÉRICO / CULTURAL POR CATEGORIA (557 ENTRADAS) =====
const CATEGORY_LENS = {
  'Clima-Raiz': 'camada atmosférica primária onde os 4 Elementos e suas 4 fusões se articulam nos 3 andares da Tria Prima',
  'Operações Alquímicas': 'etapa clássica do laboratório alquímico (Dom Pernety / tradição hermética) que define como a matéria psíquica e concreta é trabalhada',
  'Fases da Obra': 'macroestágio cromático da Grande Obra (Magnum Opus) que marca a temperatura espiritual do ciclo',
  'Arquétipos de Jung': 'padrão estrutural do inconsciente coletivo descrito pela psicologia analítica de C. G. Jung',
  Planetas: 'inteligência planetária que dita o ritmo, o impulso e a qualidade energética da ação no plano arquetípico',
  'Signos do Zodíaco': 'modo de expressão arquetípica que tinge o comportamento com seu elemento e modalidade zodiacal',
  'Casas Astrológicas': 'palco concreto da vida onde o fenômeno se manifesta no cotidiano (identidade, recursos, vínculos, vocação, limiar)',
  'Nodos Lunares': 'eixo evolutivo entre memória kármica/hábito já dominado (Cauda) e fronteira de crescimento desconhecida (Cabeça)',
  'Kabbalah (Árvore)': 'emanação da Árvore da Vida (Etz Chaim), indicando em que esfera de consciência a força se organiza entre o Divino e a matéria',
  'Mundos Cabalísticos': 'plano de densidade da emanação cabalística (Emanação, Criação, Formação ou Ação)',
  Qliphoth: 'casca ou excesso estrutural da Árvore (Sitra Achra): revela onde a luz transbordou do vaso e exige contenção lúcida para não virar sombra descontrolada',
  'Alfabeto Hebraico': 'letra-força do Sefer Yetzirah (3 Mães, 7 Duplas, 12 Simples), funcionando como ponte viva entre as esferas da Árvore',
  'Tarot · Maiores': 'arcano maior da jornada iniciática: ponto de virada arquetípico que transcende a rotina imediata',
  'Tarot · Corte': 'personalidade operacional ou postura madura/imatura diante da situação (elemento aplicado em ação humana)',
  'Tarot · Menores': 'situação concreta e numerológica do cotidiano no naipe elemental correspondente (Paus, Copas, Espadas ou Ouros)',
  'Enoquiano · Tábuas/Letras': 'glifo da magia angélica de John Dee e Edward Kelley, operando como código vibracional das Torres de Vigia elementais',
  'Enoquiano · Éteres': 'um dos 30 Aethyrs da visão enoquiana — camada sutil de consciência que vai da matéria densa (TEX) à unidade fonte (LIL)',
  'Elder Futhark': 'runa do alfabeto sagrado germânico-nórdico, lida como força viva de destino (Ørlög), conselho direto e poder operacional',
  'Yggdrasil / Wyrd': 'mundo da Árvore Cósmica nórdica ou a própria teia do Wyrd, situando o evento na cosmologia do destino tecido pelas ações',
  'Baralho Cigano': 'lâmina objetiva do sistema Lenormand, traduzindo forças abstratas em eventos tangíveis, encontros e sinais práticos do dia a dia',
  '72 Anjos': 'inteligência do Shem HaMephorash (os 72 Nomes derivados do Êxodo), operando como força organizadora, lúcida e expansiva em seu Coro Angélico',
  '72 Goetia': 'força telúrica e especializada da Clavícula Menor de Salomão (Ars Goetia): potência bruta, desejo, ambição e maestria prática que exige clareza de comando e contorno firme',
  'Panteão Nórdico': 'divindade do mito escandinavo — marcada pela coragem diante do destino, pela honra e pela aceitação lúcida dos ciclos',
  'Panteão Egípcio': 'Neter da cosmologia kemética — expressão de Ma’at (ordem cósmica), transmutação solar e travessia entre visível e invisível',
  'Panteão Greco-Romano': 'arquétipo olímpico ou ctônico do Mediterrâneo clássico — espelho das paixões humanas, da medida (métron) e da hybris',
  'Panteão Afro-brasileiro': 'Orixá — força viva da natureza (Axé) na tradição iorubá/afro-brasileira, integrando corpo, ancestralidade, território e equilíbrio comunitário',
};

const TRIA_DEPTH_PHRASE = {
  enxofre: 'sob o regime do Enxofre (ativo, volátil, expansivo — acelera e expõe)',
  mercurio: 'sob o regime de Mercúrio (mediador, fluido, comunicante — adapta e conecta)',
  sal: 'sob o regime do Sal (fixador, denso, estruturante — cristaliza e dá peso real)',
};

const POLARITY_DEPTH = {
  exaltacao: 'em Exaltação (fluxo limpo e alinhamento vetorial favorável, onde a virtude do signo se expressa com baixa resistência)',
  abertura: 'em Abertura (via prática disponível que responde bem à iniciativa consciente e ao ajuste fino)',
  prova: 'em Prova Dinâmica (fricção transversal que testa consistência e exige ação deliberada para destravar)',
  detrimento: 'em Detrimento / Sombra Emergente (inversão ou compressão vetorial onde a facilidade natural do signo vira teste, excesso ou bloqueio até ser conscientemente integrada)',
};

function polarityKeyFromLabel(label = '') {
  const s = label.toLowerCase();
  if (s.includes('exalta')) return 'exaltacao';
  if (s.includes('abertura')) return 'abertura';
  if (s.includes('detrimento')) return 'detrimento';
  return 'prova';
}

function lowerFirst(str = '') {
  if (!str) return '';
  return str.charAt(0).toLowerCase() + str.slice(1);
}

/**
 * Extrai a essência simbólica real de uma descrição (removendo prefixos estruturais
 * como "Entidade nº 44 da Goetia (fatia Sal...)." ou "Anjos (Yesod) (fatia Enxofre...).").
 * Quando maxLen === 0, retorna a essência completa sem truncamento.
 * Quando maxLen > 0, corta apenas em fronteira de palavra (nunca no meio de uma palavra).
 */
export function extractSymbolicEssence(desc = '', maxLen = 0) {
  if (!desc) return '';
  let clean = desc.replace(/\s+/g, ' ').trim();
  // Remove prefixos técnicos de fatia/quadrante de B5
  clean = clean.replace(/^Entidade nº \d+ da Goetia \([^)]*\)\.\s*/i, '');
  clean = clean.replace(/^[^.]+\(fatia [^)]*\)\.\s*/i, '');
  // Remove prefixo de título/direção da Goetia ("Marquês · Leste · ") para ir direto aos atributos simbólicos
  clean = clean.replace(/^(?:Rei|Duque|Príncipe|Marquês|Presidente|Conde|Cavaleiro)(?:\/[A-Za-zÀ-ÿ]+)?\s*·\s*(?:(?:Leste|Oeste|Norte|Sul)\s*·\s*)?/i, '');
  clean = clean.replace(/\.$/, '').trim();

  if (!maxLen || clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  const safe = lastSpace > Math.floor(maxLen * 0.55) ? cut.slice(0, lastSpace) : cut;
  return `${safe.replace(/[,;:\-·\s]+$/, '')}…`;
}

/**
 * Gera a leitura profunda em 4 dimensões (Prática, Esotérica, Psicológica, Filosófica)
 * para uma célula isolada (Signo Puro) ou contextualizada por suas Faces Herdadas (quando `interp` é passado).
 */
export function buildCellDepthReading(cell, level, interp = null) {
  const prof = getSemanticProfile(cell, level);
  const base = DOMAIN_DEPTH[prof.domain] || DOMAIN_DEPTH.fluxo;
  const catDesc = CATEGORY_LENS[cell.category] || 'símbolo arquetípico integrado à matriz';
  const hasPath = Boolean(interp && interp.stack && interp.stack.length > 1);

  if (!hasPath) {
    return {
      pratica: `${base.pratica} Em "${cell.name}" (${prof.elementLabel} · ${prof.triaShort}), observe onde ${prof.flow} pode ser aplicado hoje sem cair em ${prof.tension}.`,
      esoterica: `"${cell.name}" atua como ${catDesc}. Opera ${TRIA_DEPTH_PHRASE[prof.tria]} no elemento ${prof.elementLabel}: ${cell.description}`,
      psicologica: `${base.psicologica} A pergunta-guia deste signo puro é: "${prof.question}"`,
      filosofica: `${base.filosofica} Como arquétipo isolado, "${cell.name}" representa uma lei neutra da experiência — nem benigna nem maligna em si, mas reveladora conforme a medida com que é vivida.`,
    };
  }

  const root = interp.stack[0];
  const parent = interp.stack[interp.stack.length - 2];
  const b2Layer = interp.stack.length >= 3 ? interp.stack[1] : null;
  const b3Layer = interp.stack.length >= 4 ? interp.stack[2] : null;
  const b4Layer = interp.stack.length >= 5 ? interp.stack[3] : null;
  const vInt = interp.verticalInteraction;
  const mod = interp.intermediateModulation;
  const polKey = polarityKeyFromLabel(interp.angularPolarity?.polarityLabel);
  const polDesc = POLARITY_DEPTH[polKey];
  const fullPathLabel = interp.stack.map(s => s.cell.name).join(' › ');

  const b2Ess = b2Layer ? extractSymbolicEssence(b2Layer.cell.description, 0) : '';
  const b3Ess = b3Layer ? extractSymbolicEssence(b3Layer.cell.description, 0) : '';
  const b4Ess = b4Layer ? extractSymbolicEssence(b4Layer.cell.description, 0) : '';

  const vClause = vInt?.lastStep
    ? ` No degrau imediato, ${parent.cell.name} ${vInt.lastStep.verb} ${cell.name} (${vInt.lastStep.label.toLowerCase()}).`
    : '';

  // Modulação prática das camadas intermediárias (B2, B3, B4) + gargalo vertical
  const pracMiddleParts = [];
  if (b2Layer) pracMiddleParts.push(`em B2, "${b2Layer.cell.name}" (${b2Layer.cell.category}) direciona o método prático via ${b2Ess}`);
  if (b3Layer) pracMiddleParts.push(`em B3, "${b3Layer.cell.name}" (${b3Layer.cell.category}) define a estrutura simbólica de ${b3Ess}`);
  if (b4Layer) pracMiddleParts.push(`em B4, "${b4Layer.cell.name}" (${b4Layer.cell.category}) traduz o processo no sinal concreto de ${b4Ess}`);
  const pracMiddleClause = pracMiddleParts.length > 0 ? ` Pelo caminho intermediário: ${pracMiddleParts.join('; ')}.` : '';
  const bottleneckPractical = mod?.sharpestStep
    ? ` Atenção ao gargalo em B${mod.sharpestStep.fromLevel}→B${mod.sharpestStep.toLevel} (${mod.sharpestStep.fromName} ${mod.sharpestStep.interaction.symbol} ${mod.sharpestStep.interaction.verb} ${mod.sharpestStep.toName}): destravar essa passagem libera toda a pilha.`
    : '';

  // Descida esotérica/alquímica passo a passo (B1 → B2 → B3 → B4 → B5)
  const esoSteps = [];
  if (b2Layer) {
    const op = b2Layer.interaction ? `${b2Layer.interaction.symbol} ${b2Layer.interaction.verb}` : 'canaliza';
    esoSteps.push(`B1→B2 (${root.cell.name} ${op} ${b2Layer.cell.name}: ${b2Ess})`);
  }
  if (b3Layer) {
    const op = b3Layer.interaction ? `${b3Layer.interaction.symbol} ${b3Layer.interaction.verb}` : 'codifica';
    esoSteps.push(`B2→B3 (${b2Layer.cell.name} ${op} ${b3Layer.cell.name}: ${b3Ess})`);
  }
  if (b4Layer) {
    const op = b4Layer.interaction ? `${b4Layer.interaction.symbol} ${b4Layer.interaction.verb}` : 'projeta';
    esoSteps.push(`B3→B4 (${b3Layer.cell.name} ${op} ${b4Layer.cell.name}: ${b4Ess})`);
  }
  const esoChainClause = esoSteps.length > 0
    ? ` Descida alquímica pelas camadas intermediárias: ${esoSteps.join(' → ')}.`
    : '';

  const rootBase = DOMAIN_DEPTH[root.profile.domain] || DOMAIN_DEPTH.fluxo;
  const sameDomain = root.profile.domain === prof.domain;

  const psychOverlap = sameDomain
    ? `Como o clima-raiz (${root.cell.name}) e "${cell.name}" compartilham o mesmo eixo de ${prof.domainLabel.toLowerCase()}, ocorre amplificação direta em dupla camada: a temática se intensifica e ganha nitidez máxima, exigindo medida consciente para não saturar em ${prof.tension}.`
    : `A sobreposição com ${root.cell.name} (${root.profile.domainLabel.toLowerCase()}) cria uma camada psíquica dupla: o terreno profundo de ${root.profile.domainLabel.toLowerCase()} colore o modo como você vivencia ${prof.domainLabel.toLowerCase()}. Sob excesso, vigie ${prof.tension}.`;

  // Camada psicológica das estruturas intermediárias (B2 motor psíquico/junguiano + B3 espelho arquetípico + B4 sinal)
  const psychMiddleParts = [];
  if (b2Layer) {
    psychMiddleParts.push(`o motor psíquico de B2 ("${b2Layer.cell.name}" · ${b2Layer.profile.domainLabel.toLowerCase()}: ${b2Ess})`);
  }
  if (b3Layer) {
    psychMiddleParts.push(`o espelho arquetípico de B3 ("${b3Layer.cell.name}" · ${b3Layer.profile.domainLabel.toLowerCase()}: ${b3Ess})`);
  }
  if (b4Layer) {
    psychMiddleParts.push(`a lente perceptiva de B4 ("${b4Layer.cell.name}": ${b4Ess})`);
  }
  const psychMiddleClause = psychMiddleParts.length > 0
    ? ` O que torna este "${cell.name}" psicologicamente único neste caminho é a mediação de ${psychMiddleParts.join(' somada a ')}.`
    : '';

  const philOverlap = sameDomain
    ? `Por estar enraizado em ${root.cell.name} sob a mesma chave simbólica de ${prof.domainLabel.toLowerCase()}, o signo não se dilui em contradições externas — ele cobra coerência radical entre intenção, meio e consequência.`
    : `Ao mesmo tempo, o terreno superior de ${root.cell.name} lembra que nenhum símbolo existe no vácuo: ${lowerFirst(rootBase.filosofica)}`;

  // Diálogo filosófico com B2/B3 (somente se trouxer um eixo temático novo, evitando qualquer repetição)
  const usedDomains = new Set([prof.domain, root.profile.domain]);
  let philMiddleClause = '';
  if (b2Layer && !usedDomains.has(b2Layer.profile.domain)) {
    usedDomains.add(b2Layer.profile.domain);
    const b2Phil = DOMAIN_DEPTH[b2Layer.profile.domain]?.filosofica;
    philMiddleClause += ` A passagem por B2 ("${b2Layer.cell.name}") acrescenta uma inflexão própria de ${b2Layer.profile.domainLabel.toLowerCase()}${b2Phil ? `: ${lowerFirst(b2Phil)}` : '.'}`;
  } else if (b2Layer) {
    philMiddleClause += ` A passagem por B2 ("${b2Layer.cell.name}": ${b2Ess}) aprofunda esse mesmo eixo no plano operacional.`;
  }
  if (b3Layer && !usedDomains.has(b3Layer.profile.domain)) {
    usedDomains.add(b3Layer.profile.domain);
    const b3Phil = DOMAIN_DEPTH[b3Layer.profile.domain]?.filosofica;
    philMiddleClause += ` Já B3 ("${b3Layer.cell.name}") introduz o contraponto de ${b3Layer.profile.domainLabel.toLowerCase()}${b3Phil ? `: ${lowerFirst(b3Phil)}` : '.'}`;
  } else if (b3Layer) {
    philMiddleClause += ` Já B3 ("${b3Layer.cell.name}": ${b3Ess}) reforça e codifica simbolicamente esse percurso até ${b4Layer ? `"${b4Layer.cell.name}" e ` : ''}"${cell.name}".`;
  }

  return {
    pratica: `Nesta face herdada (${fullPathLabel}), ${lowerFirst(base.pratica)} Como está mergulhado no terreno de ${root.cell.name} (${root.profile.elementLabel} · ${root.profile.triaShort}) e ${polDesc}, a execução prática precisa respeitar o ritmo desse clima-raiz.${pracMiddleClause}${vClause}${bottleneckPractical}`,
    esoterica: `"${cell.name}" (${catDesc}) manifesta aqui uma face específica e irrepetível: a atmosfera-raiz de ${root.cell.name} (${TRIA_DEPTH_PHRASE[root.profile.tria]}) filtra a natureza original de ${prof.elementLabel}/${prof.triaShort}.${esoChainClause} ${interp.chemistry.summary}${interp.specialNuance ? ` ${interp.specialNuance}` : ''}`,
    psicologica: `${base.psicologica} ${psychOverlap}${psychMiddleClause}`,
    filosofica: `${base.filosofica} ${philOverlap}${philMiddleClause}`,
  };
}

function briefEssence(desc = '', maxLen = 0) {
  return extractSymbolicEssence(desc, maxLen);
}

// ===== 2B) LEGENDA OFICIAL DE SÍMBOLOS, OPERADORES, ASPECTOS E ESCALAS =====
export const SYMBOL_LEGEND = {
  operators: [
    { symbol: '▲', name: 'Potencializa', meaning: 'Amplifica, acelera e dá combustível à força do signo-alvo.' },
    { symbol: '▲!', name: 'Satura (Hiper-potencializa)', meaning: 'Acúmulo extremo sem freio — exige canalização consciente para não virar excesso.' },
    { symbol: '■', name: 'Restringe', meaning: 'Impõe limite, atrito, contenção ou bloqueio — exige negociação ou corte.' },
    { symbol: '⚖', name: 'Equilibra', meaning: 'Compensa extremos e estabiliza o circuito em proporção sustentável.' },
    { symbol: '◈', name: 'Modifica', meaning: 'Transmuta a natureza original em um 3º estado híbrido ou nova rota.' },
  ],
  aspects: [
    { symbol: '☌', angle: '0°', name: 'Conjunção', polarity: '+1.0', meaning: 'Fusão direta de forças no mesmo eixo vetorial (alta concentração).' },
    { symbol: '⚹', angle: '60°', name: 'Sextil', polarity: '+0.6', meaning: 'Abertura prática e cooperação disponível mediante iniciativa.' },
    { symbol: '□', angle: '90°', name: 'Quadratura', polarity: '-0.8', meaning: 'Atrito ortogonal: prova dinâmica que exige ação para destravar.' },
    { symbol: '△', angle: '120°', name: 'Trígono', polarity: '+0.9', meaning: 'Fluxo harmônico limpo e exaltação mútua de baixa resistência.' },
    { symbol: '⚻', angle: '150°', name: 'Quincúncio', polarity: '-0.3', meaning: 'Ajuste fino e recalibração entre planos sem afinidade óbvia.' },
    { symbol: '☍', angle: '180°', name: 'Oposição', polarity: '-1.0', meaning: 'Polarização direta frente a frente: espelhamento, escolha ou detrimento.' },
  ],
  polarityScale: {
    range: '-1.00 a +1.00',
    bands: [
      { range: '+0.45 a +1.00', label: 'Exaltação / Fluxo', desc: 'Alinhamento vetorial limpo; virtudes expressam-se com baixa resistência.' },
      { range: '+0.05 a +0.44', label: 'Abertura / Mediação', desc: 'Campo favorável e maleável; responde bem à iniciativa consciente.' },
      { range: '-0.44 a +0.04', label: 'Prova / Atrito', desc: 'Fricção criativa e testes práticos que exigem ajuste deliberado.' },
      { range: '-1.00 a -0.45', label: 'Detrimento / Sombra', desc: 'Inversão ou compressão angular; potencial vira excesso ou bloqueio até ser integrado.' },
    ],
  },
  physics: [
    { sym: 'F₀ (350–920)', meaning: 'Força inicial de disparo no dodecaedro. Alta (≥740) projeta o nodo para territórios externos e ciclos longos; baixa (<520) indica força imediata, íntima e rapidamente capturada pela gravidade.' },
    { sym: 'G (Núcleo 50–75)', meaning: 'Gravidade central sorteada a cada tiragem. Quanto maior, mais a questão puxa os eventos de volta ao eixo central; quanto menor, mais os temas se dispersam nos 26 territórios externos.' },
    { sym: 'B1 (26 focos · G=35)', meaning: 'Poços gravitacionais no centro de cada macro-setor elemental de B1 (sem ocupar células). Capturam nodos em órbitas temáticas fora do núcleo.' },
    { sym: 'Errantes (3 · G=10)', meaning: 'Atratores móveis em órbitas 3D aleatórias (Lissajous, Toro, Espirógrafo). Representam fatores externos, sincronicidades e desvios imprevistos de rota.' },
    { sym: '0/6f .. 6/6f', meaning: 'Faces ocupadas do cubo indivisível (±X, ±Y, ±Z). 0/6f = Estrela Isolada (autônoma); ≥3/6f = Pivô estrutural da constelação.' },
    { sym: 'ρ (Densidade)', meaning: 'Resistência do bloco (B1→B5) que desacelera o nodo. Regiões de Sal/Terra têm ρ alto (processos densos e lentos); Enxofre/Ar têm ρ baixo (rápidos).' },
  ],
};

export function interpretLaunchForce(f0) {
  if (f0 >= 740) {
    return {
      band: 'Impulso Alto',
      summary: `F₀=${f0} (impulso alto): grande alcance inicial capaz de atravessar camadas densas e alcançar territórios periféricos ou órbitas duradouras.`,
    };
  }
  if (f0 >= 520) {
    return {
      band: 'Impulso Moderado',
      summary: `F₀=${f0} (impulso moderado): trajetória balanceada entre expansão externa e resposta gravitacional ao eixo central.`,
    };
  }
  return {
    band: 'Impulso Curto / Próximo',
    summary: `F₀=${f0} (impulso curto): força contida e imediata, rapidamente modulada pelo Núcleo ou pelo primeiro foco próximo.`,
  };
}

function summarizeStageAspects(graph, items) {
  const counts = {};
  const tensePairs = [];
  const harmonicPairs = [];
  if (!graph || !graph.edges) return { counts, tensePairs, harmonicPairs, total: 0 };

  for (const e of graph.edges) {
    const asp = e.aspect;
    if (!asp) continue;
    counts[asp.id] = (counts[asp.id] || 0) + 1;
    const itA = items[e.a];
    const itB = items[e.b];
    if (!itA || !itB) continue;
    const entry = {
      a: e.a + 1,
      b: e.b + 1,
      nameA: itA.resolved.layers[4].cell.name,
      nameB: itB.resolved.layers[4].cell.name,
      b1A: itA.resolved.layers[0].cell.name,
      b1B: itB.resolved.layers[0].cell.name,
      symbol: asp.symbol,
      angle: asp.angle,
      aspectName: asp.name,
      aspectId: asp.id,
      color: asp.color,
      opHeadline: e.interaction ? e.interaction.pairHeadline : '',
      opSymbol: e.interaction ? e.interaction.dominantSymbol : '',
    };
    if (asp.id === 'quadratura' || asp.id === 'oposicao' || asp.id === 'quincuncio') {
      tensePairs.push(entry);
    } else {
      harmonicPairs.push(entry);
    }
  }
  return { counts, tensePairs, harmonicPairs, total: graph.edges.length };
}

function summarizeIsolatedStars(graph, items) {
  if (!graph || !graph.isolated) return [];
  return graph.isolated
    .map((idx) => {
      const it = items[idx];
      if (!it) return null;
      const layers = it.resolved.layers;
      const b1 = layers[0].cell;
      const b2 = layers[1].cell;
      const b3 = layers[2].cell;
      const b4 = layers[3].cell;
      const b5 = layers[4].cell;
      return {
        idx,
        nodeNumber: idx + 1,
        b1Short: b1.name,
        b2Short: b2.name,
        b3Short: b3.name,
        b4Short: b4.name,
        b5Name: b5.name,
        b5Short: b5.name,
        b5Category: b5.category,
        b5Essence: briefEssence(b5.description, 0),
        reach: graph.nodeReaches?.[idx]?.radius || 0,
      };
    })
    .filter(Boolean);
}

/**
 * Compila toda a inteligência analítica concreta desta tiragem (usada pela Síntese 4D, UI e Markdown).
 */
export function buildCastAnalytics(sim, sPast, sPres, sFut) {
  const activeSlot = sFut.readyCount > 0 ? 'future' : sPres.readyCount > 0 ? 'present' : 'past';
  const activeData = activeSlot === 'future' ? sFut : activeSlot === 'present' ? sPres : sPast;
  const activeSlotLabel =
    activeSlot === 'future' ? 'Futuro' : activeSlot === 'present' ? 'Presente' : 'Passado';

  const getMark = (node, slot) => (slot === 'past' ? node.past : slot === 'present' ? node.present : node.future);

  // 1) Trajetória real da Tria Prima nos 3 atos
  const triaKeys = ['enxofre', 'mercurio', 'sal'];
  const triaLabels = { enxofre: 'Enxofre', mercurio: 'Mercúrio', sal: 'Sal' };
  const triaByAct = {
    past: sPast.overview ? sPast.overview.triaCount : null,
    present: sPres.overview ? sPres.overview.triaCount : null,
    future: sFut.overview ? sFut.overview.triaCount : null,
  };
  const domTriaByAct = {
    past: sPast.overview ? sPast.overview.dominantTria : null,
    present: sPres.overview ? sPres.overview.dominantTria : null,
    future: sFut.overview ? sFut.overview.dominantTria : null,
  };

  // Nodos que migraram de Tria Prima ou Elemento entre os atos
  const migratingNodes = [];
  for (const n of sim.nodes) {
    if (n.past && n.future) {
      const p1Past = getSemanticProfile(n.past.resolved.layers[0].cell, 1);
      const p1Fut = getSemanticProfile(n.future.resolved.layers[0].cell, 1);
      if (p1Past.tria !== p1Fut.tria || p1Past.element !== p1Fut.element) {
        migratingNodes.push({
          nodeNumber: n.index + 1,
          fromB1: n.past.resolved.layers[0].cell.name,
          toB1: n.future.resolved.layers[0].cell.name,
          fromTria: triaLabels[p1Past.tria],
          toTria: triaLabels[p1Fut.tria],
          pastB5: n.past.resolved.layers[4].cell.name,
          futureB5: n.future.resolved.layers[4].cell.name,
          futureEssence: briefEssence(n.future.resolved.layers[4].cell.description, 0),
        });
      }
    } else if (n.past && n.present) {
      const p1Past = getSemanticProfile(n.past.resolved.layers[0].cell, 1);
      const p1Pres = getSemanticProfile(n.present.resolved.layers[0].cell, 1);
      if (p1Past.tria !== p1Pres.tria || p1Past.element !== p1Pres.element) {
        migratingNodes.push({
          nodeNumber: n.index + 1,
          fromB1: n.past.resolved.layers[0].cell.name,
          toB1: n.present.resolved.layers[0].cell.name,
          fromTria: triaLabels[p1Past.tria],
          toTria: triaLabels[p1Pres.tria],
          pastB5: n.past.resolved.layers[4].cell.name,
          futureB5: n.present.resolved.layers[4].cell.name,
          futureEssence: briefEssence(n.present.resolved.layers[4].cell.description, 0),
        });
      }
    }
  }

  // 2) Física Interpretada: F₀ extremos + Capturas por Foco (Núcleo, 26 B1, 3 Errantes)
  const sortedByF0 = [...sim.nodes].sort((a, b) => b.initialForce - a.initialForce);
  const maxNode = sortedByF0[0];
  const minNode = sortedByF0[sortedByF0.length - 1];
  const describeNodeAtActive = (node) => {
    const mark = getMark(node, activeSlot) || node.present || node.past;
    const res = mark ? mark.resolved : node.currentResolved;
    return {
      nodeNumber: node.index + 1,
      f0: node.initialForce,
      b1Short: res.layers[0].cell.name,
      b5Name: res.layers[4].cell.name,
      b5Short: res.layers[4].cell.name,
      b5Category: res.layers[4].cell.category,
      b5Essence: briefEssence(res.layers[4].cell.description, 0),
      radius: mark ? Math.round(mark.radius) : Math.round(node.currentRadius),
      focusLabel: mark?.dominantFocus?.label || node.currentFocus?.label || `Núcleo Central (G=${sim.gravity})`,
      interpretation: interpretLaunchForce(node.initialForce),
    };
  };

  const focusGroups = { core: [], b1: [], wanderer: [] };
  const wandererPerturbed = [];
  for (const n of sim.nodes) {
    const mark = getMark(n, activeSlot) || n.present || n.past;
    const res = mark ? mark.resolved : n.currentResolved;
    const foc = mark?.dominantFocus || n.currentFocus || { kind: 'core', label: `Núcleo Central (G=${sim.gravity})`, pullShare: 1 };
    const entry = {
      nodeNumber: n.index + 1,
      b5Short: res.layers[4].cell.name,
      b5Category: res.layers[4].cell.category,
      b1Short: res.layers[0].cell.name,
      focusLabel: foc.label,
      sectorName: foc.sectorName || null,
      pullSharePct: Math.round((foc.pullShare || 0) * 100),
      triggerLabel: n.future?.triggerLabel || null,
    };
    if (foc.kind === 'b1') focusGroups.b1.push(entry);
    else if (foc.kind === 'wanderer') focusGroups.wanderer.push(entry);
    else focusGroups.core.push(entry);

    if (n.wandererPeak && (n.wandererPeak.maxShare >= 0.12 || n.wandererPeak.minDist <= 260)) {
      wandererPerturbed.push({
        nodeNumber: n.index + 1,
        b5Short: res.layers[4].cell.name,
        b1Short: res.layers[0].cell.name,
        wandererId: n.wandererPeak.id,
        pattern: n.wandererPeak.pattern,
        maxSharePct: Math.round(n.wandererPeak.maxShare * 100),
        minDist: n.wandererPeak.minDist,
        time: n.wandererPeak.time,
      });
    }
  }
  wandererPerturbed.sort((a, b) => b.maxSharePct - a.maxSharePct);

  // 3) Detalhes por ato (críticos, isoladas, aspectos 3D)
  const stageDetails = {
    past: {
      criticalNodes: sPast.overview?.criticalNodes || [],
      isolatedStars: summarizeIsolatedStars(sPast.graph, sPast.items),
      aspects: summarizeStageAspects(sPast.graph, sPast.items),
    },
    present: {
      criticalNodes: sPres.overview?.criticalNodes || [],
      isolatedStars: summarizeIsolatedStars(sPres.graph, sPres.items),
      aspects: summarizeStageAspects(sPres.graph, sPres.items),
    },
    future: {
      criticalNodes: sFut.overview?.criticalNodes || [],
      isolatedStars: summarizeIsolatedStars(sFut.graph, sFut.items),
      aspects: summarizeStageAspects(sFut.graph, sFut.items),
    },
  };

  // 4) Tradições simbólicas e arquétipos B2 ativos no marco mais recente
  const traditionMap = {};
  const b2Highlights = [];
  for (const n of sim.nodes) {
    const mark = getMark(n, activeSlot) || n.present || n.past;
    if (!mark) continue;
    const b2 = mark.resolved.layers[1].cell;
    const b5 = mark.resolved.layers[4].cell;
    if (!traditionMap[b5.category]) traditionMap[b5.category] = [];
    traditionMap[b5.category].push({
      nodeNumber: n.index + 1,
      name: b5.name,
      shortName: b5.name,
      b1Short: mark.resolved.layers[0].cell.name,
      essence: briefEssence(b5.description, 0),
    });
    if (b2.category === 'Arquétipos de Jung' || b2.category === 'Operações Alquímicas' || b2.category === 'Planetas') {
      b2Highlights.push({
        nodeNumber: n.index + 1,
        b2Name: b2.name,
        b2Category: b2.category,
        b5Short: b5.name,
        b5Essence: briefEssence(b5.description, 0),
      });
    }
  }
  const traditionsSorted = Object.entries(traditionMap)
    .map(([category, list]) => ({ category, count: list.length, members: list }))
    .sort((a, b) => b.count - a.count);

  // 5) Pivôs principais do marco ativo — ordenados pelo maior nº de faces conectadas (verdadeiro pivô estrutural primeiro!)
  const activeHubs = activeData.graph.constellations
    .map((c) => {
      const hubIdx = c.dynamics?.hubNodeIndex ?? c.nodes[0];
      const it = activeData.items[hubIdx];
      const field = activeData.graph.nodeFields?.[hubIdx];
      const b5 = it.resolved.layers[4].cell;
      const b1 = it.resolved.layers[0].cell;
      return {
        constId: c.id,
        size: c.nodes.length,
        nodeNumber: hubIdx + 1,
        b5Short: b5.name,
        b5Category: b5.category,
        b5Essence: briefEssence(b5.description, 0),
        b1Short: b1.name,
        occupiedFaces: field ? field.occupiedCount : 0,
        roleLabel: field ? field.role : '',
        netStateLabel: field ? field.netState.label : '',
        regimeLabel: c.dynamics ? c.dynamics.regimeLabel : c.dominantElement,
      };
    })
    .sort((a, b) => (b.occupiedFaces - a.occupiedFaces) || (b.size - a.size) || (a.constId - b.constId));

  return {
    activeSlot,
    activeSlotLabel,
    triaByAct,
    domTriaByAct,
    triaKeys,
    triaLabels,
    migratingNodes,
    physicsReport: {
      coreGravity: sim.gravity,
      f0Max: describeNodeAtActive(maxNode),
      f0Min: describeNodeAtActive(minNode),
      focusGroups,
      wandererPerturbed,
    },
    stageDetails,
    traditionsSorted,
    b2Highlights,
    activeHubs,
  };
}

/**
 * Gera leitura profunda em 4 dimensões para uma CONSTELAÇÃO inteira (2..N nodos, múltiplos pares,
 * aspectos 3D internos e significado real de cada entidade/arquétipo).
 */
export function buildConstellationDepthReading(constellation, items, graph) {
  const dyn = constellation.dynamics;
  const memberCells = constellation.nodes.map((idx) => {
    const it = items[idx];
    const b1 = it.resolved.layers[0].cell;
    const b2 = it.resolved.layers[1].cell;
    const b3 = it.resolved.layers[2].cell;
    const b4 = it.resolved.layers[3].cell;
    const b5 = it.resolved.layers[4].cell;
    const p1 = getSemanticProfile(b1, 1);
    const p5 = getSemanticProfile(b5, 5);
    return {
      idx,
      nodeNumber: idx + 1,
      b1, b2, b3, b4, b5,
      p1, p5,
      essence: briefEssence(b5.description, 0),
      field: graph.nodeFields?.[idx] || null,
    };
  });

  const domCounts = {};
  for (const m of memberCells) {
    domCounts[m.p5.domain] = (domCounts[m.p5.domain] || 0) + 1;
  }
  const topDom = Object.entries(domCounts).sort((a, b) => b[1] - a[1])[0][0];
  const domDepth = DOMAIN_DEPTH[topDom] || DOMAIN_DEPTH.fluxo;

  const hubMember = memberCells.find((m) => m.idx === dyn?.hubNodeIndex) || memberCells[0];
  const memberRoster = memberCells
    .map((m) => `N#${m.nodeNumber} ${m.b5.name} (${m.b5.category}: ${m.essence})`)
    .join('; ');

  const ops = dyn ? dyn.opCounts : { potencializa: 0, restringe: 0, equilibra: 0, modifica: 0 };
  const axialList = memberCells.flatMap((m) => (m.field ? m.field.axialPatterns : []));
  const hasCompression = axialList.some((a) => a.kind === 'compressao' || a.kind === 'cabo_de_guerra');

  // Aspectos 3D reais dentro da constelação
  const edgeAspectNotes = constellation.edges
    .filter(e => e.aspect)
    .map(e => {
      const mA = memberCells.find(m => m.idx === e.a);
      const mB = memberCells.find(m => m.idx === e.b);
      const opTag = e.interaction ? ` [${e.interaction.pairHeadline}]` : '';
      return `N#${e.a + 1} (${mA?.b5.name}) ${e.aspect.symbol} ${e.aspect.angle}° ${e.aspect.name} com N#${e.b + 1} (${mB?.b5.name})${opTag}`;
    });
  const extraEdges = edgeAspectNotes.length - 4;
  const aspectSummaryText = edgeAspectNotes.length > 0
    ? `Geometria angular interna: ${edgeAspectNotes.slice(0, 4).join('; ')}${extraEdges > 0 ? ` (+${extraEdges} ${extraEdges === 1 ? 'elo' : 'elos'})` : ''}.`
    : '';

  const opRanked = Object.entries(ops).sort((a, b) => b[1] - a[1]);
  const [domOpKey, domOpCount] = opRanked[0];
  const [secondOpKey, secondOpCount] = opRanked[1];
  const isMixedTie = domOpCount > 0 && domOpCount === secondOpCount;

  let opPractical = '';
  if (domOpCount === 0) {
    opPractical = `Sem operadores direcionais ativos entre os membros; observe ${hubMember.b5.name} (${hubMember.essence}) como referência central do agrupamento.`;
  } else if (isMixedTie) {
    const symMap = { potencializa: '▲ Potencialização', restringe: '■ Restrição', equilibra: '⚖ Equilíbrio', modifica: '◈ Modificação' };
    opPractical = `Em dialética mista (${domOpCount} ${symMap[domOpKey]} em empate com ${secondOpCount} ${symMap[secondOpKey]}), ${hubMember.b5.name} (${hubMember.essence}) atua como mediador entre forças simultâneas — avance calibrando ambos os vetores.`;
  } else if (domOpKey === 'restringe') {
    opPractical = `Com predomínio de Restrição (${ops.restringe}■), o bloqueio concreto recai sobre ${hubMember.b5.name} (${hubMember.essence}): negocie limites e resolva este atrito antes de expandir.`;
  } else if (domOpKey === 'potencializa') {
    opPractical = dyn?.saturatedEdges > 0
      ? `Há Potencialização com Saturação (${ops.potencializa}▲, ${dyn.saturatedEdges}▲!) em torno de ${hubMember.b5.name}: alto rendimento prático, mas exige freio consciente para que "${hubMember.essence}" não transborde em excesso.`
      : `A sinergia de Potencialização (${ops.potencializa}▲) favorece agir em bloco usando ${hubMember.b5.name} (${hubMember.essence}) como alavanca principal.`;
  } else if (domOpKey === 'modifica') {
    opPractical = `O predomínio de Modificação (${ops.modifica}◈) mostra transmutação real: a entrada de ${hubMember.b5.name} sob o motor de ${hubMember.b2.name} reorganiza o método dos demais nodos.`;
  } else {
    opPractical = `O predomínio de Equilíbrio (${ops.equilibra}⚖) sustenta um circuito estável onde ${hubMember.b5.name} (${hubMember.essence}) compensa os extremos dos vizinhos.`;
  }

  const hubSentence = hubMember.field && hubMember.field.occupiedCount >= 3
    ? `Pivô estrutural: N#${hubMember.nodeNumber} · ${hubMember.b5.name} (${hubMember.b5.category}) em ${hubMember.b1.name}, recebendo ${hubMember.field.occupiedCount}/6 faces em estado de "${hubMember.field.netState.label}".`
    : hubMember.field && hubMember.field.occupiedCount === 2
      ? `Eixo articulador: N#${hubMember.nodeNumber} · ${hubMember.b5.name} (${hubMember.b5.category}) em ${hubMember.b1.name}, conectando 2/6 faces em estado de "${hubMember.field.netState.label}".`
      : `Circuito direto centrado em N#${hubMember.nodeNumber} · ${hubMember.b5.name} (${hubMember.b1.name}).`;

  const axialNote = hasCompression
    ? ` Alerta axial: há compressão ou cabo de guerra em faces opostas (${axialList.map(a => a.label).join(', ')}), exigindo decisão clara sobre o centro.`
    : '';

  const traditionsHere = [...new Set(memberCells.map(m => m.b5.category))].join(' + ');
  const triaKey = constellation.dominantTria.toLowerCase().includes('enxofre')
    ? 'enxofre'
    : constellation.dominantTria.toLowerCase().includes('sal')
      ? 'sal'
      : 'mercurio';

  return {
    pratica: `${hubSentence} ${opPractical} Integrantes em ação: ${memberRoster}.`,
    esoterica: `Egrégora de ${constellation.nodes.length} forças reunindo ${traditionsHere} ${TRIA_DEPTH_PHRASE[triaKey]} no eixo de ${constellation.dominantElement} (${ops.potencializa}▲ · ${ops.restringe}■ · ${ops.equilibra}⚖ · ${ops.modifica}◈). ${aspectSummaryText} Na camada herdada do núcleo desta constelação, ${hubMember.b1.name} › ${hubMember.b2.name} › ${hubMember.b3.name} › ${hubMember.b4.name} canalizam diretamente ${hubMember.b5.name}.${axialNote}`,
    psicologica: `Complexo psíquico formado por ${memberCells.map(m => `${m.b5.name} [motor ${m.b2.name}]`).join(', ')}. O centro N#${hubMember.nodeNumber} (${hubMember.b5.name}: "${hubMember.essence}") media os impulsos dos demais nodos; ${lowerFirst(domDepth.psicologica)} Se houver excesso neste eixo, vigie a sombra de ${hubMember.p5.tension}.`,
    filosofica: `Esta rede de ${constellation.nodes.length} signos (${memberCells.map(m => m.b5.name).join(' · ')}) revela que "${hubMember.essence}" não age sozinho, mas em tensão viva com ${memberCells.filter(m => m.idx !== hubMember.idx).map(m => `${m.b5.name} (${m.essence})`).slice(0, 3).join(' e ')}. ${domDepth.filosofica}`,
  };
}

/**
 * Gera a Síntese Oracular Profunda dos 3 Atos (Passado -> Presente -> Futuro) em 4 dimensões,
 * 100% ancorada nos dados concretos desta tiragem (sem texto genérico / efeito Barnum).
 */
export function buildSynthesisDepthReading(sim, question, sPast, sPres, sFut, precomputedAnalytics = null) {
  const analytics = precomputedAnalytics || buildCastAnalytics(sim, sPast, sPres, sFut);
  const { activeSlot, activeSlotLabel, triaByAct, domTriaByAct, migratingNodes, physicsReport, stageDetails, traditionsSorted, b2Highlights, activeHubs } = analytics;

  const qLine = question && question.trim()
    ? `Para a questão "${question.trim()}", `
    : `Nesta tiragem de ${sim.nodes.length} nodos, `;

  const triaNameFull = {
    enxofre: 'Enxofre (impulso)',
    mercurio: 'Mercúrio (mediação)',
    sal: 'Sal (estrutura)',
  };

  // Conta arco temporal e gatilhos do Futuro
  const temporalOps = { potencializa: 0, restringe: 0, equilibra: 0, modifica: 0 };
  let orbitCount = 0;
  let neg50Count = 0;
  for (const n of sim.nodes) {
    const arc = evaluateTemporalArc(n);
    if (arc.pastToPresent) temporalOps[arc.pastToPresent.op]++;
    if (arc.presentToFuture) temporalOps[arc.presentToFuture.op]++;
    if (n.future) {
      if (n.future.trigger === 'neg50') neg50Count++;
      else orbitCount++;
    }
  }
  const topTempOp = Object.entries(temporalOps).sort((a, b) => b[1] - a[1])[0];
  const tempVerbMap = {
    potencializa: 'amplificação crescente (▲)',
    restringe: 'contenção e filtragem (■)',
    equilibra: 'compensação harmônica (⚖)',
    modifica: 'transmutação de rota (◈)',
  };

  // 1) TRAJETÓRIA REAL DA TRIA PRIMA (analisa o que REALMENTE aconteceu, ex: Mercúrio 11→9→12)
  const actsPresent = [
    triaByAct.past ? ['Passado', triaByAct.past, domTriaByAct.past] : null,
    triaByAct.present ? ['Presente', triaByAct.present, domTriaByAct.present] : null,
    triaByAct.future ? ['Futuro', triaByAct.future, domTriaByAct.future] : null,
  ].filter(Boolean);

  let triaMigrationAnalysis = 'Aguardando os nodos completarem os marcos temporais.';
  if (actsPresent.length >= 2) {
    const seqStr = (k) => actsPresent.map(([, tc]) => tc[k]).join(' → ');
    const firstDom = actsPresent[0][2];
    const lastDom = actsPresent[actsPresent.length - 1][2];
    const allSameDom = actsPresent.every(([, , d]) => d === firstDom);

    if (allSameDom) {
      const sameReason =
        firstDom === 'mercurio'
          ? 'o eixo não cristaliza em rigidez nem explode em combustão: a tiragem inteira permanece sob mediação, adaptação, negociação e trânsito contínuo'
          : firstDom === 'enxofre'
            ? 'a tiragem mantém alta combustão, urgência e iniciativa do começo ao fim, exigindo canalização para não queimar etapas'
            : 'o campo permanece denso, material e estruturante em todos os atos, priorizando sustentação concreta e limites firmes';
      triaMigrationAnalysis = `Migração real da Tria Prima: ${triaNameFull[firstDom]} dominou todos os atos (${seqStr(firstDom)} | Enxofre ${seqStr('enxofre')} · Mercúrio ${seqStr('mercurio')} · Sal ${seqStr('sal')}) — ${sameReason}.`;
    } else {
      const shiftMeaning =
        firstDom === 'enxofre' && lastDom === 'sal'
          ? 'impulsos iniciais se condensam em forma concreta e compromisso tangível'
          : firstDom === 'sal' && lastDom === 'enxofre'
            ? 'estruturas antigas se rompem e liberam energia represada para ação nova'
            : firstDom === 'sal' && lastDom === 'mercurio'
              ? 'bases fixas se flexibilizam em diálogo, troca e abertura de caminhos'
              : firstDom === 'mercurio' && lastDom === 'sal'
                ? 'ideias e negociações finalmente ganham corpo, contrato e estabilidade'
                : firstDom === 'mercurio' && lastDom === 'enxofre'
                  ? 'o planejamento vira execução direta e ignição acelerada'
                  : 'o impulso inicial encontra mediação e inteligência adaptativa';
      triaMigrationAnalysis = `Migração real da Tria Prima: o eixo deslocou-se de ${triaNameFull[firstDom]} para ${triaNameFull[lastDom]} (Enxofre ${seqStr('enxofre')} · Mercúrio ${seqStr('mercurio')} · Sal ${seqStr('sal')}) — ${shiftMeaning}.`;
    }
    if (migratingNodes.length > 0) {
      const exMig = migratingNodes
        .slice(0, 3)
        .map(m => `N#${m.nodeNumber} (${m.pastB5} em ${m.fromB1} → ${m.futureB5} em ${m.toB1})`)
        .join('; ');
      triaMigrationAnalysis += ` Nodos que mudaram de regime: ${exMig}${migratingNodes.length > 3 ? ` (+${migratingNodes.length - 3})` : ''}.`;
    }
  } else if (actsPresent.length === 1) {
    const [actName, tc, dom] = actsPresent[0];
    triaMigrationAnalysis = `No ${actName}, domina ${triaNameFull[dom]} (Enxofre ${tc.enxofre} · Mercúrio ${tc.mercurio} · Sal ${tc.sal}).`;
  }

  // 2) PONTOS CRÍTICOS & ESTRELAS ISOLADAS EXPLICITAMENTE NOMEADOS
  const activeStage = stageDetails[activeSlot];
  const critList = activeStage.criticalNodes;
  const critText = critList.length > 0
    ? `Pontos críticos no ${activeSlotLabel} (${critList.length}): ${critList.slice(0, 5).map(c => `N#${c.nodeNumber} ${c.b5Short} (${c.b1Short} · ${c.reason})`).join('; ')}${critList.length > 5 ? ` (+${critList.length - 5} na ficha abaixo)` : ''}.`
    : `No ${activeSlotLabel} não há pontos de saturação extrema ou detrimento agudo — o campo distribui a pressão de forma equilibrada.`;

  const isoList = activeStage.isolatedStars;
  const isoText = isoList.length > 0
    ? `Estrelas isoladas no ${activeSlotLabel} (${isoList.length}): ${isoList.map(i => `N#${i.nodeNumber} ${i.b5Short} em ${i.b1Short} (${i.b5Essence})`).join('; ')} — atuam como variáveis autônomas fora das constelações principais.`
    : `No ${activeSlotLabel} não há estrelas isoladas: todos os nodos integraram-se a alguma constelação.`;

  // 3) PIVÔS & ENTIDADES REAIS
  const hubsText = activeHubs.length > 0
    ? `Pivôs ativos no ${activeSlotLabel}: ${activeHubs.slice(0, 3).map(h => `Const. #${h.constId} centrada em N#${h.nodeNumber} ${h.b5Short} (${h.b5Category}: ${h.b5Essence} · ${h.occupiedFaces}/6f, ${h.regimeLabel})`).join('; ')}.`
    : `Ainda não há constelações consolidadas no ${activeSlotLabel}.`;

  // 4) FÍSICA INTERPRETADA (F₀, Núcleo G, 26 Focos B1, 3 Errantes)
  const { f0Max, f0Min, focusGroups, wandererPerturbed } = physicsReport;
  const b1CaptureSample = focusGroups.b1
    .slice(0, 4)
    .map(x => `N#${x.nodeNumber} ${x.b5Short} (${x.sectorName || x.b1Short})`)
    .join(', ');
  const wanderCaptureText = wandererPerturbed.length > 0
    ? `Os 3 focos errantes (G=10) desviaram/perturbaram diretamente ${wandererPerturbed.length} nodo(s): ${wandererPerturbed.slice(0, 4).map(w => `N#${w.nodeNumber} ${w.b5Short} via Errante #${w.wandererId} (${w.pattern}, pico ${w.maxSharePct}% de tração)`).join('; ')}.`
    : 'Nenhum nodo sofreu desvio dominante dos 3 focos errantes (G=10) — a trajetória foi ditada pela gravidade estrutural do Núcleo e de B1.';

  const gravDistributionText = `No ${activeSlotLabel}, a atração gravitacional repartiu os nodos em ${focusGroups.core.length} sob o Núcleo Central (G=${sim.gravity}), ${focusGroups.b1.length} capturados por focos externos de B1 (G=35${b1CaptureSample ? `: ${b1CaptureSample}${focusGroups.b1.length > 4 ? '…' : ''}` : ''}) e ${focusGroups.wanderer.length} sob tração direta de Errantes (G=10). ${wanderCaptureText}`;

  const f0Text = `Impulso inicial F₀: o maior alcance partiu de N#${f0Max.nodeNumber} (${f0Max.b5Short}, F₀=${f0Max.f0} → atingiu ${f0Max.b1Short}, r=${f0Max.radius}), mostrando a frente de maior projeção e autonomia; já o menor impulso foi N#${f0Min.nodeNumber} (${f0Min.b5Short}, F₀=${f0Min.f0} → ${f0Min.b1Short}, r=${f0Min.radius}), indicando tema imediato e de resposta curta.`;

  // 5) ASPECTOS 3D REAIS DO MARCO ATIVO
  const asp = activeStage.aspects;
  const tenseAspText = asp.tensePairs.length > 0
    ? `Aspectos tensos ativos (${asp.tensePairs.length}): ${asp.tensePairs.slice(0, 3).map(p => `N#${p.a} ${p.nameA} ${p.symbol} ${p.angle}° ${p.aspectName} N#${p.b} ${p.nameB}`).join('; ')}.`
    : 'Não há quadraturas nem oposições diretas dentro das constelações deste marco.';
  const harmAspText = asp.harmonicPairs.length > 0
    ? `Aspectos harmônicos ativos (${asp.harmonicPairs.length}): ${asp.harmonicPairs.slice(0, 3).map(p => `N#${p.a} ${p.nameA} ${p.symbol} ${p.angle}° ${p.aspectName} N#${p.b} ${p.nameB}`).join('; ')}.`
    : '';

  // 6) TRADIÇÕES & ARQUÉTIPOS REAIS
  const tradSummary = traditionsSorted
    .slice(0, 4)
    .map(t => `${t.category} (${t.count}: ${t.members.slice(0, 2).map(m => `${m.shortName} — ${m.essence}`).join(' / ')})`)
    .join('; ');

  const b2Summary = b2Highlights.length > 0
    ? `Motores psíquicos/alquímicos (B2) em evidência: ${b2Highlights.slice(0, 4).map(h => `N#${h.nodeNumber} ${h.b2Name} impulsionando ${h.b5Short}`).join('; ')}.`
    : '';

  const futureNature = sFut.readyCount > 0
    ? neg50Count > orbitCount
      ? `No Futuro predominam nodos em Retorno -50% F₀ (${neg50Count} vs ${orbitCount} em órbita), indicando consequência rápida, colheita direta ou reversão no curto prazo.`
      : orbitCount > neg50Count
        ? `No Futuro predominam nodos em Órbita Estável (${orbitCount} vs ${neg50Count} em retorno), indicando ciclos que se sustentam e padrões duradouros de médio/longo prazo.`
        : `No Futuro há divisão exata entre Retorno -50% (${neg50Count}) e Órbita Estável (${orbitCount}), mesclando resposta imediata com ciclo sustentado.`
    : 'A simulação ainda não concluiu o Futuro — avance com ▶ Prosseguir para completar os 3 atos.';

  const activePol = (activeSlot === 'future' ? sFut : activeSlot === 'present' ? sPres : sPast);

  // Rótulo exato do pivô absoluto da tiragem (já ordenado por maior nº de faces)
  const topHub = activeHubs[0] || null;
  const topHubClause = topHub
    ? topHub.occupiedFaces >= 3
      ? `o pivô estrutural N#${topHub.nodeNumber} (${topHub.b5Short}, ${topHub.occupiedFaces}/6 faces)`
      : topHub.occupiedFaces === 2
        ? `o eixo articulador N#${topHub.nodeNumber} (${topHub.b5Short}, 2/6 faces)`
        : `o ponto focal N#${topHub.nodeNumber} (${topHub.b5Short}, ${topHub.occupiedFaces}/6 face)`
    : 'o eixo central da tiragem';

  const harmClause = asp.harmonicPairs.length > 0
    ? `aspectos harmônicos ativos (${asp.harmonicPairs.length}: ${asp.harmonicPairs.slice(0, 3).map(p => `N#${p.a} ${p.nameA} ${p.symbol} ${p.angle}° ${p.aspectName} N#${p.b} ${p.nameB}`).join('; ')})`
    : 'pontos de convergência local';

  const tenseClause = asp.tensePairs.length > 0
    ? `diante de aspectos tensos ativos (${asp.tensePairs.length}: ${asp.tensePairs.slice(0, 3).map(p => `N#${p.a} ${p.nameA} ${p.symbol} ${p.angle}° ${p.aspectName} N#${p.b} ${p.nameB}`).join('; ')})`
    : 'sem rupturas angulares frontais nas constelações';

  return {
    pratica: `${qLine}${hubsText} ${futureNature} ${f0Text} ${critText} ${isoText}`,
    esoterica: `${triaMigrationAnalysis} ${gravDistributionText} Na trama temporal entre os atos, prevalece ${topTempOp[1] > 0 ? tempVerbMap[topTempOp[0]] : 'desdobramento em aberto'}. Forças e tradições presentes no ${activeSlotLabel}: ${tradSummary || 'aguardando consolidação'}.`,
    psicologica: `No plano psíquico desta tiragem (${activeSlotLabel} em polaridade ${activePol.polLabel}, ${activePol.avgPol > 0 ? '+' : ''}${activePol.avgPol} na escala -1 a +1), ${b2Summary || 'os motores internos distribuem-se entre os signos ativos.'} ${tenseAspText} ${critList.length > 0 ? `A sombra concreta a integrar aparece nos eixos críticos (${critList.slice(0, 3).map(c => `N#${c.nodeNumber} ${c.b5Short}: ${c.b5Essence}`).join('; ')}), pedindo consciência em vez de reação automática.` : 'A ausência de detrimentos severos favorece integração lúcida.'} ${isoList.length > 0 ? `Como conteúdos autônomos fora do complexo principal, observe as estrelas isoladas: ${isoList.map(i => `N#${i.nodeNumber} ${i.b5Short}`).join(', ')}.` : ''}`,
    filosofica: `O arco desta leitura articula ${harmClause}, ${tenseClause}. Com Núcleo em G=${sim.gravity} (${focusGroups.core.length} nodos no centro vs ${focusGroups.b1.length + focusGroups.wanderer.length} em territórios externos) e F₀ variando de ${f0Min.f0} (N#${f0Min.nodeNumber} ${f0Min.b5Short}) a ${f0Max.f0} (N#${f0Max.nodeNumber} ${f0Max.b5Short}), a questão convida a distinguir o que já orbita por gravidade própria (${orbitCount} em órbita) do que retorna como resposta direta às escolhas presentes (${neg50Count} em retorno -50%), assumindo responsabilidade sobre ${topHubClause} sem ignorar os desvios sutis dos errantes.`,
  };
}

// ===== 3) LINKS DE REFERÊNCIA ABERTA (WIKIPÉDIA PT/EN, MORTE SÚBITA, ETC.) =====
function cleanSearchName(cell) {
  let name = cell.name || '';
  // Remove numeração inicial tipo "01 · Vehuiah", "XII · O Enforcado", "10 · A Foice", "29º Éter · RII"
  name = name.replace(/^[0-9IVX]+º?\s*[·\-]\s*/i, '').trim();
  // Remove símbolos rúnicos/hebraicos entre parênteses para busca limpa, mantendo texto útil
  name = name.replace(/\s*\([^)]*[\u0590-\u05FF\u16A0-\u16FF][^)]*\)/g, '').trim();
  // Em nomes duplos com barra tipo "Afrodite / Vênus" ou "Iansã / Oyá", usa o primeiro termo principal
  if (name.includes(' / ')) {
    name = name.split(' / ')[0].trim();
  }
  return name;
}

function getWikiHint(cell, level) {
  const cat = cell.category || '';
  if (level === 1) return 'quatro elementos alquimia';
  if (cat === 'Operações Alquímicas' || cat === 'Fases da Obra') return 'alquimia';
  if (cat === 'Arquétipos de Jung') return 'arquétipo Jung';
  if (cat === 'Planetas' || cat === 'Signos do Zodíaco' || cat === 'Casas Astrológicas' || cat === 'Nodos Lunares') return 'astrologia';
  if (cat === 'Kabbalah (Árvore)' || cat === 'Mundos Cabalísticos' || cat === 'Qliphoth') return 'Cabala';
  if (cat === 'Alfabeto Hebraico') return 'letra hebraica';
  if (cat.startsWith('Tarot')) return 'tarô';
  if (cat.startsWith('Enoquiano')) return 'magia enoquiana';
  if (cat === 'Elder Futhark') return 'runa';
  if (cat === 'Yggdrasil / Wyrd') return 'mitologia nórdica';
  if (cat === 'Baralho Cigano') return 'Baralho Lenormand';
  if (cat === '72 Anjos') return 'Shem HaMephorash anjo';
  if (cat === '72 Goetia') return 'Ars Goetia';
  if (cat === 'Panteão Nórdico') return 'mitologia nórdica';
  if (cat === 'Panteão Egípcio') return 'mitologia egípcia';
  if (cat === 'Panteão Greco-Romano') return 'mitologia grega';
  if (cat === 'Panteão Afro-brasileiro') return 'Orixá';
  return '';
}

function getEnWikiHint(cell, level) {
  const cat = cell.category || '';
  if (level === 1) return 'Classical element alchemy';
  if (cat === 'Operações Alquímicas' || cat === 'Fases da Obra') return 'alchemy';
  if (cat === 'Arquétipos de Jung') return 'Jungian archetype';
  if (cat === 'Planetas' || cat === 'Signos do Zodíaco' || cat === 'Casas Astrológicas' || cat === 'Nodos Lunares') return 'astrology';
  if (cat === 'Kabbalah (Árvore)' || cat === 'Mundos Cabalísticos' || cat === 'Qliphoth') return 'Kabbalah';
  if (cat === 'Alfabeto Hebraico') return 'Hebrew letter';
  if (cat.startsWith('Tarot')) return 'tarot card';
  if (cat.startsWith('Enoquiano')) return 'Enochian magic';
  if (cat === 'Elder Futhark') return 'Elder Futhark rune';
  if (cat === 'Yggdrasil / Wyrd') return 'Norse cosmology';
  if (cat === 'Baralho Cigano') return 'Lenormand cards';
  if (cat === '72 Anjos') return 'Shem HaMephorash';
  if (cat === '72 Goetia') return 'Ars Goetia';
  if (cat === 'Panteão Nórdico') return 'Norse mythology';
  if (cat === 'Panteão Egípcio') return 'Egyptian deity';
  if (cat === 'Panteão Greco-Romano') return 'Greek mythology';
  if (cat === 'Panteão Afro-brasileiro') return 'Orisha';
  return '';
}

/**
 * Gera links externos de estudo aberto para qualquer uma das 557 células.
 * Usa Special:Search?go=Go na Wikipédia (redireciona direto ao artigo quando existe, sem 404).
 */
export function buildExternalReferences(cell, level) {
  const core = cleanSearchName(cell);
  const ptHint = getWikiHint(cell, level);
  const enHint = getEnWikiHint(cell, level);
  const cat = cell.category || '';

  // Para nomes já bem únicos (Anjos, Goetia, Orixás, Deuses, Planetas, Sephiroth), busca limpa na Wikipédia PT
  const uniqueCategories = new Set([
    'Planetas', 'Signos do Zodíaco', 'Fases da Obra', 'Panteão Nórdico',
    'Panteão Egípcio', 'Panteão Greco-Romano', 'Panteão Afro-brasileiro', '72 Goetia',
  ]);
  const ptQuery = uniqueCategories.has(cat) ? core : `${core} ${ptHint}`.trim();
  const enQuery = `${core} ${enHint}`.trim();
  const msQuery = core;

  const links = [
    {
      label: 'Wikipédia (PT)',
      url: `https://pt.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(ptQuery)}&go=Go`,
      kind: 'wiki',
    },
    {
      label: 'Morte Súbita',
      url: `https://mortesubita.net/?s=${encodeURIComponent(msQuery)}`,
      kind: 'ms',
    },
    {
      label: 'Wikipedia (EN)',
      url: `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(enQuery)}&go=Go`,
      kind: 'wikien',
    },
  ];

  // 4º link especializado de conhecimento aberto conforme a tradição
  if (
    cat.startsWith('Tarot') ||
    cat.startsWith('Kabbalah') ||
    cat === 'Qliphoth' ||
    cat === 'Mundos Cabalísticos' ||
    cat === 'Alfabeto Hebraico' ||
    cat.startsWith('Enoquiano') ||
    cat === '72 Anjos' ||
    cat === '72 Goetia' ||
    cat === 'Operações Alquímicas' ||
    cat === 'Fases da Obra'
  ) {
    links.push({
      label: 'Hermetic Library',
      url: `https://hermetic.com/?s=${encodeURIComponent(core)}`,
      kind: 'hermetic',
    });
  } else if (
    cat === 'Panteão Nórdico' ||
    cat === 'Panteão Egípcio' ||
    cat === 'Panteão Greco-Romano' ||
    cat === 'Elder Futhark' ||
    cat === 'Yggdrasil / Wyrd'
  ) {
    links.push({
      label: 'World History Enc.',
      url: `https://www.worldhistory.org/search/?q=${encodeURIComponent(core)}`,
      kind: 'history',
    });
  } else if (cat === 'Arquétipos de Jung') {
    links.push({
      label: 'Stanford Phil.',
      url: `https://plato.stanford.edu/search/searcher.py?query=${encodeURIComponent('Carl Jung ' + core)}`,
      kind: 'phil',
    });
  }

  return links;
}

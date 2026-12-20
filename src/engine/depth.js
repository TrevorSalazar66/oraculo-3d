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
  const vInt = interp.verticalInteraction;
  const polKey = polarityKeyFromLabel(interp.angularPolarity?.polarityLabel);
  const polDesc = POLARITY_DEPTH[polKey];
  const vClause = vInt?.lastStep
    ? ` No degrau imediato, ${parent.cell.shortName} ${vInt.lastStep.verb} ${cell.shortName} (${vInt.lastStep.label.toLowerCase()}).`
    : '';

  const rootBase = DOMAIN_DEPTH[root.profile.domain] || DOMAIN_DEPTH.fluxo;

  return {
    pratica: `Nesta face herdada (${root.cell.shortName} › ... › ${cell.shortName}), ${base.pratica} Como está mergulhado no terreno de ${root.cell.name} (${root.profile.elementLabel} · ${root.profile.triaShort}) e ${polDesc}, a execução prática precisa respeitar o ritmo desse clima-raiz.${vClause}`,
    esoterica: `"${cell.name}" (${catDesc}) manifesta aqui uma face específica e irrepetível: a atmosfera-raiz de ${root.cell.name} (${TRIA_DEPTH_PHRASE[root.profile.tria]}) filtra a natureza original de ${prof.elementLabel}/${prof.triaShort}. ${interp.chemistry.summary}${interp.specialNuance ? ` ${interp.specialNuance}` : ''}`,
    psicologica: `${base.psicologica} A sobreposição com ${root.cell.name} (${root.profile.domainLabel.toLowerCase()}) cria uma camada psíquica dupla: o impulso profundo de ${root.profile.domainLabel.toLowerCase()} colore o modo como você vivencia ${prof.domainLabel.toLowerCase()}. Sob excesso, vigie ${prof.tension}.`,
    filosofica: `${base.filosofica} Ao mesmo tempo, o terreno superior de ${root.cell.name} lembra que nenhum símbolo existe no vácuo: ${rootBase.filosofica.charAt(0).toLowerCase()}${rootBase.filosofica.slice(1)}`,
  };
}

/**
 * Gera leitura profunda em 4 dimensões para uma CONSTELAÇÃO inteira (2..N nodos, múltiplos pares e pivô 6-faces)
 */
export function buildConstellationDepthReading(constellation, items, graph) {
  const dyn = constellation.dynamics;
  const memberCells = constellation.nodes.map((idx) => {
    const it = items[idx];
    const b1 = it.resolved.layers[0].cell;
    const b5 = it.resolved.layers[4].cell;
    const p1 = getSemanticProfile(b1, 1);
    const p5 = getSemanticProfile(b5, 5);
    return { idx, b1, b5, p1, p5, field: graph.nodeFields?.[idx] || null };
  });

  // Domínio predominante dos signos B5 na constelação
  const domCounts = {};
  for (const m of memberCells) {
    domCounts[m.p5.domain] = (domCounts[m.p5.domain] || 0) + 1;
  }
  const topDom = Object.entries(domCounts).sort((a, b) => b[1] - a[1])[0][0];
  const domDepth = DOMAIN_DEPTH[topDom] || DOMAIN_DEPTH.fluxo;

  const hubMember = memberCells.find((m) => m.idx === dyn?.hubNodeIndex) || memberCells[0];
  const memberNames = memberCells.slice(0, 4).map((m) => `${m.b5.shortName} (N#${m.idx + 1})`).join(', ');
  const extraCount = memberCells.length > 4 ? ` e mais ${memberCells.length - 4}` : '';

  const ops = dyn ? dyn.opCounts : { potencializa: 0, restringe: 0, equilibra: 0, modifica: 0 };
  const axialList = memberCells.flatMap((m) => (m.field ? m.field.axialPatterns : []));
  const hasCompression = axialList.some((a) => a.kind === 'compressao' || a.kind === 'cabo_de_guerra');

  let opPractical = '';
  if (ops.restringe > ops.potencializa && ops.restringe >= ops.equilibra) {
    opPractical = 'Como predominam relações de Restrição (■), a ação mais inteligente aqui não é forçar passagem pela força bruta, mas negociar limites, cortar excessos e resolver o gargalo central antes de expandir.';
  } else if (ops.potencializa >= ops.restringe && ops.potencializa >= ops.modifica) {
    opPractical = dyn?.saturatedEdges > 0
      ? 'Como há forte Potencialização com risco de Saturação (▲!), o potencial de realização é alto — mas precisa de canalização consciente e freio voluntário para não queimar etapas nem sobrecarregar o sistema.'
      : 'A predominância de Potencialização (▲) indica sinergia direta entre essas forças: agir em bloco aproveitando o embalo conjunto trará resultados mais rápidos do que esforços isolados.';
  } else if (ops.modifica >= ops.equilibra) {
    opPractical = 'A força dominante de Modificação (◈) aponta um arranjo alquímico: nenhum desses fatores sairá igual ao que entrou — prepare-se para adaptar método, redefinir metas e acolher soluções híbridas.';
  } else {
    opPractical = 'O predomínio de Equilíbrio (⚖) mostra um circuito autorregulado: cada força compensa o excesso da outra, oferecendo estabilidade rara para consolidar decisões maduras.';
  }

  const hubSentence = hubMember.field && hubMember.field.occupiedCount >= 2
    ? `O pivô desta trama é N#${hubMember.idx + 1} (${hubMember.b5.name} em ${hubMember.b1.shortName}), conectado por ${hubMember.field.occupiedCount}/6 faces em estado de "${hubMember.field.netState.label}" — mexer neste ponto reorganiza toda a constelação.`
    : `O eixo entre ${memberNames}${extraCount} forma um circuito direto de causa e resposta.`;

  const axialNote = hasCompression
    ? ' Há eixos opostos sob tensão (pinça ou cabo de guerra em faces opostas do cubo), indicando um ponto de escolha inadiável onde forças contrárias disputam o mesmo centro.'
    : '';

  const triaKey = constellation.dominantTria.toLowerCase().includes('enxofre')
    ? 'enxofre'
    : constellation.dominantTria.toLowerCase().includes('sal')
      ? 'sal'
      : 'mercurio';

  return {
    pratica: `Reunindo ${memberNames}${extraCount}, esta constelação atua na prática como um campo de ${constellation.dominantElement} em ${constellation.dominantTria}. ${hubSentence} ${opPractical}`,
    esoterica: `No plano sutil, ${constellation.nodes.length} forças entraram em ressonância espacial dentro do supercubo ${TRIA_DEPTH_PHRASE[triaKey]}, tecendo ${constellation.edges.length} elos face-a-face (${ops.potencializa}▲ · ${ops.restringe}■ · ${ops.equilibra}⚖ · ${ops.modifica}◈). ${dyn?.regimeLabel || 'A rede'} revela uma egrégora momentânea que une ${hubMember.b5.name} (${hubMember.b5.category}) ao clima-raiz de ${constellation.dominantElement}.${axialNote}`,
    psicologica: `Psicologicamente, uma constelação representa um "complexo vivo" — vários impulsos internos operando em cadeia ao mesmo tempo. ${domDepth.psicologica} Observe especialmente como o pivô (${hubMember.b5.shortName}) media o diálogo entre os demais nodos: se ele ficar sobrecarregado, toda a rede tende à sombra correspondente.`,
    filosofica: `Filosoficamente, este agrupamento lembra que eventos não acontecem em linha reta isolada, mas em ecologia: cada força só revela seu sentido real em relação às que a potencializam, freiam, equilibram ou transformam. ${domDepth.filosofica}`,
  };
}

/**
 * Gera a Síntese Oracular Profunda dos 3 Atos (Passado -> Presente -> Futuro) em 4 dimensões
 */
export function buildSynthesisDepthReading(sim, question, sPast, sPres, sFut) {
  const qLine = question && question.trim()
    ? `Sobre a intenção "${question.trim()}", `
    : 'No panorama geral desta tiragem, ';

  const getDominant = (s) => {
    if (!s || !s.overview) return null;
    const t = Object.entries(s.overview.triaCount).sort((a, b) => b[1] - a[1])[0][0];
    return {
      tria: t,
      triaName: t === 'enxofre' ? 'Enxofre (impulso)' : t === 'sal' ? 'Sal (estrutura)' : 'Mercúrio (mediação)',
      elem: s.overview.dominantElem,
      pol: s.polLabel,
      consts: s.graph.constellations.length,
      isol: s.graph.isolated.length,
      edges: s.graph.edges.length,
    };
  };

  const dP = getDominant(sPast);
  const dPr = getDominant(sPres);
  const dF = getDominant(sFut);

  // Analisa arco temporal dos nodos já completos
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
    potencializa: 'amplificação crescente (o que começou na origem ganha volume até a consequência)',
    restringe: 'contenção e filtragem (o tempo poda excessos e exige precisão diante de limites reais)',
    equilibra: 'compensação e ajuste harmônico (os extremos iniciais tendem a encontrar eixo estável)',
    modifica: 'transmutação de rota (o desfecho não repete a origem, mas a converte em algo qualitativamente novo)',
  };

  const gravMood = sim.gravity >= 68
    ? `Núcleo denso (G=${sim.gravity}) indicando forte gravitação em torno do eixo central da questão`
    : sim.gravity <= 56
      ? `Núcleo leve (G=${sim.gravity}) favorecendo dispersão ampla pelos 26 territórios externos de B1`
      : `Núcleo balanceado (G=${sim.gravity}) repartindo forças entre o centro e os territórios externos`;

  const futureNature = sFut.readyCount > 0
    ? neg50Count > orbitCount
      ? `No Futuro predominam nodos em Retorno -50% F₀ (${neg50Count} vs ${orbitCount} em órbita), apontando resposta rápida, colheita direta ou reversão perceptível no curto prazo.`
      : orbitCount > neg50Count
        ? `No Futuro predominam nodos em Órbita Estável (${orbitCount} vs ${neg50Count} em retorno), indicando ciclos duradouros, estruturas que se mantêm girando e padrões de médio/longo prazo.`
        : `No Futuro há divisão equilibrada entre Retorno -50% (${neg50Count}) e Órbita Estável (${orbitCount}), combinando efeitos imediatos com um ciclo mais longo.`
    : 'A simulação ainda não chegou ao marco Futuro — avance com ▶ Prosseguir para completar os 3 atos.';

  const pastToPresTxt = dP && dPr
    ? `A narrativa sai de uma Origem marcada por ${dP.elem} em ${dP.triaName} (${dP.pol}) e desembarca num Presente de ${dPr.elem} em ${dPr.triaName} (${dPr.pol}).`
    : dP
      ? `Na Origem (+50% F₀), o campo nasce em ${dP.elem} sob ${dP.triaName} (${dP.pol}).`
      : 'Aguardando os nodos atingirem o primeiro marco temporal.';

  const futTxt = dF
    ? ` A Consequência converge para ${dF.elem} em ${dF.triaName} (${dF.pol}), com ${dF.consts} constelação(ões) e ${dF.isol} estrela(s) isolada(s).`
    : '';

  return {
    pratica: `${qLine}${pastToPresTxt}${futTxt} ${futureNature} Na ação prática, dê prioridade às constelações com pivô de múltiplas faces (onde as alavancas estão conectadas) sem negligenciar as estrelas isoladas, que representam variáveis independentes fora do controle da rede principal.`,
    esoterica: `Alquimicamente, a tiragem opera sob ${gravMood}, com 26 poços elementais de B1 (G=35) e 3 focos errantes (G=10) modulando o destino dos ${sim.nodes.length} nodos. A linha temporal mostra tendência predominante de ${topTempOp[1] > 0 ? tempVerbMap[topTempOp[0]] : 'desdobramento em aberto'}. Observe a migração da Tria Prima entre os atos: quando a energia passa de Enxofre para Sal, ideias viram forma concreta; de Sal para Mercúrio ou Enxofre, estruturas antigas se abrem e voltam a circular.`,
    psicologica: `Sob a ótica psicológica, Passado (+50% F₀) espelha o impulso original ou hábito inconsciente que disparou o cenário; Presente (0% F₀) mostra o instante de pausa lúcida onde o impulso inicial esgota sua inércia e a escolha consciente se torna possível; Futuro (-50% / Órbita) revela o padrão psíquico que tende a se estabilizar caso nenhuma rota seja alterada. Os elos de Restrição e Detrimento apontam exatamente onde a sombra pede integração em vez de negação.`,
    filosofica: `Filosoficamente, esta matriz não pronuncia uma sentença fatalista, mas desenha um campo de forças vivas: cada nodo carrega o próprio empuxo mínimo de sua célula e pode alterar toda a trajetória diante de um foco sutil. A sabedoria da leitura está em distinguir o que pertence à gravidade maior do momento (o inevitável) do pequeno gesto consciente que desloca o curso de uma órbita inteira.`,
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

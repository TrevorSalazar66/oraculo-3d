// Classificação semântica determinística para todas as 557 células dos Blocos 1–5
// Atribui elemento simbólico, princípio da Tria Prima, domínio funcional, expressão em fluxo, tensão sob saturação e pergunta-chave.

export const ELEMENT_LABELS = {
  fogo: 'Fogo',
  ar: 'Ar',
  agua: 'Água',
  terra: 'Terra',
  eter: 'Éter / Núcleo',
  'fogo-ar': 'Fogo·Ar (Raio)',
  'fogo-terra': 'Fogo·Terra (Magma)',
  'ar-agua': 'Ar·Água (Névoa)',
  'terra-agua': 'Terra·Água (Gelo/Lama)',
};

export const TRIA_LABELS = {
  enxofre: 'Enxofre (Ativo · Volátil · Impulso)',
  mercurio: 'Mercúrio (Mediador · Fluido · Ponte)',
  sal: 'Sal (Fixador · Denso · Estrutura)',
};

export const TRIA_SHORT = {
  enxofre: 'Enxofre',
  mercurio: 'Mercúrio',
  sal: 'Sal',
};

const DOMAIN_TEMPLATES = {
  impulso: {
    label: 'Impulso & Vontade',
    flow: 'ação decisiva, coragem lúcida, ignição criativa e abertura de movimento',
    tension: 'precipitação, combustão excessiva, impaciência ou gasto desmedido de força',
    question: 'Onde a vontade precisa de direção clara em vez de apenas mais velocidade?',
  },
  vinculo: {
    label: 'Vínculo & Atração',
    flow: 'magnetismo harmônico, afeto recíproco, sensibilidade estética e prazer consciente',
    tension: 'luxúria/fixação, possessividade, dependência emocional ou apego ao conforto',
    question: 'O que está sendo atraído por ressonância genuína e o que é apenas fixação ou apego?',
  },
  estrutura: {
    label: 'Estrutura & Limite',
    flow: 'alicerce confiável, disciplina sustentável, forma concreta e maturidade prática',
    tension: 'rigidez, cristalização excessiva, estagnação, peso burocrático ou medo de mudar',
    question: 'Que fronteira sustenta o essencial e qual já virou prisão por excesso de rigidez?',
  },
  ruptura: {
    label: 'Ruptura & Catarse',
    flow: 'desbloqueio necessário, verdade nua, corte cirúrgico e liberação do obsoleto',
    tension: 'destruição sem reconstrução, choque defensivo, conflito recorrente ou colapso reativo',
    question: 'O que já perdeu sustentação real e pede corte limpo antes de ruir por pressão?',
  },
  lucidez: {
    label: 'Lucidez & Código',
    flow: 'discernimento preciso, articulação inteligente, estratégia clara e ponte comunicativa',
    tension: 'hiper-racionalização, dispersão mental, artifício verbal ou desconexão do corpo',
    question: 'A clareza mental está servindo à ação viva ou apenas adiando uma decisão real?',
  },
  misterio: {
    label: 'Limiar & Mistério',
    flow: 'intuição profunda, escuta do oculto, incubação fértil e percepção além do óbvio',
    tension: 'névoa confusa, fuga da realidade, obsessões imaginárias ou paralisia no segredo',
    question: 'O que ainda precisa maturar no silêncio e o que já está pronto para vir à luz?',
  },
  transmutacao: {
    label: 'Transmutação & Ciclo',
    flow: 'alquimia consciente, adaptação orgânica, cura profunda e renovação de fase',
    tension: 'desgaste prolongado, resistência ao fim de um ciclo ou fermentação sem escoamento',
    question: 'Qual matéria bruta dessa situação pede transmutação em vez de rejeição?',
  },
  abundancia: {
    label: 'Expansão & Colheita',
    flow: 'prosperidade circulante, generosidade fértil, síntese ampla e fruição dos frutos',
    tension: 'excesso sem medida, inflação de expectativas, dispersão de recursos ou indulgência',
    question: 'Como expandir e colher mantendo proporção, raiz e circulação saudável?',
  },
  soberania: {
    label: 'Soberania & Ordem',
    flow: 'autoridade íntegra, centro estável, justiça equilibrada e responsabilidade assumida',
    tension: 'controle rígido, orgulho isolado, centralização excessiva ou peso de comando',
    question: 'Onde assumir o centro com firmeza sem cair na necessidade de controlar tudo?',
  },
  fluxo: {
    label: 'Fluxo & Travessia',
    flow: 'movimento adaptável, navegação segura, troca equilibrada e sintonia com o tempo certo',
    tension: 'deriva sem âncora, instabilidade contínua, dispersão de foco ou atraso indeciso',
    question: 'Qual é o ritmo certo para atravessar este trecho sem forçar nem paralisar?',
  },
};

// Overrides precisos para signos icônicos (garante coerência hermética/astrológica/rúnica/orixás)
const EXACT_OVERRIDES = {
  // Planetas
  Sol: { element: 'fogo', tria: 'enxofre', domain: 'soberania' },
  Lua: { element: 'agua', tria: 'mercurio', domain: 'misterio' },
  Mercúrio: { element: 'ar', tria: 'mercurio', domain: 'lucidez' },
  Vênus: { element: 'terra-agua', tria: 'mercurio', domain: 'vinculo' },
  Marte: { element: 'fogo', tria: 'enxofre', domain: 'impulso' },
  Júpiter: { element: 'fogo-ar', tria: 'enxofre', domain: 'abundancia' },
  Saturno: { element: 'terra', tria: 'sal', domain: 'estrutura' },
  Urano: { element: 'fogo-ar', tria: 'enxofre', domain: 'ruptura' },
  Netuno: { element: 'ar-agua', tria: 'mercurio', domain: 'misterio' },
  Plutão: { element: 'fogo-terra', tria: 'sal', domain: 'transmutacao' },

  // Operações Alquímicas
  Calcinação: { element: 'fogo', tria: 'enxofre', domain: 'ruptura' },
  Congelação: { element: 'terra-agua', tria: 'sal', domain: 'estrutura' },
  Fixação: { element: 'terra', tria: 'sal', domain: 'estrutura' },
  Dissolução: { element: 'agua', tria: 'mercurio', domain: 'transmutacao' },
  Digestão: { element: 'fogo-terra', tria: 'mercurio', domain: 'transmutacao' },
  Destilação: { element: 'ar-agua', tria: 'mercurio', domain: 'lucidez' },
  Sublimação: { element: 'fogo-ar', tria: 'enxofre', domain: 'lucidez' },
  Separação: { element: 'ar', tria: 'mercurio', domain: 'ruptura' },
  Ceração: { element: 'terra-agua', tria: 'mercurio', domain: 'transmutacao' },
  Fermentação: { element: 'agua', tria: 'enxofre', domain: 'transmutacao' },
  Multiplicação: { element: 'fogo', tria: 'enxofre', domain: 'abundancia' },
  Projeção: { element: 'eter', tria: 'enxofre', domain: 'soberania' },

  // Fases da Obra
  Nigredo: { element: 'terra', tria: 'sal', domain: 'transmutacao' },
  Albedo: { element: 'agua', tria: 'mercurio', domain: 'lucidez' },
  Citrinitas: { element: 'ar', tria: 'enxofre', domain: 'lucidez' },
  Rubedo: { element: 'fogo', tria: 'enxofre', domain: 'soberania' },

  // Runas-chave e Elder Futhark
  'Isa (ᛁ)': { element: 'terra-agua', tria: 'sal', domain: 'estrutura' },
  'Fehu (ᚠ)': { element: 'fogo', tria: 'enxofre', domain: 'abundancia' },
  'Uruz (ᚢ)': { element: 'terra', tria: 'enxofre', domain: 'impulso' },
  'Thurisaz (ᚦ)': { element: 'fogo-terra', tria: 'enxofre', domain: 'ruptura' },
  'Hagalaz (ᚺ)': { element: 'terra-agua', tria: 'enxofre', domain: 'ruptura' },
  'Kenaz (ᚲ)': { element: 'fogo', tria: 'mercurio', domain: 'lucidez' },
  'Laguz (ᛚ)': { element: 'agua', tria: 'mercurio', domain: 'fluxo' },
  'Sowilo (ᛊ)': { element: 'fogo', tria: 'enxofre', domain: 'soberania' },
  'Ansuz (ᚨ)': { element: 'ar', tria: 'mercurio', domain: 'lucidez' },
  'Raidho (ᚱ)': { element: 'ar', tria: 'mercurio', domain: 'fluxo' },
  'Gebo (ᚷ)': { element: 'ar', tria: 'mercurio', domain: 'vinculo' },
  'Wunjo (ᚹ)': { element: 'ar', tria: 'mercurio', domain: 'vinculo' },
  'Jera (ᛃ)': { element: 'terra', tria: 'sal', domain: 'abundancia' },
  'Eihwaz (ᛇ)': { element: 'fogo-terra', tria: 'sal', domain: 'transmutacao' },
  'Algiz (ᛉ)': { element: 'ar', tria: 'enxofre', domain: 'estrutura' },
  'Tiwaz (ᛏ)': { element: 'fogo', tria: 'enxofre', domain: 'soberania' },
  'Berkano (ᛒ)': { element: 'terra-agua', tria: 'sal', domain: 'abundancia' },
  'Ehwaz (ᛖ)': { element: 'terra', tria: 'mercurio', domain: 'vinculo' },
  'Mannaz (ᛗ)': { element: 'ar', tria: 'mercurio', domain: 'lucidez' },
  'Othala (ᛟ)': { element: 'terra', tria: 'sal', domain: 'estrutura' },
  'Perthro (ᛈ)': { element: 'agua', tria: 'mercurio', domain: 'misterio' },

  // Mundos de Yggdrasil
  Asgard: { element: 'fogo-ar', tria: 'enxofre', domain: 'soberania' },
  Vanaheim: { element: 'terra-agua', tria: 'mercurio', domain: 'abundancia' },
  Alfheim: { element: 'ar', tria: 'mercurio', domain: 'lucidez' },
  Jotunheim: { element: 'terra-agua', tria: 'sal', domain: 'ruptura' },
  'Wyrd / Yggdrasil': { element: 'eter', tria: 'mercurio', domain: 'transmutacao' },

  // Kabbalah (Sephiroth) & Arcanos Maiores (correspondências herméticas clássicas)
  '1 · Kether (Coroa)': { element: 'eter', tria: 'enxofre', domain: 'soberania' },
  '2 · Chokmah (Sabedoria)': { element: 'fogo', tria: 'enxofre', domain: 'impulso' },
  '3 · Binah (Entendimento)': { element: 'agua', tria: 'sal', domain: 'estrutura' },
  '4 · Chesed (Misericórdia)': { element: 'agua', tria: 'enxofre', domain: 'abundancia' },
  '7 · Netzach (Vitória)': { element: 'fogo', tria: 'mercurio', domain: 'vinculo' },
  'Kaph (כ)': { element: 'fogo-ar', tria: 'mercurio', domain: 'abundancia' },
  '0 · O Louco': { element: 'ar', tria: 'enxofre', domain: 'fluxo' },
  'I · O Mago': { element: 'ar', tria: 'mercurio', domain: 'lucidez' },
  'III · A Imperatriz': { element: 'terra-agua', tria: 'mercurio', domain: 'abundancia' },
  'V · O Hierofante': { element: 'terra', tria: 'sal', domain: 'estrutura' },
  'VI · Os Enamorados': { element: 'ar', tria: 'mercurio', domain: 'vinculo' },
  'VII · O Carro': { element: 'agua', tria: 'enxofre', domain: 'impulso' },
  'VIII · A Força': { element: 'fogo', tria: 'enxofre', domain: 'soberania' },
  'XII · O Enforcado': { element: 'agua', tria: 'sal', domain: 'transmutacao' },
  'XIII · A Morte': { element: 'agua', tria: 'sal', domain: 'transmutacao' },
  'XIV · A Temperança': { element: 'fogo', tria: 'mercurio', domain: 'transmutacao' },
  'XV · O Diabo': { element: 'terra', tria: 'sal', domain: 'vinculo' },
  'XXI · O Mundo': { element: 'terra', tria: 'sal', domain: 'soberania' },

  // Baralho Cigano (Lenormand)
  '01 · O Cavaleiro': { element: 'fogo', tria: 'enxofre', domain: 'impulso' },
  '02 · O Trevo': { element: 'terra', tria: 'mercurio', domain: 'abundancia' },
  '03 · O Navio': { element: 'agua', tria: 'mercurio', domain: 'fluxo' },
  '06 · As Nuvens': { element: 'ar-agua', tria: 'mercurio', domain: 'misterio' },
  '07 · A Serpente': { element: 'fogo-terra', tria: 'enxofre', domain: 'transmutacao' },
  '09 · O Buquê': { element: 'terra-agua', tria: 'mercurio', domain: 'abundancia' },
  '10 · A Foice': { element: 'ar', tria: 'enxofre', domain: 'ruptura' },
  '11 · O Chicote': { element: 'fogo', tria: 'enxofre', domain: 'ruptura' },
  '12 · Os Pássaros': { element: 'ar', tria: 'mercurio', domain: 'lucidez' },
  '16 · A Estrela': { element: 'ar', tria: 'mercurio', domain: 'lucidez' },
  '17 · A Cegonha': { element: 'ar', tria: 'mercurio', domain: 'transmutacao' },
  '18 · O Cão': { element: 'terra', tria: 'sal', domain: 'vinculo' },
  '20 · O Jardim': { element: 'terra', tria: 'mercurio', domain: 'vinculo' },
  '22 · Os Caminhos': { element: 'ar', tria: 'mercurio', domain: 'fluxo' },
  '23 · Os Ratos': { element: 'terra', tria: 'sal', domain: 'ruptura' },
  '24 · O Coração': { element: 'agua', tria: 'mercurio', domain: 'vinculo' },
  '25 · O Anel': { element: 'terra', tria: 'sal', domain: 'vinculo' },
  '26 · Os Livros': { element: 'ar', tria: 'sal', domain: 'misterio' },
  '28 · O Cigano (Homem)': { element: 'fogo', tria: 'enxofre', domain: 'impulso' },
  '29 · A Cigana (Mulher)': { element: 'agua', tria: 'mercurio', domain: 'vinculo' },
  '36 · A Cruz': { element: 'terra', tria: 'sal', domain: 'estrutura' },

  // Letras Enoquianas (correspondência elemental das Watchtowers)
  'Un (A)': { element: 'ar', tria: 'enxofre', domain: 'impulso' },
  'Pa (B)': { element: 'terra', tria: 'sal', domain: 'estrutura' },
  'Veh (C/K)': { element: 'fogo', tria: 'enxofre', domain: 'impulso' },
  'Or (F)': { element: 'fogo', tria: 'enxofre', domain: 'soberania' },
  'Drux (N)': { element: 'agua', tria: 'mercurio', domain: 'fluxo' },
  'Ged (G)': { element: 'terra-agua', tria: 'mercurio', domain: 'vinculo' },
  'Graph (E)': { element: 'ar', tria: 'mercurio', domain: 'lucidez' },
  'Tal (M)': { element: 'agua', tria: 'mercurio', domain: 'misterio' },
  'Gon (I/Y)': { element: 'fogo-ar', tria: 'enxofre', domain: 'lucidez' },
  'Ur (L)': { element: 'ar', tria: 'mercurio', domain: 'soberania' },
  'Mals (P)': { element: 'fogo', tria: 'enxofre', domain: 'ruptura' },
  'Ceph (Z)': { element: 'ar', tria: 'enxofre', domain: 'ruptura' },
  'Pal (X)': { element: 'fogo-ar', tria: 'mercurio', domain: 'transmutacao' },
  'Van (U/V)': { element: 'terra', tria: 'mercurio', domain: 'vinculo' },

  // Panteão Afro-brasileiro
  Oxalá: { element: 'eter', tria: 'enxofre', domain: 'soberania' },
  Exu: { element: 'fogo-ar', tria: 'mercurio', domain: 'fluxo' },
  Ogum: { element: 'fogo-terra', tria: 'enxofre', domain: 'impulso' },
  Oxóssi: { element: 'terra', tria: 'mercurio', domain: 'lucidez' },
  Xangô: { element: 'fogo-terra', tria: 'enxofre', domain: 'soberania' },
  'Iansã / Oyá': { element: 'fogo-ar', tria: 'enxofre', domain: 'ruptura' },
  Oxum: { element: 'agua', tria: 'mercurio', domain: 'vinculo' },
  Iemanjá: { element: 'agua', tria: 'sal', domain: 'fluxo' },
  'Nanã Buruku': { element: 'terra-agua', tria: 'sal', domain: 'misterio' },
  'Obaluaiê / Omolu': { element: 'terra', tria: 'sal', domain: 'transmutacao' },
  Ossain: { element: 'terra', tria: 'mercurio', domain: 'transmutacao' },
  Oxumarê: { element: 'ar-agua', tria: 'mercurio', domain: 'transmutacao' },

  // Divindades icônicas (Nórdico, Egípcio, Greco-Romano)
  Odin: { element: 'ar', tria: 'mercurio', domain: 'lucidez' },
  Thor: { element: 'fogo-ar', tria: 'enxofre', domain: 'impulso' },
  Freyja: { element: 'fogo-terra', tria: 'enxofre', domain: 'vinculo' },
  Loki: { element: 'fogo-ar', tria: 'mercurio', domain: 'ruptura' },
  Skaði: { element: 'terra-agua', tria: 'sal', domain: 'estrutura' },
  Hel: { element: 'terra-agua', tria: 'sal', domain: 'misterio' },
  Rá: { element: 'fogo', tria: 'enxofre', domain: 'soberania' },
  Ísis: { element: 'agua', tria: 'mercurio', domain: 'transmutacao' },
  Thoth: { element: 'ar', tria: 'mercurio', domain: 'lucidez' },
  Anúbis: { element: 'terra', tria: 'sal', domain: 'misterio' },
  Sekhmet: { element: 'fogo', tria: 'enxofre', domain: 'ruptura' },
  'Afrodite / Vênus': { element: 'agua', tria: 'mercurio', domain: 'vinculo' },
  'Ares / Marte': { element: 'fogo', tria: 'enxofre', domain: 'impulso' },
  'Hermes / Mercúrio': { element: 'ar', tria: 'mercurio', domain: 'fluxo' },
  'Hades / Plutão': { element: 'terra', tria: 'sal', domain: 'misterio' },
  'Cronos / Saturno': { element: 'terra', tria: 'sal', domain: 'estrutura' },
  Hécate: { element: 'ar-agua', tria: 'mercurio', domain: 'misterio' },
};

function inferFromText(cell, level) {
  const txt = `${cell.name} ${cell.category} ${cell.subgroup} ${cell.description}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  // Bloco 1: exato por coordenada
  if (level === 1) {
    const colMap = {
      '0,0': 'fogo', '1,0': 'fogo-ar', '2,0': 'ar',
      '0,1': 'fogo-terra', '1,1': 'eter', '2,1': 'ar-agua',
      '0,2': 'terra', '1,2': 'terra-agua', '2,2': 'agua',
    };
    const triaMap = { 2: 'enxofre', 1: 'mercurio', 0: 'sal' };
    const domMap = {
      fogo: 'impulso', 'fogo-ar': 'ruptura', ar: 'lucidez',
      'fogo-terra': 'transmutacao', eter: 'soberania', 'ar-agua': 'misterio',
      terra: 'estrutura', 'terra-agua': 'transmutacao', agua: 'fluxo',
    };
    const element = colMap[`${cell.x},${cell.z}`] || 'eter';
    return {
      element,
      tria: triaMap[cell.y] || 'mercurio',
      domain: domMap[element] || 'fluxo',
    };
  }

  // Elemento inferido
  let element = 'eter';
  if (/paus|fogo|chama|solar|sol|aries|leao|sagitario|muspel|torre|marte|vulcan|incendi/.test(txt)) element = 'fogo';
  else if (/copas|agua|mar|lago|peixes|cancer|escorpiao|lua|rio|oceano|laguz|netuno|chuv/.test(txt)) element = 'agua';
  else if (/espadas|ar\b|vento|mente|intelecto|gemeos|libra|aquario|mercurio|palavra|comunic|celeste|eter/.test(txt)) element = 'ar';
  else if (/ouros|terra|raiz|pedra|montanha|touro|virgem|capricornio|saturno|material|corpo|casa|ancora/.test(txt)) element = 'terra';
  else if (/gelo|neve|lama|nifl|inverno|congel/.test(txt)) element = 'terra-agua';
  else if (/raio|tempest|trovao|plasma|urano/.test(txt)) element = 'fogo-ar';
  else if (/magma|forja|ferreiro|submundo|plutao|abismo|qliphoth|goetia/.test(txt)) element = 'fogo-terra';
  else if (/nevoa|sonho|oniric|veu|crepusculo/.test(txt)) element = 'ar-agua';
  else if (cell.category === '72 Anjos') {
    // Coro Angélico da Árvore da Vida define o elemento nativo dos 72 Anjos
    if (/seraf|virtud/.test(txt)) element = 'fogo';
    else if (/querub|arcanj/.test(txt)) element = 'ar';
    else if (/tronos/.test(txt)) element = 'terra';
    else if (/dominac|principad/.test(txt)) element = 'agua';
    else if (/potestad/.test(txt)) element = 'fogo-terra';
    else element = 'ar-agua'; // Coro Anjos (Yesod · Lua/Ar)
  }

  // Tria Prima inferida
  let tria = 'mercurio';
  if (cell.category === '72 Anjos' || /enxofre|impulso|ativo|chama|vontade|atziluth|seraf|querub|coroa|ignic/.test(txt)) {
    tria = 'enxofre';
  } else if (cell.category === '72 Goetia' || cell.category === 'Qliphoth' || cell.category === 'Baralho Cigano' || /sal|fixa|denso|corpo|assiah|malkuth|estrutura|saturacao|teluric|limite/.test(txt)) {
    tria = 'sal';
  } else if (/mercurio|ponte|mediac|troca|linguagem|fluxo|yetzirah|briah/.test(txt)) {
    tria = 'mercurio';
  }

  // Domínio funcional inferido
  let domain = 'fluxo';
  if (/amor|afeto|desejo|beleza|venus|coracao|amante|paixao|enamorad|atracao|vinculo|alianca|reconcil|harmoni|amizad|lealdad/.test(txt)) domain = 'vinculo';
  else if (/guerra|coragem|impulso|fogo|forca|heroi|combate|ataque|avanco|iniciativa|vontad|energia|ardor|audaci/.test(txt)) domain = 'impulso';
  else if (/estrutura|limite|lei|ordem|casa|ancora|pedra|estabil|base|fundacao|raiz|saturno|gelo|protec|defes|escudo|pacienc|disciplin|fidelid/.test(txt)) domain = 'estrutura';
  else if (/ruptura|corte|colapso|foice|torre|rebelde|crise|choque|conflito|granizo|tempestade|separac|destru|desconstru|quebra/.test(txt)) domain = 'ruptura';
  else if (/sabio|sabedoria|mente|escrita|logica|ciencia|clareza|discern|verdade|conhecimento|livro|carta|estrela|intelect|estudo|ensino|comunic|conselho|inteligenc/.test(txt)) domain = 'lucidez';
  else if (/oculto|segredo|sonho|abismo|noite|lua|silencio|sombra|misterio|submundo|veu|nevoa|da'at|intuic|profund|revelac|contemplac/.test(txt)) domain = 'misterio';
  else if (/transmut|alquimi|morte|renasc|cura|ciclo|ferment|putref|dissol|mudanca|metamorf|purific|renov|regener/.test(txt)) domain = 'transmutacao';
  else if (/abund|riqueza|colheita|prosper|fortuna|peixes|fertil|tesouro|multiplic|expans|buque|trevo|generos|fruct|dons|criac/.test(txt)) domain = 'abundancia';
  else if (/soberan|rei|imperador|coroa|justica|governa|comando|autoridade|vitoria|sol|honra|lideranc|dignid|nobreza/.test(txt)) domain = 'soberania';

  return { element, tria, domain };
}

const PROFILE_CACHE = new Map();

export function getSemanticProfile(cell, level) {
  const cacheKey = cell.id ? `${level}:${cell.id}` : null;
  if (cacheKey) {
    const cached = PROFILE_CACHE.get(cacheKey);
    if (cached) return cached;
  }

  const override = EXACT_OVERRIDES[cell.name];
  const base = override || inferFromText(cell, level);
  const dom = DOMAIN_TEMPLATES[base.domain] || DOMAIN_TEMPLATES.fluxo;
  const profile = Object.freeze({
    element: base.element,
    elementLabel: ELEMENT_LABELS[base.element] || 'Éter',
    tria: base.tria,
    triaShort: TRIA_SHORT[base.tria] || 'Mercúrio',
    triaLabel: TRIA_LABELS[base.tria] || TRIA_LABELS.mercurio,
    domain: base.domain,
    domainLabel: dom.label,
    flow: dom.flow,
    tension: dom.tension,
    question: dom.question,
  });

  if (cacheKey) PROFILE_CACHE.set(cacheKey, profile);
  return profile;
}

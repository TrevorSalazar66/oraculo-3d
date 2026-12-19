// Bloco 2 — Motores Alquímicos, Psíquicos e Astrológicos (4³ = 64)
// Opção B: 12 Operações Alquímicas + 12 Jung + 10 Planetas + 12 Signos + 12 Casas + 4 Fases + 2 Nodos Lunares = 64
// Organização 4×4×4: cada andar (y = 3..0) possui um anel externo de 12 células + núcleo central 2×2 (4 células)

const RING_12 = [
  [0, 0], [1, 0], [2, 0], [3, 0],
  [3, 1], [3, 2], [3, 3], [2, 3],
  [1, 3], [0, 3], [0, 2], [0, 1],
];

const CORE_4 = [
  [1, 1], [2, 1], [2, 2], [1, 2],
];

const OPERACOES_12 = [
  ['Calcinação', 'Queima do ego e redução da matéria rígida às cinzas essenciais.'],
  ['Congelação', 'Fixação e cristalização de forças voláteis em forma coerente.'],
  ['Fixação', 'Estabilização definitiva de um princípio antes instável ou disperso.'],
  ['Dissolução', 'Liquefação de estruturas antigas nas águas do inconsciente.'],
  ['Digestão', 'Maturação lenta por calor constante e assimilação silenciosa.'],
  ['Destilação', 'Purificação por ciclos de elevação e condensação da essência.'],
  ['Sublimação', 'Elevação direta do denso ao sutil, refinando o impulso bruto.'],
  ['Separação', 'Discernimento cirúrgico entre o essencial e o resíduo inerte.'],
  ['Ceração', 'Amolecimento da matéria seca para torná-la maleável e permeável.'],
  ['Fermentação', 'Putrefação fértil que desperta nova vida espiritual a partir da decomposição.'],
  ['Multiplicação', 'Amplificação de potência e ressonância da substância purificada.'],
  ['Projeção', 'Transmutação final: aplicação ativa da Pedra sobre a realidade externa.'],
];

const FASES_4 = [
  ['Nigredo', 'Obra em Negro: decomposição, caos fecundo, confronto com a matéria prima bruta.'],
  ['Albedo', 'Obra em Branco: purificação, lavagem, clareza lunar e reconciliação interna.'],
  ['Citrinitas', 'Obra em Amarelo: despertar solar, discernimento consciente e amadurecimento.'],
  ['Rubedo', 'Obra em Vermelho: integração total, encarnação viva e consumação da Grande Obra.'],
];

const JUNG_12 = [
  ['O Inocente', 'Confiança primordial, busca por integridade, abertura e estado não corrompido.'],
  ['O Órfão', 'Realismo empático, senso de pertencimento, resiliência frente à vulnerabilidade.'],
  ['O Herói', 'Coragem de enfrentar o obstáculo, disciplina, provação e superação ativa.'],
  ['O Cuidador', 'Proteção, nutrição, serviço altruísta e sustentação do outro.'],
  ['O Explorador', 'Autonomia, busca de horizontes novos e recusa ao confinamento.'],
  ['O Rebelde', 'Ruptura de padrões obsoletos, catarse radical e demolição do estagnado.'],
  ['O Amante', 'Atracão, devoção, entrega estética, vínculo profundo e intensidade sensual.'],
  ['O Criador', 'Imaginação formadora, visão original e materialização de mundos novos.'],
  ['O Bobo da Corte', 'Subversão lúcida pelo humor, leveza, paradoxo e quebra da rigidez.'],
  ['O Sábio', 'Investigação objetiva, discernimento, verdade estrutural e lucidez.'],
  ['O Mago', 'Catalisador de transmutação, domínio das leis ocultas e síntese de opostos.'],
  ['O Governante', 'Ordem, responsabilidade sistêmica, soberania e estabilidade da estrutura.'],
];

const PLANETAS_10 = [
  ['Sol', 'Centro de consciência, vitalidade radiante, propósito e soberania.'],
  ['Lua', 'Ritmo cíclico, memória emocional, instinto, marés e reflexo inconsciente.'],
  ['Mercúrio', 'Intelecto ágil, mediação, linguagem, troca, códigos e mensageiro.'],
  ['Vênus', 'Atração, harmonia, valor, desejo, estética e vínculo magnético.'],
  ['Marte', 'Corte, impulso combativo, desejo afirmativo, fricção e iniciativa.'],
  ['Júpiter', 'Expansão, sentido amplo, abundância, síntese filosófica e generosidade.'],
  ['Saturno', 'Limite, tempo, gravidade, estrutura rigorosa, prova e cristalização.'],
  ['Urano', 'Ruptura elétrica, liberdade súbita, despertar, invenção e desvio do padrão.'],
  ['Netuno', 'Dissolução de fronteiras, sonho, mística, névoa psíquica e unidade.'],
  ['Plutão', 'Submundo, compressão extrema, morte simbólica e regeneração irreversível.'],
];

const SIGNOS_12 = [
  ['Áries', 'Fogo Cardinal: ignição, pioneirismo, impulso frontal e nascimento.'],
  ['Touro', 'Terra Fixa: permanência, sensorialidade, acúmulo e firmeza material.'],
  ['Gêmeos', 'Ar Mutável: dualidade, curiosidade, articulação e múltiplas conexões.'],
  ['Câncer', 'Água Cardinal: proteção, raiz ancestral, nutrição e abrigo emocional.'],
  ['Leão', 'Fogo Fixo: irradiação solar, expressão autoral, centro e magnanimidade.'],
  ['Virgem', 'Terra Mutável: análise fina, ajuste técnico, purificação e ofício.'],
  ['Libra', 'Ar Cardinal: balança, simetria relacional, estética e negociação de opostos.'],
  ['Escorpião', 'Água Fixa: intensidade abissal, transmutação, segredo e poder emocional.'],
  ['Sagitário', 'Fogo Mutável: flecha de sentido, expansão, horizonte e busca filosófica.'],
  ['Capricórnio', 'Terra Cardinal: ascensão metódica, estrutura duradoura e autoridade.'],
  ['Aquário', 'Ar Fixo: rede sistêmica, visão futurista, ruptura coletiva e distanciamento lúcido.'],
  ['Peixes', 'Água Mutável: oceano unitivo, compaixão, dissolução e síntese final do ciclo.'],
];

const CASAS_12 = [
  ['Casa I · Ascendente', 'Identidade imediata, corpo, presença e forma de iniciar ciclos.'],
  ['Casa II · Recursos', 'Valores pessoais, sustento material, posse e estabilidade tangível.'],
  ['Casa III · Trocas', 'Comunicação próxima, aprendizado, deslocamentos e ambiente imediato.'],
  ['Casa IV · Raízes', 'Fundo do Céu, lar, ancestralidade, base íntima e fundação emocional.'],
  ['Casa V · Criação', 'Expressão criativa, prazer, jogo, romance e brilho espontâneo.'],
  ['Casa VI · Ofício', 'Rotina, saúde, método cotidiano, serviço e refinamento prático.'],
  ['Casa VII · Espelho', 'Descendente, parcerias, contratos, alteridade e encontros diretos.'],
  ['Casa VIII · Crise', 'Recursos compartilhados, tabus, fusão profunda, perda e renascimento.'],
  ['Casa IX · Horizonte', 'Filosofia, viagens longas, sistemas de crença e expansão de visão.'],
  ['Casa X · Zênite', 'Meio do Céu, vocação pública, legado, autoridade e culminação.'],
  ['Casa XI · Rede', 'Comunidade, afinidades eletivas, projetos futuros e inteligência coletiva.'],
  ['Casa XII · Limiar', 'Inconsciente coletivo, recolhimento, dissolução de ciclos e bastidores ocultos.'],
];

const NODOS_2 = [
  ['Nodo Norte (Cabeça do Dragão)', 'Vetor de expansão, apetite evolutivo e território ainda não dominado.'],
  ['Nodo Sul (Cauda do Dragão)', 'Vetor de memória acumulada, automatismo, síntese passada e liberação.'],
];

export const BLOCO_2 = {
  level: 2,
  size: 4,
  total: 64,
  title: 'Bloco 2 — Alquimia, Jung e Astrologia',
  shortTitle: 'B2 · Motores (4³)',
  subtitle: '12 Operações + 4 Fases + 12 Jung + 10 Planetas + 12 Signos + 12 Casas + 2 Nodos',
  floorNames: [
    'Andar 0 · Casas & Fronteira',
    'Andar 1 · Zodíaco & Planetas Sociais',
    'Andar 2 · Jung & Planetas Pessoais',
    'Andar 3 · Obra Alquímica',
  ],
  categories: [
    { id: 'Operações Alquímicas', label: 'Operações Alquímicas (12)', color: '#f97316' },
    { id: 'Fases da Obra', label: 'Fases da Obra (4)', color: '#facc15' },
    { id: 'Arquétipos de Jung', label: 'Arquétipos de Jung (12)', color: '#a855f7' },
    { id: 'Planetas', label: 'Planetas Modernos (10)', color: '#38bdf8' },
    { id: 'Signos do Zodíaco', label: 'Signos do Zodíaco (12)', color: '#ec4899' },
    { id: 'Casas Astrológicas', label: 'Casas Astrológicas (12)', color: '#22c55e' },
    { id: 'Nodos Lunares', label: 'Nodos Lunares (2)', color: '#e2e8f0' },
  ],
  cells: (() => {
    const cells = [];
    const pushItem = (x, y, z, idx, name, desc, cat, color, floorName) => {
      cells.push({
        id: `b2_${y}_${x}_${z}`,
        x, y, z,
        name,
        shortName: name.replace(/^Casa /, 'C').split(' · ')[0].slice(0, 10),
        category: cat,
        subgroup: floorName,
        color,
        floorName,
        description: desc,
        keywords: [cat, name.split(' · ')[0]],
      });
    };

    // Floor 3 (Topo): 12 Operações Alquímicas + 4 Fases da Obra
    OPERACOES_12.forEach(([n, d], i) => {
      const [x, z] = RING_12[i];
      pushItem(x, 3, z, i, n, d, 'Operações Alquímicas', '#f97316', 'Andar 3 · Obra Alquímica');
    });
    FASES_4.forEach(([n, d], i) => {
      const [x, z] = CORE_4[i];
      pushItem(x, 3, z, i, n, d, 'Fases da Obra', '#facc15', 'Andar 3 · Obra Alquímica');
    });

    // Floor 2: 12 Arquétipos de Jung + 4 Planetas Pessoais (Sol, Lua, Mercúrio, Vênus)
    JUNG_12.forEach(([n, d], i) => {
      const [x, z] = RING_12[i];
      pushItem(x, 2, z, i, n, d, 'Arquétipos de Jung', '#a855f7', 'Andar 2 · Jung & Planetas Pessoais');
    });
    PLANETAS_10.slice(0, 4).forEach(([n, d], i) => {
      const [x, z] = CORE_4[i];
      pushItem(x, 2, z, i, n, d, 'Planetas', '#38bdf8', 'Andar 2 · Jung & Planetas Pessoais');
    });

    // Floor 1: 12 Signos + 4 Planetas (Marte, Júpiter, Saturno, Urano)
    SIGNOS_12.forEach(([n, d], i) => {
      const [x, z] = RING_12[i];
      pushItem(x, 1, z, i, n, d, 'Signos do Zodíaco', '#ec4899', 'Andar 1 · Zodíaco & Planetas Sociais');
    });
    PLANETAS_10.slice(4, 8).forEach(([n, d], i) => {
      const [x, z] = CORE_4[i];
      pushItem(x, 1, z, i, n, d, 'Planetas', '#38bdf8', 'Andar 1 · Zodíaco & Planetas Sociais');
    });

    // Floor 0 (Base): 12 Casas + Netuno, Plutão, Nodo Norte, Nodo Sul
    CASAS_12.forEach(([n, d], i) => {
      const [x, z] = RING_12[i];
      pushItem(x, 0, z, i, n, d, 'Casas Astrológicas', '#22c55e', 'Andar 0 · Casas & Fronteira');
    });
    PLANETAS_10.slice(8, 10).forEach(([n, d], i) => {
      const [x, z] = CORE_4[i];
      pushItem(x, 0, z, i, n, d, 'Planetas', '#38bdf8', 'Andar 0 · Casas & Fronteira');
    });
    NODOS_2.forEach(([n, d], i) => {
      const [x, z] = CORE_4[i + 2];
      pushItem(x, 0, z, i, n, d, 'Nodos Lunares', '#e2e8f0', 'Andar 0 · Casas & Fronteira');
    });

    return cells;
  })(),
};

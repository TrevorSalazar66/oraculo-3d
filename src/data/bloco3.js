// Bloco 3 — Hermético-Cabalístico (5³ = 125)
// 22 Letras Hebraicas + 78 Tarot (22 Maiores + 16 Corte + 40 Menores) + 10 Sephiroth + 1 Da'at + 10 Qliphoth + 4 Mundos = 125

const MUNDOS_4 = [
  ['Atziluth', 'Mundo das Emanações: plano arquetípico puro, fogo primordial e centelha divina.'],
  ['Briah', 'Mundo da Criação: plano mental superior, arquétipos formadores e água cósmica.'],
  ['Yetzirah', 'Mundo da Formação: plano astral/formativo, padrões sutis, anjos e ar.'],
  ['Assiah', 'Mundo da Ação: plano material denso, manifestação concreta e terra.'],
];

const SEPHIROTH_10 = [
  ['1 · Kether (Coroa)', 'Unidade suprema, ponto de origem além da dualidade e vontade primordial.'],
  ['2 · Chokmah (Sabedoria)', 'Força ativa expansiva, impulso criador dinâmico e fluxo primordial.'],
  ['3 · Binah (Entendimento)', 'Forma receptiva, útero cósmico, estrutura, limite e tempo.'],
  ['4 · Chesed (Misericórdia)', 'Abundância estruturada, expansão benéfica, ordem generosa e jupiteriana.'],
  ['5 · Geburah (Severidade)', 'Corte necessário, disciplina, ajuste de força, fogo purificador e justiça.'],
  ['6 · Tiphareth (Beleza)', 'Centro solar da Árvore, harmonia dos opostos, sacrifício lúcido e coração.'],
  ['7 · Netzach (Vitória)', 'Desejo, instinto artístico, fluxo emocional, atração e vitalidade venusiana.'],
  ['8 · Hod (Esplendor)', 'Forma mental, intelecto rigoroso, linguagem, ciência mágica e estrutura.'],
  ['9 · Yesod (Fundação)', 'Plano astral/lunar, imagens, sonhos, interface entre o sutil e o físico.'],
  ['10 · Malkuth (Reino)', 'Manifestação física integral, corpo, realidade tangível e síntese dos 4 elementos.'],
];

const DAAT_1 = [
  ['Da\'at (Conhecimento / Abismo)', 'A esfera oculta sobre o Abismo: portal de travessia, ruptura cognitiva e síntese silenciosa.'],
];

const QLIPHOTH_10 = [
  ['Thaumiel (Gêmeos de Deus)', 'Tensão da dualidade primordial: divisão da coroa em duas forças rivais.'],
  ['Ghagiel (Os Obstáculos)', 'Caos dispersivo da força sem contenção; impulso cego sem direção.'],
  ['Satariel (Os Ocultadores)', 'Véu de ocultamento absoluto, rigidez fria e silêncio impenetrável.'],
  ['Gha\'agsheblah (Os Destruidores)', 'Excesso devorador que consome a própria forma pelo transbordamento.'],
  ['Golachab (Os Incendiários)', 'Fogo sem medida, ira vulcânica e rigor que queima além do necessário.'],
  ['Thagirion (Os Disputadores)', 'Sol negro: atrito no ego central, orgulho ou lucidez solitária no abismo.'],
  ['A\'arab Zaraq (Corvos da Dispersão)', 'Paixão fragmentada, desejo sem foco e dispersão emocional.'],
  ['Samael (Veneno de Deus)', 'Intelecto ilusório, racionalização excessiva e labirinto de artifícios.'],
  ['Gamaliel (Os Obscenos)', 'Saturação astral, obsessões oníricas, fantasmas do desejo e fixação.'],
  ['Lilith / Nahemoth (Reino Noturno)', 'Densa matéria em estado bruto, instinto indomado e portal da noite física.'],
];

const HEBRAICO_22 = [
  ['Aleph (א)', 'Caminho 11 · Mãe (Ar) · Sopro silencioso, potencial infinito, unidade antes do som.'],
  ['Beth (ב)', 'Caminho 12 · Dupla (Mercúrio) · Casa, receptáculo, dualidade e arquitetura da mente.'],
  ['Gimel (ג)', 'Caminho 13 · Dupla (Lua) · Camelo, travessia do abismo e memória intuitiva.'],
  ['Daleth (ד)', 'Caminho 14 · Dupla (Vênus) · Porta, limiar fértil, beleza e passagem criadora.'],
  ['Heh (ה)', 'Caminho 15 · Simples (Áries) · Janela, visão clara, sopro de revelação e contorno.'],
  ['Vav (ו)', 'Caminho 16 · Simples (Touro) · Prego/Gancho, conexão entre alto e baixo, perseverança.'],
  ['Zayin (ז)', 'Caminho 17 · Simples (Gêmeos) · Espada, discernimento que separa para escolher.'],
  ['Cheth (ח)', 'Caminho 18 · Simples (Câncer) · Cerca/Recinto, proteção da força vital e contenção.'],
  ['Teth (ט)', 'Caminho 19 · Simples (Leão) · Serpente, energia primordial domada pela presença.'],
  ['Yod (י)', 'Caminho 20 · Simples (Virgem) · Mão/Semente, ponto primordial de toda ação e ofício.'],
  ['Kaph (כ)', 'Caminho 21 · Dupla (Júpiter) · Palma da mão, apreensão, ciclo e giro da fortuna.'],
  ['Lamed (ל)', 'Caminho 22 · Simples (Libra) · Aguilhão, ajuste de equilíbrio e direção justa.'],
  ['Mem (מ)', 'Caminho 23 · Mãe (Água) · Águas primordiais, matriz fluída, silêncio e inversão.'],
  ['Nun (נ)', 'Caminho 24 · Simples (Escorpião) · Peixe, vida que nasce na decomposição e transformação.'],
  ['Samekh (ס)', 'Caminho 25 · Simples (Sagitário) · Apoio/Pilar, temperança, alquimia e sustentação.'],
  ['Ayin (ע)', 'Caminho 26 · Simples (Capricórnio) · Olho, foco material, sombra do desejo e exame cru.'],
  ['Peh (פ)', 'Caminho 27 · Dupla (Marte) · Boca, palavra que rompe estruturas rígidas e libera.'],
  ['Tzaddi (צ)', 'Caminho 28 · Simples (Aquário) · Anzol, inspiração celeste e direcionamento sutil.'],
  ['Qoph (ק)', 'Caminho 29 · Simples (Peixes) · Nuca, limiar do sono, instinto ancestral e marés ocultas.'],
  ['Resh (ר)', 'Caminho 30 · Dupla (Sol) · Cabeça, clareza solar, despertar e vitalidade consciente.'],
  ['Shin (ש)', 'Caminho 31 · Mãe (Fogo) · Dente/Chama, fogo transformador que consome e renova.'],
  ['Tav (ת)', 'Caminho 32 · Dupla (Saturno) · Cruz/Selo, síntese final, limite e realização no mundo.'],
];

const MAIORES_22 = [
  ['0 · O Louco', 'Salto no desconhecido, liberdade radical, inocência cósmica e potencial puro.'],
  ['I · O Mago', 'Vontade focalizada, canalização de ferramentas e início consciente.'],
  ['II · A Sacerdotisa', 'Silêncio fértil, saber oculto, intuição lunar e véu entre mundos.'],
  ['III · A Imperatriz', 'Abundância criativa, gestação, natureza viva e expressão sensual.'],
  ['IV · O Imperador', 'Estrutura soberana, lei, fronteira clara e domínio material.'],
  ['V · O Hierofante', 'Tradição viva, ponte pedagógica, rito e transmissão de sentido.'],
  ['VI · Os Enamorados', 'Escolha decisiva, síntese de polaridades, atração e alinhamento ético.'],
  ['VII · O Carro', 'Direção firme sob forças opostas, conquista e avanço disciplinado.'],
  ['VIII · A Força', 'Domínio gentil do instinto, coragem serena e potência integrada.'],
  ['IX · O Eremita', 'Recolhimento lúcido, lanterna interior, pesquisa solitária e prudência.'],
  ['X · A Roda da Fortuna', 'Giro inevitável dos ciclos, sincronicidade e mudança de maré.'],
  ['XI · A Justiça', 'Equilíbrio exato, causa e consequência, corte objetivo e clareza.'],
  ['XII · O Enforcado', 'Suspensão voluntária, inversão de perspectiva e entrega estratégica.'],
  ['XIII · A Morte', 'Encerramento irreversível, troca de pele e espaço para o novo ciclo.'],
  ['XIV · A Temperança', 'Alquimia dos opostos, dosagem precisa, cura e fluxo harmônico.'],
  ['XV · O Diabo', 'Vínculo intenso, apetite bruto, teste de apego e força telúrica.'],
  ['XVI · A Torre', 'Colapso súbito de falsas estruturas, relâmpago libertador e verdade nua.'],
  ['XVII · A Estrela', 'Esperança serena, orientação celeste, cura aberta e inspiração limpa.'],
  ['XVIII · A Lua', 'Limiar das sombras, reflexos ambíguos, sonhos profundos e instinto.'],
  ['XIX · O Sol', 'Clareza plena, alegria vital, sucesso transparente e aquecimento.'],
  ['XX · O Julgamento', 'Chamado de despertar, balanço profundo e renascimento de propósito.'],
  ['XXI · O Mundo', 'Totalidade integrada, fechamento magistral do ciclo e dança cósmica.'],
];

const NAIPES = [
  { key: 'Paus', elem: 'Fogo', theme: 'vontade, ação, impulso criativo e empreendimento' },
  { key: 'Copas', elem: 'Água', theme: 'emoção, vínculo, intuição e receptividade' },
  { key: 'Espadas', elem: 'Ar', theme: 'pensamento, conflito, corte lógico e verdade' },
  { key: 'Ouros', elem: 'Terra', theme: 'matéria, ofício, recursos e manifestação concreta' },
];

const CORTE_RANKS = [
  ['Valete', 'Terra do naipe: aprendizado, mensagem inicial, curiosidade e centelha prática'],
  ['Cavaleiro', 'Fogo do naipe: movimento intenso, avanço impetuoso e foco direcionado'],
  ['Rainha', 'Água do naipe: domínio interno, nutrição madura e magnetismo receptivo'],
  ['Rei', 'Ar/Fogo soberano do naipe: autoridade consolidada, comando e maestria externa'],
];

const MENORES_DESC = {
  Paus: [
    'Centelha inaugural de vontade, entusiasmo criativo e abertura súbita de empreendimento.',
    'Planejamento estratégico no horizonte, escolha de rumo e domínio inicial do território.',
    'Expansão em curso, visão de longo alcance e primeiros navios/projetos em movimento.',
    'Celebração de marco conquistado, estrutura alegre, estabilidade e pertencimento.',
    'Fricção competitiva, disputa de espaço criativo e atrito que testa a firmeza da vontade.',
    'Vitória reconhecida, confiança renovada, liderança visível e progresso merecido.',
    'Defesa firme de posição conquistada diante de pressões ou concorrência externa.',
    'Aceleração súbita, notícias velozes, fluxo desimpedido e precipitação de eventos.',
    'Resiliência no limiar do cansaço: guardar a fronteira após longa jornada de esforço.',
    'Sobrecarga de responsabilidades; sucesso pesado que pede delegar ou soltar excessos.',
  ],
  Copas: [
    'Transbordamento afetivo inaugural, intuição cristalina, acolhimento e abertura do coração.',
    'Encontro recíproco, aliança harmônica, magnetismo mútuo e reconhecimento entre pares.',
    'Alegria compartilhada, comunidade fértil, celebração e apoio mútuo genuíno.',
    'Saturação emocional ou tédio que impede enxergar uma nova oferta bem diante dos olhos.',
    'Luto pelo que derramou; dor da perda que pede voltar-se às taças ainda de pé.',
    'Memória afetiva, nostalgia curativa, inocência reencontrada e raízes emocionais.',
    'Multiplicidade de desejos e miragens; excesso de opções que exige discernimento lúcido.',
    'Partida voluntária em busca de sentido mais profundo; deixar para trás o que já não nutre.',
    'Satisfação plena, realização de desejo pessoal, prazer maduro e autossuficiência afetiva.',
    'Plenitude relacional, harmonia duradoura, paz partilhada e fechamento fértil do ciclo.',
  ],
  Espadas: [
    'Corte de clareza absoluta, verdade incisiva, ideia afiada e ruptura de névoa mental.',
    'Impasse defensivo, olhos vendados adiando uma decisão necessária entre dois polos.',
    'Dor lúcida da verdade, ferida afetiva exposta que, ao ser reconhecida, inicia a cura.',
    'Trégua estratégica, repouso mental, silêncio restaurador antes do próximo movimento.',
    'Vitória amarga ou conflito desgastante; alerta sobre orgulho, artifício ou batalha vã.',
    'Travessia de águas turbulentas para margem mais calma; transição racional e alívio.',
    'Estratégia oblíqua, astúcia solitária, manobra silenciosa ou risco de omissão.',
    'Paralisia por auto-limitação mental; amarras ilusórias que se dissolvem com lucidez.',
    'Ansiedade noturna, ruminação intensa e medos ampliados pela mente sem descanso.',
    'Fim definitivo de um ciclo mental desgastado; encerramento duro que já anuncia a aurora.',
  ],
  Ouros: [
    'Semente concreta de prosperidade, oportunidade tangível, saúde e base material fértil.',
    'Equilíbrio ágil entre múltiplas demandas, adaptação prática e ritmo sustentável.',
    'Maestria artesanal, colaboração técnica qualificada e construção sólida passo a passo.',
    'Contenção e conservação de recursos; segurança que pode virar rigidez ou apego excessivo.',
    'Escassez ou vulnerabilidade material; prova que revela ajuda próxima quando se pede apoio.',
    'Circulação justa de recursos, generosidade equilibrada, troca honesta e suporte mútuo.',
    'Avaliação paciente da colheita em maturação; calibrar esforço e retorno no médio prazo.',
    'Dedicação disciplinada ao ofício, refinamento técnico contínuo e domínio pelo trabalho.',
    'Independência conquistada, fruição elegante dos próprios frutos e autonomia material.',
    'Legado consolidado, estabilidade geracional, estrutura duradoura e culminação prática.',
  ],
};

export const BLOCO_3 = {
  level: 3,
  size: 5,
  total: 125,
  title: 'Bloco 3 — Hermético-Cabalístico',
  shortTitle: 'B3 · Kabbalah & Tarot (5³)',
  subtitle: '22 Hebraico + 78 Tarot + 10 Sephiroth + Da\'at + 10 Qliphoth + 4 Mundos',
  floorNames: [
    'Andar 0 · Arcanos Menores (Base)',
    'Andar 1 · Menores & Corte',
    'Andar 2 · Corte & Maiores',
    'Andar 3 · Hebraico & Maiores',
    'Andar 4 · Árvore da Vida & Mundos',
  ],
  categories: [
    { id: 'Kabbalah (Árvore)', label: 'Sephiroth / Da\'at / Mundos (15)', color: '#fbbf24' },
    { id: 'Qliphoth', label: 'Qliphoth (10)', color: '#dc2626' },
    { id: 'Alfabeto Hebraico', label: 'Alfabeto Hebraico (22)', color: '#c084fc' },
    { id: 'Tarot · Maiores', label: 'Tarot · Maiores (22)', color: '#f472b6' },
    { id: 'Tarot · Corte', label: 'Tarot · Corte (16)', color: '#38bdf8' },
    { id: 'Tarot · Menores', label: 'Tarot · Menores (40)', color: '#34d399' },
  ],
  cells: (() => {
    // Monta lista ordenada de 125 itens do Topo (y=4) para a Base (y=0)
    // Andar 4 (25 exatos): 4 Mundos + 10 Sephiroth + 1 Da'at + 10 Qliphoth
    const floor4 = [
      ...MUNDOS_4.map(([n, d]) => ({ name: n, short: n.slice(0, 8), cat: 'Kabbalah (Árvore)', color: '#fde047', desc: d, sub: 'Mundos Cabalísticos' })),
      ...SEPHIROTH_10.map(([n, d]) => ({ name: n, short: n.split(' · ')[1].split(' ')[0], cat: 'Kabbalah (Árvore)', color: '#fbbf24', desc: d, sub: 'Sephiroth' })),
      ...DAAT_1.map(([n, d]) => ({ name: n, short: 'Da\'at', cat: 'Kabbalah (Árvore)', color: '#ffffff', desc: d, sub: 'Esfera Oculta' })),
      ...QLIPHOTH_10.map(([n, d]) => ({ name: n, short: n.split(' ')[0], cat: 'Qliphoth', color: '#dc2626', desc: d, sub: 'Qliphoth' })),
    ];

    const rest100 = [
      ...HEBRAICO_22.map(([n, d]) => ({ name: n, short: n.split(' ')[0], cat: 'Alfabeto Hebraico', color: '#c084fc', desc: d, sub: '22 Caminhos' })),
      ...MAIORES_22.map(([n, d]) => ({ name: n, short: n.split(' · ')[0], cat: 'Tarot · Maiores', color: '#f472b6', desc: d, sub: 'Arcanos Maiores' })),
    ];

    for (const naipe of NAIPES) {
      for (const [rank, rdesc] of CORTE_RANKS) {
        rest100.push({
          name: `${rank} de ${naipe.key}`,
          short: `${rank.slice(0, 3)}·${naipe.key.slice(0, 3)}`,
          cat: 'Tarot · Corte',
          color: '#38bdf8',
          desc: `${rdesc}, expresso em ${naipe.key} (${naipe.elem}: ${naipe.theme}).`,
          sub: `Corte · ${naipe.key}`,
        });
      }
    }

    const NUM_LABELS = ['Ás', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
    for (const naipe of NAIPES) {
      const descs = MENORES_DESC[naipe.key];
      NUM_LABELS.forEach((num, idx) => {
        rest100.push({
          name: `${num} de ${naipe.key}`,
          short: `${num}·${naipe.key.slice(0, 3)}`,
          cat: 'Tarot · Menores',
          color: '#34d399',
          desc: `${descs[idx]} (${naipe.elem}: ${naipe.theme}).`,
          sub: `Menores · ${naipe.key}`,
        });
      });
    }

    const all125 = [...floor4, ...rest100]; // 25 + 100 = 125
    const floorNames = [
      'Andar 0 · Arcanos Menores (Base)',
      'Andar 1 · Menores & Corte',
      'Andar 2 · Corte & Maiores',
      'Andar 3 · Hebraico & Maiores',
      'Andar 4 · Árvore da Vida & Mundos',
    ];

    return all125.map((item, idx) => {
      const floorFromTop = Math.floor(idx / 25); // 0..4
      const y = 4 - floorFromTop;
      const rem = idx % 25;
      const z = Math.floor(rem / 5);
      const x = rem % 5;
      return {
        id: `b3_${idx}`,
        x, y, z,
        name: item.name,
        shortName: item.short,
        category: item.cat,
        subgroup: item.sub,
        color: item.color,
        floorName: floorNames[y],
        description: item.desc,
        keywords: [item.cat, item.sub, item.name.split(' · ')[0]],
      };
    });
  })(),
};

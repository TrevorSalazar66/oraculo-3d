// Bloco 5 — Entidades (6³ = 216, células indivisíveis)
// Fatia Superior (y=5,4 — Enxofre): 72 Anjos (Shem HaMephorash) [6×6×2]
// Fatia Central  (y=3,2 — Mercúrio): 4 Panteões × 18 = 72 [4 quadrantes de 3×3×2]
// Fatia Inferior (y=1,0 — Sal): 72 Entidades da Goetia [6×6×2]

const ANJOS_72 = [
  'Vehuiah', 'Jeliel', 'Sitael', 'Elemiah', 'Mahasiah', 'Lelahel', 'Achaiah', 'Cahetel',
  'Haziel', 'Aladiah', 'Lauviah (I)', 'Hahaiah', 'Iezalel', 'Mebahel', 'Hariel', 'Hakamiah',
  'Lauviah (II)', 'Caliel', 'Leuviah', 'Pahaliah', 'Nelchael', 'Yeiayel', 'Melahel', 'Haheuiah',
  'Nith-Haiah', 'Haaiah', 'Yerathel', 'Seheiah', 'Reiyel', 'Omael', 'Lecabel', 'Vasariah',
  'Yehuiah', 'Lehahiah', 'Chavakiah', 'Menadel', 'Aniel', 'Haamiah', 'Rehael', 'Ieiazel',
  'Hahahel', 'Mikael', 'Veuliah', 'Ylahiah', 'Sealiah', 'Ariel', 'Asaliah', 'Mihael',
  'Vehuel', 'Daniel', 'Hahasiah', 'Imamiah', 'Nanael', 'Nithael', 'Mebahiah', 'Poyel',
  'Nemamiah', 'Yeialel', 'Harahel', 'Mitzrael', 'Umabel', 'Iah-Hel', 'Anauel', 'Mehiel',
  'Damabiah', 'Manakel', 'Eyael', 'Habuhiah', 'Rochel', 'Jabamiah', 'Haiaiel', 'Mumiah',
];

const ANJOS_COROS = [
  'Serafins (Kether)', 'Querubins (Chokmah)', 'Tronos (Binah)', 'Dominações (Chesed)',
  'Potestades (Geburah)', 'Virtudes (Tiphareth)', 'Principados (Netzach)', 'Arcanjos (Hod)', 'Anjos (Yesod)',
];

const GOETIA_72 = [
  ['Bael', 'Rei · Leste · Visibilidade/invisibilidade, comando sobre forças ocultas e astúcia.'],
  ['Agares', 'Duque · Leste · Retorno do que partiu, línguas, abalo de estruturas fixas.'],
  ['Vassago', 'Príncipe · Descobrimento do oculto, visão do passado e do futuro.'],
  ['Samigina', 'Marquês · Ciências liberais, diálogo com memórias e ecos ancestrais.'],
  ['Marbas', 'Presidente · Verdade em segredos, cura/desequilíbrio corporal e engenho mecânico.'],
  ['Valefor', 'Duque · Astúcia, atração pelo risco e relações ambíguas de confiança.'],
  ['Amon', 'Marquês · Conciliação de rupturas, revelação do passado/futuro e intensidade ígnea.'],
  ['Barbatos', 'Duque · Linguagem da natureza, tesouros ocultos e mediação entre rivais.'],
  ['Paimon', 'Rei · Oeste · Artes, ciências, presença magnética e domínio do conhecimento.'],
  ['Buer', 'Presidente · Filosofia natural, ervas, restauração da saúde e lucidez moral.'],
  ['Gusion', 'Duque · Discernimento de questões complexas, honra e reconciliação.'],
  ['Sitri', 'Príncipe · Desejo ardente, atração magnética e revelação de segredos íntimos.'],
  ['Beleth', 'Rei · Paixão indomável, intensidade afetiva e teste de firmeza perante o caos.'],
  ['Leraje', 'Marquês · Conflito certeiro, tensão competitiva e feridas que não cicatrizam sem cura.'],
  ['Eligos', 'Duque · Estratégia, visão do que está por vir e leitura de alianças.'],
  ['Zepar', 'Duque · Impulso passional, desejo intenso e polaridade afetiva.'],
  ['Botis', 'Presidente · Mediação de disputas, verdade direta e discernimento temporal.'],
  ['Bathin', 'Duque · Virtudes das ervas e pedras, deslocamento rápido entre territórios.'],
  ['Sallos', 'Duque · Vínculo sereno, atração pacífica e concórdia afetiva.'],
  ['Purson', 'Rei · Conhecimento profundo do oculto, tesouros enterrados e síntese filosófica.'],
  ['Marax', 'Conde/Presidente · Astronomia, ciências liberais, pedras e plantas.'],
  ['Ipos', 'Conde/Príncipe · Coragem afiada, presença de espírito e engenhosidade verbal.'],
  ['Aim', 'Duque · Fogo catalisador, perspicácia rápida e respostas a questões veladas.'],
  ['Naberius', 'Marquês · Retórica, restauração de reputação perdida e domínio das artes.'],
  ['Glasya-Labolas', 'Presidente/Conde · Visão estratégica de conflitos, ciências e invisibilidade.'],
  ['Bune', 'Duque · Fluxo de riquezas, eloquência, sabedoria prática e transmutação material.'],
  ['Ronove', 'Marquês/Conde · Retórica refinada, idiomas e conquista de aliados.'],
  ['Berith', 'Duque · Transmutação alquímica de metais, ambição e clareza entre verdade e ilusão.'],
  ['Astaroth', 'Duque · Ciências exatas, história oculta, descoberta de verdades enterradas.'],
  ['Forneus', 'Marquês · Linguagem persuasiva, bom nome e entendimento entre adversários.'],
  ['Foras', 'Presidente · Lógica, ética, virtudes botânicas e recuperação do que se perdeu.'],
  ['Asmoday', 'Rei · Aritmética, geometria, artesanato, intensidade do desejo e força bruta.'],
  ['Gaap', 'Presidente/Príncipe · Filosofia, controle de marés afetivas e travessia veloz.'],
  ['Furfur', 'Conde · Tempestades, relâmpagos, vínculo conjugal e revelação sob pressão.'],
  ['Marchosias', 'Marquês · Combate firme, franqueza absoluta e resiliência em batalha.'],
  ['Stolas', 'Príncipe · Astronomia, ervas, pedras preciosas e contemplação estudiosa.'],
  ['Phenex', 'Marquês · Poesia, ciências harmoniosas e renascimento pela palavra.'],
  ['Halphas', 'Conde · Construção de torres/defesas, logística e preparação estrutural.'],
  ['Malphas', 'Presidente · Arquitetura, desconstrução de planos rivais e artifício.'],
  ['Raum', 'Conde · Redistribuição de recursos, demolição de orgulhos e reconciliação.'],
  ['Focalor', 'Duque · Ventos e mares, pressão oceânica e poder sobre fluxos indomáveis.'],
  ['Vepar', 'Duque · Águas turbulentas, navegação e intensidade emocional extrema.'],
  ['Sabnock', 'Marquês · Fortificações, proteção territorial e defesa prolongada.'],
  ['Shax', 'Marquês · Percepção seletiva, silenciamento de ruídos e descoberta de ocultações.'],
  ['Vine', 'Rei/Conde · Desvendamento de segredos, construção de muralhas e leitura do oculto.'],
  ['Bifrons', 'Conde · Astrologia, geometria, pedras, ervas e memória dos ciclos da morte.'],
  ['Uvall', 'Duque · Atração afetiva, amizade entre opostos e memória histórica.'],
  ['Haagenti', 'Presidente · Transmutação alquímica radical, sabedoria prática e inversão de estados.'],
  ['Crocell', 'Duque · Geometria, artes liberais, águas quentes e conforto oculto.'],
  ['Furcas', 'Cavaleiro · Filosofia, astronomia, retórica, lógica e quiromancia.'],
  ['Balam', 'Rei · Visão lúcida de tempos distintos, perspicácia e discrição.'],
  ['Alloces', 'Duque · Astronomia, ciências liberais e firmeza ígnea de foco.'],
  ['Camio', 'Presidente · Linguagem dos animais e das águas, argumentação afiada.'],
  ['Murmur', 'Duque/Conde · Filosofia profunda e diálogo com a memória dos que partiram.'],
  ['Orobas', 'Príncipe · Lealdade, proteção contra enganos, clareza temporal e dignidade.'],
  ['Gremory', 'Duque · Tesouros ocultos, intuição afetiva e leitura do tempo.'],
  ['Ose', 'Presidente · Ciências liberais, mudança de forma/perspectiva e teste da sanidade.'],
  ['Amy', 'Presidente · Astrologia, ciências liberais e tesouros guardados pelo fogo.'],
  ['Orias', 'Marquês · Regência dos astros, transmutação de posição social e diplomacia.'],
  ['Vapula', 'Duque · Ofícios manuais, engenharia, filosofia e maestria técnica.'],
  ['Zagan', 'Rei/Presidente · Sagacidade, alquimia de recursos comuns em valor real.'],
  ['Volac', 'Presidente · Localização exata de recursos ocultos e forças telúricas.'],
  ['Andras', 'Marquês · Discórdia extrema, teste de autocontrole e corte radical.'],
  ['Haures', 'Duque · Verdade impiedosa, fogo purificador e proteção contra armadilhas.'],
  ['Andrealphus', 'Marquês · Geometria avançada, medidas, astronomia e precisão técnica.'],
  ['Cimejes', 'Marquês · Gramática, lógica, retórica e recuperação de bens perdidos.'],
  ['Amdusias', 'Duque · Música invisível, ressonância sonora e abalo da natureza.'],
  ['Belial', 'Rei · Soberania autônoma, poder terreno, independência e prova de mérito.'],
  ['Decarabia', 'Marquês · Virtudes das pedras, pássaros, navegação simbólica e padrões.'],
  ['Seere', 'Príncipe · Velocidade instantânea, abundância súbita e execução ágil.'],
  ['Dantalion', 'Duque · Leitura das mentes, empatia psicológica, arte e mudança de pensamento.'],
  ['Andromalius', 'Conde · Retorno do que foi subtraído, exposição de fraudes e justiça prática.'],
];

const NORDICO_18 = [
  ['Odin', 'Pai de Todos · Sabedoria buscada no sacrifício, runas, inspiração e estratégia.'],
  ['Thor', 'Guardião de Midgard · Trovão, força direta, proteção contra o caos e vigor.'],
  ['Freyja', 'Senhora dos Vanir · Seiðr, amor intenso, soberania sensual e escolha dos bravos.'],
  ['Freyr', 'Senhor da Colheita · Paz fértil, abundância, sol suave e prosperidade.'],
  ['Frigg', 'Tecelã do Destino · Clarividência silenciosa, lar, conselho e proteção.'],
  ['Loki', 'Catalisador · Astúcia, quebra de rigidez, metamorfose e caos criativo.'],
  ['Tyr', 'Deus da Lei · Justiça juramentada, coragem, sacrifício consciente e honra.'],
  ['Heimdall', 'Guardião de Bifröst · Vigilância absoluta, percepção aguçada e fronteiras.'],
  ['Baldr', 'O Luminoso · Beleza íntegra, pureza solar, concórdia e renovação cíclica.'],
  ['Hel', 'Senhora do Submundo · Acolhimento do fim, memória ancestral e limiar silencioso.'],
  ['Skaði', 'Deusa do Inverno · Gelo, montanha, caça solitária, autonomia e foco frio.'],
  ['Njörðr', 'Senhor dos Mares · Ventos favoráveis, navegação segura e prosperidade costeira.'],
  ['Idunn', 'Guardiã das Maçãs · Juventude vital, regeneração contínua e preservação.'],
  ['Bragi', 'Escaldo Divino · Poesia, eloquência, memória cantada e poder da palavra.'],
  ['Vidar', 'O Silencioso · Força quieta, paciência extrema e restauração após a ruptura.'],
  ['Ullr', 'Arqueiro do Gelo · Precisão, juramentos, inverno rigoroso e foco certeiro.'],
  ['Forseti', 'Juiz Pacífico · Mediação de disputas, verdade justa e reconciliação.'],
  ['Sif', 'Cabelos Dourados · Terra fértil, colheita dourada, firmeza e vínculo familiar.'],
];

const EGIPCIO_18 = [
  ['Rá', 'Sol Supremo · Ordem vital diária, irradiação criadora e navegação pelos ciclos.'],
  ['Ísis', 'Grande em Magia · Sabedoria curativa, reconstrução do despedaçado e soberania.'],
  ['Osíris', 'Senhor do Renascimento · Morte fértil, ciclos do Nilo, julgamento e regeneração.'],
  ['Hórus', 'Olho Vigilante · Visão clara, foco real, restauração da ordem e proteção.'],
  ['Thoth', 'Escriba Divino · Escrita, medida, ciência hermética, equilíbrio e memória.'],
  ['Anúbis', 'Guardião dos Limiares · Travessia segura, pesagem do coração e preservação.'],
  ['Sekhmet', 'A Poderosa · Fogo solar implacável, purificação extrema e medicina de choque.'],
  ['Hathor', 'Senhora da Alegria · Música, beleza, nutrição afetiva, prazer e acolhimento.'],
  ['Ptah', 'Arquiteto Primordial · Criação pela palavra e pelo pensamento, ofício e forma.'],
  ['Ma\'at', 'Ordem Cósmica · Verdade, justiça exata, leveza da pluma e equilíbrio universal.'],
  ['Set', 'Senhor do Deserto · Tempestade, ruptura necessária, defesa na noite e força crua.'],
  ['Bastet', 'Guardiã Felina · Proteção sutil, sensualidade desperta, agilidade e lar.'],
  ['Néftis', 'Senhora do Crepúsculo · Luto lúcido, apoio invisível, sombra acolhedora e transição.'],
  ['Khnum', 'Oleiro Divino · Modelagem da forma vital no torno, nascentes e criação material.'],
  ['Sobek', 'Senhor das Águas · Instinto territorial, fertilidade bruta, proteção feroz.'],
  ['Nut', 'Abóbada Celeste · Céu estrelado, ciclo cósmico, contenção ampla e renascimento.'],
  ['Geb', 'Terra Viva · Fundação física, estabilidade telúrica, colheita e sustentação.'],
  ['Amon', 'O Oculto · Sopro invisível por trás das formas, mistério criador e soberania.'],
];

const GRECO_ROMANO_18 = [
  ['Zeus / Júpiter', 'Soberano do Céu · Raio, autoridade, expansão, lei ampla e síntese.'],
  ['Hera / Juno', 'Rainha do Olimpo · Alianças legítimas, soberania doméstica e firmeza.'],
  ['Poseidon / Netuno', 'Senhor dos Mares · Profundidade emocional, abalo sísmico e forças oceânicas.'],
  ['Deméter / Ceres', 'Mãe das Colheitas · Ciclos da terra, nutrição, perda e retorno da abundância.'],
  ['Atena / Minerva', 'Sabedoria Estratégica · Razão clara, ofício refinado, justiça e proteção lúcida.'],
  ['Apolo', 'Luz & Forma · Música, profecia, cura solar, medida estética e clareza.'],
  ['Ártemis / Diana', 'Caçadora Lunar · Independência selvagem, foco certeiro, natureza intocada.'],
  ['Ares / Marte', 'Impulso Guerreiro · Coragem frontal, combate direto, calor e afirmação.'],
  ['Afrodite / Vênus', 'Espuma do Mar · Beleza magnética, desejo, harmonia estética e atração.'],
  ['Hefesto / Vulcano', 'Ferreiro Divino · Fogo na terra, engenho técnico, criação sob fogo e resiliência.'],
  ['Hermes / Mercúrio', 'Mensageiro Alado · Travessia de fronteiras, comércio, astúcia, escrita e guia.'],
  ['Héstia / Vesta', 'Chama do Lar · Centro sereno, foco silencioso, sustentação e calor constante.'],
  ['Dionísio / Baco', 'Êxtase & Vinho · Dissolução de máscaras, catarse criativa, teatro e renascimento.'],
  ['Hades / Plutão', 'Senhor das Riquezas Ocultas · Submundo, profundidade irreversível e tesouros internos.'],
  ['Perséfone / Prosérpina', 'Rainha dos Dois Mundos · Travessia cíclica entre sombra profunda e primavera.'],
  ['Hécate', 'Guardiã das Encruzilhadas · Tochas na noite, escolhas liminares e magia profunda.'],
  ['Cronos / Saturno', 'Senhor do Tempo · Maturação rigorosa, limite inevitável, colheita e estrutura.'],
  ['Eros / Cupido', 'Força de Ligação · Impulso primordial de atração que une opostos e cria movimento.'],
];

const AFRO_18 = [
  ['Oxalá', 'Paz & Criação · Brancura serena, equilíbrio supremo, paciência e elevação.'],
  ['Exu', 'Senhor dos Caminhos · Comunicação, movimento, encruzilhada, troca e dinâmica viva.'],
  ['Ogum', 'Senhor do Ferro · Abertura de estradas, coragem prática, tecnologia e conquista.'],
  ['Oxóssi', 'Caçador de Uma Flecha · Foco preciso, fartura da mata, pesquisa e agilidade.'],
  ['Xangô', 'Senhor da Justiça · Trovão, pedreira, equilíbrio ético, fogo e autoridade firme.'],
  ['Iansã / Oyá', 'Senhora dos Ventos · Tempestade renovadora, coragem rápida, corte e movimento.'],
  ['Oxum', 'Águas Doces · Doçura magnética, prosperidade, fertilidade, diplomacia e espelho.'],
  ['Iemanjá', 'Mãe das Águas Salgadas · Acolhimento oceânico, equilíbrio mental, proteção e fluxo.'],
  ['Nanã Buruku', 'Lama Primordial · Sabedoria ancestral, decantação lenta, origem e encerramento.'],
  ['Obaluaiê / Omolu', 'Senhor da Terra & Cura · Transmutação da dor, silêncio profundo e renascimento.'],
  ['Ossain', 'Guardião das Folhas · Segredo botânico, cura natural, vitalidade verde e rigor.'],
  ['Oxumarê', 'Arco-Íris & Serpente · Renovação contínua, ciclos de riqueza e ponte céu-terra.'],
  ['Logunedé', 'Encontro Mata & Rio · Síntese de foco e doçura, versatilidade e juventude criativa.'],
  ['Obá', 'Guerreira das Águas Revoltas · Firmeza de caráter, concentração e defesa leal.'],
  ['Ewá', 'Visão do Horizonte · Clarividência sutil, pureza de percepção, névoa e mistério.'],
  ['Ibeji', 'Dupla da Alegria · Renovação lúdica, espontaneidade, esperança e leveza vital.'],
  ['Iroko', 'Árvore do Tempo · Ancestralidade viva, paciência milenar e eixo vertical da terra.'],
  ['Oxaguiã', 'Jovem Guerreiro da Paz · Inovação inquieta, justiça ativa e progresso criativo.'],
];

export const BLOCO_5 = {
  level: 5,
  size: 6,
  total: 216,
  isLeaf: true,
  title: 'Bloco 5 — Entidades (Células Indivisíveis)',
  shortTitle: 'B5 · Entidades (6³)',
  subtitle: '72 Anjos (Enxofre) + 72 Panteões 4×18 (Mercúrio) + 72 Goetia (Sal)',
  floorNames: [
    'Andar 0 · Goetia I (Sal)',
    'Andar 1 · Goetia II (Sal)',
    'Andar 2 · Panteões I (Mercúrio)',
    'Andar 3 · Panteões II (Mercúrio)',
    'Andar 4 · Anjos I (Enxofre)',
    'Andar 5 · Anjos II (Enxofre)',
  ],
  categories: [
    { id: '72 Anjos', label: '72 Anjos · Enxofre (72)', color: '#fde047' },
    { id: 'Panteão Nórdico', label: 'Panteão Nórdico (18)', color: '#38bdf8' },
    { id: 'Panteão Egípcio', label: 'Panteão Egípcio (18)', color: '#f59e0b' },
    { id: 'Panteão Greco-Romano', label: 'Panteão Greco-Romano (18)', color: '#c084fc' },
    { id: 'Panteão Afro-brasileiro', label: 'Panteão Afro-brasileiro (18)', color: '#22c55e' },
    { id: '72 Goetia', label: '72 Goetia · Sal (72)', color: '#ef4444' },
  ],
  cells: (() => {
    const cells = [];

    // Espiral concêntrica 6×6 (do centro solar para a periferia) para os 72 Anjos (9 Coros)
    const SPIRAL_6X6 = [];
    for (let z = 0; z < 6; z++) {
      for (let x = 0; x < 6; x++) {
        const dist = Math.hypot(x - 2.5, z - 2.5);
        const angle = Math.atan2(z - 2.5, x - 2.5);
        SPIRAL_6X6.push({ x, z, dist, angle });
      }
    }
    SPIRAL_6X6.sort((a, b) => a.dist - b.dist || a.angle - b.angle);

    // 1) Fatia Superior (y = 5, 4): 72 Anjos em espiral concêntrica por Coro (Kether/Serafins no centro -> Yesod na borda)
    ANJOS_72.forEach((name, idx) => {
      const y = idx < 36 ? 5 : 4;
      const slot = SPIRAL_6X6[idx % 36];
      const coro = ANJOS_COROS[Math.floor(idx / 8)];
      cells.push({
        id: `b5_anjo_${idx + 1}`,
        x: slot.x, y, z: slot.z,
        name: `${String(idx + 1).padStart(2, '0')} · ${name}`,
        shortName: name.slice(0, 8),
        category: '72 Anjos',
        subgroup: `Shem HaMephorash · ${coro}`,
        color: '#fde047',
        floorName: y === 5 ? 'Andar 5 · Anjos II (Enxofre)' : 'Andar 4 · Anjos I (Enxofre)',
        description: `Entidade nº ${idx + 1} dos 72 Anjos (${coro}). Polo de fluxo, ordenação e clareza volátil (fatia Enxofre).`,
        keywords: ['72 Anjos', coro.split(' ')[0], 'Fluxo/Enxofre'],
      });
    });

    // 2) Fatia Central (y = 3, 2): 4 Panteões alinhados à rosa elemental de B1 (Fogo, Ar, Terra, Água)
    //    (-X,-Z) Fogo: Egípcio | (+X,-Z) Ar: Greco-Romano | (-X,+Z) Terra: Afro-brasileiro | (+X,+Z) Água: Nórdico
    const pantheons = [
      { list: EGIPCIO_18, cat: 'Panteão Egípcio', color: '#f59e0b', ox: 0, oz: 0, quad: 'Quadrante Fogo' },
      { list: GRECO_ROMANO_18, cat: 'Panteão Greco-Romano', color: '#c084fc', ox: 3, oz: 0, quad: 'Quadrante Ar' },
      { list: AFRO_18, cat: 'Panteão Afro-brasileiro', color: '#22c55e', ox: 0, oz: 3, quad: 'Quadrante Terra' },
      { list: NORDICO_18, cat: 'Panteão Nórdico', color: '#38bdf8', ox: 3, oz: 3, quad: 'Quadrante Água' },
    ];

    for (const p of pantheons) {
      p.list.forEach(([name, desc], idx) => {
        const y = idx < 9 ? 3 : 2;
        const rem = idx % 9;
        const z = p.oz + Math.floor(rem / 3);
        const x = p.ox + (rem % 3);
        cells.push({
          id: `b5_${p.cat.toLowerCase().replace(/[^a-z]/g, '')}_${idx + 1}`,
          x, y, z,
          name,
          shortName: name.split(' / ')[0].slice(0, 8),
          category: p.cat,
          subgroup: `Fatia Mercúrio · ${p.cat} (${p.quad})`,
          color: p.color,
          floorName: y === 3 ? 'Andar 3 · Panteões II (Mercúrio)' : 'Andar 2 · Panteões I (Mercúrio)',
          description: desc,
          keywords: [p.cat, 'Mediação/Mercúrio', p.quad],
        });
      });
    }

    // 3) Fatia Inferior (y = 1, 0): 72 Goetia distribuídos por afinidade elemental (4 quadrantes de 18)
    //    Quebra o espelhamento vertical artificial Anjo#k <-> Goetia#k e alinha à planta elemental de B1
    const goetiaBuckets = { fogo: [], ar: [], terra: [], agua: [] };
    GOETIA_72.forEach(([name, desc], idx) => {
      const txt = `${name} ${desc}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      let pref = 'terra';
      if (/fogo|igne|chama|combate|ira|batalha|paixao|desejo|relampago|guerra|rei/.test(txt)) pref = 'fogo';
      else if (/ciencia|logica|retorica|idioma|astrolog|astronomia|geometria|mente|vento|ar\b|filosofia/.test(txt)) pref = 'ar';
      else if (/agua|mar|mare|afetiv|amor|amizade|emocion|ocult|sonho|memoria|lua/.test(txt)) pref = 'agua';
      goetiaBuckets[pref].push({ name, desc, num: idx + 1 });
    });

    // Balanceia exatamente 18 entidades por quadrante elemental (4 × 18 = 72)
    const quadOrder = [
      { key: 'fogo', ox: 0, oz: 0, label: 'Quadrante Fogo' },
      { key: 'ar', ox: 3, oz: 0, label: 'Quadrante Ar' },
      { key: 'terra', ox: 0, oz: 3, label: 'Quadrante Terra' },
      { key: 'agua', ox: 3, oz: 3, label: 'Quadrante Água' },
    ];
    const overflow = [];
    for (const q of quadOrder) {
      while (goetiaBuckets[q.key].length > 18) {
        overflow.push(goetiaBuckets[q.key].pop());
      }
    }
    for (const q of quadOrder) {
      while (goetiaBuckets[q.key].length < 18 && overflow.length > 0) {
        goetiaBuckets[q.key].push(overflow.shift());
      }
    }

    for (const q of quadOrder) {
      goetiaBuckets[q.key].forEach((entry, idx) => {
        const y = idx < 9 ? 1 : 0;
        const rem = idx % 9;
        const z = q.oz + Math.floor(rem / 3);
        const x = q.ox + (rem % 3);
        cells.push({
          id: `b5_goetia_${entry.num}`,
          x, y, z,
          name: `${String(entry.num).padStart(2, '0')} · ${entry.name}`,
          shortName: entry.name.slice(0, 8),
          category: '72 Goetia',
          subgroup: `Ars Goetia · ${q.label}`,
          color: '#ef4444',
          floorName: y === 1 ? 'Andar 1 · Goetia II (Sal)' : 'Andar 0 · Goetia I (Sal)',
          description: `Entidade nº ${entry.num} da Goetia (fatia Sal · ${q.label}). ${entry.desc}`,
          keywords: ['72 Goetia', 'Saturação/Sal', q.label],
        });
      });
    }

    return cells;
  })(),
};

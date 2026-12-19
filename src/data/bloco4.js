// Bloco 4 — Oracular / Gráfico Paralelo (5³ = 125) [Provisório — validação funcional na leitura]
// Sistema Enoquiano (55 = 4 Tábuas + 21 Letras + 30 Éteres)
// Sistema Rúnico (34 = 24 Elder Futhark + 9 Mundos de Yggdrasil + 1 Wyrd)
// Baralho Cigano (36 = 36 Cartas Lenormand)
// Total: 55 + 34 + 36 = 125 (5×5×5)

const TABUAS_4 = [
  ['Tábua do Ar (Leste)', 'Watchtower Oriental: domínio do intelecto, ventos sutis e movimento mental.'],
  ['Tábua da Água (Oeste)', 'Watchtower Ocidental: domínio das marés profundas, espelhos e intuição.'],
  ['Tábua da Terra (Norte)', 'Watchtower Setentrional: domínio da fundação, forma fixa e gravidade.'],
  ['Tábua do Fogo (Sul)', 'Watchtower Meridional: domínio da chama criadora, impulso e transmutação.'],
];

const ENOQUIANO_21 = [
  ['Un (A)', 'Letra Enoquiana · Origem, unidade primordial e sopro inicial.'],
  ['Pa (B)', 'Letra Enoquiana · Estrutura receptiva, portal e contenção.'],
  ['Veh (C/K)', 'Letra Enoquiana · Vontade ativa, ignição e direcionamento.'],
  ['Gal (D)', 'Letra Enoquiana · Limiar, estabilidade e passagem firme.'],
  ['Or (F)', 'Letra Enoquiana · Fluxo luminoso, irradiação e calor.'],
  ['Drux (N)', 'Letra Enoquiana · Deslocamento contínuo, onda e travessia.'],
  ['Ged (G)', 'Letra Enoquiana · Matriz criadora, vínculo e fertilidade.'],
  ['Graph (E)', 'Letra Enoquiana · Visão panorâmica, clareza e revelação.'],
  ['Tal (M)', 'Letra Enoquiana · Profundidade aquática, memória e reflexão.'],
  ['Gon (I/Y)', 'Letra Enoquiana · Centelha focal, ponto de poder e precisão.'],
  ['Na (H)', 'Letra Enoquiana · Sopro organizador, equilíbrio e ressonância.'],
  ['Ur (L)', 'Letra Enoquiana · Alavanca, ajuste de justiça e ordenação.'],
  ['Mals (P)', 'Letra Enoquiana · Ruptura ativa, voz de comando e liberação.'],
  ['Ger (Q)', 'Letra Enoquiana · Profundidade oculta, ciclo lunar e mistério.'],
  ['Don (R)', 'Letra Enoquiana · Coroa solar, vitalidade e direção central.'],
  ['Ceph (Z)', 'Letra Enoquiana · Corte de discernimento, foco e polaridade.'],
  ['Med (O)', 'Letra Enoquiana · Totalidade circular, olho observador e ciclo.'],
  ['Fam (S)', 'Letra Enoquiana · Chama tríplice, refinamento e espírito ativo.'],
  ['Gisg (T)', 'Letra Enoquiana · Selo de fechamento, cruz e consolidação.'],
  ['Pal (X)', 'Letra Enoquiana · Cruzamento de forças, catalisador e síntese.'],
  ['Van (U/V)', 'Letra Enoquiana · Elo conector, ponte entre planos e sustentação.'],
];

const ETERES_30 = [
  ['30º Éter · TEX', 'O plano mais próximo da matéria: quatro camadas da manifestação concreta.'],
  ['29º Éter · RII', 'Movimento do céu estelar, ritmo cósmico e alinhamento de ciclos.'],
  ['28º Éter · BAG', 'Dissolução da dúvida, limiar de confiança e entrega lúcida.'],
  ['27º Éter · ZAA', 'Equilíbrio no caos, paciência estrutural e temperança do fogo.'],
  ['26º Éter · DES', 'Soberania da vontade sobre a dispersão; foco na essência.'],
  ['25º Éter · VTI', 'Proteção das fronteiras internas e vigilância do limiar.'],
  ['24º Éter · NIA', 'Atravessar o véu da ilusão; discernimento entre forma e essência.'],
  ['23º Éter · TOR', 'Fortaleza da estrutura, lei cósmica e firmeza inabalável.'],
  ['22º Éter · LIN', 'Fluxo das águas superiores, purificação e reconciliação.'],
  ['21º Éter · ASP', 'Desnudamento de causas; enxergar o mecanismo por trás dos eventos.'],
  ['20º Éter · KHR', 'Roda viva de energia; movimento cíclico de ascensão e queda.'],
  ['19º Éter · POP', 'Esfera da criação estética, harmonia viva e vitalidade fértil.'],
  ['18º Éter · ZEN', 'Sacrifício do supérfluo, purificação pelo fogo e renascimento.'],
  ['17º Éter · TAN', 'Equilíbrio de opostos extremos; a balança sob tensão máxima.'],
  ['16º Éter · LEA', 'Coroa da vitória espiritual; integração da luz com a experiência.'],
  ['15º Éter · OXO', 'Alquimia da dança cósmica; transmutação alegre da densidade.'],
  ['14º Éter · VTA', 'Recolhimento no santuário silencioso; preparação antes do abismo.'],
  ['13º Éter · ZIM', 'Jardim interior de revelação; compreensão direta sem mediação.'],
  ['12º Éter · LOE', 'Fusão dos contrários no cálice; entrega total do apego.'],
  ['11º Éter · ICH', 'Fronteira imediata do Abismo; teste extremo da lucidez.'],
  ['10º Éter · ZAX', 'O próprio Abismo: dispersão do ego, desconstrução radical e silêncio.'],
  ['9º Éter · ZIP', 'Primeiro respiro além do Abismo: clareza pura sem identidade rígida.'],
  ['8º Éter · ZID', 'Visão da engrenagem celeste; diálogo direto com inteligências sutis.'],
  ['7º Éter · DEO', 'Ordem geométrica superior; o plano arquetípico da lei universal.'],
  ['6º Éter · MAZ', 'Síntese de conhecimento e ser; dissolução do observador no observado.'],
  ['5º Éter · LIT', 'Fogo transparente da origem; potência criadora sem esforço.'],
  ['4º Éter · PAZ', 'Paz irradiante além das formas; centro estável de todas as rodas.'],
  ['3º Éter · ZOM', 'Emanação da Sabedoria pura; impulso cósmico indiferenciado.'],
  ['2º Éter · ARN', 'Limiar da Coroa; ressonância silenciosa da unidade primordial.'],
  ['1º Éter · LIL', 'O primeiro e mais alto Éter: ponto fonte acima de toda divisão.'],
];

const RUNAS_24 = [
  ['Fehu (ᚠ)', '1º Ætt (Freya) · Riqueza móvel, fogo primordial, energia circulante e sustento.'],
  ['Uruz (ᚢ)', '1º Ætt (Freya) · Força bruta vital, auroque, saúde indomada e impulso de moldagem.'],
  ['Thurisaz (ᚦ)', '1º Ætt (Freya) · Espinho, gigante, catalisador de defesa, choque e ruptura protetora.'],
  ['Ansuz (ᚨ)', '1º Ætt (Freya) · Sopro de Odin, palavra sagrada, inspiração, sinal e comunicação.'],
  ['Raidho (ᚱ)', '1º Ætt (Freya) · Roda, jornada ordenada, ritmo certo e alinhamento do caminho.'],
  ['Kenaz (ᚲ)', '1º Ætt (Freya) · Tocha controlada, arte do ferreiro, clareza técnica e revelação.'],
  ['Gebo (ᚷ)', '1º Ætt (Freya) · Dádiva, troca equilibrada, pacto recíproco e ponto de encontro.'],
  ['Wunjo (ᚹ)', '1º Ætt (Freya) · Harmonia, pertencimento, alegria serena e coesão de grupo.'],
  ['Hagalaz (ᚺ)', '2º Ætt (Heimdall) · Granizo, ruptura súbita da natureza que limpa e reestrutura.'],
  ['Nauthiz (ᚾ)', '2º Ætt (Heimdall) · Necessidade, fricção que gera fogo, limite e resistência lúcida.'],
  ['Isa (ᛁ)', '2º Ætt (Heimdall) · Gelo, pausa absoluta, preservação, concentração e silêncio estático.'],
  ['Jera (ᛃ)', '2º Ætt (Heimdall) · Colheita, ciclo anual completo, recompensa no tempo certo.'],
  ['Eihwaz (ᛇ)', '2º Ætt (Heimdall) · Teixo, eixo vertical entre vida e morte, resistência profunda.'],
  ['Perthro (ᛈ)', '2º Ætt (Heimdall) · Copo de dados, mistério do destino, acaso fértil e oculto.'],
  ['Algiz (ᛉ)', '2º Ætt (Heimdall) · Alce/Junco, escudo de proteção, antena espiritual e alerta.'],
  ['Sowilo (ᛊ)', '2º Ætt (Heimdall) · Sol, totalidade, guia luminoso, vitória e vitalidade direta.'],
  ['Tiwaz (ᛏ)', '3º Ætt (Tyr) · Lança da justiça, coragem, sacrifício pelo princípio e direção firme.'],
  ['Berkano (ᛒ)', '3º Ætt (Tyr) · Bétula, gestação, renascimento suave, cuidado e crescimento orgânico.'],
  ['Ehwaz (ᛖ)', '3º Ætt (Tyr) · Cavalo, parceria leal, movimento coordenado e confiança mútua.'],
  ['Mannaz (ᛗ)', '3º Ætt (Tyr) · Humanidade, autoconhecimento, inteligência compartilhada e espelho social.'],
  ['Laguz (ᛚ)', '3º Ætt (Tyr) · Água/Lago, fluxo inconsciente, intuição, adaptação e maré emocional.'],
  ['Ingwaz (ᛜ)', '3º Ætt (Tyr) · Semente guardada, gestação interna, potencial prestes a eclodir.'],
  ['Dagaz (ᛞ)', '3º Ætt (Tyr) · Aurora, ponto de virada súbito, síntese dia/noite e despertar.'],
  ['Othala (ᛟ)', '3º Ætt (Tyr) · Herança ancestral, território próprio, raiz e legado duradouro.'],
];

const MUNDOS_YGGDRASIL_9 = [
  ['Asgard', 'Mundo dos Æsir: soberania, ordem cósmica, vigília e decisão elevada.'],
  ['Vanaheim', 'Mundo dos Vanir: fertilidade, magia orgânica (Seiðr), ciclos e abundância.'],
  ['Alfheim', 'Mundo dos Elfos da Luz: imaginação sutil, beleza luminosa e inspiração.'],
  ['Midgard', 'Mundo Humano: manifestação cotidiana, escolhas concretas e equilíbrio central.'],
  ['Jotunheim', 'Mundo dos Gigantes: forças primordiais indomadas, desafio e natureza crua.'],
  ['Svartalfheim', 'Mundo dos Anões: forja subterrânea, engenho técnico e criação de artefatos.'],
  ['Muspelheim', 'Reino do Fogo Primordial: calor expansivo, ignição cósmica e combustão.'],
  ['Niflheim', 'Reino do Gelo e Névoa: contração, preservação primordial e origem aquática.'],
  ['Helheim', 'Reino de Hel: repouso ancestral, memória profunda, término e raiz oculta.'],
];

const WYRD_1 = [
  ['Wyrd / Yggdrasil', 'O Eixo da Árvore e a Teia do Destino: interconexão viva de todas as ações e ciclos.'],
];

const CIGANO_36 = [
  ['01 · O Cavaleiro', 'Notícia rápida, movimento imediato, visitante ou impulso de entrada.'],
  ['02 · O Trevo', 'Pequena sorte, oportunidade breve, leveza ou obstáculo passageiro.'],
  ['03 · O Navio', 'Deslocamento longo, comércio, distância, saudade e abertura de horizontes.'],
  ['04 · A Casa', 'Base segura, família, intimidade, estabilidade e proteção doméstica.'],
  ['05 · A Árvore', 'Saúde, raízes profundas, crescimento lento, ancestralidade e vitalidade.'],
  ['06 · As Nuvens', 'Dúvida temporária, confusão mental, clima instável que logo se dissipa.'],
  ['07 · A Serpente', 'Desvio sinuoso, astúcia, sedução, complexidade ou troca de pele necessária.'],
  ['08 · O Caixão', 'Encerramento definitivo, pausa forçada, esvaziamento e transição.'],
  ['09 · O Buquê', 'Presente, convite, gratidão, beleza, harmonia e reconhecimento social.'],
  ['10 · A Foice', 'Corte súbito, colheita rápida, decisão cirúrgica e ruptura limpa.'],
  ['11 · O Chicote', 'Repetição intensa, debate, atrito físico/mental ou disciplina rigorosa.'],
  ['12 · Os Pássaros', 'Conversas, burburinho, inquietação leve, duplas e trocas verbais.'],
  ['13 · A Criança', 'Novo começo pequeno, frescor, curiosidade, ingenuidade e início leve.'],
  ['14 · A Raposa', 'Estratégia cautelosa, trabalho diário, sobrevivência e atenção a armadilhas.'],
  ['15 · O Urso', 'Força protetora, autoridade material, finanças, peso ou controle possessivo.'],
  ['16 · A Estrela', 'Clareza de direção, inspiração, rede ampla, esperança e guia limpo.'],
  ['17 · A Cegonha', 'Mudança de fase, renovação, deslocamento benéfico e atualização.'],
  ['18 · O Cão', 'Lealdade, amizade firme, confiança contínua e apoio próximo.'],
  ['19 · A Torre', 'Instituição, isolamento estruturado, visão elevada e fronteira formal.'],
  ['20 · O Jardim', 'Espaço público, encontro coletivo, comunidade e visibilidade social.'],
  ['21 · A Montanha', 'Obstáculo sólido, atraso, desafio estrutural que exige contornar ou escalar.'],
  ['22 · Os Caminhos', 'Bifurcação clara, escolha livre, múltiplas alternativas em aberto.'],
  ['23 · Os Ratos', 'Desgaste gradual, perda silenciosa, estresse miúdo e drenagem de recurso.'],
  ['24 · O Coração', 'Afeto genuíno, paixão, entrega emocional e valor afetivo central.'],
  ['25 · O Anel', 'Compromisso, contrato, ciclo contínuo, aliança e vínculo formal.'],
  ['26 · Os Livros', 'Segredo guardado, estudo profundo, conhecimento técnico e algo ainda fechado.'],
  ['27 · A Carta', 'Documento, mensagem escrita, registro formal e comunicação direta.'],
  ['28 · O Cigano (Homem)', 'Polo ativo/masculino, interlocutor central ou postura assertiva na questão.'],
  ['29 · A Cigana (Mulher)', 'Polo receptivo/feminino, interlocutora central ou postura intuitiva na questão.'],
  ['30 · Os Lírios', 'Maturidade serena, paz duradoura, ética, tempo longo e sabedoria calma.'],
  ['31 · O Sol', 'Sucesso evidente, energia alta, clareza absoluta e vitalidade vencedora.'],
  ['32 · A Lua', 'Reconhecimento, sensibilidade criativa, ciclos emocionais e imaginação.'],
  ['33 · A Chave', 'Solução aberta, desbloqueio certo, acesso direto e ponto decisivo.'],
  ['34 · Os Peixes', 'Fluxo de recursos, abundância circulante, autonomia e trocas fluidas.'],
  ['35 · A Âncora', 'Estabilidade firme, perseverança, porto seguro ou fixação prolongada.'],
  ['36 · A Cruz', 'Peso incontornável, prova de destino, responsabilidade profunda e síntese.'],
];

export const BLOCO_4 = {
  level: 4,
  size: 5,
  total: 125,
  provisional: true,
  title: 'Bloco 4 — Oracular / Gráfico Paralelo',
  shortTitle: 'B4 · Oráculos (5³)',
  subtitle: 'Enoquiano (55) + Elder Futhark & Yggdrasil (34) + Baralho Cigano (36) [Provisório]',
  floorNames: [
    'Andar 0 · Baralho Cigano (Base)',
    'Andar 1 · Runas & Baralho Cigano',
    'Andar 2 · Éteres & Runas',
    'Andar 3 · Sistema Enoquiano (Éteres)',
    'Andar 4 · Enoquiano (Tábuas & Letras)',
  ],
  categories: [
    { id: 'Enoquiano · Tábuas/Letras', label: 'Enoquiano · Tábuas & Letras (25)', color: '#f59e0b' },
    { id: 'Enoquiano · Éteres', label: 'Enoquiano · 30 Éteres (30)', color: '#fbbf24' },
    { id: 'Elder Futhark', label: 'Elder Futhark (24)', color: '#38bdf8' },
    { id: 'Yggdrasil / Wyrd', label: '9 Mundos + Wyrd (10)', color: '#2dd4bf' },
    { id: 'Baralho Cigano', label: 'Baralho Cigano (36)', color: '#f43f5e' },
  ],
  cells: (() => {
    const all125 = [
      // 4 + 21 = 25 (exatamente o Andar 4 completo!)
      ...TABUAS_4.map(([n, d]) => ({ name: n, short: n.replace('Tábua d', 'T.').slice(0, 9), cat: 'Enoquiano · Tábuas/Letras', color: '#fb923c', desc: d, sub: 'Watchtowers' })),
      ...ENOQUIANO_21.map(([n, d]) => ({ name: n, short: n.split(' ')[0], cat: 'Enoquiano · Tábuas/Letras', color: '#f59e0b', desc: d, sub: '21 Letras' })),
      // 30 Éteres
      ...ETERES_30.map(([n, d]) => ({ name: n, short: n.split(' · ')[1], cat: 'Enoquiano · Éteres', color: '#fbbf24', desc: d, sub: '30 Aethyrs' })),
      // 24 Runas + 9 Mundos + 1 Wyrd = 34
      ...RUNAS_24.map(([n, d]) => ({ name: n, short: n.split(' ')[0], cat: 'Elder Futhark', color: '#38bdf8', desc: d, sub: 'Elder Futhark' })),
      ...MUNDOS_YGGDRASIL_9.map(([n, d]) => ({ name: n, short: n.slice(0, 9), cat: 'Yggdrasil / Wyrd', color: '#2dd4bf', desc: d, sub: '9 Mundos' })),
      ...WYRD_1.map(([n, d]) => ({ name: n, short: 'Wyrd', cat: 'Yggdrasil / Wyrd', color: '#a5f3fc', desc: d, sub: 'Eixo Rúnico' })),
      // 36 Baralho Cigano
      ...CIGANO_36.map(([n, d]) => ({ name: n, short: n.split(' · ')[0] + '·' + n.split(' · ')[1].replace(/^(O |A |Os |As )/, '').slice(0, 5), cat: 'Baralho Cigano', color: '#f43f5e', desc: d, sub: 'Lenormand' })),
    ];

    const floorNames = [
      'Andar 0 · Baralho Cigano (Base)',
      'Andar 1 · Runas & Baralho Cigano',
      'Andar 2 · Éteres & Runas',
      'Andar 3 · Sistema Enoquiano (Éteres)',
      'Andar 4 · Enoquiano (Tábuas & Letras)',
    ];

    return all125.map((item, idx) => {
      const floorFromTop = Math.floor(idx / 25);
      const y = 4 - floorFromTop;
      const rem = idx % 25;
      const z = Math.floor(rem / 5);
      const x = rem % 5;
      return {
        id: `b4_${idx}`,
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

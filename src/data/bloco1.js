// Bloco 1 — Macro Elemental + Tria Prima (3³ = 27)
// Coordenadas: x,y,z ∈ {0, 1, 2}
// y = 2: Enxofre (Topo), y = 1: Mercúrio (Meio), y = 0: Sal (Base)

const COLUMNS = [
  { x: 0, z: 0, id: 'fogo', name: 'Fogo', tipo: 'Elemento Puro', cat: 'Elemento Puro', color: '#ff5722', desc: 'Impulso primordial, vontade, combustão, ação direta e irradiação.' },
  { x: 1, z: 0, id: 'raio', name: 'Fogo·Ar (Raio)', tipo: 'Zona de Fusão', cat: 'Zona de Fusão', color: '#ffab00', desc: 'Sobreposição Fogo + Ar: descarga súbita, plasma, insight elétrico e ruptura rápida.' },
  { x: 2, z: 0, id: 'ar', name: 'Ar', tipo: 'Elemento Puro', cat: 'Elemento Puro', color: '#38bdf8', desc: 'Intelecto, movimento, comunicação, clareza analítica e circulação.' },

  { x: 0, z: 1, id: 'magma', name: 'Fogo·Terra (Magma)', tipo: 'Zona de Fusão', cat: 'Zona de Fusão', color: '#ea580c', desc: 'Sobreposição Fogo + Terra: forja, pressão vulcânica, transformação lenta e densa.' },
  { x: 1, z: 1, id: 'nucleo', name: 'Núcleo / Éter', tipo: 'Coluna Central', cat: 'Núcleo / Éter', color: '#c084fc', desc: 'Quinto elemento (Ath): eixo central que interpenetra os 4 elementos e ancora o Núcleo Gravitacional.' },
  { x: 2, z: 1, id: 'nevoa', name: 'Ar·Água (Névoa)', tipo: 'Zona de Fusão', cat: 'Zona de Fusão', color: '#67e8f9', desc: 'Sobreposição Ar + Água: limiar onírico, evaporação, intuição difusa e atmosfera.' },

  { x: 0, z: 2, id: 'terra', name: 'Terra', tipo: 'Elemento Puro', cat: 'Elemento Puro', color: '#84cc16', desc: 'Estrutura, matéria, sustentação, enraizamento, limite e persistência.' },
  { x: 1, z: 2, id: 'gelo', name: 'Terra·Água (Gelo/Lama)', tipo: 'Zona de Fusão', cat: 'Zona de Fusão', color: '#2dd4bf', desc: 'Sobreposição Terra + Água: Terra de Água (Gelo/preservação) e Água de Terra (Lama/fertilidade).' },
  { x: 2, z: 2, id: 'agua', name: 'Água', tipo: 'Elemento Puro', cat: 'Elemento Puro', color: '#3b82f6', desc: 'Fluxo emocional, memória, receptividade, dissolução e profundidade.' },
];

const FLOORS = [
  { y: 2, id: 'enxofre', name: 'Enxofre', latin: 'Sulphur', role: 'Ativo · Volátil · Impulso (Alma)', floorLabel: 'Topo · Enxofre' },
  { y: 1, id: 'mercurio', name: 'Mercúrio', latin: 'Mercurius', role: 'Mediador · Fluido · Ponte (Espírito)', floorLabel: 'Meio · Mercúrio' },
  { y: 0, id: 'sal', name: 'Sal', latin: 'Sal', role: 'Fixador · Estrutural · Forma (Corpo)', floorLabel: 'Base · Sal' },
];

const CORE_SPECIAL = {
  enxofre: {
    title: 'Núcleo · Enxofre (Ignição)',
    desc: 'Potencial ativo puro no eixo central: a centelha de vontade antes de se diferenciar nos elementos.',
    keywords: ['Ignição', 'Vontade Pura', 'Origem Ativa'],
  },
  mercurio: {
    title: 'Núcleo Gravitacional (Ponto Zero)',
    desc: 'Centro geométrico exato (0,0,0) de todo o supercubo 1.800³. Ponto de ejeção dos nodos neutros e fluxo puro.',
    keywords: ['Ponto Zero', 'Ejeção Gravitacional', 'Equilíbrio'],
  },
  sal: {
    title: 'Núcleo · Sal (Pedra / Síntese)',
    desc: 'Cristalização central da matriz: síntese encarnada onde todas as forças se assentam em forma.',
    keywords: ['Pedra Filosofal', 'Síntese', 'Assentamento'],
  },
};

export const BLOCO_1 = {
  level: 1,
  size: 3,
  total: 27,
  title: 'Bloco 1 — Macro Elemental + Tria Prima',
  shortTitle: 'B1 · Macro (3³)',
  subtitle: '4 Cantos Puros + 4 Fusões + Núcleo × 3 Andares da Tria Prima',
  floorNames: ['Base · Sal (Y=0)', 'Meio · Mercúrio (Y=1)', 'Topo · Enxofre (Y=2)'],
  categories: [
    { id: 'Elemento Puro', label: 'Elementos Puros (12)', color: '#ff5722' },
    { id: 'Zona de Fusão', label: 'Zonas de Fusão (12)', color: '#2dd4bf' },
    { id: 'Núcleo / Éter', label: 'Núcleo / Éter (3)', color: '#c084fc' },
  ],
  cells: (() => {
    const cells = [];
    for (const fl of FLOORS) {
      for (const col of COLUMNS) {
        const isCenter = col.id === 'nucleo';
        const special = isCenter ? CORE_SPECIAL[fl.id] : null;
        cells.push({
          id: `b1_${col.id}_${fl.id}`,
          x: col.x,
          y: fl.y,
          z: col.z,
          name: special ? special.title : `${col.name} · ${fl.name}`,
          shortName: isCenter && fl.id === 'mercurio' ? 'NÚCLEO' : `${col.name.split(' ')[0]}·${fl.name.slice(0, 3)}`,
          category: col.cat,
          subgroup: `${col.tipo} / ${fl.name}`,
          color: isCenter && fl.id === 'mercurio' ? '#f5d0fe' : col.color,
          isCore: isCenter && fl.id === 'mercurio',
          floorName: fl.floorLabel,
          description: special
            ? special.desc
            : `${col.desc} Operando em regime de ${fl.name} (${fl.latin}): ${fl.role}.`,
          keywords: special
            ? special.keywords
            : [col.name, fl.name, col.tipo, fl.role.split(' · ')[0]],
        });
      }
    }
    return cells;
  })(),
};

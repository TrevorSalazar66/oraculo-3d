import {
  BLOCKS,
  SUPERCUBE_EDGE,
  SUPERCUBE_VOLUME,
  getCellAt,
  searchAllCatalog,
} from './data/index.js';
import { OracleScene3D } from './engine/scene3d.js';
import {
  INSTANCE_COUNTS,
  interpretConstellation,
  interpretPath,
} from './engine/interpreter.js';
import {
  CORE_GRAVITY,
  NODE_COUNT_OPTIONS,
  createCastSimulation,
} from './engine/physics.js';
import {
  buildEmergingConstellations,
  computeNodeReach,
} from './engine/constellation.js';

const NODE_DOT_COLORS = [
  '#38bdf8', '#fbbf24', '#f472b6', '#34d399', '#c084fc',
  '#fb923c', '#2dd4bf', '#a3e635', '#f87171', '#818cf8',
];

const state = {
  mode: 'explore', // 'explore' | 'cast'
  // Estado Modo Explorar
  levelIndex: 0,
  path: [],
  selectedCell: null,
  activeFloor: null,
  activeCategory: null,
  filtersOpen: false,
  exploreTab: 'bloco', // 'bloco' | 'buscar'
  explosion: 0.25,
  searchQuery: '',

  // Estado Modo Tiragem (Supercubo 1.800³)
  castNodeCount: 6,
  castSim: null,
  selectedCastNodeIdx: 0,
  castTimeSlot: 'present', // 'past' (+50%) | 'present' (0%) | 'future' (-50% / Órbita)
  castConstellationSlot: 'present', // 'live' | 'past' | 'present' | 'future'
  lastConstellationGraph: null,
  castTab: 'nodo', // 'nodo' | 'constelacao'
  showVectors: false,

  // Gaveta compartilhada
  sheetExpanded: false,
};

// Elementos DOM
const canvas = document.getElementById('scene-canvas');
const brandBadge = document.getElementById('brand-badge');
const breadcrumbBar = document.getElementById('breadcrumb-bar');
const contextStrip = document.getElementById('context-strip');
const castHud = document.getElementById('cast-hud');
const filterDrawer = document.getElementById('filter-drawer');
const floorRow = document.getElementById('floor-row');
const catRow = document.getElementById('cat-row');
const filterToggleBtn = document.getElementById('filter-toggle-btn');
const modeToggleBtn = document.getElementById('mode-toggle-btn');
const resetCamBtn = document.getElementById('reset-cam-btn');
const castLaunchBtn = document.getElementById('cast-launch-btn');
const castPauseBtn = document.getElementById('cast-pause-btn');
const castSpeedBtn = document.getElementById('cast-speed-btn');
const castVectorsBtn = document.getElementById('cast-vectors-btn');
const explosionBar = document.getElementById('explosion-bar');
const explosionSlider = document.getElementById('explosion-slider');
const explosionVal = document.getElementById('explosion-val');
const bottomSheet = document.getElementById('bottom-sheet');
const sheetHandle = document.getElementById('sheet-handle');
const sheetTabs = document.getElementById('sheet-tabs');
const sheetContent = document.getElementById('sheet-content');

const scene3d = new OracleScene3D(canvas, {
  onSelectCell: (cell) => {
    state.selectedCell = cell;
    state.exploreTab = 'bloco';
    renderTabs();
    renderSheetContent();
  },
  onSelectNode: (idx) => {
    state.selectedCastNodeIdx = idx;
    state.castTab = 'nodo';
    renderTabs();
    renderSheetContent();
  },
  onCastTick: (_sim, graph) => {
    if (graph) state.lastConstellationGraph = graph;
    if (state.mode === 'cast') {
      updateCastLiveUI();
    }
  },
});

function currentBlock() {
  return BLOCKS[state.levelIndex];
}

function currentChain() {
  const parents = state.path.slice(0, state.levelIndex);
  return state.selectedCell ? [...parents, state.selectedCell] : parents;
}

// ===== ALTERNÂNCIA DE MODOS: EXPLORAR vs TIRAGEM =====
function setAppMode(mode) {
  state.mode = mode;
  const isCast = mode === 'cast';

  scene3d.setMode(mode);

  // Alterna visibilidade de controles exclusivos de cada modo
  filterToggleBtn.classList.toggle('hidden', isCast);
  breadcrumbBar.classList.toggle('hidden', isCast);
  explosionBar.classList.toggle('hidden', isCast);
  castHud.classList.toggle('hidden', !isCast);

  if (isCast) {
    filterDrawer.classList.add('hidden');
    contextStrip.classList.add('hidden');
    modeToggleBtn.textContent = '⊞ Explorar';
    modeToggleBtn.classList.remove('primary');
    modeToggleBtn.classList.add('active');
    brandBadge.textContent = '1.800³ · G=100';

    // Inicia automaticamente um lançamento se ainda não houver tiragem ativa
    if (!state.castSim) {
      launchNewCast();
    } else {
      setSheetExpanded(false);
      renderTabs();
      renderSheetContent();
    }
  } else {
    modeToggleBtn.textContent = '✦ Tiragem';
    modeToggleBtn.classList.add('primary');
    modeToggleBtn.classList.remove('active');
    brandBadge.textContent = `B${currentBlock().level} · ${currentBlock().size}³`;
    renderContextStrip();
    renderTabs();
    renderSheetContent();
  }
}

function launchNewCast() {
  const sim = createCastSimulation(state.castNodeCount);
  state.castSim = sim;
  state.selectedCastNodeIdx = 0;
  state.castTimeSlot = 'present';
  state.castConstellationSlot = 'live';
  state.castTab = 'nodo';

  scene3d.setConstellationMode('live');
  scene3d.startCastSimulation(sim);
  state.lastConstellationGraph = scene3d.lastConstellationGraph;
  castPauseBtn.textContent = '⏸ Pausar';
  castSpeedBtn.textContent = '1× Vel';

  // Deixa gaveta recolhida para assistir à animação 3D do lançamento e marcos temporais!
  setSheetExpanded(false);
  renderTabs();
  renderSheetContent();
}

// ===== MODO EXPLORAR =====
function loadCurrentLevel(options = {}) {
  const block = currentBlock();
  state.activeFloor = null;
  state.activeCategory = null;

  const rootCell = state.path[0] || null;
  const parentCell = state.levelIndex > 0 ? state.path[state.levelIndex - 1] : null;

  scene3d.loadBlock(block, {
    ...options,
    rootColor: state.levelIndex > 0 && rootCell ? rootCell.color : null,
    parentColor: state.levelIndex >= 2 && parentCell ? parentCell.color : null,
  });
  scene3d.setExplosion(state.explosion);

  const targetCell =
    options.focusCell ||
    (block.level === 1 ? getCellAt(0, 1, 1, 1) : block.cells[0]);
  state.selectedCell = targetCell;
  scene3d.selectCell(targetCell.id);

  if (state.mode === 'explore') {
    brandBadge.textContent = `B${block.level} · ${block.size}³`;
  }
  renderBreadcrumb();
  renderContextStrip();
  renderFilters();
  renderTabs();
  renderSheetContent();
}

function enterSelectedBlock() {
  if (state.mode !== 'explore') return;
  if (!state.selectedCell || state.levelIndex >= BLOCKS.length - 1) return;

  state.path = state.path.slice(0, state.levelIndex);
  state.path.push(state.selectedCell);
  state.levelIndex += 1;
  setSheetExpanded(false);
  loadCurrentLevel();
}

function jumpToLevel(lvlIdx) {
  if (lvlIdx < 0 || lvlIdx >= BLOCKS.length) return;
  state.levelIndex = lvlIdx;
  state.path = state.path.slice(0, lvlIdx);
  loadCurrentLevel();
}

function setSheetExpanded(expanded) {
  state.sheetExpanded = expanded;
  bottomSheet.classList.toggle('expanded', expanded);
  explosionBar.classList.toggle('sheet-expanded', expanded);
}

function renderBreadcrumb() {
  const parts = [];
  for (let i = 0; i <= state.levelIndex; i++) {
    const b = BLOCKS[i];
    const isCurrent = i === state.levelIndex;
    const parentChoice = state.path[i];
    const label = parentChoice
      ? `B${b.level}: ${parentChoice.shortName}`
      : `B${b.level} (${b.size}³)`;
    parts.push(
      `<button class="crumb-btn ${isCurrent ? 'current' : ''}" data-lvl="${i}">${escapeHtml(label)}</button>`
    );
    if (i < state.levelIndex) parts.push('<span class="crumb-sep">›</span>');
  }
  breadcrumbBar.innerHTML = parts.join('');
  breadcrumbBar.querySelectorAll('.crumb-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.lvl);
      if (idx !== state.levelIndex) jumpToLevel(idx);
    });
  });
}

function renderContextStrip() {
  if (state.mode !== 'explore' || state.levelIndex === 0) {
    contextStrip.classList.add('hidden');
    contextStrip.innerHTML = '';
    return;
  }
  const root = state.path[0];
  const trail = state.path.slice(0, state.levelIndex).map(c => c.shortName).join(' › ');
  const totalInst = INSTANCE_COUNTS[state.levelIndex].toLocaleString('pt-BR');
  contextStrip.classList.remove('hidden');
  contextStrip.innerHTML = `
    <div class="context-left">
      <span class="context-dot" style="background:${root ? root.color : '#a855f7'}"></span>
      <span>Dentro de: <strong>${escapeHtml(trail)}</strong></span>
    </div>
    <span class="context-count">1 / ${totalInst}</span>
  `;
}

function renderFilters() {
  const block = currentBlock();
  const floorChips = [
    `<button class="chip ${state.activeFloor === null ? 'selected' : ''}" data-floor="all">Todos (${block.size})</button>`,
  ];
  for (let y = block.size - 1; y >= 0; y--) {
    floorChips.push(
      `<button class="chip ${state.activeFloor === y ? 'selected' : ''}" data-floor="${y}">${escapeHtml(block.floorNames[y] || `Andar ${y}`)}</button>`
    );
  }
  floorRow.innerHTML = `<span class="filter-label">Andar</span>${floorChips.join('')}`;
  floorRow.querySelectorAll('.chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeFloor = btn.dataset.floor === 'all' ? null : Number(btn.dataset.floor);
      applyFilters();
    });
  });

  const catChips = [
    `<button class="chip ${state.activeCategory === null ? 'selected' : ''}" data-cat="all">Todas</button>`,
  ];
  for (const cat of block.categories) {
    catChips.push(
      `<button class="chip ${state.activeCategory === cat.id ? 'selected' : ''}" data-cat="${escapeHtml(cat.id)}">
        <span class="swatch" style="background:${cat.color}"></span>${escapeHtml(cat.label)}
      </button>`
    );
  }
  catRow.innerHTML = `<span class="filter-label">Grupo</span>${catChips.join('')}`;
  catRow.querySelectorAll('.chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeCategory = btn.dataset.cat === 'all' ? null : btn.dataset.cat;
      applyFilters();
    });
  });
}

function applyFilters() {
  scene3d.setFilters({ floor: state.activeFloor, category: state.activeCategory });
  renderFilters();
}

function renderTabs() {
  if (state.mode === 'explore') {
    sheetTabs.innerHTML = `
      <button class="sheet-tab ${state.exploreTab === 'bloco' ? 'active' : ''}" data-tab="bloco">Bloco</button>
      <button class="sheet-tab ${state.exploreTab === 'buscar' ? 'active' : ''}" data-tab="buscar">Buscar (557)</button>
    `;
    sheetTabs.querySelectorAll('.sheet-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.exploreTab = btn.dataset.tab;
        if (state.exploreTab === 'buscar') setSheetExpanded(true);
        renderTabs();
        renderSheetContent();
      });
    });
  } else {
    const cCount = state.lastConstellationGraph ? state.lastConstellationGraph.constellations.length : 0;
    const nCount = state.castSim ? state.castSim.nodes.length : state.castNodeCount;
    sheetTabs.innerHTML = `
      <button class="sheet-tab ${state.castTab === 'nodo' ? 'active' : ''}" data-tab="nodo">Nodo (${nCount})</button>
      <button class="sheet-tab ${state.castTab === 'constelacao' ? 'active' : ''}" data-tab="constelacao">Constelações (${cCount})</button>
    `;
    sheetTabs.querySelectorAll('.sheet-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.castTab = btn.dataset.tab;
        if (state.castTab === 'constelacao') setSheetExpanded(true);
        renderTabs();
        renderSheetContent();
      });
    });
  }
}

function computePartialGlobalCoord() {
  const chain = currentChain();
  let u = 0.5, v = 0.5, w = 0.5;
  for (let i = chain.length - 1; i >= 0; i--) {
    const c = chain[i];
    if (!c) continue;
    const N = BLOCKS[i].size;
    u = (c.x + u) / N;
    v = (c.y + v) / N;
    w = (c.z + w) / N;
  }
  return {
    x: Math.floor(u * SUPERCUBE_EDGE),
    y: Math.floor(v * SUPERCUBE_EDGE),
    z: Math.floor(w * SUPERCUBE_EDGE),
  };
}

function renderSheetContent() {
  if (state.mode === 'explore') {
    if (state.exploreTab === 'bloco') renderBlocoTab();
    else renderBuscarTab();
  } else {
    if (state.castTab === 'nodo') renderCastNodeTab();
    else renderCastConstellationTab();
  }
}

// ===== RENDER GAVETA: MODO EXPLORAR =====
function renderBlocoTab() {
  const block = currentBlock();
  const cell = state.selectedCell;
  if (!cell) {
    sheetContent.innerHTML = `<div class="empty-state">Toque em qualquer cubo na tela 3D para inspecionar suas atribuições.</div>`;
    return;
  }

  const chain = currentChain();
  const interp = interpretPath(chain);
  const nextBlock = BLOCKS[state.levelIndex + 1];
  const enterHtml = nextBlock
    ? `<button class="enter-btn" id="enter-block-btn">Entrar (${nextBlock.size}³) →</button>`
    : `<span class="enter-btn leaf">Célula Indivisível</span>`;

  const gCoord = computePartialGlobalCoord();
  const pure = interp.pureSign;
  const chem = interp.chemistry;

  const provHtml = block.provisional
    ? `<div class="provisional-note"><strong>Camada em validação funcional:</strong> Bloco 4 (5³ = 125) combina Enoquiano (55) + Runas/Yggdrasil (34) + Baralho Cigano (36).</div>`
    : '';

  const stackHtml = interp.stack
    .map((item, idx) => {
      const isCur = idx === interp.stack.length - 1;
      return `<div class="stack-row ${isCur ? 'current' : ''}">
        <div class="stack-top">
          <span>B${item.level} · ${escapeHtml(item.cell.name)}</span>
          <span style="color:#94a3b8;font-size:10px">${escapeHtml(item.profile.elementLabel)} · ${escapeHtml(item.profile.triaShort)}</span>
        </div>
        <div class="stack-effect">${escapeHtml(item.role)} — ${escapeHtml(item.effect)}</div>
      </div>`;
    })
    .join('');

  const rootSwitcherHtml =
    state.levelIndex > 0
      ? `<div class="section-card">
          <div class="section-head">
            <span class="section-title">Comparar este Signo em Outro Caminho de B1</span>
          </div>
          <p class="section-body" style="font-size:11.5px;color:#94a3b8;margin-bottom:6px">
            Existem <strong>${interp.instanceTotal.toLocaleString('pt-BR')}</strong> instâncias deste bloco na matriz. Troque o Clima-Raiz (B1) abaixo para ver como <strong>${escapeHtml(cell.name)}</strong> muda de endereço e leitura:
          </p>
          <div class="context-switcher">
            <select class="context-select" id="root-switcher">
              ${BLOCKS[0].cells
                .map(
                  (b1) =>
                    `<option value="${b1.id}" ${state.path[0] && state.path[0].id === b1.id ? 'selected' : ''}>B1: ${escapeHtml(b1.name)}</option>`
                )
                .join('')}
            </select>
          </div>
        </div>`
      : '';

  sheetContent.innerHTML = `
    <div class="cell-header">
      <div class="cell-title-wrap">
        <div class="cell-kicker">
          <span class="cell-swatch" style="background:${cell.color}"></span>
          <span>B${block.level} · ${escapeHtml(cell.category)}</span>
        </div>
        <div class="cell-title">${escapeHtml(cell.name)}</div>
      </div>
      ${enterHtml}
    </div>

    <div class="instance-banner">
      <span><strong>${escapeHtml(interp.instanceLabel)}</strong></span>
      <span style="font-family:monospace;font-size:10px;color:#c7d2fe">(${gCoord.x},${gCoord.y},${gCoord.z})</span>
    </div>

    <div class="section-card">
      <div class="section-head">
        <span class="section-title">Signo Puro Atribuído</span>
        <span class="tag" style="padding:2px 7px;font-size:10px">${escapeHtml(pure.profile.elementLabel)} · ${escapeHtml(pure.profile.triaShort)}</span>
      </div>
      <p class="section-body">${escapeHtml(pure.description)}</p>
    </div>

    <div class="section-card">
      <div class="section-head">
        <span class="section-title">${state.levelIndex === 0 ? 'Campo Gerado por Este Clima-Raiz' : 'Camadas Sobrepostas pelo Caminho'}</span>
        <span class="chem-badge" style="background:${chem.badgeColor}">${escapeHtml(chem.badge)}</span>
      </div>
      <p class="section-body" style="margin-bottom:6px">${escapeHtml(interp.layeredNarrative)}</p>
      <p class="section-body" style="color:#cbd5e1;font-size:12px">${escapeHtml(chem.summary)}</p>
      ${interp.specialNuance ? `<div class="nuance-box"><strong>Sobreposição Destacada:</strong> ${escapeHtml(interp.specialNuance)}</div>` : ''}
    </div>

    <div class="section-card">
      <div class="section-head">
        <span class="section-title">Possibilidades de Interpretação</span>
      </div>
      <div class="poss-list">
        <div class="poss-item flow"><span class="poss-label">Em Fluxo / Alinhamento</span>${escapeHtml(interp.possibilities.flow)}</div>
        <div class="poss-item tension"><span class="poss-label">Sob Saturação / Atrito (Sombra Emergente)</span>${escapeHtml(interp.possibilities.tension)}</div>
        <div class="poss-item action"><span class="poss-label">Chave Prática / Pergunta de Leitura</span>${escapeHtml(interp.possibilities.action)}</div>
      </div>
    </div>

    ${rootSwitcherHtml}

    <div class="section-card">
      <div class="section-head"><span class="section-title">Pilha de Camadas deste Endereço (${chain.length}/5)</span></div>
      <div class="stack-card">${stackHtml}</div>
    </div>

    ${provHtml}

    <div class="meta-grid">
      <div class="meta-box"><div class="meta-k">Coordenada Local (${block.size}³)</div><div class="meta-v">X:${cell.x} · Y:${cell.y} · Z:${cell.z}</div></div>
      <div class="meta-box"><div class="meta-k">Andar / Fatia</div><div class="meta-v">${escapeHtml(cell.floorName)}</div></div>
      <div class="meta-box"><div class="meta-k">Domínio Simbólico</div><div class="meta-v">${escapeHtml(pure.profile.domainLabel)}</div></div>
      <div class="meta-box"><div class="meta-k">Supercubo (1.800³)</div><div class="meta-v">${SUPERCUBE_VOLUME.toLocaleString('pt-BR')}</div></div>
    </div>
  `;

  const enterBtn = document.getElementById('enter-block-btn');
  if (enterBtn) enterBtn.addEventListener('click', enterSelectedBlock);

  const rootSwitcher = document.getElementById('root-switcher');
  if (rootSwitcher) {
    rootSwitcher.addEventListener('change', (e) => {
      const newRoot = BLOCKS[0].cells.find(c => c.id === e.target.value);
      if (!newRoot) return;
      state.path[0] = newRoot;
      loadCurrentLevel({ focusCell: state.selectedCell, keepCamera: true });
    });
  }
}

// ===== RENDER GAVETA: MODO TIRAGEM (3 MARCOS TEMPORAIS: +50% / 0% / -50% OU ÓRBITA) =====
function getMilestoneForSlot(node, slot) {
  if (slot === 'past') return node.past;
  if (slot === 'present') return node.present;
  if (slot === 'future') return node.future;
  return null;
}

function getBestAvailableResolved(node) {
  const chosen = getMilestoneForSlot(node, state.castTimeSlot);
  if (chosen) return { milestone: chosen, resolved: chosen.resolved, isPending: false };
  // Se o marco escolhido ainda não foi atingido durante o voo, mostra posição atual ao vivo
  return { milestone: null, resolved: node.currentResolved, isPending: true };
}

function updateCastLiveUI() {
  if (!state.castSim) return;
  const node = state.castSim.nodes[state.selectedCastNodeIdx] || state.castSim.nodes[0];
  if (!node) return;

  const elPhase = document.getElementById('live-phase');
  const elForcePct = document.getElementById('live-force-pct');
  const elSpeed = document.getElementById('live-speed');
  const elRad = document.getElementById('live-radius');
  const elDens = document.getElementById('live-density');
  const elFace = document.getElementById('live-face');
  const elCoord = document.getElementById('live-coord');
  const elBrief = document.getElementById('live-brief-address');

  if (!elPhase) {
    renderSheetContent();
    return;
  }

  // Re-render completo automático quando um novo marco temporal (Passado/Presente/Futuro) acabou de ser alcançado!
  const milestoneSig = `${Boolean(node.past)}_${Boolean(node.present)}_${Boolean(node.future)}`;
  if (sheetContent.dataset.milestoneSig !== milestoneSig) {
    sheetContent.dataset.milestoneSig = milestoneSig;
    renderSheetContent();
    return;
  }

  elPhase.textContent = node.phaseLabel;
  elPhase.className = `phase-badge phase-${node.phase}`;
  if (elForcePct) {
    const pct = Math.round(node.forceRatio * 100);
    elForcePct.textContent = `${pct > 0 ? '+' : ''}${pct}% F₀`;
  }
  if (elSpeed) elSpeed.textContent = `${Math.round(node.currentSpeed)} u/s`;
  if (elRad) elRad.textContent = `${Math.round(node.currentRadius)} / 900`;
  if (elDens) elDens.textContent = `ρ ${node.currentDensity.toFixed(2)}`;
  if (elFace) elFace.textContent = `${node.currentFace.id} (${node.currentNudge.toFixed(2)})`;

  const { resolved } = getBestAvailableResolved(node);
  if (elCoord) elCoord.textContent = `(${resolved.globalCoord.x}, ${resolved.globalCoord.y}, ${resolved.globalCoord.z})`;
  if (elBrief) {
    elBrief.textContent = `${resolved.layers[0].cell.shortName} › ${resolved.layers[4].cell.name}`;
  }
}

function buildCastNodeReadingHtml(res, slotTitle, triggerNote) {
  const chain = res.layers.map(l => l.cell);
  const intensities = res.layers.map(l => l.intensity);
  const interp = interpretPath(chain, intensities);
  const chem = interp.chemistry;
  const pure = interp.pureSign;

  const layersHtml = res.layers
    .map(
      (l) => `<div class="layer-row">
        <span class="layer-lvl">B${l.level}</span>
        <span class="layer-name">${escapeHtml(l.cell.name)}</span>
        <span class="layer-pct">${l.intensity}%</span>
        <div class="intensity-track">
          <div class="intensity-fill" style="width:${l.intensity}%;background:${l.cell.color}"></div>
        </div>
      </div>`
    )
    .join('');

  return `
    <div class="section-card">
      <div class="section-head">
        <span class="section-title">${escapeHtml(slotTitle)} · 5 Camadas</span>
        <span class="chem-badge" style="background:${chem.badgeColor}">${escapeHtml(chem.badge.split(' / ')[0])}</span>
      </div>
      ${triggerNote ? `<div style="font-size:11px;color:#93c5fd;margin-bottom:7px">${escapeHtml(triggerNote)}</div>` : ''}
      ${layersHtml}
    </div>

    <div class="section-card">
      <div class="section-head">
        <span class="section-title">Signo Puro Celular (B5)</span>
        <span class="tag" style="padding:2px 7px;font-size:10px">${escapeHtml(pure.profile.elementLabel)} · ${escapeHtml(pure.profile.triaShort)}</span>
      </div>
      <p class="section-body"><strong>${escapeHtml(pure.name)}:</strong> ${escapeHtml(pure.description)}</p>
    </div>

    <div class="section-card">
      <div class="section-head">
        <span class="section-title">Camadas Sobrepostas pelo Caminho</span>
      </div>
      <p class="section-body" style="margin-bottom:6px">${escapeHtml(interp.layeredNarrative)}</p>
      <p class="section-body" style="color:#cbd5e1;font-size:12px">${escapeHtml(chem.summary)}</p>
      ${interp.specialNuance ? `<div class="nuance-box"><strong>Sobreposição Destacada:</strong> ${escapeHtml(interp.specialNuance)}</div>` : ''}
    </div>

    <div class="section-card">
      <div class="section-head"><span class="section-title">Possibilidades de Interpretação</span></div>
      <div class="poss-list">
        <div class="poss-item flow"><span class="poss-label">Em Fluxo / Alinhamento</span>${escapeHtml(interp.possibilities.flow)}</div>
        <div class="poss-item tension"><span class="poss-label">Sob Saturação / Atrito</span>${escapeHtml(interp.possibilities.tension)}</div>
        <div class="poss-item action"><span class="poss-label">Chave Prática</span>${escapeHtml(interp.possibilities.action)}</div>
      </div>
    </div>
  `;
}

function buildTemporalArcHtml(node) {
  if (!node.past && !node.present && !node.future) {
    return `<div class="temporal-arc">Acompanhando o lançamento do nodo — os 3 blocos temporais (<strong>+50% Passado</strong>, <strong>0% Presente</strong> e <strong>-50% / Órbita Futuro</strong>) acenderão automaticamente à medida que a força original se transforma.</div>`;
  }
  const pTxt = node.past
    ? `<strong>Origem (+50%):</strong> ${escapeHtml(node.past.resolved.layers[0].cell.shortName)} › ${escapeHtml(node.past.resolved.layers[4].cell.name)}`
    : '<strong>Origem (+50%):</strong> aguardando...';
  const prTxt = node.present
    ? `<strong>Atual (0%):</strong> ${escapeHtml(node.present.resolved.layers[0].cell.shortName)} › ${escapeHtml(node.present.resolved.layers[4].cell.name)}`
    : '<strong>Atual (0%):</strong> desacelerando...';
  const fTxt = node.future
    ? `<strong>Consequência (${escapeHtml(node.future.triggerLabel)}):</strong> ${escapeHtml(node.future.resolved.layers[0].cell.shortName)} › ${escapeHtml(node.future.resolved.layers[4].cell.name)}`
    : '<strong>Consequência (-50% / Órbita):</strong> em deriva gravitacional...';

  return `<div class="temporal-arc">
    ${pTxt}<br/>
    ${prTxt}<br/>
    ${fTxt}
  </div>`;
}

function renderCastNodeTab() {
  if (!state.castSim) {
    sheetContent.innerHTML = `<div class="empty-state">Toque em <strong>✦ Lançar</strong> para disparar os nodos do Núcleo Gravitacional.</div>`;
    return;
  }

  const sim = state.castSim;
  const node = sim.nodes[state.selectedCastNodeIdx] || sim.nodes[0];
  sheetContent.dataset.milestoneSig = `${Boolean(node.past)}_${Boolean(node.present)}_${Boolean(node.future)}`;

  const { milestone, resolved, isPending } = getBestAvailableResolved(node);

  const nodePills = sim.nodes
    .map((n, i) => {
      const col = NODE_DOT_COLORS[i % NODE_DOT_COLORS.length];
      const marks = `${n.past ? '●' : '○'}${n.present ? '●' : '○'}${n.future ? '●' : '○'}`;
      return `<button class="node-pill ${i === state.selectedCastNodeIdx ? 'selected' : ''}" data-cnode="${i}">
        <span class="swatch" style="background:${col};width:8px;height:8px;border-radius:50%"></span>
        N#${i + 1} · ${marks}
      </button>`;
    })
    .join('');

  const countChips = NODE_COUNT_OPTIONS
    .map(
      (cnt) =>
        `<button class="chip ${state.castNodeCount === cnt ? 'selected' : ''}" data-castcnt="${cnt}">${cnt}</button>`
    )
    .join('');

  const nodeReach = computeNodeReach(resolved);
  const graph = state.lastConstellationGraph;
  const groupIdx = graph ? graph.nodeGroupMap[node.index] : -1;
  const groupLabel =
    groupIdx >= 0 && graph && graph.constellations[groupIdx]
      ? `Constelação #${graph.constellations[groupIdx].id} (${graph.constellations[groupIdx].nodes.length} nodos)`
      : 'Estrela Isolada';

  const slotMeta = {
    past: {
      title: 'Passado · Causa / Origem (+50% F₀)',
      note: node.past
        ? `Registrado em t=${node.past.time.toFixed(2)}s quando o nodo atingiu +50% da força original (r=${Math.round(node.past.radius)}, ρ=${node.past.density.toFixed(2)}).`
        : 'Ainda em lançamento — aguardando atingir +50% da força original.',
    },
    present: {
      title: 'Presente · Estado Atual (0% F₀)',
      note: node.present
        ? `Registrado em t=${node.present.time.toFixed(2)}s quando o nodo perdeu 100% da força original de lançamento (r=${Math.round(node.present.radius)}, ρ=${node.present.density.toFixed(2)}).`
        : 'Aguardando a perda total (0%) da força original — exibindo bloco atual ao vivo.',
    },
    future: {
      title: 'Futuro · Consequência (-50% / Órbita)',
      note: node.future
        ? `Gatilho: ${node.future.triggerLabel} em t=${node.future.time.toFixed(2)}s (r=${Math.round(node.future.radius)}, ρ=${node.future.density.toFixed(2)}).`
        : 'Aguardando retorno a -50% de F₀ ou estabilização em órbita previsível — exibindo posição atual ao vivo.',
    },
  }[state.castTimeSlot];

  const pctNow = Math.round(node.forceRatio * 100);

  sheetContent.innerHTML = `
    <div class="node-selector-strip">${nodePills}</div>

    <div class="cell-header" style="margin-bottom:8px">
      <div class="cell-title-wrap">
        <div class="cell-kicker">
          <span class="cell-swatch" style="background:${NODE_DOT_COLORS[node.index % NODE_DOT_COLORS.length]}"></span>
          <span>Nodo #${node.index + 1} · Dodecaedro V#${node.vectorId}/20 · F₀=${node.initialForce}</span>
        </div>
        <div class="cell-title" id="live-brief-address">${escapeHtml(resolved.layers[0].cell.shortName)} › ${escapeHtml(resolved.layers[4].cell.name)}</div>
      </div>
      <span class="phase-badge phase-${node.phase}" id="live-phase">${escapeHtml(node.phaseLabel)}</span>
    </div>

    <!-- 3 MARCOS TEMPORAIS DE LEITURA -->
    <div class="triad-bar">
      <button class="triad-btn past ${node.past ? 'ready' : ''} ${state.castTimeSlot === 'past' ? 'selected' : ''}" data-slot="past">
        <span class="triad-tag">⏮ Passado</span>
        <span class="triad-sub">+50% F₀ · Origem</span>
        <span class="triad-cell">${node.past ? escapeHtml(node.past.resolved.layers[4].cell.shortName) : 'Aguardando...'}</span>
      </button>
      <button class="triad-btn present ${node.present ? 'ready' : ''} ${state.castTimeSlot === 'present' ? 'selected' : ''}" data-slot="present">
        <span class="triad-tag">⏺ Presente</span>
        <span class="triad-sub">0% F₀ · Atual</span>
        <span class="triad-cell">${node.present ? escapeHtml(node.present.resolved.layers[4].cell.shortName) : 'Aguardando...'}</span>
      </button>
      <button class="triad-btn future ${node.future ? 'ready' : ''} ${state.castTimeSlot === 'future' ? 'selected' : ''}" data-slot="future">
        <span class="triad-tag">⏭ Futuro</span>
        <span class="triad-sub">${node.future ? escapeHtml(node.future.triggerLabel) : '-50% / Órbita'}</span>
        <span class="triad-cell">${node.future ? escapeHtml(node.future.resolved.layers[4].cell.shortName) : 'Aguardando...'}</span>
      </button>
    </div>

    ${buildTemporalArcHtml(node)}

    <div class="telemetry-grid">
      <div class="tel-box">
        <div class="tel-k">Força no Vetor</div>
        <div class="tel-v" id="live-force-pct">${pctNow > 0 ? '+' : ''}${pctNow}% F₀</div>
      </div>
      <div class="tel-box">
        <div class="tel-k">Velocidade</div>
        <div class="tel-v" id="live-speed">${Math.round(node.currentSpeed)} u/s</div>
      </div>
      <div class="tel-box">
        <div class="tel-k">Dist. (G=${CORE_GRAVITY})</div>
        <div class="tel-v" id="live-radius">${Math.round(node.currentRadius)} / 900</div>
      </div>
      <div class="tel-box">
        <div class="tel-k">Densidade Bloco</div>
        <div class="tel-v" id="live-density">ρ ${node.currentDensity.toFixed(2)}</div>
      </div>
      <div class="tel-box">
        <div class="tel-k">Empurrão Face</div>
        <div class="tel-v" id="live-face">${escapeHtml(node.currentFace.id)} (${node.currentNudge.toFixed(2)})</div>
      </div>
      <div class="tel-box">
        <div class="tel-k">Alcance Celular</div>
        <div class="tel-v">R ${nodeReach.radius} · ≤${nodeReach.maxLinks} elos</div>
      </div>
      <div class="tel-box" style="grid-column: span 2">
        <div class="tel-k">Vínculo Atual</div>
        <div class="tel-v">${escapeHtml(groupLabel)}</div>
      </div>
      <div class="tel-box">
        <div class="tel-k">Célula 1.800³</div>
        <div class="tel-v" id="live-coord" style="font-family:monospace;font-size:10px">(${resolved.globalCoord.x},${resolved.globalCoord.y},${resolved.globalCoord.z})</div>
      </div>
    </div>

    <div id="live-reading-container">
      ${buildCastNodeReadingHtml(resolved, isPending ? `${slotMeta.title} (ao vivo)` : slotMeta.title, slotMeta.note)}
    </div>

    <div class="section-card">
      <div class="section-head"><span class="section-title">Quantidade de Nodos (Múltiplos de 3: 6 a 30)</span></div>
      <div class="node-controls" style="margin-bottom:0">${countChips}</div>
    </div>
  `;

  sheetContent.querySelectorAll('[data-cnode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedCastNodeIdx = Number(btn.dataset.cnode);
      scene3d.highlightCastNode(state.selectedCastNodeIdx);
      renderCastNodeTab();
    });
  });

  sheetContent.querySelectorAll('[data-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.castTimeSlot = btn.dataset.slot;
      renderCastNodeTab();
    });
  });

  sheetContent.querySelectorAll('[data-castcnt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.castNodeCount = Number(btn.dataset.castcnt);
      launchNewCast();
    });
  });
}

function renderCastConstellationTab() {
  if (!state.castSim) {
    sheetContent.innerHTML = `<div class="empty-state">Nenhuma tiragem ativa.</div>`;
    return;
  }

  const sim = state.castSim;
  const slot = state.castConstellationSlot;

  const items = sim.nodes.map((node) => {
    let pos = node.pos;
    let resolved = node.currentResolved;
    if (slot === 'past' && node.past) { pos = node.past.pos; resolved = node.past.resolved; }
    else if (slot === 'present' && node.present) { pos = node.present.pos; resolved = node.present.resolved; }
    else if (slot === 'future' && node.future) { pos = node.future.pos; resolved = node.future.resolved; }
    return { index: node.index, pos, resolved };
  });

  const graph = buildEmergingConstellations(items);
  state.lastConstellationGraph = graph;

  const slotButtons = [
    ['live', 'Ao Vivo'],
    ['past', '⏮ Passado'],
    ['present', '⏺ Presente'],
    ['future', '⏭ Futuro'],
  ]
    .map(
      ([id, label]) =>
        `<button class="chip ${slot === id ? 'selected' : ''}" data-cslot="${id}">${label}</button>`
    )
    .join('');

  const countChips = NODE_COUNT_OPTIONS
    .map(
      (cnt) =>
        `<button class="chip ${state.castNodeCount === cnt ? 'selected' : ''}" data-castcnt2="${cnt}">${cnt}</button>`
    )
    .join('');

  const constCardsHtml =
    graph.constellations.length === 0
      ? `<div class="empty-state">Nenhuma constelação formada ainda neste instante — os nodos estão além do alcance mútuo de suas células. Aguarde a deriva gravitacional ou aumente o número de nodos (ex.: 12, 18 ou 24).</div>`
      : graph.constellations
          .map((c) => {
            const membersHtml = c.nodes
              .map((nIdx) => {
                const it = items[nIdx];
                const r = graph.nodeReaches[nIdx].radius;
                return `<button class="member-chip" data-jumpnode="${nIdx}">
                  N#${nIdx + 1} · ${escapeHtml(it.resolved.layers[0].cell.shortName)} › ${escapeHtml(it.resolved.layers[4].cell.shortName)} <span style="color:#94a3b8;font-weight:600">(R${r})</span>
                </button>`;
              })
              .join('');

            const edgesHtml = c.edges
              .map(
                (e) => `<div class="edge-row">
                  <span><strong>N#${e.a + 1} ↔ N#${e.b + 1}</strong> · d=${e.dist} / alc=${e.effectiveReach} · ${escapeHtml(e.affinity.reason)}</span>
                  <span class="edge-kind edge-${e.affinity.kind}">${escapeHtml(e.affinity.kind)}</span>
                </div>`
              )
              .join('');

            const memberResList = c.nodes.map(i => items[i].resolved);
            const cInterp = interpretConstellation(memberResList);

            return `<div class="const-group-card" style="border-left:3px solid ${c.color}">
              <div class="const-group-head">
                <span class="const-group-title">
                  <span class="const-color-bar" style="background:${c.color}"></span>
                  Constelação #${c.id} (${c.nodes.length} nodos)
                </span>
                <span class="tag" style="padding:2px 7px;font-size:10px">${escapeHtml(c.dominantElement)} · ${escapeHtml(c.dominantTria)}</span>
              </div>
              <p class="section-body" style="font-size:11.5px;color:#cbd5e1">${escapeHtml(cInterp.overview)}</p>
              <div class="member-chips">${membersHtml}</div>
              <div class="edge-list">${edgesHtml}</div>
            </div>`;
          })
          .join('');

  const isolatedHtml =
    graph.isolated.length > 0
      ? `<div class="section-card">
          <div class="section-head">
            <span class="section-title">Estrelas Isoladas (${graph.isolated.length}) — Forças Autônomas</span>
          </div>
          <p class="section-body" style="font-size:11.5px;color:#94a3b8;margin-bottom:6px">
            Nodos cujo alcance hierárquico não cruzou nenhum vizinho neste marco — atuam como forças independentes na leitura:
          </p>
          <div class="member-chips">
            ${graph.isolated
              .map((nIdx) => {
                const it = items[nIdx];
                const r = graph.nodeReaches[nIdx].radius;
                return `<button class="member-chip" data-jumpnode="${nIdx}">
                  ✦ N#${nIdx + 1} · ${escapeHtml(it.resolved.layers[0].cell.shortName)} › ${escapeHtml(it.resolved.layers[4].cell.shortName)} <span style="color:#94a3b8">(R${r})</span>
                </button>`;
              })
              .join('')}
          </div>
        </div>`
      : '';

  sheetContent.innerHTML = `
    <div class="constellation-overview">
      <strong>Constelações Emergentes (${sim.nodes.length} nodos):</strong>
      ${graph.constellations.length} constelação(ões) formada(s) · ${graph.edges.length} elo(s) passo-a-passo · ${graph.isolated.length} estrela(s) isolada(s).
    </div>

    <div class="node-controls" style="margin-bottom:8px">
      <span class="filter-label">Marco 3D</span>
      ${slotButtons}
    </div>

    ${constCardsHtml}
    ${isolatedHtml}

    <div class="section-card">
      <div class="section-head"><span class="section-title">Lançar em Múltiplos de 3 (6 a 30 nodos)</span></div>
      <div class="node-controls" style="margin-bottom:0">${countChips}</div>
    </div>
  `;

  sheetContent.querySelectorAll('[data-cslot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.castConstellationSlot = btn.dataset.cslot;
      scene3d.setConstellationMode(state.castConstellationSlot);
      renderCastConstellationTab();
    });
  });

  sheetContent.querySelectorAll('[data-jumpnode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.jumpnode);
      state.selectedCastNodeIdx = idx;
      state.castTab = 'nodo';
      scene3d.highlightCastNode(idx);
      renderTabs();
      renderSheetContent();
    });
  });

  sheetContent.querySelectorAll('[data-castcnt2]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.castNodeCount = Number(btn.dataset.castcnt2);
      launchNewCast();
    });
  });
}

// ===== BUSCA (MODO EXPLORAR) =====
function renderBuscarTab() {
  const results = state.searchQuery ? searchAllCatalog(state.searchQuery) : [];
  const activeRoot = state.path[0] || (state.levelIndex === 0 ? state.selectedCell : BLOCKS[0].cells[13]);

  const listHtml = !state.searchQuery
    ? `<div class="empty-state">Busque qualquer uma das <strong>557 entradas</strong> dos 5 blocos (ex.: <em>Gelo</em>, <em>Vênus</em>, <em>Isa</em>, <em>Kether</em>, <em>Oxum</em>, <em>Asmoday</em>).<br/><br/>Resultados de B2–B5 abrem preservando o contexto atual de <strong>B1: ${escapeHtml(activeRoot ? activeRoot.name : 'Núcleo')}</strong>.</div>`
    : results.length === 0
      ? `<div class="empty-state">Nenhuma entrada encontrada para "${escapeHtml(state.searchQuery)}".</div>`
      : results
          .map(
            (r, i) => `<div class="search-result" data-sidx="${i}">
              <div style="min-width:0">
                <div class="sr-name">${escapeHtml(r.cell.name)}</div>
                <div class="sr-sub">${escapeHtml(r.cell.category)} · (${r.cell.x},${r.cell.y},${r.cell.z})</div>
              </div>
              <span class="sr-lvl">B${r.level}</span>
            </div>`
          )
          .join('');

  sheetContent.innerHTML = `
    <input type="search" class="search-input" id="catalog-search" placeholder="Buscar nas 557 atribuições..." value="${escapeHtml(state.searchQuery)}" />
    <div id="search-list">${listHtml}</div>
  `;

  const input = document.getElementById('catalog-search');
  input.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    updateSearchResultsOnly();
  });
  bindSearchClicks(results);
}

function updateSearchResultsOnly() {
  const listEl = document.getElementById('search-list');
  if (!listEl) return;
  const results = state.searchQuery ? searchAllCatalog(state.searchQuery) : [];
  if (!state.searchQuery) {
    listEl.innerHTML = `<div class="empty-state">Busque qualquer uma das <strong>557 entradas</strong> dos 5 blocos.</div>`;
    return;
  }
  if (results.length === 0) {
    listEl.innerHTML = `<div class="empty-state">Nenhuma entrada encontrada para "${escapeHtml(state.searchQuery)}".</div>`;
    return;
  }
  listEl.innerHTML = results
    .map(
      (r, i) => `<div class="search-result" data-sidx="${i}">
        <div style="min-width:0">
          <div class="sr-name">${escapeHtml(r.cell.name)}</div>
          <div class="sr-sub">${escapeHtml(r.cell.category)} · (${r.cell.x},${r.cell.y},${r.cell.z})</div>
        </div>
        <span class="sr-lvl">B${r.level}</span>
      </div>`
    )
    .join('');
  bindSearchClicks(results);
}

function bindSearchClicks(results) {
  sheetContent.querySelectorAll('.search-result').forEach((el) => {
    el.addEventListener('click', () => {
      const r = results[Number(el.dataset.sidx)];
      if (!r) return;
      const currentB1 =
        state.path[0] ||
        (state.levelIndex === 0 && state.selectedCell ? state.selectedCell : getCellAt(0, 1, 1, 1));
      const newPath = [];
      for (let i = 0; i < r.levelIndex; i++) {
        if (i === 0) newPath.push(currentB1);
        else newPath.push(state.path[i] || (i === state.levelIndex && state.selectedCell ? state.selectedCell : BLOCKS[i].cells[0]));
      }
      state.path = newPath;
      state.levelIndex = r.levelIndex;
      state.exploreTab = 'bloco';
      setSheetExpanded(true);
      loadCurrentLevel({ focusCell: r.cell });
    });
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ===== EVENTOS GERAIS =====
modeToggleBtn.addEventListener('click', () => {
  setAppMode(state.mode === 'explore' ? 'cast' : 'explore');
});

filterToggleBtn.addEventListener('click', () => {
  state.filtersOpen = !state.filtersOpen;
  filterDrawer.classList.toggle('hidden', !state.filtersOpen);
  filterToggleBtn.classList.toggle('active', state.filtersOpen);
});

resetCamBtn.addEventListener('click', () => scene3d.resetCamera());

castLaunchBtn.addEventListener('click', launchNewCast);

castPauseBtn.addEventListener('click', () => {
  if (!state.castSim) return;
  state.castSim.paused = !state.castSim.paused;
  castPauseBtn.textContent = state.castSim.paused ? '▶ Retomar' : '⏸ Pausar';
  castPauseBtn.classList.toggle('active', state.castSim.paused);
  if (state.castSim.paused) renderSheetContent();
});

const SPEEDS = [0.5, 1, 2];
castSpeedBtn.addEventListener('click', () => {
  if (!state.castSim) return;
  const idx = SPEEDS.indexOf(state.castSim.speedMultiplier);
  const next = SPEEDS[(idx + 1) % SPEEDS.length];
  state.castSim.speedMultiplier = next;
  castSpeedBtn.textContent = `${next}× Vel`;
  castSpeedBtn.classList.toggle('active', next !== 1);
});

castVectorsBtn.addEventListener('click', () => {
  state.showVectors = !state.showVectors;
  scene3d.setShowVectors(state.showVectors);
  castVectorsBtn.classList.toggle('active', state.showVectors);
});

explosionSlider.addEventListener('input', (e) => {
  const pct = Number(e.target.value);
  state.explosion = pct / 100;
  explosionVal.textContent = `${pct}%`;
  scene3d.setExplosion(state.explosion);
});

let handleStartY = 0;
sheetHandle.addEventListener('pointerdown', (e) => {
  handleStartY = e.clientY;
});
sheetHandle.addEventListener('pointerup', (e) => {
  const dy = e.clientY - handleStartY;
  if (dy < -25) setSheetExpanded(true);
  else if (dy > 25) setSheetExpanded(false);
  else setSheetExpanded(!state.sheetExpanded);
});

// Inicializa no Modo Explorar (Bloco 1: 3³ = 27)
loadCurrentLevel();

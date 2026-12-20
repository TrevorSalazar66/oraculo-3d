import { BLOCKS, getCellAt } from './data/index.js';
import { OracleScene3D } from './engine/scene3d.js';
import { NODE_COUNT_OPTIONS, advanceCastStage, createCastSimulation } from './engine/physics.js';
import {
  renderBlocoTab,
  renderBreadcrumb,
  renderBuscarTab,
  renderContextStrip,
  renderFilters,
} from './ui/exploreView.js';
import {
  renderCastConstellationTab,
  renderCastNodeTab,
  renderCastSynthesisTab,
  updateCastLiveUI,
} from './ui/castView.js';
import { renderGuideOverlay } from './ui/guideView.js';
import { renderDictionaryOverlay } from './ui/dictionaryView.js';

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
  castTimeSlot: 'past', // 'past' (+50%) | 'present' (0%) | 'future' (-50% / Órbita)
  castConstellationSlot: 'past', // 'past' | 'present' | 'future'
  lastConstellationGraph: null,
  castTab: 'nodo', // 'nodo' | 'constelacao' | 'sintese'
  castQuestion: '',
  castLayersOpen: false,
  castLayers: {
    focusActiveSlot: true,
    showPast: true,
    showPresent: true,
    showFuture: true,
    showTrails: true,
    showConstellations: true,
    showReach: true,
    showB1Foci: false,
    showWanderFoci: true,
    showVectors: false,
  },

  // Guia / Tutorial em tela cheia
  guideOpen: false,
  guideTab: 'matriz',

  // Dicionário, Faces Herdadas & Interações em tela cheia
  dictOpen: false,
  dict: {
    tab: 'isoladas', // 'isoladas' | 'faces' | 'interacoes'
    query: '',
    blockFilter: 'all',
    selectedCellId: 'b5_goetia_29', // Astaroth como exemplo inicial de múltiplas faces
    rootId: null,
    b2Id: null,
    anglePreset: 'auto',
    interAId: 'b2_1_2_2', // Saturno
    interBId: 'b2_1_1_1', // Marte
    interAngle: 'quadratura',
    interFace: 'none',
  },

  // Gaveta compartilhada
  sheetExpanded: false,
};

// Elementos DOM
const dom = {
  canvas: document.getElementById('scene-canvas'),
  brandBadge: document.getElementById('brand-badge'),
  breadcrumbBar: document.getElementById('breadcrumb-bar'),
  contextStrip: document.getElementById('context-strip'),
  castHud: document.getElementById('cast-hud'),
  castCountBar: document.getElementById('cast-count-bar'),
  castCountPills: document.getElementById('cast-count-pills'),
  filterDrawer: document.getElementById('filter-drawer'),
  floorRow: document.getElementById('floor-row'),
  catRow: document.getElementById('cat-row'),
  filterToggleBtn: document.getElementById('filter-toggle-btn'),
  dictOpenBtn: document.getElementById('dict-open-btn'),
  dictOverlay: document.getElementById('dict-overlay'),
  guideOpenBtn: document.getElementById('guide-open-btn'),
  guideOverlay: document.getElementById('guide-overlay'),
  modeToggleBtn: document.getElementById('mode-toggle-btn'),
  resetCamBtn: document.getElementById('reset-cam-btn'),
  castLaunchBtn: document.getElementById('cast-launch-btn'),
  castPauseBtn: document.getElementById('cast-pause-btn'),
  castSpeedBtn: document.getElementById('cast-speed-btn'),
  castLayersBtn: document.getElementById('cast-layers-btn'),
  castLayersDrawer: document.getElementById('cast-layers-drawer'),
  explosionBar: document.getElementById('explosion-bar'),
  explosionSlider: document.getElementById('explosion-slider'),
  explosionVal: document.getElementById('explosion-val'),
  bottomSheet: document.getElementById('bottom-sheet'),
  sheetHandle: document.getElementById('sheet-handle'),
  sheetTabs: document.getElementById('sheet-tabs'),
  sheetContent: document.getElementById('sheet-content'),
};

const scene3d = new OracleScene3D(dom.canvas, {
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
      updateCastLiveUI(uiCtx);
    }
  },
  onStagePause: (sim) => {
    if (sim.stage === 'at_past') {
      state.castTimeSlot = 'past';
      state.castConstellationSlot = 'past';
    } else if (sim.stage === 'at_present') {
      state.castTimeSlot = 'present';
      state.castConstellationSlot = 'present';
    } else if (sim.stage === 'at_future') {
      state.castTimeSlot = 'future';
      state.castConstellationSlot = 'future';
    }
    state.lastConstellationGraph = scene3d.lastConstellationGraph;
    syncCastHudButtons();
    if (state.mode === 'cast') {
      if (state.castLayersOpen) renderCastLayersDrawer();
      renderTabs();
      renderSheetContent();
    }
  },
});

const actions = {
  applyFilters,
  enterSelectedBlock,
  jumpToLevel,
  launchNewCast,
  loadCurrentLevel,
  openGuide,
  renderSheetContent,
  renderTabs,
  setSheetExpanded,
};

const uiCtx = { state, dom, scene3d, actions };

function currentBlock() {
  return BLOCKS[state.levelIndex];
}

// ===== ALTERNÂNCIA DE MODOS: EXPLORAR vs TIRAGEM =====
function setAppMode(mode) {
  state.mode = mode;
  const isCast = mode === 'cast';

  scene3d.setMode(mode);

  dom.filterToggleBtn.classList.toggle('hidden', isCast);
  dom.breadcrumbBar.classList.toggle('hidden', isCast);
  dom.explosionBar.classList.toggle('hidden', isCast);
  dom.castHud.classList.toggle('hidden', !isCast);
  dom.castCountBar.classList.toggle('hidden', !isCast);
  if (!isCast && dom.castLayersDrawer) {
    state.castLayersOpen = false;
    dom.castLayersDrawer.classList.add('hidden');
    if (dom.castLayersBtn) {
      dom.castLayersBtn.classList.remove('active');
      dom.castLayersBtn.setAttribute('aria-expanded', 'false');
    }
  }

  if (isCast) {
    renderCastCountBar();
    renderCastLayersDrawer();
    dom.filterDrawer.classList.add('hidden');
    dom.contextStrip.classList.add('hidden');
    dom.modeToggleBtn.textContent = '⊞ Explorar';
    dom.modeToggleBtn.classList.remove('primary');
    dom.modeToggleBtn.classList.add('active');
    dom.brandBadge.textContent = state.castSim ? `1.800³ · G=${state.castSim.gravity}` : '1.800³ · Multi-G';

    if (!state.castSim) {
      launchNewCast();
    } else {
      setSheetExpanded(false);
      renderTabs();
      renderSheetContent();
    }
  } else {
    dom.modeToggleBtn.textContent = '✦ Tiragem';
    dom.modeToggleBtn.classList.add('primary');
    dom.modeToggleBtn.classList.remove('active');
    dom.brandBadge.textContent = `B${currentBlock().level} · ${currentBlock().size}³`;
    renderContextStrip(uiCtx);
    renderTabs();
    renderSheetContent();
  }
}

function syncCastHudButtons() {
  const sim = state.castSim;
  if (sim && sim.stagePaused) {
    dom.castLaunchBtn.textContent = '▶ Prosseguir';
    dom.castLaunchBtn.classList.remove('primary');
    dom.castLaunchBtn.classList.add('proceed');

    const stageLabels = {
      at_past: { btn: '⏸ Passado', tip: 'Prosseguir até o marco Presente (0% F₀)' },
      at_present: { btn: '⏸ Presente', tip: 'Prosseguir até o marco Futuro (-50% / Órbita)' },
      at_future: { btn: '⏸ Futuro', tip: 'Prosseguir livremente indefinidamente até pausar' },
    };
    const meta = stageLabels[sim.stage] || { btn: '⏸ Travado', tip: 'Prosseguir simulação' };
    dom.castLaunchBtn.title = meta.tip;
    dom.castPauseBtn.textContent = meta.btn;
    dom.castPauseBtn.classList.add('active');
    return;
  }

  dom.castLaunchBtn.textContent = `✦ Lançar (${state.castNodeCount})`;
  dom.castLaunchBtn.title = `Lançar nova leitura com ${state.castNodeCount} nodos`;
  dom.castLaunchBtn.classList.add('primary');
  dom.castLaunchBtn.classList.remove('proceed');

  const isPaused = Boolean(sim && sim.paused);
  dom.castPauseBtn.textContent = isPaused ? '▶ Retomar' : '⏸ Pausar';
  dom.castPauseBtn.classList.toggle('active', isPaused);
}

function renderCastCountBar() {
  if (!dom.castCountPills) return;
  dom.castCountPills.innerHTML = NODE_COUNT_OPTIONS
    .map(
      (cnt) =>
        `<button class="cast-count-btn ${state.castNodeCount === cnt ? 'selected' : ''}" data-hudcnt="${cnt}" title="Lançar ${cnt} nodos">${cnt}</button>`
    )
    .join('');
  dom.castCountPills.querySelectorAll('[data-hudcnt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.castNodeCount = Number(btn.dataset.hudcnt);
      launchNewCast();
    });
  });
  syncCastHudButtons();
}

function renderCastLayersDrawer() {
  if (!dom.castLayersDrawer) return;
  const L = state.castLayers;
  const chip = (key, label, active, title = '') =>
    `<button class="chip ${active ? 'selected' : ''}" data-clayer="${key}" aria-pressed="${active ? 'true' : 'false'}" title="${title}">${label}</button>`;

  const pastOn = L.focusActiveSlot ? state.castTimeSlot === 'past' : L.showPast;
  const presOn = L.focusActiveSlot ? state.castTimeSlot === 'present' : L.showPresent;
  const futOn = L.focusActiveSlot ? state.castTimeSlot === 'future' : L.showFuture;

  dom.castLayersDrawer.innerHTML = `
    <div class="filter-row">
      <span class="filter-label">Marcos</span>
      ${chip('focusActiveSlot', '🎯 Só Marco Ativo', L.focusActiveSlot, 'Mostra apenas o marco temporal em foco para evitar poluição visual')}
      ${chip('showPast', '⏮ Passado', pastOn, 'Exibir marcadores de Passado (+50% F₀)')}
      ${chip('showPresent', '⏺ Presente', presOn, 'Exibir marcadores de Presente (0% F₀)')}
      ${chip('showFuture', '⏭ Futuro', futOn, 'Exibir marcadores de Futuro (-50% / Órbita)')}
    </div>
    <div class="filter-row">
      <span class="filter-label">Linhas</span>
      ${chip('showTrails', '〰 Rastros', L.showTrails, 'Exibir rastros de trajetória dos nodos')}
      ${chip('showConstellations', '✦ Constelações', L.showConstellations, 'Exibir elos das constelações emergentes')}
      ${chip('showReach', '◯ Alcance', L.showReach, 'Exibir esfera de alcance do nodo selecionado')}
    </div>
    <div class="filter-row">
      <span class="filter-label">Gravidade</span>
      ${chip('showB1Foci', '◎ 26 Focos B1 (G=35)', L.showB1Foci, 'Exibir os 26 centros gravitacionais estáticos de B1')}
      ${chip('showWanderFoci', '☄ 3 Errantes (G=10)', L.showWanderFoci, 'Exibir os 3 focos gravitacionais orbitais móveis')}
      ${chip('showVectors', '⬠ 20 Vetores', L.showVectors, 'Exibir os 20 vetores do dodecaedro de lançamento')}
    </div>
  `;

  dom.castLayersDrawer.querySelectorAll('[data-clayer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.clayer;
      if (key === 'showPast' || key === 'showPresent' || key === 'showFuture') {
        if (L.focusActiveSlot) {
          L.focusActiveSlot = false;
          L.showPast = state.castTimeSlot === 'past';
          L.showPresent = state.castTimeSlot === 'present';
          L.showFuture = state.castTimeSlot === 'future';
        }
        L[key] = !L[key];
      } else {
        L[key] = !L[key];
      }
      scene3d.setCastLayers(L);
      renderCastLayersDrawer();
    });
  });
}

function launchNewCast() {
  const sim = createCastSimulation(state.castNodeCount);
  state.castSim = sim;
  state.selectedCastNodeIdx = 0;
  state.castTimeSlot = 'past';
  state.castConstellationSlot = 'past';
  state.castTab = 'nodo';

  scene3d.setCastLayers(state.castLayers);
  scene3d.setConstellationMode('past');
  scene3d.startCastSimulation(sim);
  state.lastConstellationGraph = scene3d.lastConstellationGraph;
  dom.brandBadge.textContent = `1.800³ · G=${sim.gravity}`;

  renderCastCountBar();
  renderCastLayersDrawer();
  dom.castSpeedBtn.textContent = '1× Vel';
  dom.castSpeedBtn.classList.remove('active');

  setSheetExpanded(false);
  renderTabs();
  renderSheetContent();
}

function handleLaunchOrProceed() {
  const sim = state.castSim;
  if (sim && sim.stagePaused) {
    const nextStage = advanceCastStage(sim);
    if (nextStage === 'to_present') {
      state.castTimeSlot = 'present';
      state.castConstellationSlot = 'present';
      scene3d.setConstellationMode('present');
    } else if (nextStage === 'to_future') {
      state.castTimeSlot = 'future';
      state.castConstellationSlot = 'future';
      scene3d.setConstellationMode('future');
    }
    state.lastConstellationGraph = scene3d.lastConstellationGraph;
    syncCastHudButtons();
    renderTabs();
    renderSheetContent();
    return;
  }
  launchNewCast();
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
    dom.brandBadge.textContent = `B${block.level} · ${block.size}³`;
  }
  renderBreadcrumb(uiCtx);
  renderContextStrip(uiCtx);
  renderFilters(uiCtx);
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

function applyFilters() {
  scene3d.setFilters({ floor: state.activeFloor, category: state.activeCategory });
  renderFilters(uiCtx);
}

function setSheetExpanded(expanded) {
  state.sheetExpanded = expanded;
  dom.bottomSheet.classList.toggle('expanded', expanded);
  dom.explosionBar.classList.toggle('sheet-expanded', expanded);
}

function renderTabs() {
  if (state.mode === 'explore') {
    dom.sheetTabs.innerHTML = `
      <button class="sheet-tab ${state.exploreTab === 'bloco' ? 'active' : ''}" data-tab="bloco">Bloco</button>
      <button class="sheet-tab ${state.exploreTab === 'buscar' ? 'active' : ''}" data-tab="buscar">Buscar (557)</button>
    `;
    dom.sheetTabs.querySelectorAll('.sheet-tab').forEach((btn) => {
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
    dom.sheetTabs.innerHTML = `
      <button class="sheet-tab ${state.castTab === 'nodo' ? 'active' : ''}" data-tab="nodo">Nodo (${nCount})</button>
      <button class="sheet-tab ${state.castTab === 'constelacao' ? 'active' : ''}" data-tab="constelacao">Constelações (${cCount})</button>
      <button class="sheet-tab ${state.castTab === 'sintese' ? 'active' : ''}" data-tab="sintese">Síntese</button>
    `;
    dom.sheetTabs.querySelectorAll('.sheet-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.castTab = btn.dataset.tab;
        if (state.castTab === 'constelacao' || state.castTab === 'sintese') setSheetExpanded(true);
        renderTabs();
        renderSheetContent();
      });
    });
  }
}

function renderSheetContent() {
  if (state.mode === 'explore') {
    if (state.exploreTab === 'bloco') renderBlocoTab(uiCtx);
    else renderBuscarTab(uiCtx);
  } else {
    if (state.castTab === 'nodo') renderCastNodeTab(uiCtx);
    else if (state.castTab === 'constelacao') renderCastConstellationTab(uiCtx);
    else renderCastSynthesisTab(uiCtx);
  }
}

function openGuide(tab = state.guideTab) {
  if (state.dictOpen) closeDictionary();
  state.guideOpen = true;
  state.guideTab = tab;
  dom.guideOverlay.classList.remove('hidden');
  renderGuideOverlay(dom.guideOverlay, state.guideTab, openGuide, closeGuide);
}

function closeGuide() {
  state.guideOpen = false;
  dom.guideOverlay.classList.add('hidden');
}

function renderDictionary() {
  renderDictionaryOverlay(dom.dictOverlay, state.dict, renderDictionary, closeDictionary);
}

function openDictionary() {
  if (state.guideOpen) closeGuide();
  if (state.mode === 'explore' && state.selectedCell) {
    state.dict.selectedCellId = state.selectedCell.id;
  }
  state.dictOpen = true;
  dom.dictOverlay.classList.remove('hidden');
  renderDictionary();
}

function closeDictionary() {
  state.dictOpen = false;
  dom.dictOverlay.classList.add('hidden');
}

// ===== EVENTOS GERAIS =====
dom.modeToggleBtn.addEventListener('click', () => {
  setAppMode(state.mode === 'explore' ? 'cast' : 'explore');
});

dom.filterToggleBtn.addEventListener('click', () => {
  state.filtersOpen = !state.filtersOpen;
  dom.filterDrawer.classList.toggle('hidden', !state.filtersOpen);
  dom.filterToggleBtn.classList.toggle('active', state.filtersOpen);
});

dom.resetCamBtn.addEventListener('click', () => scene3d.resetCamera());

if (dom.dictOpenBtn) {
  dom.dictOpenBtn.addEventListener('click', () => openDictionary());
}
if (dom.guideOpenBtn) {
  dom.guideOpenBtn.addEventListener('click', () => openGuide());
}
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (state.guideOpen) closeGuide();
    if (state.dictOpen) closeDictionary();
  }
});

dom.castLaunchBtn.addEventListener('click', handleLaunchOrProceed);

dom.castPauseBtn.addEventListener('click', () => {
  if (!state.castSim || state.castSim.stagePaused) return;
  state.castSim.paused = !state.castSim.paused;
  syncCastHudButtons();
  if (state.castSim.paused) renderSheetContent();
});

const SPEEDS = [0.5, 1, 2];
dom.castSpeedBtn.addEventListener('click', () => {
  if (!state.castSim) return;
  const idx = SPEEDS.indexOf(state.castSim.speedMultiplier);
  const next = SPEEDS[(idx + 1) % SPEEDS.length];
  state.castSim.speedMultiplier = next;
  dom.castSpeedBtn.textContent = `${next}× Vel`;
  dom.castSpeedBtn.classList.toggle('active', next !== 1);
});

if (dom.castLayersBtn && dom.castLayersDrawer) {
  dom.castLayersBtn.addEventListener('click', () => {
    state.castLayersOpen = !state.castLayersOpen;
    dom.castLayersDrawer.classList.toggle('hidden', !state.castLayersOpen);
    dom.castLayersBtn.classList.toggle('active', state.castLayersOpen);
    dom.castLayersBtn.setAttribute('aria-expanded', state.castLayersOpen ? 'true' : 'false');
    if (state.castLayersOpen) renderCastLayersDrawer();
  });
}

dom.explosionSlider.addEventListener('input', (e) => {
  const pct = Number(e.target.value);
  state.explosion = pct / 100;
  dom.explosionVal.textContent = `${pct}%`;
  scene3d.setExplosion(state.explosion);
});

let handleStartY = 0;
dom.sheetHandle.addEventListener('pointerdown', (e) => {
  handleStartY = e.clientY;
});
dom.sheetHandle.addEventListener('pointerup', (e) => {
  const dy = e.clientY - handleStartY;
  if (dy < -25) setSheetExpanded(true);
  else if (dy > 25) setSheetExpanded(false);
  else setSheetExpanded(!state.sheetExpanded);
});

// Inicializa no Modo Explorar (Bloco 1: 3³ = 27)
loadCurrentLevel();

import { BLOCKS, getCellAt } from './data/index.js';
import { OracleScene3D } from './engine/scene3d.js';
import { NODE_COUNT_OPTIONS, createCastSimulation } from './engine/physics.js';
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
  updateCastLiveUI,
} from './ui/castView.js';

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
  modeToggleBtn: document.getElementById('mode-toggle-btn'),
  resetCamBtn: document.getElementById('reset-cam-btn'),
  castLaunchBtn: document.getElementById('cast-launch-btn'),
  castPauseBtn: document.getElementById('cast-pause-btn'),
  castSpeedBtn: document.getElementById('cast-speed-btn'),
  castVectorsBtn: document.getElementById('cast-vectors-btn'),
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
});

const actions = {
  applyFilters,
  enterSelectedBlock,
  jumpToLevel,
  launchNewCast,
  loadCurrentLevel,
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

  if (isCast) {
    renderCastCountBar();
    dom.filterDrawer.classList.add('hidden');
    dom.contextStrip.classList.add('hidden');
    dom.modeToggleBtn.textContent = '⊞ Explorar';
    dom.modeToggleBtn.classList.remove('primary');
    dom.modeToggleBtn.classList.add('active');
    dom.brandBadge.textContent = '1.800³ · G=100';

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
  dom.castLaunchBtn.textContent = `✦ Lançar (${state.castNodeCount})`;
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

  renderCastCountBar();
  dom.castPauseBtn.textContent = '⏸ Pausar';
  dom.castPauseBtn.classList.remove('active');
  dom.castSpeedBtn.textContent = '1× Vel';
  dom.castSpeedBtn.classList.remove('active');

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
    `;
    dom.sheetTabs.querySelectorAll('.sheet-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.castTab = btn.dataset.tab;
        if (state.castTab === 'constelacao') setSheetExpanded(true);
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
    else renderCastConstellationTab(uiCtx);
  }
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

dom.castLaunchBtn.addEventListener('click', launchNewCast);

dom.castPauseBtn.addEventListener('click', () => {
  if (!state.castSim) return;
  state.castSim.paused = !state.castSim.paused;
  dom.castPauseBtn.textContent = state.castSim.paused ? '▶ Retomar' : '⏸ Pausar';
  dom.castPauseBtn.classList.toggle('active', state.castSim.paused);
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

dom.castVectorsBtn.addEventListener('click', () => {
  state.showVectors = !state.showVectors;
  scene3d.setShowVectors(state.showVectors);
  dom.castVectorsBtn.classList.toggle('active', state.showVectors);
});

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

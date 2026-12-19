import {
  BLOCKS,
  SUPERCUBE_EDGE,
  SUPERCUBE_VOLUME,
  getCellAt,
  resolveNormalizedPoint,
  searchAllCatalog,
} from './data/index.js';
import { OracleScene3D } from './engine/scene3d.js';
import {
  INSTANCE_COUNTS,
  interpretConstellation,
  interpretPath,
} from './engine/interpreter.js';

const state = {
  levelIndex: 0, // 0..4 (Bloco 1..5)
  path: [], // células escolhidas nos níveis pais [cellB1, cellB2, ...]
  selectedCell: null,
  activeFloor: null,
  activeCategory: null,
  filtersOpen: false,
  sheetExpanded: false,
  activeTab: 'bloco', // 'bloco' | 'constelacao' | 'buscar'
  explosion: 0.25,
  nodeCount: 5,
  firedNodes: [],
  selectedNodeIdx: null,
  searchQuery: '',
};

// Elementos DOM
const canvas = document.getElementById('scene-canvas');
const brandBadge = document.getElementById('brand-badge');
const breadcrumbBar = document.getElementById('breadcrumb-bar');
const contextStrip = document.getElementById('context-strip');
const filterDrawer = document.getElementById('filter-drawer');
const floorRow = document.getElementById('floor-row');
const catRow = document.getElementById('cat-row');
const filterToggleBtn = document.getElementById('filter-toggle-btn');
const fireBtn = document.getElementById('fire-btn');
const resetCamBtn = document.getElementById('reset-cam-btn');
const explosionBar = document.getElementById('explosion-bar');
const explosionSlider = document.getElementById('explosion-slider');
const explosionVal = document.getElementById('explosion-val');
const bottomSheet = document.getElementById('bottom-sheet');
const sheetHandle = document.getElementById('sheet-handle');
const sheetContent = document.getElementById('sheet-content');
const tabButtons = Array.from(document.querySelectorAll('.sheet-tab'));

const scene3d = new OracleScene3D(canvas, {
  onSelectCell: (cell) => {
    state.selectedCell = cell;
    state.activeTab = 'bloco';
    renderTabs();
    renderSheetContent();
  },
  onSelectNode: (idx) => {
    state.selectedNodeIdx = idx;
    state.activeTab = 'constelacao';
    setSheetExpanded(true);
    renderTabs();
    renderSheetContent();
  },
});

function currentBlock() {
  return BLOCKS[state.levelIndex];
}

function currentChain() {
  const parents = state.path.slice(0, state.levelIndex);
  return state.selectedCell ? [...parents, state.selectedCell] : parents;
}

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

  // Seleciona célula alvo ou centro por padrão
  const targetCell =
    options.focusCell ||
    (block.level === 1 ? getCellAt(0, 1, 1, 1) : block.cells[0]);
  state.selectedCell = targetCell;
  scene3d.selectCell(targetCell.id);

  brandBadge.textContent = `B${block.level} · ${block.size}³`;
  renderBreadcrumb();
  renderContextStrip();
  renderFilters();
  renderTabs();
  renderSheetContent();
}

function enterSelectedBlock() {
  if (!state.selectedCell) return;
  if (state.levelIndex >= BLOCKS.length - 1) return;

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
    if (i < state.levelIndex) {
      parts.push('<span class="crumb-sep">›</span>');
    }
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
  if (state.levelIndex === 0) {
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
    const label = block.floorNames[y] || `Andar ${y}`;
    floorChips.push(
      `<button class="chip ${state.activeFloor === y ? 'selected' : ''}" data-floor="${y}">${escapeHtml(label)}</button>`
    );
  }
  floorRow.innerHTML = `<span class="filter-label">Andar</span>${floorChips.join('')}`;
  floorRow.querySelectorAll('.chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.floor === 'all' ? null : Number(btn.dataset.floor);
      state.activeFloor = val;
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
      const val = btn.dataset.cat === 'all' ? null : btn.dataset.cat;
      state.activeCategory = val;
      applyFilters();
    });
  });
}

function applyFilters() {
  scene3d.setFilters({
    floor: state.activeFloor,
    category: state.activeCategory,
  });
  renderFilters();
}

function renderTabs() {
  tabButtons.forEach((btn) => {
    const t = btn.dataset.tab;
    btn.classList.toggle('active', t === state.activeTab);
    if (t === 'constelacao') {
      btn.textContent = state.firedNodes.length
        ? `Constelação (${state.firedNodes.length})`
        : 'Constelação';
    }
  });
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
  if (state.activeTab === 'bloco') {
    renderBlocoTab();
  } else if (state.activeTab === 'constelacao') {
    renderConstelacaoTab();
  } else {
    renderBuscarTab();
  }
}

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

  // Seletor para testar a MESMA célula sob outro Clima-Raiz (B1) quando em B2..B5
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

    <!-- 1) SIGNO PURO ATRIBUÍDO -->
    <div class="section-card">
      <div class="section-head">
        <span class="section-title">Signo Puro Atribuído</span>
        <span class="tag" style="padding:2px 7px;font-size:10px">${escapeHtml(pure.profile.elementLabel)} · ${escapeHtml(pure.profile.triaShort)}</span>
      </div>
      <p class="section-body">${escapeHtml(pure.description)}</p>
    </div>

    <!-- 2) LEITURA SOBREPOSTA PELO CAMINHO -->
    <div class="section-card">
      <div class="section-head">
        <span class="section-title">${state.levelIndex === 0 ? 'Campo Gerado por Este Clima-Raiz' : 'Camadas Sobrepostas pelo Caminho'}</span>
        <span class="chem-badge" style="background:${chem.badgeColor}">${escapeHtml(chem.badge)}</span>
      </div>
      <p class="section-body" style="margin-bottom:6px">${escapeHtml(interp.layeredNarrative)}</p>
      <p class="section-body" style="color:#cbd5e1;font-size:12px">${escapeHtml(chem.summary)}</p>
      ${interp.specialNuance ? `<div class="nuance-box"><strong>Sobreposição Destacada:</strong> ${escapeHtml(interp.specialNuance)}</div>` : ''}
    </div>

    <!-- 3) POSSIBILIDADES DE INTERPRETAÇÃO -->
    <div class="section-card">
      <div class="section-head">
        <span class="section-title">Possibilidades de Interpretação</span>
      </div>
      <div class="poss-list">
        <div class="poss-item flow">
          <span class="poss-label">Em Fluxo / Alinhamento</span>
          ${escapeHtml(interp.possibilities.flow)}
        </div>
        <div class="poss-item tension">
          <span class="poss-label">Sob Saturação / Atrito (Sombra Emergente)</span>
          ${escapeHtml(interp.possibilities.tension)}
        </div>
        <div class="poss-item action">
          <span class="poss-label">Chave Prática / Pergunta de Leitura</span>
          ${escapeHtml(interp.possibilities.action)}
        </div>
      </div>
    </div>

    ${rootSwitcherHtml}

    <!-- 4) PILHA DE CAMADAS ATÉ AQUI -->
    <div class="section-card">
      <div class="section-head">
        <span class="section-title">Pilha de Camadas deste Endereço (${chain.length}/5)</span>
      </div>
      <div class="stack-card">${stackHtml}</div>
    </div>

    ${provHtml}

    <div class="meta-grid">
      <div class="meta-box">
        <div class="meta-k">Coordenada Local (${block.size}³)</div>
        <div class="meta-v">X:${cell.x} · Y:${cell.y} · Z:${cell.z}</div>
      </div>
      <div class="meta-box">
        <div class="meta-k">Andar / Fatia</div>
        <div class="meta-v">${escapeHtml(cell.floorName)}</div>
      </div>
      <div class="meta-box">
        <div class="meta-k">Domínio Simbólico</div>
        <div class="meta-v">${escapeHtml(pure.profile.domainLabel)}</div>
      </div>
      <div class="meta-box">
        <div class="meta-k">Supercubo (1.800³)</div>
        <div class="meta-v">${SUPERCUBE_VOLUME.toLocaleString('pt-BR')}</div>
      </div>
    </div>
  `;

  const enterBtn = document.getElementById('enter-block-btn');
  if (enterBtn) {
    enterBtn.addEventListener('click', enterSelectedBlock);
  }

  const rootSwitcher = document.getElementById('root-switcher');
  if (rootSwitcher) {
    rootSwitcher.addEventListener('change', (e) => {
      const newRoot = BLOCKS[0].cells.find(c => c.id === e.target.value);
      if (!newRoot) return;
      state.path[0] = newRoot;
      const keepCell = state.selectedCell;
      loadCurrentLevel({ focusCell: keepCell, keepCamera: true });
    });
  }
}

function fireOracleNodes() {
  const results = [];
  for (let i = 0; i < state.nodeCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const cosPhi = 2 * Math.random() - 1;
    const sinPhi = Math.sqrt(1 - cosPhi * cosPhi);
    const r = 0.08 + Math.pow(Math.random(), 0.72) * 0.42;

    const u = Math.min(0.9999, Math.max(0.0001, 0.5 + r * sinPhi * Math.cos(theta)));
    const v = Math.min(0.9999, Math.max(0.0001, 0.5 + r * cosPhi));
    const w = Math.min(0.9999, Math.max(0.0001, 0.5 + r * sinPhi * Math.sin(theta)));

    results.push(resolveNormalizedPoint(u, v, w));
  }

  state.firedNodes = results;
  state.selectedNodeIdx = 0;

  if (state.levelIndex !== 0) {
    state.levelIndex = 0;
    state.path = [];
    loadCurrentLevel();
  }

  if (state.explosion < 0.28) {
    state.explosion = 0.35;
    explosionSlider.value = String(Math.round(state.explosion * 100));
    explosionVal.textContent = `${Math.round(state.explosion * 100)}%`;
    scene3d.setExplosion(state.explosion);
  }

  scene3d.fireNodes(results);
  scene3d.highlightNode(0);

  state.activeTab = 'constelacao';
  setSheetExpanded(true);
  renderTabs();
  renderSheetContent();
}

function travelToNode(nodeData) {
  state.path = nodeData.layers.slice(0, 4).map(l => l.cell);
  state.levelIndex = 4;
  const leafCell = nodeData.layers[4].cell;
  state.activeTab = 'bloco';
  setSheetExpanded(true);
  loadCurrentLevel({ focusCell: leafCell });
}

function renderConstelacaoTab() {
  const countChips = [3, 5, 7]
    .map(
      (n) =>
        `<button class="chip ${state.nodeCount === n ? 'selected' : ''}" data-ncount="${n}">${n} nodos</button>`
    )
    .join('');

  const clearHtml = state.firedNodes.length
    ? `<button class="chip" id="clear-nodes-btn">Limpar</button>`
    : '';

  let overviewHtml = '';
  let cardsHtml = '';

  if (state.firedNodes.length === 0) {
    cardsHtml = `<div class="empty-state">
      Nenhum nodo disparado ainda.<br/>
      Toque em <strong>✦ Disparar</strong> para ejetar partículas neutras do <strong>Núcleo Gravitacional (0,0,0)</strong> e resolver o endereço simultâneo nas 5 camadas com leitura sobreposta.
    </div>`;
  } else {
    const constellation = interpretConstellation(state.firedNodes);
    overviewHtml = `<div class="constellation-overview">
      <strong>Síntese da Constelação:</strong> ${escapeHtml(constellation.overview)}
    </div>`;

    cardsHtml = state.firedNodes
      .map((node, idx) => {
        const sel = idx === state.selectedNodeIdx;
        const summary = constellation.nodeSummaries[idx];
        const interp = summary.interp;
        const chem = interp.chemistry;

        const layersHtml = node.layers
          .map((l) => {
            return `<div class="layer-row">
              <span class="layer-lvl">B${l.level}</span>
              <span class="layer-name">${escapeHtml(l.cell.name)}</span>
              <span class="layer-pct">${l.intensity}%</span>
              <div class="intensity-track">
                <div class="intensity-fill" style="width:${l.intensity}%;background:${l.cell.color}"></div>
              </div>
            </div>`;
          })
          .join('');

        return `<div class="node-card ${sel ? 'selected' : ''}" data-nidx="${idx}">
          <div class="node-card-head">
            <span class="node-title">✦ Nodo #${idx + 1} · Pico B${summary.peakLayer.level} (${summary.peakLayer.intensity}%)</span>
            <span class="chem-badge" style="background:${chem.badgeColor}">${escapeHtml(chem.badge.split(' / ')[0])}</span>
          </div>
          <div class="node-coord" style="margin-bottom:7px">Endereço 1.800³: (${node.globalCoord.x}, ${node.globalCoord.y}, ${node.globalCoord.z})</div>
          ${layersHtml}
          <details class="node-details" ${sel ? 'open' : ''}>
            <summary>▾ Ler Síntese Sobreposta das 5 Camadas</summary>
            <div class="node-details-body">
              <div>${escapeHtml(interp.layeredNarrative)}</div>
              ${interp.specialNuance ? `<div class="nuance-box" style="margin-top:2px">${escapeHtml(interp.specialNuance)}</div>` : ''}
              <div><strong style="color:#86efac">Em fluxo:</strong> ${escapeHtml(interp.possibilities.flow)}</div>
              <div><strong style="color:#fdba74">Sob atrito/saturação:</strong> ${escapeHtml(interp.possibilities.tension)}</div>
              <div><strong style="color:#d8b4fe">Chave:</strong> ${escapeHtml(interp.possibilities.action)}</div>
            </div>
          </details>
          <button class="travel-btn" data-travel="${idx}">Abrir Instância B5 deste Nodo (B1 → B5) →</button>
        </div>`;
      })
      .join('');
  }

  sheetContent.innerHTML = `
    <div class="node-controls">
      ${countChips}
      <button class="chip selected" id="refire-nodes-btn" style="background:rgba(168,85,247,0.3);border-color:#c084fc">✦ Disparar Agora</button>
      ${clearHtml}
    </div>
    ${overviewHtml}
    ${cardsHtml}
  `;

  sheetContent.querySelectorAll('[data-ncount]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.nodeCount = Number(btn.dataset.ncount);
      renderConstelacaoTab();
    });
  });

  const refireBtn = document.getElementById('refire-nodes-btn');
  if (refireBtn) refireBtn.addEventListener('click', fireOracleNodes);

  const clearBtn = document.getElementById('clear-nodes-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      state.firedNodes = [];
      state.selectedNodeIdx = null;
      scene3d.clearNodes();
      renderTabs();
      renderConstelacaoTab();
    });
  }

  sheetContent.querySelectorAll('.node-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.travel-btn') || e.target.closest('summary')) return;
      const idx = Number(card.dataset.nidx);
      state.selectedNodeIdx = idx;
      scene3d.highlightNode(idx);
      renderConstelacaoTab();
    });
  });

  sheetContent.querySelectorAll('.travel-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.travel);
      const node = state.firedNodes[idx];
      if (node) travelToNode(node);
    });
  });
}

function renderBuscarTab() {
  const results = state.searchQuery ? searchAllCatalog(state.searchQuery) : [];
  const activeRoot = state.path[0] || (state.levelIndex === 0 ? state.selectedCell : BLOCKS[0].cells[13]);

  const listHtml = !state.searchQuery
    ? `<div class="empty-state">Busque qualquer uma das <strong>557 entradas</strong> dos 5 blocos (ex.: <em>Gelo</em>, <em>Vênus</em>, <em>Isa</em>, <em>Kether</em>, <em>Oxum</em>, <em>Asmoday</em>).<br/><br/>Resultados de B2–B5 abrem preservando o contexto atual de <strong>B1: ${escapeHtml(activeRoot ? activeRoot.name : 'Núcleo')}</strong> (que você pode trocar a qualquer momento).</div>`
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

      // Preserva o caminho atual escolhido pelo usuário (incluindo o bloco B1 selecionado se ainda estiver em B1)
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
      state.activeTab = 'bloco';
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
filterToggleBtn.addEventListener('click', () => {
  state.filtersOpen = !state.filtersOpen;
  filterDrawer.classList.toggle('hidden', !state.filtersOpen);
  filterToggleBtn.classList.toggle('active', state.filtersOpen);
});

fireBtn.addEventListener('click', fireOracleNodes);
resetCamBtn.addEventListener('click', () => scene3d.resetCamera());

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

tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    state.activeTab = tab;
    if (tab === 'buscar' || tab === 'constelacao') {
      setSheetExpanded(true);
    }
    renderTabs();
    renderSheetContent();
  });
});

// Inicializa no Bloco 1 (3³ = 27)
loadCurrentLevel();

// Camada de UI do Modo Explorar (navegação fractal B1–B5, filtros, detalhes e busca)

import {
  BLOCKS,
  SUPERCUBE_EDGE,
  SUPERCUBE_VOLUME,
  getCellAt,
  searchAllCatalog,
} from '../data/index.js';
import { INSTANCE_COUNTS, interpretPath } from '../engine/interpreter.js';
import { buildCellDepthReading, buildExternalReferences } from '../engine/depth.js';
import { escapeHtml, renderExternalRefsHtml, renderFourDimensionsHtml } from './utils.js';

function computePartialGlobalCoord(chain) {
  let u = 0.5;
  let v = 0.5;
  let w = 0.5;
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

export function renderBreadcrumb(ctx) {
  const { state, dom, actions } = ctx;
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
  dom.breadcrumbBar.innerHTML = parts.join('');
  dom.breadcrumbBar.querySelectorAll('.crumb-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.lvl);
      if (idx !== state.levelIndex) actions.jumpToLevel(idx);
    });
  });
}

export function renderContextStrip(ctx) {
  const { state, dom } = ctx;
  if (state.mode !== 'explore' || state.levelIndex === 0) {
    dom.contextStrip.classList.add('hidden');
    dom.contextStrip.innerHTML = '';
    return;
  }
  const root = state.path[0];
  const trail = state.path.slice(0, state.levelIndex).map(c => c.shortName).join(' › ');
  const totalInst = INSTANCE_COUNTS[state.levelIndex].toLocaleString('pt-BR');
  dom.contextStrip.classList.remove('hidden');
  dom.contextStrip.innerHTML = `
    <div class="context-left">
      <span class="context-dot" style="background:${root ? root.color : '#a855f7'}"></span>
      <span>Dentro de: <strong>${escapeHtml(trail)}</strong></span>
    </div>
    <span class="context-count">1 / ${totalInst}</span>
  `;
}

export function renderFilters(ctx) {
  const { state, dom, actions } = ctx;
  const block = BLOCKS[state.levelIndex];
  const floorChips = [
    `<button class="chip ${state.activeFloor === null ? 'selected' : ''}" data-floor="all">Todos (${block.size})</button>`,
  ];
  for (let y = block.size - 1; y >= 0; y--) {
    floorChips.push(
      `<button class="chip ${state.activeFloor === y ? 'selected' : ''}" data-floor="${y}">${escapeHtml(block.floorNames[y] || `Andar ${y}`)}</button>`
    );
  }
  dom.floorRow.innerHTML = `<span class="filter-label">Andar</span>${floorChips.join('')}`;
  dom.floorRow.querySelectorAll('.chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeFloor = btn.dataset.floor === 'all' ? null : Number(btn.dataset.floor);
      actions.applyFilters();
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
  dom.catRow.innerHTML = `<span class="filter-label">Grupo</span>${catChips.join('')}`;
  dom.catRow.querySelectorAll('.chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeCategory = btn.dataset.cat === 'all' ? null : btn.dataset.cat;
      actions.applyFilters();
    });
  });
}

export function renderBlocoTab(ctx) {
  const { state, dom, actions } = ctx;
  const block = BLOCKS[state.levelIndex];
  const cell = state.selectedCell;
  if (!cell) {
    dom.sheetContent.innerHTML = `<div class="empty-state">Toque em qualquer cubo na tela 3D para inspecionar suas atribuições.</div>`;
    return;
  }

  const parents = state.path.slice(0, state.levelIndex);
  const chain = [...parents, cell];
  const interp = interpretPath(chain);
  const nextBlock = BLOCKS[state.levelIndex + 1];
  const enterHtml = nextBlock
    ? `<button class="enter-btn" id="enter-block-btn">Entrar (${nextBlock.size}³) →</button>`
    : `<span class="enter-btn leaf">Célula Indivisível</span>`;

  const gCoord = computePartialGlobalCoord(chain);
  const pure = interp.pureSign;
  const chem = interp.chemistry;
  const ang = interp.angularPolarity;
  const depthReading = buildCellDepthReading(cell, block.level, interp);
  const extLinks = buildExternalReferences(cell, block.level);

  const provHtml = block.provisional
    ? `<div class="provisional-note"><strong>Camada em validação funcional:</strong> Bloco 4 (5³ = 125) combina Enoquiano (55) + Runas/Yggdrasil (34) + Baralho Cigano (36).</div>`
    : '';

  const stackHtml = interp.stack
    .map((item, idx) => {
      const isCur = idx === interp.stack.length - 1;
      const aspBadge = item.aspect
        ? ` · <span style="color:${item.aspect.color};font-weight:700">${item.aspect.symbol} ${item.aspect.angle}° ${escapeHtml(item.aspect.name)}</span>`
        : '';
      const opBadge = item.interaction
        ? `<span class="op-pill" style="color:${item.interaction.color};border-color:${item.interaction.color}55">${item.interaction.symbol} ${escapeHtml(item.interaction.shortLabel)}</span>`
        : '';
      return `<div class="stack-row ${isCur ? 'current' : ''}">
        <div class="stack-top">
          <span>B${item.level} · ${escapeHtml(item.cell.name)} ${opBadge}</span>
          <span style="color:#94a3b8;font-size:10px">${escapeHtml(item.profile.elementLabel)} · ${escapeHtml(item.profile.triaShort)}${aspBadge}</span>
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

  dom.sheetContent.innerHTML = `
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
      ${renderExternalRefsHtml(extLinks, pure.name)}
    </div>

    <div class="section-card">
      <div class="section-head">
        <span class="section-title">${state.levelIndex === 0 ? 'Campo Gerado por Este Clima-Raiz' : 'Camadas Sobrepostas & Aspectos 3D'}</span>
        <span class="chem-badge" style="background:${state.levelIndex === 0 ? chem.badgeColor : ang.polarityColor}">${escapeHtml(state.levelIndex === 0 ? chem.badge : ang.polarityLabel)}</span>
      </div>
      <p class="section-body" style="margin-bottom:6px">${escapeHtml(interp.layeredNarrative)}</p>
      ${state.levelIndex > 0 ? `<p class="section-body" style="color:#cbd5e1;font-size:12px;margin-bottom:5px">${escapeHtml(ang.summary)}</p>` : ''}
      <p class="section-body" style="color:#94a3b8;font-size:11.5px">${escapeHtml(chem.summary)}</p>
      ${interp.specialNuance ? `<div class="nuance-box"><strong>Sobreposição Destacada:</strong> ${escapeHtml(interp.specialNuance)}</div>` : ''}
    </div>

    ${renderFourDimensionsHtml(
      depthReading,
      state.levelIndex === 0 ? `Leitura Profunda · ${pure.name}` : `Leitura Profunda da Face Herdada · ${pure.name}`,
      true
    )}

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
      <div class="section-head">
        <span class="section-title">Pilha de Camadas & Interações Verticais (${chain.length}/5)</span>
        ${state.levelIndex > 0 && interp.verticalInteraction ? `<span class="chem-badge" style="background:${interp.verticalInteraction.color}">${interp.verticalInteraction.symbol} ${escapeHtml(interp.verticalInteraction.label)}</span>` : ''}
      </div>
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
  if (enterBtn) enterBtn.addEventListener('click', actions.enterSelectedBlock);

  const rootSwitcher = document.getElementById('root-switcher');
  if (rootSwitcher) {
    rootSwitcher.addEventListener('change', (e) => {
      const newRoot = BLOCKS[0].cells.find(c => c.id === e.target.value);
      if (!newRoot) return;
      state.path[0] = newRoot;
      actions.loadCurrentLevel({ focusCell: state.selectedCell, keepCamera: true });
    });
  }
}

function bindSearchClicks(ctx, results) {
  const { state, dom, actions } = ctx;
  dom.sheetContent.querySelectorAll('.search-result').forEach((el) => {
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
      actions.setSheetExpanded(true);
      actions.loadCurrentLevel({ focusCell: r.cell });
    });
  });
}

function renderSearchItemsHtml(results) {
  return results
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
}

function updateSearchResultsOnly(ctx) {
  const { state } = ctx;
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
  listEl.innerHTML = renderSearchItemsHtml(results);
  bindSearchClicks(ctx, results);
}

export function renderBuscarTab(ctx) {
  const { state, dom } = ctx;
  const results = state.searchQuery ? searchAllCatalog(state.searchQuery) : [];
  const activeRoot = state.path[0] || (state.levelIndex === 0 ? state.selectedCell : BLOCKS[0].cells[13]);

  const listHtml = !state.searchQuery
    ? `<div class="empty-state">Busque qualquer uma das <strong>557 entradas</strong> dos 5 blocos (ex.: <em>Gelo</em>, <em>Vênus</em>, <em>Isa</em>, <em>Kether</em>, <em>Oxum</em>, <em>Asmoday</em>).<br/><br/>Resultados de B2–B5 abrem preservando o contexto atual de <strong>B1: ${escapeHtml(activeRoot ? activeRoot.name : 'Núcleo')}</strong>.</div>`
    : results.length === 0
      ? `<div class="empty-state">Nenhuma entrada encontrada para "${escapeHtml(state.searchQuery)}".</div>`
      : renderSearchItemsHtml(results);

  dom.sheetContent.innerHTML = `
    <input type="search" class="search-input" id="catalog-search" placeholder="Buscar nas 557 atribuições..." value="${escapeHtml(state.searchQuery)}" />
    <div id="search-list">${listHtml}</div>
  `;

  const input = document.getElementById('catalog-search');
  input.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    updateSearchResultsOnly(ctx);
  });
  bindSearchClicks(ctx, results);
}

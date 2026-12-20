// Tela cheia do Dicionário do Oráculo 3D:
// 1) Células Isoladas (catálogo completo das 557 definições puras com filtros e ficha detalhada)
// 2) Faces Herdadas (mostra automaticamente como qualquer célula muda de face conforme o caminho B1 -> B5 e o ângulo 3D)

import { BLOCKS, getCellAt, searchAllCatalog } from '../data/index.js';
import { ASPECT_DEFS, classifyAngleAspect } from '../engine/aspects.js';
import { getSemanticProfile } from '../engine/semantics.js';
import { interpretPath } from '../engine/interpreter.js';
import { FACE_META, INTERACTION_OPS, evaluatePairInteraction } from '../engine/interactions.js';
import { buildCellDepthReading, buildExternalReferences } from '../engine/depth.js';
import { escapeHtml, renderExternalRefsHtml, renderFourDimensionsHtml } from './utils.js';

const INTERACTION_PRESETS = [
  { label: 'Saturno × Marte', a: 'b2_1_2_2', b: 'b2_1_1_1', angle: 'quadratura' },
  { label: 'Vênus × Plutão', a: 'b2_2_1_2', b: 'b2_0_2_1', angle: 'quincuncio' },
  { label: 'Sol × Júpiter', a: 'b2_2_1_1', b: 'b2_1_2_1', angle: 'trigono' },
  { label: 'Oxum × Ogum', a: 'b5_panteoafrobrasileiro_7', b: 'b5_panteoafrobrasileiro_3', angle: 'sextil' },
];

const INTERACTION_ANGLE_OPTIONS = [
  { id: 'none', label: 'Sem ângulo fixo (Signo × Signo puro)', deg: null },
  { id: 'conjuncao', label: '☌ 0° Conjunção (Fusão / Saturação)', deg: 0 },
  { id: 'sextil', label: '⚹ 60° Sextil (Via Aberta / Mediação)', deg: 60 },
  { id: 'quadratura', label: '□ 90° Quadratura (Atrito / Prova)', deg: 90 },
  { id: 'trigono', label: '△ 120° Trígono (Fluxo / Ressonância)', deg: 120 },
  { id: 'quincuncio', label: '⚻ 150° Quincúncio (Desvio / Ajuste)', deg: 150 },
  { id: 'oposicao', label: '☍ 180° Oposição (Polarização / Freio)', deg: 180 },
];

const INTERACTION_FACE_OPTIONS = [
  { id: 'none', label: 'Sem face fixa (Neutro)' },
  { id: '+Y', label: 'Face +Y Topo (Enxofre) ↔ -Y Base (Sal)' },
  { id: '-Y', label: 'Face -Y Base (Sal) ↔ +Y Topo (Enxofre)' },
  { id: '+X', label: 'Face +X Leste (Ar) ↔ -X Oeste (Forja)' },
  { id: '-X', label: 'Face -X Oeste (Forja) ↔ +X Leste (Ar)' },
  { id: '+Z', label: 'Face +Z Sul (Água) ↔ -Z Norte (Fogo)' },
  { id: '-Z', label: 'Face -Z Norte (Fogo) ↔ +Z Sul (Água)' },
];

// 6 terrenos-raiz arquetípicos de B1 para a galeria automática de faces herdadas
const SHOWCASE_ROOTS = [
  { coord: [0, 2, 0], label: 'Fogo·Enxofre (Ignição)' },
  { coord: [2, 1, 0], label: 'Ar·Mercúrio (Vento / Lucidez)' },
  { coord: [2, 1, 2], label: 'Água·Mercúrio (Maré / Vínculo)' },
  { coord: [0, 0, 2], label: 'Terra·Sal (Compressão / Forma)' },
  { coord: [1, 0, 2], label: 'Gelo/Lama·Sal (Preservação)' },
  { coord: [1, 1, 1], label: 'Núcleo·Éter (Amplificação Pura)' },
];

// Vetores sintéticos para simular o ângulo de entrada da célula em relação à camada superior
const ANGLE_PRESETS = [
  { id: 'auto', label: 'Geometria Natural da Célula', vec: null },
  { id: 'conjuncao', label: '☌ 0° Conjunção (Exaltação Direta)', vec: { x: 1, y: 0, z: 0 } },
  { id: 'sextil', label: '⚹ 60° Sextil (Via Aberta)', vec: { x: 0.5, y: 0.866, z: 0 } },
  { id: 'quadratura', label: '□ 90° Quadratura (Atrito / Prova)', vec: { x: 0, y: 1, z: 0 } },
  { id: 'trigono', label: '△ 120° Trígono (Fluxo Puro)', vec: { x: -0.5, y: 0.866, z: 0 } },
  { id: 'oposicao', label: '☍ 180° Oposição (Detrimento / Sombra)', vec: { x: -1, y: 0, z: 0 } },
];

function findCellWithLevel(cellId) {
  for (let i = 0; i < BLOCKS.length; i++) {
    const found = BLOCKS[i].cells.find(c => c.id === cellId);
    if (found) return { cell: found, levelIndex: i };
  }
  // Fallback: Astaroth (ótimo exemplo de múltiplas faces!) ou primeira célula de B5
  const fallback = BLOCKS[4].cells.find(c => c.id === 'b5_goetia_29') || BLOCKS[4].cells[0];
  return { cell: fallback, levelIndex: 4 };
}

function buildChainForCell(targetCell, levelIndex, rootCell, b2Cell, b3Cell, b4Cell) {
  if (levelIndex === 0) return [targetCell];
  const chain = [rootCell];
  for (let i = 1; i < levelIndex; i++) {
    if (i === 1 && b2Cell) chain.push(b2Cell);
    else if (i === 2 && b3Cell) chain.push(b3Cell);
    else if (i === 3 && b4Cell) chain.push(b4Cell);
    else chain.push(BLOCKS[i].cells[0]);
  }
  chain.push(targetCell);
  return chain;
}

function buildSyntheticVecs(chainLength, anglePresetId) {
  if (!anglePresetId || anglePresetId === 'auto') return null;
  const preset = ANGLE_PRESETS.find(p => p.id === anglePresetId);
  if (!preset || !preset.vec) return null;
  const baseVec = { x: 1, y: 0, z: 0 };
  const vecs = [];
  for (let i = 0; i < chainLength; i++) {
    vecs.push(i === chainLength - 1 ? preset.vec : baseVec);
  }
  return vecs;
}

function getFilteredCells(dictState) {
  const q = (dictState.query || '').trim();
  if (q) {
    const found = searchAllCatalog(q);
    return dictState.blockFilter === 'all'
      ? found
      : found.filter(r => r.levelIndex === Number(dictState.blockFilter));
  }

  const out = [];
  BLOCKS.forEach((block, levelIndex) => {
    if (dictState.blockFilter !== 'all' && levelIndex !== Number(dictState.blockFilter)) return;
    for (const cell of block.cells) {
      out.push({ levelIndex, level: block.level, blockTitle: block.shortTitle, cell });
    }
  });
  return out;
}

function renderIsolatedTab(dictState) {
  const blockBtns = [
    ['all', 'Todos (557)'],
    ['0', 'B1 (27)'],
    ['1', 'B2 (64)'],
    ['2', 'B3 (125)'],
    ['3', 'B4 (125)'],
    ['4', 'B5 (216)'],
  ]
    .map(
      ([val, label]) =>
        `<button class="chip ${String(dictState.blockFilter) === val ? 'selected' : ''}" data-dblock="${val}">${label}</button>`
    )
    .join('');

  const items = getFilteredCells(dictState);
  const { cell: selCell, levelIndex: selLvl } = findCellWithLevel(dictState.selectedCellId);
  const selBlock = BLOCKS[selLvl];
  const prof = getSemanticProfile(selCell, selLvl + 1);
  const pureDepth = buildCellDepthReading(selCell, selLvl + 1, null);
  const extLinks = buildExternalReferences(selCell, selLvl + 1);

  const listHtml =
    items.length === 0
      ? `<div class="empty-state">Nenhuma célula encontrada para "${escapeHtml(dictState.query)}".</div>`
      : items
          .slice(0, 80)
          .map(
            (r) => `<button class="dict-item ${r.cell.id === selCell.id ? 'selected' : ''}" data-dcell="${r.cell.id}">
              <span class="cell-swatch" style="background:${r.cell.color}"></span>
              <span class="dict-item-main">
                <span class="dict-item-name">${escapeHtml(r.cell.name)}</span>
                <span class="dict-item-sub">B${r.level} · ${escapeHtml(r.cell.category)}</span>
              </span>
            </button>`
          )
          .join('');

  const truncatedNote =
    items.length > 80
      ? `<div style="font-size:11px;color:#94a3b8;text-align:center;padding:6px">Exibindo 80 de ${items.length} células — refine na busca ou filtre por bloco.</div>`
      : '';

  return `
    <div class="guide-card">
      <div class="section-head" style="margin-bottom:8px">
        <span class="section-title">Ficha da Célula Isolada (Signo Puro)</span>
        <span class="tag" style="padding:2px 8px;font-size:10px">B${selBlock.level} · ${escapeHtml(selCell.category)}</span>
      </div>
      <div class="cell-header" style="margin-bottom:8px">
        <div class="cell-title-wrap">
          <div class="cell-kicker">
            <span class="cell-swatch" style="background:${selCell.color}"></span>
            <span>${escapeHtml(selCell.subgroup || selCell.floorName)}</span>
          </div>
          <div class="cell-title">${escapeHtml(selCell.name)}</div>
        </div>
        <button class="enter-btn" id="dict-open-faces-btn">Ver Faces Herdadas →</button>
      </div>
      <p class="section-body" style="margin-bottom:10px">${escapeHtml(selCell.description)}</p>

      <div class="meta-grid" style="margin-bottom:10px">
        <div class="meta-box"><div class="meta-k">Elemento Simbólico</div><div class="meta-v">${escapeHtml(prof.elementLabel)}</div></div>
        <div class="meta-box"><div class="meta-k">Regime (Tria Prima)</div><div class="meta-v">${escapeHtml(prof.triaShort)}</div></div>
        <div class="meta-box"><div class="meta-k">Domínio Funcional</div><div class="meta-v">${escapeHtml(prof.domainLabel)}</div></div>
        <div class="meta-box"><div class="meta-k">Posição em B${selBlock.level} (${selBlock.size}³)</div><div class="meta-v">X:${selCell.x} · Y:${selCell.y} · Z:${selCell.z}</div></div>
      </div>

      <div class="poss-list">
        <div class="poss-item flow"><span class="poss-label">Expressão Pura em Fluxo / Exaltação</span>${escapeHtml(prof.flow)}</div>
        <div class="poss-item tension"><span class="poss-label">Expressão Pura sob Saturação / Detrimento</span>${escapeHtml(prof.tension)}</div>
        <div class="poss-item action"><span class="poss-label">Pergunta-Chave da Célula</span>${escapeHtml(prof.question)}</div>
      </div>

      ${renderFourDimensionsHtml(pureDepth, `Estudo Aprofundado do Signo Puro · ${selCell.name}`, true)}
      ${renderExternalRefsHtml(extLinks, selCell.name)}
    </div>

    <div class="guide-card">
      <input type="search" class="search-input" id="dict-search-input" placeholder="Buscar entre as 557 células (ex.: Astaroth, Vehuiah, 3 de Espadas, Oxum, Isa)..." value="${escapeHtml(dictState.query || '')}" />
      <div class="filter-row" style="margin-bottom:8px">${blockBtns}</div>
      <div class="dict-grid">${listHtml}</div>
      ${truncatedNote}
    </div>
  `;
}

function renderInheritedFacesTab(dictState) {
  const { cell: selCell, levelIndex: selLvl } = findCellWithLevel(dictState.selectedCellId);
  const selBlock = BLOCKS[selLvl];
  const rootCell = BLOCKS[0].cells.find(c => c.id === dictState.rootId) || getCellAt(0, 0, 2, 0);
  const b2Cell = BLOCKS[1].cells.find(c => c.id === dictState.b2Id) || BLOCKS[1].cells[0];
  const b3Cell = BLOCKS[2].cells.find(c => c.id === dictState.b3Id) || BLOCKS[2].cells[0];
  const b4Cell = BLOCKS[3].cells.find(c => c.id === dictState.b4Id) || BLOCKS[3].cells[0];

  const chain = buildChainForCell(selCell, selLvl, rootCell, b2Cell, b3Cell, b4Cell);
  const vecs = buildSyntheticVecs(chain.length, dictState.anglePreset);
  const interp = interpretPath(chain, null, vecs);
  const chem = interp.chemistry;
  const ang = interp.angularPolarity;
  const faceDepth = buildCellDepthReading(selCell, selLvl + 1, interp);
  const extLinks = buildExternalReferences(selCell, selLvl + 1);

  const rootOptions = BLOCKS[0].cells
    .map(c => `<option value="${c.id}" ${c.id === rootCell.id ? 'selected' : ''}>B1: ${escapeHtml(c.name)}</option>`)
    .join('');

  const b2Options = BLOCKS[1].cells
    .map(c => `<option value="${c.id}" ${c.id === b2Cell.id ? 'selected' : ''}>B2: ${escapeHtml(c.name)} (${escapeHtml(c.category)})</option>`)
    .join('');

  const b3Options = BLOCKS[2].cells
    .map(c => `<option value="${c.id}" ${c.id === b3Cell.id ? 'selected' : ''}>B3: ${escapeHtml(c.name)} (${escapeHtml(c.category)})</option>`)
    .join('');

  const b4Options = BLOCKS[3].cells
    .map(c => `<option value="${c.id}" ${c.id === b4Cell.id ? 'selected' : ''}>B4: ${escapeHtml(c.name)} (${escapeHtml(c.category)})</option>`)
    .join('');

  const angleOptions = ANGLE_PRESETS
    .map(p => `<option value="${p.id}" ${p.id === dictState.anglePreset ? 'selected' : ''}>${escapeHtml(p.label)}</option>`)
    .join('');

  // Galeria automática de 6 faces herdadas sob diferentes terrenos de B1
  const facesGalleryHtml =
    selLvl === 0
      ? `<div class="guide-note">Esta célula já é um <strong>Clima-Raiz (B1)</strong> — ela não herda camadas acima, mas define a atmosfera para todos os 216.000.000 de subcubos internos. Escolha uma célula de <strong>B2, B3, B4 ou B5</strong> na aba <em>Células Isoladas</em> para ver suas múltiplas faces herdadas.</div>`
      : `<div class="faces-grid">
          ${SHOWCASE_ROOTS.map(({ coord, label }) => {
            const rCell = getCellAt(0, coord[0], coord[1], coord[2]);
            const sampleChain = buildChainForCell(selCell, selLvl, rCell, b2Cell, b3Cell, b4Cell);
            const sampleInterp = interpretPath(sampleChain, null, vecs);
            return `<div class="face-card" style="border-top:3px solid ${rCell.color}">
              <div class="face-card-head">
                <span class="face-root">${escapeHtml(label)}</span>
                <span class="chem-badge" style="background:${sampleInterp.chemistry.badgeColor}">${escapeHtml(sampleInterp.chemistry.badge.split(' / ')[0])}</span>
              </div>
              <div class="face-pol" style="color:${sampleInterp.angularPolarity.polarityColor}">
                ${escapeHtml(sampleInterp.angularPolarity.polarityLabel)}
              </div>
              <p class="face-text">${escapeHtml(sampleInterp.specialNuance || sampleInterp.possibilities.flow)}</p>
              <p class="face-shadow"><strong>Em excesso:</strong> ${escapeHtml(sampleInterp.possibilities.tension)}</p>
            </div>`;
          }).join('')}
        </div>`;

  return `
    <div class="guide-card">
      <div class="section-head" style="margin-bottom:6px">
        <span class="section-title">Laboratório de Faces Herdadas</span>
        <button class="chip" id="dict-pick-another-btn">Trocar Célula (B${selBlock.level})</button>
      </div>
      <div class="cell-header" style="margin-bottom:8px">
        <div class="cell-title-wrap">
          <div class="cell-kicker">
            <span class="cell-swatch" style="background:${selCell.color}"></span>
            <span>Signo-alvo: B${selBlock.level} · ${escapeHtml(selCell.category)}</span>
          </div>
          <div class="cell-title">${escapeHtml(selCell.name)}</div>
        </div>
        <span class="chem-badge" style="background:${ang.polarityColor}">${escapeHtml(ang.polarityLabel)}</span>
      </div>

      ${selLvl > 0 ? `
        <div class="dict-controls">
          <label class="dict-field">
            <span>Clima-Raiz (B1)</span>
            <select class="context-select" id="dict-root-select">${rootOptions}</select>
          </label>
          ${selLvl >= 2 ? `
            <label class="dict-field">
              <span>Motor Intermediário (B2)</span>
              <select class="context-select" id="dict-b2-select">${b2Options}</select>
            </label>` : ''}
          ${selLvl >= 3 ? `
            <label class="dict-field">
              <span>Arquétipo Hermético (B3)</span>
              <select class="context-select" id="dict-b3-select">${b3Options}</select>
            </label>` : ''}
          ${selLvl >= 4 ? `
            <label class="dict-field">
              <span>Lente Oracular (B4)</span>
              <select class="context-select" id="dict-b4-select">${b4Options}</select>
            </label>` : ''}
          <label class="dict-field">
            <span>Aspecto Angular 3D na Entrada</span>
            <select class="context-select" id="dict-angle-select">${angleOptions}</select>
          </label>
        </div>
      ` : ''}

      <div class="section-card" style="margin-top:10px;margin-bottom:0">
        <div class="section-head">
          <span class="section-title">Face Manifestada neste Caminho</span>
          <span class="chem-badge" style="background:${chem.badgeColor}">${escapeHtml(chem.badge.split(' / ')[0])}</span>
        </div>
        <p class="section-body" style="margin-bottom:6px">${escapeHtml(interp.layeredNarrative)}</p>
        <p class="section-body" style="color:#cbd5e1;font-size:12px;margin-bottom:6px">${escapeHtml(ang.summary)}</p>
        ${interp.specialNuance ? `<div class="nuance-box"><strong>Sobreposição Destacada:</strong> ${escapeHtml(interp.specialNuance)}</div>` : ''}
        ${selLvl > 0 ? `
          <div class="stack-card" style="margin-top:8px">
            ${interp.stack.map((item) => {
              const opBadge = item.interaction
                ? `<span class="op-pill" style="color:${item.interaction.color};border-color:${item.interaction.color}55">${item.interaction.symbol} ${escapeHtml(item.interaction.shortLabel)}</span>`
                : '';
              return `<div class="stack-row">
                <div class="stack-top">
                  <span>B${item.level} · ${escapeHtml(item.cell.name)} ${opBadge}</span>
                  <span style="color:#94a3b8;font-size:10px">${escapeHtml(item.profile.elementLabel)} · ${escapeHtml(item.profile.triaShort)}</span>
                </div>
                <div class="stack-effect">${escapeHtml(item.effect)}</div>
              </div>`;
            }).join('')}
          </div>
        ` : ''}
        <div class="poss-list" style="margin-top:8px">
          <div class="poss-item flow"><span class="poss-label">Em Fluxo</span>${escapeHtml(interp.possibilities.flow)}</div>
          <div class="poss-item tension"><span class="poss-label">Em Detrimento / Sombra</span>${escapeHtml(interp.possibilities.tension)}</div>
          <div class="poss-item action"><span class="poss-label">Chave Prática</span>${escapeHtml(interp.possibilities.action)}</div>
        </div>
        ${renderFourDimensionsHtml(faceDepth, `Leitura Profunda desta Face Herdada · ${selCell.name}`, true)}
        ${renderExternalRefsHtml(extLinks, selCell.name)}
      </div>
    </div>

    <div class="guide-card">
      <h3>6 Faces Arquetípicas de "${escapeHtml(selCell.name)}" em Terrenos Distintos</h3>
      <p>Veja como a mesma célula muda de comportamento conforme o <strong>Clima-Raiz (B1)</strong> onde ela é encontrada:</p>
      ${facesGalleryHtml}
    </div>
  `;
}

function buildAllCellsOptGroups(selectedId) {
  return BLOCKS.map((block) => {
    const opts = block.cells
      .map(
        (c) =>
          `<option value="${c.id}" ${c.id === selectedId ? 'selected' : ''}>B${block.level} · ${escapeHtml(c.name)} (${escapeHtml(c.category)})</option>`
      )
      .join('');
    return `<optgroup label="Bloco ${block.level} · ${escapeHtml(block.shortTitle)} (${block.cells.length})">${opts}</optgroup>`;
  }).join('');
}

function renderDirectedCard(title, actorName, targetName, dir) {
  const opOrder = ['potencializa', 'restringe', 'equilibra', 'modifica'];
  const maxScore = Math.max(2.5, ...Object.values(dir.scores));
  const barsHtml = opOrder
    .map((key) => {
      const meta = INTERACTION_OPS[key];
      const val = dir.scores[key] || 0;
      const pct = Math.min(100, Math.round((val / maxScore) * 100));
      return `<div class="score-bar-row">
        <span class="score-bar-lbl" style="color:${meta.color}">${meta.symbol} ${meta.shortLabel}</span>
        <div class="score-bar-track"><div class="score-bar-fill" style="width:${pct}%;background:${meta.color}"></div></div>
        <span class="score-bar-val">${val.toFixed(1)}</span>
      </div>`;
    })
    .join('');

  return `<div class="face-card" style="border-top:3px solid ${dir.color}">
    <div class="face-card-head">
      <span class="face-root">${escapeHtml(title)}</span>
      <span class="chem-badge" style="background:${dir.color}">${dir.symbol} ${escapeHtml(dir.label)}</span>
    </div>
    <p class="face-text" style="margin-top:4px">${escapeHtml(dir.summary)}</p>
    <div class="score-bars">${barsHtml}</div>
  </div>`;
}

function renderInteractionsTab(dictState) {
  const { cell: cellA, levelIndex: lvlA } = findCellWithLevel(dictState.interAId || 'b2_1_2_2');
  const { cell: cellB, levelIndex: lvlB } = findCellWithLevel(dictState.interBId || 'b2_1_1_1');
  const profA = getSemanticProfile(cellA, lvlA + 1);
  const profB = getSemanticProfile(cellB, lvlB + 1);

  const angleDef = INTERACTION_ANGLE_OPTIONS.find(a => a.id === (dictState.interAngle || 'quadratura')) || INTERACTION_ANGLE_OPTIONS[0];
  const aspect = angleDef.deg !== null ? classifyAngleAspect(angleDef.deg) : null;
  const faceA = dictState.interFace && dictState.interFace !== 'none' ? dictState.interFace : null;
  const faceB = faceA ? FACE_META[faceA].opposite : null;

  const pair = evaluatePairInteraction(
    { cell: cellA, level: lvlA + 1 },
    { cell: cellB, level: lvlB + 1 },
    { aspect, faceA, faceB, mode: 'horizontal' }
  );

  const presetBtns = INTERACTION_PRESETS.map(
    (p, idx) => `<button class="chip" data-ipreset="${idx}">${escapeHtml(p.label)}</button>`
  ).join('');

  const angleOpts = INTERACTION_ANGLE_OPTIONS.map(
    (a) => `<option value="${a.id}" ${a.id === angleDef.id ? 'selected' : ''}>${escapeHtml(a.label)}</option>`
  ).join('');

  const faceOpts = INTERACTION_FACE_OPTIONS.map(
    (f) => `<option value="${f.id}" ${f.id === (dictState.interFace || 'none') ? 'selected' : ''}>${escapeHtml(f.label)}</option>`
  ).join('');

  return `
    <div class="guide-card">
      <div class="section-head" style="margin-bottom:6px">
        <span class="section-title">Laboratório de Interações (Signo A × Signo B)</span>
        <button class="chip" id="dict-swap-ab-btn">⇄ Inverter A ↔ B</button>
      </div>
      <p style="margin-bottom:8px">Compare quaisquer dois signos das 557 células para ver quando se <strong>Potencializam (▲)</strong>, <strong>Restringem (■)</strong>, <strong>Equilibram (⚖)</strong> ou <strong>Modificam (◈)</strong> — incluindo relações assimétricas (A→B diferente de B→A).</p>

      <div class="filter-row" style="margin-bottom:10px">
        <span class="filter-label">Exemplos</span>
        ${presetBtns}
      </div>

      <div class="dict-controls">
        <label class="dict-field">
          <span>Signo A (Ator)</span>
          <select class="context-select" id="dict-intera-select">${buildAllCellsOptGroups(cellA.id)}</select>
        </label>
        <label class="dict-field">
          <span>Signo B (Alvo)</span>
          <select class="context-select" id="dict-interb-select">${buildAllCellsOptGroups(cellB.id)}</select>
        </label>
        <label class="dict-field">
          <span>Aspecto Angular 3D</span>
          <select class="context-select" id="dict-interangle-select">${angleOpts}</select>
        </label>
        <label class="dict-field">
          <span>Eixo das 6 Faces (A → B)</span>
          <select class="context-select" id="dict-interface-select">${faceOpts}</select>
        </label>
      </div>

      <div class="meta-grid" style="margin-top:10px">
        <div class="meta-box">
          <div class="meta-k">A · ${escapeHtml(cellA.name)}</div>
          <div class="meta-v">${escapeHtml(profA.elementLabel)} · ${escapeHtml(profA.triaShort)} · ${escapeHtml(profA.domainLabel)}</div>
        </div>
        <div class="meta-box">
          <div class="meta-k">B · ${escapeHtml(cellB.name)}</div>
          <div class="meta-v">${escapeHtml(profB.elementLabel)} · ${escapeHtml(profB.triaShort)} · ${escapeHtml(profB.domainLabel)}</div>
        </div>
      </div>
    </div>

    <div class="guide-card" style="border-left:3px solid ${pair.dominantColor}">
      <div class="section-head" style="margin-bottom:6px">
        <span class="section-title">Síntese do Encontro (${pair.symmetric ? 'Simétrico' : 'Assimétrico'})</span>
        <span class="chem-badge" style="background:${pair.dominantColor}">${pair.dominantSymbol} ${escapeHtml(pair.pairHeadline)}</span>
      </div>
      <p class="section-body" style="margin-bottom:8px">${escapeHtml(pair.pairSummary)}</p>
      ${pair.alchemicalProduct ? `<div class="nuance-box" style="margin-bottom:8px"><strong>3º Estado Alquímico Emergente:</strong> ${escapeHtml(pair.alchemicalProduct)}</div>` : ''}
      ${pair.saturated ? `<div class="provisional-note" style="margin-bottom:8px"><strong>Alerta Não-Moral de Saturação:</strong> a potencialização acumulada sem contrapeso de outra face pode gerar excesso/sombra emergente.</div>` : ''}

      <div class="faces-grid">
        ${renderDirectedCard(`A → B (${cellA.shortName} sobre ${cellB.shortName})`, cellA.shortName, cellB.shortName, pair.aToB)}
        ${renderDirectedCard(`B → A (${cellB.shortName} sobre ${cellA.shortName})`, cellB.shortName, cellA.shortName, pair.bToA)}
      </div>
    </div>
  `;
}

export function renderDictionaryOverlay(overlayEl, dictState, onUpdate, onClose) {
  const bodyHtml =
    dictState.tab === 'isoladas'
      ? renderIsolatedTab(dictState)
      : dictState.tab === 'interacoes'
        ? renderInteractionsTab(dictState)
        : renderInheritedFacesTab(dictState);

  overlayEl.innerHTML = `
    <div class="guide-panel" role="dialog" aria-modal="true" aria-label="Dicionário do Oráculo 3D">
      <header class="guide-header">
        <div>
          <div class="guide-kicker">Enciclopédia da Matriz · 557 Definições</div>
          <h2 class="guide-title">Dicionário, Faces & Interações</h2>
        </div>
        <button class="icon-btn" id="dict-close-btn" aria-label="Fechar dicionário">✕ Fechar</button>
      </header>
      <nav class="guide-tabs">
        <button class="guide-tab ${dictState.tab === 'isoladas' ? 'active' : ''}" data-dtab="isoladas">Células (557)</button>
        <button class="guide-tab ${dictState.tab === 'faces' ? 'active' : ''}" data-dtab="faces">Faces Herdadas</button>
        <button class="guide-tab ${dictState.tab === 'interacoes' ? 'active' : ''}" data-dtab="interacoes">Interações (A×B)</button>
      </nav>
      <div class="guide-body">${bodyHtml}</div>
    </div>
  `;

  overlayEl.querySelector('#dict-close-btn')?.addEventListener('click', onClose);

  overlayEl.querySelectorAll('[data-dtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dictState.tab = btn.dataset.dtab;
      onUpdate();
    });
  });

  // Eventos da aba Células Isoladas
  const searchInput = overlayEl.querySelector('#dict-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      dictState.query = e.target.value;
      const pos = e.target.selectionStart;
      onUpdate();
      const nextInput = overlayEl.querySelector('#dict-search-input');
      if (nextInput) {
        nextInput.focus();
        if (pos !== null) nextInput.setSelectionRange(pos, pos);
      }
    });
  }

  overlayEl.querySelectorAll('[data-dblock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dictState.blockFilter = btn.dataset.dblock;
      onUpdate();
    });
  });

  overlayEl.querySelectorAll('[data-dcell]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dictState.selectedCellId = btn.dataset.dcell;
      onUpdate();
    });
  });

  overlayEl.querySelector('#dict-open-faces-btn')?.addEventListener('click', () => {
    dictState.tab = 'faces';
    onUpdate();
  });

  // Eventos da aba Faces Herdadas
  overlayEl.querySelector('#dict-pick-another-btn')?.addEventListener('click', () => {
    dictState.tab = 'isoladas';
    onUpdate();
  });

  overlayEl.querySelector('#dict-root-select')?.addEventListener('change', (e) => {
    dictState.rootId = e.target.value;
    onUpdate();
  });

  overlayEl.querySelector('#dict-b2-select')?.addEventListener('change', (e) => {
    dictState.b2Id = e.target.value;
    onUpdate();
  });

  overlayEl.querySelector('#dict-b3-select')?.addEventListener('change', (e) => {
    dictState.b3Id = e.target.value;
    onUpdate();
  });

  overlayEl.querySelector('#dict-b4-select')?.addEventListener('change', (e) => {
    dictState.b4Id = e.target.value;
    onUpdate();
  });

  overlayEl.querySelector('#dict-angle-select')?.addEventListener('change', (e) => {
    dictState.anglePreset = e.target.value;
    onUpdate();
  });

  // Eventos da aba Interações (A × B)
  overlayEl.querySelector('#dict-intera-select')?.addEventListener('change', (e) => {
    dictState.interAId = e.target.value;
    onUpdate();
  });
  overlayEl.querySelector('#dict-interb-select')?.addEventListener('change', (e) => {
    dictState.interBId = e.target.value;
    onUpdate();
  });
  overlayEl.querySelector('#dict-interangle-select')?.addEventListener('change', (e) => {
    dictState.interAngle = e.target.value;
    onUpdate();
  });
  overlayEl.querySelector('#dict-interface-select')?.addEventListener('change', (e) => {
    dictState.interFace = e.target.value;
    onUpdate();
  });
  overlayEl.querySelector('#dict-swap-ab-btn')?.addEventListener('click', () => {
    const a = dictState.interAId || 'b2_1_2_2';
    const b = dictState.interBId || 'b2_1_1_1';
    dictState.interAId = b;
    dictState.interBId = a;
    onUpdate();
  });
  overlayEl.querySelectorAll('[data-ipreset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = INTERACTION_PRESETS[Number(btn.dataset.ipreset)];
      if (!preset) return;
      dictState.interAId = preset.a;
      dictState.interBId = preset.b;
      dictState.interAngle = preset.angle;
      onUpdate();
    });
  });
}

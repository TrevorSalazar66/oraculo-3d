// Camada de UI do Modo Tiragem (telemetria ao vivo, 3 marcos temporais e constelações emergentes)

import { NODE_COUNT_OPTIONS } from '../engine/physics.js';
import { buildEmergingConstellations, computeNodeReach } from '../engine/constellation.js';
import { interpretConstellation, interpretPath } from '../engine/interpreter.js';
import { FACE_META, FACE_ORDER, evaluateTemporalArc } from '../engine/interactions.js';
import {
  buildCellDepthReading,
  buildConstellationDepthReading,
  buildExternalReferences,
  buildSynthesisDepthReading,
} from '../engine/depth.js';
import {
  NODE_DOT_COLORS,
  escapeHtml,
  renderExternalRefsHtml,
  renderFourDimensionsHtml,
} from './utils.js';

function getMilestoneForSlot(node, slot) {
  if (slot === 'past') return node.past;
  if (slot === 'present') return node.present;
  if (slot === 'future') return node.future;
  return null;
}

function getBestAvailableResolved(node, castTimeSlot) {
  const chosen = getMilestoneForSlot(node, castTimeSlot);
  if (chosen) return { milestone: chosen, resolved: chosen.resolved, isPending: false };
  return { milestone: null, resolved: node.currentResolved, isPending: true };
}

function buildConstellationSig(graph) {
  if (!graph) return '';
  const groups = graph.constellations.map(c => c.nodes.join(',')).join('|');
  return `${graph.readyCount ?? 0}:${graph.constellations.length}:${graph.edges.length}:${graph.isolated.length}:${groups}`;
}

function buildCastNodeReadingHtml(res, slotTitle, triggerNote) {
  const chain = res.layers.map(l => l.cell);
  const intensities = res.layers.map(l => l.intensity);
  const localVecs = res.layers.map(l => l.localVec);
  const interp = interpretPath(chain, intensities, localVecs);
  const chem = interp.chemistry;
  const ang = interp.angularPolarity;
  const pure = interp.pureSign;

  const layersHtml = res.layers
    .map((l, idx) => {
      const asp = interp.stack[idx]?.aspect;
      const inter = interp.stack[idx]?.interaction;
      const aspBadge = asp
        ? `<span style="font-size:9.5px;color:${asp.color};margin-left:4px;white-space:nowrap" title="${escapeHtml(asp.role)}">${asp.symbol} ${asp.angle}°</span>`
        : '';
      const opBadge = inter
        ? `<span class="op-pill" style="color:${inter.color};border-color:${inter.color}55" title="${escapeHtml(inter.summary)}">${inter.symbol} ${escapeHtml(inter.shortLabel)}</span>`
        : '';
      return `<div class="layer-row">
        <span class="layer-lvl">B${l.level}</span>
        <span class="layer-name">${escapeHtml(l.cell.name)}${aspBadge}${opBadge}</span>
        <span class="layer-pct">${l.intensity}%</span>
        <div class="intensity-track">
          <div class="intensity-fill" style="width:${l.intensity}%;background:${l.cell.color}"></div>
        </div>
      </div>`;
    })
    .join('');

  const leafCell = res.layers[res.layers.length - 1].cell;
  const depthReading = buildCellDepthReading(leafCell, res.layers.length, interp);
  const extLinks = buildExternalReferences(leafCell, res.layers.length);

  return `
    <div class="section-card">
      <div class="section-head">
        <span class="section-title">${escapeHtml(slotTitle)} · 5 Camadas</span>
        <span class="chem-badge" style="background:${ang.polarityColor}">${escapeHtml(ang.polarityLabel)}</span>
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
      ${renderExternalRefsHtml(extLinks, pure.name)}
    </div>

    <div class="section-card">
      <div class="section-head">
        <span class="section-title">Camadas Sobrepostas & Aspectos 3D</span>
        <span class="chem-badge" style="background:${chem.badgeColor}">${escapeHtml(chem.badge.split(' / ')[0])}</span>
      </div>
      <p class="section-body" style="margin-bottom:6px">${escapeHtml(interp.layeredNarrative)}</p>
      <p class="section-body" style="color:#cbd5e1;font-size:12px;margin-bottom:5px">${escapeHtml(ang.summary)}</p>
      <p class="section-body" style="color:#94a3b8;font-size:11.5px">${escapeHtml(chem.summary)}</p>
      ${interp.specialNuance ? `<div class="nuance-box"><strong>Sobreposição Destacada:</strong> ${escapeHtml(interp.specialNuance)}</div>` : ''}
    </div>

    ${renderFourDimensionsHtml(depthReading, `Leitura Aprofundada da Face Herdada · ${pure.name}`, true)}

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
  const arc = evaluateTemporalArc(node);
  const pTxt = node.past
    ? `<strong>Origem (+50%):</strong> ${escapeHtml(node.past.resolved.layers[0].cell.shortName)} › ${escapeHtml(node.past.resolved.layers[4].cell.name)}`
    : '<strong>Origem (+50%):</strong> aguardando...';
  const prTxt = node.present
    ? `<strong>Atual (0%):</strong> ${escapeHtml(node.present.resolved.layers[0].cell.shortName)} › ${escapeHtml(node.present.resolved.layers[4].cell.name)}`
    : '<strong>Atual (0%):</strong> desacelerando...';
  const fTxt = node.future
    ? `<strong>Consequência (${escapeHtml(node.future.triggerLabel)}):</strong> ${escapeHtml(node.future.resolved.layers[0].cell.shortName)} › ${escapeHtml(node.future.resolved.layers[4].cell.name)}`
    : '<strong>Consequência (-50% / Órbita):</strong> em deriva gravitacional...';

  const arcOps = [];
  if (arc.pastToPresent) {
    const it = arc.pastToPresent;
    arcOps.push(`<div class="arc-op-line"><span class="op-pill" style="color:${it.color};border-color:${it.color}55">${it.symbol} Origem ${escapeHtml(it.verb)} Atual</span> ${escapeHtml(it.summary)}</div>`);
  }
  if (arc.presentToFuture) {
    const it = arc.presentToFuture;
    arcOps.push(`<div class="arc-op-line"><span class="op-pill" style="color:${it.color};border-color:${it.color}55">${it.symbol} Atual ${escapeHtml(it.verb)} Futuro</span> ${escapeHtml(it.summary)}</div>`);
  }

  return `<div class="temporal-arc">
    ${pTxt}<br/>
    ${prTxt}<br/>
    ${fTxt}
    ${arcOps.length > 0 ? `<div class="arc-op-box">${arcOps.join('')}</div>` : ''}
  </div>`;
}

function buildNodeSixFacesCard(field) {
  if (!field) return '';
  const slotsHtml = FACE_ORDER.map((faceId) => {
    const link = field.faceSlots[faceId];
    const fMeta = FACE_META[faceId];
    if (!link) {
      return `<div class="face-slot empty">
        <span class="face-slot-id">${faceId}</span>
        <span class="face-slot-free">Face livre</span>
      </div>`;
    }
    const inc = link.incoming;
    const out = link.outgoing;
    return `<button class="face-slot occupied" data-jumpface="${link.neighborIndex}" style="border-color:${inc ? inc.color : '#38bdf8'}66">
      <div class="face-slot-top">
        <span class="face-slot-id">${faceId}</span>
        <span class="face-slot-nb">N#${link.neighborIndex + 1}</span>
      </div>
      <div class="face-slot-name">${escapeHtml(link.neighborName)}</div>
      ${inc ? `<div class="face-slot-op" style="color:${inc.color}">${inc.symbol} ${escapeHtml(inc.shortLabel)} este</div>` : ''}
      ${out ? `<div class="face-slot-out" style="color:#94a3b8">↪ ${out.symbol} ${escapeHtml(out.verb)} N#${link.neighborIndex + 1}</div>` : ''}
    </button>`;
  }).join('');

  const axialHtml = field.axialPatterns.length > 0
    ? `<div class="axial-alerts">
        ${field.axialPatterns.map(a => `<div class="axial-alert axial-${a.kind}"><strong>${escapeHtml(a.label)}:</strong> ${escapeHtml(a.detail)}</div>`).join('')}
      </div>`
    : '';

  return `
    <div class="section-card" style="border-left:3px solid ${field.netState.color}">
      <div class="section-head">
        <span class="section-title">Campo das 6 Faces (${field.occupiedCount}/6 ocupadas)</span>
        <span class="chem-badge" style="background:${field.netState.color}">${escapeHtml(field.netState.label)}</span>
      </div>
      <div style="font-size:11px;color:#93c5fd;margin-bottom:6px">
        <strong>${escapeHtml(field.role)}</strong> · Recebe: ${field.countsIn.potencializa}▲ · ${field.countsIn.restringe}■ · ${field.countsIn.equilibra}⚖ · ${field.countsIn.modifica}◈
      </div>
      <p class="section-body" style="font-size:11.5px;margin-bottom:8px">${escapeHtml(field.netState.summary)}</p>
      <div class="six-faces-grid">${slotsHtml}</div>
      ${axialHtml}
    </div>
  `;
}

export function updateCastLiveUI(ctx) {
  const { state, dom, actions } = ctx;
  if (!state.castSim) return;

  // Atualiza contador da aba de Constelações sem recriar os botões
  const constTabBtn = dom.sheetTabs.querySelector('[data-tab="constelacao"]');
  if (constTabBtn && state.lastConstellationGraph) {
    constTabBtn.textContent = `Constelações (${state.lastConstellationGraph.constellations.length})`;
  }

  // Na aba Síntese, evita re-render a cada tick para não interromper digitação no campo de pergunta
  if (state.castTab === 'sintese') {
    return;
  }

  // Se o usuário está na aba de Constelações, só re-renderiza quando a topologia do marco mudar (preservando scroll)
  if (state.castTab === 'constelacao') {
    if (state.lastConstellationGraph) {
      const sig = buildConstellationSig(state.lastConstellationGraph);
      if (dom.sheetContent.dataset.constSig !== sig) {
        const prevScroll = dom.sheetContent.scrollTop;
        renderCastConstellationTab(ctx);
        dom.sheetContent.scrollTop = prevScroll;
      }
    }
    return;
  }

  const node = state.castSim.nodes[state.selectedCastNodeIdx] || state.castSim.nodes[0];
  if (!node) return;

  const elPhase = document.getElementById('live-phase');
  if (!elPhase) {
    actions.renderSheetContent();
    return;
  }

  // Re-render completo automático quando um novo marco temporal (Passado/Presente/Futuro) acabou de ser alcançado
  const milestoneSig = `${Boolean(node.past)}_${Boolean(node.present)}_${Boolean(node.future)}`;
  if (dom.sheetContent.dataset.milestoneSig !== milestoneSig) {
    dom.sheetContent.dataset.milestoneSig = milestoneSig;
    actions.renderSheetContent();
    return;
  }

  const elForcePct = document.getElementById('live-force-pct');
  const elSpeed = document.getElementById('live-speed');
  const elRad = document.getElementById('live-radius');
  const elDens = document.getElementById('live-density');
  const elFace = document.getElementById('live-face');
  const elCoord = document.getElementById('live-coord');
  const elBrief = document.getElementById('live-brief-address');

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

  const { resolved } = getBestAvailableResolved(node, state.castTimeSlot);
  if (elCoord) elCoord.textContent = `(${resolved.globalCoord.x}, ${resolved.globalCoord.y}, ${resolved.globalCoord.z})`;
  if (elBrief) {
    elBrief.textContent = `${resolved.layers[0].cell.shortName} › ${resolved.layers[4].cell.name}`;
  }
}

export function renderCastNodeTab(ctx) {
  const { state, dom, scene3d, actions } = ctx;
  if (!state.castSim) {
    dom.sheetContent.innerHTML = `<div class="empty-state">Toque em <strong>✦ Lançar</strong> para disparar os nodos do Núcleo Gravitacional.</div>`;
    return;
  }

  const sim = state.castSim;
  const node = sim.nodes[state.selectedCastNodeIdx] || sim.nodes[0];
  dom.sheetContent.dataset.milestoneSig = `${Boolean(node.past)}_${Boolean(node.present)}_${Boolean(node.future)}`;

  const { resolved, isPending } = getBestAvailableResolved(node, state.castTimeSlot);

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
  const nodeField = graph && graph.nodeFields ? graph.nodeFields[node.index] : null;
  const groupIdx = graph ? graph.nodeGroupMap[node.index] : -1;
  const groupLabel =
    groupIdx >= 0 && graph && graph.constellations[groupIdx]
      ? `Constelação #${graph.constellations[groupIdx].id} (${graph.constellations[groupIdx].nodes.length} nodos · ${nodeField ? `${nodeField.occupiedCount}/6 faces` : ''})`
      : 'Estrela Isolada (0/6 faces)';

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

  dom.sheetContent.innerHTML = `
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
        <div class="tel-k">Dist. (Núcleo G=${sim.gravity})</div>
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
        <div class="tel-k">Alcance · Faces</div>
        <div class="tel-v">R ${nodeReach.radius} · ${nodeField ? nodeField.occupiedCount : 0}/6 faces</div>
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

    ${buildNodeSixFacesCard(nodeField)}

    <div id="live-reading-container">
      ${buildCastNodeReadingHtml(resolved, isPending ? `${slotMeta.title} (ao vivo)` : slotMeta.title, slotMeta.note)}
    </div>

    <div class="section-card">
      <div class="section-head"><span class="section-title">Quantidade de Nodos (Múltiplos de 3: 6 a 30)</span></div>
      <div class="node-controls" style="margin-bottom:0">${countChips}</div>
    </div>
  `;

  dom.sheetContent.querySelectorAll('[data-cnode], [data-jumpface]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedCastNodeIdx = Number(btn.dataset.cnode ?? btn.dataset.jumpface);
      scene3d.highlightCastNode(state.selectedCastNodeIdx);
      renderCastNodeTab(ctx);
    });
  });

  dom.sheetContent.querySelectorAll('[data-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slot = btn.dataset.slot;
      state.castTimeSlot = slot;
      state.castConstellationSlot = slot;
      scene3d.setConstellationMode(slot);
      state.lastConstellationGraph = scene3d.lastConstellationGraph;
      actions.renderTabs();
      renderCastNodeTab(ctx);
    });
  });

  dom.sheetContent.querySelectorAll('[data-castcnt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.castNodeCount = Number(btn.dataset.castcnt);
      actions.launchNewCast();
    });
  });
}

export function renderCastConstellationTab(ctx) {
  const { state, dom, scene3d, actions } = ctx;
  if (!state.castSim) {
    dom.sheetContent.innerHTML = `<div class="empty-state">Nenhuma tiragem ativa.</div>`;
    return;
  }

  const sim = state.castSim;
  const slot = ['past', 'present', 'future'].includes(state.castConstellationSlot)
    ? state.castConstellationSlot
    : 'past';
  state.castConstellationSlot = slot;

  const totalNodes = sim.nodes.length;
  const pastReady = sim.nodes.filter(n => n.past !== null).length;
  const presentReady = sim.nodes.filter(n => n.present !== null).length;
  const futureReady = sim.nodes.filter(n => n.future !== null).length;

  const items = sim.nodes.map((node) => {
    const mark = getMilestoneForSlot(node, slot);
    return mark ? { index: node.index, pos: mark.pos, resolved: mark.resolved } : null;
  });

  const graph = buildEmergingConstellations(items);
  state.lastConstellationGraph = graph;
  dom.sheetContent.dataset.constSig = buildConstellationSig(graph);

  const slotTitleMap = {
    past: 'Passado (+50% F₀)',
    present: 'Presente (0% F₀)',
    future: 'Futuro (-50% / Órbita)',
  };

  const slotButtons = [
    ['past', `⏮ Passado (${pastReady}/${totalNodes})`],
    ['present', `⏺ Presente (${presentReady}/${totalNodes})`],
    ['future', `⏭ Futuro (${futureReady}/${totalNodes})`],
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
    graph.readyCount === 0
      ? `<div class="empty-state">Aguardando os nodos marcarem <strong>${slotTitleMap[slot]}</strong> para formar as constelações deste ponto temporal.</div>`
      : graph.constellations.length === 0
        ? `<div class="empty-state">Nenhuma constelação formada em <strong>${slotTitleMap[slot]}</strong> (${graph.readyCount}/${totalNodes} nodos marcados) — os nodos estão além do alcance mútuo de suas células neste marco.</div>`
        : graph.constellations
          .map((c) => {
            const membersHtml = c.nodes
              .map((nIdx) => {
                const it = items[nIdx];
                const f = graph.nodeFields?.[nIdx];
                const facesTag = f ? `${f.occupiedCount}/6f` : '';
                const hubMark = c.dynamics && c.dynamics.hubNodeIndex === nIdx && f && f.occupiedCount >= 2 ? '★ ' : '';
                return `<button class="member-chip" data-jumpnode="${nIdx}">
                  ${hubMark}N#${nIdx + 1} · ${escapeHtml(it.resolved.layers[0].cell.shortName)} › ${escapeHtml(it.resolved.layers[4].cell.shortName)} <span style="color:#94a3b8;font-weight:600">(${facesTag})</span>
                </button>`;
              })
              .join('');

            const edgesHtml = c.edges
              .map((e) => {
                const aspTxt = e.aspect
                  ? `<span style="color:${e.aspect.color};font-weight:700">${e.aspect.symbol} ${e.aspect.angle}°</span> · `
                  : '';
                const inter = e.interaction;
                const facesTag = e.faceA && e.faceB ? `<span class="face-pair-tag">${e.faceA}↔${e.faceB}</span>` : '';
                const opBadges = inter
                  ? inter.symmetric
                    ? `<span class="op-pill" style="color:${inter.aToB.color};border-color:${inter.aToB.color}55">${inter.aToB.symbol} ${escapeHtml(inter.aToB.shortLabel)} mútuo</span>`
                    : `<span class="op-pill" style="color:${inter.aToB.color};border-color:${inter.aToB.color}55">N#${e.a + 1} ${inter.aToB.symbol} ${escapeHtml(inter.aToB.verb)}</span><span class="op-pill" style="color:${inter.bToA.color};border-color:${inter.bToA.color}55">N#${e.b + 1} ${inter.bToA.symbol} ${escapeHtml(inter.bToA.verb)}</span>`
                  : `<span class="edge-kind edge-${e.affinity.kind}">${escapeHtml(e.affinity.kind)}</span>`;
                const pairNote = inter
                  ? `<div class="edge-inter-note">${escapeHtml(inter.pairSummary)}</div>`
                  : '';
                return `<div class="edge-card">
                  <div class="edge-row">
                    <span><strong>N#${e.a + 1} ↔ N#${e.b + 1}</strong> ${facesTag} · ${aspTxt}d=${e.dist}</span>
                    <span class="edge-ops-wrap">${opBadges}</span>
                  </div>
                  ${pairNote}
                </div>`;
              })
              .join('');

            const memberResList = c.nodes.map(i => items[i].resolved);
            const cInterp = interpretConstellation(memberResList);
            const dyn = c.dynamics;
            const cDepth = buildConstellationDepthReading(c, items, graph);

            return `<div class="const-group-card" style="border-left:3px solid ${c.color}">
              <div class="const-group-head">
                <span class="const-group-title">
                  <span class="const-color-bar" style="background:${c.color}"></span>
                  Constelação #${c.id} (${c.nodes.length} nodos · ${c.edges.length} elo${c.edges.length > 1 ? 's' : ''})
                </span>
                ${dyn ? `<span class="chem-badge" style="background:${dyn.regimeColor}">${escapeHtml(dyn.regimeLabel)}</span>` : `<span class="tag" style="padding:2px 7px;font-size:10px">${escapeHtml(c.dominantElement)} · ${escapeHtml(c.dominantTria)}</span>`}
              </div>
              ${dyn ? `<p class="section-body" style="font-size:11.5px;color:#e2e8f0;margin-bottom:4px">${escapeHtml(dyn.summary)}</p>` : ''}
              <p class="section-body" style="font-size:11px;color:#94a3b8">${escapeHtml(cInterp.overview)}</p>
              <div class="member-chips">${membersHtml}</div>
              <div class="edge-list">${edgesHtml}</div>
              ${renderFourDimensionsHtml(cDepth, `Interpretação Profunda · Constelação #${c.id}`, true)}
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

  dom.sheetContent.innerHTML = `
    <div class="constellation-overview">
      <strong>Constelações · ${slotTitleMap[slot]} (${graph.readyCount}/${totalNodes} nodos):</strong>
      ${graph.constellations.length} constelação(ões) · ${graph.edges.length} elo(s) passo-a-passo · ${graph.isolated.length} estrela(s) isolada(s).
    </div>

    <div class="node-controls" style="margin-bottom:8px">
      <span class="filter-label">Marco</span>
      ${slotButtons}
    </div>

    ${constCardsHtml}
    ${isolatedHtml}

    <div class="section-card">
      <div class="section-head"><span class="section-title">Lançar em Múltiplos de 3 (6 a 30 nodos)</span></div>
      <div class="node-controls" style="margin-bottom:0">${countChips}</div>
    </div>
  `;

  dom.sheetContent.querySelectorAll('[data-cslot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.castConstellationSlot = btn.dataset.cslot;
      state.castTimeSlot = btn.dataset.cslot;
      scene3d.setConstellationMode(state.castConstellationSlot);
      actions.renderTabs();
      renderCastConstellationTab(ctx);
    });
  });

  dom.sheetContent.querySelectorAll('[data-jumpnode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.jumpnode);
      state.selectedCastNodeIdx = idx;
      state.castTab = 'nodo';
      scene3d.highlightCastNode(idx);
      actions.renderTabs();
      actions.renderSheetContent();
    });
  });

  dom.sheetContent.querySelectorAll('[data-castcnt2]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.castNodeCount = Number(btn.dataset.castcnt2);
      actions.launchNewCast();
    });
  });
}

function summarizeMilestone(sim, slot) {
  const readyNodes = sim.nodes.filter(n => getMilestoneForSlot(n, slot) !== null);
  const items = sim.nodes.map((node) => {
    const mark = getMilestoneForSlot(node, slot);
    return mark ? { index: node.index, pos: mark.pos, resolved: mark.resolved } : null;
  });
  const graph = buildEmergingConstellations(items);
  const resolvedList = readyNodes.map(n => getMilestoneForSlot(n, slot).resolved);
  const overview = resolvedList.length > 0 ? interpretConstellation(resolvedList) : null;

  let polSum = 0;
  for (const res of resolvedList) {
    const chain = res.layers.map(l => l.cell);
    const ints = res.layers.map(l => l.intensity);
    const vecs = res.layers.map(l => l.localVec);
    polSum += interpretPath(chain, ints, vecs).angularPolarity.score;
  }
  const avgPol = resolvedList.length > 0 ? Number((polSum / resolvedList.length).toFixed(2)) : 0;
  const polLabel =
    avgPol >= 0.45
      ? 'Exaltação / Fluxo'
      : avgPol >= 0.05
        ? 'Abertura / Mediação'
        : avgPol > -0.45
          ? 'Prova / Atrito'
          : 'Detrimento / Sombra';

  return { readyCount: readyNodes.length, total: sim.nodes.length, graph, overview, avgPol, polLabel, items };
}

function buildReadingExportText(sim, question, sPast, sPres, sFut, synthDepth) {
  const lines = [];
  lines.push('# Oráculo Procedural 3D — Registro de Leitura');
  if (question && question.trim()) lines.push(`**Intenção / Pergunta:** ${question.trim()}`);
  lines.push(`**Nodos lançados:** ${sim.nodes.length} · **Supercubo:** 1.800³ (Núcleo G=${sim.gravity} · B1 G=35 · Errantes G=10)`);
  lines.push('');

  if (synthDepth) {
    lines.push('## Síntese Profunda em 4 Dimensões');
    lines.push(`- **Prática:** ${synthDepth.pratica}`);
    lines.push(`- **Esotérica & Alquímica:** ${synthDepth.esoterica}`);
    lines.push(`- **Psicológica & Arquetípica:** ${synthDepth.psicologica}`);
    lines.push(`- **Filosófica:** ${synthDepth.filosofica}`);
    lines.push('');
  }

  const sections = [
    ['PASSADO (+50% F₀ · Origem)', 'past', sPast],
    ['PRESENTE (0% F₀ · Estado Atual)', 'present', sPres],
    ['FUTURO (-50% / Órbita · Consequência)', 'future', sFut],
  ];

  for (const [title, slot, data] of sections) {
    lines.push(`## ${title} (${data.readyCount}/${data.total} nodos)`);
    if (data.readyCount === 0) {
      lines.push('_Marco ainda não alcançado._');
      lines.push('');
      continue;
    }
    if (data.overview) lines.push(data.overview.overview);
    lines.push(`Polaridade angular média: ${data.polLabel} (${data.avgPol > 0 ? '+' : ''}${data.avgPol})`);
    lines.push(`Constelações: ${data.graph.constellations.length} · Elos: ${data.graph.edges.length} · Isoladas: ${data.graph.isolated.length}`);
    for (const c of data.graph.constellations) {
      const members = c.nodes
        .map(idx => {
          const f = data.graph.nodeFields?.[idx];
          return `N#${idx + 1} (${data.items[idx].resolved.layers[0].cell.shortName} › ${data.items[idx].resolved.layers[4].cell.name}${f ? `, ${f.occupiedCount}/6f` : ''})`;
        })
        .join(', ');
      lines.push(`- Constelação #${c.id} [${c.dynamics ? c.dynamics.regimeLabel : c.dominantElement}]: ${members}`);
      if (c.dynamics) lines.push(`  - Dinâmica: ${c.dynamics.summary}`);
      for (const e of c.edges) {
        if (e.interaction) {
          lines.push(`  - Elo N#${e.a + 1} (${e.faceA}) ↔ N#${e.b + 1} (${e.faceB}): ${e.interaction.pairHeadline}`);
        }
      }
    }
    lines.push('');
  }

  lines.push('## Nodos (Arco Completo & Interações Temporais)');
  for (const n of sim.nodes) {
    const p = n.past ? `${n.past.resolved.layers[0].cell.shortName} › ${n.past.resolved.layers[4].cell.name}` : '—';
    const pr = n.present ? `${n.present.resolved.layers[0].cell.shortName} › ${n.present.resolved.layers[4].cell.name}` : '—';
    const f = n.future ? `${n.future.resolved.layers[0].cell.shortName} › ${n.future.resolved.layers[4].cell.name} (${n.future.triggerLabel})` : '—';
    const arc = evaluateTemporalArc(n);
    const arcTag = [
      arc.pastToPresent ? `Origem ${arc.pastToPresent.verb} Atual` : null,
      arc.presentToFuture ? `Atual ${arc.presentToFuture.verb} Futuro` : null,
    ].filter(Boolean).join(' · ');
    lines.push(`- N#${n.index + 1} (F₀=${n.initialForce}): Passado [${p}] → Presente [${pr}] → Futuro [${f}]${arcTag ? ` | ${arcTag}` : ''}`);
  }

  return lines.join('\n');
}

export function renderCastSynthesisTab(ctx) {
  const { state, dom } = ctx;
  if (!state.castSim) {
    dom.sheetContent.innerHTML = `<div class="empty-state">Nenhuma tiragem ativa.</div>`;
    return;
  }

  const sim = state.castSim;
  const sPast = summarizeMilestone(sim, 'past');
  const sPres = summarizeMilestone(sim, 'present');
  const sFut = summarizeMilestone(sim, 'future');
  const synthDepth = buildSynthesisDepthReading(sim, state.castQuestion, sPast, sPres, sFut);

  const renderSlotCard = (title, badgeColor, data) => {
    if (data.readyCount === 0) {
      return `<div class="section-card">
        <div class="section-head">
          <span class="section-title">${title}</span>
          <span class="tag" style="padding:2px 7px;font-size:10px">0/${data.total}</span>
        </div>
        <p class="section-body" style="color:#94a3b8;font-size:11.5px">Aguardando a simulação atingir este marco.</p>
      </div>`;
    }
    const opSummary = { potencializa: 0, restringe: 0, equilibra: 0, modifica: 0 };
    for (const e of data.graph.edges) {
      if (!e.interaction) continue;
      opSummary[e.interaction.aToB.op]++;
      opSummary[e.interaction.bToA.op]++;
    }
    const maxFaces = data.graph.nodeFields
      ? Math.max(0, ...data.graph.nodeFields.filter(Boolean).map(f => f.occupiedCount))
      : 0;
    return `<div class="section-card" style="border-left:3px solid ${badgeColor}">
      <div class="section-head">
        <span class="section-title">${title} (${data.readyCount}/${data.total})</span>
        <span class="chem-badge" style="background:${badgeColor}">${escapeHtml(data.polLabel)}</span>
      </div>
      <p class="section-body" style="margin-bottom:5px">${escapeHtml(data.overview ? data.overview.overview : '')}</p>
      <div style="font-size:11px;color:#94a3b8;margin-bottom:3px">
        ${data.graph.constellations.length} constelação(ões) · ${data.graph.edges.length} elo(s) · ${data.graph.isolated.length} isolada(s) · pico ${maxFaces}/6 faces
      </div>
      ${data.graph.edges.length > 0 ? `<div style="font-size:11px;color:#cbd5e1">Interações em rede: ${opSummary.potencializa}▲ Potencializa · ${opSummary.restringe}■ Restringe · ${opSummary.equilibra}⚖ Equilibra · ${opSummary.modifica}◈ Modifica</div>` : ''}
    </div>`;
  };

  dom.sheetContent.innerHTML = `
    <div class="section-card">
      <div class="section-head">
        <span class="section-title">Intenção / Pergunta da Leitura (Opcional)</span>
      </div>
      <input type="text" class="search-input" id="cast-question-input" style="margin-bottom:8px"
        placeholder="Ex.: Qual o caminho para destravar este projeto?"
        value="${escapeHtml(state.castQuestion || '')}" />
      <button class="cast-pill primary" id="copy-reading-btn" style="width:100%;padding:9px 12px;border-radius:10px">
        📋 Copiar Leitura Completa (Passado → Presente → Futuro)
      </button>
    </div>

    ${renderFourDimensionsHtml(synthDepth, 'Síntese Oracular Expandida (Passado → Presente → Futuro)', true)}

    ${renderSlotCard('⏮ Passado (+50% F₀)', '#f59e0b', sPast)}
    ${renderSlotCard('⏺ Presente (0% F₀)', '#38bdf8', sPres)}
    ${renderSlotCard('⏭ Futuro (-50% / Órbita)', '#c084fc', sFut)}
  `;

  const qInput = document.getElementById('cast-question-input');
  if (qInput) {
    qInput.addEventListener('input', (e) => {
      state.castQuestion = e.target.value;
    });
  }

  const copyBtn = document.getElementById('copy-reading-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const liveDepth = buildSynthesisDepthReading(sim, state.castQuestion, sPast, sPres, sFut);
      const text = buildReadingExportText(sim, state.castQuestion, sPast, sPres, sFut, liveDepth);
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = '✓ Leitura copiada para a área de transferência!';
        setTimeout(() => {
          copyBtn.textContent = '📋 Copiar Leitura Completa (Passado → Presente → Futuro)';
        }, 2200);
      } catch {
        copyBtn.textContent = 'Não foi possível copiar automaticamente';
      }
    });
  }
}

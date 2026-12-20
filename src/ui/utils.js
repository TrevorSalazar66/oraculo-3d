// Utilitários compartilhados de interface

export const NODE_DOT_COLORS = [
  '#38bdf8', '#fbbf24', '#f472b6', '#34d399', '#c084fc',
  '#fb923c', '#2dd4bf', '#a3e635', '#f87171', '#818cf8',
];

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Renderiza o bloco de Leitura Profunda em 4 Dimensões (Prática · Esotérica · Psicológica · Filosófica).
 * Usa <details> acessível para permitir expandir/recolher sem esconder nada por padrão.
 */
export function renderFourDimensionsHtml(depth, title = 'Leitura Aprofundada (4 Dimensões)', openByDefault = true) {
  if (!depth) return '';
  return `
    <details class="depth-block" ${openByDefault ? 'open' : ''}>
      <summary class="depth-summary">
        <span>${escapeHtml(title)}</span>
        <span class="depth-hint">Prática · Esotérica · Psicológica · Filosófica</span>
      </summary>
      <div class="depth-grid">
        <div class="depth-item depth-pratica">
          <span class="depth-label">⚙ Dimensão Prática</span>
          <p>${escapeHtml(depth.pratica)}</p>
        </div>
        <div class="depth-item depth-esoterica">
          <span class="depth-label">✦ Dimensão Esotérica & Alquímica</span>
          <p>${escapeHtml(depth.esoterica)}</p>
        </div>
        <div class="depth-item depth-psicologica">
          <span class="depth-label">◎ Dimensão Psicológica & Arquetípica</span>
          <p>${escapeHtml(depth.psicologica)}</p>
        </div>
        <div class="depth-item depth-filosofica">
          <span class="depth-label">◈ Dimensão Filosófica</span>
          <p>${escapeHtml(depth.filosofica)}</p>
        </div>
      </div>
    </details>
  `;
}

/**
 * Renderiza chips de links externos de conhecimento aberto (Wikipédia, Morte Súbita, etc.)
 * como aprofundamento complementar sem substituir a leitura interna da matriz.
 */
export function renderExternalRefsHtml(links, subjectName = '') {
  if (!links || links.length === 0) return '';
  const chips = links
    .map(
      (lnk) =>
        `<a class="ext-ref-chip ext-${escapeHtml(lnk.kind)}" href="${escapeHtml(lnk.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(lnk.label)} ↗</a>`
    )
    .join('');

  return `
    <div class="ext-refs-box">
      <div class="ext-refs-head">
        <span class="ext-refs-title">Referências Abertas Externas${subjectName ? ` · ${escapeHtml(subjectName)}` : ''}</span>
        <span class="ext-refs-sub">Estudo complementar — não substitui a leitura desta matriz</span>
      </div>
      <div class="ext-refs-list">${chips}</div>
    </div>
  `;
}

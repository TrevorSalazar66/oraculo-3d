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

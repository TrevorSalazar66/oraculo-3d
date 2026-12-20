import esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(root, 'dist');
fs.mkdirSync(distDir, { recursive: true });

// 1) Empacota JS + Three.js + todas as 557 entradas em um único bundle minificado
const jsRes = await esbuild.build({
  entryPoints: [path.join(root, 'src/main.js')],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020'],
  write: false,
});

const bundledJs = jsRes.outputFiles[0].text;
const cssRaw = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
const cssRes = await esbuild.transform(cssRaw, { loader: 'css', minify: true });
const bundledCss = cssRes.code;

const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
  <meta name="theme-color" content="#060810" />
  <title>Oráculo Procedural 3D — Matriz Cúbica Fractal</title>
  <style>${bundledCss}</style>
</head>
<body>
  <div id="app">
    <canvas id="scene-canvas"></canvas>

    <header class="top-hud">
      <div class="header-row">
        <div class="brand">
          <span class="brand-dot"></span>
          <span class="brand-title">Oráculo</span>
          <span class="brand-badge" id="brand-badge">B1 · 3³</span>
        </div>
        <div class="header-actions">
          <button class="icon-btn" id="dict-open-btn" title="Dicionário de Células e Faces Herdadas">📖 Dicionário</button>
          <button class="icon-btn" id="guide-open-btn" title="Guia e Tutorial completo">? Guia</button>
          <button class="icon-btn" id="filter-toggle-btn" title="Filtros">Filtros</button>
          <button class="icon-btn" id="reset-cam-btn" title="Centralizar câmera">⟲</button>
          <button class="icon-btn primary" id="mode-toggle-btn">✦ Tiragem</button>
        </div>
      </div>

      <nav class="breadcrumb-bar" id="breadcrumb-bar" aria-label="Navegação fractal"></nav>
      <div class="context-strip hidden" id="context-strip"></div>

      <div class="cast-hud hidden" id="cast-hud">
        <button class="cast-pill primary" id="cast-launch-btn">✦ Lançar (6)</button>
        <button class="cast-pill" id="cast-pause-btn">⏸ Pausar</button>
        <button class="cast-pill" id="cast-speed-btn">1× Vel</button>
        <button class="cast-pill" id="cast-layers-btn" aria-expanded="false" aria-controls="cast-layers-drawer">👁 Camadas</button>
      </div>

      <div class="cast-count-bar hidden" id="cast-count-bar" aria-label="Quantidade de nodos para lançar">
        <span class="cast-count-label">Nodos:</span>
        <div class="cast-count-pills" id="cast-count-pills"></div>
      </div>

      <div class="filter-drawer hidden" id="cast-layers-drawer" aria-label="Camadas visuais da tiragem 3D"></div>

      <div class="filter-drawer hidden" id="filter-drawer">
        <div class="filter-row" id="floor-row"></div>
        <div class="filter-row" id="cat-row"></div>
      </div>
    </header>

    <div class="explosion-bar" id="explosion-bar">
      <span class="explosion-label">Explosão 3D</span>
      <input type="range" class="slider" id="explosion-slider" min="0" max="100" value="25" />
      <span class="explosion-val" id="explosion-val">25%</span>
    </div>

    <section class="bottom-sheet" id="bottom-sheet" aria-label="Detalhes do bloco">
      <div class="sheet-handle-zone" id="sheet-handle">
        <div class="sheet-pill"></div>
      </div>
      <div class="sheet-tabs" id="sheet-tabs">
        <button class="sheet-tab active" data-tab="bloco">Bloco</button>
        <button class="sheet-tab" data-tab="buscar">Buscar (557)</button>
      </div>
      <div class="sheet-content" id="sheet-content"></div>
    </section>

    <div class="guide-overlay hidden" id="guide-overlay"></div>
    <div class="guide-overlay hidden" id="dict-overlay"></div>
  </div>

  <script>${bundledJs}</script>
</body>
</html>`;

fs.writeFileSync(path.join(distDir, 'oraculo-3d.html'), html, 'utf8');
fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf8');

const docsDir = path.join(root, 'docs');
fs.mkdirSync(docsDir, { recursive: true });
fs.writeFileSync(path.join(docsDir, 'index.html'), html, 'utf8');
fs.writeFileSync(path.join(docsDir, '.nojekyll'), '', 'utf8');

const sizeKb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`Build OK: dist/oraculo-3d.html + docs/index.html (${sizeKb} KB, 100% offline/standalone)`);

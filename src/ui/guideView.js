// Tela cheia de Tutorial / Guia Completo de Uso e Leitura do Oráculo Procedural 3D

import { ASPECT_DEFS } from '../engine/aspects.js';
import { escapeHtml } from './utils.js';

const GUIDE_TABS = [
  { id: 'matriz', label: 'Matriz 1.800³' },
  { id: 'tiragem', label: 'Tiragem (3 Marcos)' },
  { id: 'aspectos', label: 'Aspectos & Constelações' },
  { id: 'leitura', label: 'Como Ler' },
];

function renderMatrizSection() {
  return `
    <div class="guide-card">
      <h3>A Arquitetura Fractal — Cubo Perfeito 1.800³</h3>
      <p>O Oráculo é um cubo 3D recursivo em <strong>5 camadas perfeitas</strong>. Cada célula que você abre contém uma matriz inteira da camada seguinte, indo da <strong>Força Primal</strong> até a <strong>Entidade mais específica</strong>:</p>
      <div class="guide-steps">
        <div class="guide-step"><span class="guide-badge">B1 · 3³ (27)</span><div><strong>Força Primal (Clima-Raiz):</strong> 4 Elementos Puros nos cantos, 4 Fusões (Raio, Magma, Névoa, Gelo/Lama) e o Núcleo/Éter central × 3 andares da <em>Tria Prima</em> (Enxofre, Mercúrio, Sal).</div></div>
        <div class="guide-step"><span class="guide-badge">B2 · 4³ (64)</span><div><strong>Motores Psíquicos e Alquímicos:</strong> 12 Operações Alquímicas, 4 Fases da Obra, 12 Arquétipos de Jung, 10 Planetas, 12 Signos, 12 Casas e 2 Nodos Lunares.</div></div>
        <div class="guide-step"><span class="guide-badge">B3 · 5³ (125)</span><div><strong>Arquétipos Hermético-Cabalísticos:</strong> 78 Cartas do Tarot (Maiores, Corte e Menores), 22 Letras Hebraicas, 10 Sephiroth, Da'at, 10 Qliphoth e 4 Mundos.</div></div>
        <div class="guide-step"><span class="guide-badge">B4 · 5³ (125)</span><div><strong>Lentes Oraculares / Gráficas:</strong> Sistema Enoquiano (55), Runas Elder Futhark & Yggdrasil (34) e Baralho Cigano Lenormand (36).</div></div>
        <div class="guide-step"><span class="guide-badge">B5 · 6³ (216)</span><div><strong>Entidades (Células Indivisíveis):</strong> 72 Anjos em espiral por Coro (Enxofre), 4 Panteões alinhados à rosa elemental (Mercúrio) e 72 Goetia por quadrante elemental (Sal).</div></div>
      </div>
      <p class="guide-note"><strong>557 definições-base</strong> geram <strong>5.832.000.000</strong> de endereços únicos. A mesma entidade em B5 muda completamente de sentido conforme o caminho B1 → B4 que a envolve.</p>
    </div>

    <div class="guide-card">
      <h3>Intensidade Local (%)</h3>
      <p>Em cada camada, a distância do nodo até o <strong>centro geométrico do subcubo</strong> define sua intensidade:</p>
      <ul class="guide-list">
        <li><strong>70% a 100% (perto do centro):</strong> força concentrada, dominante e nítida na leitura.</li>
        <li><strong>35% a 69% (zona média):</strong> força equilibrada, atuando em parceria com as demais camadas.</li>
        <li><strong>0% a 34% (perto das bordas):</strong> força branda, sutil ou permeável aos blocos vizinhos.</li>
      </ul>
    </div>
  `;
}

function renderTiragemSection() {
  return `
    <div class="guide-card">
      <h3>Como Funciona o Modo Tiragem</h3>
      <p>Na Tiragem, o app simula física real multi-foco dentro do <strong>Supercubo 1.800³</strong> com entropia criptográfica (<code>crypto.getRandomValues</code>):</p>
      <ul class="guide-list">
        <li><strong>Núcleo Central (<code>G = 50..75</code> aleatório):</strong> sorteia sua própria força gravitacional a cada tiragem, gira livremente o <strong>dodecaedro regular de 20 vetores</strong> e dispara nodos neutros com forças únicas entre <code>350</code> e <code>920</code>.</li>
        <li><strong>26 Focos Estáticos de B1 (<code>G = 35</code>):</strong> um centro gravitacional no coração de cada macro-bloco externo de B1 (sem ocupar células) captura e curva nodos nos territórios externos, evitando que tudo colapse no núcleo.</li>
        <li><strong>3 Focos Errantes (<code>G = 10</code>):</strong> movem-se em órbitas geométricas aleatórias 3D (Lissajous, toro ou espirógrafo) sem ocupar células, gerando perturbação dinâmica viva.</li>
        <li><strong>Controle <code>👁 Camadas</code>:</strong> alterne individualmente Passado, Presente, Futuro (ou mantenha <em>🎯 Só Marco Ativo</em>), Rastros, Constelações, Alcance, 26 Focos B1, 3 Errantes e 20 Vetores.</li>
      </ul>
      <p>Cada célula indivisível tem sua própria <strong>densidade</strong> (que desacelera o nodo) e um <strong>empurrão mínimo</strong> para uma das 6 faces (que cria curvas e órbitas orgânicas). Cada bloco abriga no máximo <strong>1 nodo por vez</strong>.</p>
    </div>

    <div class="guide-card">
      <h3>Os 3 Marcos Temporais (Leitura em 3 Atos)</h3>
      <div class="guide-steps">
        <div class="guide-step"><span class="guide-badge" style="background:#f59e0b">1 · Passado</span><div><strong>+50% da Força Original (Origem / Causa):</strong> quando <em>todos</em> os nodos atingem metade da força inicial, a simulação <strong>trava automaticamente</strong> e exibe as constelações do Passado. Leia e clique em <strong>▶ Prosseguir</strong>.</div></div>
        <div class="guide-step"><span class="guide-badge" style="background:#38bdf8">2 · Presente</span><div><strong>0% da Força Original (Estado Atual):</strong> quando <em>todos</em> os nodos perdem toda a força inicial de lançamento, a simulação trava novamente para leitura do Presente. Clique em <strong>▶ Prosseguir</strong>.</div></div>
        <div class="guide-step"><span class="guide-badge" style="background:#c084fc">3 · Futuro</span><div><strong>-50% ou Órbita Estável (Consequência):</strong> trava quando todos atingem retorno gravitacional de <code>-50%</code> ou entram em órbita previsível. Clicando em <strong>▶ Prosseguir</strong> mais uma vez, a simulação segue <strong>livremente indefinidamente</strong> até você clicar em Pausar.</div></div>
      </div>
      <p class="guide-note"><strong>Dica:</strong> use a barra <strong>Nodos: 6 · 9 · 12 ... 30</strong> no topo para escolher a complexidade da leitura. Leituras curtas funcionam bem com <strong>6 a 12 nodos</strong>; panoramas profundos com múltiplas constelações brilham com <strong>15 a 30 nodos</strong>.</p>
    </div>
  `;
}

function renderAspectosSection() {
  const rows = ASPECT_DEFS.map(
    (a) => `<div class="guide-aspect-row">
      <span class="guide-aspect-sym" style="color:${a.color}">${a.symbol} ${a.angle}°</span>
      <div>
        <strong>${escapeHtml(a.name)}</strong> <span style="color:#94a3b8;font-size:11px">(±${a.orb}° · ${escapeHtml(a.role)})</span>
        <div style="font-size:11.5px;color:#cbd5e1;margin-top:2px">${escapeHtml(a.meaning)}</div>
      </div>
    </div>`
  ).join('');

  return `
    <div class="guide-card">
      <h3>Aspectos Angulares 3D (Sem Astrologia Tradicional)</h3>
      <p>O Oráculo usa apenas a <strong>geometria dos ângulos</strong> em 3D (produto escalar a partir do núcleo ou centro do bloco pai) como operadores de relação — tanto <strong>entre nodos na Constelação</strong> quanto <strong>entre camadas internas (B1 → B5)</strong>:</p>
      <div class="guide-aspect-list">${rows}</div>
      <p class="guide-note"><strong>Por que caminhos diferentes dão resultados diferentes?</strong> Mesmo chegando na mesma entidade em B5, se os vetores das camadas entram em <strong>Conjunção/Trígono</strong> o caminho opera em <em>Exaltação (Fluxo)</em>; se entram em <strong>Quadratura/Oposição</strong>, opera em <em>Prova ou Detrimento (Sombra)</em>.</p>
    </div>

    <div class="guide-card">
      <h3>Constelações de 6 Faces & 4 Operadores Relacionais</h3>
      <ul class="guide-list">
        <li><strong>Alcance próprio (R):</strong> regiões expansivas (Ar, Raio, Mercúrio) conectam-se mais longe; regiões densas (Terra, Sal, Goetia) exigem vizinhança próxima.</li>
        <li><strong>Até 6 conexões por nodo (6 faces do bloco):</strong> cada bloco cúbico possui 6 faces (<code>+Y/-Y, +X/-X, +Z/-Z</code>), abrigando no máximo 1 vizinho conectado por face. Quando múltiplos pares incidem sobre o mesmo nodo, forma-se um <em>Campo Relacional Composto</em> (Ponta, Ponte, Pivô ou Cubo Fechado 6/6) com detecção de pinças e eixos opostos.</li>
        <li><strong>4 Operadores de Interação entre Signos:</strong> cada encontro (horizontal, vertical <code>B1→B5</code> ou temporal) avalia quando signos se <strong>Potencializam (▲)</strong>, <strong>Restringem (■)</strong>, <strong>Equilibram (⚖)</strong> ou <strong>Modificam (◈)</strong> — incluindo relações assimétricas e alerta não-moral de saturação.</li>
        <li><strong>Estrelas Isoladas:</strong> nodos com 0/6 faces conectadas atuam como <em>forças autônomas</em> — muitas vezes decisivas na leitura.</li>
      </ul>
    </div>
  `;
}

function renderLeituraSection() {
  return `
    <div class="guide-card">
      <h3>Tria Prima — Leitura Sem Moralismo</h3>
      <p>Não existe “Bem vs. Mal” gravado na matriz. O eixo vertical usa os 3 princípios alquímicos como <strong>modos de movimento</strong>:</p>
      <ul class="guide-list">
        <li><strong>Enxofre (Topo · Ativo/Volátil):</strong> ignição, impulso, vontade, expansão rápida. Em excesso: precipitação ou combustão.</li>
        <li><strong>Mercúrio (Meio · Mediador/Fluido):</strong> ponte, mente, linguagem, troca e adaptação. Em excesso: dispersão ou indecisão.</li>
        <li><strong>Sal (Base · Fixador/Denso):</strong> corpo, estrutura, limite, cristalização concreta. Em excesso: rigidez, apego ou estagnação.</li>
      </ul>
    </div>

    <div class="guide-card">
      <h3>Roteiro Rápido para Ler uma Tiragem</h3>
      <ol class="guide-ol">
        <li><strong>Defina sua intenção:</strong> opcionalmente escreva a pergunta na aba <em>Síntese</em> e escolha quantos nodos deseja lançar.</li>
        <li><strong>Leia o Passado (+50%):</strong> quando travar, olhe a aba <em>Constelações</em> para ver quais forças se agruparam na origem e quais ficaram isoladas.</li>
        <li><strong>Avance para o Presente (0%):</strong> clique em <strong>▶ Prosseguir</strong>. Observe o que mudou de constelação e quais nodos entraram em <em>Quadratura (□)</em> ou <em>Oposição (☍)</em>.</li>
        <li><strong>Avance para o Futuro (-50% / Órbita):</strong> clique em <strong>▶ Prosseguir</strong>. Nodos em <em>Retorno -50%</em> indicam colheita/reversão rápida; nodos em <em>Órbita Estável</em> indicam ciclos duradouros.</li>
        <li><strong>Exporte na aba Síntese:</strong> use o botão <strong>📋 Copiar Leitura</strong> para guardar seu registro ou aprofundar a interpretação.</li>
      </ol>
    </div>
  `;
}

export function renderGuideOverlay(overlayEl, activeTab = 'matriz', onChangeTab, onClose) {
  const tabsHtml = GUIDE_TABS.map(
    (t) => `<button class="guide-tab ${t.id === activeTab ? 'active' : ''}" data-gtab="${t.id}">${t.label}</button>`
  ).join('');

  let bodyHtml = '';
  if (activeTab === 'matriz') bodyHtml = renderMatrizSection();
  else if (activeTab === 'tiragem') bodyHtml = renderTiragemSection();
  else if (activeTab === 'aspectos') bodyHtml = renderAspectosSection();
  else bodyHtml = renderLeituraSection();

  overlayEl.innerHTML = `
    <div class="guide-panel" role="dialog" aria-modal="true" aria-label="Guia do Oráculo Procedural 3D">
      <header class="guide-header">
        <div>
          <div class="guide-kicker">Manual Interativo</div>
          <h2 class="guide-title">Guia do Oráculo 3D</h2>
        </div>
        <button class="icon-btn" id="guide-close-btn" aria-label="Fechar guia">✕ Fechar</button>
      </header>
      <nav class="guide-tabs">${tabsHtml}</nav>
      <div class="guide-body">${bodyHtml}</div>
    </div>
  `;

  overlayEl.querySelector('#guide-close-btn')?.addEventListener('click', onClose);
  overlayEl.querySelectorAll('[data-gtab]').forEach((btn) => {
    btn.addEventListener('click', () => onChangeTab(btn.dataset.gtab));
  });
}

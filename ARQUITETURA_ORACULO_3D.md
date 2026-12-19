# Oráculo Procedural 3D — Arquitetura e Especificação Viva

> **Status do documento:** Arquitetura cúbica das 5 camadas fechada (`3³ → 4³ → 5³ → 5³ → 6³`); Bloco 4 em validação funcional na etapa de leitura/protótipo.  
> **Última atualização:** 2026-12-19  
> **Origem:** Consolidação do design iniciado em *Análise do Oráculo Vista Serena* + engenharia cúbica fractal local.

---

## 1. Premissas Fundamentais

1. **Nodos Neutros (Partículas Vazias):** cada nodo lançado na simulação nasce sem significado intrínseco. Todo sentido emerge exclusivamente do **endereço 3D** onde ele estaciona, da **intensidade local** em cada camada e das **conexões (constelação)** que forma com os demais nodos.
2. **Regra de Ouro — Sempre Cubo Perfeito (`N³`):** absolutamente todas as camadas recursivas são **cubos perfeitos tridimensionais** (`N × N × N`). Como consequência matemática direta, a matriz inteira forma um único cubo 3D perfeito do macro até a célula indivisível.
3. **Recursão Uniforme (Estilo Tábua Enoquiana 3D):** em vez de ramos assimétricos com zonas exclusivas, as 5 camadas se aninham recursivamente em todos os blocos. Com apenas **557 definições-base**, a matriz gera **5.832.000.000 (~5,83 bilhões)** de endereços indivisíveis calculáveis em tempo real em `O(1)`.
4. **Sem Moralismo Fixo (Sombra Emergente):** não existe eixo binário "Bem vs. Mal" gravado na geometria. Efeitos de tensão, distorção ou "sombra" (ex.: *Terra·Sal + Vênus em excesso*) emergem de **saturação, compressão ou atrito** entre as 5 camadas simultâneas do nodo e pela proximidade de múltiplos nodos.
5. **Intensidade como Métrica Espacial Local:** em cada camada atravessada, a distância geométrica do nodo ao centro daquele subcubo determina a força da atribuição:
   * Mais próximo do centro do subcubo → força pura, concentrada e dominante.
   * Mais próximo das bordas → força branda, diluída ou permeável aos subcubos vizinhos.

---

## 2. Mecânica Geral de Funcionamento Idealizada

### 2.1. Modo Tiragem — Física Gravitacional no Supercubo `1.800³`
No **Modo Tiragem**, não existe "entrar em blocos": a simulação opera diretamente sobre o **Supercubo gigantesco `1.800 × 1.800 × 1.800`** composto por todos os **5,832 bilhões de cubos indivisíveis**:
* **Núcleo Gravitacional Central (`0, 0, 0`):** exerce atração contínua com **força gravitacional `G = 100`**.
* **Dodecaedro de Lançamento (20 Vetores):** dentro do núcleo reside um dodecaedro regular invisível de **20 vértices/vetores unitários**. Cada nodo lançado recebe um **vetor único e distinto** dentre os 20 e uma **força inicial aleatória e única no intervalo `[200, 750]`**.
* **Densidade Hierárquica Única por Bloco Indivisível:** cada bloco indivisível possui uma densidade `ρ` própria (calculada a partir de todo o caminho hierárquico `B1 → B2 → B3 → B4 → B5` que chega até ele), desacelerando continuamente o movimento do nodo.
* **Vetor de Empurrão Celular Mínimo:** cada bloco indivisível exerce um empurrão mínimo em direção a uma de suas **6 faces (`±X, ±Y, ±Z`)**, determinado pelo significado celular daquele bloco. O acúmulo desses micro-desvios quebra a trajetória puramente radial e gera **momento angular orgânico**.
* **Escala e Exclusão Física do Nodo:** cada nodo é um **ponto mínimo menor que um bloco indivisível**, e cada bloco indivisível pode abrigar **no máximo 1 nodo simultaneamente** (exclusão celular estrita).
* **Os 3 Marcos Temporais de Leitura por Nodo** *(calculados pela força residual projetada no vetor original de lançamento)*:
  1. **Passado / Causa / Origem (`+50% F₀`):** o bloco indivisível onde o nodo atinge exatamente metade da força original de lançamento.
  2. **Presente / Estado Atual (`0% F₀`):** o bloco indivisível onde o nodo perde toda a força original de lançamento.
  3. **Futuro / Consequência (`-50% F₀` ou `Órbita Estável`):** o bloco indivisível onde o nodo atinge `-50%` da força original sob retorno gravitacional **ou** se estabiliza em **órbita previsível/loop permanente** em torno do núcleo.

### 2.2. Resolução Recursiva em 5 Camadas Simultâneas
Uma única coordenada `(x, y, z)` resolve simultaneamente os 5 níveis fractais (do macro ao indivisível):

```text
Supercubo 3D (1.800 × 1.800 × 1.800 = 5.832.000.000 células)
 ├── Bloco 1 (3³ =  27): Macro Elemental + Tria Prima
 │    └── Bloco 2 (4³ =  64): Alquimia + Jung + Astrologia
 │         └── Bloco 3 (5³ = 125): Hermético-Cabalístico (Hebraico + Tarot + Árvore)
 │              └── Bloco 4 (5³ = 125): Oracular/Gráfico (Enoquiano + Runas + Cigano)
 │                   └── Bloco 5 (6³ = 216): Entidades (Anjos + 4 Panteões + Goetia) [indivisível]
```

* Cada camada soma um vetor de leitura ao nodo, ponderado pela **intensidade local** (distância ao centro do subcubo daquela camada).
* O contraste ou ressonância entre as 5 camadas de um mesmo nodo (ex.: *Fogo·Enxofre* + *Putrefação* + *2 de Copas* + *Isa* + *Oxum*) gera a gramática de **harmonia vs. atrito emergente**.

### 2.3. Constelações Emergentes Passo-a-Passo (Alcance + Afinidade Hierárquica)
* **Quantidade de nodos lançados:** configurável em **múltiplos de 3** — **`6, 9, 12, 15, 18, 21, 24, 27, 30`** (até 20 em onda única pelos 20 vetores do dodecaedro; de 21 a 30 com 2ª onda defasada e forças garantidamente distintas).
* **Alcance próprio por célula (`R`):** o caminho hierárquico `B1 → B5` da célula onde o nodo se encontra define seu raio de alcance de conexão (ex.: regiões expansivas como *Ar / Raio / Mercúrio* alcançam mais longe; regiões densas como *Terra / Sal / Núcleo / Goetia* têm alcance curto e íntimo).
* **Conexão passo-a-passo modulada por afinidade:** dois nodos só se conectam se a distância entre eles estiver dentro da média dos seus alcances modulada pela **afinidade hierárquica** entre seus caminhos (`Ressonância`, `Afinidade`, `Limiar` ou `Tensão`), respeitando o limite de elos por nodo (evitando colapsar tudo numa única massa).
* **Múltiplas Constelações + Estrelas Isoladas:** emergem naturalmente grupos distintos (**Constelação #1, #2, #3...**) e **Estrelas Isoladas** (forças autônomas), observáveis em **Ao Vivo**, **Passado (+50%)**, **Presente (0%)** ou **Futuro (-50% / Órbita)**.

### 2.4. Interface 3D Idealizada (Mobile-First)
* Explorador 3D leve e otimizado para toque no celular:
  * Renderiza **1 camada por vez** durante o *drill-down* fractal (máximo de `216` subcubos na tela — 60 FPS no celular).
  * Rotação tátil, zoom, explosão por andares/fatias e breadcrumb do caminho percorrido (Bloco 1 → 2 → 3 → 4 → 5).
  * Inspeção das atribuições de qualquer subcubo em qualquer nível e disparo simulado de nodos com leitura completa em 5 camadas + constelação.

---

## 3. Arquitetura Completa das 5 Camadas Cúbicas (`3³ → 4³ → 5³ → 5³ → 6³`)

### Bloco 1 — Macro Elemental + Tria Prima (`3³ = 27`) ✅

#### Planta Horizontal (`3 × 3` = 9 Colunas)
Quatro pilares nos cantos para os **Elementos Puros**, quatro colunas intermediárias para suas **Sobreposições/Fusões** diretas e uma **Coluna Central** para o Núcleo/Éter. Elementos opostos nas diagonais (**Fogo ↔ Água** e **Ar ↔ Terra**):

```text
[   FOGO    ] ── [ Fogo·Ar: Raio/Plasma ] ── [    AR     ]
      │                     │                      │
[ Fogo·Terra:       [ NÚCLEO / ÉTER ]        [ Ar·Água:
  Magma/Lava ]       (Eixo Central)            Névoa ]
      │                     │                      │
[   TERRA   ] ── [ Terra·Água: Gelo/Lama ] ── [   ÁGUA    ]
```

* **Polaridade espacial nas fusões:** dentro de cada coluna intermediária, a metade encostada a um canto enfatiza aquela direção (ex.: em **Terra·Água**, o lado da Água puxa para *Terra de Água / Gelo* e o lado da Terra puxa para *Água de Terra / Lama*).

#### Eixo Vertical (3 Andares — Tria Prima Alquímica)
| Eixo Y | Andar | Princípio | Natureza Funcional (Não-Moral) |
| :---: | :--- | :--- | :--- |
| `+1` | **Topo** | **Enxofre (*Sulphur*)** | Ativo, volátil, impulso, vontade, ignição (*Alma*) |
| `0` | **Meio** | **Mercúrio (*Mercurius*)** | Mediador, fluido, mente, linguagem, ponte (*Espírito*) |
| `-1` | **Base** | **Sal (*Sal*)** | Fixador, estrutural, corpo, cristalização, forma concreta (*Corpo*) |

#### Coluna Central (`Núcleo × Tria Prima`)
* `(0, +1, 0)` **Núcleo·Enxofre:** Ignição / Potencial Ativo Puro.
* `(0, 0, 0)` **Núcleo·Mercúrio:** **Ponto Zero / Núcleo Gravitacional** (centro exato do cubo e ponto de ejeção).
* `(0, -1, 0)` **Núcleo·Sal:** Síntese / Cristalização (Pedra / Assentamento).

#### Mapa Coordenado dos 27 Macro-blocos `(X, Y, Z)`
Convenção: `X ∈ {-1, 0, +1}`, `Z ∈ {-1, 0, +1}`, `Y ∈ {+1 (Enxofre), 0 (Mercúrio), -1 (Sal)}`.

| Coluna `(X, Z)` | Tipo | Elemento / Fusão | Andar `+1` (Enxofre) | Andar `0` (Mercúrio) | Andar `-1` (Sal) |
| :---: | :--- | :--- | :--- | :--- | :--- |
| `(-1, -1)` | Canto | **Fogo** | Fogo·Enxofre | Fogo·Mercúrio | Fogo·Sal |
| `(0, -1)` | Fusão | **Fogo·Ar** (Raio/Plasma) | Raio·Enxofre | Raio·Mercúrio | Raio·Sal |
| `(+1, -1)` | Canto | **Ar** | Ar·Enxofre | Ar·Mercúrio | Ar·Sal |
| `(-1, 0)` | Fusão | **Fogo·Terra** (Magma/Lava) | Magma·Enxofre | Magma·Mercúrio | Magma·Sal |
| `(0, 0)` | Centro | **Núcleo / Éter** | Núcleo·Enxofre | **Núcleo Gravitacional** | Núcleo·Sal |
| `(+1, 0)` | Fusão | **Ar·Água** (Névoa) | Névoa·Enxofre | Névoa·Mercúrio | Névoa·Sal |
| `(-1, +1)` | Canto | **Terra** | Terra·Enxofre | Terra·Mercúrio | Terra·Sal |
| `(0, +1)` | Fusão | **Terra·Água** (Gelo/Lama) | Gelo/Lama·Enxofre | Gelo/Lama·Mercúrio | Gelo/Lama·Sal |
| `(+1, +1)` | Canto | **Água** | Água·Enxofre | Água·Mercúrio | Água·Sal |

---

### Bloco 2 — Motores Alquímicos, Psíquicos e Astrológicos (`4³ = 64`) ✅ *(Opção B)*

| Componente | Qtd. | Papel na Camada |
| :--- | :---: | :--- |
| **Operações Alquímicas** | `12` | Dinâmicas de transmutação (Calcinação, Dissolução, Putrefação, Coagulação, etc.) |
| **Arquétipos de Carl Jung** | `12` | Polos e figuras psicológicas completas |
| **Planetas Modernos** | `10` | Regências planetárias (7 clássicos + Urano, Netuno, Plutão) |
| **Signos do Zodíaco** | `12` | Qualidades zodiacais (contraparte astrológica das 12 operações) |
| **Casas Astrológicas** | `12` | Campos/palcos de manifestação da experiência |
| **Fases da Grande Obra** | `4` | *Nigredo, Albedo, Citrinitas, Rubedo* |
| **Nodos Lunares** | `2` | Cabeça e Cauda do Dragão (Norte / Sul — vetor de direção cármica/fluxo) |
| **TOTAL BLOCO 2** | **`64`** | **Cubo perfeito `4 × 4 × 4`** |

---

### Bloco 3 — Hermético-Cabalístico (`5³ = 125`) ✅

| Componente | Qtd. | Papel na Camada |
| :--- | :---: | :--- |
| **Alfabeto Hebraico** | `22` | Simbolismo completo das 22 letras, exaltando suas correlações na Kabbalah (22 Caminhos) |
| **Tarot Completo** | `78` | `22` Arcanos Maiores + `16` Cartas da Corte + `40` Arcanos Menores |
| **Sephiroth** | `10` | As 10 emanações da Árvore da Vida |
| **Da'at** | `1` | A esfera oculta / o Abismo (ponte/ruptura) |
| **Qliphoth** | `10` | As 10 cascas / polos de tensão da Árvore Inversa |
| **Mundos Cabalísticos** | `4` | *Atziluth, Briah, Yetzirah, Assiah* |
| **TOTAL BLOCO 3** | **`125`** | **Cubo perfeito `5 × 5 × 5`** |

---

### Bloco 4 — Oracular / Gráfico Paralelo (`5³ = 125`) 🟡 *(Provisório — validar na prática de leitura)*

| Componente | Qtd. | Papel na Camada |
| :--- | :---: | :--- |
| **Sistema Enoquiano** | `55` | `21` Letras Enoquianas + `30` Éteres (*Aethyrs*) + `4` Tábuas Elementais (*Watchtowers*) |
| **Sistema Rúnico (*Elder Futhark*)** | `34` | `24` Runas *Elder Futhark* + `9` Mundos de Yggdrasil + `1` *Wyrd* / Eixo da Árvore |
| **Baralho Cigano (*Lenormand*)** | `36` | `36` Cartas intactas (manifestação cotidiana e direta) |
| **TOTAL BLOCO 4** | **`125`** | **Cubo perfeito `5 × 5 × 5`** |

> **Nota de validação futura:** esta camada será testada funcionalmente no fluxo real de leitura do oráculo. Caso na prática convenha separar a densidade do sistema Enoquiano dos oráculos gráficos, fica registrada a alternativa em dois cubos menores: **Enoquiano `3³ = 27`** (`21` letras + `4` Tábuas + `1` Tábua da União + `1` Sigillum Dei) e **Runas + Cigano `4³ = 64`** (`24` runas + `36` cartas + `3` Ættir + `1` Wyrd).

---

### Bloco 5 — Entidades (`6³ = 216`, células indivisíveis) ✅

Organizado em **3 fatias horizontais exatas de `6 × 6 × 2 = 72` blocos**, espelhando a **Tria Prima** sem moralismo:

| Fatia (Eixo Y) | Princípio | Conteúdo | Subdivisão Interna | Qtd. |
| :--- | :--- | :--- | :--- | :---: |
| **Superior (`2` andares)** | **Enxofre** *(fluxo / ordenação / volátil)* | **72 Anjos** (*Shem HaMephorash*) | Grade `6 × 6 × 2` | `72` |
| **Central (`2` andares)** | **Mercúrio** *(mediação viva / arquétipos culturais)* | **4 Panteões** | 4 quadrantes exatos de `3 × 3 × 2 = 18`:<br>• `18` Nórdico<br>• `18` Egípcio<br>• `18` Greco-Romano<br>• `18` Afro-brasileiro | `72` |
| **Inferior (`2` andares)** | **Sal** *(compressão / saturação / força telúrica)* | **72 Entidades da Goetia** | Grade `6 × 6 × 2` | `72` |
| **TOTAL BLOCO 5** | — | **Cada entidade = 1 subcubo indivisível** | **Cubo perfeito `6 × 6 × 6`** | **`216`** |

---

## 4. Resumo Matemático Global

| Camada | Dimensão | Blocos na Camada | Blocos Acumulados no Supercubo |
| :--- | :---: | :---: | :---: |
| **Bloco 1** — Macro Elemental + Tria Prima | `3 × 3 × 3` | `27` | `27` |
| **Bloco 2** — Alquimia + Jung + Astrologia | `4 × 4 × 4` | `64` | `1.728` |
| **Bloco 3** — Hermético-Cabalístico | `5 × 5 × 5` | `125` | `216.000` |
| **Bloco 4** — Oracular / Gráfico Paralelo | `5 × 5 × 5` | `125` | `27.000.000` |
| **Bloco 5** — Entidades (indivisível) | `6 × 6 × 6` | `216` | **`5.832.000.000`** |
| **TOTAL DO CATÁLOGO-BASE** | **Aresta = `1.800`** | **`557` entradas** | **Cubo perfeito `1.800³`** |

---

## 5. Inventário Completo de Referências (Status Atualizado)

| # | Referência | Nº de Elementos Usados | Status | Camada Alocada |
| :-: | :--- | :--- | :---: | :--- |
| 1 | **Tria Prima Alquímica** | **3** (*Enxofre, Mercúrio, Sal*) | ✅ **Usada** | Bloco 1 (eixo vertical) + estrutura das 3 fatias do Bloco 5 |
| 2 | **Elementos Naturais** | **4** puros + **4** fusões + **1** Éter (`9` colunas) | ✅ **Usada** | Bloco 1 (planta `3×3`) |
| 3 | **Processos Alquímicos** | **12** operações + **4** fases da Obra | ✅ **Usada** | Bloco 2 (`4³ = 64`) |
| 4 | **Arquétipos Psicológicos de Carl Jung** | **12** arquétipos | ✅ **Usada** | Bloco 2 (`4³ = 64`) |
| 5 | **Planetas e Astrologia** | **10** planetas + **12** signos + **12** casas + **2** nodos lunares | ✅ **Usada** | Bloco 2 (`4³ = 64`) |
| 6 | **Sub-elementos** *(derivado)* | — | 🗑️ **Descartada** | Absorvida pela planta `3×3` + Tria Prima (Corte segue dentro do Tarot) |
| 7 | **Alfabeto Hebraico / Kabbalah** | **22** letras + **10** Sephiroth + **1** Da'at + **10** Qliphoth + **4** Mundos | ✅ **Usada** | Bloco 3 (`5³ = 125`) |
| 8 | **Cartas do Tarot** | **78** cartas (`22` Maiores + `16` Corte + `40` Menores) | ✅ **Usada** | Bloco 3 (`5³ = 125`) |
| 9 | **Alfabeto / Sistema Enoquiano** | **21** letras + **30** Éteres + **4** Tábuas | 🟡 **Provisória** | Bloco 4 (`5³ = 125` — validar na leitura) |
| 10 | **Alfabeto Rúnico *Elder Futhark*** | **24** runas + **9** Mundos + **1** Wyrd | 🟡 **Provisória** | Bloco 4 (`5³ = 125` — validar na leitura) |
| 11 | **Cartas do Baralho Cigano (*Lenormand*)** | **36** cartas | 🟡 **Provisória** | Bloco 4 (`5³ = 125` — validar na leitura) |
| 12 | **72 Anjos (*Shem HaMephorash*)** | **72** entidades | ✅ **Usada** | Bloco 5 (`6³ = 216` — fatia Enxofre) |
| 13 | **72 Entidades da Goetia** | **72** entidades | ✅ **Usada** | Bloco 5 (`6³ = 216` — fatia Sal) |
| 14 | **Panteão Nórdico** | **18** divindades principais | ✅ **Usada** | Bloco 5 (`6³ = 216` — fatia Mercúrio, quadrante 1) |
| 15 | **Panteão Egípcio** | **18** divindades principais | ✅ **Usada** | Bloco 5 (`6³ = 216` — fatia Mercúrio, quadrante 2) |
| 16 | **Panteão Greco-Romano** | **18** divindades principais | ✅ **Usada** | Bloco 5 (`6³ = 216` — fatia Mercúrio, quadrante 3) |
| 17 | **Panteão Afro-brasileiro** | **18** Orixás/entidades principais | ✅ **Usada** | Bloco 5 (`6³ = 216` — fatia Mercúrio, quadrante 4) |

**Progresso das referências:** **100% alocadas** (`557` entradas-base distribuídas em 5 cubos perfeitos).

---

## 6. Próximos Passos (Do Modelo à Prática)

1. **Definir o posicionamento interno `(x, y, z)` dentro dos Blocos 2, 3, 4 e 5** (como os grupos se organizam espacialmente em cada cubo — ex.: quais subcubos ficam perto do centro e quais ficam nas bordas/faces).
2. **Definir a curadoria exata das 4 listas de 18 divindades** (Nórdico, Egípcio, Greco-Romano e Afro-brasileiro) + confirmar a lista das 12 operações alquímicas e 12 arquétipos de Jung.
3. **Definir o motor de leitura funcional** (como um disparo de nodos se traduz em leitura das 5 camadas + intensidade local + tensão/harmonia + constelação — etapa onde vamos testar e validar o Bloco 4 na prática).
4. **Construir a base de dados completa (JSON/TS)** com todas as `557` entradas reais.
5. **Construir o Explorador 3D Mobile-First** para navegar nos 5 níveis fractais e testar tiragens ao vivo no celular.

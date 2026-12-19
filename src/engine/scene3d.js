import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class OracleScene3D {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.onSelectCell = callbacks.onSelectCell || (() => {});
    this.onSelectNode = callbacks.onSelectNode || (() => {});

    this.explosion = 0.25;
    this.activeFloor = null; // null = todos, ou inteiro 0..N-1
    this.activeCategory = null; // null = todas, ou string
    this.currentBlock = null;
    this.selectedCellId = null;

    this.cubeEntries = []; // { cell, mesh, edges, basePos, targetPos, visible }
    this.nodes = []; // { index, data, mesh, glow, velocity, curPos, targetNorm, settled }
    this.selectedNodeIndex = null;
    this.constellationLine = null;
    this.coreGroup = null;
    this.selectionBox = null;
    this.nodeGroup = null;

    this._initThree();
    this._initPointer();
    this._animate();
  }

  _initThree() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x070911, 0.032);

    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 120);
    this.camera.position.set(6.4, 5.2, 7.6);

    this.webglReady = false;
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
      this.renderer.setClearColor(0x060810, 1);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(w, h, false);
      this.webglReady = true;
    } catch (err) {
      console.warn('WebGL indisponível:', err);
      this.renderer = null;
    }

    // Iluminação espacial
    const amb = new THREE.AmbientLight(0xdbeafe, 0.72);
    this.scene.add(amb);

    const key = new THREE.DirectionalLight(0xffffff, 1.15);
    key.position.set(8, 12, 9);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x818cf8, 0.65);
    rim.position.set(-9, -6, -8);
    this.scene.add(rim);

    const coreLight = new THREE.PointLight(0xe879f9, 1.4, 14);
    coreLight.position.set(0, 0, 0);
    this.scene.add(coreLight);

    // Fundo estrelado leve
    const starGeo = new THREE.BufferGeometry();
    const starCount = 280;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 18 + Math.random() * 28;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPos[i * 3 + 2] = r * Math.cos(phi);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xc7d2fe,
      size: 0.09,
      transparent: true,
      opacity: 0.5,
    });
    this.starfield = new THREE.Points(starGeo, starMat);
    this.scene.add(this.starfield);

    // Grupos principais
    this.cubeGroup = new THREE.Group();
    this.scene.add(this.cubeGroup);

    this.nodeGroup = new THREE.Group();
    this.scene.add(this.nodeGroup);

    // Contorno externo sutil do cubo
    this.outerFrame = null;

    // OrbitControls otimizados para toque no celular
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.rotateSpeed = 0.78;
    this.controls.zoomSpeed = 0.9;
    this.controls.minDistance = 3.2;
    this.controls.maxDistance = 24;

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();

    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this.renderer) this.renderer.setSize(w, h, false);
  }

  _initPointer() {
    let downX = 0;
    let downY = 0;
    let downTime = 0;

    this.canvas.addEventListener('pointerdown', (e) => {
      downX = e.clientX;
      downY = e.clientY;
      downTime = performance.now();
    });

    this.canvas.addEventListener('pointerup', (e) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      const dt = performance.now() - downTime;
      if (dist > 11 || dt > 380) return; // foi arraste/órbita, não toque

      const rect = this.canvas.getBoundingClientRect();
      this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.pointerNDC, this.camera);

      // 1) Checa clique em nodos da constelação primeiro
      if (this.nodes.length > 0) {
        const nodeMeshes = this.nodes.map(n => n.hitMesh);
        const nodeHits = this.raycaster.intersectObjects(nodeMeshes, false);
        if (nodeHits.length > 0) {
          const idx = nodeHits[0].object.userData.nodeIndex;
          this.highlightNode(idx);
          this.onSelectNode(idx);
          return;
        }
      }

      // 2) Checa clique apenas em cubos ativos (não filtrados)
      const activeMeshes = this.cubeEntries
        .filter(entry => entry.active)
        .map(entry => entry.mesh);
      const hits = this.raycaster.intersectObjects(activeMeshes, false);
      if (hits.length > 0) {
        const cell = hits[0].object.userData.cell;
        if (cell) {
          this.selectCell(cell.id);
          this.onSelectCell(cell);
        }
      }
    });
  }

  _clearCubeGroup() {
    while (this.cubeGroup.children.length > 0) {
      const obj = this.cubeGroup.children[0];
      this.cubeGroup.remove(obj);
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
        else obj.material.dispose();
      }
    }
    this.cubeEntries = [];
    this.coreGroup = null;
    this.selectionBox = null;
    this.outerFrame = null;
  }

  loadBlock(block, options = {}) {
    this._clearCubeGroup();
    this.currentBlock = block;
    this.activeFloor = null;
    this.activeCategory = null;
    this.selectedCellId = null;

    const N = block.size;
    // Normalizamos o tamanho visual total do cubo compacto para ~4.4 unidades
    const totalCompactSpan = 4.4;
    const cellStep = totalCompactSpan / N;
    const cubeSize = cellStep * (N <= 3 ? 0.84 : N === 4 ? 0.82 : 0.80);
    this._cellStep = cellStep;
    this._cubeSize = cubeSize;
    this._gridN = N;

    const sharedGeo = new THREE.BoxGeometry(cubeSize, cubeSize, cubeSize);
    const sharedEdgesGeo = new THREE.EdgesGeometry(sharedGeo);

    const half = (N - 1) / 2;

    for (const cell of block.cells) {
      const baseColor = new THREE.Color(cell.color);
      const isCore = Boolean(cell.isCore);

      const mat = new THREE.MeshPhongMaterial({
        color: baseColor,
        emissive: baseColor,
        emissiveIntensity: isCore ? 0.55 : 0.22,
        shininess: 65,
        specular: new THREE.Color(0x94a3b8),
        transparent: true,
        opacity: isCore ? 0.92 : 0.78,
      });

      const mesh = new THREE.Mesh(sharedGeo, mat);
      mesh.userData.cell = cell;

      const edgeMat = new THREE.LineBasicMaterial({
        color: isCore ? 0xffffff : baseColor.clone().lerp(new THREE.Color(0xffffff), 0.45),
        transparent: true,
        opacity: isCore ? 0.95 : 0.45,
      });
      const edges = new THREE.LineSegments(sharedEdgesGeo, edgeMat);
      mesh.add(edges);

      const nx = cell.x - half;
      const ny = cell.y - half;
      const nz = cell.z - half;
      const basePos = new THREE.Vector3(nx * cellStep, ny * cellStep, nz * cellStep);

      // Inicia levemente contraído para animação de entrada fractal
      mesh.position.copy(basePos).multiplyScalar(0.6);
      this.cubeGroup.add(mesh);

      this.cubeEntries.push({
        cell,
        mesh,
        mat,
        edgeMat,
        basePos,
        targetPos: basePos.clone(),
        active: true,
        isCore,
      });
    }

    // Núcleo Gravitacional pulsante no centro (0,0,0) quando no Bloco 1
    if (block.level === 1) {
      const coreGeo = new THREE.OctahedronGeometry(cubeSize * 0.42, 1);
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0xf5d0fe,
        wireframe: true,
        transparent: true,
        opacity: 0.9,
      });
      this.coreGroup = new THREE.Mesh(coreGeo, coreMat);
      this.cubeGroup.add(this.coreGroup);
    }

    // Wireframe de destaque do cubo selecionado
    const selGeo = new THREE.BoxGeometry(cubeSize * 1.12, cubeSize * 1.12, cubeSize * 1.12);
    const selEdges = new THREE.EdgesGeometry(selGeo);
    const selMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.98 });
    this.selectionBox = new THREE.LineSegments(selEdges, selMat);
    this.selectionBox.visible = false;
    this.cubeGroup.add(this.selectionBox);

    // Moldura externa sutil de referência (assume a cor da instância/bloco pai em B2-B5)
    const frameGeo = new THREE.BoxGeometry(totalCompactSpan + 0.35, totalCompactSpan + 0.35, totalCompactSpan + 0.35);
    const frameEdges = new THREE.EdgesGeometry(frameGeo);
    const frameColor = options.rootColor ? new THREE.Color(options.rootColor) : new THREE.Color(0x6366f1);
    const frameMat = new THREE.LineBasicMaterial({
      color: frameColor,
      transparent: true,
      opacity: options.rootColor ? 0.52 : 0.16,
    });
    this.outerFrame = new THREE.LineSegments(frameEdges, frameMat);
    this.cubeGroup.add(this.outerFrame);

    // Segunda moldura externa refletindo o pai imediato quando em profundidade >= B3
    if (options.parentColor && options.parentColor !== options.rootColor) {
      const pGeo = new THREE.BoxGeometry(totalCompactSpan + 0.58, totalCompactSpan + 0.58, totalCompactSpan + 0.58);
      const pEdges = new THREE.EdgesGeometry(pGeo);
      const pMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(options.parentColor),
        transparent: true,
        opacity: 0.28,
      });
      this.parentFrame = new THREE.LineSegments(pEdges, pMat);
      this.cubeGroup.add(this.parentFrame);
    } else {
      this.parentFrame = null;
    }

    this._recomputeTargets();

    // Ajusta distância da câmera confortavelmente para o tamanho atual
    if (!options.keepCamera) {
      const targetDist = N <= 3 ? 9.6 : N === 4 ? 10.6 : 11.4;
      const dir = this.camera.position.clone().normalize();
      if (dir.lengthSq() < 0.01) dir.set(0.58, 0.48, 0.66).normalize();
      this.camera.position.copy(dir.multiplyScalar(targetDist));
      this.controls.target.set(0, 0, 0);
      this.controls.update();
    }

    // Reposiciona nodos ativos caso existam
    this._updateNodePositions();
  }

  setExplosion(val) {
    this.explosion = Math.max(0, Math.min(1, val));
    this._recomputeTargets();
    this._updateNodePositions();
  }

  setFilters({ floor = null, category = null } = {}) {
    this.activeFloor = floor;
    this.activeCategory = category;

    for (const entry of this.cubeEntries) {
      const floorOk = floor === null || entry.cell.y === floor;
      const catOk = category === null || entry.cell.category === category;
      const active = floorOk && catOk;
      entry.active = active;

      if (active) {
        entry.mat.opacity = entry.isCore ? 0.92 : 0.82;
        entry.mat.emissiveIntensity = entry.cell.id === this.selectedCellId ? 0.65 : (entry.isCore ? 0.55 : 0.18);
        entry.edgeMat.opacity = entry.isCore ? 0.95 : 0.52;
        entry.mat.depthWrite = true;
      } else {
        entry.mat.opacity = 0.055;
        entry.mat.emissiveIntensity = 0.02;
        entry.edgeMat.opacity = 0.06;
        entry.mat.depthWrite = false;
      }
    }
  }

  selectCell(cellId) {
    this.selectedCellId = cellId;
    let found = null;
    for (const entry of this.cubeEntries) {
      const isSel = entry.cell.id === cellId;
      if (isSel) {
        found = entry;
        entry.mat.emissiveIntensity = 0.68;
        entry.mat.opacity = 0.96;
        entry.edgeMat.opacity = 1.0;
      } else if (entry.active) {
        entry.mat.emissiveIntensity = entry.isCore ? 0.55 : 0.18;
        entry.mat.opacity = entry.isCore ? 0.92 : 0.82;
        entry.edgeMat.opacity = entry.isCore ? 0.95 : 0.52;
      }
    }
    if (this.selectionBox) {
      if (found) {
        this.selectionBox.visible = true;
        this.selectionBox.position.copy(found.mesh.position);
      } else {
        this.selectionBox.visible = false;
      }
    }
  }

  _recomputeTargets() {
    const scale = 1 + this.explosion * 1.15;
    for (const entry of this.cubeEntries) {
      entry.targetPos.copy(entry.basePos).multiplyScalar(scale);
    }
    if (this.outerFrame) {
      this.outerFrame.scale.setScalar(scale);
    }
    if (this.parentFrame) {
      this.parentFrame.scale.setScalar(scale);
    }
  }

  /**
   * Converte uma coordenada normalizada (u,v,w) ∈ [0,1)³ para a posição 3D na visualização atual
   */
  _normToWorld(u, v, w) {
    const N = this._gridN || 3;
    const step = this._cellStep || (4.4 / N);
    const scale = 1 + this.explosion * 1.15;
    const span = N * step * scale;
    return new THREE.Vector3(
      (u - 0.5) * span,
      (v - 0.5) * span,
      (w - 0.5) * span
    );
  }

  /**
   * Dispara nodos neutros a partir do Núcleo Gravitacional (0,0,0) com animação física suave
   */
  fireNodes(resolvedNodes) {
    this.clearNodes();
    this.selectedNodeIndex = null;

    const orbGeo = new THREE.SphereGeometry(0.17, 18, 18);
    const haloGeo = new THREE.SphereGeometry(0.30, 14, 14);
    const hitGeo = new THREE.SphereGeometry(0.42, 10, 10);

    resolvedNodes.forEach((nodeData, idx) => {
      const { u, v, w } = nodeData.normalized;
      const targetPos = this._normToWorld(u, v, w);

      const orbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const mesh = new THREE.Mesh(orbGeo, orbMat);
      mesh.position.set(0, 0, 0);

      const haloMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.36,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      mesh.add(halo);

      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData.nodeIndex = idx;
      mesh.add(hitMesh);

      this.nodeGroup.add(mesh);

      // Vetor tangencial inicial para movimento espiral gravitacional
      const swirl = new THREE.Vector3(
        (Math.random() - 0.5) * 1.4,
        (Math.random() - 0.5) * 1.4,
        (Math.random() - 0.5) * 1.4
      );

      this.nodes.push({
        index: idx,
        data: nodeData,
        mesh,
        orbMat,
        halo,
        haloMat,
        hitMesh,
        targetPos,
        progress: 0,
        delay: idx * 0.08,
        swirl,
      });
    });

    // Cria linha da constelação ligando os nodos
    const lineGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(Math.max(0, resolvedNodes.length * 2) * 3);
    lineGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.72,
    });
    this.constellationLine = new THREE.Line(lineGeo, lineMat);
    this.nodeGroup.add(this.constellationLine);
  }

  _updateNodePositions() {
    for (const n of this.nodes) {
      const { u, v, w } = n.data.normalized;
      n.targetPos.copy(this._normToWorld(u, v, w));
    }
  }

  highlightNode(idx) {
    this.selectedNodeIndex = idx;
    this.nodes.forEach((n, i) => {
      const sel = i === idx;
      n.haloMat.color.setHex(sel ? 0xfbbf24 : 0x38bdf8);
      n.haloMat.opacity = sel ? 0.65 : 0.34;
      n.mesh.scale.setScalar(sel ? 1.38 : 1.0);
    });
  }

  clearNodes() {
    while (this.nodeGroup.children.length > 0) {
      const obj = this.nodeGroup.children[0];
      this.nodeGroup.remove(obj);
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    }
    this.nodes = [];
    this.constellationLine = null;
    this.selectedNodeIndex = null;
  }

  resetCamera() {
    const N = this._gridN || 3;
    const d = N <= 3 ? 9.6 : N === 4 ? 10.6 : 11.4;
    this.camera.position.set(d * 0.58, d * 0.48, d * 0.66);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  _animate() {
    requestAnimationFrame(() => this._animate());

    const t = performance.now() * 0.001;

    // Interpola posição dos subcubos suavemente
    let selectedEntry = null;
    for (const entry of this.cubeEntries) {
      entry.mesh.position.lerp(entry.targetPos, 0.14);
      if (entry.cell.id === this.selectedCellId) {
        selectedEntry = entry;
      }
    }

    if (this.selectionBox && selectedEntry && this.selectionBox.visible) {
      this.selectionBox.position.copy(selectedEntry.mesh.position);
      const pulse = 1 + Math.sin(t * 5) * 0.025;
      this.selectionBox.scale.setScalar(pulse);
    }

    if (this.coreGroup) {
      this.coreGroup.rotation.y = t * 0.7;
      this.coreGroup.rotation.x = t * 0.45;
      const cp = 1 + Math.sin(t * 3.2) * 0.1;
      this.coreGroup.scale.setScalar(cp);
    }

    if (this.starfield) {
      this.starfield.rotation.y = t * 0.015;
    }

    // Atualiza física dos nodos disparados e linhas de constelação
    if (this.nodes.length > 0) {
      const linePts = [];
      for (const n of this.nodes) {
        if (n.progress < 1) {
          n.progress = Math.min(1, n.progress + 0.022);
          const p = Math.max(0, (n.progress - n.delay) / (1 - n.delay));
          // Ease out cubic + curva gravitacional suave
          const ease = 1 - Math.pow(1 - p, 3);
          const arc = Math.sin(p * Math.PI);
          n.mesh.position.set(
            n.targetPos.x * ease + n.swirl.x * arc,
            n.targetPos.y * ease + n.swirl.y * arc,
            n.targetPos.z * ease + n.swirl.z * arc
          );
        } else {
          n.mesh.position.lerp(n.targetPos, 0.14);
        }
        const hp = 1 + Math.sin(t * 4 + n.index) * 0.14;
        n.halo.scale.setScalar(hp);
        linePts.push(n.mesh.position.clone());
      }

      if (this.constellationLine && linePts.length >= 2) {
        // Liga cada nodo ao próximo + fecha anel leve
        const ordered = [...linePts, linePts[0]];
        this.constellationLine.geometry.setFromPoints(ordered);
      }
    }

    this.controls.update();
    if (this.renderer) this.renderer.render(this.scene, this.camera);
  }
}

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { BLOCKS } from '../data/index.js';
import {
  B1_STATIC_FOCI,
  DODECAHEDRON_VECTORS,
  HALF_SPAN,
  stepCastSimulation,
} from './physics.js';
import { buildEmergingConstellations } from './constellation.js';

const CAST_HALF_WORLD = 4.2; // [-900, +900] -> [-4.2, +4.2] no mundo 3D
const CAST_SCALE = CAST_HALF_WORLD / HALF_SPAN;
const MAX_TRAIL_POINTS = 200;
const MAX_CONSTELLATION_EDGES = 128;

const NODE_PALETTE = [
  0x38bdf8, 0xfbbf24, 0xf472b6, 0x34d399, 0xc084fc,
  0xfb923c, 0x2dd4bf, 0xa3e635, 0xf87171, 0x818cf8,
  0xe879f9, 0x67e8f9,
];

export class OracleScene3D {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.onSelectCell = callbacks.onSelectCell || (() => {});
    this.onSelectNode = callbacks.onSelectNode || (() => {});
    this.onCastTick = callbacks.onCastTick || (() => {});
    this.onStagePause = callbacks.onStagePause || (() => {});

    this.mode = 'explore'; // 'explore' | 'cast'
    this.explosion = 0.25;
    this.activeFloor = null;
    this.activeCategory = null;
    this.currentBlock = null;
    this.selectedCellId = null;

    this.cubeEntries = [];
    this.coreGroup = null;
    this.selectionBox = null;
    this.outerFrame = null;
    this.parentFrame = null;

    // Estado visual do Modo Tiragem (Supercubo 1.800³)
    this.castSim = null;
    this.castNodeVisuals = [];
    this.castConstellationSegments = null;
    this.castReachSphere = null;
    this.castConstellationMode = 'past'; // 'past' | 'present' | 'future'
    this.lastConstellationGraph = null;
    this.castCoreMesh = null;
    this.castDodecaMesh = null;
    this.castVectorsGroup = null;
    this.castB1FociGroup = null;
    this.castWanderGroup = null;
    this.castWanderVisuals = [];
    this.showVectors = false;
    this.castLayers = {
      focusActiveSlot: true,
      showPast: true,
      showPresent: true,
      showFuture: true,
      showTrails: true,
      showConstellations: true,
      showReach: true,
      showB1Foci: false,
      showWanderFoci: true,
      showVectors: false,
    };
    this.selectedCastNodeIdx = null;
    this._lastClock = performance.now();
    this._lastTelemetryPush = 0;
    this._lastConstellationPush = 0;
    this._tmpColor = new THREE.Color();

    this._initThree();
    this._buildCastEnvironment();
    this._initPointer();
    this._animate();
  }

  _initThree() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x060810, 0.025);

    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 140);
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
    const amb = new THREE.AmbientLight(0xdbeafe, 0.78);
    this.scene.add(amb);

    const key = new THREE.DirectionalLight(0xffffff, 1.12);
    key.position.set(8, 12, 9);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x818cf8, 0.68);
    rim.position.set(-9, -6, -8);
    this.scene.add(rim);

    const coreLight = new THREE.PointLight(0xe879f9, 1.5, 18);
    coreLight.position.set(0, 0, 0);
    this.scene.add(coreLight);

    // Campo estrelado leve
    const starGeo = new THREE.BufferGeometry();
    const starCount = 300;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 20 + Math.random() * 30;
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
      opacity: 0.45,
    });
    this.starfield = new THREE.Points(starGeo, starMat);
    this.scene.add(this.starfield);

    // Grupo Modo Explorar (cubos fractais B1..B5)
    this.cubeGroup = new THREE.Group();
    this.scene.add(this.cubeGroup);

    // Grupo Modo Tiragem (Supercubo gigantesco 1.800³ + Física Gravitacional)
    this.castGroup = new THREE.Group();
    this.castGroup.visible = false;
    this.scene.add(this.castGroup);

    this.castDynamicGroup = new THREE.Group();
    this.castGroup.add(this.castDynamicGroup);

    // OrbitControls mobile-first
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.rotateSpeed = 0.78;
    this.controls.zoomSpeed = 0.9;
    this.controls.minDistance = 3.2;
    this.controls.maxDistance = 28;

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();

    window.addEventListener('resize', () => this.resize());
  }

  /**
   * Constrói o Supercubo Gigantesco do Modo Tiragem:
   * - Moldura externa 1.800³ + divisórias sutis dos 27 macro-setores (3×3×3)
   * - InstancedMesh de 1.100 micro-cubos indivisíveis translúcidos coloridos por setor B1
   * - Núcleo Gravitacional central (G = 100) + Dodecaedro de 20 vetores
   */
  _buildCastEnvironment() {
    const span = CAST_HALF_WORLD * 2; // 8.4

    // 1) Moldura externa do Supercubo
    const outerGeo = new THREE.BoxGeometry(span, span, span);
    const outerEdges = new THREE.EdgesGeometry(outerGeo);
    outerGeo.dispose();
    const outerMat = new THREE.LineBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0.34,
    });
    this.castGroup.add(new THREE.LineSegments(outerEdges, outerMat));

    // 2) Linhas internas sutis dividindo os 3×3×3 macro-setores de B1 (em ±span/6)
    const divPts = [];
    const cut = span / 6; // ±1.4
    const half = CAST_HALF_WORLD;
    for (const a of [-cut, cut]) {
      for (const b of [-half, -cut, cut, half]) {
        divPts.push(-half, a, b, half, a, b);
        divPts.push(a, -half, b, a, half, b);
        divPts.push(a, b, -half, a, b, half);
      }
    }
    const divGeo = new THREE.BufferGeometry();
    divGeo.setAttribute('position', new THREE.Float32BufferAttribute(divPts, 3));
    const divMat = new THREE.LineBasicMaterial({
      color: 0x475569,
      transparent: true,
      opacity: 0.14,
    });
    this.castGroup.add(new THREE.LineSegments(divGeo, divMat));

    // 3) Nuvem volumétrica de micro-cubos indivisíveis (InstancedMesh = 1 draw call!)
    // 10×10×10 = 1.000 micro-cubos representando a malha indivisível interna do supercubo
    const gridN = 10;
    const count = gridN * gridN * gridN;
    const microGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
    const microMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const inst = new THREE.InstancedMesh(microGeo, microMat, count);
    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();

    // Lookup rápido de cor do macro-bloco B1
    const b1Colors = new Map();
    for (const c of BLOCKS[0].cells) {
      b1Colors.set(`${c.x},${c.y},${c.z}`, c.color);
    }

    let idx = 0;
    const step = span / gridN;
    const start = -half + step * 0.5;
    for (let ix = 0; ix < gridN; ix++) {
      for (let iy = 0; iy < gridN; iy++) {
        for (let iz = 0; iz < gridN; iz++) {
          const px = start + ix * step;
          const py = start + iy * step;
          const pz = start + iz * step;
          dummy.position.set(px, py, pz);
          // Micro-cubos próximos ao centro ficam discretamente menores para dar foco ao núcleo
          const r = Math.hypot(px, py, pz);
          const sc = r < 1.1 ? 0.55 : 0.92;
          dummy.scale.setScalar(sc);
          dummy.updateMatrix();
          inst.setMatrixAt(idx, dummy.matrix);

          const bx = Math.min(2, Math.floor((ix / gridN) * 3));
          const by = Math.min(2, Math.floor((iy / gridN) * 3));
          const bz = Math.min(2, Math.floor((iz / gridN) * 3));
          tmpColor.set(b1Colors.get(`${bx},${by},${bz}`) || '#94a3b8');
          inst.setColorAt(idx, tmpColor);
          idx++;
        }
      }
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    this.castMicroCloud = inst;
    this.castGroup.add(inst);

    // 4) Núcleo Gravitacional Central (G = 100) + Dodecaedro de 20 Vértices
    const coreGeo = new THREE.SphereGeometry(0.28, 22, 22);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xf5d0fe,
      transparent: true,
      opacity: 0.92,
    });
    this.castCoreMesh = new THREE.Mesh(coreGeo, coreMat);
    this.castGroup.add(this.castCoreMesh);

    const coreHaloGeo = new THREE.SphereGeometry(0.55, 18, 18);
    const coreHaloMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    this.castCoreHalo = new THREE.Mesh(coreHaloGeo, coreHaloMat);
    this.castGroup.add(this.castCoreHalo);

    // Dodecaedro (20 vértices) dentro/ao redor do núcleo
    const dodecaGeo = new THREE.DodecahedronGeometry(0.68, 0);
    const dodecaEdges = new THREE.EdgesGeometry(dodecaGeo);
    dodecaGeo.dispose();
    const dodecaMat = new THREE.LineBasicMaterial({
      color: 0xe879f9,
      transparent: true,
      opacity: 0.35,
    });
    this.castDodecaMesh = new THREE.LineSegments(dodecaEdges, dodecaMat);
    this.castGroup.add(this.castDodecaMesh);

    // 20 raios vetoriais do dodecaedro (invisíveis por padrão; toggle na UI)
    this.castVectorsGroup = new THREE.Group();
    const vecPts = [];
    for (const v of DODECAHEDRON_VECTORS) {
      vecPts.push(0, 0, 0, v.x * 2.4, v.y * 2.4, v.z * 2.4);
    }
    const vecGeo = new THREE.BufferGeometry();
    vecGeo.setAttribute('position', new THREE.Float32BufferAttribute(vecPts, 3));
    const vecMat = new THREE.LineBasicMaterial({
      color: 0xf0abfc,
      transparent: true,
      opacity: 0.32,
    });
    this.castVectorsGroup.add(new THREE.LineSegments(vecGeo, vecMat));
    this.castVectorsGroup.visible = false;
    this.castGroup.add(this.castVectorsGroup);

    // 26 Focos Gravitacionais Estáticos no centro de cada macro-bloco externo de B1 (G = 35)
    this.castB1FociGroup = new THREE.Group();
    const b1FocusGeo = new THREE.OctahedronGeometry(0.085, 0);
    const b1RingGeo = new THREE.RingGeometry(0.13, 0.155, 16);
    const b1FocusMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.78,
    });
    const b1RingMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    for (const f of B1_STATIC_FOCI) {
      const holder = new THREE.Group();
      holder.position.set(f.x * CAST_SCALE, f.y * CAST_SCALE, f.z * CAST_SCALE);
      holder.add(new THREE.Mesh(b1FocusGeo, b1FocusMat));
      const ring = new THREE.Mesh(b1RingGeo, b1RingMat);
      ring.rotation.x = Math.PI / 2;
      holder.add(ring);
      this.castB1FociGroup.add(holder);
    }
    this.castB1FociGroup.visible = this.castLayers.showB1Foci;
    this.castGroup.add(this.castB1FociGroup);
  }

  setMode(mode) {
    this.mode = mode;
    const isCast = mode === 'cast';
    this.cubeGroup.visible = !isCast;
    this.castGroup.visible = isCast;

    if (isCast) {
      this.camera.position.set(8.8, 6.8, 10.6);
      this.controls.target.set(0, 0, 0);
      this.controls.update();
    } else {
      this.resetCamera();
    }
  }

  setShowVectors(show) {
    this.showVectors = show;
    this.castLayers.showVectors = show;
    this._applyCastLayerVisibility();
  }

  setCastLayers(nextLayers) {
    this.castLayers = { ...this.castLayers, ...nextLayers };
    this.showVectors = Boolean(this.castLayers.showVectors);
    this._applyCastLayerVisibility();
  }

  _isSlotMarkerVisible(slotName) {
    const L = this.castLayers;
    if (L.focusActiveSlot) {
      return this.castConstellationMode === slotName;
    }
    if (slotName === 'past') return Boolean(L.showPast);
    if (slotName === 'present') return Boolean(L.showPresent);
    if (slotName === 'future') return Boolean(L.showFuture);
    return false;
  }

  _applyCastLayerVisibility() {
    const L = this.castLayers;
    if (this.castVectorsGroup) this.castVectorsGroup.visible = Boolean(L.showVectors);
    if (this.castDodecaMesh) this.castDodecaMesh.visible = true;
    if (this.castB1FociGroup) this.castB1FociGroup.visible = Boolean(L.showB1Foci);
    if (this.castWanderGroup) this.castWanderGroup.visible = Boolean(L.showWanderFoci);
    if (this.castConstellationSegments) {
      this.castConstellationSegments.visible = Boolean(L.showConstellations);
    }
    if (this.castReachSphere) {
      if (!L.showReach) this.castReachSphere.visible = false;
      else this._recomputeCastConstellations(false);
    }
    if (this.castSim) {
      const showPast = this._isSlotMarkerVisible('past');
      const showPres = this._isSlotMarkerVisible('present');
      const showFut = this._isSlotMarkerVisible('future');
      this.castSim.nodes.forEach((node, idx) => {
        const vis = this.castNodeVisuals[idx];
        if (!vis) return;
        vis.trailLine.visible = Boolean(L.showTrails);
        vis.launchRay.visible = Boolean(L.showVectors);
        vis.pastMarker.visible = Boolean(node.past && showPast);
        vis.presentMarker.visible = Boolean(node.present && showPres);
        vis.futureMarker.visible = Boolean(node.future && showFut);
      });
    }
  }

  setConstellationMode(mode) {
    this.castConstellationMode = mode;
    this._recomputeCastConstellations(true);
    this._applyCastLayerVisibility();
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
      if (dist > 11 || dt > 380) return;

      const rect = this.canvas.getBoundingClientRect();
      this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);

      // Modo Tiragem: toque seleciona qualquer nodo em voo/órbita
      if (this.mode === 'cast') {
        if (this.castNodeVisuals.length > 0) {
          const hitMeshes = this.castNodeVisuals.map(v => v.hitMesh);
          const hits = this.raycaster.intersectObjects(hitMeshes, false);
          if (hits.length > 0) {
            const idx = hits[0].object.userData.nodeIndex;
            this.highlightCastNode(idx);
            this.onSelectNode(idx);
          }
        }
        return;
      }

      // Modo Explorar: toque seleciona cubos ativos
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

  _clearGroup(group) {
    const disposedGeos = new Set();
    const disposedMats = new Set();
    while (group.children.length > 0) {
      const obj = group.children[0];
      group.remove(obj);
      obj.traverse?.((child) => {
        if (child.geometry && !disposedGeos.has(child.geometry)) {
          disposedGeos.add(child.geometry);
          child.geometry.dispose();
        }
        if (child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          for (const m of mats) {
            if (m && !disposedMats.has(m)) {
              disposedMats.add(m);
              m.dispose();
            }
          }
        }
      });
    }
  }

  // ===== MODO EXPLORAR =====
  loadBlock(block, options = {}) {
    this._clearGroup(this.cubeGroup);
    this.cubeEntries = [];
    this.coreGroup = null;
    this.selectionBox = null;
    this.outerFrame = null;
    this.parentFrame = null;

    this.currentBlock = block;
    this.activeFloor = null;
    this.activeCategory = null;
    this.selectedCellId = null;

    const N = block.size;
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

      const basePos = new THREE.Vector3(
        (cell.x - half) * cellStep,
        (cell.y - half) * cellStep,
        (cell.z - half) * cellStep
      );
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

    const selGeo = new THREE.BoxGeometry(cubeSize * 1.12, cubeSize * 1.12, cubeSize * 1.12);
    const selEdges = new THREE.EdgesGeometry(selGeo);
    selGeo.dispose();
    const selMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.98 });
    this.selectionBox = new THREE.LineSegments(selEdges, selMat);
    this.selectionBox.visible = false;
    this.cubeGroup.add(this.selectionBox);

    const frameGeo = new THREE.BoxGeometry(totalCompactSpan + 0.35, totalCompactSpan + 0.35, totalCompactSpan + 0.35);
    const frameEdges = new THREE.EdgesGeometry(frameGeo);
    frameGeo.dispose();
    const frameColor = options.rootColor ? new THREE.Color(options.rootColor) : new THREE.Color(0x6366f1);
    const frameMat = new THREE.LineBasicMaterial({
      color: frameColor,
      transparent: true,
      opacity: options.rootColor ? 0.52 : 0.16,
    });
    this.outerFrame = new THREE.LineSegments(frameEdges, frameMat);
    this.cubeGroup.add(this.outerFrame);

    if (options.parentColor && options.parentColor !== options.rootColor) {
      const pGeo = new THREE.BoxGeometry(totalCompactSpan + 0.58, totalCompactSpan + 0.58, totalCompactSpan + 0.58);
      const pEdges = new THREE.EdgesGeometry(pGeo);
      pGeo.dispose();
      const pMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(options.parentColor),
        transparent: true,
        opacity: 0.28,
      });
      this.parentFrame = new THREE.LineSegments(pEdges, pMat);
      this.cubeGroup.add(this.parentFrame);
    }

    this._recomputeTargets();

    if (!options.keepCamera && this.mode === 'explore') {
      const targetDist = N <= 3 ? 9.6 : N === 4 ? 10.6 : 11.4;
      const dir = this.camera.position.clone().normalize();
      if (dir.lengthSq() < 0.01) dir.set(0.58, 0.48, 0.66).normalize();
      this.camera.position.copy(dir.multiplyScalar(targetDist));
      this.controls.target.set(0, 0, 0);
      this.controls.update();
    }
  }

  setExplosion(val) {
    this.explosion = Math.max(0, Math.min(1, val));
    this._recomputeTargets();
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
        entry.mat.emissiveIntensity = entry.cell.id === this.selectedCellId ? 0.65 : (entry.isCore ? 0.55 : 0.22);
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
        entry.mat.emissiveIntensity = entry.isCore ? 0.55 : 0.22;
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
    if (this.outerFrame) this.outerFrame.scale.setScalar(scale);
    if (this.parentFrame) this.parentFrame.scale.setScalar(scale);
  }

  // ===== MODO TIRAGEM (SUPERCUBO FÍSICO) =====
  startCastSimulation(sim) {
    this._clearGroup(this.castDynamicGroup);
    this.castNodeVisuals = [];
    this.castConstellationSegments = null;
    this.castReachSphere = null;
    this.castWanderGroup = null;
    this.castWanderVisuals = [];
    this.lastConstellationGraph = null;
    this.castSim = sim;
    this.selectedCastNodeIdx = 0;

    // Alinha o dodecaedro visual e seus 20 vetores à rotação 3D sorteada nesta tiragem
    if (sim.dodecaQuat) {
      const { x, y, z, w } = sim.dodecaQuat;
      if (this.castDodecaMesh) this.castDodecaMesh.quaternion.set(x, y, z, w);
      if (this.castVectorsGroup) this.castVectorsGroup.quaternion.set(x, y, z, w);
    }

    // Nodo é um ponto mínimo (r=0.055), visivelmente menor que o bloco indivisível ao redor (0.24)
    const orbGeo = new THREE.SphereGeometry(0.055, 14, 14);
    const haloGeo = new THREE.SphereGeometry(0.115, 12, 12);
    const hitGeo = new THREE.SphereGeometry(0.52, 10, 10);
    const cellBoxBase = new THREE.BoxGeometry(0.24, 0.24, 0.24);
    const cellBoxGeo = new THREE.EdgesGeometry(cellBoxBase);
    cellBoxBase.dispose();
    const pastGeo = new THREE.TetrahedronGeometry(0.095, 0);
    const presentBoxBase = new THREE.BoxGeometry(0.20, 0.20, 0.20);
    const presentGeo = new THREE.EdgesGeometry(presentBoxBase);
    presentBoxBase.dispose();
    const futureGeo = new THREE.OctahedronGeometry(0.12, 0);

    // Materiais compartilhados entre todos os nodos (reduz alocações e estado WebGL)
    const sharedOrbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const sharedHitMat = new THREE.MeshBasicMaterial({ visible: false });
    const sharedPastMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, wireframe: true, transparent: true, opacity: 0.9 });
    const sharedPresentMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.95 });
    const sharedFutureMat = new THREE.MeshBasicMaterial({ color: 0xe879f9, wireframe: true, transparent: true, opacity: 0.95 });

    sim.nodes.forEach((node, idx) => {
      const colorHex = NODE_PALETTE[idx % NODE_PALETTE.length];

      // Ponto mínimo do nodo + halo sutil + caixa do bloco indivisível atual (maior que o nodo)
      const mesh = new THREE.Mesh(orbGeo, sharedOrbMat);
      const haloMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      mesh.add(halo);

      const cellWire = new THREE.LineSegments(
        cellBoxGeo,
        new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.85 })
      );
      mesh.add(cellWire);

      const hitMesh = new THREE.Mesh(hitGeo, sharedHitMat);
      hitMesh.userData.nodeIndex = idx;
      mesh.add(hitMesh);

      mesh.position.set(
        node.pos.x * CAST_SCALE,
        node.pos.y * CAST_SCALE,
        node.pos.z * CAST_SCALE
      );
      this.castDynamicGroup.add(mesh);

      // Rastro 3D da trajetória com buffer pré-alocado (zero alocação por frame)
      const trailPositions = new Float32Array(MAX_TRAIL_POINTS * 3);
      const trailGeo = new THREE.BufferGeometry();
      const trailPosAttr = new THREE.BufferAttribute(trailPositions, 3);
      trailPosAttr.setUsage(THREE.DynamicDrawUsage);
      trailGeo.setAttribute('position', trailPosAttr);
      trailGeo.setDrawRange(0, 0);
      const trailMat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.68,
      });
      const trailLine = new THREE.Line(trailGeo, trailMat);
      trailLine.frustumCulled = false;
      this.castDynamicGroup.add(trailLine);

      // Raio de lançamento inicial do dodecaedro
      const rayGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(node.launchVec.x * 1.4, node.launchVec.y * 1.4, node.launchVec.z * 1.4),
      ]);
      const rayMat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.45,
      });
      const launchRay = new THREE.Line(rayGeo, rayMat);
      this.castDynamicGroup.add(launchRay);

      // 3 Marcadores Temporais: Passado (+50%), Presente (0%), Futuro (-50% ou Órbita Estável)
      const pastMarker = new THREE.Mesh(pastGeo, sharedPastMat);
      pastMarker.visible = false;
      this.castDynamicGroup.add(pastMarker);

      const presentMarker = new THREE.LineSegments(presentGeo, sharedPresentMat);
      presentMarker.visible = false;
      this.castDynamicGroup.add(presentMarker);

      const futureMarker = new THREE.Mesh(futureGeo, sharedFutureMat);
      futureMarker.visible = false;
      this.castDynamicGroup.add(futureMarker);

      this.castNodeVisuals.push({
        index: idx,
        colorHex,
        mesh,
        halo,
        haloMat,
        cellWire,
        hitMesh,
        trailLine,
        trailPositions,
        trailPosAttr,
        lastTrailVersion: -1,
        launchRay,
        pastMarker,
        presentMarker,
        futureMarker,
      });
    });

    // Segmentos dinâmicos de múltiplas constelações emergentes com buffers pré-alocados
    const constGeo = new THREE.BufferGeometry();
    const constPosAttr = new THREE.BufferAttribute(new Float32Array(MAX_CONSTELLATION_EDGES * 6), 3);
    const constColAttr = new THREE.BufferAttribute(new Float32Array(MAX_CONSTELLATION_EDGES * 6), 3);
    constPosAttr.setUsage(THREE.DynamicDrawUsage);
    constColAttr.setUsage(THREE.DynamicDrawUsage);
    constGeo.setAttribute('position', constPosAttr);
    constGeo.setAttribute('color', constColAttr);
    constGeo.setDrawRange(0, 0);
    const constMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
    });
    this.castConstellationSegments = new THREE.LineSegments(constGeo, constMat);
    this.castConstellationSegments.frustumCulled = false;
    this.castDynamicGroup.add(this.castConstellationSegments);

    // Esfera sutil de alcance de conexão do nodo selecionado
    const reachGeo = new THREE.SphereGeometry(1, 20, 14);
    const reachEdges = new THREE.EdgesGeometry(reachGeo, 20);
    reachGeo.dispose();
    const reachMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    this.castReachSphere = new THREE.LineSegments(reachEdges, reachMat);
    this.castReachSphere.visible = false;
    this.castDynamicGroup.add(this.castReachSphere);

    // 3 Focos Gravitacionais Errantes (G = 10) + suas órbitas geométricas aleatórias
    this.castWanderGroup = new THREE.Group();
    this.castWanderVisuals = [];
    if (sim.wanderingFoci && sim.wanderingFoci.length > 0) {
      const wOrbGeo = new THREE.SphereGeometry(0.08, 12, 12);
      const wHaloGeo = new THREE.SphereGeometry(0.17, 10, 10);
      for (const w of sim.wanderingFoci) {
        const col = new THREE.Color(w.color);
        const wMesh = new THREE.Mesh(wOrbGeo, new THREE.MeshBasicMaterial({ color: col }));
        const wHalo = new THREE.Mesh(
          wHaloGeo,
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.28, depthWrite: false })
        );
        wMesh.add(wHalo);
        wMesh.position.set(w.pos.x * CAST_SCALE, w.pos.y * CAST_SCALE, w.pos.z * CAST_SCALE);
        this.castWanderGroup.add(wMesh);

        // Curva geométrica da órbita
        if (w.orbitPreview && w.orbitPreview.length > 1) {
          const pts = w.orbitPreview.map(
            (p) => new THREE.Vector3(p.x * CAST_SCALE, p.y * CAST_SCALE, p.z * CAST_SCALE)
          );
          const loopGeo = new THREE.BufferGeometry().setFromPoints(pts);
          const loopMat = new THREE.LineBasicMaterial({
            color: col,
            transparent: true,
            opacity: 0.22,
            depthWrite: false,
          });
          this.castWanderGroup.add(new THREE.Line(loopGeo, loopMat));
        }

        this.castWanderVisuals.push({ mesh: wMesh, halo: wHalo });
      }
    }
    this.castWanderGroup.visible = Boolean(this.castLayers.showWanderFoci);
    this.castDynamicGroup.add(this.castWanderGroup);

    this.highlightCastNode(0);
    this._recomputeCastConstellations(true);
    this._applyCastLayerVisibility();
  }

  _getNodeSampleForConstellation(node) {
    const m = this.castConstellationMode;
    if (m === 'past') return node.past ? { pos: node.past.pos, resolved: node.past.resolved } : null;
    if (m === 'present') return node.present ? { pos: node.present.pos, resolved: node.present.resolved } : null;
    if (m === 'future') return node.future ? { pos: node.future.pos, resolved: node.future.resolved } : null;
    return null;
  }

  _recomputeCastConstellations(force = false) {
    if (!this.castSim || !this.castConstellationSegments) return;
    const items = this.castSim.nodes.map((node) => {
      const s = this._getNodeSampleForConstellation(node);
      return s ? { index: node.index, pos: s.pos, resolved: s.resolved } : null;
    });

    const graph = buildEmergingConstellations(items);
    this.lastConstellationGraph = graph;

    // Atualiza geometria LineSegments in-place (sem alocar novos Float32Array a cada tick)
    const edgeCount = Math.min(graph.edges.length, MAX_CONSTELLATION_EDGES);
    const posAttr = this.castConstellationSegments.geometry.getAttribute('position');
    const colAttr = this.castConstellationSegments.geometry.getAttribute('color');
    const posArr = posAttr.array;
    const colArr = colAttr.array;
    const tmpCol = this._tmpColor;

    for (let i = 0; i < edgeCount; i++) {
      const e = graph.edges[i];
      const pa = items[e.a].pos;
      const pb = items[e.b].pos;
      const off = i * 6;
      posArr[off] = pa.x * CAST_SCALE;
      posArr[off + 1] = pa.y * CAST_SCALE;
      posArr[off + 2] = pa.z * CAST_SCALE;
      posArr[off + 3] = pb.x * CAST_SCALE;
      posArr[off + 4] = pb.y * CAST_SCALE;
      posArr[off + 5] = pb.z * CAST_SCALE;

      tmpCol.set(e.color);
      colArr[off] = tmpCol.r;
      colArr[off + 1] = tmpCol.g;
      colArr[off + 2] = tmpCol.b;
      colArr[off + 3] = tmpCol.r;
      colArr[off + 4] = tmpCol.g;
      colArr[off + 5] = tmpCol.b;
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    this.castConstellationSegments.geometry.setDrawRange(0, edgeCount * 2);

    // Atualiza esfera de alcance do nodo selecionado
    if (this.castReachSphere && this.selectedCastNodeIdx !== null) {
      const idx = this.selectedCastNodeIdx;
      const item = items[idx];
      const reach = graph.nodeReaches[idx];
      if (item && reach && this.castLayers.showReach) {
        this.castReachSphere.visible = true;
        this.castReachSphere.position.set(
          item.pos.x * CAST_SCALE,
          item.pos.y * CAST_SCALE,
          item.pos.z * CAST_SCALE
        );
        this.castReachSphere.scale.setScalar(reach.radius * CAST_SCALE);
        const gIdx = graph.nodeGroupMap[idx];
        const colHex = gIdx >= 0 ? graph.constellations[gIdx].color : '#94a3b8';
        this.castReachSphere.material.color.set(colHex);
      } else {
        this.castReachSphere.visible = false;
      }
    }

    if (force) {
      this.onCastTick(this.castSim, graph);
    }
  }

  highlightCastNode(idx) {
    this.selectedCastNodeIdx = idx;
    this.castNodeVisuals.forEach((v, i) => {
      const sel = i === idx;
      v.mesh.scale.setScalar(sel ? 1.38 : 1.0);
      v.haloMat.opacity = sel ? 0.72 : 0.36;
      v.trailLine.material.opacity = sel ? 0.95 : 0.34;
    });
    this._recomputeCastConstellations(false);
  }

  clearCastSimulation() {
    this._clearGroup(this.castDynamicGroup);
    this.castNodeVisuals = [];
    this.castConstellationSegments = null;
    this.castReachSphere = null;
    this.castWanderGroup = null;
    this.castWanderVisuals = [];
    this.lastConstellationGraph = null;
    this.castSim = null;
    this.selectedCastNodeIdx = null;
  }

  resetCamera() {
    if (this.mode === 'cast') {
      this.camera.position.set(8.8, 6.8, 10.6);
    } else {
      const N = this._gridN || 3;
      const d = N <= 3 ? 9.6 : N === 4 ? 10.6 : 11.4;
      this.camera.position.set(d * 0.58, d * 0.48, d * 0.66);
    }
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  _animate() {
    requestAnimationFrame(() => this._animate());

    const now = performance.now();
    const dt = Math.min(0.05, (now - this._lastClock) / 1000);
    this._lastClock = now;
    const t = now * 0.001;

    if (this.starfield) {
      this.starfield.rotation.y = t * 0.012;
    }

    if (this.mode === 'explore') {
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
        this.coreGroup.scale.setScalar(1 + Math.sin(t * 3.2) * 0.1);
      }
    } else {
      // Animação do Núcleo Gravitacional + Dodecaedro (mantém rotação exata da tiragem!)
      if (this.castCoreHalo) {
        this.castCoreHalo.scale.setScalar(1 + Math.sin(t * 3.4) * 0.14);
      }
      if (this.castDodecaMesh && !this.castSim) {
        this.castDodecaMesh.rotation.y = t * 0.28;
        this.castDodecaMesh.rotation.x = t * 0.16;
      }

      // Passo físico real do Modo Tiragem
      if (this.castSim) {
        const wasStagePaused = this.castSim.stagePaused;
        stepCastSimulation(this.castSim, dt);

        // Atualiza posição visual dos 3 Focos Gravitacionais Errantes (G = 10)
        if (this.castSim.wanderingFoci && this.castWanderVisuals.length > 0) {
          this.castSim.wanderingFoci.forEach((w, idx) => {
            const wv = this.castWanderVisuals[idx];
            if (!wv) return;
            wv.mesh.position.set(w.pos.x * CAST_SCALE, w.pos.y * CAST_SCALE, w.pos.z * CAST_SCALE);
            wv.halo.scale.setScalar(1 + Math.sin(t * 5.2 + idx * 2.1) * 0.22);
          });
        }

        const showPast = this._isSlotMarkerVisible('past');
        const showPres = this._isSlotMarkerVisible('present');
        const showFut = this._isSlotMarkerVisible('future');

        this.castSim.nodes.forEach((node, idx) => {
          const vis = this.castNodeVisuals[idx];
          if (!vis) return;

          const wx = node.pos.x * CAST_SCALE;
          const wy = node.pos.y * CAST_SCALE;
          const wz = node.pos.z * CAST_SCALE;
          vis.mesh.position.set(wx, wy, wz);
          vis.halo.scale.setScalar(1 + Math.sin(t * 4.5 + idx) * 0.16);
          vis.cellWire.rotation.y = t * 0.9 + idx;

          // Atualiza rastro 3D in-place apenas quando um novo ponto foi adicionado
          if (vis.lastTrailVersion !== node.trailVersion && node.trail.length >= 2) {
            vis.lastTrailVersion = node.trailVersion;
            const len = Math.min(node.trail.length, MAX_TRAIL_POINTS);
            const arr = vis.trailPositions;
            for (let i = 0; i < len; i++) {
              arr[i * 3] = node.trail[i].x * CAST_SCALE;
              arr[i * 3 + 1] = node.trail[i].y * CAST_SCALE;
              arr[i * 3 + 2] = node.trail[i].z * CAST_SCALE;
            }
            vis.trailPosAttr.needsUpdate = true;
            vis.trailLine.geometry.setDrawRange(0, len);
          }

          vis.launchRay.material.opacity = Math.max(0.06, 0.50 - node.age * 0.25);

          if (node.past) {
            vis.pastMarker.visible = showPast;
            vis.pastMarker.position.set(
              node.past.pos.x * CAST_SCALE,
              node.past.pos.y * CAST_SCALE,
              node.past.pos.z * CAST_SCALE
            );
            vis.pastMarker.rotation.y = t * 1.1;
          }
          if (node.present) {
            vis.presentMarker.visible = showPres;
            vis.presentMarker.position.set(
              node.present.pos.x * CAST_SCALE,
              node.present.pos.y * CAST_SCALE,
              node.present.pos.z * CAST_SCALE
            );
            vis.presentMarker.rotation.y = -t * 0.8;
          }
          if (node.future) {
            vis.futureMarker.visible = showFut;
            vis.futureMarker.position.set(
              node.future.pos.x * CAST_SCALE,
              node.future.pos.y * CAST_SCALE,
              node.future.pos.z * CAST_SCALE
            );
            vis.futureMarker.rotation.y = t * 1.5;
            vis.futureMarker.rotation.x = t * 0.7;
          }
        });

        // Detecta trava automática ao completar Passado / Presente / Futuro de todos os nodos
        if (!wasStagePaused && this.castSim.stagePaused) {
          if (this.castSim.stage === 'at_past') this.castConstellationMode = 'past';
          else if (this.castSim.stage === 'at_present') this.castConstellationMode = 'present';
          else if (this.castSim.stage === 'at_future') this.castConstellationMode = 'future';
          this._recomputeCastConstellations(true);
          this._applyCastLayerVisibility();
          this.onStagePause(this.castSim);
        } else {
          // Recalcula constelações emergentes por alcance + afinidade a ~6 Hz (super fluido e leve)
          if (now - this._lastConstellationPush >= 160) {
            this._lastConstellationPush = now;
            this._recomputeCastConstellations(false);
          }

          // Notifica UI de telemetria a ~5 Hz
          if (now - this._lastTelemetryPush >= 200) {
            this._lastTelemetryPush = now;
            this.onCastTick(this.castSim, this.lastConstellationGraph);
          }
        }
      }
    }

    this.controls.update();
    if (this.renderer) this.renderer.render(this.scene, this.camera);
  }
}

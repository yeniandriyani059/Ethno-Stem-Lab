import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { BambooSlatSpec } from '../types/lab';
import { computeIllustrativeHz } from '../utils/labLogic';

export type CameraPreset = 'front' | 'side' | 'top' | 'reset';

interface Calung3DCanvasProps {
  mode: 'lab' | 'workshop';
  slats: BambooSlatSpec[];
  workshopSlots: (string | null)[];
  selectedSlatId: string;
  selectedSlotIndex: number | null;
  onSelectSlat?: (slatId: string) => void;
  onStrikeSlat?: (slat: BambooSlatSpec, illustrativeHz: number) => void;
  onSelectSlot?: (slotIndex: number) => void;
  onAssignSlot?: (slotIndex: number, slatId: string) => void;
  cameraPresetTrigger?: { preset: CameraPreset; seq: number } | null;
  strikeTrigger?: { slatId: string; seq: number } | null;
}

const SLOT_X_POSITIONS = [-1.24, -0.62, 0, 0.62, 1.24];
const STAGING_Z = 1.48;
const FRAME_TOP_Y = 2.08;
const FRAME_BASE_Y = 0;

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createWoodGrainTexture(baseHex: string, streakHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 64; i++) {
    const y = (i / 64) * 256;
    ctx.strokeStyle = streakHex;
    ctx.globalAlpha = 0.08 + (i % 5) * 0.03;
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + Math.sin(i) * 6, 170, y - Math.cos(i) * 6, 256, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createBambooTexture(baseHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Serat vertikal bambu
  for (let x = 0; x < 256; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(40, 32, 12, 0.14)' : 'rgba(255, 248, 210, 0.08)';
    ctx.fillRect(x, 0, 2, 256);
  }
  // Garis ruas bambu
  ctx.fillStyle = 'rgba(54, 42, 16, 0.42)';
  ctx.fillRect(0, 122, 256, 7);
  ctx.fillStyle = 'rgba(255, 240, 180, 0.22)';
  ctx.fillRect(0, 129, 256, 3);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0,0,0,0.55)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

/**
 * Membuat Geometri Bilah Bambu Berongga (Hollow Bamboo Tube) menggunakan LatheGeometry
 * sehingga terlihat rongga dalam, bibir bevel atas, ruas bambu, dan sekat bawah yang nyata.
 */
function buildHollowBambooGeometry(): THREE.LatheGeometry {
  const outerR = 1.0;
  const innerR = 0.72;
  const points: THREE.Vector2[] = [
    // Pusat luar bawah (terbuka sebagian / sekat ruas)
    new THREE.Vector2(0.01, -0.5),
    new THREE.Vector2(outerR * 0.96, -0.5),
    new THREE.Vector2(outerR, -0.45),
    // Dinding luar + tonjolan ruas di tengah
    new THREE.Vector2(outerR, -0.05),
    new THREE.Vector2(outerR * 1.06, 0.0),
    new THREE.Vector2(outerR, 0.05),
    // Bibir atas bambu
    new THREE.Vector2(outerR, 0.47),
    new THREE.Vector2(outerR * 0.94, 0.5),
    new THREE.Vector2(innerR, 0.5),
    new THREE.Vector2(innerR, 0.46),
    // Rongga dalam turun ke sekat bawah
    new THREE.Vector2(innerR, -0.34),
    new THREE.Vector2(0.01, -0.34),
  ];
  const geo = new THREE.LatheGeometry(points, 24);
  geo.computeVertexNormals();
  return geo;
}

export const Calung3DCanvas: React.FC<Calung3DCanvasProps> = ({
  mode,
  slats,
  workshopSlots,
  selectedSlatId,
  selectedSlotIndex,
  onSelectSlat,
  onStrikeSlat,
  onSelectSlot,
  onAssignSlot,
  cameraPresetTrigger,
  strikeTrigger,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  // Refs untuk mencegah re-mount WebGLRenderer saat state React berubah
  const propsRef = useRef({
    mode,
    slats,
    workshopSlots,
    selectedSlatId,
    selectedSlotIndex,
    onSelectSlat,
    onStrikeSlat,
    onSelectSlot,
    onAssignSlot,
  });
  propsRef.current = {
    mode,
    slats,
    workshopSlots,
    selectedSlatId,
    selectedSlotIndex,
    onSelectSlat,
    onStrikeSlat,
    onSelectSlot,
    onAssignSlot,
  };

  const sceneSyncRef = useRef<{
    syncProps: () => void;
    triggerStrike: (slatId: string) => void;
    setCameraPreset: (preset: CameraPreset) => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const canvas = renderer.domElement;
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const handleContextRestored = () => {
      setWebglError(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 720, container.clientHeight || 420);
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0c2419');
    scene.fog = new THREE.FogExp2('#0c2419', 0.048);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const isWorkshop = propsRef.current.mode === 'workshop';
    const initW = container.clientWidth || 720;
    const initH = container.clientHeight || 420;
    const initAspect = initW / initH;
    const computeResponsiveFov = (aspect: number) => {
      const baseTan = Math.tan(THREE.MathUtils.degToRad(40 / 2));
      const targetAspect = 1.62;
      if (aspect >= targetAspect) return 40;
      const neededTan = baseTan * (targetAspect / Math.max(0.65, aspect));
      return Math.min(72, THREE.MathUtils.radToDeg(2 * Math.atan(neededTan)));
    };

    const camera = new THREE.PerspectiveCamera(
      computeResponsiveFov(initAspect),
      initAspect,
      0.1,
      60,
    );
    camera.position.set(
      isWorkshop ? 0.08 : 0.05,
      isWorkshop ? 1.72 : 1.52,
      isWorkshop ? 3.68 : 3.35,
    );

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.target.set(0, isWorkshop ? 0.96 : 1.08, isWorkshop ? 0.22 : 0);
    controls.minDistance = 1.65;
    controls.maxDistance = 6.8;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minPolarAngle = 0.2;

    // 3-Point Warm/Cool Lighting Rig
    const hemiLight = new THREE.HemisphereLight('#b9e4c9', '#3d2817', 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff1d0', 1.85);
    keyLight.position.set(4.5, 6.5, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#86efac', 0.65);
    rimLight.position.set(-4, 3.5, -4);
    scene.add(rimLight);

    // Procedural Textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const woodTex = createWoodGrainTexture('#6e4425', '#3d210f');
    woodTex.anisotropy = maxAniso;
    const darkWoodTex = createWoodGrainTexture('#3c2414', '#221208');
    darkWoodTex.anisotropy = maxAniso;
    const contactShadowTex = createContactShadowTexture();

    // Meja Kayu Bengkel & Panggung Hutan Bambu
    const stageGroup = new THREE.Group();
    const tableGeo = new THREE.CylinderGeometry(4.4, 4.6, 0.28, 32);
    const tableMat = new THREE.MeshStandardMaterial({
      map: darkWoodTex,
      roughness: 0.78,
      metalness: 0.05,
    });
    const tableMesh = new THREE.Mesh(tableGeo, tableMat);
    tableMesh.position.y = -0.14;
    tableMesh.receiveShadow = true;
    stageGroup.add(tableMesh);

    const brassTrimGeo = new THREE.TorusGeometry(4.42, 0.035, 10, 48);
    brassTrimGeo.rotateX(Math.PI / 2);
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#d99b26',
      roughness: 0.28,
      metalness: 0.85,
    });
    const brassTrim = new THREE.Mesh(brassTrimGeo, brassMat);
    brassTrim.position.y = -0.01;
    stageGroup.add(brassTrim);

    // Contact shadow grounding plane
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 2.8),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, 0.015, 0);
    stageGroup.add(shadowPlane);
    scene.add(stageGroup);

    // Rangka Kayu Calung (Composite 10-part THREE.Group)
    const frameGroup = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.62,
      metalness: 0.08,
    });
    const pegMat = new THREE.MeshStandardMaterial({
      color: '#d99b26',
      roughness: 0.35,
      metalness: 0.72,
    });

    // Kaki A-frame kiri & kanan + balok penopang bawah
    const sidePositions = [-1.72, 1.72];
    sidePositions.forEach((sx) => {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 1.1), frameMat);
      foot.position.set(sx, 0.05, 0);
      foot.castShadow = true;
      foot.receiveShadow = true;
      frameGroup.add(foot);

      const frontLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 2.18, 12), frameMat);
      frontLeg.position.set(sx, 1.07, 0.23);
      frontLeg.rotation.x = -0.11;
      frontLeg.castShadow = true;
      frameGroup.add(frontLeg);

      const backLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 2.18, 12), frameMat);
      backLeg.position.set(sx, 1.07, -0.23);
      backLeg.rotation.x = 0.11;
      backLeg.castShadow = true;
      frameGroup.add(backLeg);

      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), pegMat);
      cap.position.set(sx, FRAME_TOP_Y + 0.08, 0);
      frameGroup.add(cap);
    });

    // Palang atas & palang pengikat tengah rangka kayu
    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.7, 16), frameMat);
    topBar.rotation.z = Math.PI / 2;
    topBar.position.set(0, FRAME_TOP_Y, 0);
    topBar.castShadow = true;
    frameGroup.add(topBar);

    const midRearBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.6, 12), frameMat);
    midRearBar.rotation.z = Math.PI / 2;
    midRearBar.position.set(0, 0.42, -0.22);
    midRearBar.castShadow = true;
    frameGroup.add(midRearBar);

    scene.add(frameGroup);

    // Tali Pengikat & Indikator Slot (5 slot pada rangka)
    const ropeMat = new THREE.MeshStandardMaterial({
      color: '#d4b483',
      roughness: 0.88,
      metalness: 0.02,
    });
    const slotGroups: THREE.Group[] = [];
    const slotHitTargets: THREE.Mesh[] = [];
    const ropeMeshes: THREE.Group[] = [];

    const slotRingMatDefault = new THREE.MeshStandardMaterial({
      color: '#d99b26',
      emissive: '#4d3305',
      emissiveIntensity: 0.5,
      roughness: 0.4,
      metalness: 0.6,
    });

    SLOT_X_POSITIONS.forEach((sx, idx) => {
      const slotGroup = new THREE.Group();
      slotGroup.position.set(sx, FRAME_TOP_Y, 0);

      // Pin gantungan kayu di palang atas
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 10), pegMat);
      pin.rotation.x = Math.PI / 2;
      slotGroup.add(pin);

      // Cincin slot target (terlihat jelas di mode workshop)
      const ringGeo = new THREE.TorusGeometry(0.18, 0.026, 10, 24);
      const ringMesh = new THREE.Mesh(ringGeo, slotRingMatDefault.clone());
      ringMesh.position.set(0, -0.42, 0);
      slotGroup.add(ringMesh);

      // Hit target tak terlihat yang mudah diklik/disentuh/drop
      const hitMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 1.75, 0.55),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      hitMesh.position.set(0, -0.85, 0);
      hitMesh.userData = { type: 'slot', slotIndex: idx, ringMesh };
      slotGroup.add(hitMesh);
      slotHitTargets.push(hitMesh);
      slotGroups.push(slotGroup);
      scene.add(slotGroup);

      // Tali pengikat melingkar (muncul saat bilah terpasang di slot ini)
      const ropeGroup = new THREE.Group();
      const curveL = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx - 0.14, FRAME_TOP_Y + 0.04, -0.06),
        new THREE.Vector3(sx - 0.14, FRAME_TOP_Y - 0.22, 0.14),
        new THREE.Vector3(sx + 0.14, FRAME_TOP_Y - 0.22, 0.14),
        new THREE.Vector3(sx + 0.14, FRAME_TOP_Y + 0.04, -0.06),
      ]);
      const tubeGeoL = new THREE.TubeGeometry(curveL, 18, 0.018, 8, false);
      const ropeMesh = new THREE.Mesh(tubeGeoL, ropeMat);
      ropeMesh.castShadow = true;
      ropeGroup.add(ropeMesh);
      ropeMeshes.push(ropeGroup);
      scene.add(ropeGroup);
    });

    // Rak Panggung Bawah di Mode Workshop untuk bilah yang belum dipasang
    const trayGroup = new THREE.Group();
    const trayBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 0.85), frameMat);
    trayBase.position.set(0, 0.04, STAGING_Z);
    trayBase.receiveShadow = true;
    trayGroup.add(trayBase);
    scene.add(trayGroup);

    // 5 Bilah Bambu Berongga (LatheGeometry + Cavity + Bamboo Node + Inner Darkness)
    const sharedHollowGeo = buildHollowBambooGeometry();
    const slatVisuals = new Map<
      string,
      {
        group: THREE.Group;
        mesh: THREE.Mesh;
        innerRim: THREE.Mesh;
        material: THREE.MeshStandardMaterial;
        targetPos: THREE.Vector3;
        targetRotX: number;
        vibAmp: number;
        vibPhase: number;
      }
    >();

    const clickableSlats: THREE.Mesh[] = [];
    const bambooTextures: THREE.CanvasTexture[] = [];

    propsRef.current.slats.forEach((spec, idx) => {
      const tex = createBambooTexture(spec.woodTone);
      tex.anisotropy = maxAniso;
      bambooTextures.push(tex);

      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        color: '#ffffff',
        roughness: 0.48,
        metalness: 0.04,
      });

      const slatGroup = new THREE.Group();
      const tubeMesh = new THREE.Mesh(sharedHollowGeo, mat);
      tubeMesh.castShadow = true;
      tubeMesh.receiveShadow = true;
      tubeMesh.userData = { type: 'slat', slatId: spec.id };
      slatGroup.add(tubeMesh);
      clickableSlats.push(tubeMesh);

      // Gelang rongga gelap di mulut atas agar lubang bambu sangat terbaca
      const innerRim = new THREE.Mesh(
        new THREE.CircleGeometry(0.7, 20),
        new THREE.MeshBasicMaterial({ color: '#1b1109', side: THREE.DoubleSide }),
      );
      innerRim.rotation.x = -Math.PI / 2;
      innerRim.position.y = 0.34;
      slatGroup.add(innerRim);

      // Cincin tali simpul di badan atas bilah
      const cordRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.03, 0.045, 8, 22),
        ropeMat,
      );
      cordRing.rotation.x = Math.PI / 2;
      cordRing.position.y = 0.36;
      slatGroup.add(cordRing);

      const initHScale = 1.02 + ((spec.lengthCm - 20) / 40) * 1.18;
      const initRScale = 0.12 + ((spec.diameterCm - 3) / 4) * 0.088;
      slatGroup.scale.set(initRScale, initHScale, initRScale);
      const initY = Math.max(0.54, FRAME_TOP_Y - 0.18 - 0.36 * initHScale);
      slatGroup.position.set(SLOT_X_POSITIONS[idx], initY, 0);

      scene.add(slatGroup);
      slatVisuals.set(spec.id, {
        group: slatGroup,
        mesh: tubeMesh,
        innerRim,
        material: mat,
        targetPos: new THREE.Vector3(SLOT_X_POSITIONS[idx], initY, 0),
        targetRotX: 0,
        vibAmp: 0,
        vibPhase: 0,
      });
    });

    // Pemukul Kayu & Kepala Kain (Mallet Group) — posisi istirahat di samping kanan depan
    const malletPivot = new THREE.Group();
    malletPivot.position.set(1.75, 1.05, 1.25);
    const malletHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.038, 0.92, 12),
      frameMat,
    );
    malletHandle.rotation.x = Math.PI / 2;
    malletHandle.position.z = 0.42;
    malletHandle.castShadow = true;
    malletPivot.add(malletHandle);

    const malletHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.115, 16, 16),
      new THREE.MeshStandardMaterial({
        color: '#ede0c8',
        roughness: 0.72,
        metalness: 0.05,
      }),
    );
    malletHead.scale.set(1, 0.88, 1.15);
    malletHead.position.z = -0.04;
    malletHead.castShadow = true;
    malletPivot.add(malletHead);

    const malletBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.042, 0.012, 8, 16),
      pegMat,
    );
    malletBand.position.z = 0.06;
    malletPivot.add(malletBand);
    scene.add(malletPivot);

    // State animasi & kamera (tanpa React setState per frame)
    let malletSwing = 0; // >0 aktif memukul
    let malletTargetX = 1.75;
    let malletTargetY = 1.05;
    let cameraGoalPos: THREE.Vector3 | null = null;
    let cameraGoalTarget: THREE.Vector3 | null = null;
    let isInitialSync = true;

    // Drag & Drop State in 3D Workshop
    let draggingSlatId: string | null = null;
    let hoveredSlotIdx: number | null = null;
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.45);
    const _raycaster = new THREE.Raycaster();
    const _pointer = new THREE.Vector2();
    const _hitPoint = new THREE.Vector3();

    // Render loop & on-demand coalescing (software-WebGL safe)
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function syncPropsToScene() {
      const {
        mode: curMode,
        slats: curSlats,
        workshopSlots: curSlots,
        selectedSlatId: curSelSlat,
        selectedSlotIndex: curSelSlot,
      } = propsRef.current;

      trayGroup.visible = curMode === 'workshop';

      // Update rope & slot rings
      SLOT_X_POSITIONS.forEach((_, idx) => {
        const occupied = curMode === 'lab' || curSlots[idx] !== null;
        ropeMeshes[idx].visible = occupied;
        const slotGrp = slotGroups[idx];
        const hitTarget = slotHitTargets[idx];
        const ring = hitTarget.userData.ringMesh as THREE.Mesh;
        const ringMat = ring.material as THREE.MeshStandardMaterial;

        if (curMode === 'workshop') {
          ring.visible = !curSlots[idx] || curSelSlot === idx || hoveredSlotIdx === idx;
          if (hoveredSlotIdx === idx || curSelSlot === idx) {
            ringMat.color.set('#f3c45b');
            ringMat.emissive.set('#d99b26');
            ringMat.emissiveIntensity = 1.2;
          } else {
            ringMat.color.set('#34d399');
            ringMat.emissive.set('#064e3b');
            ringMat.emissiveIntensity = 0.5;
          }
          slotGrp.visible = true;
        } else {
          ring.visible = false;
          slotGrp.visible = true;
        }
      });

      // Update 5 bamboo slats scale & target position
      curSlats.forEach((spec, idx) => {
        const vis = slatVisuals.get(spec.id);
        if (!vis) return;

        // Skala fisik dari panjang (cm) & diameter (cm) — diperbesar agar jelas diamati
        const hScale = 1.02 + ((spec.lengthCm - 20) / 40) * 1.18;
        const rScale = 0.12 + ((spec.diameterCm - 3) / 4) * 0.088;
        vis.group.scale.set(rScale, hScale, rScale);

        // Highlight bilah terpilih
        if (spec.id === curSelSlat) {
          vis.material.emissive.set('#3b2f0b');
          vis.material.emissiveIntensity = 0.6;
        } else {
          vis.material.emissive.set('#000000');
          vis.material.emissiveIntensity = 0;
        }

        if (curMode === 'lab') {
          const x = SLOT_X_POSITIONS[idx];
          const mountedY = Math.max(0.54, FRAME_TOP_Y - 0.18 - 0.36 * hScale);
          vis.targetPos.set(x, mountedY, 0);
          vis.targetRotX = 0;
        } else {
          const assignedSlot = curSlots.indexOf(spec.id);
          if (assignedSlot !== -1) {
            const x = SLOT_X_POSITIONS[assignedSlot];
            const mountedY = Math.max(0.54, FRAME_TOP_Y - 0.18 - 0.36 * hScale);
            vis.targetPos.set(x, mountedY, 0);
            vis.targetRotX = 0;
          } else {
            // Letakkan berjejer rapi di rak staging depan
            const x = SLOT_X_POSITIONS[idx];
            vis.targetPos.set(x, 0.24, STAGING_Z);
            vis.targetRotX = Math.PI / 2;
          }
        }

        if (isInitialSync || curMode === 'lab') {
          vis.group.position.copy(vis.targetPos);
          vis.group.rotation.x = vis.targetRotX;
        }
      });
      isInitialSync = false;
    }

    function hasActiveAnimation(): boolean {
      if (malletSwing > 0.005) return true;
      if (cameraGoalPos !== null) return true;
      for (const vis of slatVisuals.values()) {
        if (vis.vibAmp > 0.002) return true;
        if (vis.group.position.distanceToSquared(vis.targetPos) > 0.0004) return true;
        if (Math.abs(vis.group.rotation.x - vis.targetRotX) > 0.004) return true;
      }
      return false;
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 45);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 45);
        return;
      }
      gl.flush();
      const startWait = performance.now();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        const timedOut = performance.now() - startWait > 90;
        if (status === gl.UNSIGNALED && !timedOut) {
          frameId = window.setTimeout(poll, 8);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 45);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const dt = Math.min(0.1, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        // Smooth camera presets
        if (cameraGoalPos && cameraGoalTarget) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, cameraGoalPos.x, 7, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, cameraGoalPos.y, 7, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, cameraGoalPos.z, 7, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, cameraGoalTarget.x, 7, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, cameraGoalTarget.y, 7, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, cameraGoalTarget.z, 7, dt);
          if (camera.position.distanceTo(cameraGoalPos) < 0.03) {
            camera.position.copy(cameraGoalPos);
            controls.target.copy(cameraGoalTarget);
            cameraGoalPos = null;
            cameraGoalTarget = null;
          }
        }

        controls.update();

        // Smooth slats positioning & strike vibration
        for (const [id, vis] of slatVisuals.entries()) {
          if (draggingSlatId !== id) {
            vis.group.position.x = THREE.MathUtils.damp(vis.group.position.x, vis.targetPos.x, 18, dt);
            vis.group.position.y = THREE.MathUtils.damp(vis.group.position.y, vis.targetPos.y, 18, dt);
            vis.group.position.z = THREE.MathUtils.damp(vis.group.position.z, vis.targetPos.z, 18, dt);
            vis.group.rotation.x = THREE.MathUtils.damp(vis.group.rotation.x, vis.targetRotX, 18, dt);
          }

          if (vis.vibAmp > 0.001) {
            vis.vibPhase += dt * 46;
            vis.group.rotation.z = Math.sin(vis.vibPhase) * vis.vibAmp;
            vis.vibAmp *= Math.exp(-5.2 * dt);
          } else {
            vis.vibAmp = 0;
            vis.group.rotation.z = 0;
          }
        }

        // Mallet strike animation
        if (malletSwing > 0.002) {
          malletSwing *= Math.exp(-7.5 * dt);
          malletPivot.position.x = THREE.MathUtils.damp(malletPivot.position.x, malletTargetX, 18, dt);
          malletPivot.position.y = THREE.MathUtils.damp(malletPivot.position.y, malletTargetY, 18, dt);
          malletPivot.position.z = THREE.MathUtils.lerp(0.9, 0.34, malletSwing);
          malletPivot.rotation.x = -0.55 * malletSwing;
        } else {
          malletSwing = 0;
          malletPivot.position.z = THREE.MathUtils.damp(malletPivot.position.z, 1.08, 8, dt);
          malletPivot.rotation.x = THREE.MathUtils.damp(malletPivot.rotation.x, 0.15, 8, dt);
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || hasActiveAnimation()) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    function triggerStrikeAnimation(slatId: string) {
      const vis = slatVisuals.get(slatId);
      if (!vis) return;
      vis.vibAmp = 0.065;
      vis.vibPhase = 0;
      malletSwing = 1.0;
      malletTargetX = vis.group.position.x;
      malletTargetY = vis.group.position.y + 0.05;
      requestRender();
    }

    sceneSyncRef.current = {
      syncProps: () => {
        syncPropsToScene();
        requestRender();
      },
      triggerStrike: (slatId: string) => {
        triggerStrikeAnimation(slatId);
      },
      setCameraPreset: (preset: CameraPreset) => {
        const ws = propsRef.current.mode === 'workshop';
        if (preset === 'front') {
          cameraGoalPos = new THREE.Vector3(0, ws ? 1.56 : 1.44, ws ? 3.58 : 3.25);
          cameraGoalTarget = new THREE.Vector3(0, ws ? 0.96 : 1.08, ws ? 0.18 : 0);
        } else if (preset === 'side') {
          cameraGoalPos = new THREE.Vector3(3.35, 1.55, 1.55);
          cameraGoalTarget = new THREE.Vector3(0, 1.04, 0);
        } else if (preset === 'top') {
          cameraGoalPos = new THREE.Vector3(0, 3.95, 1.35);
          cameraGoalTarget = new THREE.Vector3(0, 0.72, 0.2);
        } else {
          cameraGoalPos = new THREE.Vector3(ws ? 0.08 : 0.05, ws ? 1.72 : 1.52, ws ? 3.68 : 3.35);
          cameraGoalTarget = new THREE.Vector3(0, ws ? 0.96 : 1.08, ws ? 0.22 : 0);
        }
        requestRender();
      },
    };

    const updatePointer = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      _pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    let pointerDownPos = { x: 0, y: 0 };

    const handlePointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
      updatePointer(ev);
      _raycaster.setFromCamera(_pointer, camera);

      const cur = propsRef.current;
      if (cur.mode === 'workshop') {
        const hits = _raycaster.intersectObjects(clickableSlats, false);
        if (hits.length > 0) {
          const hitSlatId = hits[0].object.userData.slatId as string;
          cur.onSelectSlat?.(hitSlatId);
          // Jika bilah masih di rak staging, mulai drag 3D
          if (cur.workshopSlots.indexOf(hitSlatId) === -1) {
            draggingSlatId = hitSlatId;
            controls.enabled = false;
            canvas.setPointerCapture(ev.pointerId);
            requestRender();
          }
        }
      }
    };

    const handlePointerMove = (ev: PointerEvent) => {
      if (!draggingSlatId) return;
      updatePointer(ev);
      _raycaster.setFromCamera(_pointer, camera);
      if (_raycaster.ray.intersectPlane(dragPlane, _hitPoint)) {
        const vis = slatVisuals.get(draggingSlatId);
        if (vis) {
          vis.group.position.set(
            THREE.MathUtils.clamp(_hitPoint.x, -2.2, 2.2),
            THREE.MathUtils.clamp(_hitPoint.y, 0.4, 2.3),
            0.35,
          );
          vis.group.rotation.x = 0;
        }
      }

      // Cari slot terdekat
      const slotHits = _raycaster.intersectObjects(slotHitTargets, false);
      let nextHovered: number | null = null;
      if (slotHits.length > 0) {
        nextHovered = slotHits[0].object.userData.slotIndex as number;
      } else if (visHasX(draggingSlatId)) {
        const curX = slatVisuals.get(draggingSlatId)!.group.position.x;
        let minDist = 0.55;
        SLOT_X_POSITIONS.forEach((sx, idx) => {
          const d = Math.abs(sx - curX);
          if (d < minDist && slatVisuals.get(draggingSlatId!)!.group.position.y > 0.65) {
            minDist = d;
            nextHovered = idx;
          }
        });
      }

      if (nextHovered !== hoveredSlotIdx) {
        hoveredSlotIdx = nextHovered;
        syncPropsToScene();
      }
      requestRender();
    };

    function visHasX(id: string | null): boolean {
      return Boolean(id && slatVisuals.has(id));
    }

    const handlePointerUp = (ev: PointerEvent) => {
      const cur = propsRef.current;
      if (draggingSlatId) {
        const droppedId = draggingSlatId;
        draggingSlatId = null;
        controls.enabled = true;
        try {
          canvas.releasePointerCapture(ev.pointerId);
        } catch {
          // ignore
        }

        if (hoveredSlotIdx !== null) {
          cur.onAssignSlot?.(hoveredSlotIdx, droppedId);
          cur.onSelectSlot?.(hoveredSlotIdx);
          hoveredSlotIdx = null;
          syncPropsToScene();
          requestRender();
          return;
        }
        hoveredSlotIdx = null;
        syncPropsToScene();
        requestRender();
      }

      // Click / Tap detection (ignore orbit drags)
      const moveDist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      if (moveDist > 8) return;

      updatePointer(ev);
      _raycaster.setFromCamera(_pointer, camera);

      const slatHits = _raycaster.intersectObjects(clickableSlats, false);
      if (slatHits.length > 0) {
        const hitSlatId = slatHits[0].object.userData.slatId as string;
        const spec = cur.slats.find((s) => s.id === hitSlatId);
        if (spec) {
          cur.onSelectSlat?.(spec.id);
          const hz = computeIllustrativeHz(spec.lengthCm, spec.diameterCm, spec.wallThicknessMm);
          triggerStrikeAnimation(spec.id);
          cur.onStrikeSlat?.(spec, hz);
        }
        return;
      }

      if (cur.mode === 'workshop') {
        const slotHits = _raycaster.intersectObjects(slotHitTargets, false);
        if (slotHits.length > 0) {
          const idx = slotHits[0].object.userData.slotIndex as number;
          cur.onSelectSlot?.(idx);
        }
      }
    };

    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', handlePointerUp);

    controls.addEventListener('start', () => {
      cameraGoalPos = null;
      cameraGoalTarget = null;
    });
    controls.addEventListener('change', () => {
      requestRender();
    });

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 420;
      const aspect = w / h;
      camera.fov = computeResponsiveFov(aspect);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Initial sync + shader pre-warm (skipped on software WebGL)
    syncPropsToScene();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      controls.dispose();
      sharedHollowGeo.dispose();
      woodTex.dispose();
      darkWoodTex.dispose();
      contactShadowTex.dispose();
      bambooTextures.forEach((t) => t.dispose());

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });

      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  // Sync props ke scene tanpa me-remount renderer
  useEffect(() => {
    sceneSyncRef.current?.syncProps();
  }, [mode, slats, workshopSlots, selectedSlatId, selectedSlotIndex]);

  useEffect(() => {
    if (cameraPresetTrigger) {
      sceneSyncRef.current?.setCameraPreset(cameraPresetTrigger.preset);
    }
  }, [cameraPresetTrigger]);

  useEffect(() => {
    if (strikeTrigger) {
      sceneSyncRef.current?.triggerStrike(strikeTrigger.slatId);
    }
  }, [strikeTrigger]);

  if (webglError) {
    return (
      <div className="w-full h-full min-h-[340px] rounded-xl bg-[#0D2B1D] border border-[#2C5D43] flex flex-col items-center justify-center p-6 text-center gap-3">
        <p className="text-base font-semibold text-[#F3C45B]">
          Tampilan 3D WebGL Tidak Tersedia di Perangkat Ini
        </p>
        <p className="text-sm text-[#DCE7DF] max-w-md">
          Peramban atau perangkatmu menonaktifkan akselerasi WebGL. Kamu tetap dapat menggunakan tombol pukulan 1–5 dan perakitan slot di bawah untuk menyelesaikan percobaan.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="calung-3d-canvas"
      className="w-full h-full min-h-[360px] rounded-xl overflow-hidden bg-[#0c2419] cursor-pointer touch-none"
      aria-label="Kanvas 3D Interaktif Calung Banyumasan"
    />
  );
};

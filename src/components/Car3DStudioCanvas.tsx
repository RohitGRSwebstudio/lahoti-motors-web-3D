import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { AlloyStyleId, CarModel, PaintOption } from '../data/arenaCatalog';

export type StudioMode = 'exterior' | 'engine' | 'interior' | 'safety';
export type StudioBackdrop = 'obsidian' | 'alabaster';

export interface HotspotPosition {
  id: 'engine' | 'interior' | 'safety';
  label: string;
  x: number;
  y: number;
  visible: boolean;
}

interface Props {
  car: CarModel;
  paint: PaintOption;
  alloyStyle: AlloyStyleId;
  backdrop: StudioBackdrop;
  mode: StudioMode;
  drlOn: boolean;
  headlampsOn: boolean;
  indicatorsOn: boolean;
  engineRunning: boolean;
  gearMode: 'manual' | 'auto';
  onHotspotSelect: (mode: StudioMode) => void;
}

interface ArchetypeDims {
  length: number;
  width: number;
  beltY: number;
  roofY: number;
  groundY: number;
  hoodEnd: number;
  roofStart: number;
  roofEnd: number;
  wheelRadius: number;
  wheelZ: number;
  hasCladding: boolean;
  hasRoofRails: boolean;
  isDualToneCap: boolean;
}

const ARCHETYPE_DIMS: Record<CarModel['archetype'], ArchetypeDims> = {
  suv: {
    length: 4.02,
    width: 1.8,
    beltY: 0.96,
    roofY: 1.66,
    groundY: 0.34,
    hoodEnd: 0.85,
    roofStart: 0.3,
    roofEnd: -1.58,
    wheelRadius: 0.36,
    wheelZ: 1.28,
    hasCladding: true,
    hasRoofRails: true,
    isDualToneCap: true,
  },
  'micro-suv': {
    length: 3.58,
    width: 1.58,
    beltY: 0.94,
    roofY: 1.58,
    groundY: 0.33,
    hoodEnd: 0.78,
    roofStart: 0.24,
    roofEnd: -1.42,
    wheelRadius: 0.32,
    wheelZ: 1.15,
    hasCladding: true,
    hasRoofRails: false,
    isDualToneCap: false,
  },
  hatchback: {
    length: 3.84,
    width: 1.73,
    beltY: 0.86,
    roofY: 1.48,
    groundY: 0.27,
    hoodEnd: 0.72,
    roofStart: 0.14,
    roofEnd: -1.44,
    wheelRadius: 0.32,
    wheelZ: 1.21,
    hasCladding: false,
    hasRoofRails: false,
    isDualToneCap: true,
  },
  tallboy: {
    length: 3.68,
    width: 1.64,
    beltY: 0.9,
    roofY: 1.67,
    groundY: 0.27,
    hoodEnd: 0.88,
    roofStart: 0.4,
    roofEnd: -1.62,
    wheelRadius: 0.31,
    wheelZ: 1.18,
    hasCladding: false,
    hasRoofRails: false,
    isDualToneCap: true,
  },
  sedan: {
    length: 4.02,
    width: 1.75,
    beltY: 0.86,
    roofY: 1.48,
    groundY: 0.27,
    hoodEnd: 0.84,
    roofStart: 0.18,
    roofEnd: -1.04,
    wheelRadius: 0.32,
    wheelZ: 1.24,
    hasCladding: false,
    hasRoofRails: false,
    isDualToneCap: false,
  },
  mpv: {
    length: 4.35,
    width: 1.77,
    beltY: 0.94,
    roofY: 1.68,
    groundY: 0.31,
    hoodEnd: 1.05,
    roofStart: 0.44,
    roofEnd: -1.86,
    wheelRadius: 0.34,
    wheelZ: 1.38,
    hasCladding: false,
    hasRoofRails: true,
    isDualToneCap: false,
  },
  van: {
    length: 3.74,
    width: 1.56,
    beltY: 0.98,
    roofY: 1.82,
    groundY: 0.28,
    hoodEnd: 1.48,
    roofStart: 1.12,
    roofEnd: -1.75,
    wheelRadius: 0.31,
    wheelZ: 1.18,
    hasCladding: false,
    hasRoofRails: false,
    isDualToneCap: false,
  },
};

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createStudioFloorShadow(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 256, 24, 256, 256, 245);
  grad.addColorStop(0, 'rgba(0,0,0,0.82)');
  grad.addColorStop(0.45, 'rgba(0,0,0,0.42)');
  grad.addColorStop(0.75, 'rgba(0,0,0,0.12)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTireContactShadow(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 58);
  grad.addColorStop(0, 'rgba(0,0,0,0.9)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.38)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLicensePlateTexture(label: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#F9F8F6';
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#1D4ED8';
  ctx.fillRect(0, 0, 44, 128);
  ctx.strokeStyle = '#0B0D11';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 506, 122);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('IND', 22, 82);
  ctx.fillStyle = '#0B0D11';
  ctx.font = '700 50px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label, 276, 82);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHoneycombGrilleTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0B0D12';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  const stepX = 18;
  const stepY = 14;
  for (let row = 0; row < 11; row++) {
    for (let col = 0; col < 16; col++) {
      const cx = col * stepX + (row % 2 === 0 ? 0 : stepX / 2);
      const cy = row * stepY;
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy);
      ctx.lineTo(cx, cy - 5);
      ctx.lineTo(cx + 6, cy);
      ctx.lineTo(cx + 6, cy + 6);
      ctx.lineTo(cx, cy + 10);
      ctx.lineTo(cx - 6, cy + 6);
      ctx.closePath();
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function createBrakeRotorTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 124);
  grad.addColorStop(0, '#181B22');
  grad.addColorStop(0.32, '#181B22');
  grad.addColorStop(0.36, '#A3AAB5');
  grad.addColorStop(0.75, '#CFD5DE');
  grad.addColorStop(0.95, '#8A929F');
  grad.addColorStop(1, '#3A3F48');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(128, 128, 126, 0, Math.PI * 2);
  ctx.fill();

  // Concentric brushed grooves
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 1.5;
  for (let r = 56; r < 118; r += 7) {
    ctx.beginPath();
    ctx.arc(128, 128, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Cross-drilled ventilation holes
  ctx.fillStyle = '#181B22';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    for (let k = 0; k < 3; k++) {
      const rr = 64 + k * 18;
      const aa = a + k * 0.08;
      ctx.beginPath();
      ctx.arc(128 + Math.cos(aa) * rr, 128 + Math.sin(aa) * rr, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const _projVec = new THREE.Vector3();

export function Car3DStudioCanvas({
  car,
  paint,
  alloyStyle,
  backdrop,
  mode,
  drlOn,
  headlampsOn,
  indicatorsOn,
  engineRunning,
  gearMode,
  onHotspotSelect,
}: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [contextLost, setContextLost] = useState(false);
  const [hotspots, setHotspots] = useState<HotspotPosition[]>([]);

  const stateRef = useRef({
    car,
    paint,
    alloyStyle,
    backdrop,
    mode,
    drlOn,
    headlampsOn,
    indicatorsOn,
    engineRunning,
    gearMode,
  });

  useEffect(() => {
    stateRef.current = {
      car,
      paint,
      alloyStyle,
      backdrop,
      mode,
      drlOn,
      headlampsOn,
      indicatorsOn,
      engineRunning,
      gearMode,
    };
  }, [car, paint, alloyStyle, backdrop, mode, drlOn, headlampsOn, indicatorsOn, engineRunning, gearMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const dims = ARCHETYPE_DIMS[car.archetype];
    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 960;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0B0D11');
    scene.fog = new THREE.Fog('#0B0D11', 12, 30);

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 80);
    camera.position.set(4.55, 1.72, 4.9);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => setContextLost(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.45;
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI * 0.488;
    controls.minPolarAngle = 0.18;
    controls.target.set(0, 0.78, 0);
    controls.update();

    let userInteracted = false;
    let lastMode: StudioMode = stateRef.current.mode;
    const onControlStart = () => {
      userInteracted = true;
    };
    controls.addEventListener('start', onControlStart);

    // Flagship Multi-Point Automotive Softbox Lighting Rig
    const hemi = new THREE.HemisphereLight('#F9F8F6', '#0B0D11', 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFF7EC', 2.45);
    keyLight.position.set(6, 9, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#C5A47E', 1.9);
    rimLight.position.set(-7, 5.5, -6);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#E6ECF5', 1.05);
    fillLight.position.set(-5.5, 3.2, 5.5);
    scene.add(fillLight);

    const frontKick = new THREE.DirectionalLight('#FFFFFF', 0.65);
    frontKick.position.set(0.5, 2.2, 8);
    scene.add(frontKick);

    // Overhead Porsche/Lucid architectural light strips & ceiling ring
    const studioLightGroup = new THREE.Group();
    const ceilingStripMat = new THREE.MeshBasicMaterial({ color: '#F9F8F6' });
    const ceilingRing = new THREE.Mesh(new THREE.RingGeometry(2.72, 2.78, 72), ceilingStripMat);
    ceilingRing.rotation.x = Math.PI / 2;
    ceilingRing.position.y = 4.8;
    studioLightGroup.add(ceilingRing);

    const softboxGeo = new THREE.PlaneGeometry(5.6, 0.24);
    [-1.4, 1.4].forEach((x) => {
      const strip = new THREE.Mesh(softboxGeo, ceilingStripMat);
      strip.rotation.x = Math.PI / 2;
      strip.position.set(x, 4.78, 0);
      strip.rotation.z = Math.PI / 2;
      studioLightGroup.add(strip);
    });
    scene.add(studioLightGroup);

    // Studio Turntable Floor & Dual Champagne Trim Rings
    const floorMat = new THREE.MeshStandardMaterial({ color: '#0F1218', roughness: 0.26, metalness: 0.28 });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(15, 64), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const ringGeo = new THREE.RingGeometry(2.84, 2.885, 84);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#C5A47E',
      emissive: '#C5A47E',
      emissiveIntensity: 0.24,
      roughness: 0.25,
      metalness: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 0.014;
    scene.add(ring);

    const outerRingGeo = new THREE.RingGeometry(3.25, 3.265, 84);
    outerRingGeo.rotateX(-Math.PI / 2);
    const outerRing = new THREE.Mesh(
      outerRingGeo,
      new THREE.MeshBasicMaterial({ color: '#C5A47E', transparent: true, opacity: 0.2, depthWrite: false })
    );
    outerRing.position.y = 0.013;
    scene.add(outerRing);

    const shadowTex = createStudioFloorShadow();
    const tireShadowTex = createTireContactShadow();
    const plateTex = createLicensePlateTexture('KA 38 ARENA');
    const grilleTex = createHoneycombGrilleTexture();
    const rotorTex = createBrakeRotorTexture();

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(dims.length * 1.48, dims.width * 1.72),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.95 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.018;
    shadowPlane.rotation.z = Math.PI / 2;
    scene.add(shadowPlane);

    // Individual tight tire contact shadows directly under each wheel
    const tireContactGeo = new THREE.PlaneGeometry(0.68, 0.95);
    const tireContactMat = new THREE.MeshBasicMaterial({
      map: tireShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.92,
    });
    [
      [-dims.width / 2 + 0.02, dims.wheelZ],
      [dims.width / 2 - 0.02, dims.wheelZ],
      [-dims.width / 2 + 0.02, -dims.wheelZ],
      [dims.width / 2 - 0.02, -dims.wheelZ],
    ].forEach(([tx, tz]) => {
      const tc = new THREE.Mesh(tireContactGeo, tireContactMat);
      tc.rotation.x = -Math.PI / 2;
      tc.position.set(tx, 0.02, tz);
      scene.add(tc);
    });

    // ==============================================
    // SCULPTED MULTI-LAYER 3D SHOWCAR GROUP
    // ==============================================
    const carGroup = new THREE.Group();
    const halfL = dims.length / 2;

    const bodyPaintMat = new THREE.MeshPhysicalMaterial({
      color: paint.hex,
      metalness: Math.max(0.45, paint.metallic),
      roughness: Math.min(0.22, paint.roughness),
      clearcoat: 1.0,
      clearcoatRoughness: 0.035,
      reflectivity: 1.0,
      transparent: true,
      opacity: 1,
    });

    const roofMat = new THREE.MeshPhysicalMaterial({
      color: dims.isDualToneCap && (car.id === 'swift' || car.id === 'brezza' || car.id === 'wagonr') ? '#101319' : paint.hex,
      metalness: 0.65,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      transparent: true,
      opacity: 1,
    });

    const claddingMat = new THREE.MeshStandardMaterial({
      color: '#171A21',
      roughness: 0.82,
      metalness: 0.12,
      transparent: true,
      opacity: 1,
    });

    const glossBlackMat = new THREE.MeshPhysicalMaterial({
      color: '#0D1016',
      roughness: 0.12,
      metalness: 0.5,
      clearcoat: 0.9,
      transparent: true,
      opacity: 1,
    });

    const skidSilverMat = new THREE.MeshStandardMaterial({
      color: '#B8BFC9',
      roughness: 0.28,
      metalness: 0.82,
      transparent: true,
      opacity: 1,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#0A101A',
      roughness: 0.04,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      reflectivity: 1.0,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    });

    const chromeMat = new THREE.MeshStandardMaterial({
      color: '#ECEFF4',
      roughness: 0.08,
      metalness: 0.98,
      transparent: true,
      opacity: 1,
    });

    const xrayWireMat = new THREE.MeshBasicMaterial({
      color: '#C5A47E',
      wireframe: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    // 1. Lower sculpted body hull (below beltline — beveled automotive proportions)
    const lowerProfile = new THREE.Shape();
    lowerProfile.moveTo(-halfL + 0.06, dims.groundY + 0.02);
    lowerProfile.lineTo(halfL - 0.1, dims.groundY);
    lowerProfile.quadraticCurveTo(halfL + 0.07, dims.groundY + 0.06, halfL + 0.05, dims.groundY + 0.34);
    lowerProfile.quadraticCurveTo(halfL + 0.02, dims.beltY - 0.08, halfL - 0.12, dims.beltY - 0.02);
    lowerProfile.quadraticCurveTo(dims.hoodEnd + 0.25, dims.beltY + 0.04, dims.hoodEnd - 0.04, dims.beltY + 0.05);
    lowerProfile.lineTo(-halfL + 0.35, dims.beltY + 0.07);
    lowerProfile.quadraticCurveTo(-halfL - 0.02, dims.beltY + 0.04, -halfL - 0.03, dims.beltY - 0.14);
    lowerProfile.lineTo(-halfL - 0.01, dims.groundY + 0.14);
    lowerProfile.closePath();

    const lowerBodyGeo = new THREE.ExtrudeGeometry(lowerProfile, {
      depth: dims.width - 0.18,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.065,
      bevelSegments: 5,
    });
    lowerBodyGeo.translate(0, 0, -(dims.width - 0.18) / 2);
    lowerBodyGeo.rotateY(-Math.PI / 2);

    const lowerBodyMesh = new THREE.Mesh(lowerBodyGeo, bodyPaintMat);
    lowerBodyMesh.castShadow = true;
    lowerBodyMesh.receiveShadow = true;
    carGroup.add(lowerBodyMesh);

    const xrayShell = new THREE.Mesh(lowerBodyGeo, xrayWireMat);
    xrayShell.scale.setScalar(1.008);
    carGroup.add(xrayShell);

    // 2. Sculpted upper greenhouse (matching each archetype's exact roofline — NO overhanging box!)
    const greenhouseShape = new THREE.Shape();
    greenhouseShape.moveTo(dims.hoodEnd - 0.06, dims.beltY + 0.01);
    greenhouseShape.lineTo(dims.roofStart, dims.roofY - 0.03);
    greenhouseShape.lineTo(dims.roofEnd, dims.roofY - (car.archetype === 'hatchback' ? 0.07 : 0.03));
    if (car.archetype === 'sedan') {
      greenhouseShape.lineTo(-halfL + 0.48, dims.beltY + 0.04);
    } else if (car.archetype === 'van') {
      greenhouseShape.lineTo(-halfL + 0.08, dims.roofY - 0.14);
      greenhouseShape.lineTo(-halfL + 0.04, dims.beltY + 0.02);
    } else {
      greenhouseShape.lineTo(-halfL + 0.1, dims.beltY + 0.04);
    }
    greenhouseShape.closePath();

    const glassGeo = new THREE.ExtrudeGeometry(greenhouseShape, {
      depth: dims.width - 0.3,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.035,
      bevelSegments: 4,
    });
    glassGeo.translate(0, 0, -(dims.width - 0.3) / 2);
    glassGeo.rotateY(-Math.PI / 2);
    const greenhouseGlass = new THREE.Mesh(glassGeo, glassMat);
    greenhouseGlass.renderOrder = 4;
    carGroup.add(greenhouseGlass);

    // 3. Sculpted roof cap + sleek spoiler lip + shark-fin antenna
    const roofLen = dims.roofStart - dims.roofEnd;
    const roofCapGeo = new THREE.BoxGeometry(dims.width - 0.34, 0.055, roofLen + 0.08);
    const roofCap = new THREE.Mesh(roofCapGeo, roofMat);
    roofCap.position.set(0, dims.roofY + 0.008, (dims.roofStart + dims.roofEnd) / 2);
    roofCap.castShadow = true;
    carGroup.add(roofCap);

    // Integrated rear roof spoiler lip
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(dims.width - 0.42, 0.04, 0.18), roofMat);
    spoiler.position.set(0, dims.roofY - 0.01, dims.roofEnd - 0.06);
    spoiler.rotation.x = 0.08;
    carGroup.add(spoiler);

    // Shark-fin roof antenna
    const finShape = new THREE.Shape();
    finShape.moveTo(0, 0);
    finShape.lineTo(0.18, 0);
    finShape.lineTo(0.02, 0.095);
    finShape.closePath();
    const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.032, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 });
    finGeo.translate(-0.09, 0, -0.016);
    finGeo.rotateY(-Math.PI / 2);
    const sharkFin = new THREE.Mesh(finGeo, glossBlackMat);
    sharkFin.position.set(0, dims.roofY + 0.035, dims.roofEnd + 0.28);
    carGroup.add(sharkFin);

    // Roof rails for SUV / MPV
    if (dims.hasRoofRails) {
      const railGeo = new THREE.BoxGeometry(0.055, 0.048, roofLen * 0.78);
      [-dims.width * 0.34, dims.width * 0.34].forEach((x) => {
        const rail = new THREE.Mesh(railGeo, skidSilverMat);
        rail.position.set(x, dims.roofY + 0.068, (dims.roofStart + dims.roofEnd) / 2 - 0.08);
        carGroup.add(rail);
      });
    }

    // 4. Sculpted B-pillar & C-pillar blackout accents + chrome beltline trim
    const pillarZPositions = [dims.hoodEnd - 0.74, dims.roofEnd + 0.56];
    const pillarH = dims.roofY - dims.beltY - 0.05;
    [-1, 1].forEach((side) => {
      // Chrome lower window beltline strip
      const beltLen = dims.hoodEnd - Math.max(-halfL + 0.22, dims.roofEnd - 0.06);
      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.02, beltLen), chromeMat);
      belt.position.set(
        side * (dims.width / 2 - 0.072),
        dims.beltY + 0.02,
        (dims.hoodEnd + Math.max(-halfL + 0.22, dims.roofEnd - 0.06)) / 2
      );
      carGroup.add(belt);

      // Gloss black B & C pillars
      pillarZPositions.forEach((pz) => {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.022, pillarH, 0.095), glossBlackMat);
        pil.position.set(side * (dims.width / 2 - 0.082), dims.beltY + pillarH / 2 + 0.02, pz);
        carGroup.add(pil);
      });

      // Lower side sill rocker molding + subtle chrome side strip
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, dims.wheelZ * 1.44), claddingMat);
      sill.position.set(side * (dims.width / 2 - 0.025), dims.groundY + 0.01, 0);
      carGroup.add(sill);

      const sideChrome = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, dims.wheelZ * 1.24), chromeMat);
      sideChrome.position.set(side * (dims.width / 2 + 0.015), dims.groundY + 0.14, 0);
      carGroup.add(sideChrome);

      // Front & rear sculpted door handles
      [0.14, -0.78].forEach((hz) => {
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.032, 0.16), chromeMat);
        handle.position.set(side * (dims.width / 2 + 0.01), dims.beltY - 0.13, hz);
        carGroup.add(handle);
      });

      // Sculpted aerodynamic wing mirror on angled stalk + LED turn repeater
      const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.045, 0.08), glossBlackMat);
      stalk.position.set(side * (dims.width / 2 + 0.01), dims.beltY + 0.04, dims.hoodEnd - 0.2);
      carGroup.add(stalk);

      const mirrorShell = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.13), bodyPaintMat);
      mirrorShell.position.set(side * (dims.width / 2 + 0.09), dims.beltY + 0.07, dims.hoodEnd - 0.22);
      carGroup.add(mirrorShell);
    });

    // Subtle sculptured hood power-dome lines
    [-0.42, 0.42].forEach((hx) => {
      const crease = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.016, halfL - dims.hoodEnd - 0.22), bodyPaintMat);
      crease.position.set(hx, dims.beltY + 0.038, (halfL + dims.hoodEnd) / 2 - 0.08);
      crease.rotation.x = 0.06;
      carGroup.add(crease);
    });

    // 5. Wheel-Arch Cladding / Dark Recessed Wheel Wells
    const archGeo = new THREE.TorusGeometry(dims.wheelRadius + 0.055, 0.042, 10, 26, Math.PI * 1.05);
    archGeo.rotateY(Math.PI / 2);
    const wellGeo = new THREE.CylinderGeometry(dims.wheelRadius + 0.045, dims.wheelRadius + 0.045, 0.28, 22, 1, false, 0, Math.PI);
    wellGeo.rotateZ(Math.PI / 2);

    const wheelCoords: [number, number][] = [
      [-dims.width / 2 + 0.03, dims.wheelZ],
      [dims.width / 2 - 0.03, dims.wheelZ],
      [-dims.width / 2 + 0.03, -dims.wheelZ],
      [dims.width / 2 - 0.03, -dims.wheelZ],
    ];
    wheelCoords.forEach(([x, z]) => {
      const well = new THREE.Mesh(wellGeo, claddingMat);
      well.position.set(x > 0 ? x - 0.06 : x + 0.06, dims.wheelRadius, z);
      carGroup.add(well);

      if (dims.hasCladding) {
        const arch = new THREE.Mesh(archGeo, claddingMat);
        arch.position.set(x + (x > 0 ? 0.025 : -0.025), dims.wheelRadius, z);
        arch.rotation.x = -0.025;
        carGroup.add(arch);
      }
    });

    // 6. Front Fascia: Honeycomb Grille, Twin Chrome Wings, Lower Air Dam, Skid Plate & Plate
    const grilleMat = new THREE.MeshStandardMaterial({
      map: grilleTex,
      roughness: 0.45,
      metalness: 0.55,
      transparent: true,
      opacity: 1,
    });
    const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(dims.width * 0.56, 0.19, 0.08), grilleMat);
    frontGrille.position.set(0, dims.groundY + 0.36, halfL + 0.06);
    carGroup.add(frontGrille);

    // Chrome grille upper bar + wings
    const grilleWingTop = new THREE.Mesh(new THREE.BoxGeometry(dims.width * 0.58, 0.028, 0.092), chromeMat);
    grilleWingTop.position.set(0, dims.groundY + 0.455, halfL + 0.065);
    carGroup.add(grilleWingTop);

    const grilleWingMid = new THREE.Mesh(new THREE.BoxGeometry(dims.width * 0.48, 0.018, 0.092), chromeMat);
    grilleWingMid.position.set(0, dims.groundY + 0.365, halfL + 0.066);
    carGroup.add(grilleWingMid);

    // Stylized front chrome emblem (diamond geometric badge)
    const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 0), chromeMat);
    badge.scale.set(1.2, 0.85, 0.35);
    badge.position.set(0, dims.groundY + 0.37, halfL + 0.115);
    carGroup.add(badge);

    // Lower bumper intake & brushed skid plate
    const lowerIntake = new THREE.Mesh(new THREE.BoxGeometry(dims.width * 0.62, 0.12, 0.085), claddingMat);
    lowerIntake.position.set(0, dims.groundY + 0.09, halfL + 0.06);
    carGroup.add(lowerIntake);

    if (dims.hasCladding || car.archetype === 'mpv') {
      const frontSkid = new THREE.Mesh(new THREE.BoxGeometry(dims.width * 0.46, 0.08, 0.11), skidSilverMat);
      frontSkid.position.set(0, dims.groundY + 0.04, halfL + 0.068);
      carGroup.add(frontSkid);
    }

    // Front & Rear License Plates
    const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.4, metalness: 0.1, transparent: true, opacity: 1 });
    const frontPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.11), plateMat);
    frontPlate.position.set(0, dims.groundY + 0.2, halfL + 0.12);
    carGroup.add(frontPlate);

    const rearPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.11), plateMat);
    rearPlate.position.set(0, dims.groundY + 0.44, -halfL - 0.105);
    rearPlate.rotation.y = Math.PI;
    carGroup.add(rearPlate);

    // Rear chrome garnish strip + diffuser + dual chrome exhaust tips
    const rearGarnish = new THREE.Mesh(new THREE.BoxGeometry(dims.width * 0.56, 0.032, 0.04), chromeMat);
    rearGarnish.position.set(0, dims.beltY - 0.14, -halfL - 0.085);
    carGroup.add(rearGarnish);

    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(dims.width * 0.72, 0.14, 0.08), claddingMat);
    diffuser.position.set(0, dims.groundY + 0.08, -halfL - 0.04);
    carGroup.add(diffuser);

    const exhaustGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.14, 16);
    exhaustGeo.rotateX(Math.PI / 2);
    [-0.44, 0.44].forEach((ex) => {
      const tip = new THREE.Mesh(exhaustGeo, chromeMat);
      tip.position.set(ex, dims.groundY + 0.06, -halfL - 0.075);
      carGroup.add(tip);
    });

    // 7. Multi-Layer LED Headlamp Clusters, Projectors, Fog Lamps, Indicators & Rear LED Blade
    const drlMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#FFFDF7', emissiveIntensity: 3.4 });
    const headlampMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#FFFBEB', emissiveIntensity: 0 });
    const indicatorMat = new THREE.MeshStandardMaterial({ color: '#F59E0B', emissive: '#F59E0B', emissiveIntensity: 0 });
    const tailMat = new THREE.MeshStandardMaterial({ color: '#7F1D1D', emissive: '#EF4444', emissiveIntensity: 1.9 });

    // Slim continuous rear light bar signature accent
    const rearBar = new THREE.Mesh(new THREE.BoxGeometry(dims.width * 0.78, 0.025, 0.03), tailMat);
    rearBar.position.set(0, dims.beltY - 0.11, -halfL - 0.08);
    carGroup.add(rearBar);

    [-1, 1].forEach((side) => {
      // Smoked headlamp housing bezel
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.125, 0.085), glossBlackMat);
      housing.position.set(side * (dims.width * 0.34), dims.groundY + 0.43, halfL + 0.058);
      carGroup.add(housing);

      // Dual chrome projector barrels inside headlamp
      [-0.085, 0.07].forEach((ox) => {
        const proj = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.04, 16), headlampMat);
        proj.rotation.x = Math.PI / 2;
        proj.position.set(side * (dims.width * 0.34) + ox, dims.groundY + 0.44, halfL + 0.095);
        carGroup.add(proj);

        const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.007, 8, 18), chromeMat);
        bezel.position.set(side * (dims.width * 0.34) + ox, dims.groundY + 0.44, halfL + 0.112);
        carGroup.add(bezel);
      });

      // Signature LED DRL blade
      const drlStrip = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.024, 0.04), drlMat);
      drlStrip.position.set(side * (dims.width * 0.34), dims.groundY + 0.375, halfL + 0.098);
      carGroup.add(drlStrip);

      // Lower fog lamp pod + LED ring
      const fogPod = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.07), glossBlackMat);
      fogPod.position.set(side * (dims.width * 0.36), dims.groundY + 0.14, halfL + 0.065);
      carGroup.add(fogPod);

      const fogRing = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.009, 8, 16), drlMat);
      fogRing.position.set(side * (dims.width * 0.36), dims.groundY + 0.14, halfL + 0.102);
      carGroup.add(fogRing);

      // Amber turn indicator strip (front + mirror)
      const ind = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.048, 0.04), indicatorMat);
      ind.position.set(side * (dims.width * 0.425), dims.groundY + 0.435, halfL + 0.098);
      carGroup.add(ind);

      const mirInd = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.022, 0.032), indicatorMat);
      mirInd.position.set(side * (dims.width / 2 + 0.095), dims.beltY + 0.065, dims.hoodEnd - 0.155);
      carGroup.add(mirInd);

      // Wraparound 3D LED tail-lamp blades
      const tailCluster = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.075), glossBlackMat);
      tailCluster.position.set(side * (dims.width * 0.33), dims.beltY - 0.11, -halfL - 0.052);
      carGroup.add(tailCluster);

      const tailBlade = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.045, 0.035), tailMat);
      tailBlade.position.set(side * (dims.width * 0.33), dims.beltY - 0.11, -halfL - 0.088);
      carGroup.add(tailBlade);
    });

    // Dramatic volumetric headlamp projection cones
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#FEF3C7',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beamGeo = new THREE.ConeGeometry(1.02, 4.3, 24, 1, true);
    beamGeo.rotateX(Math.PI / 2);
    [-0.55, 0.55].forEach((x) => {
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.set(x, 0.5, halfL + 2.2);
      carGroup.add(beam);
    });

    // 8. Multi-Spoke Diamond-Cut 10-Spoke Turbine Alloy Wheels + Cross-Drilled Brake Rotors + Calipers
    const tireMat = new THREE.MeshStandardMaterial({ color: '#101216', roughness: 0.86, metalness: 0.06 });
    const rimMainMat = new THREE.MeshStandardMaterial({ color: '#E2E6EC', roughness: 0.14, metalness: 0.96 });
    const rimAccentMat = new THREE.MeshStandardMaterial({ color: '#171A21', roughness: 0.3, metalness: 0.78 });
    const rotorMat = new THREE.MeshStandardMaterial({ map: rotorTex, roughness: 0.25, metalness: 0.9 });
    const caliperMat = new THREE.MeshStandardMaterial({ color: '#C5A47E', roughness: 0.22, metalness: 0.88 });

    const tireGeo = new THREE.CylinderGeometry(dims.wheelRadius, dims.wheelRadius, 0.23, 36);
    tireGeo.rotateZ(Math.PI / 2);
    const tireShoulderGeo = new THREE.TorusGeometry(dims.wheelRadius - 0.042, 0.044, 12, 32);
    tireShoulderGeo.rotateY(Math.PI / 2);

    const rimBarrelGeo = new THREE.CylinderGeometry(dims.wheelRadius * 0.69, dims.wheelRadius * 0.69, 0.245, 32);
    rimBarrelGeo.rotateZ(Math.PI / 2);

    const rimLipGeo = new THREE.TorusGeometry(dims.wheelRadius * 0.69, 0.018, 10, 32);
    rimLipGeo.rotateY(Math.PI / 2);

    const spokeGeo = new THREE.BoxGeometry(0.252, dims.wheelRadius * 0.64, 0.032);
    const rotorGeo = new THREE.CylinderGeometry(dims.wheelRadius * 0.54, dims.wheelRadius * 0.54, 0.04, 28);
    rotorGeo.rotateZ(Math.PI / 2);
    const centerCapGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.265, 18);
    centerCapGeo.rotateZ(Math.PI / 2);
    const caliperGeo = new THREE.BoxGeometry(0.11, 0.16, 0.115);

    wheelCoords.forEach(([x, z]) => {
      const wg = new THREE.Group();
      wg.position.set(x, dims.wheelRadius, z);
      const outSign = x > 0 ? 1 : -1;

      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.castShadow = true;
      wg.add(tire);

      // Rounded tire sidewalls for authentic photorealistic rubber contour
      [-0.088, 0.088].forEach((sx) => {
        const shoulder = new THREE.Mesh(tireShoulderGeo, tireMat);
        shoulder.position.x = sx;
        wg.add(shoulder);
      });

      const barrel = new THREE.Mesh(rimBarrelGeo, rimAccentMat);
      wg.add(barrel);

      const outerLip = new THREE.Mesh(rimLipGeo, rimMainMat);
      outerLip.position.x = outSign * 0.112;
      wg.add(outerLip);

      // Cross-drilled metallic brake disc rotor inside wheel
      const rotor = new THREE.Mesh(rotorGeo, rotorMat);
      rotor.position.x = outSign * 0.045;
      wg.add(rotor);

      // 10 Sculpted Y-angled Diamond-Cut Turbine Spokes
      for (let s = 0; s < 10; s++) {
        const sp = new THREE.Mesh(spokeGeo, rimMainMat);
        const angle = (s * Math.PI * 2) / 10 + (s % 2 === 0 ? 0.06 : -0.06);
        sp.rotation.x = angle;
        sp.position.y = Math.cos(angle) * dims.wheelRadius * 0.34;
        sp.position.z = Math.sin(angle) * dims.wheelRadius * 0.34;
        wg.add(sp);
      }

      // Painted champagne-titanium brake caliper
      const cal = new THREE.Mesh(caliperGeo, caliperMat);
      cal.position.set(outSign * 0.075, 0.05, -dims.wheelRadius * 0.38);
      wg.add(cal);

      // Center machined emblem cap
      const cap = new THREE.Mesh(centerCapGeo, caliperMat);
      wg.add(cap);

      carGroup.add(wg);
    });

    // ENGINE X-RAY GROUP (Glowing champagne pistons + luminous hybrid flow)
    const engineGroup = new THREE.Group();
    engineGroup.position.set(0, dims.groundY + 0.34, halfL - 0.72);
    const blockMat = new THREE.MeshStandardMaterial({ color: '#4B5563', roughness: 0.32, metalness: 0.88 });
    const pistonMat = new THREE.MeshStandardMaterial({
      color: '#C5A47E',
      emissive: '#C5A47E',
      emissiveIntensity: 0.72,
      roughness: 0.2,
      metalness: 0.94,
    });
    const hybridMat = new THREE.MeshStandardMaterial({
      color: '#F9F8F6',
      emissive: '#C5A47E',
      emissiveIntensity: 1.3,
      roughness: 0.16,
      metalness: 0.75,
    });

    engineGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.38, 0.62), blockMat));

    const pistonMeshes: THREE.Mesh[] = [];
    const pistonGeo = new THREE.CylinderGeometry(0.062, 0.062, 0.14, 18);
    for (let i = 0; i < car.cylinders; i++) {
      const p = new THREE.Mesh(pistonGeo, pistonMat);
      p.position.set((i - (car.cylinders - 1) / 2) * 0.155, 0.24, 0);
      engineGroup.add(p);
      pistonMeshes.push(p);
    }

    const isgMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 18), hybridMat);
    isgMotor.rotation.z = Math.PI / 2;
    isgMotor.position.set(0.46, -0.02, 0.18);
    engineGroup.add(isgMotor);

    const batteryPack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.72), hybridMat);
    batteryPack.position.set(0, -0.18, -1.65);
    engineGroup.add(batteryPack);

    const energyLineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.46, -0.02, 0.18),
      new THREE.Vector3(0.32, -0.16, -0.5),
      new THREE.Vector3(0.0, -0.16, -1.5),
    ]);
    const energyTubeMat = new THREE.MeshBasicMaterial({ color: '#E5CBA5', transparent: true, opacity: 0.92 });
    const energyTube = new THREE.Mesh(new THREE.TubeGeometry(energyLineCurve, 24, 0.024, 8, false), energyTubeMat);
    engineGroup.add(energyTube);
    engineGroup.visible = false;
    carGroup.add(engineGroup);

    // SAFETY CHASSIS GROUP (Champagne HEARTECT rails + ivory/amber airbag pillows)
    const safetyGroup = new THREE.Group();
    const chassisMat = new THREE.MeshStandardMaterial({
      color: '#C5A47E',
      emissive: '#C5A47E',
      emissiveIntensity: 0.7,
      roughness: 0.22,
      metalness: 0.88,
    });
    const railGeo = new THREE.BoxGeometry(0.11, 0.11, dims.length - 0.35);
    [-0.58, 0.58].forEach((x) => {
      const rail = new THREE.Mesh(railGeo, chassisMat);
      rail.position.set(x, dims.groundY + 0.04, 0);
      safetyGroup.add(rail);
    });
    [-1.1, 0.15, 1.25].forEach((z) => {
      const cross = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.08, 0.12), chassisMat);
      cross.position.set(0, dims.groundY + 0.04, z);
      safetyGroup.add(cross);
    });

    const airbagMat = new THREE.MeshStandardMaterial({
      color: '#F9F8F6',
      emissive: '#C5A47E',
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.72,
      roughness: 0.32,
    });
    const abCoords: [number, number, number][] = [
      [-0.36, dims.beltY + 0.12, 0.45],
      [0.36, dims.beltY + 0.12, 0.45],
      [-0.64, dims.beltY + 0.28, -0.1],
      [0.64, dims.beltY + 0.28, -0.1],
      [-0.62, dims.roofY - 0.22, -0.55],
      [0.62, dims.roofY - 0.22, -0.55],
    ];
    abCoords.slice(0, car.airbags).forEach(([x, y, z]) => {
      const pillow = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), airbagMat);
      pillow.scale.set(0.8, 0.72, 1.15);
      pillow.position.set(x, y, z);
      safetyGroup.add(pillow);
    });
    safetyGroup.visible = false;
    carGroup.add(safetyGroup);

    // INTERIOR COCKPIT GROUP
    const interiorGroup = new THREE.Group();
    const seatMat = new THREE.MeshStandardMaterial({ color: '#C8B9A6', roughness: 0.72, metalness: 0.08 });
    const dashMat = new THREE.MeshStandardMaterial({ color: '#181B22', roughness: 0.48, metalness: 0.25 });
    const screenMat = new THREE.MeshStandardMaterial({ color: '#111827', emissive: '#C5A47E', emissiveIntensity: 0.65 });
    const shifterMat = new THREE.MeshStandardMaterial({ color: '#C5A47E', roughness: 0.18, metalness: 0.94 });

    const dash = new THREE.Mesh(new THREE.BoxGeometry(dims.width - 0.36, 0.3, 0.42), dashMat);
    dash.position.set(0, dims.beltY + 0.02, dims.hoodEnd - 0.36);
    interiorGroup.add(dash);

    const infotainment = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.2, 0.04), screenMat);
    infotainment.position.set(0, dims.beltY + 0.25, dims.hoodEnd - 0.48);
    interiorGroup.add(infotainment);

    const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.02, 10, 24), dashMat);
    wheelRing.position.set(0.36, dims.beltY + 0.12, dims.hoodEnd - 0.62);
    wheelRing.rotation.x = 0.42;
    interiorGroup.add(wheelRing);

    const consoleMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.82), dashMat);
    consoleMesh.position.set(0, dims.groundY + 0.24, dims.hoodEnd - 0.78);
    interiorGroup.add(consoleMesh);

    const shifter = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.018, 0.18, 12), shifterMat);
    shifter.position.set(0, dims.groundY + 0.42, dims.hoodEnd - 0.64);
    interiorGroup.add(shifter);

    [-0.36, 0.36].forEach((x) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.48), seatMat);
      base.position.set(x, dims.groundY + 0.26, -0.05);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.56, 0.12), seatMat);
      back.position.set(x, dims.groundY + 0.58, -0.26);
      back.rotation.x = -0.16;
      const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.1), seatMat);
      headrest.position.set(x, dims.groundY + 0.94, -0.31);
      interiorGroup.add(base, back, headrest);
    });

    const rearBench = new THREE.Mesh(new THREE.BoxGeometry(dims.width - 0.48, 0.12, 0.44), seatMat);
    rearBench.position.set(0, dims.groundY + 0.28, -0.95);
    const rearBack = new THREE.Mesh(new THREE.BoxGeometry(dims.width - 0.48, 0.52, 0.12), seatMat);
    rearBack.position.set(0, dims.groundY + 0.58, -1.14);
    interiorGroup.add(rearBench, rearBack);

    carGroup.add(interiorGroup);
    scene.add(carGroup);

    const modeCameraTargets: Record<StudioMode, { pos: THREE.Vector3; target: THREE.Vector3 }> = {
      exterior: { pos: new THREE.Vector3(4.55, 1.72, 4.9), target: new THREE.Vector3(0, 0.78, 0) },
      engine: { pos: new THREE.Vector3(2.8, 1.92, 3.2), target: new THREE.Vector3(0, 0.72, halfL - 0.85) },
      interior: { pos: new THREE.Vector3(0.42, 2.52, -2.05), target: new THREE.Vector3(0, 0.88, 0.35) },
      safety: { pos: new THREE.Vector3(-4.1, 2.35, 4.15), target: new THREE.Vector3(0, 0.78, 0) },
    };

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) frameId = window.setTimeout(poll, 6);
        else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    };

    let hotspotTick = 0;

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const st = stateRef.current;

      if (st.backdrop === 'alabaster') {
        scene.background = new THREE.Color('#F2F0EA');
        (scene.fog as THREE.Fog).color.set('#F2F0EA');
        floorMat.color.set('#EAE7DF');
        studioLightGroup.visible = false;
        hemi.intensity = 1.15;
        keyLight.intensity = 2.35;
        keyLight.color.set('#FFFBF2');
        rimLight.intensity = 0.95;
        rimLight.color.set('#D1D5DB');
      } else {
        scene.background = new THREE.Color('#0B0D11');
        (scene.fog as THREE.Fog).color.set('#0B0D11');
        floorMat.color.set('#0F1218');
        studioLightGroup.visible = true;
        hemi.intensity = 0.72;
        keyLight.intensity = 2.45;
        keyLight.color.set('#FFF7EC');
        rimLight.intensity = 1.9;
        rimLight.color.set('#C5A47E');
      }

      bodyPaintMat.color.set(st.paint.hex);
      bodyPaintMat.metalness = Math.max(0.45, st.paint.metallic);
      bodyPaintMat.roughness = Math.min(0.22, st.paint.roughness);
      if (!dims.isDualToneCap || (st.car.id !== 'swift' && st.car.id !== 'brezza' && st.car.id !== 'wagonr')) {
        roofMat.color.set(st.paint.hex);
      }

      if (st.alloyStyle === 'matte-black') {
        rimMainMat.color.set('#1F232B');
        rimMainMat.metalness = 0.5;
        rimMainMat.roughness = 0.48;
        rimAccentMat.color.set('#C5A47E');
      } else {
        rimMainMat.color.set('#E2E6EC');
        rimMainMat.metalness = 0.96;
        rimMainMat.roughness = 0.14;
        rimAccentMat.color.set('#171A21');
      }

      drlMat.emissiveIntensity = st.drlOn ? (st.backdrop === 'obsidian' ? 4.0 : 2.3) : 0;
      headlampMat.emissiveIntensity = st.headlampsOn ? (st.backdrop === 'obsidian' ? 4.4 : 2.9) : 0;
      beamMat.opacity = st.headlampsOn ? (st.backdrop === 'obsidian' ? 0.28 : 0.08) : 0;
      const blink = st.indicatorsOn && Math.floor(elapsed * 2.3) % 2 === 0;
      indicatorMat.emissiveIntensity = blink ? 3.8 : 0;

      if (st.mode !== lastMode) {
        lastMode = st.mode;
        userInteracted = false;
      }

      const targetBodyOpacity = st.mode === 'exterior' ? 1 : st.mode === 'engine' ? 0.14 : st.mode === 'interior' ? 0.08 : 0.12;
      const targetWireOpacity = st.mode === 'engine' || st.mode === 'safety' ? 0.46 : 0;
      const targetGlassOpacity = st.mode === 'exterior' ? 0.82 : 0.05;

      bodyPaintMat.opacity = THREE.MathUtils.damp(bodyPaintMat.opacity, targetBodyOpacity, 7, delta);
      roofMat.opacity = THREE.MathUtils.damp(roofMat.opacity, st.mode === 'interior' ? 0 : targetBodyOpacity, 7, delta);
      claddingMat.opacity = THREE.MathUtils.damp(claddingMat.opacity, st.mode === 'exterior' ? 1 : 0.2, 7, delta);
      glossBlackMat.opacity = THREE.MathUtils.damp(glossBlackMat.opacity, st.mode === 'exterior' ? 1 : 0.18, 7, delta);
      skidSilverMat.opacity = THREE.MathUtils.damp(skidSilverMat.opacity, st.mode === 'exterior' ? 1 : 0.2, 7, delta);
      chromeMat.opacity = THREE.MathUtils.damp(chromeMat.opacity, st.mode === 'exterior' ? 1 : 0.22, 7, delta);
      grilleMat.opacity = THREE.MathUtils.damp(grilleMat.opacity, st.mode === 'exterior' ? 1 : 0.15, 7, delta);
      plateMat.opacity = THREE.MathUtils.damp(plateMat.opacity, st.mode === 'exterior' ? 1 : 0.1, 7, delta);
      glassMat.opacity = THREE.MathUtils.damp(glassMat.opacity, targetGlassOpacity, 7, delta);
      xrayWireMat.opacity = THREE.MathUtils.damp(xrayWireMat.opacity, targetWireOpacity, 7, delta);

      engineGroup.visible = st.mode === 'engine';
      safetyGroup.visible = st.mode === 'safety';
      energyTubeMat.opacity = 0.55 + Math.sin(elapsed * 6) * 0.38;

      const speedMult = st.engineRunning ? 22 : 3.2;
      pistonMeshes.forEach((p, idx) => {
        const phase = elapsed * speedMult + (idx * Math.PI * 2) / pistonMeshes.length;
        p.position.y = 0.24 + Math.sin(phase) * 0.058;
      });

      carGroup.position.y = st.engineRunning && st.mode === 'exterior' ? Math.sin(elapsed * 42) * 0.0022 : 0;
      shifter.rotation.x = THREE.MathUtils.damp(shifter.rotation.x, st.gearMode === 'auto' ? 0.26 : -0.14, 10, delta);

      if (!userInteracted) {
        const preset = modeCameraTargets[st.mode];
        camera.position.x = THREE.MathUtils.damp(camera.position.x, preset.pos.x, 4.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, preset.pos.y, 4.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, preset.pos.z, 4.5, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, preset.target.x, 5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, preset.target.y, 5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, preset.target.z, 5, delta);
      }

      controls.update();
      renderer.render(scene, camera);

      hotspotTick++;
      if (hotspotTick % 3 === 0) {
        const w = container.clientWidth || width;
        const h = container.clientHeight || height;
        const zones: { id: 'engine' | 'interior' | 'safety'; label: string; pos: THREE.Vector3 }[] = [
          { id: 'engine', label: 'Engine X-Ray', pos: new THREE.Vector3(0, dims.beltY + 0.14, halfL - 0.65) },
          { id: 'interior', label: 'Interior & Gears', pos: new THREE.Vector3(0, dims.roofY + 0.08, -0.25) },
          { id: 'safety', label: 'Safety Chassis', pos: new THREE.Vector3(dims.width / 2 + 0.06, dims.wheelRadius + 0.14, dims.wheelZ) },
        ];
        const nextSpots: HotspotPosition[] = zones.map((z) => {
          _projVec.copy(z.pos).project(camera);
          return {
            id: z.id,
            label: z.label,
            x: ((_projVec.x + 1) / 2) * w,
            y: ((-_projVec.y + 1) / 2) * h,
            visible: _projVec.z < 1 && _projVec.x > -0.9 && _projVec.x < 0.9 && _projVec.y > -0.9 && _projVec.y < 0.9,
          };
        });
        setHotspots(nextSpots);
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    if (!isSoftwareGl) renderer.compile(scene, camera);
    tick();

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      envTex.dispose();
      shadowTex.dispose();
      tireShadowTex.dispose();
      plateTex.dispose();
      grilleTex.dispose();
      rotorTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [car.id, car.archetype, car.cylinders, car.airbags]);

  if (contextLost) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#0B0D11] text-sm text-white/60">
        3D studio preview temporarily paused due to graphics context reset.
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {mode === 'exterior' && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {hotspots.map((spot) =>
            spot.visible ? (
              <button
                key={spot.id}
                type="button"
                onClick={() => onHotspotSelect(spot.id)}
                className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 border border-white/25 bg-[#0B0D11]/88 px-3 py-1.5 text-left transition-transform duration-150 hover:scale-105 hover:border-[#C5A47E]"
                style={{ left: `${spot.x}px`, top: `${spot.y}px` }}
              >
                <span className="flex items-center gap-2 whitespace-nowrap text-[11px] font-medium tracking-[0.04em] text-[#F9F8F6]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C5A47E]" />
                  {spot.label}
                </span>
              </button>
            ) : null
          )}
        </div>
      )}

      <div className="pointer-events-none absolute bottom-16 right-5 hidden font-mono text-[10px] tracking-[0.1em] text-white/40 sm:block">
        DRAG TO ORBIT · SCROLL TO ZOOM
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface Props {
  ambience: 'morning' | 'sunset';
}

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

function createFasciaTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 192);
  grad.addColorStop(0, '#E4E6EB');
  grad.addColorStop(0.5, '#D1D5DC');
  grad.addColorStop(1, '#BEC3CC');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 192);

  // Subtle horizontal brushed panel seams
  ctx.strokeStyle = 'rgba(17,19,24,0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 178);
  ctx.lineTo(1024, 178);
  ctx.stroke();

  // Brand emblem + text
  ctx.fillStyle = '#1D4ED8';
  ctx.font = '700 44px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('MARUTI SUZUKI  ARENA', 66, 114);

  ctx.fillStyle = '#111318';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('LAHOTI MOTORS  ·  PRATAP NAGAR, BIDAR', 66, 152);

  // Small blue diamond emblem on left
  ctx.save();
  ctx.translate(36, 98);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#1E3A8A';
  ctx.fillRect(-12, -12, 24, 24);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTravertineTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#EAE4D8';
  ctx.fillRect(0, 0, 512, 512);

  // Soft stone grain streaks
  for (let i = 0; i < 160; i++) {
    const y = Math.random() * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(184,155,114,0.08)' : 'rgba(255,255,255,0.22)';
    ctx.fillRect(0, y, 512, 1 + Math.random() * 3);
  }

  // Tile seams
  ctx.strokeStyle = 'rgba(120,108,92,0.18)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 512; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

function buildDisplayCar(colorHex: string, scale = 1): THREE.Group {
  const group = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    metalness: 0.65,
    roughness: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });
  const glass = new THREE.MeshStandardMaterial({
    color: '#1E293B',
    metalness: 0.3,
    roughness: 0.1,
    transparent: true,
    opacity: 0.78,
  });
  const rubber = new THREE.MeshStandardMaterial({ color: '#15181E', roughness: 0.9, metalness: 0.05 });
  const rim = new THREE.MeshStandardMaterial({ color: '#D1D5DB', roughness: 0.2, metalness: 0.9 });
  const drl = new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#E0F2FE', emissiveIntensity: 1.5 });

  // Lower body
  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.56, 3.85), paint);
  lower.position.y = 0.58;
  lower.castShadow = true;
  lower.receiveShadow = true;
  group.add(lower);

  // Sculpted cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.52, 2.0), paint);
  cabin.position.set(0, 1.08, -0.22);
  cabin.castShadow = true;
  group.add(cabin);

  // Glass greenhouse band
  const greenhouse = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.4, 1.82), glass);
  greenhouse.position.set(0, 1.05, -0.22);
  group.add(greenhouse);

  // Headlamps
  const lampGeo = new THREE.BoxGeometry(0.36, 0.1, 0.08);
  [-0.58, 0.58].forEach((x) => {
    const lamp = new THREE.Mesh(lampGeo, drl);
    lamp.position.set(x, 0.66, 1.91);
    group.add(lamp);
  });

  // 4 Wheels seated flush at y = 0
  const tireGeo = new THREE.CylinderGeometry(0.33, 0.33, 0.22, 20);
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.24, 12);
  rimGeo.rotateZ(Math.PI / 2);

  [
    [-0.86, 1.24],
    [0.86, 1.24],
    [-0.86, -1.24],
    [0.86, -1.24],
  ].forEach(([x, z]) => {
    const tire = new THREE.Mesh(tireGeo, rubber);
    tire.position.set(x, 0.33, z);
    tire.castShadow = true;
    const wheelRim = new THREE.Mesh(rimGeo, rim);
    wheelRim.position.set(x, 0.33, z);
    group.add(tire, wheelRim);
  });

  group.scale.setScalar(scale);
  return group;
}

export function Showroom3DCanvas({ ambience }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const ambienceRef = useRef(ambience);
  const updateAmbienceFn = useRef<((mode: 'morning' | 'sunset') => void) | null>(null);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    ambienceRef.current = ambience;
    updateAmbienceFn.current?.(ambience);
  }, [ambience]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 560;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F3EFE6');
    scene.fog = new THREE.Fog('#F3EFE6', 24, 58);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.2, 120);
    camera.position.set(-4.5, 4.2, 19.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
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
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 2.2, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.minDistance = 12;
    controls.maxDistance = 30;
    controls.enablePan = false;
    controls.minAzimuthAngle = -0.68;
    controls.maxAzimuthAngle = 0.68;
    controls.update();

    // Lighting Rig
    const hemi = new THREE.HemisphereLight('#F8FAFC', '#D6CFC0', 0.9);
    scene.add(hemi);

    const sunKey = new THREE.DirectionalLight('#FFF6E5', 2.2);
    sunKey.position.set(14, 18, 16);
    sunKey.castShadow = !isSoftwareGl;
    sunKey.shadow.mapSize.set(1024, 1024);
    sunKey.shadow.camera.left = -16;
    sunKey.shadow.camera.right = 16;
    sunKey.shadow.camera.top = 12;
    sunKey.shadow.camera.bottom = -12;
    sunKey.shadow.bias = -0.0005;
    sunKey.shadow.normalBias = 0.03;
    scene.add(sunKey);

    const interiorLight1 = new THREE.PointLight('#FFF3DC', 18, 16, 1.4);
    interiorLight1.position.set(-5.5, 4.4, -1.5);
    const interiorLight2 = new THREE.PointLight('#FFF3DC', 18, 16, 1.4);
    interiorLight2.position.set(3.5, 4.4, -1.5);
    scene.add(interiorLight1, interiorLight2);

    // Travertine Stone Forecourt
    const travTex = createTravertineTexture();
    travTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const forecourtMat = new THREE.MeshStandardMaterial({
      map: travTex,
      roughness: 0.78,
      metalness: 0.04,
    });
    const forecourt = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), forecourtMat);
    forecourt.rotation.x = -Math.PI / 2;
    forecourt.position.y = 0;
    forecourt.receiveShadow = true;
    scene.add(forecourt);

    // Architectural Showroom Group
    const building = new THREE.Group();

    const plinthMat = new THREE.MeshStandardMaterial({ color: '#D7D1C6', roughness: 0.72, metalness: 0.05 });
    const aluminumMat = new THREE.MeshStandardMaterial({ color: '#CBD0D8', roughness: 0.32, metalness: 0.72 });
    const blueFinMat = new THREE.MeshPhysicalMaterial({
      color: '#173E8A',
      roughness: 0.25,
      metalness: 0.35,
      clearcoat: 0.7,
    });
    const backWallMat = new THREE.MeshStandardMaterial({ color: '#F7F4ED', roughness: 0.85, metalness: 0.02 });
    const floorInnerMat = new THREE.MeshStandardMaterial({ color: '#EFECE6', roughness: 0.35, metalness: 0.08 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#E6F0FA',
      roughness: 0.06,
      metalness: 0.05,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const mullionMat = new THREE.MeshStandardMaterial({ color: '#374151', roughness: 0.35, metalness: 0.8 });

    // Raised Plinth & Steps
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(20.6, 0.55, 11.4), plinthMat);
    plinth.position.set(0, 0.275, -2.2);
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    building.add(plinth);

    const innerFloor = new THREE.Mesh(new THREE.BoxGeometry(19.8, 0.04, 10.6), floorInnerMat);
    innerFloor.position.set(0, 0.56, -2.2);
    innerFloor.receiveShadow = true;
    building.add(innerFloor);

    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.14, 0.42), plinthMat);
      step.position.set(-0.6, 0.07 + s * 0.15, 4.35 - s * 0.42);
      step.receiveShadow = true;
      building.add(step);
    }

    // Back & Side Walls + Warm Wood Accent Wall
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(19.6, 5.4, 0.4), backWallMat);
    backWall.position.set(0, 3.25, -7.2);
    backWall.receiveShadow = true;
    building.add(backWall);

    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 5.6, 10.8), aluminumMat);
    leftPillar.position.set(-9.6, 3.35, -2.1);
    leftPillar.castShadow = true;
    building.add(leftPillar);

    // Signature Blue Angled Fascia Fin on the Right (matching real attached photo)
    const finShape = new THREE.Shape();
    finShape.moveTo(0, 0);
    finShape.lineTo(2.4, 0);
    finShape.lineTo(1.75, 5.7);
    finShape.lineTo(-0.35, 5.7);
    finShape.closePath();
    const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 3.4, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06 });
    const rightFin = new THREE.Mesh(finGeo, blueFinMat);
    rightFin.position.set(7.9, 0.55, 0.25);
    rightFin.castShadow = true;
    building.add(rightFin);

    // Roof canopy + Main Fascia Signage
    const roof = new THREE.Mesh(new THREE.BoxGeometry(21.4, 0.4, 12.2), aluminumMat);
    roof.position.set(0, 6.0, -1.9);
    roof.castShadow = true;
    building.add(roof);

    const fasciaTex = createFasciaTexture();
    fasciaTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const fasciaFrontMat = new THREE.MeshStandardMaterial({ map: fasciaTex, roughness: 0.35, metalness: 0.45 });
    const fasciaBox = new THREE.Mesh(new THREE.BoxGeometry(21.4, 1.95, 0.55), [
      aluminumMat,
      aluminumMat,
      aluminumMat,
      aluminumMat,
      fasciaFrontMat,
      aluminumMat,
    ]);
    fasciaBox.position.set(0, 7.02, 3.92);
    fasciaBox.castShadow = true;
    building.add(fasciaBox);

    // Glass Curtain Wall & Mullions
    const glassWall = new THREE.Mesh(new THREE.PlaneGeometry(17.2, 5.25), glassMat);
    glassWall.position.set(-0.6, 3.2, 3.25);
    glassWall.renderOrder = 3;
    building.add(glassWall);

    for (let x = -9; x <= 7.8; x += 2.1) {
      const mul = new THREE.Mesh(new THREE.BoxGeometry(0.06, 5.3, 0.14), mullionMat);
      mul.position.set(x, 3.2, 3.25);
      building.add(mul);
    }

    // Ceiling recessed LED strips
    const ledMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#FFFBEB', emissiveIntensity: 1.4 });
    for (let r = 0; r < 3; r++) {
      for (let c = -3; c <= 2; c++) {
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.04, 0.45), ledMat);
        led.position.set(c * 2.4 + 0.5, 5.76, -4.5 + r * 2.8);
        building.add(led);
      }
    }

    // Parked Display Cars inside the Glass Bays
    const brezza = buildDisplayCar('#F2F3F5', 0.92);
    brezza.position.set(-5.6, 0.58, 0.2);
    brezza.rotation.y = 0.45;
    building.add(brezza);

    const swift = buildDisplayCar('#B91C1C', 0.88);
    swift.position.set(-1.6, 0.58, -2.1);
    swift.rotation.y = 0.15;
    building.add(swift);

    const dzire = buildDisplayCar('#C7CCD4', 0.9);
    dzire.position.set(2.4, 0.58, 0.25);
    dzire.rotation.y = -0.35;
    building.add(dzire);

    const ertiga = buildDisplayCar('#525864', 0.95);
    ertiga.position.set(5.4, 0.58, -3.6);
    ertiga.rotation.y = -0.22;
    building.add(ertiga);

    // Planter Beds & Instanced Grass Tufts
    const planterLeft = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.65, 1.15), plinthMat);
    planterLeft.position.set(-7.5, 0.325, 4.1);
    const planterRight = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.65, 1.15), plinthMat);
    planterRight.position.set(5.8, 0.325, 4.1);
    building.add(planterLeft, planterRight);

    const bladeGeo = new THREE.ConeGeometry(0.06, 0.55, 4);
    const bladeMat = new THREE.MeshStandardMaterial({ color: '#4E6B47', roughness: 0.88 });
    const count = 48;
    const bushes = new THREE.InstancedMesh(bladeGeo, bladeMat, count);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const onLeft = i < 20;
      const x = onLeft
        ? -9.3 + (i / 19) * 3.6
        : 3.2 + ((i - 20) / 27) * 5.2;
      dummy.position.set(x, 0.88, 4.1 + (Math.sin(i * 3.7) * 0.25));
      dummy.rotation.set(Math.sin(i) * 0.25, i * 0.8, Math.cos(i) * 0.25);
      const s = 0.78 + (i % 5) * 0.1;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      bushes.setMatrixAt(i, dummy.matrix);
    }
    bushes.computeBoundingSphere();
    building.add(bushes);

    scene.add(building);

    // Render on-demand loop
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    const applyAmbience = (mode: 'morning' | 'sunset') => {
      if (mode === 'sunset') {
        scene.background = new THREE.Color('#EFE3D0');
        (scene.fog as THREE.Fog).color.set('#EFE3D0');
        sunKey.color.set('#FFCF91');
        sunKey.intensity = 2.65;
        sunKey.position.set(-16, 8, 14);
        hemi.color.set('#FDE6C4');
        hemi.groundColor.set('#9E8A74');
        hemi.intensity = 0.72;
        interiorLight1.intensity = 28;
        interiorLight2.intensity = 28;
        renderer.toneMappingExposure = 1.04;
      } else {
        scene.background = new THREE.Color('#F3F4F6');
        (scene.fog as THREE.Fog).color.set('#F3F4F6');
        sunKey.color.set('#FFF9EF');
        sunKey.intensity = 2.25;
        sunKey.position.set(14, 18, 16);
        hemi.color.set('#F8FAFC');
        hemi.groundColor.set('#D6CFC0');
        hemi.intensity = 0.96;
        interiorLight1.intensity = 18;
        interiorLight2.intensity = 18;
        renderer.toneMappingExposure = 1.08;
      }
      requestRender();
    };

    updateAmbienceFn.current = applyAmbience;
    applyAmbience(ambienceRef.current);

    controls.addEventListener('change', requestRender);

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 1200;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      envTex.dispose();
      travTex.dispose();
      fasciaTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (contextLost) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#F7F6F2] text-sm text-[#4B5563]">
        3D Showroom graphics context paused. Switch back to Showroom Photo to continue touring.
      </div>
    );
  }

  return <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />;
}

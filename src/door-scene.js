import * as THREE from 'three';
import gsap from 'gsap';

function createPetalTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 28);
  grad.addColorStop(0, 'rgba(255, 224, 240, 0.95)');
  grad.addColorStop(0.65, 'rgba(244, 134, 188, 0.88)');
  grad.addColorStop(1, 'rgba(232, 92, 158, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(32, 32, 18, 26, 0.35, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function initLandingScene() {
  const canvas = document.getElementById('door-canvas');
  const enterBtn = document.getElementById('enter-door-btn');
  const hudEl = document.getElementById('door-hud');
  const warpFlashEl = document.getElementById('portal-warp-flash');
  const fallbackEl = document.getElementById('door-fallback');
  const portalVideo = document.getElementById('portal-video');

  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    fallbackEl?.classList.add('show');
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x161432);

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.05,
    120
  );
  const restCamZ = 6.0;
  camera.position.set(0, 0, restCamZ);
  camera.lookAt(0, 0, 0);

  // Load high-resolution scene plates, door leaf & character arm sprites
  const loader = new THREE.TextureLoader();
  const closedTex = loader.load('assets/landing/scene-closed.webp');
  const openTex = loader.load('assets/landing/scene-open.webp');
  const doorLeafTex = loader.load('assets/landing/door-leaf.png');
  const armTex = loader.load('assets/landing/doraemon-arm.png');
  const nobitaArmTex = loader.load('assets/landing/nobita-arm.png');
  [closedTex, openTex, doorLeafTex, armTex, nobitaArmTex].forEach((t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
  });

  // Prepare VideoTexture from the trimmed AI portal fly-through
  let videoTex = null;
  if (portalVideo) {
    videoTex = new THREE.VideoTexture(portalVideo);
    videoTex.colorSpace = THREE.SRGBColorSpace;
    videoTex.minFilter = THREE.LinearFilter;
    videoTex.magFilter = THREE.LinearFilter;
    videoTex.generateMipmaps = false;
  }

  const IMG_ASPECT = 1376 / 768;

  function getCoverMetrics() {
    const viewAspect = window.innerWidth / window.innerHeight;
    const vFovRad = THREE.MathUtils.degToRad(camera.fov);
    const viewH = 2 * Math.tan(vFovRad / 2) * restCamZ;
    const viewW = viewH * viewAspect;

    let planeW, planeH;
    if (viewAspect >= IMG_ASPECT) {
      planeW = viewW;
      planeH = planeW / IMG_ASPECT;
    } else {
      planeH = viewH;
      planeW = planeH * IMG_ASPECT;
    }

    const focusShiftX = viewAspect < 1.15 ? -planeW * 0.12 : 0;
    return { viewW, viewH, planeW, planeH, focusShiftX };
  }

  const plateUniforms = {
    uClosedTex: { value: closedTex },
    uOpenTex: { value: openTex },
    uVideoTex: { value: videoTex || openTex },
    uTime: { value: 0 },
    uOpenMix: { value: 0 },
    uDoorReveal: { value: 0 },
    uVideoMix: { value: 0 },
    uVideoOffset: { value: new THREE.Vector2(0.0055, 0.0055) },
    uDoorGlow: { value: 0.45 },
  };

  const plateMat = new THREE.ShaderMaterial({
    uniforms: plateUniforms,
    transparent: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uClosedTex;
      uniform sampler2D uOpenTex;
      uniform sampler2D uVideoTex;
      uniform float uTime;
      uniform float uOpenMix;
      uniform float uDoorReveal;
      uniform float uVideoMix;
      uniform vec2 uVideoOffset;
      uniform float uDoorGlow;
      varying vec2 vUv;

      void main() {
        vec2 uv = vUv;

        // Fade subtle procedural ambient motion out cleanly before video handoff
        float idleWeight = 1.0 - max(uOpenMix, uVideoMix);

        // Top-left cherry blossom wind sway anchored at top-left stem corner (0, 1)
        float topRegion = smoothstep(0.42, 0.06, uv.x) * smoothstep(0.64, 0.92, uv.y);
        float topTipWeight = smoothstep(0.0, 0.28, length(uv - vec2(0.0, 1.0)));
        float topBreeze = sin(uTime * 1.35 + uv.x * 19.0 + uv.y * 13.0) * 0.55
                        + sin(uTime * 2.4 + uv.x * 31.0) * 0.25
                        + sin(uTime * 0.65) * 0.35;
        vec2 topOffset = vec2(topBreeze * 0.0042, cos(uTime * 1.15 + uv.x * 16.0) * 0.0032)
                       * topRegion * topTipWeight * idleWeight;

        // Bottom-left foreground blossoms wind sway anchored at bottom-left corner (0, 0)
        float botRegion = smoothstep(0.32, 0.04, uv.x) * smoothstep(0.38, 0.06, uv.y);
        float botTipWeight = smoothstep(0.0, 0.24, length(uv - vec2(0.0, 0.0)));
        float botBreeze = sin(uTime * 1.15 + uv.y * 16.0 + 1.2) * 0.65
                        + sin(uTime * 2.1 + uv.x * 24.0) * 0.3;
        vec2 botOffset = vec2(botBreeze * 0.0052, sin(uTime * 1.45 + uv.x * 14.0) * 0.0036)
                       * botRegion * botTipWeight * idleWeight;

        // Gentle breathing sway on Nobita & Doraemon anchored at their feet (v ~ 0.18)
        float duoX = smoothstep(0.35, 0.41, uv.x) * smoothstep(0.62, 0.56, uv.x);
        float duoY = smoothstep(0.18, 0.34, uv.y) * smoothstep(0.68, 0.56, uv.y);
        float breathe = sin(uTime * 1.9) * 0.0018 * duoX * duoY * idleWeight;

        vec2 sampleUv = clamp(uv + topOffset + botOffset + vec2(0.0, breathe), vec2(0.001), vec2(0.999));

        vec4 closedCol = texture2D(uClosedTex, sampleUv);
        vec4 openCol = texture2D(uOpenTex, sampleUv);

        // Doorway opening mask (reveals glowing birthday interior behind swinging 3D door leaf)
        float inDoorX = smoothstep(0.613, 0.623, uv.x) * smoothstep(0.815, 0.805, uv.x);
        float inDoorY = smoothstep(0.208, 0.220, uv.y) * smoothstep(0.888, 0.874, uv.y);
        float inDoor = inDoorX * inDoorY;

        float mixAmt = max(uOpenMix, inDoor * uDoorReveal);
        vec3 col = mix(closedCol.rgb, openCol.rgb, mixAmt);

        // Breathing golden threshold glow around the closed Anywhere Door & floor spill
        float seamDist = min(
          min(abs(uv.x - 0.617), abs(uv.x - 0.806)),
          min(abs(uv.y - 0.221), abs(uv.y - 0.879))
        );
        float seamGlow = exp(-seamDist * 130.0) * inDoorX * smoothstep(0.18, 0.24, uv.y) * smoothstep(0.90, 0.85, uv.y);
        float floorGlow = smoothstep(0.24, 0.04, uv.y) * smoothstep(0.45, 0.72, uv.x) * smoothstep(0.94, 0.72, uv.x);
        float pulse = (0.75 + 0.25 * sin(uTime * 2.2)) * uDoorGlow * idleWeight;

        col += vec3(1.0, 0.78, 0.36) * seamGlow * 0.28 * pulse;
        col += vec3(1.0, 0.62, 0.34) * floorGlow * 0.06 * pulse;

        // Crossfade seamlessly into the AI portal fly-through video
        if (uVideoMix > 0.001) {
          vec2 vUvSample = clamp(uv + uVideoOffset, vec2(0.001), vec2(0.999));
          vec3 videoCol = texture2D(uVideoTex, vUvSample).rgb;
          col = mix(col, videoCol, uVideoMix);
        }

        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });

  const stagePlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), plateMat);
  scene.add(stagePlane);

  // Doraemon waving arm sprite pivoted at his shoulder
  const armPivot = new THREE.Group();
  scene.add(armPivot);
  const armMat = new THREE.MeshBasicMaterial({
    map: armTex,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const armMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), armMat);
  armPivot.add(armMesh);

  // Nobita welcoming right arm sprite pivoted at his shoulder
  const nobitaArmPivot = new THREE.Group();
  scene.add(nobitaArmPivot);
  const nobitaArmMat = new THREE.MeshBasicMaterial({
    map: nobitaArmTex,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const nobitaArmMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), nobitaArmMat);
  nobitaArmPivot.add(nobitaArmMesh);

  // Real 3D Hinged Crimson-Pink Door Leaf aligned over the closed doorway
  const doorPivot = new THREE.Group();
  scene.add(doorPivot);
  const doorLeafMat = new THREE.MeshBasicMaterial({
    map: doorLeafTex,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const doorLeafMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), doorLeafMat);
  doorPivot.add(doorLeafMesh);

  // Floating 3D pink cherry-blossom petals & gold confetti ribbons across foreground
  const petalCount = 32;
  const petalTex = createPetalTexture();
  const petalGeo = new THREE.PlaneGeometry(0.11, 0.14);
  const petalMat = new THREE.MeshBasicMaterial({
    map: petalTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const petals = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
  const petalColors = [
    new THREE.Color(0xff99cc),
    new THREE.Color(0xffc7e4),
    new THREE.Color(0xffd269),
    new THREE.Color(0xff7eb9),
  ];
  const petalData = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < petalCount; i++) {
    petalData.push({
      x: -5.2 + Math.random() * 10.4,
      y: -2.4 + Math.random() * 5.4,
      z: 0.4 + Math.random() * 1.8,
      vx: 0.22 + Math.random() * 0.32,
      vy: -0.14 - Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 2.2,
      scale: i % 3 === 0 ? 0.85 : 1.05,
    });
    petals.setColorAt(i, petalColors[i % petalColors.length]);
  }
  petals.instanceColor.needsUpdate = true;
  scene.add(petals);

  let metrics = getCoverMetrics();

  function layoutStage() {
    metrics = getCoverMetrics();
    const { planeW, planeH, focusShiftX } = metrics;

    stagePlane.scale.set(planeW, planeH, 1);
    stagePlane.position.set(focusShiftX, 0, 0);

    // Exact doorway UV rectangle in scene-closed.webp
    const uL = 849 / 1376;
    const uR = 1114 / 1376;
    const vB = 1 - 602 / 768;
    const vT = 1 - 98 / 768;

    const leftX = (uL - 0.5) * planeW + focusShiftX;
    const rightX = (uR - 0.5) * planeW + focusShiftX;
    const botY = (vB - 0.5) * planeH;
    const topY = (vT - 0.5) * planeH;

    const doorW = rightX - leftX;
    const doorH = topY - botY;
    const doorMidY = (botY + topY) / 2;

    doorPivot.position.set(rightX, doorMidY, 0.02);
    doorLeafMesh.scale.set(doorW, doorH, 1);
    doorLeafMesh.position.set(-doorW / 2, 0, 0);

    // Doraemon waving arm (cropped x=[785..880], y=[395..495], shoulder ~(805, 468))
    const armU0 = 785 / 1376;
    const armU1 = 880 / 1376;
    const armV0 = 1 - 495 / 768;
    const armV1 = 1 - 395 / 768;
    const armX0 = (armU0 - 0.5) * planeW + focusShiftX;
    const armX1 = (armU1 - 0.5) * planeW + focusShiftX;
    const armY0 = (armV0 - 0.5) * planeH;
    const armY1 = (armV1 - 0.5) * planeH;
    const shoulderX = (805 / 1376 - 0.5) * planeW + focusShiftX;
    const shoulderY = (1 - 468 / 768 - 0.5) * planeH;
    armPivot.position.set(shoulderX, shoulderY, 0.012);
    armMesh.scale.set(armX1 - armX0, armY1 - armY0, 1);
    armMesh.position.set((armX0 + armX1) / 2 - shoulderX, (armY0 + armY1) / 2 - shoulderY, 0);

    // Nobita welcoming arm (cropped x=[495..585], y=[385..495], shoulder ~(566, 418))
    const nU0 = 495 / 1376;
    const nU1 = 585 / 1376;
    const nV0 = 1 - 495 / 768;
    const nV1 = 1 - 385 / 768;
    const nX0 = (nU0 - 0.5) * planeW + focusShiftX;
    const nX1 = (nU1 - 0.5) * planeW + focusShiftX;
    const nY0 = (nV0 - 0.5) * planeH;
    const nY1 = (nV1 - 0.5) * planeH;
    const nShoulderX = (566 / 1376 - 0.5) * planeW + focusShiftX;
    const nShoulderY = (1 - 418 / 768 - 0.5) * planeH;
    nobitaArmPivot.position.set(nShoulderX, nShoulderY, 0.012);
    nobitaArmMesh.scale.set(nX1 - nX0, nY1 - nY0, 1);
    nobitaArmMesh.position.set((nX0 + nX1) / 2 - nShoulderX, (nY0 + nY1) / 2 - nShoulderY, 0);
  }
  layoutStage();

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let waveTween = null;
  let nobitaWaveTween = null;
  if (!reducedMotion) {
    waveTween = gsap.to(armPivot.rotation, {
      z: 0.11,
      duration: 0.68,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
    nobitaWaveTween = gsap.to(nobitaArmPivot.rotation, {
      z: -0.09,
      duration: 0.85,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }

  const pointerWorld = { nx: 0, ny: 0 };
  let isOpening = false;
  let exitStarted = false;

  function triggerGateExit() {
    if (exitStarted) return;
    exitStarted = true;
    gsap.to(warpFlashEl, {
      opacity: 1,
      duration: 0.52,
      ease: 'power2.inOut',
      onComplete: () => {
        window.location.href = 'gate.html';
      },
    });
  }

  function isPointerOverDoorOrDuo(clientX, clientY) {
    const ndcX = (clientX / window.innerWidth) * 2 - 1;
    const ndcY = -(clientY / window.innerHeight) * 2 + 1;
    const vFovRad = THREE.MathUtils.degToRad(camera.fov);
    const halfH = Math.tan(vFovRad / 2) * restCamZ;
    const halfW = halfH * (window.innerWidth / window.innerHeight);

    const worldX = ndcX * halfW;
    const worldY = ndcY * halfH;

    const u = (worldX - metrics.focusShiftX) / metrics.planeW + 0.5;
    const v = worldY / metrics.planeH + 0.5;

    return u >= 0.36 && u <= 0.84 && v >= 0.16 && v <= 0.91;
  }

  canvas.addEventListener('pointermove', (e) => {
    pointerWorld.nx = (e.clientX / window.innerWidth) * 2 - 1;
    pointerWorld.ny = -(e.clientY / window.innerHeight) * 2 + 1;
    if (isOpening) return;

    const overHero = isPointerOverDoorOrDuo(e.clientX, e.clientY);
    document.body.style.cursor = overHero ? 'pointer' : '';
    gsap.to(plateUniforms.uDoorGlow, {
      value: overHero ? 1.0 : 0.45,
      duration: 0.35,
      overwrite: 'auto',
    });
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (isOpening) return;
    if (isPointerOverDoorOrDuo(e.clientX, e.clientY)) {
      launchPortalSequence();
    }
  });

  function launchPortalSequence() {
    if (isOpening) return;
    isOpening = true;
    document.body.style.cursor = '';
    if (enterBtn) enterBtn.disabled = true;
    hudEl?.classList.add('is-warping');
    sessionStorage.setItem('hjPortalEntered', 'yes');

    if (reducedMotion || !portalVideo) {
      plateUniforms.uOpenMix.value = 1;
      triggerGateExit();
      return;
    }

    waveTween?.kill();
    nobitaWaveTween?.kill();

    const tl = gsap.timeline();

    // Phase 1: Settle character arms, swing the 3D crimson door open to reveal the open scene
    tl.set(doorLeafMat, { opacity: 1 }, 0)
      .to(armPivot.rotation, { z: 0, duration: 0.25, ease: 'power2.out' }, 0)
      .to(nobitaArmPivot.rotation, { z: 0, duration: 0.25, ease: 'power2.out' }, 0)
      .to(plateUniforms.uDoorReveal, { value: 1, duration: 0.16, ease: 'power1.out' }, 0)
      .to(doorPivot.rotation, { y: 1.24, duration: 0.95, ease: 'power3.inOut' }, 0.04)
      .to(plateUniforms.uOpenMix, { value: 1, duration: 0.45, ease: 'power2.inOut' }, 0.55)
      .to(armMat, { opacity: 0, duration: 0.28, ease: 'power1.inOut' }, 0.55)
      .to(nobitaArmMat, { opacity: 0, duration: 0.28, ease: 'power1.inOut' }, 0.55)
      .to(doorLeafMat, { opacity: 0, duration: 0.26, ease: 'power2.in' }, 0.76)
      .to(hudEl, { opacity: 0, duration: 0.55, ease: 'power2.in' }, 0.25)
      .to(petals.material, { opacity: 0, duration: 0.45, ease: 'power1.in' }, 0.65)
      .to(camera.position, { x: 0, y: 0, duration: 0.65, ease: 'power2.out' }, 0.35);

    // Phase 2: Hand off seamlessly into the AI portal fly-through video once door is open
    tl.call(
      () => {
        portalVideo.currentTime = 0;
        const playPromise = portalVideo.play();

        const startCrossfade = () => {
          gsap.to(plateUniforms.uVideoMix, {
            value: 1,
            duration: 0.28,
            ease: 'power1.inOut',
          });
          gsap.to(plateUniforms.uVideoOffset.value, {
            x: 0,
            y: 0,
            duration: 0.9,
            ease: 'power2.out',
          });
        };

        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(startCrossfade)
            .catch(() => {
              triggerGateExit();
            });
        } else {
          startCrossfade();
        }
      },
      null,
      0.92
    );

    // Sync exit bloom with final bokeh glow of the trimmed video
    portalVideo.addEventListener('timeupdate', () => {
      if (exitStarted || !portalVideo.duration) return;
      if (portalVideo.currentTime >= portalVideo.duration - 0.52) {
        triggerGateExit();
      }
    });
    portalVideo.addEventListener('ended', triggerGateExit);
    portalVideo.addEventListener('error', triggerGateExit);
  }

  enterBtn?.addEventListener('click', launchPortalSequence);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    if (!isOpening) {
      layoutStage();
    } else {
      const { planeW, planeH, focusShiftX } = getCoverMetrics();
      stagePlane.scale.set(planeW, planeH, 1);
      stagePlane.position.set(focusShiftX, 0, 0);
    }
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    plateUniforms.uTime.value = elapsed;

    if (petals.material.opacity > 0.01) {
      for (let i = 0; i < petalCount; i++) {
        const p = petalData[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt + Math.sin(elapsed * 1.8 + p.phase) * 0.0025;
        if (p.x > 5.5 || p.y < -2.8) {
          p.x = -5.4 + Math.random() * 3.5;
          p.y = 2.6 + Math.random() * 1.1;
        }
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(
          elapsed * p.rotSpeed,
          elapsed * p.rotSpeed * 0.8 + p.phase,
          p.phase + Math.sin(elapsed + p.phase) * 0.4
        );
        dummy.scale.setScalar(p.scale);
        dummy.updateMatrix();
        petals.setMatrixAt(i, dummy.matrix);
      }
      petals.instanceMatrix.needsUpdate = true;
    }

    if (!isOpening) {
      const targetX = pointerWorld.nx * 0.085;
      const targetY = pointerWorld.ny * 0.045;
      camera.position.x += (targetX - camera.position.x) * 0.06;
      camera.position.y += (targetY - camera.position.y) * 0.06;
    }
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }
  animate();
}

initLandingScene();

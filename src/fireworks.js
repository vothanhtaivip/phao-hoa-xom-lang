import * as THREE from 'three';

export const FIREWORK_CATALOG = [
  {
    id: 'mortarTube',
    name: 'Ống Cối',
    fullName: 'Ống Cối Phóng Pháo (Đặt trước rồi bỏ quả pháo vào)',
    icon: '🛢️',
    color: 0x52525b,
    isMortarTube: true,
  },
  {
    id: 'shell3',
    name: 'Quả Cối 3"',
    fullName: 'Quả Pháo Cối Nhỏ 3" (Bỏ vào Ống Cối)',
    icon: '🔴',
    color: 0xdc2626,
    isShell: true,
    fuseTime: 1.5,
  },
  {
    id: 'shell8',
    name: 'Quả Cối 8"',
    fullName: 'Siêu Quả Pháo Cối Đại 8" (Bỏ vào Ống Cối)',
    icon: '🟣',
    color: 0x9333ea,
    isShell: true,
    fuseTime: 2.0,
  },
  {
    id: 'cake25',
    name: 'Z121 BQP',
    fullName: 'Giàn Phun Viên Z121 BQP (25 Ống Không Nổ)',
    icon: '✨',
    color: 0x15803d,
    fuseTime: 1.3,
    grid: 5,
    totalShots: 25,
  },
  {
    id: 'cake49',
    name: 'Giàn TQ 49q',
    fullName: 'Pháo Giàn Trung Quốc Trung (49 Cối Nhỏ Gộp)',
    icon: '🏮',
    color: 0xb91c1c,
    fuseTime: 1.6,
    grid: 7,
    totalShots: 49,
  },
  {
    id: 'cake100',
    name: 'Giàn Đại 100q',
    fullName: 'Pháo Giàn Trung Quốc Đại (100 Cối Nhỏ Gộp)',
    icon: '👑',
    color: 0x991b1b,
    fuseTime: 1.8,
    grid: 10,
    totalShots: 100,
  },
  {
    id: 'rocket',
    name: 'Thăng Thiên',
    fullName: 'Pháo Thăng Thiên (Rít Cao Nổ Vòng)',
    icon: '🚀',
    color: 0x2563eb,
    fuseTime: 1.0,
  },
  {
    id: 'cracker',
    name: 'Pháo Dây',
    fullName: 'Bánh Pháo Đỏ Tết (Liên Thanh)',
    icon: '🧨',
    color: 0xdc2626,
    fuseTime: 1.1,
  },
  {
    id: 'bang',
    name: 'Pháo Nổ',
    fullName: 'Pháo Nổ Đùng (Chỉ Nổ Tiếng To)',
    icon: '💣',
    color: 0xef4444,
    fuseTime: 1.6,
  },
  {
    id: 'presetKit',
    name: 'Giàn Mẫu',
    fullName: 'Giàn Pháo Giao Thừa (Đặt Tự Do)',
    icon: '🎇',
    color: 0xf59e0b,
    isPresetKit: true,
  },
  {
    id: 'fuse',
    name: 'Dây Cháy',
    fullName: 'Dây Cháy Chậm (Nối Pháo)',
    icon: '〰️',
    color: 0x84cc16,
    isTool: true,
  },
];

// Authentic pyrotechnic color palettes: [primary, shiftColor, accent]
const PALETTES = [
  [0xff1e42, 0xffd054, 0xffffff], // Ruby Red -> Gold -> Silver
  [0x00e5ff, 0x6366f1, 0xe0f2fe], // Cyan -> Deep Cobalt -> White
  [0xff3df0, 0x00f5ff, 0xffd6ff], // Magenta -> Electric Cyan -> Strobe
  [0x10ff70, 0xffd700, 0xfef9c3], // Emerald Green -> Gold -> Lime
  [0xffb732, 0xffea8a, 0xffffff], // Brocade Gold -> Champagne -> Titanium
  [0xff3366, 0x22ff88, 0xffdd00], // Festival Red/Green/Gold
  [0xff69b4, 0xffd700, 0xfff0f5], // Sakura Pink -> Gold -> Pearl
];

// Z121 BQP glowing orb colors (matching real photo: bright neon green, pink/magenta, warm gold, red, white)
const Z121_COLORS = [0x34ff78, 0xff55cc, 0xffe066, 0xff3b5c, 0x7df9ff, 0xffffff];

function pickPalette() {
  return PALETTES[Math.floor(Math.random() * PALETTES.length)];
}

function createCakeLabelTexture(title, countText, bg = '#991b1b', accent = '#facc15') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 244, 116);
  ctx.fillStyle = accent;
  ctx.textAlign = 'center';
  ctx.font = 'bold 32px "Segoe UI", sans-serif';
  ctx.fillText(title, 128, 52);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px "Segoe UI", sans-serif';
  ctx.fillText(countText, 128, 96);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const labelCache = {};
function getCakeLabel(key, title, countText, bg) {
  if (!labelCache[key]) {
    labelCache[key] = createCakeLabelTexture(title, countText, bg);
  }
  return labelCache[key];
}

export function createFireworkMesh(typeId, isGhost = false) {
  const group = new THREE.Group();
  const makeMat = (color, extra = {}) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.55,
      metalness: 0.12,
      transparent: isGhost,
      opacity: isGhost ? 0.5 : 1.0,
      ...extra,
    });

  if (typeId === 'mortarTube') {
    // Reusable Heavy Steel/Fiberglass Mortar Tube with Wooden Base!
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.68), makeMat(0x5c3a21));
    base.position.y = 0.06;
    group.add(base);

    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.21, 1.05, 16, 1, true),
      makeMat(0x3f3f46, { side: THREE.DoubleSide, metalness: 0.45, roughness: 0.4 })
    );
    tube.position.y = 0.64;
    group.add(tube);

    // Inner dark bore bottom
    const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 14), makeMat(0x09090b));
    bore.position.y = 0.15;
    group.add(bore);

    // Warning stripe ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 8, 18), makeMat(0xfacc15));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.02;
    group.add(ring);

    // Visual holder for loaded shell (hidden until player drops a shell3 or shell8 inside!)
    const loadedGroup = new THREE.Group();
    loadedGroup.name = 'loadedShellVisual';
    loadedGroup.visible = false;

    const shellBall = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 12), makeMat(0xdc2626));
    shellBall.name = 'shellBall';
    shellBall.position.y = 0.96;
    loadedGroup.add(shellBall);

    // Fuse hanging out over the rim of the mortar tube!
    const hangingFuse = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.36, 6), makeMat(0x84cc16));
    hangingFuse.position.set(0.17, 1.12, 0);
    hangingFuse.rotation.z = -0.65;
    loadedGroup.add(hangingFuse);

    group.add(loadedGroup);
    return group;
  } else if (typeId === 'shell3' || typeId === 'shell8') {
    // Round artillery shell preview (for hand/ghost)
    const isMega = typeId === 'shell8';
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(isMega ? 0.18 : 0.12, 14, 14),
      makeMat(isMega ? 0x7e22ce : 0xdc2626)
    );
    ball.position.y = isMega ? 0.18 : 0.12;
    group.add(ball);
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(isMega ? 0.182 : 0.122, 0.016, 6, 16),
      makeMat(0xfacc15)
    );
    band.position.y = ball.position.y;
    group.add(band);
    return group;
  } else if (typeId === 'cake25' || typeId === 'cake49' || typeId === 'cake100') {
    const cfg = {
      cake25: { w: 0.72, h: 0.46, grid: 5, title: 'Z121 • BQP', sub: 'PHUN VIÊN 25', bg: '#166534' },
      cake49: { w: 0.96, h: 0.52, grid: 7, title: 'PHÁO HOA TQ', sub: '49 CỐI NHỎ', bg: '#b91c1c' },
      cake100: { w: 1.32, h: 0.62, grid: 10, title: 'ĐẠI PHÁO TQ', sub: '100 CỐI NHỎ', bg: '#7f1d1d' },
    }[typeId];

    const sideTex = getCakeLabel(typeId, cfg.title, cfg.sub, cfg.bg);
    const sideMat = makeMat(0xffffff, { map: sideTex });
    const topMat = makeMat(typeId === 'cake25' ? 0x14532d : 0x991b1b);
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(cfg.w, cfg.h, cfg.w),
      [sideMat, sideMat, topMat, topMat, sideMat, sideMat]
    );
    box.position.y = cfg.h / 2;
    group.add(box);

    const holeMat = makeMat(0x111827);
    const step = (cfg.w * 0.84) / cfg.grid;
    const r = step * 0.36;
    const holeGeo = new THREE.CylinderGeometry(r, r, 0.04, 7);
    const start = -((cfg.grid - 1) * step) / 2;
    for (let ix = 0; ix < cfg.grid; ix++) {
      for (let iz = 0; iz < cfg.grid; iz++) {
        const hole = new THREE.Mesh(holeGeo, holeMat);
        hole.position.set(start + ix * step, cfg.h + 0.015, start + iz * step);
        group.add(hole);
      }
    }
  } else if (typeId === 'rocket') {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.98, 6), makeMat(0xa16207));
    stick.position.set(0.04, 0.49, 0);
    stick.rotation.z = -0.05;
    group.add(stick);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.38, 10), makeMat(0x2563eb));
    body.position.set(0, 0.74, 0);
    group.add(body);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.082, 0.22, 10), makeMat(0xef4444));
    cone.position.set(0, 1.02, 0);
    group.add(cone);
  } else if (typeId === 'cracker') {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.095, 8, 18), makeMat(0xdc2626));
    coil.rotation.x = Math.PI / 2;
    coil.position.y = 0.095;
    group.add(coil);
    const inner = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.08, 8, 14), makeMat(0xef4444));
    inner.rotation.x = Math.PI / 2;
    inner.position.y = 0.095;
    group.add(inner);
    const tag = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.2), makeMat(0xfacc15));
    tag.position.y = 0.15;
    group.add(tag);
  } else if (typeId === 'bang') {
    // Classic red Pháo Nổ Đùng (sound-only big firecracker cylinder!)
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.42, 12), makeMat(0xdc2626));
    cyl.rotation.z = Math.PI / 2;
    cyl.position.y = 0.1;
    group.add(cyl);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.1, 12), makeMat(0xfacc15));
    band.rotation.z = Math.PI / 2;
    band.position.y = 0.1;
    group.add(band);
  } else if (typeId === 'presetKit') {
    // Translucent 3D footprint ghost preview for freely placing the Preset Show anywhere!
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 2.9, 28),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.06;
    group.add(ring);
    const markers = [
      [-1.8, 1.4, 0x16a34a],
      [1.8, 1.4, 0x16a34a],
      [0, 2.2, 0xdc2626],
      [0, 0, 0xb91c1c],
      [-2.0, -1.8, 0x52525b],
      [2.0, -1.8, 0x52525b],
      [0, -2.4, 0x9333ea],
    ];
    markers.forEach(([mx, mz, col]) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.5, 0.65), makeMat(col));
      box.position.set(mx, 0.25, mz);
      group.add(box);
    });
    return group;
  }

  const fuseY = typeId === 'cracker' || typeId === 'bang' ? 0.22 : 0.62;
  const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.22, 5), makeMat(0x84cc16));
  fuse.position.set(0.1, fuseY, 0);
  fuse.rotation.z = -0.45;
  group.add(fuse);

  return group;
}

export class FireworkSystem {
  constructor(scene, sound, village, onCameraShake, isMobile = false) {
    this.scene = scene;
    this.sound = sound;
    this.village = village;
    this.onCameraShake = onCameraShake;
    this.isMobile = isMobile;
    this.qScale = isMobile ? 0.52 : 1.0; // Balanced visual density for silky-smooth mobile FPS
    this.sizeBoost = isMobile ? 1.18 : 1.0;

    this.placedItems = [];
    this.shells = [];
    this.crossettes = [];
    this.fuses = [];
    this.totalLaunched = 0;
    this.megaCycle = 0;
    this.smallCycle = 0;

    this._initParticles(isMobile ? 12000 : 38000);
    this._initSmoke(isMobile ? 950 : 3600);
    this._initLightPool(isMobile ? 5 : 14);
  }

  _initParticles(maxCount) {
    this.maxParticles = maxCount;
    this.pActive = new Uint8Array(maxCount);
    this.pPos = new Float32Array(maxCount * 3);
    this.pVel = new Float32Array(maxCount * 3);
    this.pCol = new Float32Array(maxCount * 3);
    this.pCol1 = new Float32Array(maxCount * 3);
    this.pCol2 = new Float32Array(maxCount * 3);
    this.pHasShift = new Uint8Array(maxCount);
    this.pSize = new Float32Array(maxCount);
    this.pAlpha = new Float32Array(maxCount);
    this.pLife = new Float32Array(maxCount);
    this.pMaxLife = new Float32Array(maxCount);
    this.pDrag = new Float32Array(maxCount);
    this.pGrav = new Float32Array(maxCount);
    this.pTwinkle = new Uint8Array(maxCount);
    this.pTrail = new Uint8Array(maxCount);
    this.pCursor = 0;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pPos, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(this.pCol, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(this.pSize, 1));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(this.pAlpha, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aAlpha;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = aColor;
          vAlpha = aAlpha;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(aSize * (360.0 / max(1.0, -mvPos.z)), 1.5, 115.0);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          if (vAlpha <= 0.004) discard;
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv) * 2.0;
          if (d > 1.0) discard;
          float halo = pow(1.0 - d, 2.0);
          float hotCore = pow(1.0 - d, 6.5);
          vec3 col = mix(vColor, vec3(1.0, 0.99, 0.95), hotCore * 0.78);
          gl_FragColor = vec4(col, halo * vAlpha);
        }
      `,
    });

    this.pointsMesh = new THREE.Points(geo, mat);
    this.pointsMesh.frustumCulled = false;
    this.scene.add(this.pointsMesh);
  }

  _initSmoke(maxCount) {
    this.maxSmoke = maxCount;
    this.sActive = new Uint8Array(maxCount);
    this.sPos = new Float32Array(maxCount * 3);
    this.sVel = new Float32Array(maxCount * 3);
    this.sCol = new Float32Array(maxCount * 3);
    this.sSize = new Float32Array(maxCount);
    this.sGrow = new Float32Array(maxCount);
    this.sAlpha = new Float32Array(maxCount);
    this.sMaxAlpha = new Float32Array(maxCount);
    this.sLife = new Float32Array(maxCount);
    this.sMaxLife = new Float32Array(maxCount);
    this.sCursor = 0;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.sPos, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(this.sCol, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(this.sSize, 1));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(this.sAlpha, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aAlpha;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = aColor;
          vAlpha = aAlpha;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(aSize * (340.0 / max(1.0, -mvPos.z)), 2.0, 210.0);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          if (vAlpha <= 0.004) discard;
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv) * 2.0;
          if (d > 1.0) discard;
          float cloud = smoothstep(1.0, 0.0, d);
          cloud = cloud * cloud;
          gl_FragColor = vec4(vColor, cloud * vAlpha);
        }
      `,
    });

    this.smokeMesh = new THREE.Points(geo, mat);
    this.smokeMesh.frustumCulled = false;
    this.scene.add(this.smokeMesh);
  }

  _spawnSmoke(x, y, z, vx, vy, vz, size, grow, life, maxAlpha = 0.26, tintHex = 0x9ca3af) {
    const idx = this.sCursor;
    this.sCursor = (this.sCursor + 1) % this.maxSmoke;

    this.sActive[idx] = 1;
    const i3 = idx * 3;
    this.sPos[i3] = x;
    this.sPos[i3 + 1] = y;
    this.sPos[i3 + 2] = z;
    this.sVel[i3] = vx;
    this.sVel[i3 + 1] = vy;
    this.sVel[i3 + 2] = vz;

    this.sCol[i3] = ((tintHex >> 16) & 255) / 255;
    this.sCol[i3 + 1] = ((tintHex >> 8) & 255) / 255;
    this.sCol[i3 + 2] = (tintHex & 255) / 255;

    this.sSize[idx] = size;
    this.sGrow[idx] = grow;
    this.sAlpha[idx] = maxAlpha;
    this.sMaxAlpha[idx] = maxAlpha;
    this.sLife[idx] = life;
    this.sMaxLife[idx] = life;
  }

  _initLightPool(count) {
    this.lights = [];
    for (let i = 0; i < count; i++) {
      const light = new THREE.PointLight(0xffffff, 0, 110, 1.3);
      light.visible = false;
      this.scene.add(light);
      this.lights.push({ light, life: 0, maxLife: 1, peak: 0 });
    }
  }

  _flashLight(pos, colorHex, intensity = 100, duration = 0.95, distance = 110) {
    let slot = this.lights.find((l) => l.life <= 0);
    if (!slot) {
      slot = this.lights.reduce((a, b) => (a.life < b.life ? a : b));
    }
    slot.light.position.copy(pos);
    slot.light.color.setHex(colorHex);
    slot.light.distance = distance;
    slot.light.intensity = intensity;
    slot.light.visible = true;
    slot.life = duration;
    slot.maxLife = duration;
    slot.peak = intensity;
  }

  _spawnParticle(
    x, y, z, vx, vy, vz,
    colorHex, size, life,
    drag = 0.98, grav = -6.8, twinkle = 0, trail = 0,
    shiftColorHex = -1
  ) {
    const idx = this.pCursor;
    this.pCursor = (this.pCursor + 1) % this.maxParticles;

    this.pActive[idx] = 1;
    const i3 = idx * 3;
    this.pPos[i3] = x;
    this.pPos[i3 + 1] = y;
    this.pPos[i3 + 2] = z;

    this.pVel[i3] = vx;
    this.pVel[i3 + 1] = vy;
    this.pVel[i3 + 2] = vz;

    const r1 = ((colorHex >> 16) & 255) / 255;
    const g1 = ((colorHex >> 8) & 255) / 255;
    const b1 = (colorHex & 255) / 255;
    this.pCol[i3] = this.pCol1[i3] = r1;
    this.pCol[i3 + 1] = this.pCol1[i3 + 1] = g1;
    this.pCol[i3 + 2] = this.pCol1[i3 + 2] = b1;

    if (shiftColorHex >= 0) {
      this.pHasShift[idx] = 1;
      this.pCol2[i3] = ((shiftColorHex >> 16) & 255) / 255;
      this.pCol2[i3 + 1] = ((shiftColorHex >> 8) & 255) / 255;
      this.pCol2[i3 + 2] = (shiftColorHex & 255) / 255;
    } else {
      this.pHasShift[idx] = 0;
    }

    this.pSize[idx] = size * this.sizeBoost;
    this.pAlpha[idx] = 1.0;
    this.pLife[idx] = life;
    this.pMaxLife[idx] = life;
    this.pDrag[idx] = drag;
    this.pGrav[idx] = grav;
    this.pTwinkle[idx] = twinkle;
    this.pTrail[idx] = trail;
  }

  // Place a firework or an empty reusable Mortar Tube on the ground
  placeFirework(typeId, position) {
    const spec = FIREWORK_CATALOG.find((c) => c.id === typeId);
    if (!spec || spec.isTool || spec.isShell) return null;

    const mesh = createFireworkMesh(typeId, false);
    mesh.position.set(position.x, position.y, position.z);
    mesh.rotation.y = typeId.startsWith('cake') ? 0 : Math.random() * Math.PI * 2;
    this.scene.add(mesh);

    const item = {
      id: Math.random().toString(36).slice(2),
      typeId,
      spec,
      mesh,
      position: mesh.position,
      state: typeId === 'mortarTube' ? 'empty' : 'idle', // empty | idle | lit | active | spent
      loadedShell: null, // 'shell3' | 'shell8' for mortarTube
      fuseTimer: spec.fuseTime || 1.5,
      totalShots: spec.totalShots || (typeId === 'cracker' ? 56 : 1),
      shotsFired: 0,
      shotCooldown: 0,
      palette: pickPalette(),
    };

    mesh.traverse((child) => {
      if (child.isMesh) child.userData.fireworkItem = item;
    });

    this.placedItems.push(item);
    this.sound.playPlace();
    return item;
  }

  // Drop a 3" or 8" artillery shell into an empty Mortar Tube!
  loadShellIntoMortar(mortarItem, shellTypeId) {
    if (!mortarItem || mortarItem.typeId !== 'mortarTube') return false;
    if (mortarItem.state !== 'empty') return false;
    const shellSpec = FIREWORK_CATALOG.find((c) => c.id === shellTypeId);
    if (!shellSpec || !shellSpec.isShell) return false;

    mortarItem.loadedShell = shellTypeId;
    mortarItem.state = 'idle';
    mortarItem.fuseTimer = shellSpec.fuseTime;

    // Show the colored shell ball & fuse hanging out of the mortar rim!
    const vis = mortarItem.mesh.getObjectByName('loadedShellVisual');
    if (vis) {
      vis.visible = true;
      const ball = vis.getObjectByName('shellBall');
      if (ball) {
        ball.material.color.setHex(shellSpec.color);
        const s = shellTypeId === 'shell8' ? 1.15 : 0.88;
        ball.scale.set(s, s, s);
      }
    }

    this.sound.playPlace();
    return true;
  }

  connectFuse(itemA, itemB) {
    if (!itemA || !itemB || itemA === itemB) return null;
    const start = itemA.position.clone().add(new THREE.Vector3(0, 0.25, 0));
    const end = itemB.position.clone().add(new THREE.Vector3(0, 0.25, 0));
    const dist = start.distanceTo(end);
    const segs = Math.max(8, Math.floor(dist * 3));
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const p = new THREE.Vector3().lerpVectors(start, end, t);
      p.y = 0.08 + Math.sin(t * Math.PI) * 0.08;
      pts.push(p);
    }

    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0xa3e635 })
    );
    this.scene.add(line);

    const fuse = {
      a: itemA,
      b: itemB,
      start,
      end,
      line,
      burning: false,
      fromA: true,
      progress: 0,
      duration: Math.max(0.45, dist * 0.22),
      done: false,
    };
    this.fuses.push(fuse);
    this.sound.playPlace();
    return fuse;
  }

  igniteItem(item, silentClick = false) {
    if (!item || item.state !== 'idle') return false;
    item.state = 'lit';
    if (!silentClick) this.sound.playIgnite();

    for (const f of this.fuses) {
      if (!f.burning && !f.done) {
        if (f.a === item) {
          f.burning = true;
          f.fromA = true;
        } else if (f.b === item) {
          f.burning = true;
          f.fromA = false;
        }
      }
    }
    return true;
  }

  igniteAll() {
    let count = 0;
    for (const item of this.placedItems) {
      if (item.state === 'idle') {
        item.fuseTimer = 0.35 + Math.random() * 0.85;
        this.igniteItem(item, count > 0);
        count++;
      }
    }
    return count;
  }

  clearSpentAndIdle(clearAll = false) {
    // Clear spent shells, empty mortar tubes, AND unlit/idle fireworks on C! (Shift+C clears active ones too)
    const removedSet = new Set();
    const keep = [];
    for (const item of this.placedItems) {
      const shouldRemove =
        clearAll ||
        item.state === 'spent' ||
        item.state === 'empty' ||
        item.state === 'idle';
      if (shouldRemove) {
        this.scene.remove(item.mesh);
        removedSet.add(item);
      } else {
        keep.push(item);
      }
    }
    this.placedItems = keep;

    const keepFuses = [];
    for (const f of this.fuses) {
      if (clearAll || f.done || removedSet.has(f.a) || removedSet.has(f.b)) {
        this.scene.remove(f.line);
      } else {
        keepFuses.push(f);
      }
    }
    this.fuses = keepFuses;
    return removedSet.size;
  }

  // Place a full chained Tết Giao Thừa Preset Show freely at ANY world position!
  spawnPresetShowAt(centerPos, rotY = 0) {
    const at = (lx, lz) => {
      const v = new THREE.Vector3(lx, 0, lz).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
      return new THREE.Vector3(centerPos.x + v.x, 0.04, centerPos.z + v.z);
    };

    const z121L = this.placeFirework('cake25', at(-1.8, 1.4));
    const z121R = this.placeFirework('cake25', at(1.8, 1.4));
    const cracker = this.placeFirework('cracker', at(0, 2.2));
    const cn49 = this.placeFirework('cake49', at(0, 0));

    const mL = this.placeFirework('mortarTube', at(-2.0, -1.8));
    const mR = this.placeFirework('mortarTube', at(2.0, -1.8));
    const mCenter = this.placeFirework('mortarTube', at(0, -2.4));
    this.loadShellIntoMortar(mL, 'shell3');
    this.loadShellIntoMortar(mR, 'shell3');
    this.loadShellIntoMortar(mCenter, 'shell8');

    this.connectFuse(cracker, z121L);
    this.connectFuse(cracker, z121R);
    this.connectFuse(cracker, cn49);
    this.connectFuse(cn49, mL);
    this.connectFuse(cn49, mR);
    this.connectFuse(mL, mCenter);
    this.connectFuse(mR, mCenter);
    return { count: 7, starter: cracker };
  }

  spawnPresetShow() {
    return this.spawnPresetShowAt(new THREE.Vector3(0, 0.04, 1.0), 0).count;
  }

  // Grand Midnight 00:00 NPC Fireworks Show at the end of the village lane!
  triggerNpcMidnightShow(origin) {
    const { starter } = this.spawnPresetShowAt(origin, Math.PI);
    // Add 2 extra 8" Mega Mortars for an unforgettable 00:00 village finale!
    const extraL = this.placeFirework('mortarTube', new THREE.Vector3(origin.x - 3.0, 0.04, origin.z - 1.5));
    const extraR = this.placeFirework('mortarTube', new THREE.Vector3(origin.x + 3.0, 0.04, origin.z - 1.5));
    this.loadShellIntoMortar(extraL, 'shell8');
    this.loadShellIntoMortar(extraR, 'shell8');
    this.connectFuse(starter, extraL);
    this.connectFuse(starter, extraR);
    this.igniteItem(starter, true);
  }

  // Midnight 00:00 Bonfire NPC group blasting loud sound-only Pháo Nổ!
  triggerBonfireMidnightBangs(bonfirePos) {
    const spots = [
      [2.1, 1.5], [-2.1, 1.5], [0, -2.5], [2.4, -1.2], [-2.4, -1.2],
    ];
    let prev = null;
    spots.forEach(([ox, oz], idx) => {
      const b = this.placeFirework(
        idx === 0 ? 'cracker' : 'bang',
        new THREE.Vector3(bonfirePos.x + ox, 0.04, bonfirePos.z + oz)
      );
      if (prev) this.connectFuse(prev, b);
      else this.igniteItem(b, true);
      prev = b;
    });
  }

  _getCakeTubePos(item, shotIdx) {
    const grid = item.spec.grid || 5;
    const widthMap = { cake25: 0.72, cake49: 0.96, cake100: 1.32 };
    const heightMap = { cake25: 0.48, cake49: 0.54, cake100: 0.64 };
    const w = widthMap[item.typeId] || 0.72;
    const h = heightMap[item.typeId] || 0.5;
    const step = (w * 0.84) / grid;
    const start = -((grid - 1) * step) / 2;

    const row = Math.floor(shotIdx / grid) % grid;
    const colRaw = shotIdx % grid;
    const col = row % 2 === 0 ? colRaw : grid - 1 - colRaw;

    const local = new THREE.Vector3(start + col * step, h, start + row * step);
    local.applyAxisAngle(new THREE.Vector3(0, 1, 0), item.mesh.rotation.y);
    return {
      pos: item.position.clone().add(local),
      fanRatio: (col / Math.max(1, grid - 1)) * 2 - 1,
    };
  }

  // Authentic Z121 BQP Plume Shot (Matches the uploaded real photo!)
  // Thick green/pink/gold illuminated vertical smoke plume + tight upward fan of thin sparkling streaks & glowing orbs!
  _fireZ121PlumeTube(origin, playerPos) {
    this.totalLaunched++;
    const dist = origin.distanceTo(playerPos);
    const orbColor = Z121_COLORS[Math.floor(Math.random() * Z121_COLORS.length)];
    const orbColor2 = Z121_COLORS[Math.floor(Math.random() * Z121_COLORS.length)];

    this.sound.playLaunch('z121', dist, 0.85);
    this._flashLight(origin.clone().add(new THREE.Vector3(0, 3.2, 0)), orbColor, 48, 0.35, 36);

    // 1. Dense vertical smoke column illuminated from inside in green/pink/warm white (just like the photo!)
    const smokeN = this.isMobile ? 3 : 5;
    for (let s = 0; s < smokeN; s++) {
      const tint = s % 2 === 0 ? orbColor : 0xdbeafe;
      this._spawnSmoke(
        origin.x + (Math.random() - 0.5) * 0.45,
        origin.y + 0.4 + s * 0.65,
        origin.z + (Math.random() - 0.5) * 0.45,
        (Math.random() - 0.5) * 0.9,
        3.6 + Math.random() * 3.8,
        (Math.random() - 0.5) * 0.9,
        2.1 + Math.random() * 1.4,
        2.4,
        3.0 + Math.random() * 1.4,
        0.28,
        tint
      );
    }

    // 2. Tight upward fan of crisp thin golden/colored needle-streaks shooting 10-16m high!
    const streakN = Math.round(14 * this.qScale);
    for (let i = 0; i < streakN; i++) {
      const spreadAngle = (Math.random() - 0.5) * 0.4;
      const spreadAngleZ = (Math.random() - 0.5) * 0.4;
      const spd = 10.5 + Math.random() * 7.2;
      const col = i < 2 ? orbColor : i < 4 ? orbColor2 : 0xffe49e;
      this._spawnParticle(
        origin.x + (Math.random() - 0.5) * 0.14,
        origin.y + 0.1,
        origin.z + (Math.random() - 0.5) * 0.14,
        Math.sin(spreadAngle) * spd,
        Math.cos(spreadAngle) * spd,
        Math.sin(spreadAngleZ) * spd,
        col,
        i < 2 ? 2.1 : 1.05,
        1.1 + Math.random() * 0.65,
        0.968,
        -7.2,
        1,
        2,
        0xffffff
      );
    }

    // 3. Occasional rogue high glowing green/pink orb arcing slightly out to the side (exact match to photo!)
    if (Math.random() < 0.45) {
      const a = Math.random() * Math.PI * 2;
      this._spawnParticle(
        origin.x, origin.y + 0.15, origin.z,
        Math.cos(a) * (4.5 + Math.random() * 3.5),
        17 + Math.random() * 5,
        Math.sin(a) * (4.5 + Math.random() * 3.5),
        orbColor,
        2.6,
        1.25 + Math.random() * 0.35,
        0.97,
        -9.0,
        1,
        2
      );
    }
  }

  _launchShell(origin, config, playerPos) {
    this.totalLaunched++;
    const dist = origin.distanceTo(playerPos);

    this.sound.playLaunch(config.soundType || 'mortarSmall', dist, config.fuse);

    this._flashLight(origin.clone().add(new THREE.Vector3(0, 0.5, 0)), config.tailColor || 0xffaa44, config.muzzleLight || 30, 0.16, 24);
    for (let i = 0; i < (config.muzzleSparks || 18); i++) {
      this._spawnParticle(
        origin.x, origin.y + 0.15, origin.z,
        (Math.random() - 0.5) * 4.0,
        3.5 + Math.random() * 6.5,
        (Math.random() - 0.5) * 4.0,
        config.tailColor || 0xffdd88,
        0.55,
        0.26 + Math.random() * 0.22,
        0.92,
        -9.5
      );
    }

    const smokePuffs = config.muzzleSmoke || 4;
    for (let s = 0; s < smokePuffs; s++) {
      this._spawnSmoke(
        origin.x + (Math.random() - 0.5) * 0.25,
        origin.y + 0.2 + Math.random() * 0.25,
        origin.z + (Math.random() - 0.5) * 0.25,
        (Math.random() - 0.5) * 1.4,
        1.6 + Math.random() * 2.4,
        (Math.random() - 0.5) * 1.4,
        1.4 + Math.random() * 0.9,
        2.2,
        2.6 + Math.random() * 1.8,
        0.26,
        0xd1d5db
      );
    }

    const vx = (config.fanX || 0) + (Math.random() - 0.5) * (config.spread || 2.8);
    const vz = (config.fanZ || 0) + (Math.random() - 0.5) * (config.spread || 2.8);

    this.shells.push({
      pos: origin.clone().add(new THREE.Vector3(0, 0.2, 0)),
      vel: new THREE.Vector3(vx, config.speed, vz),
      timer: config.fuse,
      burstType: config.burstType,
      explosionSound: config.explosionSound || 'medium',
      palette: config.palette || pickPalette(),
      size: config.size || 1.0,
      isRocket: !!config.isRocket,
      tailColor: config.tailColor || 0xffc864,
    });
  }

  _explodeShell(shell, playerPos) {
    const pos = shell.pos;
    const dist = pos.distanceTo(playerPos);
    const [c1, c2, c3] = shell.palette;

    this.sound.playExplosion(shell.explosionSound, dist);
    this._flashLight(pos, c1, 145 * shell.size, 1.2 * shell.size, 145);
    this.village.cheerAt(pos);

    if (this.onCameraShake) {
      const mult = shell.explosionSound === 'mega' ? 0.52 : shell.explosionSound === 'medium' ? 0.24 : 0.14;
      const shake = Math.max(0, (1 - dist / 110) * mult * shell.size);
      if (shake > 0.01) this.onCameraShake(shake);
    }

    const smokeCount = Math.max(3, Math.round((shell.explosionSound === 'mega' ? 12 : 6) * this.qScale));
    for (let s = 0; s < smokeCount; s++) {
      const dir = this._randomSphereDir();
      this._spawnSmoke(
        pos.x + dir.x * 2.2 * shell.size,
        pos.y + dir.y * 2.2 * shell.size,
        pos.z + dir.z * 2.2 * shell.size,
        dir.x * 2.8 + 0.6,
        dir.y * 1.8 + 0.5,
        dir.z * 2.8,
        5.5 * shell.size + Math.random() * 3.5,
        3.5 * shell.size,
        4.2 + Math.random() * 2.6,
        0.2,
        0xb8c0cc
      );
    }

    // Burst glow halo
    const q = this.qScale;
    for (let i = 0; i < Math.max(3, Math.round(8 * q)); i++) {
      this._spawnParticle(
        pos.x, pos.y, pos.z,
        (Math.random() - 0.5) * 2.5, (Math.random() - 0.5) * 2.5, (Math.random() - 0.5) * 2.5,
        c1, 7.2 * shell.size, 0.22, 0.9, 0
      );
    }
    this._spawnParticle(pos.x, pos.y, pos.z, 0, 0, 0, 0xffffff, 6.0 * shell.size, 0.16, 0.9, 0);

    if (shell.burstType === 'kamuroMega') {
      for (let i = 0; i < Math.round(260 * q); i++) {
        const dir = this._randomSphereDir();
        const spd = (20 + Math.random() * 14) * shell.size;
        this._spawnParticle(
          pos.x, pos.y, pos.z, dir.x * spd, dir.y * spd, dir.z * spd,
          0xffd56b, 1.75, 3.2 + Math.random() * 1.2, 0.955, -5.8, 1, 2, 0xff9421
        );
      }
      for (let i = 0; i < Math.round(120 * q); i++) {
        const dir = this._randomSphereDir();
        const spd = (9.5 + Math.random() * 3.5) * shell.size;
        this._spawnParticle(
          pos.x, pos.y, pos.z, dir.x * spd, dir.y * spd, dir.z * spd,
          c1, 1.65, 2.0 + Math.random() * 0.45, 0.96, -3.6, 1, 1, 0xffffff
        );
      }
      for (let k = 0; k < 14; k++) {
        setTimeout(() => this.sound.playCrackle(dist * 0.65, 0.44, true), 520 + k * 75 + Math.random() * 50);
      }
    } else if (shell.burstType === 'doubleChrysMega') {
      for (let i = 0; i < Math.round(240 * q); i++) {
        const dir = this._randomSphereDir();
        const spd = (19 + Math.random() * 9) * shell.size;
        this._spawnParticle(
          pos.x, pos.y, pos.z, dir.x * spd, dir.y * spd, dir.z * spd,
          c1, 1.8, 2.5 + Math.random() * 0.8, 0.96, -4.5, 1, 2, c2
        );
      }
      for (let i = 0; i < Math.round(100 * q); i++) {
        const dir = this._randomSphereDir();
        const spd = (8 + Math.random() * 3) * shell.size;
        this._spawnParticle(
          pos.x, pos.y, pos.z, dir.x * spd, dir.y * spd, dir.z * spd,
          0xffe66d, 1.55, 1.8 + Math.random() * 0.4, 0.96, -3.5, 1, 1
        );
      }
      for (let c = 0; c < Math.round(16 * q); c++) {
        const dir = this._randomSphereDir();
        this.crossettes.push({
          pos: pos.clone(),
          vel: dir.multiplyScalar(26 * shell.size),
          timer: 0.55 + Math.random() * 0.15,
          color: c2,
          shiftColor: 0xffffff,
          size: shell.size,
        });
      }
    } else if (shell.burstType === 'brocadeHeartMega') {
      for (let i = 0; i < Math.round(240 * q); i++) {
        const dir = this._randomSphereDir();
        const spd = (18 + Math.random() * 14) * shell.size;
        this._spawnParticle(
          pos.x, pos.y, pos.z, dir.x * spd, dir.y * spd, dir.z * spd,
          0xffc947, 1.7, 2.9 + Math.random() * 0.9, 0.958, -5.5, 1, 2, 0xfff3c4
        );
      }
      const hCount = Math.round(90 * q);
      for (let i = 0; i < hCount; i++) {
        const t = (i / hCount) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        this._spawnParticle(
          pos.x, pos.y, pos.z, hx * 0.78, hy * 0.78, (Math.random() - 0.5) * 0.8,
          0xff1e56, 2.1, 2.25 + Math.random() * 0.35, 0.96, -2.2, 1, 1, 0xff9ebb
        );
      }
      for (let k = 0; k < 10; k++) {
        setTimeout(() => this.sound.playCrackle(dist * 0.7, 0.38, true), 450 + k * 85);
      }
    } else if (shell.burstType === 'crossette') {
      for (let c = 0; c < Math.round(18 * q); c++) {
        const dir = this._randomSphereDir();
        this.crossettes.push({
          pos: pos.clone(),
          vel: dir.multiplyScalar((18 + Math.random() * 4) * shell.size),
          timer: 0.46 + Math.random() * 0.14,
          color: c % 2 === 0 ? c1 : c2,
          shiftColor: 0xffffff,
          size: shell.size,
        });
      }
    } else if (shell.burstType === 'brocade' || shell.burstType === 'willow') {
      const count = Math.floor(160 * shell.size * q);
      for (let i = 0; i < count; i++) {
        const dir = this._randomSphereDir();
        const spd = (11 + Math.random() * 13) * shell.size;
        this._spawnParticle(
          pos.x, pos.y, pos.z, dir.x * spd, dir.y * spd, dir.z * spd,
          0xffcf54, 1.45, 2.5 + Math.random() * 1.1, 0.958, -5.4, 1, 2, 0xff9b26
        );
      }
    } else if (shell.burstType === 'doublePistil') {
      const outer = Math.floor(155 * shell.size * q);
      for (let i = 0; i < outer; i++) {
        const dir = this._randomSphereDir();
        const spd = (14 + Math.random() * 7) * shell.size;
        this._spawnParticle(
          pos.x, pos.y, pos.z, dir.x * spd, dir.y * spd, dir.z * spd,
          c1, 1.55 * shell.size, 1.9 + Math.random() * 0.55, 0.96, -4.6, 1, 2, c2
        );
      }
      for (let i = 0; i < Math.round(70 * q); i++) {
        const dir = this._randomSphereDir();
        const spd = (6 + Math.random() * 3) * shell.size;
        this._spawnParticle(
          pos.x, pos.y, pos.z, dir.x * spd, dir.y * spd, dir.z * spd,
          c3, 1.35, 1.45 + Math.random() * 0.35, 0.96, -3.6, 1, 0
        );
      }
    } else if (shell.burstType === 'ring') {
      const ringCount = Math.round(88 * q);
      const euler = new THREE.Euler((Math.random() - 0.5) * 1.1, 0, (Math.random() - 0.5) * 1.1);
      for (let i = 0; i < ringCount; i++) {
        const a = (i / ringCount) * Math.PI * 2;
        const v = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)).applyEuler(euler);
        const spd = 18 * shell.size;
        this._spawnParticle(
          pos.x, pos.y, pos.z, v.x * spd, v.y * spd, v.z * spd,
          c1, 1.6, 1.65 + Math.random() * 0.35, 0.962, -4.2, 1, 2, c2
        );
      }
      for (let i = 0; i < Math.round(60 * q); i++) {
        const dir = this._randomSphereDir();
        const spd = (5.5 + Math.random() * 4.5) * shell.size;
        this._spawnParticle(
          pos.x, pos.y, pos.z, dir.x * spd, dir.y * spd, dir.z * spd,
          c2, 1.3, 1.35 + Math.random() * 0.3, 0.96, -3.8, 1, 0
        );
      }
    } else if (shell.burstType === 'cracklePalm') {
      const arms = this.isMobile ? 10 : 14;
      for (let a = 0; a < arms; a++) {
        const dir = this._randomSphereDir();
        for (let k = 0; k < 8; k++) {
          const spd = (7.5 + k * 1.7) * shell.size;
          this._spawnParticle(
            pos.x, pos.y, pos.z,
            dir.x * spd + (Math.random() - 0.5) * 1.1,
            dir.y * spd + (Math.random() - 0.5) * 1.1,
            dir.z * spd + (Math.random() - 0.5) * 1.1,
            k > 5 ? 0xffffff : c1,
            k > 5 ? 1.5 : 1.2,
            1.4 + Math.random() * 0.45,
            0.96, -5.4, 1, 1
          );
        }
      }
      for (let c = 0; c < 5; c++) {
        setTimeout(() => this.sound.playCrackle(dist * 0.7, 0.36, true), 280 + c * 75 + Math.random() * 50);
      }
    } else {
      const count = Math.floor(145 * shell.size * q);
      for (let i = 0; i < count; i++) {
        const dir = this._randomSphereDir();
        const spd = (12 + Math.random() * 10) * shell.size;
        this._spawnParticle(
          pos.x, pos.y, pos.z, dir.x * spd, dir.y * spd, dir.z * spd,
          c1, 1.45 * shell.size, 1.6 + Math.random() * 0.65, 0.96, -5.0, Math.random() > 0.4 ? 1 : 0, 2, c2
        );
      }
    }
  }

  _splitCrossette(c, playerPos) {
    const dist = c.pos.distanceTo(playerPos);
    this.sound.playCrackle(dist * 0.85, 0.38, true);

    const fwd = c.vel.clone().normalize();
    const ref = Math.abs(fwd.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const axis1 = new THREE.Vector3().crossVectors(fwd, ref).normalize();
    const axis2 = new THREE.Vector3().crossVectors(fwd, axis1).normalize();
    const dirs = [axis1.clone(), axis1.clone().negate(), axis2.clone(), axis2.clone().negate()];

    for (const d of dirs) {
      const spd = 11.5 * c.size;
      this._spawnParticle(
        c.pos.x, c.pos.y, c.pos.z,
        d.x * spd + c.vel.x * 0.15,
        d.y * spd + c.vel.y * 0.15,
        d.z * spd + c.vel.z * 0.15,
        c.color, 1.55, 1.15 + Math.random() * 0.35, 0.955, -4.5, 1, 2, c.shiftColor
      );
    }
  }

  _randomSphereDir() {
    const u = Math.random();
    const v = Math.random();
    const theta = u * 2.0 * Math.PI;
    const phi = Math.acos(2.0 * v - 1.0);
    return new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta),
      Math.cos(phi),
      Math.sin(phi) * Math.sin(theta)
    );
  }

  // Rising glowing ember sparks & soft smoke from the Ngã Ba bonfire!
  emitBonfireEmbers(origin, dt) {
    if (Math.random() < dt * 22) {
      this._spawnParticle(
        origin.x + (Math.random() - 0.5) * 0.9,
        origin.y + 0.6 + Math.random() * 0.5,
        origin.z + (Math.random() - 0.5) * 0.9,
        (Math.random() - 0.5) * 1.1,
        2.2 + Math.random() * 2.6,
        (Math.random() - 0.5) * 1.1,
        Math.random() > 0.35 ? 0xff7b29 : 0xffe066,
        0.55 + Math.random() * 0.35,
        1.1 + Math.random() * 1.1,
        0.985,
        0.4, // Buoyant upward drift!
        1,
        0
      );
    }
    if (Math.random() < dt * 4.5) {
      this._spawnSmoke(
        origin.x + (Math.random() - 0.5) * 0.6,
        origin.y + 1.5,
        origin.z + (Math.random() - 0.5) * 0.6,
        (Math.random() - 0.5) * 0.5,
        1.4 + Math.random() * 0.8,
        (Math.random() - 0.5) * 0.5,
        1.5,
        1.8,
        3.2,
        0.18,
        0x9ca3af
      );
    }
  }

  // Autonomous NPC group at the far end of the street launching real fireworks!
  launchNpcFirework(origin, playerPos) {
    const roll = Math.random();
    if (roll < 0.32) {
      // NPC group shoots a Z121 plume!
      this._fireZ121PlumeTube(origin.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.6, 0.3, (Math.random() - 0.5) * 1.6)), playerPos);
    } else {
      const types = ['doublePistil', 'chrysanthemum', 'ring', 'brocade', 'cracklePalm', 'crossette'];
      this._launchShell(
        origin.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.8, 0.5, (Math.random() - 0.5) * 1.8)),
        {
          speed: 24 + Math.random() * 4,
          fuse: 1.75 + Math.random() * 0.3,
          spread: 4.0,
          burstType: types[Math.floor(Math.random() * types.length)],
          soundType: 'cake',
          explosionSound: 'medium',
          palette: pickPalette(),
          size: 1.1 + Math.random() * 0.2,
          muzzleSmoke: this.isMobile ? 2 : 4,
          muzzleSparks: this.isMobile ? 6 : 12,
        },
        playerPos
      );
    }
  }

  update(dt, playerPos) {
    // 1. Burning fuses
    for (const f of this.fuses) {
      if (!f.burning || f.done) continue;
      f.progress += dt / f.duration;
      const t = Math.min(1, f.progress);
      const sparkPos = f.fromA
        ? new THREE.Vector3().lerpVectors(f.start, f.end, t)
        : new THREE.Vector3().lerpVectors(f.end, f.start, t);
      sparkPos.y = 0.14;

      for (let i = 0; i < 3; i++) {
        this._spawnParticle(
          sparkPos.x, sparkPos.y, sparkPos.z,
          (Math.random() - 0.5) * 2.2, 1.2 + Math.random() * 2.2, (Math.random() - 0.5) * 2.2,
          0xffdd55, 0.6, 0.18 + Math.random() * 0.12, 0.94, -9.5
        );
      }
      if (Math.random() < 0.35) {
        this._spawnSmoke(sparkPos.x, sparkPos.y + 0.1, sparkPos.z, 0, 0.8, 0, 0.45, 0.8, 1.0, 0.18, 0xd1d5db);
      }

      if (f.progress >= 1) {
        f.done = true;
        f.burning = false;
        f.line.material.color.setHex(0x3f3f46);
        this.igniteItem(f.fromA ? f.b : f.a, true);
      }
    }

    // 2. Placed fireworks & reusable mortar tubes
    for (const item of this.placedItems) {
      if (item.state === 'lit') {
        item.fuseTimer -= dt;
        const fuseH = item.typeId === 'mortarTube' ? 1.22 : item.typeId === 'cracker' ? 0.24 : 0.66;
        if (Math.random() < 0.78) {
          this._spawnParticle(
            item.position.x + 0.15, item.position.y + fuseH, item.position.z,
            (Math.random() - 0.5) * 2.5, 1.6 + Math.random() * 2.6, (Math.random() - 0.5) * 2.5,
            0xffe066, 0.68, 0.2, 0.94, -9.8
          );
        }
        if (Math.random() < 0.25) {
          this._spawnSmoke(item.position.x + 0.15, item.position.y + fuseH + 0.1, item.position.z, 0, 0.9, 0, 0.45, 0.9, 1.2, 0.2, 0xd1d5db);
        }

        if (item.fuseTimer <= 0) {
          if (item.typeId === 'mortarTube') {
            const loaded = item.loadedShell;
            const muzzle = item.position.clone().add(new THREE.Vector3(0, 1.15, 0));

            if (loaded === 'shell8') {
              const megaTypes = ['kamuroMega', 'doubleChrysMega', 'brocadeHeartMega'];
              this._launchShell(
                muzzle,
                {
                  speed: 27,
                  fuse: 2.65,
                  spread: 1.4,
                  burstType: megaTypes[this.megaCycle++ % megaTypes.length],
                  soundType: 'mortarMega',
                  explosionSound: 'mega',
                  palette: pickPalette(),
                  size: 1.8,
                  muzzleLight: 72,
                  muzzleSparks: 32,
                  muzzleSmoke: 10,
                  tailColor: 0xffe484,
                },
                playerPos
              );
            } else {
              const smallTypes = ['doublePistil', 'crossette', 'brocade', 'ring'];
              this._launchShell(
                muzzle,
                {
                  speed: 22 + Math.random() * 2.5,
                  fuse: 2.15 + Math.random() * 0.25,
                  burstType: smallTypes[this.smallCycle++ % smallTypes.length],
                  soundType: 'mortarSmall',
                  explosionSound: 'medium',
                  palette: pickPalette(),
                  size: 1.25,
                  muzzleSmoke: 6,
                },
                playerPos
              );
            }

            // Reset Mortar Tube to EMPTY so player can drop another shell in and fire again!
            item.loadedShell = null;
            item.state = 'empty';
            const vis = item.mesh.getObjectByName('loadedShellVisual');
            if (vis) vis.visible = false;
          } else if (item.typeId === 'bang') {
            // Sound-Only Pháo Nổ Đùng: Huge sharp ground BANG + shock flash + smoke + red paper scraps (NO aerial flowers!)
            const pos = item.position;
            const dist = pos.distanceTo(playerPos);
            this.sound.playExplosion('mega', dist * 0.75);
            this.sound.playCrackle(dist * 0.6, 0.85, true);
            this._flashLight(pos.clone().add(new THREE.Vector3(0, 0.5, 0)), 0xffaa44, 65, 0.16, 45);
            if (this.onCameraShake) {
              const shake = Math.max(0, (1 - dist / 42) * 0.42);
              if (shake > 0.01) this.onCameraShake(shake);
            }
            // Thick white-gray blast smoke cloud
            for (let s = 0; s < (this.isMobile ? 4 : 8); s++) {
              this._spawnSmoke(
                pos.x + (Math.random() - 0.5) * 0.6,
                0.3 + Math.random() * 0.4,
                pos.z + (Math.random() - 0.5) * 0.6,
                (Math.random() - 0.5) * 2.8,
                1.6 + Math.random() * 2.2,
                (Math.random() - 0.5) * 2.8,
                2.2 + Math.random() * 1.4,
                3.0,
                3.2,
                0.32,
                0xe5e7eb
              );
            }
            // Flying red paper scraps & brief orange shock sparks
            for (let k = 0; k < (this.isMobile ? 16 : 30); k++) {
              const isPaper = k % 2 === 0;
              this._spawnParticle(
                pos.x, 0.2, pos.z,
                (Math.random() - 0.5) * 11,
                3.5 + Math.random() * 6.5,
                (Math.random() - 0.5) * 11,
                isPaper ? 0xff2222 : 0xffcc55,
                isPaper ? 0.75 : 1.1,
                0.35 + Math.random() * 0.35,
                0.92,
                -11.5
              );
            }
            item.mesh.visible = false;
            item.state = 'spent';
            this.village.cheerAt(pos);
          } else if (item.typeId === 'rocket') {
            this._launchShell(
              item.position.clone().add(new THREE.Vector3(0, 0.9, 0)),
              {
                speed: 32 + Math.random() * 4,
                fuse: 1.6 + Math.random() * 0.25,
                spread: 6.0,
                burstType: Math.random() > 0.45 ? 'ring' : 'brocade',
                soundType: 'rocket',
                explosionSound: 'medium',
                palette: pickPalette(),
                size: 1.1,
                isRocket: true,
                muzzleSmoke: 4,
              },
              playerPos
            );
            item.mesh.visible = false;
            item.state = 'spent';
          } else {
            item.state = 'active';
          }
        }
      } else if (item.state === 'active') {
        // --- Z121 BQP (25 Ống Phun Viên — nhịp ~0.95s từng ống cực rõ đẹp!) ---
        if (item.typeId === 'cake25') {
          item.shotCooldown -= dt;
          if (item.shotCooldown <= 0 && item.shotsFired < item.totalShots) {
            const remaining = item.totalShots - item.shotsFired;
            const salvo = remaining <= 5 ? 2 : 1;
            for (let b = 0; b < salvo && item.shotsFired < item.totalShots; b++) {
              const tube = this._getCakeTubePos(item, item.shotsFired);
              this._fireZ121PlumeTube(tube.pos, playerPos);
              item.shotsFired++;
            }
            item.shotCooldown = remaining <= 5 ? 0.68 : 0.96;
            if (item.shotsFired >= item.totalShots) item.state = 'spent';
          }
        } else if (item.typeId === 'cake49' || item.typeId === 'cake100') {
          // --- Pháo Giàn Trung Quốc 49q & 100q (Nhịp ~0.95s/viên, bay từ từ lên trời cực chill!) ---
          item.shotCooldown -= dt;
          if (item.shotCooldown <= 0 && item.shotsFired < item.totalShots) {
            const remaining = item.totalShots - item.shotsFired;
            let salvo = 1;
            let nextDelay = 0.96;

            if (item.typeId === 'cake49') {
              if (remaining <= 5) salvo = remaining;
              else if (item.shotsFired >= 32) { salvo = Math.min(2, remaining - 5); nextDelay = 0.95; }
              else { salvo = 1; nextDelay = 0.96; }
            } else {
              if (remaining <= 8) salvo = remaining;
              else if (item.shotsFired >= 74) { salvo = Math.min(3, remaining - 8); nextDelay = 1.05; }
              else if (item.shotsFired >= 44) { salvo = Math.min(2, remaining - 8); nextDelay = 0.92; }
              else { salvo = 1; nextDelay = 0.88; }
            }

            const isFinale = remaining <= (item.typeId === 'cake100' ? 8 : 5);
            const burstPool = ['doublePistil', 'chrysanthemum', 'ring', 'cracklePalm', 'brocade', 'crossette'];

            for (let b = 0; b < salvo; b++) {
              const tube = this._getCakeTubePos(item, item.shotsFired);
              const formIdx = Math.floor(item.shotsFired / 3) % burstPool.length;
              const bType = isFinale
                ? (b % 2 === 0 ? 'brocade' : 'doublePistil')
                : burstPool[formIdx];

              this._launchShell(
                tube.pos,
                {
                  speed: (isFinale ? 23 : 20.5) + Math.random() * 2.5,
                  fuse: (isFinale ? 2.25 : 2.05) + Math.random() * 0.25,
                  fanX: tube.fanRatio * 7.2,
                  spread: 2.4,
                  burstType: bType,
                  soundType: 'cake',
                  explosionSound: isFinale ? 'medium' : (item.shotsFired % 2 === 0 ? 'medium' : 'small'),
                  palette: pickPalette(),
                  size: isFinale ? 1.3 : 1.08,
                  muzzleSmoke: this.isMobile ? 2 : 4,
                  muzzleSparks: this.isMobile ? 6 : 12,
                },
                playerPos
              );
              item.shotsFired++;
            }

            item.shotCooldown = nextDelay;
            if (item.shotsFired >= item.totalShots) item.state = 'spent';
          }
        } else if (item.typeId === 'cracker') {
          item.shotCooldown -= dt;
          if (item.shotCooldown <= 0 && item.shotsFired < item.totalShots) {
            item.shotsFired++;
            item.shotCooldown = 0.04 + Math.random() * 0.05;
            const ox = item.position.x + (Math.random() - 0.5) * 0.95;
            const oz = item.position.z + (Math.random() - 0.5) * 0.95;
            const dist = item.position.distanceTo(playerPos);
            this.sound.playCrackle(dist, 0.68, Math.random() > 0.35);
            this._flashLight(new THREE.Vector3(ox, 0.5, oz), 0xff4500, 28, 0.09, 20);
            if (item.shotsFired % 2 === 0) {
              this._spawnSmoke(ox, 0.35, oz, (Math.random() - 0.5) * 1.4, 1.4, (Math.random() - 0.5) * 1.4, 1.3, 2.2, 2.4, 0.28, 0xe5e7eb);
            }
            for (let i = 0; i < 16; i++) {
              const isPaper = i % 2 === 0;
              this._spawnParticle(
                ox, 0.18, oz,
                (Math.random() - 0.5) * 8.0, 2.5 + Math.random() * 5.2, (Math.random() - 0.5) * 8.0,
                isPaper ? 0xff2222 : 0xffee88, isPaper ? 0.68 : 0.92, 0.28 + Math.random() * 0.36, 0.92, -11.0
              );
            }
            if (item.shotsFired >= item.totalShots) {
              item.state = 'spent';
              this.village.cheerAt(item.position);
            }
          }
        }
      }
    }

    // 3. Flying aerial shells (graceful, smooth realistic ascent!)
    for (let i = this.shells.length - 1; i >= 0; i--) {
      const s = this.shells[i];
      s.timer -= dt;
      s.vel.y -= 4.5 * dt;
      if (s.isRocket) {
        s.vel.x += (Math.random() - 0.5) * 14 * dt;
        s.vel.z += (Math.random() - 0.5) * 14 * dt;
      }
      s.pos.addScaledVector(s.vel, dt);

      const tailCount = this.isMobile ? 2 : (s.isRocket ? 5 : 4);
      for (let t = 0; t < tailCount; t++) {
        this._spawnParticle(
          s.pos.x + (Math.random() - 0.5) * 0.16,
          s.pos.y + (Math.random() - 0.5) * 0.16,
          s.pos.z + (Math.random() - 0.5) * 0.16,
          (Math.random() - 0.5) * 1.5, -1.8 + Math.random() * 1.0, (Math.random() - 0.5) * 1.5,
          s.tailColor, s.isRocket ? 1.0 : 1.2, 0.35 + Math.random() * 0.25, 0.95, -3.5
        );
      }

      if (Math.random() < 0.45) {
        this._spawnSmoke(s.pos.x, s.pos.y, s.pos.z, (Math.random() - 0.5) * 0.6, 0.3, (Math.random() - 0.5) * 0.6, 0.95, 1.4, 1.8, 0.14, 0xcbd5e1);
      }

      if (s.timer <= 0 || (s.vel.y < 0 && s.pos.y < 1.5)) {
        this._explodeShell(s, playerPos);
        this.shells.splice(i, 1);
      }
    }

    // 4. Crossettes
    for (let i = this.crossettes.length - 1; i >= 0; i--) {
      const c = this.crossettes[i];
      c.timer -= dt;
      c.vel.multiplyScalar(Math.pow(0.96, dt * 60));
      c.vel.y -= 4.8 * dt;
      c.pos.addScaledVector(c.vel, dt);

      this._spawnParticle(c.pos.x, c.pos.y, c.pos.z, 0, 0, 0, c.color, 2.0, 0.12, 0.95, 0);
      this._spawnParticle(
        c.pos.x, c.pos.y, c.pos.z,
        (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2,
        0xffd700, 0.95, 0.35, 0.95, -2.5
      );

      if (c.timer <= 0) {
        this._splitCrossette(c, playerPos);
        this.crossettes.splice(i, 1);
      }
    }

    // 5. Spark particles
    const pos = this.pPos;
    const vel = this.pVel;
    const alpha = this.pAlpha;
    const life = this.pLife;
    const maxLife = this.pMaxLife;
    const drag = this.pDrag;
    const grav = this.pGrav;
    const twinkle = this.pTwinkle;
    const trail = this.pTrail;
    const active = this.pActive;
    const col = this.pCol;
    const col1 = this.pCol1;
    const col2 = this.pCol2;
    const hasShift = this.pHasShift;
    const dragPow = dt * 60;

    for (let i = 0; i < this.maxParticles; i++) {
      if (!active[i]) continue;
      life[i] -= dt;
      if (life[i] <= 0) {
        active[i] = 0;
        alpha[i] = 0;
        continue;
      }

      const i3 = i * 3;
      const dFactor = Math.pow(drag[i], dragPow);
      vel[i3] *= dFactor;
      vel[i3 + 1] = vel[i3 + 1] * dFactor + grav[i] * dt;
      vel[i3 + 2] *= dFactor;

      pos[i3] += vel[i3] * dt;
      pos[i3 + 1] += vel[i3 + 1] * dt;
      pos[i3 + 2] += vel[i3 + 2] * dt;

      if (pos[i3 + 1] < 0.08) {
        pos[i3 + 1] = 0.08;
        vel[i3 + 1] = Math.abs(vel[i3 + 1]) * 0.35;
        vel[i3] *= 0.6;
        vel[i3 + 2] *= 0.6;
      }

      const ratio = life[i] / maxLife[i];

      if (hasShift[i]) {
        const mixT = Math.min(1, Math.max(0, (0.72 - ratio) * 2.2));
        col[i3] = col1[i3] + (col2[i3] - col1[i3]) * mixT;
        col[i3 + 1] = col1[i3 + 1] + (col2[i3 + 1] - col1[i3 + 1]) * mixT;
        col[i3 + 2] = col1[i3 + 2] + (col2[i3 + 2] - col1[i3 + 2]) * mixT;
      }

      let a = Math.min(1, ratio * 1.45);
      if (twinkle[i] && ratio < 0.55) {
        a *= 0.42 + 0.58 * Math.sin(life[i] * 50 + i);
      }
      alpha[i] = a;

      const trailChance = this.isMobile ? 0.38 : 0.72;
      if (trail[i] === 2 && ratio > 0.14 && Math.random() < trailChance) {
        const hex =
          (Math.floor(col[i3] * 255) << 16) |
          (Math.floor(col[i3 + 1] * 255) << 8) |
          Math.floor(col[i3 + 2] * 255);
        this._spawnParticle(
          pos[i3], pos[i3 + 1], pos[i3 + 2],
          vel[i3] * 0.08, vel[i3 + 1] * 0.08, vel[i3 + 2] * 0.08,
          hex, 0.76, 0.32 + Math.random() * 0.22, 0.94, -1.6, 0, 0
        );
      } else if (trail[i] === 1 && ratio > 0.22 && Math.random() < dt * 14) {
        const hex =
          (Math.floor(col[i3] * 255) << 16) |
          (Math.floor(col[i3 + 1] * 255) << 8) |
          Math.floor(col[i3 + 2] * 255);
        this._spawnParticle(
          pos[i3], pos[i3 + 1], pos[i3 + 2],
          vel[i3] * 0.12, vel[i3 + 1] * 0.12, vel[i3 + 2] * 0.12,
          hex, 0.62, 0.24 + Math.random() * 0.16, 0.95, -2.0, 0, 0
        );
      }
    }

    this.pointsMesh.geometry.attributes.position.needsUpdate = true;
    this.pointsMesh.geometry.attributes.aColor.needsUpdate = true;
    this.pointsMesh.geometry.attributes.aSize.needsUpdate = true;
    this.pointsMesh.geometry.attributes.aAlpha.needsUpdate = true;

    // 6. Volumetric smoke
    const sPos = this.sPos;
    const sVel = this.sVel;
    const sSize = this.sSize;
    const sGrow = this.sGrow;
    const sAlpha = this.sAlpha;
    const sMaxAlpha = this.sMaxAlpha;
    const sLife = this.sLife;
    const sMaxLife = this.sMaxLife;
    const sActive = this.sActive;

    for (let i = 0; i < this.maxSmoke; i++) {
      if (!sActive[i]) continue;
      sLife[i] -= dt;
      if (sLife[i] <= 0) {
        sActive[i] = 0;
        sAlpha[i] = 0;
        continue;
      }
      const i3 = i * 3;
      sVel[i3] *= 0.985;
      sVel[i3 + 1] *= 0.985;
      sVel[i3 + 2] *= 0.985;
      sPos[i3] += (sVel[i3] + 0.35) * dt;
      sPos[i3 + 1] += sVel[i3 + 1] * dt;
      sPos[i3 + 2] += sVel[i3 + 2] * dt;

      sSize[i] += sGrow[i] * dt;
      const ratio = sLife[i] / sMaxLife[i];
      const fadeIn = Math.min(1, (1 - ratio) * 6);
      sAlpha[i] = sMaxAlpha[i] * fadeIn * ratio;
    }

    this.smokeMesh.geometry.attributes.position.needsUpdate = true;
    this.smokeMesh.geometry.attributes.aSize.needsUpdate = true;
    this.smokeMesh.geometry.attributes.aAlpha.needsUpdate = true;
    this.smokeMesh.geometry.attributes.aColor.needsUpdate = true;

    // 7. Dynamic lights
    for (const slot of this.lights) {
      if (slot.life > 0) {
        slot.life -= dt;
        const r = Math.max(0, slot.life / slot.maxLife);
        slot.light.intensity = slot.peak * r * r;
        if (slot.life <= 0) slot.light.visible = false;
      }
    }
  }
}

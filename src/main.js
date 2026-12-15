import * as THREE from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import { SoundEngine } from './audio.js';
import { MusicPlayer, extractYouTubeId } from './music.js';
import { VillageWorld, createNameTagSprite } from './village.js';
import { FIREWORK_CATALOG, FireworkSystem, createFireworkMesh } from './fireworks.js';

// --- DOM Elements ---
const container = document.getElementById('game-container');
const overlay = document.getElementById('overlay');
const btnPlay = document.getElementById('btn-play');
const crosshair = document.getElementById('crosshair');
const contextHint = document.getElementById('context-hint');
const topBar = document.getElementById('top-bar');
const quickActions = document.getElementById('quick-actions');
const hotbarEl = document.getElementById('hotbar');
const toastContainer = document.getElementById('toast-container');
const statPlaced = document.getElementById('stat-placed');
const statLaunched = document.getElementById('stat-launched');
const timeLabel = document.getElementById('time-label');
const hudClock = document.getElementById('hud-clock');
const menuClockDisplay = document.getElementById('menu-clock-display');
const countdownBanner = document.getElementById('countdown-banner');
const clockTimeInput = document.getElementById('clock-time-input');
const btnSetTime = document.getElementById('btn-set-time');
const btnTime2355 = document.getElementById('btn-time-2355');
const btnTime235950 = document.getElementById('btn-time-235950');
const btnTime0000 = document.getElementById('btn-time-0000');
const hudMusicTitle = document.getElementById('hud-music-title');
const musicSelect = document.getElementById('music-select');
const musicVolume = document.getElementById('music-volume');
const musicFileInput = document.getElementById('music-file-input');
const ytUrlInput = document.getElementById('yt-url-input');
const btnAddYt = document.getElementById('btn-add-yt');

// Mobile Touch Elements
const mobileTopBtns = document.getElementById('mobile-top-btns');
const mobileJoystick = document.getElementById('mobile-joystick');
const mobileActions = document.getElementById('mobile-actions');
const joystickBase = document.getElementById('joystick-base');
const joystickKnob = document.getElementById('joystick-knob');
const mBtnLighter = document.getElementById('m-btn-lighter');

// Big Cinema Screen Modal Elements
const screenModal = document.getElementById('screen-modal');
const btnCloseScreen = document.getElementById('btn-close-screen');
const screenYtInput = document.getElementById('screen-yt-input');
const btnPlayScreenYt = document.getElementById('btn-play-screen-yt');
const btnStopScreen = document.getElementById('btn-stop-screen');
const screenMp4Input = document.getElementById('screen-mp4-input');

const isTouchDevice =
  window.matchMedia('(pointer: coarse)').matches ||
  'ontouchstart' in window ||
  navigator.maxTouchPoints > 0;
if (isTouchDevice) {
  document.body.classList.add('is-mobile');
}

function showToast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  toastContainer.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

// --- Three.js Scene & Renderer ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x060918);
scene.fog = new THREE.FogExp2(0x070c1e, 0.0115);

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 320);
camera.rotation.order = 'YXZ';

const renderer = new THREE.WebGLRenderer({
  antialias: !isTouchDevice,
  powerPreference: 'high-performance',
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isTouchDevice ? 1.25 : 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
container.appendChild(renderer.domElement);

// --- CSS3DRenderer for REAL LIVE 3D YouTube Playback on the Giant Ngã Ba Screen! ---
const cssScene = new THREE.Scene();
const cssRenderer = new CSS3DRenderer();
cssRenderer.setSize(window.innerWidth, window.innerHeight);
cssRenderer.domElement.style.cssText =
  'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2;overflow:hidden;';
container.appendChild(cssRenderer.domElement);

const yt3dIframe = document.createElement('iframe');
yt3dIframe.style.cssText = 'width:1280px;height:720px;border:0;background:#000;pointer-events:none;';
yt3dIframe.allow = 'autoplay; encrypted-media; fullscreen';

const yt3dScreenObj = new CSS3DObject(yt3dIframe);
yt3dScreenObj.position.set(-22.65, 5.4, 54);
yt3dScreenObj.rotation.y = Math.PI / 2;
const screenScale = 12.0 / 1280; // Exact 12m x 6.75m match to the 3D LED screen!
yt3dScreenObj.scale.set(screenScale, screenScale, screenScale);
yt3dScreenObj.visible = false;
cssScene.add(yt3dScreenObj);
let is3dYouTubePlaying = false;

// --- Sky, Stars, Moon & Lighting ---
const hemiLight = new THREE.HemisphereLight(0x3a4f8a, 0x1b241c, 0.65);
scene.add(hemiLight);

const moonLight = new THREE.DirectionalLight(0xa5c4ff, 0.55);
moonLight.position.set(35, 65, -45);
scene.add(moonLight);

// Glowing Moon
const moon = new THREE.Mesh(
  new THREE.SphereGeometry(5.5, 20, 20),
  new THREE.MeshBasicMaterial({ color: 0xfff8dc })
);
moon.position.set(60, 95, -95);
scene.add(moon);

// Starfield
const starCount = 900;
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.random() * Math.PI * 0.46;
  const r = 150 + Math.random() * 40;
  starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPos[i * 3 + 1] = r * Math.cos(phi) + 8;
  starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ color: 0xe2e8f0, size: 1.1, transparent: true, opacity: 0.85 });
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// --- Time of Day Modes ---
const TIME_MODES = [
  {
    name: 'Đêm Giao Thừa • Tuy Phước, Bình Định',
    bg: 0x050816,
    fog: 0x060b1d,
    hemiSky: 0x3b4d82,
    hemiGround: 0x1a221b,
    hemiInt: 0.65,
    dirColor: 0xa5c4ff,
    dirInt: 0.55,
    starsOpacity: 0.88,
  },
  {
    name: 'Chiều 30 Tết • Tuy Phước, Bình Định',
    bg: 0x2c1b3d,
    fog: 0x3b2342,
    hemiSky: 0xfb923c,
    hemiGround: 0x2c2520,
    hemiInt: 1.05,
    dirColor: 0xfdba74,
    dirInt: 0.85,
    starsOpacity: 0.25,
  },
];
let timeModeIdx = 0;

function applyTimeMode() {
  const m = TIME_MODES[timeModeIdx];
  scene.background.setHex(m.bg);
  scene.fog.color.setHex(m.fog);
  hemiLight.color.setHex(m.hemiSky);
  hemiLight.groundColor.setHex(m.hemiGround);
  hemiLight.intensity = m.hemiInt;
  moonLight.color.setHex(m.dirColor);
  moonLight.intensity = m.dirInt;
  starMat.opacity = m.starsOpacity;
  timeLabel.textContent = m.name;
}

// --- Systems ---
const sound = new SoundEngine();
const music = new MusicPlayer();
const village = new VillageWorld(scene);

let cameraShake = 0;
const fireworks = new FireworkSystem(scene, sound, village, (amount) => {
  cameraShake = Math.min(0.55, Math.max(cameraShake, amount));
}, isTouchDevice);

// Start with a completely clean street (no pre-placed fireworks!)

// --- Music UI Sync ---
function syncMusicUI() {
  musicSelect.innerHTML = '';
  music.tracks.forEach((t, i) => {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = `${t.title}${t.subtitle ? ' (' + t.subtitle + ')' : ''}`;
    if (i === music.currentIdx) opt.selected = true;
    musicSelect.appendChild(opt);
  });
  const cur = music.getCurrentTrack();
  hudMusicTitle.textContent = music.isMuted ? `🔇 Đã tắt tiếng (${cur.title})` : cur.title;
}

music.onChange = () => syncMusicUI();
music.onError = (msg) => showToast(`⚠️ ${msg}`);
syncMusicUI();

btnAddYt.addEventListener('click', () => {
  const val = ytUrlInput.value.trim();
  if (!val) return;
  sound.init();
  const track = music.addYouTubeUrl(val);
  if (track) {
    ytUrlInput.value = '';
    showToast(`🎵 Đang phát nhạc YouTube: ${track.title}`);
  } else {
    showToast('⚠️ Link YouTube không hợp lệ! Hãy dán link dạng youtube.com/watch?v=...');
  }
});

musicSelect.addEventListener('change', (e) => {
  sound.init();
  const track = music.selectTrack(parseInt(e.target.value, 10));
  showToast(`🎵 Đang phát: ${track.title}`);
});

musicVolume.addEventListener('input', (e) => {
  music.setVolume(parseInt(e.target.value, 10) / 100);
});

musicFileInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  sound.init();
  const track = music.addLocalFile(file);
  showToast(`🎵 Đã thêm & phát: ${track.title}`);
  e.target.value = '';
});

// --- Held Lighter Visual (attached to camera) ---
const lighterGroup = new THREE.Group();
const lighterBody = new THREE.Mesh(
  new THREE.BoxGeometry(0.06, 0.14, 0.035),
  new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3, metalness: 0.2 })
);
lighterGroup.add(lighterBody);
const lighterTop = new THREE.Mesh(
  new THREE.BoxGeometry(0.062, 0.035, 0.037),
  new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.8, roughness: 0.2 })
);
lighterTop.position.y = 0.085;
lighterGroup.add(lighterTop);

const flameMesh = new THREE.Mesh(
  new THREE.ConeGeometry(0.022, 0.075, 8),
  new THREE.MeshBasicMaterial({ color: 0xffd54f })
);
flameMesh.position.set(0, 0.145, 0);
lighterGroup.add(flameMesh);

const lighterLight = new THREE.PointLight(0xffa726, 0.8, 3.5);
lighterLight.position.set(0, 0.18, 0.05);
lighterGroup.add(lighterLight);

lighterGroup.position.set(0.34, -0.32, -0.52);
lighterGroup.rotation.set(0.1, -0.25, 0.08);
lighterGroup.visible = false; // Start empty-handed! Press L / Quẹt to pull out lighter
camera.add(lighterGroup);
scene.add(camera);

let igniteAnimTimer = 0;

// --- Player Controller State ---
const playerPos = new THREE.Vector3(0.8, 1.72, 11.2);
const playerVel = new THREE.Vector3();
let yaw = 0.14;
let pitch = 0.06;
let isGrounded = true;
let isLocked = false; // True while actively playing (PointerLock on PC or touch-active on Mobile)
let slowMo = false;
let isThirdPerson = false;
let isHoldingLighter = false; // Default empty hands! Press L / Quẹt to hold lighter
let isSitting = false;
let sitTargetPos = null;
let danceMode = 0; // 0: off, 1: Quẩy Tết, 2: Lắc lư chill, 3: Nhảy ăn mừng
let joyX = 0;
let joyY = 0;
let hoveredBigScreen = false;
let isScreenModalOpen = false;
let screenVideoEl = null;
const DANCE_NAMES = [
  'Dừng nhảy',
  '💃 Quẩy Nhạc Tết (Sôi Động)',
  '🕺 Lắc Lư Chill Giao Thừa',
  '🎉 Nhảy Ăn Mừng (Bật Nhảy)',
];
const keys = {};

// --- Tài's 3D Player Avatar (visible in 3rd-Person mode!) ---
function createTaiAvatar() {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const jacketMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65 }); // Festive Red Tết jacket
  const jeansMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.85 });

  const legGeo = new THREE.CylinderGeometry(0.095, 0.085, 0.78, 8);
  legGeo.translate(0, -0.39, 0);
  const legL = new THREE.Mesh(legGeo, jeansMat);
  legL.position.set(-0.13, 0.78, 0);
  g.add(legL);
  const legR = new THREE.Mesh(legGeo, jeansMat);
  legR.position.set(0.13, 0.78, 0);
  g.add(legR);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.27, 0.7, 10), jacketMat);
  torso.position.y = 1.1;
  g.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), skinMat);
  head.position.y = 1.66;
  g.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
  hair.position.y = 1.7;
  g.add(hair);

  const armGeo = new THREE.CylinderGeometry(0.065, 0.058, 0.58, 8);
  armGeo.translate(0, -0.26, 0);
  const armL = new THREE.Mesh(armGeo, jacketMat);
  armL.position.set(-0.31, 1.38, 0);
  g.add(armL);
  const armR = new THREE.Mesh(armGeo, jacketMat);
  armR.position.set(0.31, 1.38, 0);
  g.add(armR);

  const tag = createNameTagSprite('Tài', 'rgba(185, 28, 28, 0.88)', '#fef08a');
  tag.position.set(0, 2.25, 0);
  g.add(tag);

  g.visible = false;
  scene.add(g);
  return { group: g, armL, armR, legL, legR };
}

const taiAvatar = createTaiAvatar();

// --- Inventory & Placement State (-1 = Empty Hands / Tay Không!) ---
let selectedSlot = -1;
let ghostMesh = null;
let fuseStartItem = null;
let hoveredFirework = null;
let hoveredBench = null;
let lastGroundHit = null;

function buildHotbar() {
  hotbarEl.innerHTML = '';
  FIREWORK_CATALOG.forEach((item, idx) => {
    const slot = document.createElement('div');
    slot.className = 'hotbar-slot' + (idx === selectedSlot ? ' selected' : '');
    const keyLabel = idx < 9 ? String(idx + 1) : idx === 9 ? '0' : '-';
    slot.innerHTML = `
      <span class="slot-num">${keyLabel}</span>
      <span class="slot-icon">${item.icon}</span>
      <span class="slot-name">${item.name}</span>
    `;
    slot.addEventListener('click', () => selectSlot(idx));
    hotbarEl.appendChild(slot);
  });
}

function selectSlot(idx, allowToggleOff = true) {
  if (idx === -1 || (allowToggleOff && idx === selectedSlot)) {
    selectedSlot = -1;
  } else {
    selectedSlot = ((idx % FIREWORK_CATALOG.length) + FIREWORK_CATALOG.length) % FIREWORK_CATALOG.length;
  }
  fuseStartItem = null;
  document.querySelectorAll('.hotbar-slot').forEach((el, i) => {
    el.classList.toggle('selected', i === selectedSlot);
  });
  rebuildGhost();
}

function rebuildGhost() {
  if (ghostMesh) {
    scene.remove(ghostMesh);
    ghostMesh = null;
  }
  if (selectedSlot < 0) return;
  const spec = FIREWORK_CATALOG[selectedSlot];
  if (!spec.isTool && !spec.isShell) {
    ghostMesh = createFireworkMesh(spec.id, true);
    ghostMesh.visible = false;
    scene.add(ghostMesh);
  }
}

buildHotbar();
rebuildGhost();

// --- Shared Gameplay Actions (used by both PC Keyboard/Mouse & Mobile Touch Buttons) ---
function setPlayingUI(active) {
  isLocked = active;
  overlay.classList.toggle('hidden', active);
  crosshair.classList.toggle('hidden', !active);
  topBar.classList.toggle('hidden', !active);
  quickActions.classList.toggle('hidden', !active || isTouchDevice);
  hotbarEl.classList.toggle('hidden', !active);
  if (isTouchDevice) {
    mobileTopBtns.classList.toggle('hidden', !active);
    mobileJoystick.classList.toggle('hidden', !active);
    mobileActions.classList.toggle('hidden', !active);
  }
  if (!active) {
    contextHint.classList.add('hidden');
    joyX = 0;
    joyY = 0;
    if (joystickKnob) joystickKnob.style.transform = 'translate(0px, 0px)';
  }
}

function enterGame() {
  sound.init();
  if (!music.isPlaying && !music.getCurrentTrack().isOff) {
    music.play();
  }
  if (isTouchDevice) {
    setPlayingUI(true);
  } else if (renderer.domElement.requestPointerLock) {
    renderer.domElement.requestPointerLock();
  } else {
    setPlayingUI(true);
  }
}

btnPlay.addEventListener('click', enterGame);

document.addEventListener('pointerlockchange', () => {
  if (!isTouchDevice) {
    const locked = document.pointerLockElement === renderer.domElement;
    if (isScreenModalOpen && !locked) {
      isLocked = false;
      crosshair.classList.add('hidden');
      contextHint.classList.add('hidden');
      return;
    }
    setPlayingUI(locked);
  }
});

// --- Giant LED Screen Modal Logic ---
function openBigScreenModal() {
  isScreenModalOpen = true;
  screenModal.classList.remove('hidden');
  if (document.pointerLockElement) {
    document.exitPointerLock();
  }
  isLocked = false;
  crosshair.classList.add('hidden');
  contextHint.classList.add('hidden');
}

function closeBigScreenModal() {
  isScreenModalOpen = false;
  screenModal.classList.add('hidden');
  enterGame();
}

btnCloseScreen.addEventListener('click', closeBigScreenModal);

btnPlayScreenYt.addEventListener('click', () => {
  const id = extractYouTubeId(screenYtInput.value);
  if (!id) {
    showToast('⚠️ Link YouTube không hợp lệ! Hãy dán link dạng youtube.com/watch?v=...');
    return;
  }
  if (!music.isMuted) music.toggleMute();
  if (screenVideoEl) screenVideoEl.pause();
  yt3dIframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&controls=0&playsinline=1&origin=${encodeURIComponent(window.location.origin)}`;
  is3dYouTubePlaying = true;
  yt3dScreenObj.visible = true;
  village.setBigScreenYouTubePoster(id, 'ĐANG PHÁT VIDEO NGÃ BA');
  closeBigScreenModal();
  showToast('📺 Đã chiếu trực tiếp video YouTube lên màn hình 3D Ngã Ba!');
});

btnStopScreen.addEventListener('click', () => {
  is3dYouTubePlaying = false;
  yt3dScreenObj.visible = false;
  yt3dIframe.src = '';
  if (screenVideoEl) screenVideoEl.pause();
  closeBigScreenModal();
  showToast('⏹ Đã tắt video trên màn hình Ngã Ba');
});

screenMp4Input.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (!music.isMuted) music.toggleMute();
  is3dYouTubePlaying = false;
  yt3dScreenObj.visible = false;
  yt3dIframe.src = '';
  if (!screenVideoEl) {
    screenVideoEl = document.createElement('video');
    screenVideoEl.loop = true;
    screenVideoEl.playsInline = true;
    screenVideoEl.crossOrigin = 'anonymous';
  }
  screenVideoEl.src = URL.createObjectURL(file);
  screenVideoEl.play().catch(() => {});
  const vTex = new THREE.VideoTexture(screenVideoEl);
  vTex.colorSpace = THREE.SRGBColorSpace;
  village.setBigScreenVideoTexture(vTex);
  e.target.value = '';
  closeBigScreenModal();
  showToast(`📺 Đang phát trực tiếp "${file.name}" trên màn hình 3D Ngã Ba!`);
});

function handleToggleLighter() {
  isHoldingLighter = !isHoldingLighter;
  lighterGroup.visible = isHoldingLighter && !isThirdPerson;
  if (mBtnLighter) mBtnLighter.classList.toggle('active-chip', isHoldingLighter);
  if (isHoldingLighter) {
    sound.playIgnite();
    showToast('🔥 Đã rút hộp quẹt ra — Lại gần pháo bấm E để đốt!');
  } else {
    showToast('✋ Đã cất hộp quẹt (tay không)');
  }
}

function handlePrimaryPlaceOrLoad() {
  if (selectedSlot < 0) {
    showToast('✋ Bạn đang đi tay không — Chọn loại pháo (phím 1-0) để cầm!');
    return;
  }
  const spec = FIREWORK_CATALOG[selectedSlot];
  if (spec.isShell) {
    if (hoveredFirework && hoveredFirework.typeId === 'mortarTube') {
      if (hoveredFirework.state === 'empty') {
        fireworks.loadShellIntoMortar(hoveredFirework, spec.id);
        showToast(`💣 Đã bỏ ${spec.name} vào Ống Cối! Lại gần bấm Châm ngòi để bắn!`);
      } else {
        showToast('Ống Cối này đã có pháo rồi! Hãy châm ngòi bắn trước.');
      }
    } else {
      showToast('Hãy đặt Ống Cối (ô 1) rồi chỉ vào Ống Cối để bỏ quả pháo vào!');
    }
  } else if (spec.isPresetKit) {
    if (lastGroundHit) {
      const { count } = fireworks.spawnPresetShowAt(lastGroundHit, yaw);
      showToast(`🎆 Đã đặt Giàn Mẫu Giao Thừa (${count} quả nối dây)! Lại gần châm ngòi quả đầu!`);
    } else {
      showToast('Hãy nhìn xuống mặt đường để đặt Giàn Mẫu!');
    }
  } else if (spec.isTool && spec.id === 'fuse') {
    if (hoveredFirework) {
      if (!fuseStartItem) {
        fuseStartItem = hoveredFirework;
        showToast(`〰️ Đã chọn đầu dây (${hoveredFirework.spec.name}). Chọn quả thứ 2 để nối!`);
      } else if (fuseStartItem !== hoveredFirework) {
        fireworks.connectFuse(fuseStartItem, hoveredFirework);
        showToast('〰️ Đã nối dây cháy chậm thành công!');
        fuseStartItem = hoveredFirework;
      }
    } else {
      fuseStartItem = null;
      showToast('Hãy chỉ vào một quả pháo trên sân để nối dây cháy chậm.');
    }
  } else if (lastGroundHit) {
    fireworks.placeFirework(spec.id, lastGroundHit);
  }
}

function handleInteractOrIgnite() {
  if (hoveredBigScreen) {
    openBigScreenModal();
    return;
  }
  if (isSitting) {
    isSitting = false;
    playerPos.x = 3.1;
    playerPos.y = 1.72;
    showToast('🧍 Đã đứng dậy khỏi ghế đá');
  } else if (hoveredBench) {
    isSitting = true;
    danceMode = 0;
    sitTargetPos = hoveredBench.seatPos.clone().add(new THREE.Vector3(0, 0, 0.35));
    playerPos.copy(sitTargetPos);
    yaw = hoveredBench.lookYaw;
    pitch = 0.14;
    showToast('🪑 Tài đang ngồi ghế đá ngắm pháo hoa!');
  } else {
    tryIgniteHovered();
  }
}

function handleToggleCamera() {
  isThirdPerson = !isThirdPerson;
  taiAvatar.group.visible = isThirdPerson;
  lighterGroup.visible = isHoldingLighter && !isThirdPerson;
  showToast(isThirdPerson ? '🎥 Góc nhìn thứ 3 (Nhân vật: Tài)' : '👁️ Góc nhìn thứ 1');
}

function handleCycleDance() {
  if (isSitting) {
    isSitting = false;
    playerPos.x = 3.1;
    playerPos.y = 1.72;
  }
  danceMode = (danceMode + 1) % DANCE_NAMES.length;
  showToast(danceMode === 0 ? '🧍 Đã dừng nhảy' : `${DANCE_NAMES[danceMode]}`);
  if (danceMode > 0) village.cheerAt(playerPos);
}

function handleJump() {
  if (isSitting) {
    isSitting = false;
    playerPos.x = 3.1;
    playerPos.y = 1.72;
  } else if (isGrounded) {
    playerVel.y = 6.2;
    isGrounded = false;
  }
}

// --- Mobile Touch Controls Wiring ---
let joyTouchId = null;
let lookTouchId = null;
let lastLookX = 0;
let lastLookY = 0;

if (joystickBase) {
  const updateJoystick = (clientX, clientY) => {
    const rect = joystickBase.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.38;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    joyX = dx / maxR;
    joyY = -dy / maxR; // Up = +1 forward
  };

  joystickBase.addEventListener('touchstart', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const t = e.changedTouches[0];
    joyTouchId = t.identifier;
    updateJoystick(t.clientX, t.clientY);
  }, { passive: false });

  joystickBase.addEventListener('touchmove', (e) => {
    e.preventDefault();
    e.stopPropagation();
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) updateJoystick(t.clientX, t.clientY);
    }
  }, { passive: false });

  const resetJoy = (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) {
        joyTouchId = null;
        joyX = 0;
        joyY = 0;
        joystickKnob.style.transform = 'translate(0px, 0px)';
      }
    }
  };
  joystickBase.addEventListener('touchend', resetJoy);
  joystickBase.addEventListener('touchcancel', resetJoy);
}

// Touch-Drag Camera Look on 3D Canvas
renderer.domElement.addEventListener('touchstart', (e) => {
  if (!isLocked) return;
  for (const t of e.changedTouches) {
    if (lookTouchId === null && t.identifier !== joyTouchId) {
      lookTouchId = t.identifier;
      lastLookX = t.clientX;
      lastLookY = t.clientY;
    }
  }
}, { passive: true });

renderer.domElement.addEventListener('touchmove', (e) => {
  if (!isLocked || lookTouchId === null) return;
  for (const t of e.changedTouches) {
    if (t.identifier === lookTouchId) {
      const dx = t.clientX - lastLookX;
      const dy = t.clientY - lastLookY;
      lastLookX = t.clientX;
      lastLookY = t.clientY;
      const sens = 0.0052;
      yaw -= dx * sens;
      pitch -= dy * sens;
      pitch = Math.max(-Math.PI * 0.47, Math.min(Math.PI * 0.47, pitch));
    }
  }
}, { passive: true });

const endLook = (e) => {
  for (const t of e.changedTouches) {
    if (t.identifier === lookTouchId) lookTouchId = null;
  }
};
renderer.domElement.addEventListener('touchend', endLook);
renderer.domElement.addEventListener('touchcancel', endLook);

// Mobile Action Buttons
const bindMobileBtn = (id, fn) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('touchstart', (e) => {
    e.preventDefault();
    e.stopPropagation();
    fn();
  }, { passive: false });
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!isTouchDevice) fn();
  });
};

bindMobileBtn('m-btn-lighter', handleToggleLighter);
bindMobileBtn('m-btn-place', handlePrimaryPlaceOrLoad);
bindMobileBtn('m-btn-ignite', handleInteractOrIgnite);
bindMobileBtn('m-btn-jump', handleJump);
bindMobileBtn('m-btn-cam', handleToggleCamera);
bindMobileBtn('m-btn-dance', handleCycleDance);
bindMobileBtn('m-btn-preset', () => {
  const idx = FIREWORK_CATALOG.findIndex((c) => c.isPresetKit);
  if (idx >= 0) {
    selectSlot(idx);
    showToast('🎆 Đang cầm Giàn Mẫu — Nhìn xuống đường rồi bấm 📦 Đặt để đặt ở bất cứ đâu!');
  }
});
bindMobileBtn('m-btn-all', () => {
  const cnt = fireworks.igniteAll();
  if (cnt > 0) {
    igniteAnimTimer = 0.35;
    showToast(`🔥 Đã châm lửa đồng loạt ${cnt} quả pháo!`);
  } else {
    showToast('Chưa có pháo mới trên sân! Đặt pháo hoặc chọn Giàn Mẫu.');
  }
});
bindMobileBtn('m-btn-clear', () => {
  const removed = fireworks.clearSpentAndIdle(false);
  showToast(removed > 0 ? `🧹 Đã dọn sạch ${removed} pháo & vỏ trên sân!` : '🧹 Sân đã sạch bóng rồi');
});
bindMobileBtn('m-btn-music', () => {
  const t = music.nextTrack();
  showToast(`🎵 Nhạc nền: ${t.title}`);
});
bindMobileBtn('m-btn-menu', () => setPlayingUI(false));

// Mouse Look
document.addEventListener('mousemove', (e) => {
  if (!isLocked) return;
  const sens = 0.0021;
  yaw -= e.movementX * sens;
  pitch -= e.movementY * sens;
  pitch = Math.max(-Math.PI * 0.47, Math.min(Math.PI * 0.47, pitch));
});

// Scroll Wheel Slot Switch
window.addEventListener('wheel', (e) => {
  if (!isLocked) return;
  const next = selectedSlot < 0 ? 0 : selectedSlot + (e.deltaY > 0 ? 1 : -1);
  selectSlot(next, false);
});

// Keyboard Controls
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (!isLocked) return;

  if (e.code.startsWith('Digit')) {
    const n = parseInt(e.code.replace('Digit', ''), 10);
    if (n === 0 && FIREWORK_CATALOG.length >= 10) {
      selectSlot(9);
    } else if (n >= 1 && n <= FIREWORK_CATALOG.length) {
      selectSlot(n - 1);
    }
  } else if (e.code === 'Minus' && FIREWORK_CATALOG.length >= 11) {
    selectSlot(10);
  } else if (e.code === 'KeyL') {
    handleToggleLighter();
  } else if (e.code === 'KeyE') {
    handleInteractOrIgnite();
  } else if (e.code === 'KeyQ') {
    handleToggleCamera();
  } else if (e.code === 'KeyV') {
    handleCycleDance();
  } else if (e.code === 'KeyG') {
    const cnt = fireworks.igniteAll();
    if (cnt > 0) {
      igniteAnimTimer = 0.35;
      showToast(`🔥 Đã châm lửa đồng loạt ${cnt} quả pháo!`);
    } else {
      showToast('Chưa có pháo mới trên sân! Đặt pháo hoặc bấm P để cầm Giàn Mẫu.');
    }
  } else if (e.code === 'KeyP') {
    const idx = FIREWORK_CATALOG.findIndex((c) => c.isPresetKit);
    if (idx >= 0) {
      selectSlot(idx);
      showToast('🎆 Đang cầm Giàn Mẫu — Chỉ xuống đất và bấm Chuột trái để đặt tự do!');
    }
  } else if (e.code === 'KeyN') {
    timeModeIdx = (timeModeIdx + 1) % TIME_MODES.length;
    applyTimeMode();
    showToast(`🌙 Đã chuyển sang: ${TIME_MODES[timeModeIdx].name}`);
  } else if (e.code === 'KeyT') {
    slowMo = !slowMo;
    showToast(slowMo ? '⏱️ Chế độ quay chậm (Slow-Mo) BẬT' : '⏱️ Tốc độ bình thường');
  } else if (e.code === 'KeyC') {
    const removed = fireworks.clearSpentAndIdle(e.shiftKey);
    showToast(
      removed > 0
        ? `🧹 Đã dọn sạch ${removed} pháo & vỏ trên sân!`
        : '🧹 Sân đã sạch bóng rồi'
    );
  } else if (e.code === 'BracketRight') {
    const t = music.nextTrack();
    showToast(`🎵 Nhạc nền: ${t.title}`);
  } else if (e.code === 'BracketLeft') {
    const t = music.prevTrack();
    showToast(`🎵 Nhạc nền: ${t.title}`);
  } else if (e.code === 'KeyM') {
    const muted = music.toggleMute();
    showToast(muted ? '🔇 Đã tắt nhạc nền' : `🎵 Bật nhạc: ${music.getCurrentTrack().title}`);
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

// Mouse Clicks (Desktop only — Mobile uses dedicated touch buttons)
window.addEventListener('mousedown', (e) => {
  if (!isLocked || isTouchDevice) return;
  if (e.button === 0) {
    handlePrimaryPlaceOrLoad();
  } else if (e.button === 2) {
    tryIgniteHovered();
  }
});

window.addEventListener('contextmenu', (e) => e.preventDefault());

const IGNITE_MAX_DIST = 3.2;

function getHorizontalDist(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function tryIgniteHovered() {
  let target = hoveredFirework;
  // Also allow lighting the closest idle firework within 1.2m of the aimed ground spot
  if (!target && lastGroundHit) {
    let bestD = 1.2;
    for (const item of fireworks.placedItems) {
      if (item.state !== 'idle') continue;
      const d = item.position.distanceTo(lastGroundHit);
      if (d < bestD) {
        bestD = d;
        target = item;
      }
    }
  }
  if (target && target.state === 'idle') {
    if (!isHoldingLighter) {
      showToast('🔥 Bấm phím [L] (hoặc nút 🔥 Quẹt) để rút hộp quẹt ra mới đốt được!');
      return;
    }
    const dist = getHorizontalDist(playerPos, target.position);
    if (dist > IGNITE_MAX_DIST) {
      showToast(`🔥 Phải tới gần hơn (dưới ${IGNITE_MAX_DIST}m) mới châm lửa được! (Đang cách ${dist.toFixed(1)}m)`);
      return;
    }
    fireworks.igniteItem(target);
    igniteAnimTimer = 0.32;
  }
}

// --- Raycasting for Placement & Hover ---
const raycaster = new THREE.Raycaster();
const centerNDC = new THREE.Vector2(0, 0);

function updateAiming() {
  raycaster.setFromCamera(centerNDC, camera);
  raycaster.far = 16;

  // 1. Check if aiming directly at a placed firework
  const fwMeshes = fireworks.placedItems.map((i) => i.mesh);
  const fwHits = raycaster.intersectObjects(fwMeshes, true);
  hoveredFirework = null;
  if (fwHits.length > 0) {
    let obj = fwHits[0].object;
    while (obj && !obj.userData.fireworkItem) obj = obj.parent;
    if (obj && obj.userData.fireworkItem) {
      hoveredFirework = obj.userData.fireworkItem;
    }
  }

  // 1b. Check if aiming at a stone bench (within 4.5m)
  hoveredBench = null;
  if (!hoveredFirework && !isSitting) {
    const bHits = raycaster.intersectObjects(village.benches, true);
    if (bHits.length > 0 && bHits[0].distance < 4.5) {
      let obj = bHits[0].object;
      while (obj && !obj.userData.bench) obj = obj.parent;
      if (obj && obj.userData.bench) hoveredBench = obj.userData.bench;
    }
  }

  // 1c. Check if aiming at the Giant LED Cinema Screen at Ngã Ba (within 24m)
  hoveredBigScreen = false;
  if (!hoveredFirework && !hoveredBench && village.bigScreenMesh) {
    raycaster.far = 24;
    const sHits = raycaster.intersectObject(village.bigScreenMesh.parent, true);
    if (sHits.length > 0 && sHits[0].object.userData.bigScreen) {
      hoveredBigScreen = true;
    }
    raycaster.far = 16;
  }

  // 2. Check ground placement point
  const groundMeshes = [];
  scene.traverse((obj) => {
    if (obj.isMesh && obj.name === 'ground') groundMeshes.push(obj);
  });
  const gHits = raycaster.intersectObjects(groundMeshes, false);
  lastGroundHit = null;
  if (gHits.length > 0) {
    lastGroundHit = gHits[0].point;
  }

  const spec = selectedSlot >= 0 ? FIREWORK_CATALOG[selectedSlot] : null;

  if (ghostMesh) {
    if (lastGroundHit && isLocked && !hoveredFirework && spec) {
      ghostMesh.visible = true;
      ghostMesh.position.copy(lastGroundHit);
      if (spec.isPresetKit) {
        ghostMesh.rotation.y = yaw;
      }
    } else {
      ghostMesh.visible = false;
    }
  }

  // Update Crosshair & Context Hint
  if (!isLocked) return;

  if (hoveredFirework) {
    crosshair.classList.add('active-target');
    contextHint.classList.remove('hidden');
    if (spec && spec.isShell) {
      if (hoveredFirework.typeId === 'mortarTube' && hoveredFirework.state === 'empty') {
        contextHint.textContent = `[Chuột trái] Bỏ ${spec.name} vào Ống Cối`;
      } else if (hoveredFirework.typeId === 'mortarTube' && hoveredFirework.state === 'idle') {
        contextHint.textContent = `Ống Cối đã nạp (${hoveredFirework.loadedShell === 'shell8' ? 'Quả 8"' : 'Quả 3"'}) — [E / Chuột phải] Châm ngòi!`;
      } else {
        contextHint.textContent = `Chỉ vào Ống Cối trống (phím 1) để bỏ ${spec.name}`;
      }
    } else if (spec && spec.id === 'fuse') {
      contextHint.textContent = fuseStartItem
        ? `[Chuột trái] Nối dây vào ${hoveredFirework.spec.fullName}`
        : `[Chuột trái] Chọn đầu dây tại ${hoveredFirework.spec.fullName}`;
    } else if (hoveredFirework.state === 'empty') {
      contextHint.textContent = `🛢️ Ống Cối trống — Chọn ô 2/3 để nạp pháo (Bấm C để dọn vỏ cối)`;
    } else if (hoveredFirework.state === 'idle') {
      const dist = getHorizontalDist(playerPos, hoveredFirework.position);
      const label = hoveredFirework.typeId === 'mortarTube'
        ? `Ống Cối (${hoveredFirework.loadedShell === 'shell8' ? 'Quả 8"' : 'Quả 3"'})`
        : hoveredFirework.spec.fullName;
      if (!isHoldingLighter) {
        contextHint.textContent = `🔥 Bấm [L] (hoặc nút Quẹt) rút hộp quẹt để châm ${label}`;
      } else if (dist > IGNITE_MAX_DIST) {
        contextHint.textContent = `🔥 Lại gần hơn để châm ngòi ${label} (cách ${dist.toFixed(1)}m)`;
      } else {
        contextHint.textContent = `[E / Chuột phải] Châm ngòi ${label}`;
      }
    } else if (hoveredFirework.state === 'lit') {
      contextHint.textContent = `🔥 Ngòi đang cháy... lùi lại xem nào!`;
    } else if (hoveredFirework.state === 'active') {
      contextHint.textContent = `🎆 ${hoveredFirework.spec.fullName} đang bắn!`;
    } else {
      contextHint.textContent = `Vỏ pháo đã bắn (Bấm C để dọn)`;
    }
  } else if (hoveredBigScreen) {
    crosshair.classList.add('active-target');
    contextHint.classList.remove('hidden');
    contextHint.textContent = `📺 [E] Gắn link YouTube / Phát Video trên Màn Hình Lớn Ngã Ba`;
  } else if (hoveredBench) {
    crosshair.classList.add('active-target');
    contextHint.classList.remove('hidden');
    contextHint.textContent = `[E] Ngồi xuống ghế đá ngắm pháo hoa`;
  } else if (isSitting) {
    crosshair.classList.remove('active-target');
    contextHint.classList.remove('hidden');
    contextHint.textContent = `🪑 Đang ngồi ghế đá — Bấm [Space] hoặc [E] để đứng dậy`;
  } else {
    crosshair.classList.remove('active-target');
    if (spec && spec.isShell) {
      contextHint.classList.remove('hidden');
      contextHint.textContent = `Đang cầm ${spec.name} — Chỉ vào Ống Cối trống rồi bấm Chuột trái để bỏ vào nòng`;
    } else if (spec && spec.id === 'fuse' && fuseStartItem) {
      contextHint.classList.remove('hidden');
      contextHint.textContent = `〰️ Đang kéo dây từ ${fuseStartItem.spec.name} — Chỉ vào quả pháo khác để nối`;
    } else {
      contextHint.classList.add('hidden');
    }
  }
}

// --- Resize Handler ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  cssRenderer.setSize(window.innerWidth, window.innerHeight);
});

// --- New Year Eve Clock (Default: 23:55:00; NPCs fire ONLY at 00:00:00+!) ---
// Represented in seconds since 00:00 of Dec 31: 23:55:00 = 86100, 00:00:00 = 86400
let gameClockSec = 23 * 3600 + 55 * 60;
let midnightCelebrated = false;
let midnightBannerTimer = 0;

function formatClock(totalSec) {
  const sMod = ((Math.floor(totalSec) % 86400) + 86400) % 86400;
  const hh = String(Math.floor(sMod / 3600)).padStart(2, '0');
  const mm = String(Math.floor((sMod % 3600) / 60)).padStart(2, '0');
  const ss = String(sMod % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function triggerMidnightCelebration() {
  midnightCelebrated = true;
  midnightBannerTimer = 6.5;
  village.cheerAt(playerPos);
  // 1. Nhóm NPC cuối đường bắn nguyên 1 giàn pháo hoa setup lớn cực đẹp!
  fireworks.triggerNpcMidnightShow(village.npcFireworkSpot);
  // 2. Nhóm NPC giữa Ngã Ba đốt loạt pháo nổ đùng rộn rã quanh đống lửa!
  fireworks.triggerBonfireMidnightBangs(village.bonfireSpot);
  showToast('🎆 00:00 GIAO THỪA! Cuối đường bắn đại giàn pháo hoa, Ngã Ba đốt pháo nổ rộn ràng!');
}

function setGameClock(h, m, s = 0) {
  // Treat 00:00..05:59 as after-midnight New Year (86400+)
  const base = h < 6 ? 86400 + h * 3600 + m * 60 + s : h * 3600 + m * 60 + s;
  gameClockSec = base;
  if (gameClockSec >= 86400) {
    if (!midnightCelebrated) {
      triggerMidnightCelebration();
    } else {
      midnightBannerTimer = 5.0;
    }
  } else {
    midnightCelebrated = false;
    midnightBannerTimer = 0;
  }
  const str = formatClock(gameClockSec);
  hudClock.textContent = `🕒 ${str}`;
  menuClockDisplay.textContent = str;
  showToast(`🕒 Đã chỉnh giờ thành ${str}`);
}

btnTime2355.addEventListener('click', () => setGameClock(23, 55, 0));
btnTime235950.addEventListener('click', () => setGameClock(23, 59, 50));
btnTime0000.addEventListener('click', () => setGameClock(0, 0, 0));
btnSetTime.addEventListener('click', () => {
  const val = clockTimeInput.value;
  if (!val) return;
  const [hh, mm] = val.split(':').map(Number);
  if (!Number.isNaN(hh) && !Number.isNaN(mm)) {
    setGameClock(hh, mm, 0);
  }
});

// --- Main Game Loop ---
const clock = new THREE.Clock();
let walkBob = 0;
let npcFireworkTimer = 2.0;

function animate() {
  requestAnimationFrame(animate);
  const rawDt = Math.min(0.05, clock.getDelta());
  const simDt = slowMo ? rawDt * 0.35 : rawDt;
  const elapsed = clock.elapsedTime;

  // Player Movement (PC Keyboard + Mobile Virtual Joystick)
  const joyActive = Math.hypot(joyX, joyY) > 0.12;
  if (isLocked) {
    const wantsMove = joyActive ||
                      keys['KeyW'] || keys['ArrowUp'] || keys['KeyS'] || keys['ArrowDown'] ||
                      keys['KeyA'] || keys['ArrowLeft'] || keys['KeyD'] || keys['ArrowRight'];

    if (isSitting) {
      if (keys['Space'] || wantsMove) {
        isSitting = false;
        playerPos.x = 3.1;
        playerPos.y = 1.72;
      } else if (sitTargetPos) {
        playerPos.lerp(sitTargetPos, rawDt * 12);
      }
    } else {
      const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
      const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      const moveDir = new THREE.Vector3();

      if (keys['KeyW'] || keys['ArrowUp']) moveDir.add(forward);
      if (keys['KeyS'] || keys['ArrowDown']) moveDir.sub(forward);
      if (keys['KeyD'] || keys['ArrowRight']) moveDir.add(right);
      if (keys['KeyA'] || keys['ArrowLeft']) moveDir.sub(right);

      if (joyActive) {
        moveDir.addScaledVector(forward, joyY);
        moveDir.addScaledVector(right, joyX);
      }

      const joySprint = Math.hypot(joyX, joyY) > 0.85;
      const speed = keys['ShiftLeft'] || keys['ShiftRight'] || joySprint ? 10.0 : 5.8;
      if (moveDir.lengthSq() > 0.001) {
        if (moveDir.length() > 1) moveDir.normalize();
        playerPos.addScaledVector(moveDir, speed * rawDt);
        walkBob += rawDt * (speed > 7 ? 13 : 9);
      }

      if (keys['Space'] && isGrounded) {
        playerVel.y = 6.2;
        isGrounded = false;
      }

      playerVel.y -= 16.5 * rawDt;
      playerPos.y += playerVel.y * rawDt;
      if (playerPos.y <= 1.72) {
        playerPos.y = 1.72;
        playerVel.y = 0;
        isGrounded = true;
      }

      village.resolveCollision(playerPos, 0.55);
    }
  }

  // Apply Camera Pose + Head Bob + Dance Emote + Explosion Shake
  const isMovingNow = !isSitting && isGrounded && (joyActive || keys['KeyW'] || keys['KeyS'] || keys['KeyA'] || keys['KeyD']);
  const bobOffset = isMovingNow ? Math.sin(walkBob) * 0.045 : 0;

  let danceY = 0;
  let danceRoll = 0;
  let danceX = 0;
  if (danceMode === 1) {
    // Quẩy Nhạc Tết: energetic beat bounce + side tilt
    danceY = Math.abs(Math.sin(elapsed * 8.5)) * 0.16;
    danceRoll = Math.sin(elapsed * 4.25) * 0.065;
    danceX = Math.sin(elapsed * 4.25) * 0.08;
  } else if (danceMode === 2) {
    // Lắc Lư Chill
    danceY = Math.sin(elapsed * 4.0) * 0.06;
    danceRoll = Math.sin(elapsed * 2.4) * 0.08;
    danceX = Math.sin(elapsed * 2.4) * 0.12;
  } else if (danceMode === 3) {
    // Nhảy Ăn Mừng (high celebration hops!)
    danceY = Math.abs(Math.sin(elapsed * 11.5)) * 0.28;
    danceRoll = Math.sin(elapsed * 11.5) * 0.05;
  }

  let shakeX = 0, shakeY = 0;
  if (cameraShake > 0.001) {
    shakeX = (Math.random() - 0.5) * cameraShake;
    shakeY = (Math.random() - 0.5) * cameraShake;
    cameraShake = Math.max(0, cameraShake - rawDt * 1.4);
  }

  camera.rotation.y = yaw;
  camera.rotation.x = pitch;
  camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, isThirdPerson ? 0 : danceRoll, rawDt * 12);

  // Update Tài's 3D Avatar Pose (walking, sitting on bench, or dancing!)
  const isMoving = isMovingNow;
  taiAvatar.group.position.set(
    playerPos.x + (isThirdPerson ? danceX : 0),
    isSitting ? -0.32 : playerPos.y - 1.72 + (isThirdPerson ? danceY : 0),
    playerPos.z
  );
  taiAvatar.group.rotation.y = yaw + Math.PI; // Face forward away from camera

  if (isSitting) {
    taiAvatar.legL.rotation.x = -Math.PI / 2.2;
    taiAvatar.legR.rotation.x = -Math.PI / 2.2;
    taiAvatar.armL.rotation.x = -0.45;
    taiAvatar.armR.rotation.x = -0.45;
    taiAvatar.armL.rotation.z = 0.12;
    taiAvatar.armR.rotation.z = -0.12;
    taiAvatar.group.rotation.z = 0;
  } else if (danceMode === 1) {
    // Quẩy Nhạc Tết
    const w = Math.PI - 0.3 + Math.sin(elapsed * 12) * 0.35;
    taiAvatar.armL.rotation.z = -w;
    taiAvatar.armR.rotation.z = w;
    taiAvatar.armL.rotation.x = 0;
    taiAvatar.armR.rotation.x = 0;
    taiAvatar.legL.rotation.x = Math.sin(elapsed * 8.5) * 0.25;
    taiAvatar.legR.rotation.x = -Math.sin(elapsed * 8.5) * 0.25;
    taiAvatar.group.rotation.z = Math.sin(elapsed * 4.25) * 0.12;
  } else if (danceMode === 2) {
    // Lắc Lư Chill
    taiAvatar.group.rotation.z = Math.sin(elapsed * 4.5) * 0.16;
    taiAvatar.armL.rotation.z = -1.9 + Math.sin(elapsed * 4.5) * 0.5;
    taiAvatar.armR.rotation.z = 1.9 + Math.sin(elapsed * 4.5) * 0.5;
    taiAvatar.legL.rotation.x = 0;
    taiAvatar.legR.rotation.x = 0;
  } else if (danceMode === 3) {
    // Nhảy Ăn Mừng (Disco alternating arms!)
    const up = Math.sin(elapsed * 11.5) > 0;
    taiAvatar.armL.rotation.z = up ? -2.85 : -0.35;
    taiAvatar.armR.rotation.z = up ? 0.35 : 2.85;
    taiAvatar.legL.rotation.x = up ? 0.35 : -0.2;
    taiAvatar.legR.rotation.x = up ? -0.2 : 0.35;
    taiAvatar.group.rotation.z = 0;
  } else if (isMoving) {
    const stride = Math.sin(walkBob);
    taiAvatar.legL.rotation.x = stride * 0.55;
    taiAvatar.legR.rotation.x = -stride * 0.55;
    taiAvatar.armL.rotation.x = -stride * 0.42;
    taiAvatar.armR.rotation.x = stride * 0.42;
    taiAvatar.armL.rotation.z = 0.1;
    taiAvatar.armR.rotation.z = -0.1;
    taiAvatar.group.rotation.z = 0;
  } else {
    taiAvatar.legL.rotation.x = THREE.MathUtils.lerp(taiAvatar.legL.rotation.x, 0, rawDt * 10);
    taiAvatar.legR.rotation.x = THREE.MathUtils.lerp(taiAvatar.legR.rotation.x, 0, rawDt * 10);
    taiAvatar.armL.rotation.x = THREE.MathUtils.lerp(taiAvatar.armL.rotation.x, 0, rawDt * 10);
    taiAvatar.armR.rotation.x = THREE.MathUtils.lerp(taiAvatar.armR.rotation.x, 0, rawDt * 10);
    taiAvatar.armL.rotation.z = THREE.MathUtils.lerp(taiAvatar.armL.rotation.z, 0.12, rawDt * 10);
    taiAvatar.armR.rotation.z = THREE.MathUtils.lerp(taiAvatar.armR.rotation.z, -0.12, rawDt * 10);
    taiAvatar.group.rotation.z = THREE.MathUtils.lerp(taiAvatar.group.rotation.z, 0, rawDt * 10);
  }

  if (isThirdPerson) {
    // Smooth 3rd-person orbit camera behind Tài's shoulder
    const camDist = 3.9;
    const lookDir = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
    const targetPos = new THREE.Vector3(
      playerPos.x - lookDir.x * camDist + shakeX,
      Math.max(0.55, playerPos.y + 0.55 - lookDir.y * camDist + shakeY),
      playerPos.z - lookDir.z * camDist
    );
    camera.position.lerp(targetPos, Math.min(1, rawDt * 14));
  } else {
    camera.position.set(playerPos.x + shakeX + danceX, playerPos.y + bobOffset + danceY + shakeY, playerPos.z);
  }

  // Animate held lighter (waves high in the air when dancing!)
  const flicker = 0.85 + Math.sin(elapsed * 32) * 0.15 + Math.random() * 0.12;
  flameMesh.scale.set(flicker, flicker * (igniteAnimTimer > 0 || danceMode > 0 ? 1.55 : 1.0), flicker);
  lighterLight.intensity = (igniteAnimTimer > 0 || danceMode > 0 ? 2.1 : 0.75) * flicker;
  if (igniteAnimTimer > 0) {
    igniteAnimTimer -= rawDt;
    lighterGroup.position.z = THREE.MathUtils.lerp(lighterGroup.position.z, -0.68, rawDt * 18);
    lighterGroup.position.y = THREE.MathUtils.lerp(lighterGroup.position.y, -0.22, rawDt * 18);
  } else if (danceMode > 0) {
    lighterGroup.position.x = 0.28 + Math.sin(elapsed * 6.5) * 0.16;
    lighterGroup.position.y = -0.06 + Math.abs(Math.sin(elapsed * 8.5)) * 0.12;
    lighterGroup.position.z = -0.54;
  } else {
    lighterGroup.position.x = THREE.MathUtils.lerp(lighterGroup.position.x, 0.34, rawDt * 10);
    lighterGroup.position.z = THREE.MathUtils.lerp(lighterGroup.position.z, -0.52, rawDt * 10);
    lighterGroup.position.y = THREE.MathUtils.lerp(lighterGroup.position.y, -0.32 + bobOffset * 0.3, rawDt * 10);
  }

  // Update World & Fireworks
  updateAiming();
  village.update(simDt, elapsed);
  fireworks.emitBonfireEmbers(village.bonfireSpot, simDt);

  // Update New Year Clock (ticks 1s per second)
  gameClockSec += rawDt;
  const clockStr = formatClock(gameClockSec);
  hudClock.textContent = `🕒 ${clockStr}`;
  if (menuClockDisplay) menuClockDisplay.textContent = clockStr;

  const isMidnightNow = gameClockSec >= 86400;
  const secToMidnight = 86400 - gameClockSec;

  if (!midnightCelebrated && isMidnightNow) {
    triggerMidnightCelebration();
    npcFireworkTimer = 24 + Math.random() * 18;
  }

  if (secToMidnight > 0 && secToMidnight <= 10.2) {
    countdownBanner.classList.remove('hidden');
    countdownBanner.textContent = `🎆 ${Math.ceil(secToMidnight)} 🎆`;
  } else if (midnightBannerTimer > 0) {
    midnightBannerTimer -= rawDt;
    countdownBanner.classList.remove('hidden');
    countdownBanner.textContent = '🎆 CHÚC MỪNG NĂM MỚI! 00:00 🎆';
  } else {
    countdownBanner.classList.add('hidden');
  }

  // Autonomous NPC group at the end of the road launches fireworks ONLY at 00:00+!
  if (isMidnightNow) {
    npcFireworkTimer -= simDt;
    if (npcFireworkTimer <= 0) {
      fireworks.launchNpcFirework(village.npcFireworkSpot, playerPos);
      npcFireworkTimer = 16 + Math.random() * 18;
    }
  }

  fireworks.update(simDt, playerPos);

  // Update Stats HUD
  statPlaced.textContent = fireworks.placedItems.filter((i) => i.state !== 'spent').length;
  statLaunched.textContent = fireworks.totalLaunched;

  renderer.render(scene, camera);

  // Sync live 3D YouTube CSS3D billboard visibility (only show when in front of screen & within 95m!)
  if (is3dYouTubePlaying) {
    const distToScreen = camera.position.distanceTo(yt3dScreenObj.position);
    const inFront = camera.position.x > -22.8;
    yt3dScreenObj.visible = inFront && distToScreen < 95 && !isScreenModalOpen;
    cssRenderer.render(cssScene, camera);
  }
}

applyTimeMode();
animate();

import * as THREE from 'three';
import { createCharacterMesh } from './character.js';

// Authentic 3D Recreation of the User's Real Street (Ngã Ba Mãnh Hổ - Tuy Phước, Bình Định)
// Exact West-side order (z: -24 -> +42):
//   Xe 3 Gác -> Trà Xinh Store -> Nhà Cửa Sắt -> Nhà Bạn (2 gian: Gian Lầu Cổng Trắng + Gian Mành Tre 1 Tầng)
//   -> Cắt Kính Khương -> 2 Nhà Hàng Xóm -> Nhà Sách Giao Hồng
// Exact East-side (opposite):
//   Con Mương Nước chạy dọc đường + Ghế Đá dưới tán cây + Nhà xây trên mương (bạt xanh cam) + Tạp Hóa Nhỏ + Mầm Non Hoà Bình

function createConcreteRoadTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#9e9b93';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(40,38,34,0.08)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  ctx.strokeStyle = 'rgba(55, 52, 48, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 26);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGrassTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1b331c';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2800; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(50, 86, 40, 0.45)' : 'rgba(20, 40, 22, 0.5)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 36);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoofTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#8b2b1d';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, y, 256, 3);
    for (let x = 0; x < 256; x += 24) {
      const s = 0.88 + Math.random() * 0.24;
      ctx.fillStyle = `rgb(${Math.floor(172 * s)}, ${Math.floor(58 * s)}, ${Math.floor(40 * s)})`;
      ctx.fillRect(x + 1, y + 3, 21, 12);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createJadeMarbleTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3cb8a6';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(210, 255, 245, 0.4)' : 'rgba(15, 95, 85, 0.35)';
    ctx.lineWidth = 3 + Math.random() * 7;
    ctx.beginPath();
    ctx.moveTo(Math.random() * 256, 0);
    ctx.bezierCurveTo(Math.random() * 256, 90, Math.random() * 256, 170, Math.random() * 256, 256);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBalconyTileTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#8b8178';
  ctx.fillRect(0, 0, 256, 128);
  for (let y = 0; y < 128; y += 16) {
    const off = ((y / 16) % 2) * 24;
    for (let x = -24; x < 256; x += 48) {
      const v = 0.86 + Math.random() * 0.25;
      ctx.fillStyle = `rgb(${Math.floor(175 * v)}, ${Math.floor(162 * v)}, ${Math.floor(150 * v)})`;
      ctx.fillRect(x + off + 1, y + 1, 46, 14);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStoneGableTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4b5563';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    const off = ((y / 16) % 2) * 24;
    for (let x = -24; x < 256; x += 48) {
      const tone = 70 + Math.floor(Math.random() * 110);
      ctx.fillStyle = `rgb(${tone}, ${tone + 4}, ${tone + 8})`;
      ctx.fillRect(x + off + 1, y + 1, 46, 14);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAccordionGateTexture(baseColor = '#8e928b', barColor = '#525650') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#242725';
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = baseColor;
    ctx.fillRect(x + 2, 0, 7, 256);
    ctx.strokeStyle = barColor;
    ctx.lineWidth = 2;
    for (let y = 0; y < 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(x + 5, y);
      ctx.lineTo(x + 21, y + 32);
      ctx.moveTo(x + 21, y);
      ctx.lineTo(x + 5, y + 32);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSignTexture(title, subtext = '', bg = '#ffffff', fg = '#111827', border = '#d97706', width = 512, height = 160) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, width - 10, height - 10);
  }
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = subtext ? 'bold 46px "Segoe UI", sans-serif' : 'bold 52px "Segoe UI", sans-serif';
  ctx.fillText(title, width / 2, subtext ? height * 0.4 : height / 2);
  if (subtext) {
    ctx.font = 'bold 20px "Segoe UI", sans-serif';
    ctx.fillStyle = fg === '#ffffff' ? '#fef08a' : '#334155';
    ctx.fillText(subtext, width / 2, height * 0.76);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBookstoreSignTexture() {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 768, 192);

  // Bottom blue address bar
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 148, 768, 44);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ĐC: NGÃ BA MÃNH HỔ - PHƯỚC THÀNH • SÁCH GIÁO KHOA • ĐỒ DÙNG HỌC SINH', 384, 176);

  // Blue "NHÀ SÁCH" + Red "GIAO HỒNG"
  ctx.font = '900 54px "Segoe UI", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#1e3a8a';
  ctx.fillText('NHÀ SÁCH ', 370, 66);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#dc2626';
  ctx.fillText('GIAO HỒNG', 376, 66);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#15803d';
  ctx.font = 'italic bold 24px "Segoe UI", sans-serif';
  ctx.fillText('Chuyên Bán Sỉ & Lẻ: Sách Giáo Khoa • Đồ Dùng Học Sinh • Quà Lưu Niệm', 384, 118);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createKindergartenSignTexture() {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 180;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 180);
  grad.addColorStop(0, '#38bdf8');
  grad.addColorStop(0.68, '#bae6fd');
  grad.addColorStop(0.7, '#4ade80');
  grad.addColorStop(1, '#16a34a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 180);

  ctx.fillStyle = '#1e3a8a';
  ctx.font = 'bold 18px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ỦY BAN NHÂN DÂN XÃ PHƯỚC THÀNH', 320, 28);

  const text = 'LỚP MNĐL HOÀ BÌNH';
  const colors = ['#ef4444', '#f59e0b', '#16a34a', '#2563eb', '#9333ea', '#ec4899'];
  ctx.font = '900 46px "Segoe UI", sans-serif';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#ffffff';
  const totalW = ctx.measureText(text).width;
  let curX = (640 - totalW) / 2;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const w = ctx.measureText(ch).width;
    ctx.strokeText(ch, curX + w / 2, 92);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillText(ch, curX + w / 2, 92);
    curX += w;
  }

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 16px "Segoe UI", sans-serif';
  ctx.fillText('ĐC: PHƯỚC THÀNH • TUY PHƯỚC • BÌNH ĐỊNH', 320, 152);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTarpTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = (y / 32) % 3 === 0 ? '#ea580c' : (y / 32) % 3 === 1 ? '#1d4ed8' : '#e2e8f0';
    ctx.fillRect(0, y, 256, 32);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRedBrickWallTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5c4b44';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 20) {
    const off = ((y / 20) % 2) * 20;
    for (let x = -20; x < 256; x += 40) {
      const s = 0.85 + Math.random() * 0.28;
      ctx.fillStyle = `rgb(${Math.floor(165 * s)}, ${Math.floor(72 * s)}, ${Math.floor(48 * s)})`;
      ctx.fillRect(x + off + 2, y + 2, 36, 16);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Floating name label sprite above named characters (Tài, Ba, Mẹ, Anh Hai, Bà Bé, Ông Khương)
export function createNameTagSprite(name, bgColor = 'rgba(15, 23, 42, 0.78)', textColor = '#fde68a') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(18, 10, 220, 44, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.font = 'bold 28px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, 128, 33);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.35, 0.34, 1);
  return sprite;
}

export class VillageWorld {
  constructor(scene) {
    this.scene = scene;
    this.colliders = [];
    this.villagers = [];
    this.benches = [];
    this.bigScreenMesh = null;
    this.bigScreenLight = null;
    this.roofTex = createRoofTexture();
    this.bonfireLight = null;
    this.bonfireFlames = [];
    this.npcFireworkSpot = new THREE.Vector3(0, 0.05, -75);
    this.bonfireSpot = new THREE.Vector3(0, 0.05, 54);

    this._buildTerrainAndMountain();
    this._buildConcreteLaneAndCanal();

    // === DÃY BÊN TRÁI (West, x = -9.2, theo đúng thứ tự từ -Z đến +Z) ===
    // Thêm nhiều nhà NPC nối dài ra sau Trà Xinh Store & nhà xe ba gác!
    const backColorsW = [0xfef3c7, 0xe0f2fe, 0xfce7f3, 0xdcfce7, 0xfde68a];
    [-33, -43, -53, -63, -72].forEach((z, i) => {
      this._buildNeighborHouse(-9.2, z, Math.PI / 2, backColorsW[i % backColorsW.length]);
    });
    this._buildThreeWheelerHouse(-23.5); // 1. Nhà có xe ba gác
    this._buildTraXinhStore(-14.5);      // 2. TRÀ XINH Store
    this._buildIronGateHouse(-7.2);      // 3. Nhà cửa sắt nhỏ
    this._buildUserTwoBayHouse(0.0);     // 4. NHÀ BẠN (2 gian liền vách)
    this._buildCatKinhKhuong(15.2);      // 5. Nhà Cắt Kính Khương
    this._buildNeighborHouse(-9.2, 24.5, Math.PI / 2, 0xfef3c7); // 6a. Nhà hàng xóm 1
    this._buildNeighborHouse(-9.2, 32.8, Math.PI / 2, 0xdcfce7); // 6b. Nhà hàng xóm 2
    this._buildNhaSachGiaoHong(42.0);    // 7. Nhà Sách Giao Hồng (ngay đầu Ngã Ba!)

    // === DÃY ĐỐI DIỆN (East, dọc theo con mương nước, kéo dài ra sau luôn!) ===
    const backColorsE = [0xfde68a, 0xdcfce7, 0xe0e7ff, 0xfef3c7, 0xf1f5f9, 0xfce7f3];
    [-22, -32, -42, -52, -62, -72].forEach((z, i) => {
      this._buildNeighborHouse(10.8, z, -Math.PI / 2, backColorsE[i % backColorsE.length]);
    });
    this._buildCanalSideHousesAndTarp(); // Nhà xây sát/trên mương + bạt xanh cam
    this._buildSmallBrickGrocery(11.5);  // Quán Tạp Hóa nhỏ gạch đỏ cửa xanh
    this._buildHoaBinhKindergarten(23.0);// Trường Mầm Non Hoà Bình
    this._buildNeighborHouse(10.8, 35.0, -Math.PI / 2, 0xe0e7ff);

    // === NGÃ BA (sau Nhà Sách Giao Hồng) + ĐỐNG LỬA GIỮA NGÃ BA ===
    this._buildNgaBaAndBonfire();

    // === ĐƯỜNG XÓM, CỘT ĐIỆN, GHẾ ĐÁ, CÂY XANH & ĐÔNG ĐẢO HÀNG XÓM ===
    this._buildPowerPolesAndWires();
    this._buildRoadsidePropsAndTrees();
    this._buildVillagers();
  }

  _addCollider(cx, cz, w, d) {
    this.colliders.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
    });
  }

  _buildTerrainAndMountain() {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(280, 280),
      new THREE.MeshStandardMaterial({ map: createGrassTexture(), roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.name = 'ground';
    this.scene.add(ground);

    // Distant mountain peaks down the end of the lane (Photo 3 & 6)
    const mtMat = new THREE.MeshStandardMaterial({ color: 0x162436, roughness: 1.0 });
    [
      [-2, 12, -118, 34, 28],
      [28, 9, -124, 28, 20],
      [-34, 8, -120, 30, 18],
    ].forEach(([x, y, z, r, h]) => {
      const pk = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mtMat);
      pk.position.set(x, y, z);
      this.scene.add(pk);
    });
  }

  _buildConcreteLaneAndCanal() {
    // Straight Concrete Road (x: -4.2 .. +4.2, z: -90 .. +52)
    const roadTex = createConcreteRoadTexture();
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(8.4, 150),
      new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.88 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.02, -20);
    road.name = 'ground';
    this.scene.add(road);

    // West concrete apron leading into left-side houses
    const apronMat = new THREE.MeshStandardMaterial({ color: 0x8a877f, roughness: 0.92 });
    const westApron = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 140), apronMat);
    westApron.rotation.x = -Math.PI / 2;
    westApron.position.set(-5.0, 0.015, -18);
    westApron.name = 'ground';
    this.scene.add(westApron);

    // === CON MƯƠNG NƯỚC ĐỐI DIỆN (East side, x = 4.9 .. 6.9, dừng trước Ngã Ba) ===
    const canalWater = new THREE.Mesh(
      new THREE.PlaneGeometry(2.0, 134),
      new THREE.MeshStandardMaterial({ color: 0x0b2230, roughness: 0.14, metalness: 0.72 })
    );
    canalWater.rotation.x = -Math.PI / 2;
    canalWater.position.set(5.9, -0.04, -19);
    this.scene.add(canalWater);

    const bankMat = new THREE.MeshStandardMaterial({ color: 0x737373, roughness: 0.9 });
    [4.65, 7.15].forEach((bx) => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 134), bankMat);
      curb.position.set(bx, 0.08, -19);
      this.scene.add(curb);
    });

    const bridgeZs = [-62, -42, -22, -10, 1.5, 11.5, 23.0, 35.0];
    bridgeZs.forEach((bz) => {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.16, 4.2), apronMat);
      slab.position.set(5.9, 0.06, bz);
      slab.name = 'ground';
      this.scene.add(slab);
    });

    this._addCollider(6.1, -19, 1.5, 134);
  }

  // === NGÃ BA MÃNH HỔ (từ Nhà Sách Giao Hồng lên z = +54) + ĐỐNG LỬA ẤM ÁP GIỮA NGÃ BA ===
  _buildNgaBaAndBonfire() {
    // Wide concrete T-intersection crossroad (East-West road at z = 54)
    const crossRoadMat = new THREE.MeshStandardMaterial({ color: 0x8f8c84, roughness: 0.9 });
    const crossRoad = new THREE.Mesh(new THREE.PlaneGeometry(140, 11.5), crossRoadMat);
    crossRoad.rotation.x = -Math.PI / 2;
    crossRoad.position.set(0, 0.025, 54);
    crossRoad.name = 'ground';
    this.scene.add(crossRoad);

    // Houses lining the far side of the Ngã Ba (z = +65)
    [-22, -11, 0, 11, 22].forEach((hx, i) => {
      const cols = [0xfef3c7, 0xdcfce7, 0xfde68a, 0xe0f2fe, 0xfce7f3];
      this._buildNeighborHouse(hx, 65.5, Math.PI, cols[i % cols.length]);
    });

    // === ĐỐNG LỬA ĐÊM GIAO THỪA GIỮA NGÃ BA (x = 0, z = 54) ===
    const fireGroup = new THREE.Group();
    fireGroup.position.set(0, 0.04, 54);

    // Stone circle around fire
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.95 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), stoneMat);
      rock.position.set(Math.cos(a) * 1.15, 0.14, Math.sin(a) * 1.15);
      rock.scale.set(1.2, 0.7, 1.0);
      fireGroup.add(rock);
    }

    // Stacked wooden logs
    const logMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.95 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.6, 7), logMat);
      log.position.set(Math.cos(a) * 0.3, 0.42, Math.sin(a) * 0.3);
      log.rotation.z = Math.cos(a) * 0.55;
      log.rotation.x = Math.sin(a) * 0.55;
      fireGroup.add(log);
    }

    // Glowing red-orange embers base
    const embers = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.9, 0.18, 10),
      new THREE.MeshBasicMaterial({ color: 0xff4500 })
    );
    embers.position.y = 0.1;
    fireGroup.add(embers);

    // Animated layered flames
    const flameColors = [0xff5500, 0xff9900, 0xffdd33];
    for (let i = 0; i < 5; i++) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.38 - i * 0.04, 1.35 + (i % 2) * 0.4, 7),
        new THREE.MeshBasicMaterial({
          color: flameColors[i % flameColors.length],
          transparent: true,
          opacity: 0.88,
        })
      );
      cone.position.set((Math.random() - 0.5) * 0.35, 0.75, (Math.random() - 0.5) * 0.35);
      fireGroup.add(cone);
      this.bonfireFlames.push({ mesh: cone, phase: i * 1.4 });
    }

    // Warm flickering fire light illuminating the Ngã Ba & gathered NPCs!
    this.bonfireLight = new THREE.PointLight(0xff7b29, 32, 30, 1.4);
    this.bonfireLight.position.set(0, 1.6, 0);
    fireGroup.add(this.bonfireLight);

    this.scene.add(fireGroup);
    this._addCollider(0, 54, 2.2, 2.2);

    // === MÀN HÌNH LED KHỔNG LỒ XEM VIDEO BÊN TRÁI NGÃ BA (x = -23, z = 54) ===
    this._buildBigCinemaScreen(-23, 54);
  }

  _buildBigCinemaScreen(xPos, zPos) {
    const g = new THREE.Group();
    g.position.set(xPos, 0, zPos);
    g.rotation.y = Math.PI / 2; // Facing East (+X) right toward the Ngã Ba & bonfire!

    const steelMat = new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.65, roughness: 0.35 });
    const goldTrim = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.5, roughness: 0.3 });

    // Heavy steel support legs & platform base
    const stageBase = new THREE.Mesh(
      new THREE.BoxGeometry(13.2, 0.55, 2.4),
      new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.85 })
    );
    stageBase.position.y = 0.28;
    g.add(stageBase);

    [-5.6, 5.6].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.45, 9.2, 0.45), steelMat);
      pillar.position.set(px, 4.6, -0.2);
      g.add(pillar);
    });

    // Huge 12m x 6.8m LED Screen Housing
    const frame = new THREE.Mesh(new THREE.BoxGeometry(12.6, 7.3, 0.55), steelMat);
    frame.position.set(0, 5.4, 0);
    g.add(frame);

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.22, 0.65), goldTrim);
    topBar.position.set(0, 9.1, 0);
    g.add(topBar);
    const botBar = topBar.clone();
    botBar.position.y = 1.7;
    g.add(botBar);

    // Default Standby Canvas Texture for the Giant LED Screen
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 576;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 1024, 576);
    grad.addColorStop(0, '#450a0a');
    grad.addColorStop(0.5, '#991b1b');
    grad.addColorStop(1, '#7c2d12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 576);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 14;
    ctx.strokeRect(20, 20, 984, 536);

    ctx.fillStyle = '#fde047';
    ctx.textAlign = 'center';
    ctx.font = '900 62px "Segoe UI", sans-serif';
    ctx.fillText('📺 MÀN HÌNH LED NGÃ BA', 512, 185);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 38px "Segoe UI", sans-serif';
    ctx.fillText('CHÚC MỪNG NĂM MỚI • XÓM LÀNG VUI VẺ', 512, 280);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 34px "Segoe UI", sans-serif';
    ctx.fillText('👉 Lại gần bấm [E] để gắn link YouTube / Video MP4!', 512, 395);

    const standbyTex = new THREE.CanvasTexture(c);
    standbyTex.colorSpace = THREE.SRGBColorSpace;

    const screenMat = new THREE.MeshBasicMaterial({ map: standbyTex });
    this.bigScreenMesh = new THREE.Mesh(new THREE.PlaneGeometry(12.0, 6.75), screenMat);
    this.bigScreenMesh.position.set(0, 5.4, 0.3);
    this.bigScreenMesh.userData.bigScreen = true;
    g.add(this.bigScreenMesh);

    // Also tag the frame so aiming anywhere on the billboard triggers [E]
    frame.userData.bigScreen = true;

    // Cinema screen glow casting light onto the Ngã Ba!
    this.bigScreenLight = new THREE.PointLight(0xffb85c, 28, 36, 1.4);
    this.bigScreenLight.position.set(0, 5.2, 3.2);
    g.add(this.bigScreenLight);

    this.scene.add(g);
    this._addCollider(xPos, zPos, 2.8, 13.5);
  }

  // Update the 3D Giant Screen surface with a YouTube thumbnail or live MP4 VideoTexture!
  setBigScreenVideoTexture(texture) {
    if (!this.bigScreenMesh) return;
    this.bigScreenMesh.material.map = texture;
    this.bigScreenMesh.material.needsUpdate = true;
  }

  setBigScreenYouTubePoster(videoId, labelText = 'ĐANG PHÁT VIDEO YOUTUBE') {
    if (!this.bigScreenMesh) return;
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 576;
    const ctx = c.getContext('2d');
    const drawOverlay = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.fillRect(0, 460, 1024, 116);
      ctx.fillStyle = '#fde047';
      ctx.textAlign = 'center';
      ctx.font = 'bold 34px "Segoe UI", sans-serif';
      ctx.fillText(`▶ ${labelText} — Bấm [E] để xem toàn màn hình / đổi link`, 512, 530);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      this.setBigScreenVideoTexture(tex);
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.drawImage(img, 0, 0, 1024, 576);
      drawOverlay();
    };
    img.onerror = () => {
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(0, 0, 1024, 576);
      drawOverlay();
    };
    img.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  }

  // 1. NHÀ CÓ XE BA GÁC (z = -23.5)
  _buildThreeWheelerHouse(zPos) {
    this._buildNeighborHouse(-9.2, zPos, Math.PI / 2, 0xdbeafe);

    // Iconic Blue 3-Wheeler (Xe ba gác thùng xanh) parked right out front!
    const truck = new THREE.Group();
    truck.position.set(-3.3, 0, zPos + 0.8);
    truck.rotation.y = 0.08;

    const blueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45, metalness: 0.35 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x6b8e78, roughness: 0.7 });

    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.95, 2.2), blueMat);
    bed.position.set(0, 0.95, -0.5);
    truck.add(bed);
    const front = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 1.0), blueMat);
    front.position.set(0, 0.72, 1.15);
    truck.add(front);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 1.45), canopyMat);
    canopy.position.set(0, 1.92, 0.95);
    truck.add(canopy);

    const wGeo = new THREE.TorusGeometry(0.32, 0.09, 8, 14);
    [
      [0, 0.38, 1.65],
      [-0.74, 0.38, -0.75],
      [0.74, 0.38, -0.75],
    ].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(wGeo, wheelMat);
      w.rotation.y = Math.PI / 2;
      w.position.set(wx, wy, wz);
      truck.add(w);
    });

    this.scene.add(truck);
    this._addCollider(-3.3, zPos + 0.8, 1.8, 3.4);
  }

  // 2. TRÀ XINH STORE (z = -14.5)
  _buildTraXinhStore(zPos) {
    const g = new THREE.Group();
    g.position.set(-9.2, 0, zPos);
    g.rotation.y = Math.PI / 2;

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 3.8, 7.2),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 })
    );
    body.position.y = 1.9;
    g.add(body);

    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(8.4, 0.12, 2.4),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.6, metalness: 0.3 })
    );
    awning.position.set(0, 3.55, 4.7);
    awning.rotation.x = 0.12;
    g.add(awning);

    const signTex = createSignTexture(
      'TRÀ XINH Store',
      'ĐỒ HOT TREND NỮ • CHO THUÊ ĐẦM • NGÃ BA MÃNH HỔ - TUY PHƯỚC',
      '#f8fafc', '#4d5d2b', '#94a3b8', 768, 192
    );
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(7.6, 1.75),
      new THREE.MeshStandardMaterial({ map: signTex, emissive: 0x333328, emissiveIntensity: 0.45 })
    );
    sign.position.set(0, 3.15, 5.85);
    g.add(sign);

    const shopGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 2.5),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.7 })
    );
    shopGlow.position.set(0, 1.35, 3.63);
    g.add(shopGlow);

    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
    for (let fx = -3.8; fx <= 3.8; fx += 0.28) {
      if (fx > -2.5 && fx < -0.5) continue;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.3, 0.05), darkMetal);
      bar.position.set(fx, 0.65, 5.75);
      g.add(bar);
    }

    // Satellite dish & bonsai pot & stacked black iron chairs (Photo 3 & 4!)
    const dish = new THREE.Mesh(
      new THREE.SphereGeometry(0.52, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45),
      new THREE.MeshStandardMaterial({ color: 0x573b2c, side: THREE.DoubleSide })
    );
    dish.position.set(3.4, 4.3, 5.4);
    dish.rotation.x = 0.9;
    g.add(dish);

    this._addPottedPlant(g, 2.0, 0, 6.2, 0.78, 0x2e6f34);
    this._addTetCucPot(g, -2.8, 0, 6.1, 0.95);
    const stack = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.45, 0.9), darkMetal);
    stack.position.set(3.6, 0.72, 6.1);
    g.add(stack);

    this.scene.add(g);
    this._addCollider(-9.2, zPos, 11.4, 8.2);
  }

  // 3. NHÀ CỬA SẮT NHỎ (nằm ngay giữa Trà Xinh Store và Nhà Bạn — Photo 3!)
  _buildIronGateHouse(zPos) {
    const g = new THREE.Group();
    g.position.set(-9.2, 0, zPos);
    g.rotation.y = Math.PI / 2;

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 3.5, 7.2),
      new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.85 })
    );
    body.position.y = 1.75;
    g.add(body);

    // Corrugated porch awning
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(5.8, 0.12, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.65 })
    );
    awning.position.set(0, 3.25, 4.6);
    awning.rotation.x = 0.14;
    g.add(awning);

    // Brown folding iron gate + blue hanging tarp/curtain inside
    const gate = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 2.7),
      new THREE.MeshStandardMaterial({ map: createAccordionGateTexture('#7c5338', '#452b1b'), roughness: 0.55 })
    );
    gate.position.set(0, 1.4, 3.64);
    g.add(gate);

    const blueCurtain = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 1.4, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.8 })
    );
    blueCurtain.position.set(-1.6, 2.0, 4.2);
    g.add(blueCurtain);

    this._addTetCucPot(g, 2.0, 0, 5.4, 0.9);

    this.scene.add(g);
    this._addCollider(-9.2, zPos, 11.0, 5.6);
  }

  // 4. NHÀ CỦA BẠN — 2 GIAN LIỀN NHAU! (Photo 1!)
  // Gian 1 (z = zPos): CÓ LẦU 2 TẦNG, đá đen, cổng sắt trắng đầu vàng, 2 cột xanh ngọc
  // Gian 2 (z = zPos + 6.4): KHÔNG CÓ LẦU (1 tầng liền vách), mái tam giác đá xám viền đỏ, mái tôn xanh, mành tre!
  _buildUserTwoBayHouse(zPos) {
    // --- GIAN 1: CÓ LẦU 2 TẦNG + CỔNG TRẮNG ---
    const h = new THREE.Group();
    h.position.set(-9.2, 0, zPos);
    h.rotation.y = Math.PI / 2;

    const w = 6.8;
    const d = 7.5;
    const blackGranite = new THREE.MeshStandardMaterial({ color: 0x161b1c, roughness: 0.25, metalness: 0.35 });
    const upperWallMat = new THREE.MeshStandardMaterial({ color: 0xdbe3ea, roughness: 0.8 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.7, roughness: 0.3 });
    const roofMat = new THREE.MeshStandardMaterial({ map: this.roofTex, roughness: 0.72 });
    const jadeMat = new THREE.MeshStandardMaterial({ map: createJadeMarbleTexture(), roughness: 0.25, metalness: 0.15 });
    const balconyTileMat = new THREE.MeshStandardMaterial({ map: createBalconyTileTexture(), roughness: 0.75 });
    const winGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfff3c4, emissive: 0xffc864, emissiveIntensity: 1.15, roughness: 0.2,
    });

    const gf = new THREE.Mesh(new THREE.BoxGeometry(w, 3.6, d), blackGranite);
    gf.position.y = 1.8;
    h.add(gf);

    const gateMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 3.05),
      new THREE.MeshStandardMaterial({ map: createAccordionGateTexture('#9ca39a', '#525750'), roughness: 0.5 })
    );
    gateMesh.position.set(0, 1.55, d / 2 + 0.04);
    h.add(gateMesh);

    const balconyFloor = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.28, 1.8), whiteMat);
    balconyFloor.position.set(0, 3.65, d / 2 + 0.85);
    h.add(balconyFloor);

    const porchLight = new THREE.PointLight(0xffe0a3, 15, 20, 1.6);
    porchLight.position.set(0, 3.2, d / 2 + 1.2);
    h.add(porchLight);

    const uf = new THREE.Mesh(new THREE.BoxGeometry(w, 3.8, d), upperWallMat);
    uf.position.y = 5.65;
    h.add(uf);

    const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 1.05, 0.22), balconyTileMat);
    parapet.position.set(0, 4.3, d / 2 + 1.65);
    h.add(parapet);

    // 2 Jade-Green Marbled Columns
    [-2.7, -0.4].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.23, 2.8, 14), jadeMat);
      col.position.set(cx, 6.1, d / 2 + 1.45);
      h.add(col);
      const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffc864, emissiveIntensity: 1.5 })
      );
      lamp.position.set(cx, 6.65, d / 2 + 1.72);
      h.add(lamp);
    });

    const roofPeakL = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.6, 4), roofMat);
    roofPeakL.rotation.y = Math.PI / 4;
    roofPeakL.position.set(-1.55, 8.35, d / 2 + 0.7);
    h.add(roofPeakL);

    const mainRoof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.35, d + 2.2), roofMat);
    mainRoof.position.set(0, 7.75, 0.4);
    mainRoof.rotation.x = 0.08;
    h.add(mainRoof);

    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.0, 0.14), whiteMat);
    winFrame.position.set(1.55, 5.9, d / 2 + 0.05);
    h.add(winFrame);
    const winGlass = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.7, 0.16), winGlowMat);
    winGlass.position.set(1.55, 5.9, d / 2 + 0.06);
    h.add(winGlass);

    const balDoor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, 0.14), winGlowMat);
    balDoor.position.set(-1.55, 5.5, d / 2 + 0.05);
    h.add(balDoor);

    // White Picket Iron Fence with Gold Tips & Gold Emblem
    const fenceZ = d / 2 + 2.05;
    const barGeo = new THREE.BoxGeometry(0.08, 1.45, 0.06);
    const tipGeo = new THREE.ConeGeometry(0.055, 0.16, 4);
    for (let fx = -3.3; fx <= 3.3; fx += 0.24) {
      const bar = new THREE.Mesh(barGeo, whiteMat);
      bar.position.set(fx, 0.74, fenceZ);
      h.add(bar);
      const tip = new THREE.Mesh(tipGeo, goldMat);
      tip.position.set(fx, 1.54, fenceZ);
      h.add(tip);
    }
    [0.32, 1.28].forEach((ry) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.07, 0.07), whiteMat);
      rail.position.set(0, ry, fenceZ);
      h.add(rail);
    });
    const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.85, 0.1), goldMat);
    emblem.position.set(-1.1, 0.85, fenceZ + 0.02);
    h.add(emblem);

    // --- GIAN 2 (LIỀN VÁCH BÊN PHẢI): KHÔNG CÓ LẦU, MÁI TAM GIÁC ĐÁ XÁM + MÁI TÔN XANH + MÀNH TRE! ---
    const bay2 = new THREE.Group();
    bay2.position.set(6.2, 0, 0); // Right beside Gian 1 (along +Z in world space!)

    const b2Body = new THREE.Mesh(
      new THREE.BoxGeometry(5.8, 3.4, d),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 })
    );
    b2Body.position.y = 1.7;
    bay2.add(b2Body);

    // Gray-stone tiled triangular gable roof with red trim (exact match to Photo 1!)
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-2.7, 0);
    gableShape.lineTo(2.7, 0);
    gableShape.lineTo(0, 2.2);
    gableShape.closePath();
    const stoneGable = new THREE.Mesh(
      new THREE.ExtrudeGeometry(gableShape, { depth: 0.35, bevelEnabled: false }),
      new THREE.MeshStandardMaterial({ map: createStoneGableTexture(), roughness: 0.78 })
    );
    stoneGable.position.set(0, 3.4, d / 2 - 0.1);
    bay2.add(stoneGable);

    // Corrugated green-blue awning
    const b2Awning = new THREE.Mesh(
      new THREE.BoxGeometry(6.0, 0.14, 2.3),
      new THREE.MeshStandardMaterial({ color: 0x4d8b84, roughness: 0.55 })
    );
    b2Awning.position.set(0, 3.35, d / 2 + 1.1);
    b2Awning.rotation.x = 0.12;
    bay2.add(b2Awning);

    // Rolled-down Bamboo Sunblind (Mành tre!)
    const blind = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 2.35, 0.06),
      new THREE.MeshStandardMaterial({ color: 0xb08d67, roughness: 0.92 })
    );
    blind.position.set(-0.2, 2.0, d / 2 + 1.9);
    bay2.add(blind);

    h.add(bay2);

    // 2 CHẬU MAI VÀNG RỰC RỠ ngay trước cửa nhà Tài!
    this._addMaiVangPot(h, -2.6, 0, fenceZ + 0.55, 1.35);
    this._addMaiVangPot(h, 3.1, 0, fenceZ + 0.55, 1.48);

    this.scene.add(h);
    this._addCollider(-9.2, zPos + 3.0, d + 4.4, 13.0);
  }

  // 5. NHÀ CẮT KÍNH KHƯƠNG (z = +15.2 — Photo 2!)
  _buildCatKinhKhuong(zPos) {
    const g = new THREE.Group();
    g.position.set(-9.2, 0, zPos);
    g.rotation.y = Math.PI / 2;

    const wallMat = new THREE.MeshStandardMaterial({ color: 0xcbe8d6, roughness: 0.85 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(9.0, 3.6, 7.2), wallMat);
    body.position.y = 1.8;
    g.add(body);

    // Left red-tiled roof + right mint-green parapet with white breeze blocks
    const leftRoof = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.25, 6.8),
      new THREE.MeshStandardMaterial({ map: this.roofTex, roughness: 0.75 })
    );
    leftRoof.position.set(-2.2, 4.15, 0);
    leftRoof.rotation.x = 0.28;
    g.add(leftRoof);

    const rightParapet = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 1.4, 0.4),
      new THREE.MeshStandardMaterial({ color: 0xe2f3ea, roughness: 0.8 })
    );
    rightParapet.position.set(2.2, 4.3, 3.4);
    g.add(rightParapet);

    // Long corrugated green porch awning
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 0.12, 2.6),
      new THREE.MeshStandardMaterial({ color: 0x6b8e78, roughness: 0.6 })
    );
    awning.position.set(0, 3.25, 4.8);
    awning.rotation.x = 0.14;
    g.add(awning);

    // Signboard: "CẮT KÍNH KHƯƠNG"
    const signTex = createSignTexture('CẮT KÍNH KHƯƠNG', 'ĐT: 056.877149 • DĐ: 0986.721406', '#e7e2d3', '#991b1b', '#78350f', 512, 160);
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 1.2),
      new THREE.MeshStandardMaterial({ map: signTex, emissive: 0x292524, emissiveIntensity: 0.4 })
    );
    sign.position.set(-2.3, 2.65, 5.75);
    g.add(sign);

    // Brown accordion gate on left
    const gate = new THREE.Mesh(
      new THREE.PlaneGeometry(3.7, 2.4),
      new THREE.MeshStandardMaterial({ map: createAccordionGateTexture('#7c5338', '#452b1b'), roughness: 0.6 })
    );
    gate.position.set(-2.4, 1.2, 5.7);
    g.add(gate);

    // Parked Blue Bicycle with basket out front (Photo 2!)
    this._addBicycle(g, -2.5, 0, 6.45, 0x2563eb);
    this._addTetCucPot(g, 2.9, 0, 6.1, 0.95);

    this.scene.add(g);
    this._addCollider(-9.2, zPos, 11.4, 9.2);
  }

  // 7. NHÀ SÁCH GIAO HỒNG (z = +42.0 — Photo 5!)
  _buildNhaSachGiaoHong(zPos) {
    const g = new THREE.Group();
    g.position.set(-9.2, 0, zPos);
    g.rotation.y = Math.PI / 2;

    const orangeWall = new THREE.MeshStandardMaterial({ color: 0xc26d3a, roughness: 0.85 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(9.4, 4.4, 7.5), orangeWall);
    body.position.y = 2.2;
    g.add(body);

    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 0.16, 2.6),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.65 })
    );
    awning.position.set(0, 3.8, 4.9);
    awning.rotation.x = 0.14;
    g.add(awning);

    // Main Signboard: "NHÀ SÁCH GIAO HỒNG"
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(8.2, 1.95),
      new THREE.MeshStandardMaterial({ map: createBookstoreSignTexture(), emissive: 0x222633, emissiveIntensity: 0.45 })
    );
    sign.position.set(-0.3, 2.85, 5.8);
    g.add(sign);

    // Blue vertical side sign "NHÀ SÁCH GIAO HỒNG"
    const sideSignTex = createSignTexture('NHÀ SÁCH', 'GIAO HỒNG', '#1d4ed8', '#ffffff', '#93c5fd', 256, 320);
    const sideSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 2.0, 1.5),
      new THREE.MeshStandardMaterial({ map: sideSignTex, emissive: 0x1e3a8a, emissiveIntensity: 0.4 })
    );
    sideSign.position.set(4.5, 3.0, 5.8);
    g.add(sideSign);

    // Warm glowing bookstore interior
    const interior = new THREE.Mesh(
      new THREE.PlaneGeometry(5.0, 2.6),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.8 })
    );
    interior.position.set(-1.0, 1.35, 3.78);
    g.add(interior);

    // Two terracotta-red brick gate pillars + lush overhanging green tree (Photo 5!)
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0xb44c2e, roughness: 0.78 });
    [-3.6, 0.6].forEach((px) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.9, 0.45), pillarMat);
      p.position.set(px, 0.95, 5.9);
      g.add(p);
    });

    const treeCrown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(2.3, 1),
      new THREE.MeshStandardMaterial({ color: 0x2b6e28, roughness: 0.85 })
    );
    treeCrown.position.set(1.2, 3.6, 6.2);
    g.add(treeCrown);

    this._addTetCucPot(g, -3.6, 0, 6.4, 1.0);

    this.scene.add(g);
    this._addCollider(-9.2, zPos, 11.8, 9.6);
  }

  // === ĐỐI DIỆN: NHÀ XÂY SÁT/TRÊN MƯƠNG + BẠT XANH-CAM ===
  _buildCanalSideHousesAndTarp() {
    // House opposite your house with blue-orange tarp stretched over the canal!
    const g = new THREE.Group();
    g.position.set(10.6, 0, 1.5);
    g.rotation.y = -Math.PI / 2;

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(8.6, 3.8, 6.8),
      new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.88 })
    );
    body.position.y = 1.9;
    g.add(body);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 0.22, 7.4),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7 })
    );
    roof.position.y = 3.9;
    roof.rotation.x = 0.08;
    g.add(roof);

    // Blue-and-orange striped tarp stretched out toward the mương!
    const tarp = new THREE.Mesh(
      new THREE.PlaneGeometry(5.0, 3.4),
      new THREE.MeshStandardMaterial({ map: createTarpTexture(), side: THREE.DoubleSide, roughness: 0.7 })
    );
    tarp.position.set(0, 2.25, 4.6);
    tarp.rotation.x = -Math.PI / 2.5;
    g.add(tarp);

    this.scene.add(g);
    this._addCollider(10.6, 1.5, 7.6, 8.8);

    // Another canal-side house further north
    this._buildNeighborHouse(10.8, -10.5, -Math.PI / 2, 0xf1f5f9);
  }

  // === ĐỐI DIỆN: QUÁN TẠP HÓA NHỎ GẠCH ĐỎ CỬA XANH (Photo 7!) ===
  _buildSmallBrickGrocery(zPos) {
    const g = new THREE.Group();
    g.position.set(9.4, 0, zPos);
    g.rotation.y = -Math.PI / 2;

    const brickMat = new THREE.MeshStandardMaterial({ map: createRedBrickWallTexture(), roughness: 0.92 });
    const shop = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.65, 3.8), brickMat);
    shop.position.y = 1.32;
    g.add(shop);

    // Sloped corrugated roof
    const sRoof = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 0.14, 4.5),
      new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.75 })
    );
    sRoof.position.set(0, 2.74, 0.15);
    sRoof.rotation.x = 0.1;
    g.add(sRoof);

    // Warm lit grocery interior + colorful hanging snack bags!
    const inside = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, 2.1),
      new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: 0xffb347, emissiveIntensity: 0.95 })
    );
    inside.position.set(0, 1.1, 1.92);
    g.add(inside);

    // Green double wooden doors slightly opened outward
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x6b9e78, roughness: 0.8 });
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.15, 0.08), doorMat);
    doorL.position.set(-1.35, 1.1, 2.02);
    doorL.rotation.y = -0.25;
    g.add(doorL);
    const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.15, 0.08), doorMat);
    doorR.position.set(1.35, 1.1, 2.02);
    doorR.rotation.y = 0.25;
    g.add(doorR);

    this.scene.add(g);
    this._addCollider(9.4, zPos, 4.4, 4.4);
  }

  // === ĐỐI DIỆN: MẦM NON HOÀ BÌNH (Lớp MNĐL Hoà Bình) ===
  _buildHoaBinhKindergarten(zPos) {
    const g = new THREE.Group();
    g.position.set(10.8, 0, zPos);
    g.rotation.y = -Math.PI / 2;

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 4.2, 6.8),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.82 })
    );
    body.position.y = 2.1;
    g.add(body);

    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(9.4, 0.14, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.55 })
    );
    awning.position.set(0, 3.4, 4.4);
    awning.rotation.x = 0.12;
    g.add(awning);

    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(8.6, 2.1),
      new THREE.MeshStandardMaterial({
        map: createKindergartenSignTexture(),
        emissive: 0x1e3a5f,
        emissiveIntensity: 0.45,
      })
    );
    sign.position.set(0, 2.75, 5.45);
    g.add(sign);

    const blueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.5 });
    const flagMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x450a0a, side: THREE.DoubleSide });
    for (let fx = -4.2; fx <= 4.2; fx += 0.25) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.65, 0.05), blueMat);
      bar.position.set(fx, 0.82, 5.4);
      g.add(bar);
    }
    for (let fx = -3.8; fx <= 3.8; fx += 0.72) {
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.36), flagMat);
      flag.position.set(fx, 1.5, 5.48);
      g.add(flag);
    }

    const flowerCols = [0xef4444, 0xf8fafc, 0xf472b6, 0xfacc15];
    for (let i = 0; i < 6; i++) {
      this._addPottedPlant(g, -2.0 + i * 0.9, 0, 5.85, 0.42, flowerCols[i % flowerCols.length]);
    }

    this.scene.add(g);
    this._addCollider(10.8, zPos, 10.6, 9.4);
  }

  _buildNeighborHouse(x, z, rotY, wallColor) {
    const h = new THREE.Group();
    h.position.set(x, 0, z);
    h.rotation.y = rotY;

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(7.8, 3.8, 6.8),
      new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.88 })
    );
    body.position.y = 1.9;
    h.add(body);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(5.6, 2.1, 4),
      new THREE.MeshStandardMaterial({ map: this.roofTex, roughness: 0.78 })
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 4.85;
    h.add(roof);

    const win = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 1.3, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: 0xffb347, emissiveIntensity: 1.05 })
    );
    win.position.set(0, 2.0, 3.44);
    h.add(win);

    // Mỗi nhà 1 chậu hoa cúc mâm xôi vàng rực trước cửa!
    this._addTetCucPot(h, 2.2, 0, 4.35, 0.92);

    this.scene.add(h);
    this._addCollider(x, z, 8.0, 8.2);
  }

  _addBicycle(parent, x, y, z, colorHex) {
    const b = new THREE.Group();
    b.position.set(x, y, z);
    b.rotation.y = 0.55;
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
    const frameMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.4, metalness: 0.3 });
    [-0.5, 0.5].forEach((wz) => {
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 6, 14), wheelMat);
      w.rotation.y = Math.PI / 2;
      w.position.set(0, 0.32, wz);
      b.add(w);
    });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 1.0), frameMat);
    bar.position.set(0, 0.56, 0);
    b.add(bar);
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.28), wheelMat);
    basket.position.set(0, 0.78, 0.55);
    b.add(basket);
    parent.add(b);
  }

  _addPottedPlant(parent, x, y, z, scale = 0.8, leafColor = 0x2d6a32) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32 * scale, 0.24 * scale, 0.45 * scale, 8),
      new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.8 })
    );
    pot.position.y = 0.22 * scale;
    g.add(pot);
    const foliage = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.58 * scale, 1),
      new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.85 })
    );
    foliage.position.y = 0.92 * scale;
    g.add(foliage);
    parent.add(g);
  }

  // Chậu Cúc Mâm Xôi Vàng Tết (mỗi nhà 1 chậu!)
  _addTetCucPot(parent, x, y, z, scale = 0.95) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38 * scale, 0.28 * scale, 0.44 * scale, 8),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 })
    );
    pot.position.y = 0.22 * scale;
    g.add(pot);

    const leaves = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5 * scale, 0.38 * scale, 0.18 * scale, 9),
      new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 })
    );
    leaves.position.y = 0.48 * scale;
    g.add(leaves);

    const cucDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.52 * scale, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62),
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xca8a04,
        emissiveIntensity: 0.55,
        roughness: 0.6,
      })
    );
    cucDome.position.y = 0.54 * scale;
    g.add(cucDome);
    parent.add(g);
  }

  // Chậu Mai Vàng Rực Rỡ trước nhà Tài!
  _addMaiVangPot(parent, x, y, z, scale = 1.35) {
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45 * scale, 0.34 * scale, 0.52 * scale, 8),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55 })
    );
    pot.position.y = 0.26 * scale;
    g.add(pot);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06 * scale, 0.11 * scale, 1.3 * scale, 7),
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 })
    );
    trunk.position.y = 0.98 * scale;
    trunk.rotation.z = 0.08;
    g.add(trunk);

    const blossomMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.85,
      roughness: 0.45,
    });
    const puffs = [
      [0, 1.68, 0, 0.55],
      [0.42, 1.45, 0.22, 0.42],
      [-0.4, 1.5, -0.18, 0.44],
      [0.18, 2.02, -0.14, 0.38],
      [-0.2, 1.88, 0.25, 0.36],
      [0.32, 1.25, -0.28, 0.32],
    ];
    puffs.forEach(([ox, oy, oz, r]) => {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), blossomMat);
      m.position.set(ox * scale, oy * scale, oz * scale);
      g.add(m);
    });

    parent.add(g);
  }

  _buildPowerPolesAndWires() {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.88 });
    const wireMat = new THREE.LineBasicMaterial({ color: 0x111827 });
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfffbeb, emissive: 0xffd166, emissiveIntensity: 3.4,
    });

    // Soft glowing streetlamp halo texture
    const hc = document.createElement('canvas');
    hc.width = 128;
    hc.height = 128;
    const hctx = hc.getContext('2d');
    const grad = hctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255, 240, 185, 0.95)');
    grad.addColorStop(0.35, 'rgba(255, 195, 95, 0.45)');
    grad.addColorStop(1, 'rgba(255, 180, 70, 0)');
    hctx.fillStyle = grad;
    hctx.fillRect(0, 0, 128, 128);
    const haloTex = new THREE.CanvasTexture(hc);
    const haloMat = new THREE.SpriteMaterial({ map: haloTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });

    const poleZs = [-70, -50, -30, -11, 6, 24, 42];
    const wirePoints = [[], [], []];

    poleZs.forEach((pz, idx) => {
      const px = -4.55;
      const pole = new THREE.Mesh(new THREE.BoxGeometry(0.24, 7.6, 0.24), poleMat);
      pole.position.set(px, 3.8, pz);
      this.scene.add(pole);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.1), poleMat);
      arm.position.set(px + 0.5, 6.8, pz);
      this.scene.add(arm);

      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), bulbMat);
      bulb.position.set(px + 1.1, 6.65, pz);
      this.scene.add(bulb);

      const halo = new THREE.Sprite(haloMat);
      halo.position.set(px + 1.1, 6.65, pz);
      halo.scale.set(3.2, 3.2, 1);
      this.scene.add(halo);

      // Brighter warm village streetlights illuminating the concrete lane!
      if (idx >= 1 && idx <= 5) {
        const light = new THREE.PointLight(0xffcb74, 34, 42, 1.35);
        light.position.set(px + 1.2, 6.3, pz);
        this.scene.add(light);
      }

      wirePoints[0].push(new THREE.Vector3(px, 7.3, pz));
      wirePoints[1].push(new THREE.Vector3(px, 6.9, pz));
      wirePoints[2].push(new THREE.Vector3(px, 6.5, pz));
    });

    wirePoints.forEach((pts) => {
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat);
      this.scene.add(line);
    });
  }

  _buildRoadsidePropsAndTrees() {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b321d, roughness: 0.95 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x1f4d28, roughness: 0.88 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xb0b5bc, roughness: 0.85 });

    // Big lush overhanging shade trees along the canal (Photo 6!)
    [
      [5.4, -3.5, 3.5],
      [5.6, 5.8, 3.7],
      [5.5, -16.5, 3.4],
      [5.6, 16.5, 3.2],
      [5.6, 30.0, 3.4],
    ].forEach(([tx, tz, r]) => {
      const t = new THREE.Group();
      t.position.set(tx, 0, tz);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 4.0, 7), trunkMat);
      trunk.position.y = 2.0;
      t.add(trunk);
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leafMat);
      crown.position.set(-0.9, 5.2, 0);
      t.add(crown);
      this.scene.add(t);
    });

    // Concrete Stone Benches (Ghế đá tương tác — ngồi ngắm pháo hoa được!)
    [-2.5, 5.2, 17.5, -18.0].forEach((bz) => {
      const bench = new THREE.Group();
      bench.position.set(4.15, 0, bz);
      bench.rotation.y = -Math.PI / 2;
      const benchInfo = {
        seatPos: new THREE.Vector3(3.95, 1.16, bz),
        lookYaw: Math.PI / 2, // Facing West across the road toward your house & fireworks!
      };

      const bw = bz === -2.5 ? 1.9 : 1.5; // Extra wide bench for Bà Bé & Ông Khương sitting together!
      const seat = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.1, 0.48), stoneMat);
      seat.position.y = 0.45;
      bench.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.5, 0.08), stoneMat);
      back.position.set(0, 0.72, -0.2);
      bench.add(back);
      [-bw * 0.36, bw * 0.36].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.42), stoneMat);
        leg.position.set(lx, 0.22, 0);
        bench.add(leg);
      });

      bench.traverse((child) => {
        if (child.isMesh) child.userData.bench = benchInfo;
      });
      this.scene.add(bench);
      this.benches.push(bench);
    });

    // Green wheeled trash bin along roadside
    const bin = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.92, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 })
    );
    bin.position.set(-4.2, 0.46, -10.2);
    this.scene.add(bin);
  }

  _buildVillagers() {
    // 1. Hàng xóm đứng rải rác dọc 2 bên đường (từ đoạn sau Trà Xinh kéo dài tới Nhà Sách Giao Hồng!)
    const spots = [
      [-4.2, 2.2, 0xdc2626],
      [-4.3, -11.0, 0xfacc15],
      [3.7, -4.5, 0x2563eb],
      [3.7, 7.5, 0xec4899],
      [-4.2, 13.0, 0x16a34a],
      [3.8, 13.2, 0xf59e0b],
      [3.8, 21.5, 0x8b5cf6],
      [-4.2, 39.0, 0xef4444],
      // Đông đảo NPC đoạn sau Trà Xinh Store (2 bên đường)
      [-4.2, -26.0, 0xf97316],
      [3.8, -28.0, 0x06b6d4],
      [-4.3, -36.5, 0xef4444],
      [-3.8, -38.0, 0xfacc15],
      [3.7, -44.0, 0x22c55e],
      [-4.2, -49.0, 0xa855f7],
      [3.8, -55.0, 0xec4899],
      [-4.1, -61.0, 0x3b82f6],
      [3.8, -64.0, 0xf59e0b],
    ];

    // 2. Nhóm NPC tụ tập đốt pháo hoa ở cuối đường (quanh x = 0, z = -75)
    const fwColors = [0xdc2626, 0xfacc15, 0x2563eb, 0x16a34a, 0xec4899, 0xf97316];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      spots.push([Math.cos(a) * 3.1, -75 + Math.sin(a) * 2.8, fwColors[i], 0, -75]);
    }

    // 3. Nhóm NPC tụ tập đốt lửa giữa Ngã Ba (quanh đống lửa x = 0, z = 54)
    const bfColors = [0xef4444, 0xf59e0b, 0x10b981, 0x3b82f6, 0xa855f7, 0xf43f5e, 0xeab308];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      spots.push([Math.cos(a) * 2.85, 54 + Math.sin(a) * 2.85, bfColors[i], 0, 54]);
    }

    // 4. Gia đình Tài: Ba, Mẹ, Anh Hai di chuyển quanh nhà Tài với tạo hình riêng cực đẹp!
    const familyWalkers = [
      {
        name: 'Ba', x: -3.5, zMin: -2.8, zMax: 8.8, z: 0.5, dir: 1, speed: 0.95,
        profile: {
          shirtColor: 0x1e3a8a, pantsColor: 0x1e293b, shoeColor: 0x292524,
          hairColor: 0x27272a, hairStyle: 'shortPart', outfitStyle: 'polo', hasGlasses: true,
        },
      },
      {
        name: 'Mẹ', x: -4.1, zMin: -2.2, zMax: 8.2, z: 5.5, dir: -1, speed: 0.85,
        profile: {
          shirtColor: 0xdc2626, pantsColor: 0xf8fafc, shoeColor: 0xfef3c7,
          hairColor: 0x18181b, hairStyle: 'bun', outfitStyle: 'aodai', accentColor: 0xfacc15, isFemale: true, scale: 0.96,
        },
      },
      {
        name: 'Anh Hai', x: -2.9, zMin: -3.2, zMax: 9.5, z: 3.0, dir: 1, speed: 1.15,
        profile: {
          shirtColor: 0x059669, pantsColor: 0x1f2937, shoeColor: 0xf8fafc,
          hairColor: 0x18181b, hairStyle: 'undercut', outfitStyle: 'jacket', scale: 1.03,
        },
      },
    ];

    // 5. Bà Bé & Ông Khương ngồi cạnh nhau trên CÙNG 1 ghế đá đối diện nhà Tài!
    const seatedElders = [
      {
        name: 'Bà Bé', x: 4.02, z: -2.86,
        profile: {
          shirtColor: 0x7e22ce, pantsColor: 0x1e1b4b, shoeColor: 0x44403c,
          hairColor: 0xe5e7eb, hairStyle: 'bun', outfitStyle: 'cardigan', accentColor: 0xfef08a,
          isFemale: true, isElder: true, scale: 0.93,
        },
      },
      {
        name: 'Ông Khương', x: 4.02, z: -2.14,
        profile: {
          shirtColor: 0x0f766e, pantsColor: 0x57534e, shoeColor: 0x292524,
          hairColor: 0xd1d5db, hairStyle: 'shortPart', outfitStyle: 'cardigan', accentColor: 0xd6d3d1,
          isElder: true, hasGlasses: true, scale: 0.96,
        },
      },
    ];

    const hairStylesM = ['undercut', 'shortPart', 'cap'];
    const hairStylesF = ['longStraight', 'bob', 'bun'];
    const outfitsM = ['jacket', 'polo', 'hoodie', 'cardigan'];
    const outfitsF = ['aodai', 'cardigan', 'hoodie'];
    const pantsPool = [0x1e293b, 0x1e3a5f, 0x374151, 0x44403c, 0xf8fafc];
    const skinPool = [0xf2c6a0, 0xe8b48a, 0xf5d0b0];
    const hairColors = [0x18181b, 0x271c19, 0x3b2820, 0x1f2937];

    const spawnNpcMesh = (vx, vz, shirtColor, lookX, lookZ, extra = {}, idxSeed = 0) => {
      let profile = extra.profile;
      if (!profile) {
        const isFemale = idxSeed % 2 === 1;
        const outfitStyle = isFemale
          ? outfitsF[idxSeed % outfitsF.length]
          : outfitsM[idxSeed % outfitsM.length];
        profile = {
          shirtColor,
          pantsColor: outfitStyle === 'aodai' ? 0xf8fafc : pantsPool[idxSeed % pantsPool.length],
          shoeColor: idxSeed % 3 === 0 ? 0xf8fafc : 0x27272a,
          skinColor: skinPool[idxSeed % skinPool.length],
          hairColor: hairColors[idxSeed % hairColors.length],
          hairStyle: isFemale ? hairStylesF[idxSeed % hairStylesF.length] : hairStylesM[idxSeed % hairStylesM.length],
          outfitStyle,
          accentColor: idxSeed % 2 === 0 ? 0xfacc15 : 0xef4444,
          isFemale,
          hasGlasses: idxSeed % 6 === 0,
          scale: isFemale ? 0.95 : 0.98 + (idxSeed % 3) * 0.03,
        };
      }

      const charObj = createCharacterMesh(profile);
      const g = charObj.group;
      const { armL, armR, legL, legR } = charObj;

      g.position.set(vx, 0, vz);
      const tx = lookX !== undefined ? lookX : 0;
      const tz = lookZ !== undefined ? lookZ : vz;
      g.rotation.y = Math.atan2(tx - vx, tz - vz);

      if (extra.isSeated) {
        g.position.y = -0.32;
        legL.rotation.x = -Math.PI / 2.2;
        legR.rotation.x = -Math.PI / 2.2;
        armL.rotation.x = -0.45;
        armR.rotation.x = -0.45;
      }

      if (extra.name) {
        const tag = createNameTagSprite(extra.name);
        tag.position.set(0, 2.22, 0);
        g.add(tag);
      }

      this.scene.add(g);
      this.villagers.push({
        group: g,
        armL,
        armR,
        legL,
        legR,
        cheerTimer: 0,
        danceStyle: Math.floor(Math.random() * 3),
        phase: Math.random() * Math.PI * 2,
        ...extra,
      });
    };

    spots.forEach(([vx, vz, shirtColor, lookX, lookZ], idx) => {
      const isBonfireNpc = lookZ === 54;
      spawnNpcMesh(vx, vz, shirtColor, lookX, lookZ, { isBonfireNpc }, idx);
    });

    familyWalkers.forEach((w) => {
      spawnNpcMesh(w.x, w.z, w.profile.shirtColor, w.x, w.z + w.dir * 4, {
        name: w.name,
        profile: w.profile,
        isWalker: true,
        walkDir: w.dir,
        walkSpeed: w.speed,
        zMin: w.zMin,
        zMax: w.zMax,
        pauseTimer: 0,
      });
    });

    seatedElders.forEach((e) => {
      spawnNpcMesh(e.x, e.z, e.profile.shirtColor, 0, e.z, {
        name: e.name,
        profile: e.profile,
        isSeated: true,
      });
    });
  }

  cheerAt(worldPos) {
    for (const v of this.villagers) {
      v.cheerTimer = 1.4 + Math.random() * 1.1;
      if (!v.isSeated) {
        v.group.rotation.y = Math.atan2(worldPos.x - v.group.position.x, worldPos.z - v.group.position.z);
        v.group.rotation.x = 0;
      }
    }
  }

  resolveCollision(pos, radius = 0.55) {
    // Allow wider X exploration when at the Ngã Ba (z > 47)
    const maxX = pos.z > 47 ? 42 : 18;
    pos.x = Math.max(-maxX, Math.min(maxX, pos.x));
    pos.z = Math.max(-84, Math.min(60, pos.z));

    for (const c of this.colliders) {
      const closestX = Math.max(c.minX, Math.min(pos.x, c.maxX));
      const closestZ = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < radius * radius) {
        const dist = Math.sqrt(distSq) || 0.001;
        const push = radius - dist;
        pos.x += (dx / dist) * push;
        pos.z += (dz / dist) * push;
      }
    }
  }

  update(dt, elapsed) {
    // Flickering bonfire flames & warm light at the Ngã Ba!
    if (this.bonfireLight) {
      this.bonfireLight.intensity = 28 + Math.sin(elapsed * 16) * 5 + Math.cos(elapsed * 27) * 4;
    }
    for (const f of this.bonfireFlames) {
      const s = 0.85 + Math.sin(elapsed * 14 + f.phase) * 0.25;
      f.mesh.scale.set(0.9 + Math.cos(elapsed * 11 + f.phase) * 0.14, s, 0.9);
    }

    for (const v of this.villagers) {
      if (v.isSeated) {
        // Bà Bé & Ông Khương stay comfortably seated on the stone benches, waving gently when fireworks burst!
        v.group.position.y = -0.32;
        v.legL.rotation.x = -Math.PI / 2.2;
        v.legR.rotation.x = -Math.PI / 2.2;
        if (v.cheerTimer > 0) {
          v.cheerTimer -= dt;
          const wave = Math.sin(elapsed * 10 + v.phase) * 0.3;
          v.armL.rotation.z = -2.2 + wave;
          v.armR.rotation.z = 2.2 - wave;
          v.armL.rotation.x = -0.3;
          v.armR.rotation.x = -0.3;
        } else {
          v.armL.rotation.z = THREE.MathUtils.lerp(v.armL.rotation.z, 0.12, dt * 6);
          v.armR.rotation.z = THREE.MathUtils.lerp(v.armR.rotation.z, -0.12, dt * 6);
          v.armL.rotation.x = THREE.MathUtils.lerp(v.armL.rotation.x, -0.45, dt * 6);
          v.armR.rotation.x = THREE.MathUtils.lerp(v.armR.rotation.x, -0.45, dt * 6);
        }
        continue;
      }

      if (v.cheerTimer > 0) {
        v.cheerTimer -= dt;
        // Varied fun dance moves when cheering or dancing!
        if (v.danceStyle === 0) {
          v.group.position.y = Math.abs(Math.sin(elapsed * 10 + v.phase)) * 0.3;
          const wave = Math.PI - 0.3 + Math.sin(elapsed * 14 + v.phase) * 0.28;
          v.armL.rotation.z = -wave;
          v.armR.rotation.z = wave;
          v.group.rotation.z = Math.sin(elapsed * 7 + v.phase) * 0.08;
        } else if (v.danceStyle === 1) {
          // Groovy side-to-side hip sway + arms pumping
          v.group.position.y = Math.abs(Math.sin(elapsed * 8 + v.phase)) * 0.18;
          v.group.rotation.z = Math.sin(elapsed * 8 + v.phase) * 0.16;
          v.armL.rotation.z = -2.2 + Math.sin(elapsed * 8 + v.phase) * 0.6;
          v.armR.rotation.z = 2.2 + Math.sin(elapsed * 8 + v.phase) * 0.6;
        } else {
          // Disco alternating hands up & hop!
          v.group.position.y = Math.abs(Math.sin(elapsed * 11 + v.phase)) * 0.22;
          v.armL.rotation.z = Math.sin(elapsed * 10 + v.phase) > 0 ? -2.8 : -0.4;
          v.armR.rotation.z = Math.sin(elapsed * 10 + v.phase) > 0 ? 0.4 : 2.8;
          v.group.rotation.z = 0;
        }
        v.legL.rotation.x = THREE.MathUtils.lerp(v.legL.rotation.x, 0, dt * 10);
        v.legR.rotation.x = THREE.MathUtils.lerp(v.legR.rotation.x, 0, dt * 10);
      } else if (v.isWalker) {
        // Strolling villager walking up & down the concrete village lane!
        if (v.pauseTimer > 0) {
          v.pauseTimer -= dt;
          v.legL.rotation.x = THREE.MathUtils.lerp(v.legL.rotation.x, 0, dt * 8);
          v.legR.rotation.x = THREE.MathUtils.lerp(v.legR.rotation.x, 0, dt * 8);
          v.armL.rotation.x = THREE.MathUtils.lerp(v.armL.rotation.x, 0, dt * 8);
          v.armR.rotation.x = THREE.MathUtils.lerp(v.armR.rotation.x, 0, dt * 8);
        } else {
          v.group.position.z += v.walkDir * v.walkSpeed * dt;
          if (v.group.position.z > v.zMax) {
            v.walkDir = -1;
            v.pauseTimer = 1.2 + Math.random() * 1.8;
          } else if (v.group.position.z < v.zMin) {
            v.walkDir = 1;
            v.pauseTimer = 1.2 + Math.random() * 1.8;
          }
          v.group.rotation.y = v.walkDir > 0 ? 0 : Math.PI;
          v.group.rotation.x = 0;

          const stride = Math.sin(elapsed * 6.5 + v.phase);
          v.legL.rotation.x = stride * 0.48;
          v.legR.rotation.x = -stride * 0.48;
          v.armL.rotation.x = -stride * 0.36;
          v.armR.rotation.x = stride * 0.36;
          v.armL.rotation.z = THREE.MathUtils.lerp(v.armL.rotation.z, 0.1, dt * 6);
          v.armR.rotation.z = THREE.MathUtils.lerp(v.armR.rotation.z, -0.1, dt * 6);
          v.group.position.y = Math.abs(stride) * 0.05;
          v.group.rotation.z = 0;
        }
      } else if (v.isBonfireNpc) {
        // Gentle happy rhythmic sway around the Ngã Ba bonfire!
        v.group.position.y = Math.abs(Math.sin(elapsed * 5 + v.phase)) * 0.08;
        v.group.rotation.z = Math.sin(elapsed * 4 + v.phase) * 0.06;
        v.armL.rotation.x = -0.65 + Math.sin(elapsed * 6 + v.phase) * 0.12; // Warming hands by the fire!
        v.armR.rotation.x = -0.65 - Math.sin(elapsed * 6 + v.phase) * 0.12;
        v.armL.rotation.z = 0.2;
        v.armR.rotation.z = -0.2;
      } else {
        v.group.position.y = THREE.MathUtils.lerp(v.group.position.y, 0, dt * 8);
        v.group.rotation.z = THREE.MathUtils.lerp(v.group.rotation.z, 0, dt * 8);
        v.armL.rotation.z = THREE.MathUtils.lerp(v.armL.rotation.z, 0.12, dt * 6);
        v.armR.rotation.z = THREE.MathUtils.lerp(v.armR.rotation.z, -0.12, dt * 6);
        v.armL.rotation.x = THREE.MathUtils.lerp(v.armL.rotation.x, 0, dt * 6);
        v.armR.rotation.x = THREE.MathUtils.lerp(v.armR.rotation.x, 0, dt * 6);
        v.legL.rotation.x = THREE.MathUtils.lerp(v.legL.rotation.x, 0, dt * 6);
        v.legR.rotation.x = THREE.MathUtils.lerp(v.legR.rotation.x, 0, dt * 6);
      }
    }
  }
}

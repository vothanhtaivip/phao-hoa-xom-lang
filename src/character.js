import * as THREE from 'three';

// Shared procedural face texture cache for expressive, crisp Vietnamese character faces
const faceTexCache = {};

function getFaceTexture(skinHex, isFemale = false, isElder = false) {
  const key = `${skinHex}-${isFemale ? 'f' : 'm'}-${isElder ? 'e' : 'y'}`;
  if (faceTexCache[key]) return faceTexCache[key];

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Skin base
  ctx.fillStyle = '#' + skinHex.toString(16).padStart(6, '0');
  ctx.fillRect(0, 0, 256, 256);

  // Face is mapped on the front (+Z) center of the sphere UV (around x=128, y=128)
  const cx = 128;
  const cy = 124;

  // Soft rosy cheeks
  ctx.fillStyle = isFemale ? 'rgba(244, 114, 182, 0.28)' : 'rgba(239, 120, 120, 0.16)';
  ctx.beginPath();
  ctx.ellipse(cx - 26, cy + 12, 12, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 26, cy + 12, 12, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyebrows
  ctx.strokeStyle = isElder ? '#9ca3af' : '#1f2937';
  ctx.lineWidth = isFemale ? 3.2 : 4.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 28, cy - 16);
  ctx.quadraticCurveTo(cx - 18, cy - 22, cx - 8, cy - 17);
  ctx.moveTo(cx + 8, cy - 17);
  ctx.quadraticCurveTo(cx + 18, cy - 22, cx + 28, cy - 16);
  ctx.stroke();

  // Eyes (bright dark iris + cute white highlight)
  [-18, 18].forEach((ex) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(cx + ex, cy - 2, 8.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(cx + ex, cy - 2, 4.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + ex + 1.8, cy - 3.8, 1.8, 0, Math.PI * 2);
    ctx.fill();
  });

  // Subtle nose bridge
  ctx.strokeStyle = 'rgba(120, 72, 48, 0.35)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 1);
  ctx.lineTo(cx - 2, cy + 11);
  ctx.lineTo(cx + 3, cy + 12);
  ctx.stroke();

  // Warm friendly smile
  ctx.strokeStyle = isFemale ? '#be123c' : '#7c2d12';
  ctx.lineWidth = isFemale ? 3.6 : 3.2;
  ctx.beginPath();
  ctx.arc(cx, cy + 17, 11, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  faceTexCache[key] = tex;
  return tex;
}

/**
 * Builds an expressive, stylized 3D Vietnamese character with distinct hairstyle,
 * detailed outfit (Áo Dài, Hoodie, Jacket, Polo, Cardigan), glasses, hands & shoes.
 * Returns { group, armL, armR, legL, legR, head }.
 */
export function createCharacterMesh(profile = {}) {
  const {
    shirtColor = 0xdc2626,
    pantsColor = 0x1e293b,
    shoeColor = 0xf8fafc,
    skinColor = 0xf2c6a0,
    hairColor = 0x18181b,
    hairStyle = 'undercut', // 'undercut' | 'shortPart' | 'longStraight' | 'bun' | 'bob' | 'cap'
    outfitStyle = 'polo',   // 'hoodie' | 'aodai' | 'jacket' | 'polo' | 'cardigan'
    accentColor = 0xfacc15,
    isFemale = false,
    isElder = false,
    hasGlasses = false,
    scale = 1.0,
  } = profile;

  const g = new THREE.Group();
  g.rotation.order = 'YXZ';

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.68 });
  const faceMat = new THREE.MeshStandardMaterial({
    map: getFaceTexture(skinColor, isFemale, isElder),
    roughness: 0.65,
  });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.82 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.82 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: shoeColor, roughness: 0.55 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.5 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 });

  // === LEGS (Pivoted at hip y = 0.80, includes trousers + shoes) ===
  const buildLeg = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.125, 0.80, 0);

    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.092, 0.075, 0.70, 8),
      pantsMat
    );
    upper.position.y = -0.35;
    pivot.add(upper);

    // Shoe
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, 0.24), shoeMat);
    shoe.position.set(0, -0.75, 0.045);
    pivot.add(shoe);

    return pivot;
  };
  const legL = buildLeg(-1);
  const legR = buildLeg(1);
  g.add(legL, legR);

  // Pelvis / Belt
  const hips = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.21, 0.14, 10),
    pantsMat
  );
  hips.position.y = 0.82;
  g.add(hips);

  if (outfitStyle === 'polo' || outfitStyle === 'jacket') {
    const belt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.225, 0.225, 0.055, 10),
      new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.45 })
    );
    belt.position.y = 0.86;
    g.add(belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.04), accentMat);
    buckle.position.set(0, 0.86, 0.215);
    g.add(buckle);
  }

  // === TORSO & DISTINCT VIETNAMESE OUTFITS ===
  const torsoTopR = isFemale ? 0.19 : 0.23;
  const torsoBotR = isFemale ? 0.20 : 0.21;
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(torsoTopR, torsoBotR, 0.62, 12),
    shirtMat
  );
  torso.position.y = 1.18;
  torso.scale.set(1.12, 1.0, 0.78);
  g.add(torso);

  if (outfitStyle === 'aodai') {
    // Classic Vietnamese Áo Dài Tết: high mandarin collar + front & back flowing silk panels (tà áo dài)
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.10, 10), accentMat);
    collar.position.y = 1.50;
    g.add(collar);

    const panelGeo = new THREE.BoxGeometry(0.38, 0.56, 0.03);
    const frontPanel = new THREE.Mesh(panelGeo, shirtMat);
    frontPanel.position.set(0, 0.62, 0.16);
    frontPanel.rotation.x = -0.06;
    g.add(frontPanel);

    const backPanel = new THREE.Mesh(panelGeo, shirtMat);
    backPanel.position.set(0, 0.62, -0.16);
    backPanel.rotation.x = 0.06;
    g.add(backPanel);

    // Golden Tết floral sash / trim down chest
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.48, 0.02), accentMat);
    trim.position.set(0.06, 1.18, 0.18);
    g.add(trim);
  } else if (outfitStyle === 'hoodie') {
    // Streetwear Hoodie (Tài): front kangaroo pocket, white drawstrings & hood resting behind neck!
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.05), shirtMat);
    pocket.position.set(0, 1.02, 0.185);
    g.add(pocket);

    [-0.055, 0.055].forEach((sx) => {
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 5), whiteMat);
      str.position.set(sx, 1.36, 0.18);
      g.add(str);
    });

    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), shirtMat);
    hood.position.set(0, 1.46, -0.14);
    hood.scale.set(1.2, 0.65, 0.9);
    g.add(hood);
  } else if (outfitStyle === 'jacket' || outfitStyle === 'cardigan') {
    // Open front jacket/cardigan showing inner white/cream shirt!
    const innerTee = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.04), whiteMat);
    innerTee.position.set(0, 1.18, 0.175);
    g.add(innerTee);

    if (outfitStyle === 'cardigan') {
      // Cozy buttons down cardigan
      for (let by = 1.0; by <= 1.34; by += 0.11) {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), accentMat);
        btn.position.set(0.09, by, 0.195);
        g.add(btn);
      }
    }
  } else if (outfitStyle === 'polo') {
    // Crisp collared shirt with front button placket
    const collarL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.14), whiteMat);
    collarL.position.set(-0.08, 1.48, 0.08);
    collarL.rotation.z = 0.22;
    g.add(collarL);
    const collarR = collarL.clone();
    collarR.position.x = 0.08;
    collarR.rotation.z = -0.22;
    g.add(collarR);

    for (let by = 1.15; by <= 1.38; by += 0.11) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), whiteMat);
      btn.position.set(0, by, 0.195);
      g.add(btn);
    }
  }

  // === ARMS (Pivoted at shoulder y = 1.42, sleeves + visible hands!) ===
  const buildArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * (isFemale ? 0.27 : 0.31), 1.42, 0);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.078, 8, 8), shirtMat);
    pivot.add(shoulder);

    const sleeveLen = outfitStyle === 'polo' ? 0.22 : 0.44;
    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.056, sleeveLen, 8),
      shirtMat
    );
    sleeve.position.y = -sleeveLen / 2;
    pivot.add(sleeve);

    if (outfitStyle === 'polo') {
      const forearm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.052, 0.045, 0.24, 8),
        skinMat
      );
      forearm.position.y = -0.34;
      pivot.add(forearm);
    }

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.054, 8, 8), skinMat);
    hand.position.y = -0.49;
    pivot.add(hand);

    return pivot;
  };
  const armL = buildArm(-1);
  const armR = buildArm(1);
  g.add(armL, armR);

  // === NECK, EXPRESSIVE HEAD & EARS ===
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.12, 8), skinMat);
  neck.position.y = 1.52;
  g.add(neck);

  const head = new THREE.Group();
  head.position.set(0, 1.71, 0);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.205, 16, 14), faceMat);
  // Rotate sphere so UV center (x=0.5) faces +Z directly forward!
  cranium.rotation.y = -Math.PI / 2;
  cranium.scale.set(0.95, 1.04, 0.96);
  head.add(cranium);

  // Ears
  [-0.19, 0.19].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), skinMat);
    ear.position.set(ex, -0.01, -0.01);
    head.add(ear);
  });

  // Optional Spectacles / Glasses (Ba, Ông Khương)
  if (hasGlasses) {
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.6, roughness: 0.3 });
    [-0.07, 0.07].forEach((gx) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.008, 6, 14), rimMat);
      rim.position.set(gx, 0.01, 0.195);
      head.add(rim);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.01, 0.01), rimMat);
    bridge.position.set(0, 0.015, 0.198);
    head.add(bridge);
  }

  // === 6 DISTINCT HAIRSTYLES ===
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.215, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.position.y = 0.025;
  hairCap.rotation.x = -0.12;
  head.add(hairCap);

  if (hairStyle === 'undercut') {
    // Stylish modern volume & swept front bangs (Tài, Anh Hai)
    const topVol = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), hairMat);
    topVol.position.set(0.02, 0.145, 0.05);
    topVol.scale.set(1.2, 0.62, 1.15);
    head.add(topVol);

    const bangs = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.075, 0.12), hairMat);
    bangs.position.set(0.02, 0.115, 0.14);
    bangs.rotation.z = -0.14;
    head.add(bangs);
  } else if (hairStyle === 'shortPart') {
    // Neat side-part gentleman's hair (Ba, Ông Khương)
    const sideTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.24), hairMat);
    sideTop.position.set(0, 0.16, 0.01);
    head.add(sideTop);
  } else if (hairStyle === 'bun') {
    // Classic Vietnamese bun behind head + gold hairpin (Mẹ, Bà Bé)
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 10), hairMat);
    bun.position.set(0, 0.03, -0.22);
    head.add(bun);

    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.26, 6), accentMat);
    pin.rotation.z = Math.PI / 2.6;
    pin.position.set(0, 0.05, -0.23);
    head.add(pin);
  } else if (hairStyle === 'longStraight') {
    // Long flowing hair down the back + side framing locks
    const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.56, 0.14), hairMat);
    backHair.position.set(0, -0.18, -0.15);
    head.add(backHair);
    [-0.17, 0.17].forEach((sx) => {
      const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.34, 6), hairMat);
      lock.position.set(sx, -0.08, 0.05);
      head.add(lock);
    });
  } else if (hairStyle === 'bob') {
    // Cute chin-length bob cut
    const bobBack = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.26, 12, 1, false, Math.PI * 0.25, Math.PI * 1.5), hairMat);
    bobBack.position.set(0, -0.05, -0.01);
    bobBack.rotation.y = Math.PI;
    head.add(bobBack);
  } else if (hairStyle === 'cap') {
    // Sporty baseball cap
    const capMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.65 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.222, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.48), capMat);
    dome.position.y = 0.04;
    head.add(dome);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.025, 0.2), capMat);
    visor.position.set(0, 0.06, 0.2);
    visor.rotation.x = 0.12;
    head.add(visor);
  }

  g.add(head);

  if (scale !== 1.0) {
    g.scale.setScalar(scale);
  }

  return { group: g, armL, armR, legL, legR, head };
}

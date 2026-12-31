import * as THREE from 'three';

function makePixelTexture(
  width: number,
  height: number,
  draw: (px: (x: number, y: number, w: number, h: number, color: string) => void) => void,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const px = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  };

  draw(px);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

export interface SpriteAtlasSet {
  heroBackIdle: THREE.CanvasTexture;
  heroBackWalkA: THREE.CanvasTexture;
  heroBackWalkB: THREE.CanvasTexture;
  heroFrontIdle: THREE.CanvasTexture;
  heroFrontWalkA: THREE.CanvasTexture;
  heroFrontWalkB: THREE.CanvasTexture;
  heroSideIdle: THREE.CanvasTexture;
  heroSideWalkA: THREE.CanvasTexture;
  guardFront: THREE.CanvasTexture;
  merchantSeated: THREE.CanvasTexture;
  herbalistFront: THREE.CanvasTexture;
  townspersonBack: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Draws the crimson-coated dark-haired traveler matching the reference image
 * at authentic HD-2D pixel resolution (24x36 logical pixels).
 */
function drawHeroBack(
  px: (x: number, y: number, w: number, h: number, c: string) => void,
  stride: -1 | 0 | 1,
) {
  const outline = '#120d0c';
  const hairDark = '#1c1d28';
  const hairMid = '#2c3042';
  const hairHi = '#434963';
  const ribbon = '#c7262d';
  const coatDark = '#5c1116';
  const coatMid = '#a21c24';
  const coatHi = '#d62e36';
  const belt = '#b8bec7';
  const beltDark = '#5a6069';
  const armor = '#25262e';
  const armorHi = '#4b4f5c';
  const scabbard = '#29637d';
  const scabbardHi = '#5ba1bd';
  const gold = '#e0b85a';
  const boot = '#1a1514';
  const skin = '#e8be9e';

  const bob = stride === 0 ? 0 : -1;
  const lyOff = stride === -1 ? -1 : stride === 1 ? 1 : 0;
  const ryOff = stride === 1 ? -1 : stride === -1 ? 1 : 0;

  // Outline silhouette around head & hair
  px(8, 2 + bob, 8, 12, outline);
  px(7, 4 + bob, 10, 9, outline);
  px(9, 1 + bob, 6, 2, outline);

  // Dark tied-back hair mass + blue-slate highlight
  px(9, 2 + bob, 6, 2, hairMid);
  px(8, 4 + bob, 8, 7, hairDark);
  px(9, 4 + bob, 6, 3, hairMid);
  px(10, 3 + bob, 3, 2, hairHi);
  px(8, 6 + bob, 1, 5, hairDark);
  px(15, 6 + bob, 1, 5, hairDark);

  // Crimson hair ribbon tie at nape + ponytail tail
  px(10, 8 + bob, 4, 2, ribbon);
  px(11, 9 + bob, 2, 1, '#f05259');
  // Small dark ponytail hanging straight down center
  px(10, 10 + bob, 4, 4, outline);
  px(11, 10 + bob, 2, 3, hairDark);
  px(11, 10 + bob, 1, 2, hairMid);

  // Side ears / cheek sliver
  px(7, 7 + bob, 1, 2, skin);
  px(16, 7 + bob, 1, 2, skin);

  // Shoulders & Arms outline
  px(5, 13 + bob, 14, 10, outline);
  px(4, 15 + bob, 16, 7, outline);

  // Left & Right shoulder pauldrons
  px(6, 13 + bob, 3, 3, armor);
  px(6, 13 + bob, 2, 1, armorHi);
  px(15, 13 + bob, 3, 3, armor);
  px(16, 13 + bob, 2, 1, armorHi);

  // Crimson collar & upper mantle
  px(8, 13 + bob, 8, 3, coatMid);
  px(9, 13 + bob, 6, 1, coatHi);
  px(9, 14 + bob, 6, 2, coatDark);

  // Torso Crimson Armor/Tunic back
  px(8, 15 + bob, 8, 6, coatMid);
  px(9, 16 + bob, 6, 4, coatHi);
  px(10, 16 + bob, 4, 4, coatMid);
  px(8, 15 + bob, 1, 6, coatDark);
  px(15, 15 + bob, 1, 6, coatDark);

  // Dark Sleeves & Gauntlet hands
  px(5, 16 + bob, 3, 5, armor);
  px(5, 20 + bob, 3, 2, '#5c402d');
  px(6, 22 + bob, 2, 1, skin);
  px(16, 16 + bob, 3, 5, armor);
  px(16, 20 + bob, 3, 2, '#5c402d');
  px(16, 22 + bob, 2, 1, skin);

  // Silver Belt & Clasp across lower back
  px(7, 20 + bob, 10, 2, beltDark);
  px(8, 20 + bob, 8, 1, belt);
  px(11, 20 + bob, 2, 2, gold);

  // Crimson Longcoat flaring skirt (iconic back silhouette!)
  px(6, 22 + bob, 12, 8, outline);
  px(7, 22 + bob, 10, 7, coatMid);
  px(8, 22 + bob, 3, 6, coatHi);
  px(13, 22 + bob, 3, 6, coatHi);
  px(11, 24 + bob, 2, 5, coatDark); // center split shadow
  px(7, 28 + bob, 10, 1, coatDark); // dark hem
  // Gold embroidered lower coat trim
  px(7, 27 + bob, 4, 1, gold);
  px(13, 27 + bob, 4, 1, gold);

  // Iconic Diagonal Steel-Blue Sword Scabbard on left hip!
  px(4, 22 + bob, 4, 2, outline);
  px(3, 24 + bob, 4, 3, outline);
  px(2, 27 + bob, 4, 3, outline);
  px(5, 22 + bob, 2, 2, gold);
  px(4, 24 + bob, 2, 3, scabbard);
  px(4, 24 + bob, 1, 2, scabbardHi);
  px(3, 27 + bob, 2, 2, scabbard);
  px(3, 27 + bob, 1, 1, scabbardHi);

  // Dark Boots resting cleanly at bottom edge (y = 35)
  px(7, 29 + lyOff, 4, 6, outline);
  px(8, 29 + lyOff, 2, 5, boot);
  px(8, 30 + lyOff, 1, 2, '#3a3438');

  px(13, 29 + ryOff, 4, 6, outline);
  px(14, 29 + ryOff, 2, 5, boot);
  px(14, 30 + ryOff, 1, 2, '#3a3438');
}

function drawHeroFront(
  px: (x: number, y: number, w: number, h: number, c: string) => void,
  stride: -1 | 0 | 1,
) {
  const outline = '#120d0c';
  const hairDark = '#1c1d28';
  const hairMid = '#2c3042';
  const skin = '#ecc3a2';
  const skinShade = '#cf9e7a';
  const coatDark = '#5c1116';
  const coatMid = '#a21c24';
  const coatHi = '#d62e36';
  const armor = '#2b2c35';
  const armorHi = '#555a69';
  const gold = '#e0b85a';
  const belt = '#b8bec7';
  const boot = '#1a1514';

  const bob = stride === 0 ? 0 : -1;
  const lyOff = stride === -1 ? -1 : stride === 1 ? 1 : 0;
  const ryOff = stride === 1 ? -1 : stride === -1 ? 1 : 0;

  // Hair & Face silhouette
  px(8, 2 + bob, 8, 12, outline);
  px(7, 4 + bob, 10, 8, outline);
  px(8, 3 + bob, 8, 5, hairDark);
  px(9, 3 + bob, 6, 2, hairMid);
  // Face
  px(8, 7 + bob, 8, 6, skin);
  px(8, 12 + bob, 8, 1, skinShade);
  // Front bangs
  px(8, 6 + bob, 2, 3, hairDark);
  px(14, 6 + bob, 2, 3, hairDark);
  px(11, 6 + bob, 2, 2, hairDark);
  // Expressive eyes
  px(9, 9 + bob, 2, 2, '#181415');
  px(13, 9 + bob, 2, 2, '#181415');
  px(9, 9 + bob, 1, 1, '#5c6b7a');
  px(13, 9 + bob, 1, 1, '#5c6b7a');

  // Torso & Crimson Open Longcoat over dark breastplate
  px(5, 13 + bob, 14, 10, outline);
  px(6, 13 + bob, 3, 3, armor);
  px(15, 13 + bob, 3, 3, armor);
  px(8, 13 + bob, 8, 8, coatMid);
  px(10, 14 + bob, 4, 6, armor);
  px(11, 14 + bob, 2, 4, armorHi);
  px(8, 14 + bob, 2, 6, coatHi);
  px(14, 14 + bob, 2, 6, coatHi);

  // Arms
  px(5, 16 + bob, 3, 5, armor);
  px(5, 20 + bob, 3, 2, skin);
  px(16, 16 + bob, 3, 5, armor);
  px(16, 20 + bob, 3, 2, skin);

  // Silver Belt & Gold Buckle
  px(7, 20 + bob, 10, 2, belt);
  px(11, 20 + bob, 2, 2, gold);

  // Split coat skirt revealing boots
  px(6, 22 + bob, 12, 8, outline);
  px(7, 22 + bob, 3, 7, coatMid);
  px(8, 22 + bob, 2, 6, coatHi);
  px(14, 22 + bob, 3, 7, coatMid);
  px(14, 22 + bob, 2, 6, coatHi);
  px(10, 22 + bob, 4, 7, '#211c1e');
  px(7, 27 + bob, 3, 1, gold);
  px(14, 27 + bob, 3, 1, gold);

  // Boots
  px(7, 29 + lyOff, 4, 6, outline);
  px(8, 29 + lyOff, 2, 5, boot);
  px(13, 29 + ryOff, 4, 6, outline);
  px(14, 29 + ryOff, 2, 5, boot);
  // Side scabbard glint
  px(17, 23 + bob, 2, 5, '#29637d');
}

function drawHeroSide(
  px: (x: number, y: number, w: number, h: number, c: string) => void,
  stride: -1 | 0 | 1,
) {
  const outline = '#120d0c';
  const hairDark = '#1c1d28';
  const hairMid = '#2c3042';
  const ribbon = '#c7262d';
  const skin = '#ecc3a2';
  const coatMid = '#a21c24';
  const coatHi = '#d62e36';
  const coatDark = '#5c1116';
  const armor = '#2b2c35';
  const gold = '#e0b85a';
  const scabbard = '#29637d';
  const boot = '#1a1514';

  const bob = stride === 0 ? 0 : -1;
  // Facing LEFT (-X default, mirrored cleanly in 3D via negative scale or flip!)
  px(8, 2 + bob, 9, 12, outline);
  px(9, 3 + bob, 7, 5, hairDark);
  px(10, 3 + bob, 4, 2, hairMid);
  // Face profile facing left
  px(8, 7 + bob, 6, 6, skin);
  px(9, 9 + bob, 2, 2, '#181415');
  // Ponytail trailing to the right
  px(15, 7 + bob, 2, 2, ribbon);
  px(16, 8 + bob, 4, 6, outline);
  px(16, 9 + bob, 3, 4, hairDark);

  // Torso & Flowing Crimson Coat
  px(8, 13 + bob, 9, 16, outline);
  px(9, 14 + bob, 7, 7, coatMid);
  px(10, 14 + bob, 4, 6, coatHi);
  px(9, 20 + bob, 7, 2, '#b8bec7');
  px(10, 20 + bob, 2, 2, gold);
  // Flared coat tail
  px(9, 22 + bob, 8, 6, coatMid);
  px(13, 22 + bob, 3, 6, coatDark);
  px(9, 27 + bob, 7, 1, gold);

  // Side arm
  px(10, 15 + bob, 4, 6, armor);
  px(10, 20 + bob, 3, 2, skin);

  // Diagonal Scabbard jutting back-right
  px(14, 21 + bob, 6, 3, outline);
  px(15, 22 + bob, 4, 1, scabbard);

  // Legs
  const shift = stride === 0 ? 0 : 2;
  px(9 - shift, 28, 4, 7, outline);
  px(10 - shift, 29, 2, 5, boot);
  px(13 + shift, 28, 4, 7, outline);
  px(14 + shift, 29, 2, 5, boot);
}

/** Foreground Helmeted Town Guard (kettle helm, crimson neck scarf, spear). */
function drawGuard(px: (x: number, y: number, w: number, h: number, c: string) => void) {
  const outline = '#120d0c';
  const helmDark = '#3a3f45';
  const helmMid = '#606870';
  const helmHi = '#96a0ab';
  const scarf = '#94282b';
  const armor = '#4a4640';
  const armorHi = '#736c62';
  const skin = '#deb38e';
  const wood = '#593b24';

  // Wooden spear held upright on right side
  px(19, 1, 2, 33, wood);
  px(18, 0, 4, 4, outline);
  px(19, 0, 2, 4, '#cbd5e1');

  // Iconic wide-brimmed steel kettle helm
  px(4, 5, 16, 4, outline);
  px(7, 2, 10, 5, outline);
  px(8, 3, 8, 3, helmMid);
  px(9, 3, 4, 2, helmHi);
  px(5, 6, 14, 2, helmDark);
  px(6, 6, 11, 1, helmHi);

  // Face in shadow under brim
  px(7, 8, 10, 6, outline);
  px(8, 8, 8, 5, skin);
  px(8, 8, 8, 1, '#9c7352'); // brim shadow
  px(9, 10, 2, 1, '#1c1816');
  px(13, 10, 2, 1, '#1c1816');

  // Red scarf + iron armor body
  px(6, 13, 12, 3, outline);
  px(7, 13, 10, 2, scarf);
  px(8, 14, 8, 1, '#c43b3e');

  px(5, 15, 14, 12, outline);
  px(6, 16, 12, 10, armor);
  px(8, 16, 8, 6, armorHi);
  px(7, 22, 10, 2, '#2d241f');
  px(11, 22, 2, 2, '#d4b36a');

  // Boots
  px(7, 27, 4, 8, outline);
  px(8, 28, 2, 6, '#261e1b');
  px(13, 27, 4, 8, outline);
  px(14, 28, 2, 6, '#261e1b');
}

/** Seated hooded book-stall merchant tucked beneath the green canvas awning. */
function drawMerchant(px: (x: number, y: number, w: number, h: number, c: string) => void) {
  const outline = '#120d0c';
  const cloak = '#3a3129';
  const cloakHi = '#594b3e';
  const skin = '#deb38e';
  const hood = '#2d2621';

  px(7, 4, 10, 9, outline);
  px(8, 5, 8, 7, hood);
  px(9, 8, 6, 4, skin);
  px(10, 10, 1, 1, '#1e1916');
  px(13, 10, 1, 1, '#1e1916');

  px(5, 12, 14, 14, outline);
  px(6, 13, 12, 12, cloak);
  px(8, 13, 8, 7, cloakHi);
  // Folded apron & arms
  px(9, 19, 6, 6, '#7a6852');
  px(7, 17, 2, 4, skin);
  px(15, 17, 2, 4, skin);
  // Stool legs peeking under
  px(6, 26, 3, 7, '#4a301e');
  px(15, 26, 3, 7, '#4a301e');
}

/** Emerald-hooded Apothecary Herbalist standing on the curved cottage terrace. */
function drawHerbalist(px: (x: number, y: number, w: number, h: number, c: string) => void) {
  const outline = '#120d0c';
  const greenDark = '#214d31';
  const greenMid = '#327549';
  const greenHi = '#4c9e68';
  const apron = '#dfd2b8';
  const skin = '#e8c19e';

  px(8, 2, 8, 11, outline);
  px(8, 3, 8, 5, greenMid);
  px(9, 3, 6, 2, greenHi);
  px(9, 7, 6, 5, skin);
  px(10, 9, 1, 1, '#1e1815');
  px(13, 9, 1, 1, '#1e1815');

  px(6, 12, 12, 16, outline);
  px(7, 13, 10, 14, greenMid);
  px(8, 13, 8, 3, greenHi);
  px(9, 16, 6, 10, apron);
  px(7, 25, 10, 2, greenDark);
  // Leather pouch
  px(13, 20, 3, 3, '#784824');
  // Boots
  px(8, 28, 3, 7, '#2e221b');
  px(13, 28, 3, 7, '#2e221b');
}

/** Background standing townsperson beside the upper-left market table. */
function drawTownsperson(px: (x: number, y: number, w: number, h: number, c: string) => void) {
  const outline = '#14100d';
  const hat = '#3d3328';
  const coat = '#453c30';
  const coatHi = '#615442';
  px(7, 3, 10, 4, outline);
  px(8, 2, 8, 4, hat);
  px(6, 6, 12, 2, hat);
  px(8, 8, 8, 5, '#8a6b52');
  px(6, 13, 12, 15, outline);
  px(7, 14, 10, 13, coat);
  px(9, 15, 6, 9, coatHi);
  px(8, 28, 3, 7, '#261e19');
  px(13, 28, 3, 7, '#261e19');
}

/** Generates all crisp NearestFilter HD-2D pixel-art sprite textures. */
export function buildSpriteAtlas(): SpriteAtlasSet {
  const heroBackIdle = makePixelTexture(24, 36, (px) => drawHeroBack(px, 0));
  const heroBackWalkA = makePixelTexture(24, 36, (px) => drawHeroBack(px, -1));
  const heroBackWalkB = makePixelTexture(24, 36, (px) => drawHeroBack(px, 1));
  const heroFrontIdle = makePixelTexture(24, 36, (px) => drawHeroFront(px, 0));
  const heroFrontWalkA = makePixelTexture(24, 36, (px) => drawHeroFront(px, -1));
  const heroFrontWalkB = makePixelTexture(24, 36, (px) => drawHeroFront(px, 1));
  const heroSideIdle = makePixelTexture(24, 36, (px) => drawHeroSide(px, 0));
  const heroSideWalkA = makePixelTexture(24, 36, (px) => drawHeroSide(px, -1));
  const guardFront = makePixelTexture(24, 36, drawGuard);
  const merchantSeated = makePixelTexture(24, 34, drawMerchant);
  const herbalistFront = makePixelTexture(24, 36, drawHerbalist);
  const townspersonBack = makePixelTexture(24, 36, drawTownsperson);

  return {
    heroBackIdle,
    heroBackWalkA,
    heroBackWalkB,
    heroFrontIdle,
    heroFrontWalkA,
    heroFrontWalkB,
    heroSideIdle,
    heroSideWalkA,
    guardFront,
    merchantSeated,
    herbalistFront,
    townspersonBack,
    dispose: () => {
      heroBackIdle.dispose();
      heroBackWalkA.dispose();
      heroBackWalkB.dispose();
      heroFrontIdle.dispose();
      heroFrontWalkA.dispose();
      heroFrontWalkB.dispose();
      heroSideIdle.dispose();
      heroSideWalkA.dispose();
      guardFront.dispose();
      merchantSeated.dispose();
      herbalistFront.dispose();
      townspersonBack.dispose();
    },
  };
}

let cachedSpriteAtlas: SpriteAtlasSet | null = null;

/**
 * Shared module-level cache for the HD-2D pixel-art sprite atlas so `HeroVisual`
 * and `VillageEnvironment` share a single GPU texture set instead of baking all
 * 12 canvases twice on initial load and on every act remount.
 */
export function getCachedSpriteAtlas(): SpriteAtlasSet {
  if (!cachedSpriteAtlas) {
    const built = buildSpriteAtlas();
    cachedSpriteAtlas = {
      ...built,
      dispose: () => {
        // Retained in module cache across scene remounts.
      },
    };
  }
  return cachedSpriteAtlas;
}

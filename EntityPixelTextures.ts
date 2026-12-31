import * as THREE from 'three';
import type {EnemyKind} from '../types';

type PixelFn = (x: number, y: number, w: number, h: number, color: string) => void;

function makeNearestTex(width: number, height: number, draw: (px: PixelFn) => void): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const px: PixelFn = (x, y, w, h, color) => {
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

const OUTLINE = '#120d0c';

// ---------------------------------------------------------------------------
// 1. Kitty Companions (24x24 crisp pixel art matching Hero style!)
// ---------------------------------------------------------------------------

function drawKitty(px: PixelFn, variant: 'sonshine' | 'universe', step: 0 | 1 | 2) {
  const isSun = variant === 'sonshine';
  const main = isSun ? '#f59e0b' : '#2e1d5c';
  const hi = isSun ? '#fbbf24' : '#4c3585';
  const dark = isSun ? '#b45309' : '#1b1138';
  const light = isSun ? '#fff1cc' : '#c7d2fe';
  const earIn = isSun ? '#fda4af' : '#c084fc';
  const eye = isSun ? '#4ade80' : '#38bdf8';
  const eyeHi = isSun ? '#bbf7d0' : '#e0f2fe';
  const collar = isSun ? '#15803d' : '#b91c1c';
  const charm = isSun ? '#f97316' : '#ef4444';
  const charmLeaf = '#4ade80';
  const star = '#fef08a';
  const tailShift = step === 1 ? -1 : step === 2 ? 1 : 0;
  const bob = step === 0 ? 0 : -1;
  const legL = step === 1 ? -1 : 0;
  const legR = step === 2 ? -1 : 0;

  // Swishing curved tail behind right side
  px(17 + tailShift, 10 + bob, 4, 3, OUTLINE);
  px(16 + tailShift, 12 + bob, 4, 4, OUTLINE);
  px(18 + tailShift, 11 + bob, 2, 2, isSun ? light : star);
  px(17 + tailShift, 13 + bob, 2, 3, main);
  px(17 + tailShift, 12 + bob, 1, 1, hi);

  // Head silhouette & pointy ears
  px(5, 2 + bob, 4, 5, OUTLINE);
  px(15, 2 + bob, 4, 5, OUTLINE);
  px(5, 6 + bob, 14, 8, OUTLINE);
  px(6, 5 + bob, 12, 9, OUTLINE);
  // Ears fill
  px(6, 3 + bob, 2, 3, main);
  px(7, 4 + bob, 1, 2, earIn);
  px(16, 3 + bob, 2, 3, main);
  px(16, 4 + bob, 1, 2, earIn);
  // Head fur & forehead mark
  px(6, 6 + bob, 12, 7, main);
  px(7, 6 + bob, 10, 3, hi);
  if (isSun) {
    px(10, 6 + bob, 1, 2, dark);
    px(12, 6 + bob, 1, 2, dark);
    px(13, 6 + bob, 1, 2, dark);
  } else {
    px(11, 6 + bob, 2, 2, star);
  }

  // Expressive pixel eyes & rosy nose
  px(8, 9 + bob, 2, 2, eye);
  px(8, 9 + bob, 1, 1, eyeHi);
  px(14, 9 + bob, 2, 2, eye);
  px(14, 9 + bob, 1, 1, eyeHi);
  // Whiskers / muzzle
  px(9, 11 + bob, 6, 2, light);
  px(11, 11 + bob, 2, 1, isSun ? '#fb7185' : '#f472b6');

  // Plump cozy torso silhouette
  px(6, 13 + bob, 12, 8, OUTLINE);
  px(7, 14 + bob, 10, 6, main);
  px(8, 14 + bob, 8, 2, hi);
  // Cream/starlight chest tuft
  px(9, 15 + bob, 6, 4, light);
  // Stripes (Sonshine) or starry spots (The Universe)
  if (isSun) {
    px(7, 16 + bob, 2, 1, dark);
    px(15, 16 + bob, 2, 1, dark);
    px(7, 18 + bob, 2, 1, dark);
    px(15, 18 + bob, 2, 1, dark);
  } else {
    px(7, 15 + bob, 1, 1, star);
    px(16, 17 + bob, 1, 1, star);
    px(8, 18 + bob, 1, 1, '#7dd3fc');
  }

  // Signature Collar & Charm (Pumpkin / Crimson Apple!)
  px(8, 13 + bob, 8, 2, collar);
  px(10, 14 + bob, 4, 3, OUTLINE);
  px(11, 14 + bob, 2, 2, charm);
  px(11, 13 + bob, 2, 1, charmLeaf);

  // Cute grounded little paws sitting cleanly at y = 23
  px(7, 20 + legL, 4, 4, OUTLINE);
  px(8, 20 + legL, 2, 3, light);
  px(13, 20 + legR, 4, 4, OUTLINE);
  px(14, 20 + legR, 2, 3, light);
}

// ---------------------------------------------------------------------------
// 2. Village Dog (24x22 crisp pixel pup matching Hero style!)
// ---------------------------------------------------------------------------

function drawDog(px: PixelFn, step: 0 | 1 | 2) {
  const fur = '#c98a4b';
  const hi = '#e3ad6d';
  const dark = '#8a5525';
  const belly = '#f5e1be';
  const collar = '#dc2626';
  const bob = step === 0 ? 0 : -1;
  const tailY = step === 1 ? -1 : step === 2 ? 1 : 0;
  const lOff = step === 1 ? -1 : 0;
  const rOff = step === 2 ? -1 : 0;

  // Happy wagging tail
  px(17, 7 + bob + tailY, 4, 3, OUTLINE);
  px(18, 8 + bob + tailY, 2, 2, fur);
  px(19, 8 + bob + tailY, 1, 1, belly);

  // Head + floppy ears
  px(5, 2 + bob, 4, 6, OUTLINE);
  px(14, 2 + bob, 4, 6, OUTLINE);
  px(6, 4 + bob, 11, 8, OUTLINE);
  px(7, 3 + bob, 9, 8, fur);
  px(8, 3 + bob, 7, 3, hi);
  px(6, 4 + bob, 2, 4, dark);
  px(15, 4 + bob, 2, 4, dark);

  // Eyes, snout & cute tongue
  px(8, 6 + bob, 2, 2, '#18181b');
  px(8, 6 + bob, 1, 1, '#fef3c7');
  px(13, 6 + bob, 2, 2, '#18181b');
  px(13, 6 + bob, 1, 1, '#fef3c7');
  px(9, 8 + bob, 5, 3, belly);
  px(10, 8 + bob, 3, 2, '#18181b');
  px(11, 10 + bob, 2, 2, '#fb7185');

  // Red collar + gold tag
  px(7, 11 + bob, 9, 2, collar);
  px(11, 12 + bob, 2, 2, '#fde047');

  // Body
  px(6, 12 + bob, 12, 6, OUTLINE);
  px(7, 13 + bob, 10, 4, fur);
  px(8, 13 + bob, 8, 2, hi);
  px(9, 15 + bob, 6, 2, belly);

  // 4 paws resting cleanly at y = 21
  px(6, 17 + lOff, 4, 5, OUTLINE);
  px(7, 17 + lOff, 2, 4, fur);
  px(7, 20 + lOff, 2, 1, belly);
  px(13, 17 + rOff, 4, 5, OUTLINE);
  px(14, 17 + rOff, 2, 4, fur);
  px(14, 20 + rOff, 2, 1, belly);
}

// ---------------------------------------------------------------------------
// 3. Chicken / Rooster / Chick / COLOSSUS Chicken (22x22 crisp pixel bird!)
// ---------------------------------------------------------------------------

function drawChicken(px: PixelFn, baseColor: string, step: 0 | 1 | 2) {
  const c = new THREE.Color(baseColor);
  const hi = `#${c.clone().lerp(new THREE.Color('#ffffff'), 0.35).getHexString()}`;
  const shade = `#${c.clone().lerp(new THREE.Color('#6b4f32'), 0.32).getHexString()}`;
  const bob = step === 0 ? 0 : -1;
  const lOff = step === 1 ? -1 : 0;
  const rOff = step === 2 ? -1 : 0;

  // Red comb
  px(8, 1 + bob, 5, 3, OUTLINE);
  px(9, 2 + bob, 1, 2, '#ef4444');
  px(11, 1 + bob, 1, 3, '#dc2626');
  px(13, 2 + bob, 1, 2, '#ef4444');

  // Plump feathered body silhouette
  px(6, 4 + bob, 10, 6, OUTLINE);
  px(4, 9 + bob, 14, 9, OUTLINE);
  px(5, 10 + bob, 12, 7, baseColor);
  px(7, 5 + bob, 8, 6, baseColor);
  px(8, 5 + bob, 6, 3, hi);
  px(6, 11 + bob, 10, 3, hi);
  px(5, 15 + bob, 12, 2, shade);

  // Cute wing tufts
  px(4, 11 + bob, 3, 4, shade);
  px(15, 11 + bob, 3, 4, shade);

  // Eyes, beak & wattle
  px(8, 6 + bob, 2, 2, '#18181b');
  px(8, 6 + bob, 1, 1, '#ffffff');
  px(12, 6 + bob, 2, 2, '#18181b');
  px(12, 6 + bob, 1, 1, '#ffffff');
  px(10, 8 + bob, 2, 2, '#fbbf24');
  px(10, 10 + bob, 2, 1, '#ef4444');

  // Grounded orange feet at y = 21
  px(7, 18 + lOff, 3, 4, OUTLINE);
  px(8, 18 + lOff, 1, 3, '#f97316');
  px(7, 20 + lOff, 3, 1, '#fb923c');
  px(12, 18 + rOff, 3, 4, OUTLINE);
  px(13, 18 + rOff, 1, 3, '#f97316');
  px(12, 20 + rOff, 3, 1, '#fb923c');
}

// ---------------------------------------------------------------------------
// 4. Steeds & Mini-Horses (28x28 crisp pixel mount!)
// ---------------------------------------------------------------------------

function drawHorse(
  px: PixelFn,
  coatHex: string,
  maneHex: string,
  accentHex: string,
  step: 0 | 1 | 2,
) {
  const c = new THREE.Color(coatHex);
  const hi = `#${c.clone().lerp(new THREE.Color('#ffffff'), 0.28).getHexString()}`;
  const shade = `#${c.clone().lerp(new THREE.Color('#000000'), 0.28).getHexString()}`;
  const bob = step === 0 ? 0 : -1;
  const lOff = step === 1 ? -2 : 0;
  const rOff = step === 2 ? -2 : 0;

  // Flowing tail behind body
  px(20, 11 + bob, 5, 7, OUTLINE);
  px(21, 12 + bob, 3, 5, maneHex);
  px(22, 12 + bob, 1, 4, accentHex);

  // Body barrel + saddle blanket
  px(5, 11 + bob, 17, 9, OUTLINE);
  px(6, 12 + bob, 15, 7, coatHex);
  px(7, 12 + bob, 13, 3, hi);
  px(6, 17 + bob, 15, 2, shade);
  // Saddle & accent trim
  px(10, 11 + bob, 7, 5, '#4a2610');
  px(11, 12 + bob, 5, 2, accentHex);
  px(13, 14 + bob, 1, 2, '#fde047');

  // Arched neck & expressive head (facing front-left)
  px(3, 4 + bob, 8, 10, OUTLINE);
  px(1, 7 + bob, 6, 5, OUTLINE);
  px(4, 5 + bob, 6, 8, coatHex);
  px(5, 5 + bob, 4, 4, hi);
  px(2, 8 + bob, 4, 3, coatHex);
  // Ears & flowing mane
  px(5, 2 + bob, 2, 3, OUTLINE);
  px(8, 2 + bob, 2, 3, OUTLINE);
  px(6, 3 + bob, 1, 2, coatHex);
  px(9, 3 + bob, 1, 2, coatHex);
  px(9, 4 + bob, 3, 8, maneHex);
  // Eye & bridle
  px(5, 7 + bob, 2, 2, '#18181b');
  px(5, 7 + bob, 1, 1, '#ffffff');
  px(2, 10 + bob, 4, 1, accentHex);

  // 4 grounded legs & hooves at y = 27
  px(6, 19 + lOff, 4, 9, OUTLINE);
  px(7, 19 + lOff, 2, 6, coatHex);
  px(7, 25 + lOff, 2, 2, '#1f1b18');
  px(11, 19 + rOff, 3, 8, OUTLINE);
  px(12, 19 + rOff, 1, 5, shade);
  px(12, 24 + rOff, 1, 2, '#1f1b18');
  px(16, 19 + rOff, 4, 9, OUTLINE);
  px(17, 19 + rOff, 2, 6, coatHex);
  px(17, 25 + rOff, 2, 2, '#1f1b18');
  px(20, 19 + lOff, 3, 8, OUTLINE);
  px(21, 19 + lOff, 1, 5, shade);
  px(21, 24 + lOff, 1, 2, '#1f1b18');
}

// ---------------------------------------------------------------------------
// 5. Drafted Allies in exact Hero 24x36 Pixel Art Style!
// ---------------------------------------------------------------------------

function drawAlly(
  px: PixelFn,
  variant: 'guard' | 'wanderer',
  step: 0 | 1 | 2,
) {
  const isGuard = variant === 'guard';
  const skin = isGuard ? '#f1c7a4' : '#d9a078';
  const tunic = isGuard ? '#2563eb' : '#16a34a';
  const tunicHi = isGuard ? '#60a5fa' : '#4ade80';
  const tunicDark = isGuard ? '#1e3a8a' : '#14532d';
  const trim = isGuard ? '#d62e36' : '#f5bd5c';
  const helm = isGuard ? '#64748b' : '#5c3c22';
  const helmHi = isGuard ? '#cbd5e1' : '#8f623d';
  const bob = step === 0 ? 0 : -1;
  const lyOff = step === 1 ? -1 : step === 2 ? 1 : 0;
  const ryOff = step === 2 ? -1 : step === 1 ? 1 : 0;

  // Upright sword or pickaxe on right side
  if (isGuard) {
    px(19, 4 + bob, 2, 16, OUTLINE);
    px(19, 5 + bob, 1, 12, '#e2e8f0');
    px(17, 17 + bob, 6, 2, '#f5bd5c');
  } else {
    px(19, 7 + bob, 2, 17, '#784824');
    px(16, 6 + bob, 7, 3, OUTLINE);
    px(17, 7 + bob, 5, 1, '#cbd5e1');
  }

  // Head & Helmet / Hood matching Hero proportions
  px(7, 2 + bob, 10, 11, OUTLINE);
  px(8, 3 + bob, 8, 4, helm);
  px(9, 3 + bob, 5, 2, helmHi);
  if (isGuard) {
    px(5, 6 + bob, 14, 2, helm);
    px(6, 6 + bob, 11, 1, helmHi);
  }
  px(8, 8 + bob, 8, 5, skin);
  px(9, 10 + bob, 2, 1, '#181415');
  px(13, 10 + bob, 2, 1, '#181415');

  // Scarf / collar + coat torso matching Hero silhouette
  px(5, 13 + bob, 14, 10, OUTLINE);
  px(7, 13 + bob, 10, 2, trim);
  px(7, 15 + bob, 10, 6, tunic);
  px(9, 15 + bob, 6, 4, tunicHi);
  px(7, 20 + bob, 10, 2, '#5a6069');
  px(11, 20 + bob, 2, 2, '#e0b85a');
  px(5, 16 + bob, 2, 5, tunicDark);
  px(17, 16 + bob, 2, 5, tunicDark);
  px(5, 20 + bob, 2, 2, skin);
  px(17, 20 + bob, 2, 2, skin);

  // Flared skirt hem
  px(6, 22 + bob, 12, 8, OUTLINE);
  px(7, 22 + bob, 10, 7, tunic);
  px(8, 22 + bob, 3, 6, tunicHi);
  px(13, 22 + bob, 3, 6, tunicHi);
  px(7, 27 + bob, 10, 1, '#e0b85a');

  // Boots at bottom edge (y=35)
  px(7, 29 + lyOff, 4, 6, OUTLINE);
  px(8, 29 + lyOff, 2, 5, '#1e1b18');
  px(13, 29 + ryOff, 4, 6, OUTLINE);
  px(14, 29 + ryOff, 2, 5, '#1e1b18');
}

// ---------------------------------------------------------------------------
// 6. Multi-Frame Animated Garden Gnome Enemies & Bosses (24x32 crisp pixel art!)
// ---------------------------------------------------------------------------

export type GnomeAnimFrame = 'idle' | 'walkA' | 'walkB' | 'windup' | 'dizzy';

function drawGardenGnome(px: PixelFn, kind: EnemyKind, frame: GnomeAnimFrame = 'idle') {
  const hat =
    kind === 'slime'
      ? '#dc2626'
      : kind === 'elder_bramble'
        ? '#15803d'
        : kind === 'sprite'
          ? '#f59e0b'
          : kind === 'archer'
            ? '#166534'
            : kind === 'brigand'
              ? '#b91c1c'
              : kind === 'healer'
                ? '#10b981'
                : kind === 'bomber'
                  ? '#ea580c'
                  : kind === 'shieldbearer'
                    ? '#475569'
                    : kind === 'iron_captain'
                      ? '#1e3a8a'
                      : kind === 'sentinel'
                        ? '#b45309'
                        : kind === 'ashen_warden'
                          ? '#7e22ce'
                          : '#dc2626';
  const hatHi = new THREE.Color(hat).lerp(new THREE.Color('#ffffff'), 0.28).getHexString();
  const tunic =
    kind === 'slime'
      ? '#2563eb'
      : kind === 'elder_bramble'
        ? '#166534'
        : kind === 'sprite'
          ? '#0ea5e9'
          : kind === 'archer'
            ? '#4d7c0f'
            : kind === 'brigand'
              ? '#334155'
              : kind === 'healer'
                ? '#047857'
                : kind === 'bomber'
                  ? '#9a3412'
                  : kind === 'shieldbearer'
                    ? '#1e40af'
                    : kind === 'iron_captain'
                      ? '#1d4ed8'
                      : kind === 'sentinel'
                        ? '#7c2d12'
                        : kind === 'ashen_warden'
                          ? '#581c87'
                          : '#1d4ed8';
  const tunicHi = new THREE.Color(tunic).lerp(new THREE.Color('#ffffff'), 0.25).getHexString();
  const skin = '#f7c5a8';
  const beard = kind === 'sprite' ? '#fef3c7' : '#f8fafc';
  const isBoss =
    kind === 'elder_bramble' ||
    kind === 'iron_captain' ||
    kind === 'ashen_warden' ||
    kind === 'shadowed_monolith';

  // Animated offsets per frame (jaunty hop, wind-up anticipation, dizzy hat tilt!)
  const bob = frame === 'walkA' || frame === 'walkB' ? -1 : frame === 'windup' ? -1 : 0;
  const hatShiftX = frame === 'dizzy' ? 2 : frame === 'walkA' ? -1 : frame === 'walkB' ? 1 : 0;
  const lyOff = frame === 'walkA' ? -2 : frame === 'walkB' ? 0 : 0;
  const ryOff = frame === 'walkB' ? -2 : frame === 'walkA' ? 0 : 0;
  const toolLiftY = frame === 'windup' ? -7 : frame === 'walkA' ? -1 : frame === 'walkB' ? 1 : 0;

  // Royal cape behind Emperor Gnominous & Colossus
  if (kind === 'ashen_warden' || kind === 'shadowed_monolith') {
    px(3, 16 + bob, 18, 12, OUTLINE);
    px(4, 17 + bob, 16, 10, kind === 'ashen_warden' ? '#9333ea' : '#1e40af');
  }

  // Tall iconic pointy conical hat!
  px(10 + hatShiftX, 0 + bob, 4, 3, OUTLINE);
  px(9 + hatShiftX, 3 + bob, 6, 3, OUTLINE);
  px(7 + hatShiftX, 6 + bob, 10, 4, OUTLINE);
  px(6, 9 + bob, 12, 4, OUTLINE);
  px(11 + hatShiftX, 1 + bob, 2, 2, hat);
  px(10 + hatShiftX, 3 + bob, 4, 3, hat);
  px(8 + hatShiftX, 6 + bob, 8, 3, hat);
  px(7, 9 + bob, 10, 3, hat);
  px(9 + hatShiftX, 4 + bob, 2, 5, `#${hatHi}`);
  // Fluffy brim & optional golden boss crown band
  px(6, 11 + bob, 12, 2, beard);
  if (isBoss) {
    px(7, 10 + bob, 10, 1, '#fde047');
    px(11 + hatShiftX, 0 + bob, 2, 2, '#fde047');
  }
  if (kind === 'sprite') {
    const bladeColA = frame === 'walkA' ? '#38bdf8' : '#fde047';
    const bladeColB = frame === 'walkA' ? '#fde047' : '#38bdf8';
    px(6 + hatShiftX, 1 + bob, 12, 2, bladeColA);
    px(11 + hatShiftX, 0 + bob, 2, 4, bladeColB);
  }
  if (kind === 'archer') {
    px(15 + hatShiftX, 4 + bob, 3, 5, '#fbbf24');
  }
  if (kind === 'healer') {
    // Bright mint leaf emblem on Moss Apothecary hood!
    px(10 + hatShiftX, 6 + bob, 4, 2, '#bbf7d0');
    px(11 + hatShiftX, 5 + bob, 2, 4, '#bbf7d0');
  }
  if (kind === 'bomber') {
    // Glowing golden seed-pod fuse spark atop Seedling Bomber cap!
    px(10 + hatShiftX, 0 + bob, 4, 2, '#fde047');
    px(11 + hatShiftX, 0 + bob, 2, 1, '#fef9c3');
  }
  if (kind === 'shieldbearer') {
    // Steel kettle helmet rim & gold crest on Birdbath Knight!
    px(5, 10 + bob, 14, 2, '#94a3b8');
    px(10 + hatShiftX, 2 + bob, 4, 2, '#fde047');
  }

  // Peachy round face + expressive animated eyes + big rosy nose + rosy cheeks
  px(7, 13 + bob, 10, 6, OUTLINE);
  px(8, 13 + bob, 8, 5, skin);
  if (frame === 'dizzy') {
    // Playful cartoon spiral/X dizzy eyes!
    px(9, 14 + bob, 2, 2, '#18181b');
    px(9, 14 + bob, 1, 1, '#fde047');
    px(13, 14 + bob, 2, 2, '#18181b');
    px(14, 15 + bob, 1, 1, '#fde047');
  } else if (frame === 'windup') {
    // Wide mischievous wind-up eyes + amber telegraph brow glint!
    px(8, 14 + bob, 3, 2, '#18181b');
    px(9, 14 + bob, 1, 1, '#fde047');
    px(13, 14 + bob, 3, 2, '#18181b');
    px(14, 14 + bob, 1, 1, '#fde047');
  } else {
    px(9, 14 + bob, 2, 1, '#18181b');
    px(13, 14 + bob, 2, 1, '#18181b');
  }
  px(10, 15 + bob, 4, 2, '#f472b6');
  px(8, 16 + bob, 1, 1, '#fda4af');
  px(15, 16 + bob, 1, 1, '#fda4af');

  // Fluffy white sculpted beard & mustache
  px(6, 17 + bob, 12, 5, OUTLINE);
  px(7, 17 + bob, 10, 4, beard);
  px(9, 21 + bob, 6, 3, beard);
  px(10, 24 + bob, 4, 1, beard);

  // Plump glazed-ceramic tunic belly & brass buckle belt
  px(5, 20 + bob, 14, 8, OUTLINE);
  px(6, 20 + bob, 12, 7, tunic);
  px(7, 20 + bob, 5, 6, `#${tunicHi}`);
  px(6, 23 + bob, 12, 2, '#271c15');
  px(10, 23 + bob, 4, 2, '#f5bd5c');

  // Signature weak-point cyan sigil for Grand Gnome Colossus
  if (kind === 'shadowed_monolith') {
    const sCol = frame === 'dizzy' ? '#fde047' : '#67e8f9';
    px(11, 22 + bob, 2, 3, sCol);
    px(11 + hatShiftX, 0 + bob, 2, 2, sCol);
  }

  // Animated Garden Tool raised high during `windup`!
  const ty = bob + toolLiftY;
  if (kind === 'archer') {
    px(19, Math.max(2, 16 + ty), 2, 10, '#78350f');
    px(18, Math.max(1, 15 + ty), 2, 2, frame === 'windup' ? '#38bdf8' : '#fbbf24');
    px(18, Math.max(11, 25 + ty), 2, 2, '#fbbf24');
  } else if (kind === 'healer') {
    // Glowing herbal watering-can staff!
    px(19, Math.max(2, 13 + ty), 2, 14, '#14532d');
    px(17, Math.max(1, 10 + ty), 6, 4, frame === 'windup' ? '#86efac' : '#34d399');
    px(18, Math.max(1, 11 + ty), 2, 2, '#ecfdf5');
  } else if (kind === 'bomber') {
    // Oversized glowing pumpkin seed pod ready to lob!
    px(17, Math.max(2, 14 + ty), 6, 6, OUTLINE);
    px(18, Math.max(2, 15 + ty), 4, 4, frame === 'windup' ? '#fde047' : '#f97316');
    px(19, Math.max(1, 13 + ty), 2, 2, '#4ade80');
  } else if (kind === 'shieldbearer') {
    // Big round painted ceramic birdbath shield up front + short brass mace!
    px(1, 16 + bob, 7, 11, OUTLINE);
    px(2, 17 + bob, 5, 9, '#94a3b8');
    px(3, 18 + bob, 3, 7, '#38bdf8');
    px(4, 20 + bob, 1, 3, '#e0f2fe');
    px(19, Math.max(2, 13 + ty), 2, 13, '#475569');
    px(18, Math.max(1, 10 + ty), 4, 4, frame === 'windup' ? '#fde047' : '#cbd5e1');
  } else if (kind === 'brigand' || kind === 'iron_captain') {
    px(19, Math.max(2, 11 + ty), 2, 16, isBoss ? '#f5bd5c' : '#92400e');
    px(18, Math.max(0, 8 + ty), 4, 4, frame === 'windup' ? '#fde047' : '#e2e8f0');
    px(2, 19 + bob, 4, 5, isBoss ? '#f5bd5c' : '#b45309');
  } else if (kind === 'sentinel' || kind === 'ashen_warden' || kind === 'shadowed_monolith') {
    px(19, Math.max(2, 11 + ty), 2, 16, '#92400e');
    px(
      18,
      Math.max(0, 7 + ty),
      4,
      5,
      frame === 'windup' || kind === 'ashen_warden' || kind === 'shadowed_monolith'
        ? '#fde047'
        : '#cbd5e1',
    );
  } else {
    px(19, Math.max(3, 18 + ty), 2, 8, '#78350f');
    px(18, Math.max(1, 15 + ty), 4, 4, frame === 'windup' ? '#fde047' : '#cbd5e1');
  }

  // Stubby grounded boots stepping smoothly across walkA/walkB (base y = 31)
  px(7, 28 + lyOff, 4, 4, OUTLINE);
  px(8, 28 + lyOff, 2, 3, '#3b2313');
  px(13, 28 + ryOff, 4, 4, OUTLINE);
  px(14, 28 + ryOff, 2, 3, '#3b2313');
}

/** Pixel-art soapbox racing cart with goggled gnome driver (26x24). */
function drawGnomeCart(
  px: PixelFn,
  hatColor: string,
  tunicColor: string,
  cartColor: string,
) {
  // Pointy gnome hat + goggles
  px(10, 1, 6, 4, OUTLINE);
  px(9, 4, 8, 4, OUTLINE);
  px(11, 2, 4, 2, hatColor);
  px(10, 5, 6, 3, hatColor);
  // Face + goggles + beard
  px(9, 7, 8, 6, OUTLINE);
  px(10, 8, 6, 4, '#f7c5a8');
  px(9, 8, 8, 2, '#38bdf8');
  px(12, 10, 2, 2, '#f472b6');
  px(9, 11, 8, 3, '#f8fafc');
  // Tunic shoulders
  px(8, 13, 10, 3, tunicColor);
  // Painted soapbox cart body
  px(3, 14, 20, 7, OUTLINE);
  px(4, 15, 18, 5, cartColor);
  px(6, 15, 14, 2, '#fde047'); // racing stripe!
  px(11, 16, 4, 2, '#fef9c3'); // glowing headlight
  // Chunky pixel wheels grounded at y = 23
  px(4, 19, 5, 5, OUTLINE);
  px(5, 20, 3, 3, '#334155');
  px(17, 19, 5, 5, OUTLINE);
  px(18, 20, 3, 3, '#334155');
}

// ---------------------------------------------------------------------------
// Module-level Texture Caches (Zero recreation across remounts!)
// ---------------------------------------------------------------------------

const _cache = new Map<string, THREE.CanvasTexture>();

export interface WalkSpriteTriplet {
  idle: THREE.CanvasTexture;
  walkA: THREE.CanvasTexture;
  walkB: THREE.CanvasTexture;
}

export function getKittyPixelSprites(variant: 'sonshine' | 'universe'): WalkSpriteTriplet {
  const mk = (step: 0 | 1 | 2) => {
    const k = `kitty-${variant}-${step}`;
    let t = _cache.get(k);
    if (!t) {
      t = makeNearestTex(24, 24, (px) => drawKitty(px, variant, step));
      _cache.set(k, t);
    }
    return t;
  };
  return {idle: mk(0), walkA: mk(1), walkB: mk(2)};
}

export function getDogPixelSprites(): WalkSpriteTriplet {
  const mk = (step: 0 | 1 | 2) => {
    const k = `dog-${step}`;
    let t = _cache.get(k);
    if (!t) {
      t = makeNearestTex(24, 22, (px) => drawDog(px, step));
      _cache.set(k, t);
    }
    return t;
  };
  return {idle: mk(0), walkA: mk(1), walkB: mk(2)};
}

export function getChickenPixelSprites(color: string): WalkSpriteTriplet {
  const mk = (step: 0 | 1 | 2) => {
    const k = `chicken-${color}-${step}`;
    let t = _cache.get(k);
    if (!t) {
      t = makeNearestTex(22, 22, (px) => drawChicken(px, color, step));
      _cache.set(k, t);
    }
    return t;
  };
  return {idle: mk(0), walkA: mk(1), walkB: mk(2)};
}

export function getHorsePixelSprites(
  coatColor: string,
  maneColor = '#3b1d0b',
  accentColor = '#fde047',
): WalkSpriteTriplet {
  const mk = (step: 0 | 1 | 2) => {
    const k = `horse-${coatColor}-${maneColor}-${accentColor}-${step}`;
    let t = _cache.get(k);
    if (!t) {
      t = makeNearestTex(28, 28, (px) => drawHorse(px, coatColor, maneColor, accentColor, step));
      _cache.set(k, t);
    }
    return t;
  };
  return {idle: mk(0), walkA: mk(1), walkB: mk(2)};
}

export function getAllyPixelSprites(variant: 'guard' | 'wanderer'): WalkSpriteTriplet {
  const mk = (step: 0 | 1 | 2) => {
    const k = `ally-${variant}-${step}`;
    let t = _cache.get(k);
    if (!t) {
      t = makeNearestTex(24, 36, (px) => drawAlly(px, variant, step));
      _cache.set(k, t);
    }
    return t;
  };
  return {idle: mk(0), walkA: mk(1), walkB: mk(2)};
}

export interface GnomeSpriteSet {
  idle: THREE.CanvasTexture;
  walkA: THREE.CanvasTexture;
  walkB: THREE.CanvasTexture;
  windup: THREE.CanvasTexture;
  dizzy: THREE.CanvasTexture;
}

export function getGnomePixelSpriteSet(kind: EnemyKind): GnomeSpriteSet {
  const mk = (frame: GnomeAnimFrame) => {
    const k = `gnome-${kind}-${frame}`;
    let t = _cache.get(k);
    if (!t) {
      t = makeNearestTex(24, 32, (px) => drawGardenGnome(px, kind, frame));
      _cache.set(k, t);
    }
    return t;
  };
  return {
    idle: mk('idle'),
    walkA: mk('walkA'),
    walkB: mk('walkB'),
    windup: mk('windup'),
    dizzy: mk('dizzy'),
  };
}

export function getGnomePixelSprite(kind: EnemyKind): THREE.CanvasTexture {
  return getGnomePixelSpriteSet(kind).idle;
}

// ---------------------------------------------------------------------------
// 7. Treehouse Owl ("Professor Hoot") — 24x24 crisp pixel art matching Hero!
// ---------------------------------------------------------------------------

function drawOwl(px: PixelFn, frame: 0 | 1) {
  const feather = '#8b5a34';
  const hi = '#b37a4a';
  const dark = '#5a361a';
  const belly = '#f5e4c3';
  const speckle = '#c7a476';
  const gold = '#fde047';
  const bob = frame === 1 ? -1 : 0;
  const wingSpread = frame === 1 ? 1 : 0;

  // Cute pointed feathered ear tufts
  px(5, 2 + bob, 4, 4, OUTLINE);
  px(15, 2 + bob, 4, 4, OUTLINE);
  px(6, 3 + bob, 2, 3, dark);
  px(16, 3 + bob, 2, 3, dark);

  // Round plump owl body silhouette
  px(5, 5 + bob, 14, 15, OUTLINE);
  px(4, 9 + bob, 16, 9, OUTLINE);
  px(6, 6 + bob, 12, 13, feather);
  px(7, 6 + bob, 10, 4, hi);

  // Wings (gentle flap on frame 1!)
  px(3 - wingSpread, 10 + bob - wingSpread, 4, 8, OUTLINE);
  px(17 + wingSpread, 10 + bob - wingSpread, 4, 8, OUTLINE);
  px(4 - wingSpread, 11 + bob - wingSpread, 2, 6, dark);
  px(18 + wingSpread, 11 + bob - wingSpread, 2, 6, dark);

  // Cozy cream belly with scalloped speckles
  px(8, 12 + bob, 8, 7, belly);
  px(9, 13 + bob, 2, 1, speckle);
  px(13, 13 + bob, 2, 1, speckle);
  px(11, 15 + bob, 2, 1, speckle);
  px(9, 17 + bob, 2, 1, speckle);
  px(13, 17 + bob, 2, 1, speckle);

  // Pale facial disc
  px(6, 7 + bob, 12, 5, belly);

  // Big wise amber eyes framed by golden spectacles!
  px(7, 8 + bob, 4, 4, gold);
  px(13, 8 + bob, 4, 4, gold);
  px(11, 9 + bob, 2, 1, gold); // spectacle bridge
  px(8, 9 + bob, 2, 2, '#18181b');
  px(8, 9 + bob, 1, 1, '#fef9c3');
  px(14, 9 + bob, 2, 2, '#18181b');
  px(14, 9 + bob, 1, 1, '#fef9c3');

  // Cute tiny orange beak
  px(11, 11 + bob, 2, 2, '#f97316');

  // Little graduation / scholar cap tuft!
  px(8, 3 + bob, 8, 2, '#1e3a8a');
  px(9, 2 + bob, 6, 1, '#38bdf8');
  px(16, 4 + bob, 2, 3, gold); // tiny tassel

  // Grounded cozy talons resting cleanly at y = 23
  px(8, 20, 3, 4, OUTLINE);
  px(13, 20, 3, 4, OUTLINE);
  px(9, 20, 1, 3, '#f59e0b');
  px(14, 20, 1, 3, '#f59e0b');
}

export function getOwlPixelSprites(): {idle: THREE.CanvasTexture; flap: THREE.CanvasTexture} {
  const mk = (f: 0 | 1) => {
    const k = `owl-${f}`;
    let t = _cache.get(k);
    if (!t) {
      t = makeNearestTex(24, 24, (px) => drawOwl(px, f));
      _cache.set(k, t);
    }
    return t;
  };
  return {idle: mk(0), flap: mk(1)};
}

export function getGnomeCartPixelSprite(
  hatColor: string,
  tunicColor: string,
  cartColor: string,
): THREE.CanvasTexture {
  const k = `gnomecart-${hatColor}-${tunicColor}-${cartColor}`;
  let t = _cache.get(k);
  if (!t) {
    t = makeNearestTex(26, 24, (px) => drawGnomeCart(px, hatColor, tunicColor, cartColor));
    _cache.set(k, t);
  }
  return t;
}

import type { SkinDef } from './seasonsAndSkins';
import type { WeaponType } from './types';

// Pure silhouette descriptor map so tests and UI can verify every skin has a unique shape.
export type SkinShapeKind =
  | 'head_beanie_dwarf'
  | 'head_ranger_cowl'
  | 'head_artificer_goggles'
  | 'head_santa_beard'
  | 'head_stag_antlers'
  | 'head_aurora_celestial'
  | 'body_knit_scarf'
  | 'body_scalloped_cloak'
  | 'body_glacial_icicle_cloak'
  | 'body_holiday_mantle'
  | 'armor_chainmail'
  | 'armor_dragon_scales'
  | 'armor_spiked_pauldrons'
  | 'armor_yule_plate'
  | 'armor_aurora_crystal'
  | 'sword_glacier_broadsword'
  | 'sword_ember_falchion'
  | 'sword_candy_cane_hook'
  | 'katana_crescent_moon'
  | 'katana_pine_odachi'
  | 'katana_icicle_shard'
  | 'dagger_holly_leaf'
  | 'dagger_ice_fang'
  | 'dagger_kris_bell'
  | 'axe_viking_bearded'
  | 'axe_krampus_horned'
  | 'pick_brass_drill_lantern'
  | 'pick_northstar_prism';

export const SKIN_SHAPE_MAP: Record<string, SkinShapeKind> = {
  head_slate_beanie: 'head_beanie_dwarf',
  head_pine_hood: 'head_ranger_cowl',
  head_brass_goggles: 'head_artificer_goggles',
  head_santa_major: 'head_santa_beard',
  head_antler_major: 'head_stag_antlers',
  head_aurora_major: 'head_aurora_celestial',

  body_coal_scarf: 'body_knit_scarf',
  body_berry_cloak: 'body_scalloped_cloak',
  body_glacial_cloak: 'body_glacial_icicle_cloak',
  body_holiday_coat: 'body_holiday_mantle',

  armor_cobalt_tunic: 'armor_chainmail',
  armor_spruce_coat: 'armor_dragon_scales',
  armor_crimson_vest: 'armor_spiked_pauldrons',
  armor_yule_plate: 'armor_yule_plate',
  armor_northstar_aurora: 'armor_aurora_crystal',

  sword_frost_iron: 'sword_glacier_broadsword',
  sword_ember_edge: 'sword_ember_falchion',
  sword_candycane_major: 'sword_candy_cane_hook',

  katana_midnight: 'katana_crescent_moon',
  katana_silver_pine: 'katana_pine_odachi',
  katana_icicle_major: 'katana_icicle_shard',

  dagger_holly_shiv: 'dagger_holly_leaf',
  dagger_ice_tooth: 'dagger_ice_fang',
  dagger_holly_major: 'dagger_kris_bell',

  axe_timber_cleaver: 'axe_viking_bearded',
  axe_yule_major: 'axe_krampus_horned',

  pick_brass_miner: 'pick_brass_drill_lantern',
  pick_northstar_major: 'pick_northstar_prism',
};

export function getSkinShapeKind(skinId: string): SkinShapeKind | undefined {
  return SKIN_SHAPE_MAP[skinId];
}

// ============================================================================
// BODY SKINS (Capes, Scarves, Mantles drawn behind shoulders)
// Coordinates assume player center at (0, 0), facing +1 (right), sprite ~28×28
// ============================================================================

export function drawCustomBodySkin(
  ctx: CanvasRenderingContext2D,
  skin: SkinDef,
  elapsed: number,
  yShift = 0,
): void {
  const sway = Math.sin(elapsed * 5.2) * 1.6;
  ctx.save();
  ctx.translate(0, yShift);

  switch (getSkinShapeKind(skin.id)) {
    case 'body_knit_scarf': {
      // Chunky ribbed charcoal knit scarf + fluttering twin tails
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-8, -3, 16, 5);
      ctx.fillStyle = skin.primaryColor;
      ctx.fillRect(-7, -2, 14, 3);
      ctx.fillStyle = skin.accentColor;
      for (let rx = -6; rx <= 5; rx += 3) {
        ctx.fillRect(rx, -2, 1, 3);
      }
      // Flowing scarf tails sweeping back
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-10 - sway * 0.6, -1, 5, 11);
      ctx.fillStyle = skin.primaryColor;
      ctx.fillRect(-9 - sway * 0.6, 0, 3, 9);
      ctx.fillStyle = skin.accentColor;
      ctx.fillRect(-9 - sway * 0.6, 3, 3, 1.5);
      ctx.fillRect(-9 - sway * 0.6, 7, 3, 1.5);
      // Fringe tips
      ctx.fillRect(-9.5 - sway * 0.8, 9, 1, 2.5);
      ctx.fillRect(-7.5 - sway * 0.8, 9, 1, 2.5);
      break;
    }

    case 'body_scalloped_cloak': {
      // Flowing cranberry wool cape with scalloped gold-trimmed bottom & clasp chain
      ctx.fillStyle = '#1c0f13';
      ctx.beginPath();
      ctx.moveTo(-8, -2);
      ctx.lineTo(8, -2);
      ctx.lineTo(12 + sway * 0.35, 11);
      ctx.quadraticCurveTo(6, 9, 4 + sway * 0.3, 12);
      ctx.quadraticCurveTo(0, 9.5, -4 - sway * 0.3, 12);
      ctx.quadraticCurveTo(-8, 9, -12 - sway * 0.4, 11);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = skin.primaryColor;
      ctx.beginPath();
      ctx.moveTo(-7, -1);
      ctx.lineTo(7, -1);
      ctx.lineTo(10.5 + sway * 0.35, 9.5);
      ctx.quadraticCurveTo(5, 7.8, 3.5 + sway * 0.3, 10.5);
      ctx.quadraticCurveTo(0, 8.2, -3.5 - sway * 0.3, 10.5);
      ctx.quadraticCurveTo(-7, 7.8, -10.5 - sway * 0.4, 9.5);
      ctx.closePath();
      ctx.fill();

      // Hooded fold shadow & accent trim
      ctx.fillStyle = skin.secondaryColor;
      ctx.fillRect(-9, 6, 18, 2);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-5, -2, 2, 2);
      ctx.fillRect(3, -2, 2, 2);
      ctx.fillRect(-3, -1, 6, 1);
      break;
    }

    case 'body_glacial_icicle_cloak': {
      // Jagged icicle-hemmed frost cape billowing dramatically
      ctx.fillStyle = '#082f49';
      ctx.beginPath();
      ctx.moveTo(-8, -2);
      ctx.lineTo(8, -2);
      ctx.lineTo(13 + sway * 0.6, 11);
      ctx.lineTo(8 + sway * 0.5, 8);
      ctx.lineTo(5 + sway * 0.5, 13.5);
      ctx.lineTo(1, 9);
      ctx.lineTo(-2 - sway * 0.4, 14);
      ctx.lineTo(-6 - sway * 0.4, 9);
      ctx.lineTo(-12 - sway * 0.6, 12);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = skin.primaryColor;
      ctx.beginPath();
      ctx.moveTo(-7, -1);
      ctx.lineTo(7, -1);
      ctx.lineTo(11 + sway * 0.6, 9.5);
      ctx.lineTo(7 + sway * 0.5, 7);
      ctx.lineTo(4.5 + sway * 0.5, 11.8);
      ctx.lineTo(1, 7.8);
      ctx.lineTo(-2 - sway * 0.4, 12.2);
      ctx.lineTo(-5.5 - sway * 0.4, 7.8);
      ctx.lineTo(-10.5 - sway * 0.6, 10.4);
      ctx.closePath();
      ctx.fill();

      // Frosted snow-crystal edge highlights
      ctx.fillStyle = skin.secondaryColor;
      ctx.fillRect(-8, -2, 16, 2.5);
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.78;
      ctx.fillRect(4 + sway * 0.5, 9, 1.5, 3);
      ctx.fillRect(-2.5 - sway * 0.4, 9.2, 1.5, 3);
      ctx.globalAlpha = 1;
      break;
    }

    case 'body_holiday_mantle': {
      // Plush crimson & evergreen mantle with fluffy white fur yoke and candy-cane ribbon tails
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-11, -3, 22, 13);
      ctx.fillStyle = skin.primaryColor;
      ctx.fillRect(-10, -1, 20, 10);
      // Evergreen side panels
      ctx.fillStyle = skin.secondaryColor;
      ctx.fillRect(-10, 0, 4, 8);
      ctx.fillRect(6, 0, 4, 8);
      // Fluffy white fur shoulder mantle
      ctx.fillStyle = '#f8fafc';
      for (let fx = -10; fx <= 8; fx += 3) {
        ctx.fillRect(fx, -3.5, 4, 3.5);
      }
      // Swaying gold-belled ribbon tail
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-9 - sway * 0.5, 6, 3, 6);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-9.5 - sway * 0.5, 11, 4, 3);
      break;
    }
  }

  ctx.restore();
}

// ============================================================================
// HEAD SKINS (COMPLETELY replace the player's base head, hair, face & beard!)
// Base head occupies roughly x: [-7..7], y: [-14..-1]
// ============================================================================

export function drawCustomHeadSkin(
  ctx: CanvasRenderingContext2D,
  skin: SkinDef,
  elapsed: number,
  yShift = 0,
): void {
  ctx.save();
  ctx.translate(0, yShift);

  switch (getSkinShapeKind(skin.id)) {
    case 'head_beanie_dwarf': {
      // Cozy dwarf-miner with ribbed slate beanie, chunky pom-pom, pale frosty eyes & braided beard
      // Face
      ctx.fillStyle = '#161114';
      ctx.fillRect(-6.5, -10, 13, 9);
      ctx.fillStyle = '#f1c29b';
      ctx.fillRect(-5.5, -9, 11, 5.5);
      // Eyes
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-3.5, -7, 2, 2);
      ctx.fillRect(1.5, -7, 2, 2);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(-3, -7, 1, 1);
      ctx.fillRect(2, -7, 1, 1);
      // Bushy braided charcoal beard with silver bead clasp
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-6, -5, 12, 4);
      ctx.fillRect(-4, -1.5, 8, 2.5);
      ctx.fillStyle = '#475569';
      ctx.fillRect(-5, -4, 3, 2);
      ctx.fillRect(2, -4, 3, 2);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-1.5, -1.5, 3, 2);
      // Ribbed dome beanie
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, -10, 7.5, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = skin.primaryColor;
      ctx.beginPath();
      ctx.arc(0, -10, 6.4, Math.PI, 0);
      ctx.fill();
      // Folded ribbed cuff
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-7.5, -11.5, 15, 4);
      ctx.fillStyle = skin.accentColor;
      ctx.fillRect(-6.5, -10.6, 13, 2.2);
      ctx.fillStyle = skin.secondaryColor;
      for (let x = -5; x <= 5; x += 3) {
        ctx.fillRect(x, -10.6, 1.2, 2.2);
      }
      // Pom-pom
      ctx.fillStyle = skin.accentColor;
      ctx.beginPath();
      ctx.arc(0, -17.5, 2.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'head_ranger_cowl': {
      // Pointed pinewood ranger cowl hiding face in shadow with glowing emerald eyes!
      ctx.fillStyle = '#052e16';
      ctx.beginPath();
      ctx.moveTo(-8, -1);
      ctx.lineTo(-7.5, -12);
      ctx.lineTo(-1, -18.5);
      ctx.lineTo(7, -11.5);
      ctx.lineTo(8, -1);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = skin.primaryColor;
      ctx.beginPath();
      ctx.moveTo(-6.8, -2);
      ctx.lineTo(-6.3, -11.5);
      ctx.lineTo(-1, -16.8);
      ctx.lineTo(5.8, -11);
      ctx.lineTo(6.8, -2);
      ctx.closePath();
      ctx.fill();

      // Deep shadowed hollow inside hood
      ctx.fillStyle = '#0a0f0d';
      ctx.beginPath();
      ctx.ellipse(1, -6.5, 4.8, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Glowing emerald ranger eyes
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(-1.5, -7.6, 2.2, 1.6);
      ctx.fillRect(2.2, -7.6, 2.2, 1.6);
      ctx.fillStyle = '#dcfce7';
      ctx.fillRect(-1, -7.6, 1, 0.9);
      ctx.fillRect(2.7, -7.6, 1, 0.9);
      // Leaf gold clasp at throat
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-2, -2.5, 4, 2);
      ctx.fillStyle = skin.accentColor;
      ctx.fillRect(-7, -12, 2.5, 6);
      break;
    }

    case 'head_artificer_goggles': {
      // Clockwork engineer: spiky auburn hair, leather mask scarf, oversized round brass goggles w/ cyan glass
      // Head & spiked hair
      ctx.fillStyle = '#18100c';
      ctx.fillRect(-7, -12, 14, 11);
      ctx.fillStyle = '#f1c29b';
      ctx.fillRect(-5.5, -9, 11, 7.5);
      // Spiky auburn hair crest
      ctx.fillStyle = '#9a3412';
      ctx.beginPath();
      ctx.moveTo(-7.5, -9);
      ctx.lineTo(-9, -13);
      ctx.lineTo(-5, -13);
      ctx.lineTo(-3, -17);
      ctx.lineTo(0, -13.5);
      ctx.lineTo(3.5, -17.5);
      ctx.lineTo(6, -13);
      ctx.lineTo(8.5, -11.5);
      ctx.lineTo(6.5, -8.5);
      ctx.closePath();
      ctx.fill();
      // Leather mouthguard / muffler scarf
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-5.5, -4.5, 11, 3.8);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-4.5, -3.8, 9, 2.4);
      // Brass strap + twin round oversized goggles!
      ctx.fillStyle = skin.primaryColor;
      ctx.fillRect(-7.5, -9.8, 15, 2.8);
      const drawLens = (lx: number) => {
        ctx.fillStyle = '#1c1917';
        ctx.beginPath();
        ctx.arc(lx, -8.2, 4.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = skin.accentColor;
        ctx.beginPath();
        ctx.arc(lx, -8.2, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0ea5e9';
        ctx.beginPath();
        ctx.arc(lx, -8.2, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(lx - 1.2, -9.4, 1.3, 1.3);
      };
      drawLens(-2.9);
      drawLens(3.1);
      // Bridge rivet
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-0.5, -9, 1.4, 1.4);
      break;
    }

    case 'head_santa_beard': {
      // FULL Santa Claus head: rosy cheeks, joyful twinkling eyes, huge billowing white beard + velvet flop hat!
      const pomBob = Math.sin(elapsed * 5) * 1.1;
      // Face base
      ctx.fillStyle = '#181014';
      ctx.fillRect(-6.5, -10.5, 13, 10);
      ctx.fillStyle = '#fed7aa';
      ctx.fillRect(-5.5, -9.5, 11, 6);
      // Rosy cheeks & red nose
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(-5, -6.5, 2.4, 1.6);
      ctx.fillRect(2.6, -6.5, 2.4, 1.6);
      ctx.fillStyle = '#e11d48';
      ctx.fillRect(-0.8, -6.8, 2.2, 2);
      // Twinkling eyes
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-3.4, -8.2, 1.8, 1.8);
      ctx.fillRect(1.8, -8.2, 1.8, 1.8);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-3.2, -8.2, 0.9, 0.9);
      ctx.fillRect(2, -8.2, 0.9, 0.9);
      // MASSIVE billowing white Santa beard + curled mustache
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(0, -1.5, 6.8, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(-3.5, -4, 3.8, 2.2, -0.15, 0, Math.PI * 2);
      ctx.ellipse(3.5, -4, 3.8, 2.2, 0.15, 0, Math.PI * 2);
      ctx.arc(0, -2, 5.7, 0, Math.PI);
      ctx.fill();
      ctx.fillRect(-5.5, -4.5, 11, 3.5);
      // Arched floppy Santa hat with golden band glint
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.moveTo(-8, -10.5);
      ctx.quadraticCurveTo(-2, -22, 10, -13 + pomBob);
      ctx.lineTo(8, -10.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(-7, -10.8);
      ctx.quadraticCurveTo(-2, -20.5, 8.8, -13 + pomBob);
      ctx.lineTo(7, -10.8);
      ctx.closePath();
      ctx.fill();
      // Fluffy scalloped white fur brim
      ctx.fillStyle = '#f8fafc';
      for (let bx = -8; bx <= 6; bx += 3) {
        ctx.beginPath();
        ctx.arc(bx + 1.5, -10.5, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      // Bouncing white pom-pom at hat tip
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(9.5, -12.2 + pomBob, 2.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'head_stag_antlers': {
      // Regal Frost-Stag spirit helm with porcelain mask, glowing gold eyes & tall branching golden antlers!
      // Tall branching antlers drawn behind helm top
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      const drawAntler = (dir: number) => {
        ctx.beginPath();
        ctx.moveTo(dir * 3.5, -12);
        ctx.lineTo(dir * 9.5, -18.5);
        ctx.lineTo(dir * 13, -24);
        ctx.moveTo(dir * 7, -16);
        ctx.lineTo(dir * 4, -22.5);
        ctx.moveTo(dir * 9.5, -18.5);
        ctx.lineTo(dir * 14.5, -18.5);
        ctx.stroke();
      };
      drawAntler(-1);
      drawAntler(1);

      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.4;
      drawAntler(-1);
      drawAntler(1);

      // Hanging twinkling star ornaments on antlers
      const pulse = 0.75 + Math.sin(elapsed * 6) * 0.25;
      ctx.fillStyle = '#fef08a';
      ctx.globalAlpha = pulse;
      ctx.fillRect(-13.5, -19.5, 2.4, 2.4);
      ctx.fillRect(11.1, -19.5, 2.4, 2.4);
      ctx.globalAlpha = 1;

      // Sculpted ivory/ice stag spirit mask
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.moveTo(-6.5, -12.5);
      ctx.lineTo(6.5, -12.5);
      ctx.lineTo(7, -6);
      ctx.lineTo(0, 0.5);
      ctx.lineTo(-7, -6);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.moveTo(-5.5, -11.5);
      ctx.lineTo(5.5, -11.5);
      ctx.lineTo(5.8, -6.2);
      ctx.lineTo(0, -0.8);
      ctx.lineTo(-5.8, -6.2);
      ctx.closePath();
      ctx.fill();

      // Golden forehead crown diamond
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(0, -14.5);
      ctx.lineTo(3, -10.5);
      ctx.lineTo(0, -7.8);
      ctx.lineTo(-3, -10.5);
      ctx.closePath();
      ctx.fill();

      // Piercing glowing golden slit eyes
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-4.4, -7.8, 3.2, 2.2);
      ctx.fillRect(1.2, -7.8, 3.2, 2.2);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-3.8, -7.3, 2, 1.3);
      ctx.fillRect(1.8, -7.3, 2, 1.3);
      break;
    }

    case 'head_aurora_celestial': {
      // Celestial star-mage head: glowing indigo starfield cowl, cyan rune eyes & floating double aurora halo!
      const bob = Math.sin(elapsed * 4) * 1.6;
      // Floating double aurora halo overhead
      ctx.save();
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, -19.5 + bob, 11.5, 3.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, -19.5 + bob, 8.8, 2.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-1.5, -21 + bob, 3, 3);
      ctx.restore();

      // Midnight celestial helm/hood
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, -7.8, 7.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.arc(0, -7.8, 6.4, 0, Math.PI * 2);
      ctx.fill();

      // Shimmering aurora crown crest on brow
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.moveTo(-6, -11.5);
      ctx.lineTo(-2.5, -14.5);
      ctx.lineTo(0, -12.5);
      ctx.lineTo(2.5, -14.5);
      ctx.lineTo(6, -11.5);
      ctx.closePath();
      ctx.fill();

      // Glowing starfield eyes
      ctx.fillStyle = '#67e8f9';
      ctx.beginPath();
      ctx.arc(-2.6, -7.2, 2, 0, Math.PI * 2);
      ctx.arc(2.8, -7.2, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-3.2, -7.9, 1.2, 1.2);
      ctx.fillRect(2.2, -7.9, 1.2, 1.2);
      // Crystalline cheek runes
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(-4.5, -4.4, 1.6, 2.2);
      ctx.fillRect(3.1, -4.4, 1.6, 2.2);
      break;
    }
  }

  ctx.restore();
}

// ============================================================================
// ARMOR SKINS (UNIQUE silhouettes: Chainmail, Dragon Scales, Pauldrons, Plate, Aurora Crystals!)
// Base body occupies roughly x: [-10..10], y: [-2..13]
// ============================================================================

function drawArmorArms(
  ctx: CanvasRenderingContext2D,
  sleeveColor: string,
  cuffColor: string,
  handColor: string,
  walkFrame: 0 | 1,
  trimColor?: string,
  topY = 0.2,
): void {
  const swing = walkFrame === 1 ? 1.1 : 0;
  for (const dir of [-1, 1]) {
    const sy = dir === -1 ? swing : -swing * 0.6;
    const xBase = dir < 0 ? -11.2 : 7.0;
    const yBase = topY + sy;
    // Crisp dark outline framing the entire arm + hand outside the torso/pauldrons
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(xBase - 0.5, yBase - 0.4, 5.2, 7.6);
    // Upper sleeve / forearm
    ctx.fillStyle = sleeveColor;
    ctx.fillRect(xBase + 0.2, yBase + 0.3, 3.8, 3.4);
    // Bracer / fur cuff / gauntlet band
    ctx.fillStyle = cuffColor;
    ctx.fillRect(xBase + 0.1, yBase + 2.9, 4.0, 1.7);
    if (trimColor) {
      ctx.fillStyle = trimColor;
      ctx.fillRect(xBase + 0.3, yBase + 3.1, 3.6, 0.8);
    }
    // Hand / gloved fist
    ctx.fillStyle = handColor;
    ctx.fillRect(xBase + 0.3, yBase + 4.4, 3.6, 2.3);
    // Subtle thumb / knuckle highlight
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.22;
    ctx.fillRect(dir < 0 ? xBase + 0.6 : xBase + 2.4, yBase + 4.7, 1.1, 1.1);
    ctx.globalAlpha = 1;
  }
}

export function drawCustomArmorSkin(
  ctx: CanvasRenderingContext2D,
  skin: SkinDef,
  elapsed: number,
  walkFrame: 0 | 1,
  yShift = 0,
): void {
  const stepX = walkFrame === 1 ? 1.5 : 0;
  ctx.save();
  ctx.translate(0, yShift);

  switch (getSkinShapeKind(skin.id)) {
    case 'armor_chainmail': {
      // Interlocking steel chainmail hauberk + royal blue tabard surcoat + steel gauntlets & boots
      // Chainmail sleeves & skirt underlay
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-9.5, -2, 19, 11.5);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-8.5, -1, 17, 9.5);
      // Chainmail interlocking ring texture!
      ctx.fillStyle = '#cbd5e1';
      for (let ry = -1; ry <= 7; ry += 2) {
        const offset = (Math.floor(ry / 2) % 2) * 1.5;
        for (let rx = -7.5 + offset; rx <= 7; rx += 3) {
          ctx.fillRect(rx, ry, 1.4, 1.4);
        }
      }
      // Scalloped royal-blue sleeveless surcoat tabard
      ctx.fillStyle = skin.primaryColor;
      ctx.fillRect(-4.5, -1.5, 9, 11.5);
      ctx.fillStyle = skin.accentColor;
      ctx.fillRect(-1.5, -1.5, 3, 10.5);
      // Belt + brass buckle
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-6.5, 4.5, 13, 2);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-2, 4.2, 4, 2.6);
      // Visible chainmail arms & steel gauntlets
      drawArmorArms(ctx, '#64748b', '#cbd5e1', '#f1c29b', walkFrame, '#334155', 0.4);
      // Steel greaves/boots
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-6 - stepX, 9.5, 4.5, 4.5);
      ctx.fillRect(1.5 + stepX, 9.5, 4.5, 4.5);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-5 - stepX, 10, 2.5, 2);
      ctx.fillRect(2.5 + stepX, 10, 2.5, 2);
      break;
    }

    case 'armor_dragon_scales': {
      // Overlapping emerald dragon-scale brigandine + fur collar + flared scale tassets!
      ctx.fillStyle = '#052e16';
      ctx.beginPath();
      ctx.moveTo(-9.5, -1.5);
      ctx.lineTo(9.5, -1.5);
      ctx.lineTo(10.5, 10);
      ctx.lineTo(-10.5, 10);
      ctx.closePath();
      ctx.fill();

      // Staggered overlapping dragon scales!
      for (let row = 0; row < 4; row++) {
        const sy = 0 + row * 2.4;
        const off = (row % 2) * 2;
        for (let sx = -7.5 + off; sx <= 6.5; sx += 4) {
          ctx.fillStyle = row % 2 === 0 ? skin.primaryColor : skin.secondaryColor;
          ctx.beginPath();
          ctx.arc(sx + 1, sy, 2.4, 0, Math.PI);
          ctx.fill();
          ctx.fillStyle = skin.accentColor;
          ctx.globalAlpha = 0.72;
          ctx.fillRect(sx, sy + 1, 2, 0.9);
          ctx.globalAlpha = 1;
        }
      }
      // Visible ranger arms with leather bracers & bare hands
      drawArmorArms(ctx, skin.primaryColor, '#78350f', '#f1c29b', walkFrame, '#d97706', 0.8);
      // Flared scale shoulder plates
      ctx.fillStyle = '#14532d';
      ctx.fillRect(-10.5, -2, 4.5, 4);
      ctx.fillRect(6, -2, 4.5, 4);
      // Warm rugged fur collar
      ctx.fillStyle = '#a16207';
      for (let fx = -6.5; fx <= 4.5; fx += 3) {
        ctx.fillRect(fx, -2.8, 3.4, 2.6);
      }
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(-2, -2, 4, 2);
      // Laced ranger boots
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-6 - stepX, 9.5, 4.5, 4.5);
      ctx.fillRect(1.5 + stepX, 9.5, 4.5, 4.5);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-5.5 - stepX, 10.5, 3.5, 1);
      ctx.fillRect(2 + stepX, 10.5, 3.5, 1);
      break;
    }

    case 'armor_spiked_pauldrons': {
      // Bulky riveted steel-rimmed shoulder pads + diamond-quilted crimson heavy vest!
      // Quilted crimson cuirass
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-7.5, -2, 15, 12);
      ctx.fillStyle = skin.primaryColor;
      ctx.fillRect(-6.5, -1, 13, 10);
      // Criss-cross diamond quilting lines
      ctx.strokeStyle = skin.secondaryColor;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-6, -1); ctx.lineTo(5, 8.5);
      ctx.moveTo(-1, -1); ctx.lineTo(6.5, 5.5);
      ctx.moveTo(6, -1); ctx.lineTo(-5, 8.5);
      ctx.moveTo(1, -1); ctx.lineTo(-6.5, 5.5);
      ctx.stroke();

      // Visible iron-braced forearms & hands hanging clearly below pauldrons
      drawArmorArms(ctx, '#7f1d1d', '#52525b', '#f1c29b', walkFrame, '#e2e8f0', 1.4);

      // Oversized rounded/spiked shoulder PAULDRONS with golden rivets!
      const drawPauldron = (dir: number) => {
        ctx.fillStyle = '#18181b';
        ctx.beginPath();
        ctx.ellipse(dir * 8.2, 0.2, 4.5, 4.2, dir * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#991b1b';
        ctx.beginPath();
        ctx.ellipse(dir * 8.2, 0.2, 3.5, 3.2, dir * 0.28, 0, Math.PI * 2);
        ctx.fill();
        // Steel spike finial + gold rivets
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(dir * 9.5, -2.5);
        ctx.lineTo(dir * 12.8, -5.2);
        ctx.lineTo(dir * 11, -0.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(dir * 7.6 - 0.7, -0.8, 1.5, 1.5);
      };
      drawPauldron(-1);
      drawPauldron(1);

      // Thick champion belt
      ctx.fillStyle = '#27272a';
      ctx.fillRect(-7, 5, 14, 2.5);
      ctx.fillStyle = skin.accentColor;
      ctx.fillRect(-2.5, 4.5, 5, 3.4);
      // Heavy iron boots
      ctx.fillStyle = '#27272a';
      ctx.fillRect(-6.5 - stepX, 9.5, 4.8, 4.5);
      ctx.fillRect(1.7 + stepX, 9.5, 4.8, 4.5);
      break;
    }

    case 'armor_yule_plate': {
      // Major: Yulewarden Knight Plate — huge fur-draped crimson pauldrons, gilded breastplate + star crest!
      // Flared knight skirt tassets
      ctx.fillStyle = '#450a0a';
      ctx.beginPath();
      ctx.moveTo(-7.5, -2);
      ctx.lineTo(7.5, -2);
      ctx.lineTo(9.5, 10.5);
      ctx.lineTo(-9.5, 10.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = skin.primaryColor;
      ctx.beginPath();
      ctx.moveTo(-6.5, -1);
      ctx.lineTo(6.5, -1);
      ctx.lineTo(8.2, 9.4);
      ctx.lineTo(-8.2, 9.4);
      ctx.closePath();
      ctx.fill();

      // Golden embossed center stripe & North Star chest crest
      ctx.fillStyle = skin.accentColor;
      ctx.fillRect(-1.8, -1, 3.6, 10);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(0, -0.5);
      ctx.lineTo(1.8, 2);
      ctx.lineTo(4.2, 2.5);
      ctx.lineTo(1.8, 3.5);
      ctx.lineTo(0, 6);
      ctx.lineTo(-1.8, 3.5);
      ctx.lineTo(-4.2, 2.5);
      ctx.lineTo(-1.8, 2);
      ctx.closePath();
      ctx.fill();

      // Visible crimson sleeves, fluffy white fur cuffs & gold-trimmed gauntlets
      drawArmorArms(ctx, '#991b1b', '#f8fafc', '#facc15', walkFrame, '#e2e8f0', 1.4);

      // HUGE white-fur-trimmed knight pauldrons!
      for (const dir of [-1, 1]) {
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.ellipse(dir * 8.6, 0.2, 4.8, 4.2, dir * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(dir > 0 ? 5.2 : -11.5, -3.2, 6.2, 2.6);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(dir > 0 ? 10 : -11.5, -0.5, 1.8, 3.5);
      }

      // Gold-trimmed armored greaves
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(-6.5 - stepX, 9.8, 5, 4.6);
      ctx.fillRect(1.5 + stepX, 9.8, 5, 4.6);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-6.5 - stepX, 9.8, 5, 1.3);
      ctx.fillRect(1.5 + stepX, 9.8, 5, 1.3);
      break;
    }

    case 'armor_aurora_crystal': {
      // Major: Northstar Crystal Aurora Armor — floating frost-crystal wings, spiked ice shoulders & glowing pulsing core!
      const pulse = 0.72 + Math.sin(elapsed * 5.2) * 0.28;
      // Floating translucent crystal wing-fins behind shoulders!
      ctx.save();
      ctx.globalAlpha = 0.88;
      for (const dir of [-1, 1]) {
        ctx.fillStyle = dir < 0 ? '#22d3ee' : '#a855f7';
        ctx.beginPath();
        ctx.moveTo(dir * 6, 0);
        ctx.lineTo(dir * 16.5, -6.5 + Math.sin(elapsed * 3.8) * 1.4);
        ctx.lineTo(dir * 12, 3.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Faceted crystalline chestplate cuirass
      ctx.fillStyle = '#0c4a6e';
      ctx.beginPath();
      ctx.moveTo(-8, -2);
      ctx.lineTo(8, -2);
      ctx.lineTo(6.5, 9.8);
      ctx.lineTo(0, 11.4);
      ctx.lineTo(-6.5, 9.8);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = skin.primaryColor;
      ctx.beginPath();
      ctx.moveTo(-6.8, -1);
      ctx.lineTo(6.8, -1);
      ctx.lineTo(5.5, 8.8);
      ctx.lineTo(0, 10.2);
      ctx.lineTo(-5.5, 8.8);
      ctx.closePath();
      ctx.fill();

      // Pulsing glowing aurora prism core!
      ctx.fillStyle = `rgba(103, 232, 249, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(3.4, 4);
      ctx.lineTo(0, 8.2);
      ctx.lineTo(-3.4, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-1, 3, 2, 2);

      // Visible astral arms with glowing crystal bracers & frost-touched hands
      drawArmorArms(ctx, '#1e1b4b', '#0284c7', '#e0f2fe', walkFrame, '#67e8f9', 1.4);

      // Sharp angled ice-shard shoulder spikes!
      for (const dir of [-1, 1]) {
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.moveTo(dir * 5.8, -1.5);
        ctx.lineTo(dir * 11.2, -5.8);
        ctx.lineTo(dir * 10.8, 2.2);
        ctx.lineTo(dir * 6, 3.2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.moveTo(dir * 6.5, -1.2);
        ctx.lineTo(dir * 10.8, -4.8);
        ctx.lineTo(dir * 9.5, 0.2);
        ctx.closePath();
        ctx.fill();
      }

      // Astral-plated boots
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(-6 - stepX, 9.8, 4.6, 4.6);
      ctx.fillRect(1.4 + stepX, 9.8, 4.6, 4.6);
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(-5.5 - stepX, 10.2, 3.6, 1.4);
      ctx.fillRect(1.9 + stepX, 10.2, 3.6, 1.4);
      break;
    }
  }

  ctx.restore();
}

// ============================================================================
// CUSTOM WEAPON & PICKAXE SKINS (True unique geometry, never mere color swaps!)
// Drawn in rotated tool-local coordinates: player hand at ~(6, 0), blade extends +X
// ============================================================================

export function drawCustomToolSkin(
  ctx: CanvasRenderingContext2D,
  skin: SkinDef,
  isPick: boolean,
  wt: WeaponType | null,
  elapsed: number,
  gemColor?: string | null,
): boolean {
  const shape = getSkinShapeKind(skin.id);
  if (!shape) return false;

  ctx.save();
  const shimmer = 0.72 + Math.sin(elapsed * 6) * 0.28;

  switch (shape) {
    // -------------------- SWORDS --------------------
    case 'sword_glacier_broadsword': {
      // Wide serrated glacier-tooth broadsword with winged crossguard & diamond pommel
      ctx.fillStyle = '#334155';
      ctx.fillRect(6, -1.6, 9, 3.2);
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(3.2, 0); ctx.lineTo(5.8, -2.8); ctx.lineTo(7.4, 0); ctx.lineTo(5.8, 2.8);
      ctx.closePath(); ctx.fill();
      // Winged steel crossguard
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(13, -7.5); ctx.lineTo(16.2, -5.5); ctx.lineTo(16.2, 5.5); ctx.lineTo(13, 7.5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(13.6, -6.2); ctx.lineTo(15.5, -4.5); ctx.lineTo(15.5, 4.5); ctx.lineTo(13.6, 6.2);
      ctx.closePath(); ctx.fill();
      // Serrated broad blade with stepped glacier notches
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(15.5, -3.8);
      ctx.lineTo(22, -4.6); ctx.lineTo(24, -3.2); ctx.lineTo(29, -4.2); ctx.lineTo(36.5, 0);
      ctx.lineTo(29, 4.2); ctx.lineTo(24, 3.2); ctx.lineTo(22, 4.6); ctx.lineTo(15.5, 3.8);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = skin.primaryColor;
      ctx.beginPath();
      ctx.moveTo(16.2, -2.8);
      ctx.lineTo(22, -3.5); ctx.lineTo(24, -2.3); ctx.lineTo(28.8, -3.1); ctx.lineTo(34.8, 0);
      ctx.lineTo(28.8, 3.1); ctx.lineTo(24, 2.3); ctx.lineTo(22, 3.5); ctx.lineTo(16.2, 2.8);
      ctx.closePath(); ctx.fill();
      // Icy center fuller line
      ctx.fillStyle = skin.accentColor;
      ctx.fillRect(17, -0.9, 15, 1.8);
      break;
    }

    case 'sword_ember_falchion': {
      // Curved sweeping ember scimitar/falchion with glowing furnace heat vents & clawed guard!
      ctx.fillStyle = '#451a03';
      ctx.fillRect(5.5, -1.7, 9.5, 3.4);
      // Clawed brass knuckle guard
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(14.5, -5.5); ctx.lineTo(15.2, 4); ctx.quadraticCurveTo(10, 6, 5.5, 2.5);
      ctx.stroke();
      // Heavy swept falchion blade curving upward
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(15, -2.2);
      ctx.quadraticCurveTo(25, -5.5, 36.5, -3.2);
      ctx.lineTo(32.5, 3.6);
      ctx.quadraticCurveTo(23, 2.4, 15, 3);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = skin.primaryColor;
      ctx.beginPath();
      ctx.moveTo(15.6, -1.5);
      ctx.quadraticCurveTo(25, -4.4, 34.8, -2.5);
      ctx.lineTo(31.8, 2.4);
      ctx.quadraticCurveTo(23, 1.4, 15.6, 2.1);
      ctx.closePath(); ctx.fill();
      // Glowing molten ember vent slots along spine
      ctx.fillStyle = '#fde047';
      ctx.globalAlpha = shimmer;
      ctx.fillRect(19, -2.6, 3.2, 1.6);
      ctx.fillRect(24, -3.1, 3.2, 1.6);
      ctx.fillRect(29, -2.8, 2.8, 1.4);
      ctx.globalAlpha = 1;
      break;
    }

    case 'sword_candy_cane_hook': {
      // Major: Iconic curved Candy Cane Greatsword with red/white peppermint stripes & holly ribbon bow!
      ctx.fillStyle = '#14532d';
      ctx.fillRect(5, -1.8, 10, 3.6);
      // Giant peppermint curved cane blade + hooked crook tip!
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 8.4;
      ctx.beginPath();
      ctx.moveTo(14.5, 0);
      ctx.lineTo(29.5, 0);
      ctx.arc(29.5, -5.2, 5.2, Math.PI / 2, -Math.PI * 0.72, true);
      ctx.stroke();

      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(14.5, 0);
      ctx.lineTo(29.5, 0);
      ctx.arc(29.5, -5.2, 5.2, Math.PI / 2, -Math.PI * 0.72, true);
      ctx.stroke();

      // Diagonal peppermint red stripes
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.6;
      for (let sx = 16.5; sx <= 29; sx += 4.2) {
        ctx.beginPath();
        ctx.moveTo(sx, -2.9);
        ctx.lineTo(sx + 1.8, 2.9);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(33.2, -3); ctx.lineTo(35.8, -5.5);
      ctx.moveTo(29.5, -9.2); ctx.lineTo(28.5, -11.5);
      ctx.stroke();

      // Festive green holly bow crossguard + twin red berries
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.ellipse(14.2, -5.2, 3.2, 2.4, -0.45, 0, Math.PI * 2);
      ctx.ellipse(14.2, 5.2, 3.2, 2.4, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(14.2, -1.5, 2, 0, Math.PI * 2);
      ctx.arc(14.2, 1.5, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.globalAlpha = shimmer;
      ctx.fillRect(28, -11.5, 2, 2);
      ctx.globalAlpha = 1;
      break;
    }

    // -------------------- KATANAS --------------------
    case 'katana_crescent_moon': {
      // Sleek obsidian crescent blade + purple hamon wave + circular crescent moon guard + tassel!
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(5, -1.5, 9.5, 3);
      // Hanging silk tassel from pommel
      ctx.strokeStyle = '#a5b4fc';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(5, 0.5);
      ctx.lineTo(1.8, 4.5 + Math.sin(elapsed * 7) * 1.4);
      ctx.stroke();
      // Circular crescent moon tsuba guard
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(14.5, 0, 4.4, -Math.PI * 0.65, Math.PI * 0.65);
      ctx.stroke();
      // Deeply curved midnight blade
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.moveTo(15.5, -2);
      ctx.quadraticCurveTo(27, -5.2, 38.5, -3);
      ctx.lineTo(35.8, 0.5);
      ctx.quadraticCurveTo(26, -1.4, 15.5, 1.6);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = skin.primaryColor;
      ctx.beginPath();
      ctx.moveTo(16, -1.3);
      ctx.quadraticCurveTo(27, -4.1, 36.8, -2.3);
      ctx.lineTo(34.8, -0.1);
      ctx.quadraticCurveTo(26, -1.8, 16, 0.9);
      ctx.closePath(); ctx.fill();
      // Glowing violet hamon wave edge
      ctx.strokeStyle = skin.accentColor;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(17, -1.2);
      ctx.quadraticCurveTo(21, -2.8, 25, -2.2);
      ctx.quadraticCurveTo(29, -3.5, 34, -2.1);
      ctx.stroke();
      break;
    }

    case 'katana_pine_odachi': {
      // Extra-long silver odachi with notched pine-spine tooth & twin evergreen guard
      ctx.fillStyle = '#14532d';
      ctx.fillRect(4.5, -1.5, 10, 3);
      ctx.fillStyle = '#86efac';
      for (let hx = 6; hx <= 12; hx += 3) {
        ctx.fillRect(hx, -1.5, 1.2, 3);
      }
      // Twin evergreen crossguard needles
      ctx.fillStyle = '#166534';
      ctx.beginPath();
      ctx.moveTo(13.5, -6.5); ctx.lineTo(16.2, 0); ctx.lineTo(13.5, 6.5); ctx.lineTo(15, 0);
      ctx.closePath(); ctx.fill();
      // Long odachi blade with spine tooth
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(15, -1.9); ctx.lineTo(29, -3); ctx.lineTo(30.5, -4.5); ctx.lineTo(39.5, -1.2);
      ctx.lineTo(37, 1.7); ctx.lineTo(15, 1.7);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = skin.primaryColor;
      ctx.beginPath();
      ctx.moveTo(15.6, -1.2); ctx.lineTo(29.2, -2.1); ctx.lineTo(38, -0.9);
      ctx.lineTo(36, 1); ctx.lineTo(15.6, 1);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(18, -1.3, 16, 0.9);
      break;
    }

    case 'katana_icicle_shard': {
      // Major: Razor-faceted jagged frozen icicle shard katana + 6-point snowflake guard!
      ctx.fillStyle = '#0c4a6e';
      ctx.fillRect(5, -1.5, 9.5, 3);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(6, -1.5, 1.4, 3);
      ctx.fillRect(9.5, -1.5, 1.4, 3);
      // 6-point snowflake tsuba guard
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3 + elapsed * 0.4;
        ctx.beginPath();
        ctx.moveTo(14.5, 0);
        ctx.lineTo(14.5 + Math.cos(ang) * 5.2, Math.sin(ang) * 5.2);
        ctx.stroke();
      }
      // Jagged prism icicle blade!
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.moveTo(15.5, -2.4);
      ctx.lineTo(21, -4.2); ctx.lineTo(23.5, -2);
      ctx.lineTo(29, -4.5); ctx.lineTo(32, -2);
      ctx.lineTo(40, -1.2);
      ctx.lineTo(35.5, 2.2); ctx.lineTo(28, 1.2); ctx.lineTo(23, 2.8); ctx.lineTo(15.5, 2);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(16, -1.4);
      ctx.lineTo(21, -2.9); ctx.lineTo(29, -3.1); ctx.lineTo(38.5, -0.9);
      ctx.lineTo(30, 0.2); ctx.lineTo(16, 0.2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = shimmer;
      ctx.fillRect(28.5, -4.2, 2, 2);
      ctx.fillRect(36.5, -1.8, 2.2, 1.5);
      ctx.globalAlpha = 1;
      break;
    }

    // -------------------- DAGGERS --------------------
    case 'dagger_holly_leaf': {
      // Serrated holly-leaf dagger + glossy red berry guard + candy handle
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(5.5, -1.4, 7.5, 2.8);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(6.5, -1.4, 1.6, 2.8);
      ctx.fillRect(10, -1.4, 1.6, 2.8);
      // Twin holly berries guard
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(13, -2.6, 2, 0, Math.PI * 2);
      ctx.arc(13, 2.6, 2, 0, Math.PI * 2);
      ctx.fill();
      // Scalloped holly-leaf blade silhouette
      ctx.fillStyle = '#052e16';
      ctx.beginPath();
      ctx.moveTo(13.5, -2.4);
      ctx.lineTo(16.5, -4.2); ctx.lineTo(19, -2.6); ctx.lineTo(22, -3.4);
      ctx.lineTo(26, 0);
      ctx.lineTo(22, 3.4); ctx.lineTo(19, 2.6); ctx.lineTo(16.5, 4.2);
      ctx.lineTo(13.5, 2.4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = skin.primaryColor;
      ctx.beginPath();
      ctx.moveTo(14.2, -1.5);
      ctx.lineTo(16.8, -3); ctx.lineTo(19, -1.6); ctx.lineTo(21.8, -2.2);
      ctx.lineTo(24.6, 0);
      ctx.lineTo(21.8, 2.2); ctx.lineTo(19, 1.6); ctx.lineTo(16.8, 3);
      ctx.lineTo(14.2, 1.5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#bbf7d0';
      ctx.fillRect(15, -0.5, 8, 1);
      break;
    }

    case 'dagger_ice_fang': {
      // Curved crystal wolf-fang blade with forked stiletto guard
      ctx.fillStyle = '#0c4a6e';
      ctx.fillRect(5.5, -1.4, 7.5, 2.8);
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.moveTo(12, -5.2); ctx.lineTo(15.5, -2); ctx.lineTo(12.8, 0);
      ctx.lineTo(15.5, 2); ctx.lineTo(12, 5.2); ctx.lineTo(12.5, 0);
      ctx.closePath(); ctx.fill();
      // Curved fang blade
      ctx.fillStyle = '#082f49';
      ctx.beginPath();
      ctx.moveTo(13.5, -2.8);
      ctx.quadraticCurveTo(20, -4.4, 26.5, 1.4);
      ctx.quadraticCurveTo(19, 1.2, 13.5, 2.6);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = skin.primaryColor;
      ctx.beginPath();
      ctx.moveTo(14, -1.8);
      ctx.quadraticCurveTo(19.8, -3.2, 25, 0.7);
      ctx.quadraticCurveTo(19, 0.4, 14, 1.6);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(15.5, -1.6, 5.5, 1);
      break;
    }

    case 'dagger_kris_bell': {
      // Major: Undulating wavy festive kris blade + golden sleigh-bell pommel!
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(5.5, -1.4, 7.5, 2.8);
      // Golden jingle bell pommel
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(4.2, 0, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#451a03';
      ctx.fillRect(3.2, -0.4, 2, 0.8);
      // Golden berry-studded guard
      ctx.fillStyle = '#facc15';
      ctx.fillRect(12, -4.8, 2.4, 9.6);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(13.2, -3.8, 1.6, 0, Math.PI * 2);
      ctx.arc(13.2, 3.8, 1.6, 0, Math.PI * 2);
      ctx.fill();
      // Undulating S-wave kris blade!
      ctx.fillStyle = '#052e16';
      ctx.beginPath();
      ctx.moveTo(14, -2.5);
      ctx.bezierCurveTo(17, -4.8, 20, 1.4, 23, -2.2);
      ctx.lineTo(27, 0);
      ctx.lineTo(23, 2.2);
      ctx.bezierCurveTo(20, 5, 17, -0.8, 14, 2.5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.moveTo(14.5, -1.6);
      ctx.bezierCurveTo(17, -3.6, 20, 1, 22.8, -1.4);
      ctx.lineTo(25.6, 0);
      ctx.lineTo(22.8, 1.4);
      ctx.bezierCurveTo(20, 3.6, 17, -0.4, 14.5, 1.6);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.globalAlpha = shimmer;
      ctx.fillRect(24, -1.2, 2, 2);
      ctx.globalAlpha = 1;
      break;
    }

    // -------------------- GREATAXES --------------------
    case 'axe_viking_bearded': {
      // Heavy asymmetric single-bearded lumber/Viking axe + spiked hammer poll on the opposite side!
      ctx.fillStyle = '#5c3322';
      ctx.fillRect(5, -1.9, 25, 3.8);
      // Leather straps
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(8, -2, 2, 4);
      ctx.fillRect(14, -2, 2, 4);
      // Heavy single sweeping bearded blade on upper side
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(21, -2);
      ctx.lineTo(15.5, -12.5);
      ctx.quadraticCurveTo(24.5, -18, 33.5, -13);
      ctx.lineTo(28.5, -2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(21.5, -2.5);
      ctx.lineTo(17, -11.6);
      ctx.quadraticCurveTo(24.5, -16.4, 31.8, -12);
      ctx.lineTo(27.8, -2.5);
      ctx.closePath(); ctx.fill();
      // Razor edge
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(17.2, -11.5);
      ctx.quadraticCurveTo(24.5, -16, 31.5, -12);
      ctx.stroke();
      // Flat forged hammer poll + spike on underside
      ctx.fillStyle = '#334155';
      ctx.fillRect(21.5, 2, 6, 5.5);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(20.5, 6.2, 8, 2.2);
      break;
    }

    case 'axe_krampus_horned': {
      // Major: Massive Krampus Yule Horn-Axe with curved gold horns, ruby core & twin scalloped blades!
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(4.5, -2, 26, 4);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(4, -2.8, 3.2, 5.6);
      ctx.fillRect(14, -2.2, 2, 4.4);

      // Curved golden Krampus horns arching off the collar!
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3.8;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(22.5, dir * 2.5);
        ctx.quadraticCurveTo(17.5, dir * 6, 13.5, dir * 3);
        ctx.stroke();
      }
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(22.5, dir * 2.5);
        ctx.quadraticCurveTo(17.5, dir * 6, 13.5, dir * 3);
        ctx.stroke();
      }

      // Twin colossal flared battle blades
      for (const dir of [-1, 1]) {
        ctx.fillStyle = '#18181b';
        ctx.beginPath();
        ctx.moveTo(22, dir * 2.2);
        ctx.quadraticCurveTo(19, dir * 11, 15.5, dir * 14.5);
        ctx.quadraticCurveTo(25.5, dir * 19, 35, dir * 14);
        ctx.quadraticCurveTo(30, dir * 10, 28, dir * 2.2);
        ctx.closePath(); ctx.fill();

        ctx.fillStyle = '#b91c1c';
        ctx.beginPath();
        ctx.moveTo(22.6, dir * 2.8);
        ctx.quadraticCurveTo(20, dir * 10.5, 17, dir * 13.4);
        ctx.quadraticCurveTo(25.5, dir * 17.5, 33.4, dir * 13);
        ctx.quadraticCurveTo(29.2, dir * 9.5, 27.4, dir * 2.8);
        ctx.closePath(); ctx.fill();

        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(17.2, dir * 13.2);
        ctx.quadraticCurveTo(25.5, dir * 17.2, 33.2, dir * 12.8);
        ctx.stroke();
      }

      // Star spearhead finial + glowing ruby ornament core!
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(28, -3); ctx.lineTo(37.5, 0); ctx.lineTo(28, 3);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(25, 0, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.globalAlpha = shimmer;
      ctx.fillRect(23.5, -1.5, 2.2, 2.2);
      ctx.globalAlpha = 1;
      break;
    }

    // -------------------- PICKAXES --------------------
    case 'pick_brass_drill_lantern': {
      // Steampunk miner's brass spiral drill-beak + flat counterweight hammer + dangling glowing amber lantern!
      ctx.fillStyle = '#78350f';
      ctx.fillRect(5.5, -1.6, 13.5, 3.2);
      // Riveted brass collar
      ctx.fillStyle = '#713f12';
      ctx.fillRect(15.5, -3.5, 5.2, 7);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(16.2, -2.6, 3.8, 5.2);

      // Upper spiral-ribbed DRILL beak!
      ctx.fillStyle = '#422006';
      ctx.beginPath();
      ctx.moveTo(16.5, -3);
      ctx.lineTo(20, -3);
      ctx.lineTo(18.5, -15.5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.moveTo(17.1, -3.5);
      ctx.lineTo(19.5, -3.5);
      ctx.lineTo(18.5, -14.2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(16.6, -6.5, 3, 1.3);
      ctx.fillRect(17, -9.8, 2.4, 1.2);

      // Lower heavy flat counterweight hammer head!
      ctx.fillStyle = '#422006';
      ctx.fillRect(14.5, 3, 7.2, 6.2);
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(15.3, 3.6, 5.6, 4.8);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(14, 8.2, 8.2, 1.8);

      // Dangling glowing amber lantern bulb behind neck!
      ctx.fillStyle = '#18181b';
      ctx.fillRect(11.5, 1.8, 1.4, 2.5);
      ctx.fillStyle = '#fde047';
      ctx.globalAlpha = 0.78 + Math.sin(elapsed * 8) * 0.22;
      ctx.beginPath();
      ctx.arc(12.2, 5.5, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      break;
    }

    case 'pick_northstar_prism': {
      // Major: Northstar Aurora Ice Pick — long crystal prism spike + 4-pointed golden North Star counterweight!
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(5.5, -1.6, 13.5, 3.2);
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(8, -1.6, 1.5, 3.2);
      ctx.fillRect(12, -1.6, 1.5, 3.2);

      // Upper sweeping crystal prism ice-pick blade
      ctx.fillStyle = '#0c4a6e';
      ctx.beginPath();
      ctx.moveTo(19.5, -2.5);
      ctx.quadraticCurveTo(23.5, -9, 14, -15.8);
      ctx.quadraticCurveTo(17.5, -9.5, 16, -2.5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.moveTo(18.8, -3);
      ctx.quadraticCurveTo(22.2, -8.5, 14.8, -14.2);
      ctx.quadraticCurveTo(17.8, -8.5, 16.5, -3);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(18.5, -3);
      ctx.quadraticCurveTo(21.4, -7.8, 15.2, -13.2);
      ctx.lineTo(17.4, -3);
      ctx.closePath(); ctx.fill();

      // Lower 4-pointed golden North Star counterweight!
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.moveTo(18, 2.5); ctx.lineTo(20, 7); ctx.lineTo(25.5, 8.2); ctx.lineTo(20, 9.8);
      ctx.lineTo(18, 15); ctx.lineTo(16, 9.8); ctx.lineTo(11, 8.2); ctx.lineTo(16, 7);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(18, 3.8); ctx.lineTo(19.4, 7.2); ctx.lineTo(23.8, 8.2); ctx.lineTo(19.4, 9.4);
      ctx.lineTo(18, 13.4); ctx.lineTo(16.6, 9.4); ctx.lineTo(12.6, 8.2); ctx.lineTo(16.6, 7.2);
      ctx.closePath(); ctx.fill();

      // Aurora collar prism core
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.arc(17.8, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = shimmer;
      ctx.fillRect(16.9, -0.9, 1.8, 1.8);
      ctx.fillRect(14, -15, 2, 2);
      ctx.globalAlpha = 1;
      break;
    }

    default:
      ctx.restore();
      return false;
  }

  // Keep gem socket visible on weapon skins when a gem is infused
  if (!isPick && gemColor) {
    const gx = wt === 'greataxe' ? 23 : wt === 'dagger' ? 12 : 13.5;
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(gx - 0.5, -2.5, 4, 5);
    ctx.fillStyle = gemColor;
    ctx.fillRect(gx, -1.8, 3, 3.6);
  }

  ctx.restore();
  return true;
}

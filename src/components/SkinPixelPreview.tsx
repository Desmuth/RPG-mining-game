import React, { useEffect, useRef } from 'react';
import {
  drawMajorSkinVfx,
  drawPlayerBackSkin,
  drawPlayerFrontSkins,
  getActiveVfxList,
  getSkinDef,
  type SkinDef,
  type SkinSlot,
} from '../game/seasonsAndSkins';
import {
  drawCustomArmorSkin,
  drawCustomBodySkin,
  drawCustomHeadSkin,
  drawCustomToolSkin,
} from '../game/skinArt';
import { getPlayerSprite } from '../game/sprites';
import type { WeaponType } from '../game/types';

interface SkinPixelPreviewProps {
  skin: SkinDef;
  size?: number;
  className?: string;
}

function skinSlotToWeaponType(slot: SkinSlot): WeaponType | null {
  if (slot === 'weapon_sword') return 'sword';
  if (slot === 'weapon_katana') return 'katana';
  if (slot === 'weapon_dagger') return 'dagger';
  if (slot === 'weapon_greataxe') return 'greataxe';
  return null;
}

/**
 * Renders the exact in-game custom silhouette for any head, body, armor, weapon, or pickaxe skin
 * onto a crisp pixelated canvas so Wardrobe & Gacha previews always match live gameplay.
 */
export const SkinPixelPreview: React.FC<SkinPixelPreviewProps> = ({
  skin,
  size = 56,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = 2;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size, size);

    // Subtle dark pedestal glow behind major seasonal skins
    if (skin.rarity === 'major') {
      const grad = ctx.createRadialGradient(
        size * 0.5,
        size * 0.5,
        2,
        size * 0.5,
        size * 0.5,
        size * 0.48,
      );
      grad.addColorStop(0, 'rgba(250, 204, 21, 0.25)');
      grad.addColorStop(0.65, 'rgba(103, 232, 249, 0.14)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }

    ctx.save();
    const scale = size / 36;
    if (skin.slot === 'head') {
      ctx.translate(size * 0.5, size * 0.72);
      ctx.scale(scale * 1.15, scale * 1.15);
      drawCustomHeadSkin(ctx, skin, 0.4, 0);
    } else if (skin.slot === 'body') {
      const base = getPlayerSprite(0, '#475569', '#94a3b8');
      ctx.translate(size * 0.5, size * 0.48);
      ctx.scale(scale * 1.05, scale * 1.05);
      drawCustomBodySkin(ctx, skin, 0.4, 0);
      ctx.globalAlpha = 0.65;
      ctx.drawImage(base, -14, -14, 28, 28);
      ctx.globalAlpha = 1;
    } else if (skin.slot === 'armor') {
      const headOnly = getPlayerSprite(0, skin.primaryColor, skin.accentColor, {
        hideBody: true,
      });
      ctx.translate(size * 0.5, size * 0.48);
      ctx.scale(scale * 1.05, scale * 1.05);
      ctx.globalAlpha = 0.62;
      ctx.drawImage(headOnly, -14, -14, 28, 28);
      ctx.globalAlpha = 1;
      drawCustomArmorSkin(ctx, skin, 0.4, 0, 0);
    } else {
      // Weapon or Pickaxe displayed cleanly at a crisp heroic diagonal
      const isPick = skin.slot === 'pickaxe';
      const wt = skinSlotToWeaponType(skin.slot);
      ctx.translate(
        size * (wt === 'greataxe' ? 0.24 : isPick ? 0.34 : 0.2),
        size * (wt === 'greataxe' ? 0.72 : isPick ? 0.76 : 0.76),
      );
      ctx.scale(scale * (wt === 'dagger' ? 1.15 : wt === 'greataxe' ? 0.85 : 0.92), scale * (wt === 'dagger' ? 1.15 : wt === 'greataxe' ? 0.85 : 0.92));
      ctx.rotate(-0.78);
      drawCustomToolSkin(ctx, skin, isPick, wt, 0.4, null);
    }
    ctx.restore();
  }, [skin, size]);

  return (
    <canvas
      ref={canvasRef}
      width={size * 2}
      height={size * 2}
      className={`pixel-canvas block ${className}`}
      style={{ width: size, height: size }}
      aria-label={`${skin.name} preview`}
    />
  );
};

interface EquippedCharacterPreviewProps {
  equippedSkins: Partial<Record<SkinSlot, string>>;
  baseArmorColor: string;
  baseArmorAccent: string;
  activeToolSlot?: SkinSlot | null;
  size?: number;
}

/**
 * Animated live paper-doll preview showing the player wearing ALL currently equipped skins
 * with live Major seasonal VFX (snow, aurora, candy, starlight, frost).
 */
export const EquippedCharacterPreview: React.FC<EquippedCharacterPreviewProps> = ({
  equippedSkins,
  baseArmorColor,
  baseArmorAccent,
  activeToolSlot = 'weapon_sword',
  size = 128,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = 2;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    let rafId = 0;
    const startMs = performance.now();

    const drawFrame = (now: number) => {
      const elapsed = (now - startMs) * 0.001;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, size, size);

      // Winter stone pedestal glow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.ellipse(size * 0.5, size * 0.78, size * 0.28, size * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.45;
      ctx.stroke();
      ctx.globalAlpha = 1;

      const hasHead = Boolean(equippedSkins.head);
      const hasArmor = Boolean(equippedSkins.armor);
      const armorDef = equippedSkins.armor ? getSkinDef(equippedSkins.armor) : undefined;
      const sprite = getPlayerSprite(
        0,
        armorDef ? armorDef.primaryColor : baseArmorColor,
        armorDef ? armorDef.accentColor : baseArmorAccent,
        { hideHead: hasHead, hideBody: hasArmor },
      );

      const previewSlot = activeToolSlot && equippedSkins[activeToolSlot]
        ? activeToolSlot
        : (['weapon_sword', 'weapon_katana', 'weapon_dagger', 'weapon_greataxe', 'pickaxe'] as SkinSlot[])
            .find((s) => Boolean(equippedSkins[s])) ?? null;

      ctx.save();
      ctx.translate(size * (previewSlot ? 0.39 : 0.5), size * 0.56);
      const scale = size / 66;
      ctx.scale(scale, scale);

      drawPlayerBackSkin(ctx, equippedSkins, elapsed, false);
      ctx.drawImage(sprite, -14, -14, 28, 28);
      drawPlayerFrontSkins(ctx, equippedSkins, elapsed, 0, false);

      // Render equipped weapon or pickaxe skin anchored cleanly at the right hand
      if (previewSlot && equippedSkins[previewSlot]) {
        const toolDef = getSkinDef(equippedSkins[previewSlot]!);
        if (toolDef) {
          ctx.save();
          const isAxe = previewSlot === 'weapon_greataxe';
          ctx.translate(isAxe ? 5.5 : 4.5, 4.2);
          ctx.rotate((isAxe ? 0.08 : -0.14) + Math.sin(elapsed * 2.2) * 0.06);
          drawCustomToolSkin(
            ctx,
            toolDef,
            previewSlot === 'pickaxe',
            skinSlotToWeaponType(previewSlot),
            elapsed,
            null,
          );
          ctx.restore();
        }
      }

      const vfxList = getActiveVfxList(equippedSkins, previewSlot);
      if (vfxList.length > 0) {
        drawMajorSkinVfx(ctx, vfxList, elapsed);
      }

      ctx.restore();
      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [equippedSkins, baseArmorColor, baseArmorAccent, activeToolSlot, size]);

  return (
    <canvas
      ref={canvasRef}
      width={size * 2}
      height={size * 2}
      className="pixel-canvas block border-2 border-[#67e8f9]/50"
      style={{ width: size, height: size }}
      aria-label="Live character skin preview"
    />
  );
};

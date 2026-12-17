import React, { useRef, useState } from 'react';
import type { HudSnapshot, ToolSlot } from '../game/types';
import { PickaxeIcon, SwordIcon } from './PixelIcons';

interface TouchControlsProps {
  hud: HudSnapshot;
  onMove: (x: number, y: number) => void;
  onAttackHeld: (held: boolean) => void;
  onSelectTool: (tool: ToolSlot) => void;
  onInteract: () => void;
  onRopeHome: () => void;
}

const JOYSTICK_MAX_RADIUS = 38;

export const TouchControls: React.FC<TouchControlsProps> = ({
  hud,
  onMove,
  onAttackHeld,
  onSelectTool,
  onInteract,
  onRopeHome,
}) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const [attackPressed, setAttackPressed] = useState(false);

  const weapon = hud.weapon;
  const pickaxe = hud.pickaxe;

  const updateStickFromClient = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(JOYSTICK_MAX_RADIUS, dist);
    const angle = Math.atan2(dy, dx);
    const kx = dist > 0 ? Math.cos(angle) * clampedDist : 0;
    const ky = dist > 0 ? Math.sin(angle) * clampedDist : 0;

    setKnob({ x: kx, y: ky, active: true });

    const normX = kx / JOYSTICK_MAX_RADIUS;
    const normY = ky / JOYSTICK_MAX_RADIUS;
    // Small deadzone of 12% so resting thumb doesn't drift
    if (Math.hypot(normX, normY) < 0.12) {
      onMove(0, 0);
    } else {
      onMove(normX, normY);
    }
  };

  const resetStick = () => {
    activePointerIdRef.current = null;
    setKnob({ x: 0, y: 0, active: false });
    onMove(0, 0);
  };

  const handleStickPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (activePointerIdRef.current !== null) return;
    activePointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateStickFromClient(e.clientX, e.clientY);
  };

  const handleStickPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateStickFromClient(e.clientX, e.clientY);
  };

  const handleStickPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    resetStick();
  };

  const handleAttackDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setAttackPressed(true);
    onAttackHeld(true);
  };

  const handleAttackUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setAttackPressed(false);
    onAttackHeld(false);
  };

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-20 pointer-events-none flex items-end justify-between px-4 pb-4 sm:px-7 sm:pb-6 touch-none select-none"
      data-testid="touch-controls"
    >
      {/* Left Thumb: Virtual Analog Joystick */}
      <div
        ref={baseRef}
        data-testid="touch-joystick"
        role="application"
        aria-label="Virtual movement joystick"
        onPointerDown={handleStickPointerDown}
        onPointerMove={handleStickPointerMove}
        onPointerUp={handleStickPointerUp}
        onPointerCancel={handleStickPointerUp}
        className="pointer-events-auto relative w-28 h-28 rounded-full flex items-center justify-center touch-none cursor-grab active:cursor-grabbing"
        style={{
          backgroundColor: 'rgba(24, 20, 26, 0.72)',
          border: '2px solid rgba(145, 118, 96, 0.75)',
          boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.6), 0 4px 14px rgba(0,0,0,0.45)',
        }}
      >
        {/* Subtle cardinal crosshairs */}
        <div className="absolute inset-4 rounded-full border border-[#594a42]/45 pointer-events-none" />
        <div
          data-testid="touch-joystick-knob"
          className="w-12 h-12 rounded-full pointer-events-none transition-transform duration-75"
          style={{
            transform: `translate3d(${knob.x}px, ${knob.y}px, 0)`,
            backgroundColor: knob.active ? '#f59e0b' : '#b45309',
            border: '2px solid #fef3c7',
            boxShadow: knob.active
              ? '0 0 14px rgba(245, 158, 11, 0.55)'
              : '0 3px 8px rgba(0,0,0,0.6)',
          }}
        />
      </div>

      {/* Right Thumb: Contextual Interact, Tool Swap, Rope Home & Swing/Mine */}
      <div className="pointer-events-auto flex flex-col items-end gap-2.5 touch-none">
        {hud.prompt && (
          <button
            type="button"
            tabIndex={-1}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              e.currentTarget.blur();
              onInteract();
            }}
            className="px-4 py-2.5 bg-[#d97706] active:bg-[#f59e0b] text-[#140e0a] font-pixel text-xs font-bold border-2 border-[#fef3c7] shadow-lg whitespace-nowrap touch-none"
          >
            {hud.prompt.label}
          </button>
        )}

        <div className="flex items-end gap-2.5">
          {hud.zone === 'cave' && (
            <button
              type="button"
              tabIndex={-1}
              aria-label="Rope Home"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                e.currentTarget.blur();
                onRopeHome();
              }}
              className="hearth-panel px-3 py-2.5 text-xs font-pixel text-[#bae6fd] active:border-[#38bdf8] whitespace-nowrap touch-none"
            >
              Rope Home
            </button>
          )}

          {/* Tool Toggle Button — triggers on pointerDown so swapping works mid-walk */}
          <button
            type="button"
            tabIndex={-1}
            data-testid="touch-swap-tool-btn"
            aria-label={`Swap tool (current: ${hud.activeTool === 'weapon' ? weapon.name : pickaxe.name})`}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              e.currentTarget.blur();
              onSelectTool(hud.activeTool === 'weapon' ? 'pickaxe' : 'weapon');
            }}
            className="hearth-panel w-14 h-14 flex flex-col items-center justify-center gap-0.5 active:border-[#f59e0b] touch-none"
          >
            {hud.activeTool === 'weapon' ? (
              <SwordIcon color={weapon.color} accent={weapon.accentColor} className="w-6 h-6" />
            ) : (
              <PickaxeIcon color={pickaxe.color} accent={pickaxe.accentColor} className="w-6 h-6" />
            )}
            <span className="font-pixel text-[9px] text-[#fde68a]">
              {hud.activeTool === 'weapon' ? 'Blade' : 'Pick'}
            </span>
          </button>

          {/* Primary Swing / Mine Button */}
          <button
            type="button"
            tabIndex={-1}
            data-testid="touch-attack-btn"
            aria-label={hud.activeTool === 'weapon' ? 'Attack with Blade' : 'Mine with Pickaxe'}
            onPointerDown={handleAttackDown}
            onPointerUp={handleAttackUp}
            onPointerCancel={handleAttackUp}
            className="w-18 h-18 rounded-full flex flex-col items-center justify-center gap-0.5 border-2 border-[#fef3c7] shadow-lg touch-none"
            style={{
              backgroundColor: attackPressed ? '#f59e0b' : '#b45309',
              transform: attackPressed ? 'scale(0.95)' : 'scale(1)',
            }}
          >
            {hud.activeTool === 'weapon' ? (
              <SwordIcon color={weapon.color} accent={weapon.accentColor} className="w-7 h-7" />
            ) : (
              <PickaxeIcon color={pickaxe.color} accent={pickaxe.accentColor} className="w-7 h-7" />
            )}
            <span className="font-pixel text-[10px] font-bold text-[#fef3c7] pixel-text-shadow">
              {hud.activeTool === 'weapon' ? 'Slash' : 'Mine'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

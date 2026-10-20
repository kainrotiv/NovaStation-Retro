import React, { useCallback } from 'react';
import { ConsoleSystem, ControllerState } from '../types/console';

interface TouchControllerProps {
  system: ConsoleSystem;
  controllerState: ControllerState;
  onButtonPress: (key: keyof ControllerState, pressed: boolean) => void;
  onMenuClick: () => void;
  isLandscape?: boolean;
}

export const TouchController: React.FC<TouchControllerProps> = ({
  system,
  controllerState,
  onButtonPress,
  onMenuClick,
  isLandscape = false,
}) => {
  const triggerHaptic = useCallback(() => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(15);
      } catch {}
    }
  }, []);

  const handlePointerDown = (key: keyof ControllerState) => (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    triggerHaptic();
    onButtonPress(key, true);
  };

  const handlePointerUp = (key: keyof ControllerState) => (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onButtonPress(key, false);
  };

  const isPlayStation = system === 'ps1' || system === 'ps2';

  // Shoulder Bumpers L1/R1/L2/R2
  const renderShoulders = () => (
    <div className="flex items-center justify-between w-full px-6 mb-2">
      <div className="flex gap-2">
        {isPlayStation && (
          <button
            type="button"
            onPointerDown={handlePointerDown('l2')}
            onPointerUp={handlePointerUp('l2')}
            onPointerLeave={handlePointerUp('l2')}
            className={`w-14 h-9 rounded bg-[#1c202a] border border-zinc-700 font-mono text-[11px] font-bold tracking-wider transition-all active:scale-95 shadow-sm ${
              controllerState.l2 ? 'bg-zinc-100 text-zinc-950 border-white' : 'text-zinc-300'
            }`}
          >
            L2
          </button>
        )}
        <button
          type="button"
          onPointerDown={handlePointerDown('l1')}
          onPointerUp={handlePointerUp('l1')}
          onPointerLeave={handlePointerUp('l1')}
          className={`w-14 h-9 rounded bg-[#1c202a] border border-zinc-700 font-mono text-[11px] font-bold tracking-wider transition-all active:scale-95 shadow-sm ${
            controllerState.l1 ? 'bg-zinc-100 text-zinc-950 border-white' : 'text-zinc-300'
          }`}
        >
          L1
        </button>
      </div>

      {/* Botão de Menu Central */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          triggerHaptic();
          onMenuClick();
        }}
        className="px-4 h-8 rounded bg-[#1c202a] border border-zinc-700 text-zinc-300 font-mono text-[10px] tracking-widest uppercase active:scale-95 transition-colors hover:text-white"
      >
        MENU
      </button>

      <div className="flex gap-2">
        <button
          type="button"
          onPointerDown={handlePointerDown('r1')}
          onPointerUp={handlePointerUp('r1')}
          onPointerLeave={handlePointerUp('r1')}
          className={`w-14 h-9 rounded bg-[#1c202a] border border-zinc-700 font-mono text-[11px] font-bold tracking-wider transition-all active:scale-95 shadow-sm ${
            controllerState.r1 ? 'bg-zinc-100 text-zinc-950 border-white' : 'text-zinc-300'
          }`}
        >
          R1
        </button>
        {isPlayStation && (
          <button
            type="button"
            onPointerDown={handlePointerDown('r2')}
            onPointerUp={handlePointerUp('r2')}
            onPointerLeave={handlePointerUp('r2')}
            className={`w-14 h-9 rounded bg-[#1c202a] border border-zinc-700 font-mono text-[11px] font-bold tracking-wider transition-all active:scale-95 shadow-sm ${
              controllerState.r2 ? 'bg-zinc-100 text-zinc-950 border-white' : 'text-zinc-300'
            }`}
          >
            R2
          </button>
        )}
      </div>
    </div>
  );

  // D-Pad Cruzado Autêntico de Precisão (Estilo Analogue / Famicom)
  const renderDPad = () => (
    <div className="relative w-36 h-36 flex items-center justify-center select-none touch-none">
      {/* Placa base rebaixada do direcional */}
      <div className="absolute inset-2 bg-[#12141a] rounded-full border border-zinc-800 shadow-inner" />

      {/* Up */}
      <button
        type="button"
        onPointerDown={handlePointerDown('up')}
        onPointerUp={handlePointerUp('up')}
        onPointerLeave={handlePointerUp('up')}
        className={`absolute top-2 w-11 h-12 rounded-t bg-[#232733] border-t border-x border-zinc-600/80 flex items-center justify-center font-mono text-xs transition-colors active:scale-95 ${
          controllerState.up ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-400'
        }`}
        aria-label="Cima"
      >
        ▲
      </button>

      {/* Down */}
      <button
        type="button"
        onPointerDown={handlePointerDown('down')}
        onPointerUp={handlePointerUp('down')}
        onPointerLeave={handlePointerUp('down')}
        className={`absolute bottom-2 w-11 h-12 rounded-b bg-[#232733] border-b border-x border-zinc-600/80 flex items-center justify-center font-mono text-xs transition-colors active:scale-95 ${
          controllerState.down ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-400'
        }`}
        aria-label="Baixo"
      >
        ▼
      </button>

      {/* Left */}
      <button
        type="button"
        onPointerDown={handlePointerDown('left')}
        onPointerUp={handlePointerUp('left')}
        onPointerLeave={handlePointerUp('left')}
        className={`absolute left-2 h-11 w-12 rounded-l bg-[#232733] border-l border-y border-zinc-600/80 flex items-center justify-center font-mono text-xs transition-colors active:scale-95 ${
          controllerState.left ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-400'
        }`}
        aria-label="Esquerda"
      >
        ◀
      </button>

      {/* Right */}
      <button
        type="button"
        onPointerDown={handlePointerDown('right')}
        onPointerUp={handlePointerUp('right')}
        onPointerLeave={handlePointerUp('right')}
        className={`absolute right-2 h-11 w-12 rounded-r bg-[#232733] border-r border-y border-zinc-600/80 flex items-center justify-center font-mono text-xs transition-colors active:scale-95 ${
          controllerState.right ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-400'
        }`}
        aria-label="Direita"
      >
        ▶
      </button>

      {/* Centro fosco com ranhura circular tátil */}
      <div className="w-10 h-10 bg-[#1c202a] rounded-full border border-zinc-700/60 pointer-events-none shadow-inner" />
    </div>
  );

  // Botões de Ação em Diamante Autêntico
  const renderActionButtons = () => {
    // Símbolos clássicos da Sony ou SNES
    const topLabel = isPlayStation ? '▲' : 'X';
    const rightLabel = isPlayStation ? '◯' : 'A';
    const bottomLabel = isPlayStation ? '✕' : 'B';
    const leftLabel = isPlayStation ? '▢' : 'Y';

    return (
      <div className="relative w-36 h-36 flex items-center justify-center select-none touch-none">
        {/* Placa base rebaixada dos botões */}
        <div className="absolute inset-2 bg-[#12141a] rounded-full border border-zinc-800 shadow-inner" />

        {/* Top Button: Triangle / X */}
        <button
          type="button"
          onPointerDown={handlePointerDown('x')}
          onPointerUp={handlePointerUp('x')}
          onPointerLeave={handlePointerUp('x')}
          className={`absolute top-2 w-11 h-11 rounded-full flex items-center justify-center font-mono font-bold text-sm bg-[#232733] border border-zinc-700 transition-transform active:scale-90 shadow ${
            controllerState.x
              ? 'bg-zinc-100 text-zinc-950 border-white'
              : isPlayStation
              ? 'text-emerald-400'
              : 'text-zinc-200'
          }`}
          aria-label={topLabel}
        >
          {topLabel}
        </button>

        {/* Right Button: Circle / A */}
        <button
          type="button"
          onPointerDown={handlePointerDown('a')}
          onPointerUp={handlePointerUp('a')}
          onPointerLeave={handlePointerUp('a')}
          className={`absolute right-2 w-11 h-11 rounded-full flex items-center justify-center font-mono font-bold text-sm bg-[#232733] border border-zinc-700 transition-transform active:scale-90 shadow ${
            controllerState.a
              ? 'bg-zinc-100 text-zinc-950 border-white'
              : isPlayStation
              ? 'text-rose-400'
              : 'text-zinc-200'
          }`}
          aria-label={rightLabel}
        >
          {rightLabel}
        </button>

        {/* Bottom Button: Cross / B */}
        <button
          type="button"
          onPointerDown={handlePointerDown('b')}
          onPointerUp={handlePointerUp('b')}
          onPointerLeave={handlePointerUp('b')}
          className={`absolute bottom-2 w-11 h-11 rounded-full flex items-center justify-center font-mono font-bold text-sm bg-[#232733] border border-zinc-700 transition-transform active:scale-90 shadow ${
            controllerState.b
              ? 'bg-zinc-100 text-zinc-950 border-white'
              : isPlayStation
              ? 'text-blue-400'
              : 'text-zinc-200'
          }`}
          aria-label={bottomLabel}
        >
          {bottomLabel}
        </button>

        {/* Left Button: Square / Y */}
        <button
          type="button"
          onPointerDown={handlePointerDown('y')}
          onPointerUp={handlePointerUp('y')}
          onPointerLeave={handlePointerUp('y')}
          className={`absolute left-2 w-11 h-11 rounded-full flex items-center justify-center font-mono font-bold text-sm bg-[#232733] border border-zinc-700 transition-transform active:scale-90 shadow ${
            controllerState.y
              ? 'bg-zinc-100 text-zinc-950 border-white'
              : isPlayStation
              ? 'text-pink-400'
              : 'text-zinc-200'
          }`}
          aria-label={leftLabel}
        >
          {leftLabel}
        </button>
      </div>
    );
  };

  // Botões Select & Start Estilo Handheld
  const renderSystemButtons = () => (
    <div className="flex items-center gap-5 select-none touch-none">
      <div className="flex flex-col items-center gap-1">
        <button
          type="button"
          onPointerDown={handlePointerDown('select')}
          onPointerUp={handlePointerUp('select')}
          onPointerLeave={handlePointerUp('select')}
          className={`w-12 h-5 rounded-full border border-zinc-700 transition-all active:scale-95 ${
            controllerState.select ? 'bg-zinc-100' : 'bg-[#232733]'
          }`}
          aria-label="Select"
        />
        <span className="font-mono text-[9px] tracking-wider text-zinc-500 uppercase">SELECT</span>
      </div>

      <div className="flex flex-col items-center gap-1">
        <button
          type="button"
          onPointerDown={handlePointerDown('start')}
          onPointerUp={handlePointerUp('start')}
          onPointerLeave={handlePointerUp('start')}
          className={`w-12 h-5 rounded-full border border-zinc-700 transition-all active:scale-95 ${
            controllerState.start ? 'bg-zinc-100' : 'bg-[#232733]'
          }`}
          aria-label="Start"
        />
        <span className="font-mono text-[9px] tracking-wider text-zinc-500 uppercase">START</span>
      </div>
    </div>
  );

  if (isLandscape) {
    return (
      <div className="pointer-events-none fixed inset-0 z-30 flex justify-between items-end p-4 pb-6">
        <div className="pointer-events-auto flex flex-col gap-3">
          <button
            type="button"
            onPointerDown={handlePointerDown('l1')}
            onPointerUp={handlePointerUp('l1')}
            onPointerLeave={handlePointerUp('l1')}
            className={`w-14 h-9 rounded bg-[#1c202a]/90 border border-zinc-700 font-mono text-[11px] font-bold tracking-wider transition-all active:scale-95 ${
              controllerState.l1 ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-300'
            }`}
          >
            L1
          </button>
          {renderDPad()}
        </div>

        <div className="pointer-events-auto flex flex-col items-center gap-2 mb-2">
          {renderSystemButtons()}
        </div>

        <div className="pointer-events-auto flex flex-col items-end gap-3">
          <button
            type="button"
            onPointerDown={handlePointerDown('r1')}
            onPointerUp={handlePointerUp('r1')}
            onPointerLeave={handlePointerUp('r1')}
            className={`w-14 h-9 rounded bg-[#1c202a]/90 border border-zinc-700 font-mono text-[11px] font-bold tracking-wider transition-all active:scale-95 ${
              controllerState.r1 ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-300'
            }`}
          >
            R1
          </button>
          {renderActionButtons()}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full frosted-glass-footer pt-3 pb-safe px-4 select-none touch-none">
      {renderShoulders()}
      <div className="flex items-center justify-between px-2 py-1">
        {renderDPad()}
        {renderSystemButtons()}
        {renderActionButtons()}
      </div>
    </div>
  );
};

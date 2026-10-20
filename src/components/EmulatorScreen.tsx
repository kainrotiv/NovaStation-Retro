import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameItem, ControllerState, SaveState } from '../types/console';
import { audioService } from '../services/audioService';
import { storageService } from '../services/storageService';
import { TouchController } from './TouchController';
import {
  Play,
  RotateCcw,
  Save,
  Tv,
  Volume2,
  VolumeX,
  X,
  Sliders,
  HardDrive,
  ArrowLeft,
  Check,
} from 'lucide-react';

interface EmulatorScreenProps {
  game: GameItem;
  controllerState: ControllerState;
  onExit: () => void;
  onButtonPress: (key: keyof ControllerState, pressed: boolean) => void;
  isGamepadConnected: boolean;
}

export const EmulatorScreen: React.FC<EmulatorScreenProps> = ({
  game,
  controllerState,
  onExit,
  onButtonPress,
  isGamepadConnected,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [crtFilter, setCrtFilter] = useState(true);
  const [aspectRatio, setAspectRatio] = useState<'4:3' | '16:9'>('4:3');
  const [isMuted, setIsMuted] = useState(false);
  const [saveStates, setSaveStates] = useState<SaveState[]>([]);
  const [activeSlot, setActiveSlot] = useState(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [fps, setFps] = useState(60);
  const [isLandscape, setIsLandscape] = useState(false);
  const [touchVisible, setTouchVisible] = useState(true);

  // Estado do jogo simulado
  const gameStateRef = useRef({
    x: 160,
    y: 140,
    vx: 0,
    vy: 0,
    onGround: true,
    score: 0,
    speed: 0,
    angle: 0,
    particles: [] as { x: number; y: number; vx: number; vy: number; color: string; life: number }[],
    frameCount: 0,
    lastTime: performance.now(),
    fpsCounter: 0,
    fpsTimer: performance.now(),
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2400);
  };

  const loadSaves = useCallback(async () => {
    const saves = await storageService.getSaveStates(game.id);
    setSaveStates(saves);
  }, [game.id]);

  useEffect(() => {
    loadSaves();
  }, [loadSaves]);

  useEffect(() => {
    const checkOrientation = () => {
      setIsLandscape(window.innerWidth > window.innerHeight && window.innerWidth < 1024);
    };
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    return () => window.removeEventListener('resize', checkOrientation);
  }, []);

  // Atalhos de Teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMenuOpen((prev) => !prev);
      }
      if (e.key === 'f' || e.key === 'F') {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen().catch(() => {});
        }
      }
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          onButtonPress('up', true);
          break;
        case 'KeyS':
        case 'ArrowDown':
          onButtonPress('down', true);
          break;
        case 'KeyA':
        case 'ArrowLeft':
          onButtonPress('left', true);
          break;
        case 'KeyD':
        case 'ArrowRight':
          onButtonPress('right', true);
          break;
        case 'KeyJ':
        case 'KeyZ':
          onButtonPress('b', true);
          break;
        case 'KeyK':
        case 'KeyX':
          onButtonPress('a', true);
          break;
        case 'KeyU':
        case 'KeyC':
          onButtonPress('y', true);
          break;
        case 'KeyI':
        case 'KeyV':
          onButtonPress('x', true);
          break;
        case 'KeyQ':
          onButtonPress('l1', true);
          break;
        case 'KeyE':
          onButtonPress('r1', true);
          break;
        case 'Enter':
          onButtonPress('start', true);
          break;
        case 'ShiftRight':
        case 'ShiftLeft':
          onButtonPress('select', true);
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          onButtonPress('up', false);
          break;
        case 'KeyS':
        case 'ArrowDown':
          onButtonPress('down', false);
          break;
        case 'KeyA':
        case 'ArrowLeft':
          onButtonPress('left', false);
          break;
        case 'KeyD':
        case 'ArrowRight':
          onButtonPress('right', false);
          break;
        case 'KeyJ':
        case 'KeyZ':
          onButtonPress('b', false);
          break;
        case 'KeyK':
        case 'KeyX':
          onButtonPress('a', false);
          break;
        case 'KeyU':
        case 'KeyC':
          onButtonPress('y', false);
          break;
        case 'KeyI':
        case 'KeyV':
          onButtonPress('x', false);
          break;
        case 'KeyQ':
          onButtonPress('l1', false);
          break;
        case 'KeyE':
          onButtonPress('r1', false);
          break;
        case 'Enter':
          onButtonPress('start', false);
          break;
        case 'ShiftRight':
        case 'ShiftLeft':
          onButtonPress('select', false);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [onButtonPress]);

  const handleSaveState = async (slot: number) => {
    audioService.playSave();
    const canvas = canvasRef.current;
    const thumbnail = canvas ? canvas.toDataURL('image/jpeg', 0.6) : undefined;

    const newSave: SaveState = {
      id: `${game.id}_slot_${slot}`,
      gameId: game.id,
      slot,
      date: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      thumbnail,
      stateData: { ...gameStateRef.current },
    };

    await storageService.saveState(newSave);
    await loadSaves();
    showToast(`Estado salvo no Bloco ${slot}`);
  };

  const handleLoadState = (slot: number) => {
    const found = saveStates.find((s) => s.slot === slot);
    if (found && found.stateData) {
      audioService.playSelect();
      gameStateRef.current = { ...found.stateData };
      showToast(`Bloco ${slot} restaurado`);
      setIsMenuOpen(false);
    } else {
      showToast(`Nenhum dado no Bloco ${slot}`);
    }
  };

  const handleReset = () => {
    audioService.playBoot(game.system);
    gameStateRef.current = {
      x: 160,
      y: 140,
      vx: 0,
      vy: 0,
      onGround: true,
      score: 0,
      speed: 0,
      angle: 0,
      particles: [],
      frameCount: 0,
      lastTime: performance.now(),
      fpsCounter: 0,
      fpsTimer: performance.now(),
    };
    showToast('Hardware Reiniciado');
    setIsMenuOpen(false);
  };

  // Render Loop 60 FPS
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const baseWidth = game.system === 'ps2' ? 640 : game.system === 'ps1' ? 320 : 256;
    const baseHeight = game.system === 'ps2' ? 448 : game.system === 'ps1' ? 240 : 224;

    canvas.width = baseWidth;
    canvas.height = baseHeight;

    const render = () => {
      const state = gameStateRef.current;
      state.frameCount++;

      state.fpsCounter++;
      const now = performance.now();
      if (now - state.fpsTimer >= 1000) {
        setFps(state.fpsCounter);
        state.fpsCounter = 0;
        state.fpsTimer = now;
      }

      if (!isMenuOpen) {
        if (game.system === 'snes') {
          if (controllerState.left) state.vx = -2.6;
          else if (controllerState.right) state.vx = 2.6;
          else state.vx *= 0.8;

          if ((controllerState.b || controllerState.a) && state.onGround) {
            state.vy = -6.5;
            state.onGround = false;
            for (let i = 0; i < 4; i++) {
              state.particles.push({
                x: state.x + 8,
                y: state.y + 16,
                vx: (Math.random() - 0.5) * 2,
                vy: Math.random() * -1,
                color: '#a78bfa',
                life: 15,
              });
            }
          }

          state.vy += 0.35;
          state.x += state.vx;
          state.y += state.vy;

          const groundY = baseHeight - 48;
          if (state.y >= groundY) {
            state.y = groundY;
            state.vy = 0;
            state.onGround = true;
          }

          if (state.x < 16) state.x = 16;
          if (state.x > baseWidth - 32) state.x = baseWidth - 32;

          if (controllerState.y) {
            state.particles.push({
              x: state.x + 18,
              y: state.y + 6,
              vx: 3,
              vy: (Math.random() - 0.5) * 1.5,
              color: '#38bdf8',
              life: 10,
            });
          }
        } else if (game.system === 'ps1') {
          if (controllerState.a || controllerState.b) {
            state.speed = Math.min(state.speed + 0.15, 6);
          } else {
            state.speed = Math.max(state.speed - 0.05, 0);
          }

          if (controllerState.left) state.angle -= 0.04;
          if (controllerState.right) state.angle += 0.04;

          state.x += Math.sin(state.angle) * state.speed;
          state.y -= Math.cos(state.angle) * state.speed;

          if (state.speed > 1 && Math.random() < 0.35) {
            state.particles.push({
              x: baseWidth / 2 + (Math.random() - 0.5) * 8,
              y: baseHeight - 32,
              vx: (Math.random() - 0.5) * 1,
              vy: 2,
              color: '#94a3b8',
              life: 18,
            });
          }
        } else {
          if (controllerState.up) state.y -= 3;
          if (controllerState.down) state.y += 3;
          if (controllerState.left) state.x -= 3;
          if (controllerState.right) state.x += 3;

          if (state.x < 30) state.x = 30;
          if (state.x > baseWidth - 30) state.x = baseWidth - 30;
          if (state.y < 30) state.y = 30;
          if (state.y > baseHeight - 30) state.y = baseHeight - 30;

          if (controllerState.x || controllerState.a) {
            state.particles.push({
              x: state.x,
              y: state.y,
              vx: (Math.random() - 0.5) * 7,
              vy: (Math.random() - 0.5) * 7,
              color: '#00f0ff',
              life: 22,
            });
          }
        }
      }

      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        if (p.life <= 0) state.particles.splice(i, 1);
      }

      ctx.clearRect(0, 0, baseWidth, baseHeight);

      if (game.system === 'snes') {
        const grad = ctx.createLinearGradient(0, 0, 0, baseHeight);
        grad.addColorStop(0, '#15132d');
        grad.addColorStop(0.5, '#3b1772');
        grad.addColorStop(1, '#631435');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, baseWidth, baseHeight);

        ctx.fillStyle = '#220d4d';
        ctx.beginPath();
        ctx.moveTo(0, baseHeight - 60);
        for (let i = 0; i <= baseWidth; i += 32) {
          ctx.lineTo(i, baseHeight - 60 - Math.sin((i + state.frameCount) * 0.02) * 16);
        }
        ctx.lineTo(baseWidth, baseHeight);
        ctx.lineTo(0, baseHeight);
        ctx.fill();

        ctx.fillStyle = '#2e3342';
        ctx.fillRect(0, baseHeight - 32, baseWidth, 32);
        ctx.fillStyle = '#10b981';
        ctx.fillRect(0, baseHeight - 36, baseWidth, 4);

        ctx.fillStyle = '#7c3aed';
        ctx.fillRect(state.x, state.y, 16, 20);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(state.x + 4, state.y + 4, 8, 4);

        if (controllerState.y) {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(state.x + 16, state.y + 8, 14, 3);
        }

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '8px "JetBrains Mono", monospace';
        ctx.fillText(`SNES · 60 FPS · ${game.title.toUpperCase()}`, 8, 14);
        ctx.fillText(`STAGE 01 · 256x224`, 8, 24);
      } else if (game.system === 'ps1') {
        ctx.fillStyle = '#0a0e17';
        ctx.fillRect(0, 0, baseWidth, baseHeight);

        const horizon = baseHeight * 0.45;
        const skyGrad = ctx.createLinearGradient(0, 0, 0, horizon);
        skyGrad.addColorStop(0, '#02040a');
        skyGrad.addColorStop(1, '#111827');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, baseWidth, horizon);

        ctx.fillStyle = '#171f2e';
        ctx.beginPath();
        ctx.moveTo(baseWidth * 0.4, horizon);
        ctx.lineTo(baseWidth * 0.6, horizon);
        ctx.lineTo(baseWidth + 40, baseHeight);
        ctx.lineTo(-40, baseHeight);
        ctx.fill();

        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 2;
        const offset = (state.frameCount * (state.speed || 3)) % 30;
        for (let y = horizon; y < baseHeight; y += 12) {
          const progress = (y - horizon) / (baseHeight - horizon);
          const py = y + offset * progress;
          if (py < baseHeight) {
            const w = progress * 60;
            ctx.beginPath();
            ctx.moveTo(baseWidth / 2 - w, py);
            ctx.lineTo(baseWidth / 2 + w, py);
            ctx.stroke();
          }
        }

        ctx.fillStyle = '#dc2626';
        const carX = baseWidth / 2 - 18 + Math.sin(state.angle) * 40;
        const carY = baseHeight - 38;
        ctx.fillRect(carX, carY, 36, 16);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(carX + 4, carY - 6, 28, 8);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(carX + 6, carY - 4, 24, 4);

        ctx.fillStyle = controllerState.b ? '#ff0000' : '#7f1d1d';
        ctx.fillRect(carX + 2, carY + 8, 6, 4);
        ctx.fillRect(carX + 28, carY + 8, 6, 4);

        ctx.fillStyle = '#93c5fd';
        ctx.font = '9px "JetBrains Mono", monospace';
        ctx.fillText(`PLAYSTATION · ${Math.round(state.speed * 32)} KM/H · 320x240`, 10, 16);
      } else {
        ctx.fillStyle = '#02050c';
        ctx.fillRect(0, 0, baseWidth, baseHeight);

        ctx.strokeStyle = 'rgba(2, 132, 199, 0.2)';
        ctx.lineWidth = 1;
        const gridSize = 32;
        for (let x = 0; x < baseWidth; x += gridSize) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, baseHeight);
          ctx.stroke();
        }
        for (let y = 0; y < baseHeight; y += gridSize) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(baseWidth, y);
          ctx.stroke();
        }

        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(state.x, state.y, 22, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(state.x - 8, state.y - 8, 16, 16);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(state.x, state.y, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(state.x - 14, state.y - 4, 4, 8);
        ctx.fillRect(state.x + 10, state.y - 4, 4, 8);

        ctx.fillStyle = '#38bdf8';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText(`EMOTION ENGINE · 60.0 FPS · 640x448`, 14, 20);
      }

      for (const p of state.particles) {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 3, 3);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [game.system, game.title, controllerState, isMenuOpen]);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between bg-[#0a0c10] select-none overflow-hidden">
      {/* Toast Notifier */}
      {toastMessage && (
        <div className="absolute top-4 z-50 px-3.5 py-1.5 bg-zinc-900 text-zinc-100 border border-zinc-700 rounded-md shadow-2xl font-mono text-xs flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          {toastMessage}
        </div>
      )}

      {/* Studio Header Bar */}
      <div className="w-full h-11 frosted-glass-header px-4 sm:px-8 flex items-center justify-between z-20 shrink-0 font-mono text-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              audioService.playBack();
              onExit();
            }}
            className="flex items-center gap-1.5 text-zinc-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>SAIR [ESC]</span>
          </button>
          <span className="text-zinc-600">·</span>
          <span className="font-bold text-white truncate max-w-[160px] sm:max-w-xs">{game.title}</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-emerald-400 font-semibold">{fps}.0 FPS</span>
          <span className="text-zinc-600">·</span>

          {/* CRT Filter */}
          <button
            onClick={() => {
              setCrtFilter(!crtFilter);
              showToast(crtFilter ? 'CRT Scanlines OFF' : 'CRT Scanlines ON');
            }}
            className={`px-2 py-0.5 rounded border text-[11px] transition-colors ${
              crtFilter ? 'border-zinc-500 bg-zinc-800 text-zinc-100' : 'border-zinc-800 text-zinc-500'
            }`}
          >
            CRT
          </button>

          {/* Mute */}
          <button
            onClick={() => {
              const next = !isMuted;
              setIsMuted(next);
              audioService.setMuted(next);
              showToast(next ? 'Áudio Mudo' : 'Áudio Ativo');
            }}
            className="p-1 rounded text-zinc-400 hover:text-white transition-colors"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Menu */}
          <button
            onClick={() => {
              audioService.playSelect();
              setIsMenuOpen(true);
            }}
            className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors flex items-center gap-1"
          >
            <Sliders className="w-3 h-3" />
            <span>MENU</span>
          </button>
        </div>
      </div>

      {/* Monitor Display Frame */}
      <div className="relative flex-1 w-full flex items-center justify-center bg-[#07090d] overflow-hidden p-2 sm:p-4">
        <div
          className={`relative max-w-full max-h-full flex items-center justify-center overflow-hidden border-2 border-zinc-800 bg-black shadow-2xl rounded-sm ${
            aspectRatio === '4:3' ? 'aspect-[4/3]' : 'aspect-[16/9]'
          }`}
          style={{ width: aspectRatio === '4:3' ? 'min(100%, 720px)' : 'min(100%, 960px)' }}
        >
          <canvas
            ref={canvasRef}
            className="w-full h-full object-contain image-rendering-pixelated bg-black"
          />

          {/* Shader CRT Scanlines */}
          {crtFilter && (
            <div
              className="pointer-events-none absolute inset-0 z-10 opacity-70"
              style={{
                background:
                  'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.45) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.03), rgba(0, 255, 0, 0.01), rgba(0, 0, 255, 0.03))',
                backgroundSize: '100% 3px, 6px 100%',
              }}
            />
          )}

          {crtFilter && (
            <div className="pointer-events-none absolute inset-0 z-10 shadow-[inset_0_0_60px_rgba(0,0,0,0.85)]" />
          )}
        </div>
      </div>

      {/* Controles Touch */}
      {touchVisible && (
        <TouchController
          system={game.system}
          controllerState={controllerState}
          onButtonPress={onButtonPress}
          onMenuClick={() => setIsMenuOpen(true)}
          isLandscape={isLandscape}
        />
      )}

      {/* Quick Menu / Memory Card Manager */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 frosted-glass-modal-backdrop animate-fade-in">
          <div className="w-full max-w-md frosted-glass-modal-card rounded-2xl p-6 space-y-5 font-mono">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white tracking-wider">SISTEMA PAUSADO</h3>
                <p className="text-[11px] text-zinc-400 mt-0.5">{game.title}</p>
              </div>
              <button
                onClick={() => {
                  audioService.playBack();
                  setIsMenuOpen(false);
                }}
                className="p-1 rounded text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Memory Card Slots */}
            <div className="space-y-2">
              <div className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-zinc-300" />
                BLOCOS DE MEMÓRIA (SAVE STATES)
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3].map((slot) => {
                  const save = saveStates.find((s) => s.slot === slot);
                  return (
                    <button
                      key={slot}
                      onClick={() => setActiveSlot(slot)}
                      className={`p-2.5 rounded border text-left transition-all ${
                        activeSlot === slot
                          ? 'border-zinc-300 bg-zinc-800 text-white'
                          : 'border-zinc-800 bg-[#0c0e14] text-zinc-500 hover:border-zinc-700'
                      }`}
                    >
                      <div className="text-xs font-bold">BLOCO {slot}</div>
                      <div className="text-[10px] text-zinc-400 truncate mt-0.5">
                        {save ? save.date : 'LIVRE'}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2 pt-1 text-xs">
                <button
                  onClick={() => handleSaveState(activeSlot)}
                  className="flex-1 py-2 bg-zinc-200 hover:bg-white text-zinc-950 font-bold rounded flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  GRAVAR NO BLOCO
                </button>
                <button
                  onClick={() => handleLoadState(activeSlot)}
                  className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold rounded flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  RESTAURAR
                </button>
              </div>
            </div>

            {/* Configurações de Monitor */}
            <div className="space-y-2 border-t border-zinc-800 pt-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">SCANLINES CRT</span>
                <button
                  onClick={() => setCrtFilter(!crtFilter)}
                  className={`px-2.5 py-1 rounded text-xs transition-colors ${
                    crtFilter ? 'bg-zinc-200 text-zinc-950 font-bold' : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {crtFilter ? 'ATIVADO' : 'DESATIVADO'}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-zinc-400">PROPORÇÃO</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => setAspectRatio('4:3')}
                    className={`px-2 py-0.5 rounded text-[11px] ${
                      aspectRatio === '4:3' ? 'bg-zinc-200 text-zinc-950 font-bold' : 'text-zinc-500'
                    }`}
                  >
                    4:3 RETRÔ
                  </button>
                  <button
                    onClick={() => setAspectRatio('16:9')}
                    className={`px-2 py-0.5 rounded text-[11px] ${
                      aspectRatio === '16:9' ? 'bg-zinc-200 text-zinc-950 font-bold' : 'text-zinc-500'
                    }`}
                  >
                    16:9 WIDE
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-zinc-400">TOUCHPAD TOUCH</span>
                <button
                  onClick={() => setTouchVisible(!touchVisible)}
                  className={`px-2.5 py-1 rounded text-xs transition-colors ${
                    touchVisible ? 'bg-zinc-200 text-zinc-950 font-bold' : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {touchVisible ? 'VISÍVEL' : 'OCULTO'}
                </button>
              </div>
            </div>

            {/* Ações */}
            <div className="flex gap-2 pt-2 border-t border-zinc-800 text-xs">
              <button
                onClick={handleReset}
                className="flex-1 py-2 border border-zinc-700 hover:bg-zinc-800 text-zinc-300 rounded flex items-center justify-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                REINICIAR
              </button>
              <button
                onClick={() => {
                  audioService.playSelect();
                  setIsMenuOpen(false);
                }}
                className="flex-1 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-bold rounded transition-colors"
              >
                RETOMAR JOGO
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

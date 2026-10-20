import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ConsoleSystem, GameItem, GamepadInfo } from '../types/console';
import { audioService } from '../services/audioService';
import {
  Gamepad2,
  Play,
  Upload,
  HardDrive,
  Trash2,
  Sliders,
  Disc,
  Layers,
  Search,
  Check,
  ChevronRight,
  Monitor,
  Volume2,
} from 'lucide-react';

interface ConsoleDashboardProps {
  games: GameItem[];
  onSelectGame: (game: GameItem) => void;
  onOpenUploader: () => void;
  onDeleteCustomGame: (id: string) => void;
  gamepadInfo: GamepadInfo;
}

export const ConsoleDashboard: React.FC<ConsoleDashboardProps> = ({
  games,
  onSelectGame,
  onOpenUploader,
  onDeleteCustomGame,
  gamepadInfo,
}) => {
  const [activeSystem, setActiveSystem] = useState<'all' | ConsoleSystem>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTime, setCurrentTime] = useState('');
  const listRef = useRef<HTMLDivElement | null>(null);

  // Relógio do Sistema em tempo real
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Filtra lista de jogos
  const filteredGames = useMemo(() => {
    return games.filter((g) => {
      const matchesSystem = activeSystem === 'all' || g.system === activeSystem;
      const matchesSearch =
        !searchQuery ||
        g.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.genre.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSystem && matchesSearch;
    });
  }, [games, activeSystem, searchQuery]);

  // Garante que o índice selecionado é válido
  useEffect(() => {
    if (selectedIndex >= filteredGames.length) {
      setSelectedIndex(Math.max(0, filteredGames.length - 1));
    }
  }, [filteredGames.length, selectedIndex]);

  const currentGame = filteredGames[selectedIndex] || filteredGames[0];

  const handleSelectGameIndex = (index: number) => {
    audioService.playMove();
    setSelectedIndex(index);
  };

  // Rolagem suave da lista para manter o item selecionado em foco
  useEffect(() => {
    if (listRef.current) {
      const activeEl = listRef.current.children[selectedIndex] as HTMLElement;
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  // Navegação rápida por teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        if (selectedIndex > 0) {
          handleSelectGameIndex(selectedIndex - 1);
        }
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        if (selectedIndex < filteredGames.length - 1) {
          handleSelectGameIndex(selectedIndex + 1);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (currentGame) {
          audioService.playBoot(currentGame.system);
          onSelectGame(currentGame);
        }
      } else if ((e.metaKey || e.ctrlKey) && (e.key === 'o' || e.key === 'O')) {
        e.preventDefault();
        onOpenUploader();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, filteredGames.length, currentGame, onSelectGame, onOpenUploader]);

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between bg-[#0b0d13] text-zinc-100 selection:bg-zinc-800 overflow-hidden">
      {/* macOS/iOS Ambient Wallpaper Mesh for Frosted Glass Refraction */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute top-[-10%] left-[15%] w-[600px] h-[600px] rounded-full bg-indigo-950/20 blur-[130px]" />
        <div className="absolute bottom-[-10%] right-[10%] w-[550px] h-[550px] rounded-full bg-slate-800/25 blur-[140px]" />
        <div className="absolute top-[40%] right-[25%] w-[450px] h-[450px] rounded-full bg-sky-950/15 blur-[120px]" />
      </div>

      {/* =========================================================================
          TOP SYSTEM STATUS BAR (Analogue OS / Steam Deck Studio Style)
          ========================================================================= */}
      <header className="relative z-30 h-14 frosted-glass-header px-4 sm:px-8 flex items-center justify-between gap-4">
        {/* Brand & Hardware Revision */}
        <div className="flex items-center gap-4 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-sm bg-zinc-200" />
            <span className="font-mono text-xs font-bold tracking-[0.25em] text-zinc-100 uppercase">
              NOVASTATION OS
            </span>
          </div>
          <span className="hidden md:inline font-mono text-[10px] text-zinc-500 tracking-wider">
            BUILD 26.4 · MACOS/IOS
          </span>
        </div>

        {/* Console Architecture Switcher Tabs */}
        <nav className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => {
              audioService.playMove();
              setActiveSystem('all');
              setSelectedIndex(0);
            }}
            className={`px-3 py-1 text-xs font-mono tracking-wider transition-colors border-b-2 ${
              activeSystem === 'all'
                ? 'border-zinc-200 text-zinc-100 font-semibold'
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            TODOS ({games.length})
          </button>
          <button
            onClick={() => {
              audioService.playMove();
              setActiveSystem('snes');
              setSelectedIndex(0);
            }}
            className={`px-3 py-1 text-xs font-mono tracking-wider transition-colors border-b-2 flex items-center gap-1.5 ${
              activeSystem === 'snes'
                ? 'border-purple-500 text-purple-300 font-semibold'
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
            SNES 16-BIT
          </button>
          <button
            onClick={() => {
              audioService.playMove();
              setActiveSystem('ps1');
              setSelectedIndex(0);
            }}
            className={`px-3 py-1 text-xs font-mono tracking-wider transition-colors border-b-2 flex items-center gap-1.5 ${
              activeSystem === 'ps1'
                ? 'border-blue-500 text-blue-300 font-semibold'
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            PS1 32-BIT
          </button>
          <button
            onClick={() => {
              audioService.playMove();
              setActiveSystem('ps2');
              setSelectedIndex(0);
            }}
            className={`px-3 py-1 text-xs font-mono tracking-wider transition-colors border-b-2 flex items-center gap-1.5 ${
              activeSystem === 'ps2'
                ? 'border-sky-400 text-sky-300 font-semibold'
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
            PS2 128-BIT
          </button>
        </nav>

        {/* Status Indicators & Clock */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Controller Indicator */}
          <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-zinc-400">
            <Gamepad2 className="w-3.5 h-3.5 text-zinc-300" />
            <span>
              {gamepadInfo.connected
                ? gamepadInfo.type === 'playstation'
                  ? 'DUALSENSE'
                  : gamepadInfo.type === 'xbox'
                  ? 'XBOX GAMEPAD'
                  : 'BT GAMEPAD'
                : 'KEYBOARD / TOUCH'}
            </span>
          </div>

          {/* Import ROM Trigger */}
          <button
            onClick={() => {
              audioService.playSelect();
              onOpenUploader();
            }}
            className="px-3 py-1.5 rounded bg-zinc-200 hover:bg-white text-zinc-950 text-xs font-mono font-bold tracking-wider transition-colors flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>+ IMPORTAR ROM</span>
          </button>

          {/* Live System Time */}
          <span className="font-mono text-xs text-zinc-400 tracking-wider">
            {currentTime || '12:00'}
          </span>
        </div>
      </header>

      {/* =========================================================================
          MAIN STAGE: 2-COLUMN INDUSTRIAL LAYOUT
          Left: Library Explorer / Right: Physical Hardware Stage & Spec Sheet
          ========================================================================= */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* ==========================================================
            COLUNA 1 (5 colunas): LISTA DE JOGOS E BIBLIOTECA
            ========================================================== */}
        <div className="lg:col-span-5 flex flex-col justify-between frosted-glass-panel rounded-2xl p-4 overflow-hidden">
          {/* Busca e Filtro */}
          <div className="space-y-3 pb-3 border-b border-zinc-800/80">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                BIBLIOTECA LOCAL · {filteredGames.length} TÍTULOS
              </span>
              <span className="font-mono text-[10px] text-zinc-500">
                [ ↑ / ↓ ] NAVEGAR
              </span>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrar por nome ou gênero..."
                className="w-full bg-[#0a0c10] border border-zinc-800 rounded-lg pl-9 pr-3 py-1.5 text-xs font-mono text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
              />
            </div>
          </div>

          {/* Lista de Jogos com rolagem suave */}
          <div
            ref={listRef}
            className="flex-1 overflow-y-auto space-y-1.5 my-3 pr-1 scrollbar-none max-h-[440px]"
          >
            {filteredGames.map((game, index) => {
              const isSelected = index === selectedIndex;
              return (
                <button
                  key={game.id}
                  onClick={() => handleSelectGameIndex(index)}
                  className={`w-full text-left p-3 rounded-lg border transition-all flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-zinc-800/90 border-zinc-500 text-white shadow-md'
                      : 'bg-[#0e1015]/60 border-zinc-900 text-zinc-400 hover:border-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate">
                    {/* Indicador de Sistema */}
                    <div
                      className="w-2 h-7 rounded-sm shrink-0"
                      style={{
                        backgroundColor:
                          game.system === 'snes'
                            ? '#7c3aed'
                            : game.system === 'ps1'
                            ? '#2563eb'
                            : '#0284c7',
                      }}
                    />
                    <div className="truncate">
                      <div className="font-bold text-xs truncate leading-tight">
                        {game.title}
                      </div>
                      <div className="font-mono text-[10px] text-zinc-500 truncate mt-0.5">
                        {game.system.toUpperCase()} · {game.genre}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-[10px] text-zinc-500">
                      {game.year}
                    </span>
                    {isSelected && (
                      <ChevronRight className="w-3.5 h-3.5 text-zinc-300" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Rodapé da Coluna com Status de Memória */}
          <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between font-mono text-[10px] text-zinc-500">
            <span className="flex items-center gap-1">
              <HardDrive className="w-3 h-3 text-zinc-400" />
              MEMORY CARD: 8MB (7.4MB LIVRE)
            </span>
            <span>STORAGE LOCAL: OK</span>
          </div>
        </div>

        {/* ==========================================================
            COLUNA 2 (7 colunas): PALCO DE HARDWARE & CARTUCHO AUTÊNTICO
            ========================================================== */}
        <div className="lg:col-span-7 flex flex-col justify-between frosted-glass-panel rounded-2xl p-6 overflow-hidden">
          {currentGame ? (
            <div className="space-y-6">
              {/* Header do Jogo Selecionado com Código Serial Real */}
              <div className="flex items-start justify-between border-b border-zinc-800 pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-[10px] font-bold tracking-widest text-zinc-400 uppercase">
                      {currentGame.system === 'snes'
                        ? 'SUPER NINTENDO ENTERTAINMENT SYSTEM'
                        : currentGame.system === 'ps1'
                        ? 'SONY PLAYSTATION 32-BIT CD-ROM'
                        : 'SONY PLAYSTATION 2 EMOTION ENGINE'}
                    </span>
                    <span className="font-mono text-[10px] text-zinc-600">·</span>
                    <span className="font-mono text-[10px] text-zinc-400">
                      {currentGame.cartridgeDesign?.serialCode || 'USER-ROM-01'}
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    {currentGame.title}
                  </h1>
                  <p className="text-xs text-zinc-400 mt-1">
                    Desenvolvido por {currentGame.developer} · Lançamento em {currentGame.year}
                  </p>
                </div>

                {/* Badge de Mídia */}
                <div className="hidden sm:flex flex-col items-end">
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 font-semibold uppercase">
                    {currentGame.mediaFormat.split(' ')[0]}
                  </span>
                  <span className="font-mono text-[9px] text-zinc-500 mt-1">
                    {currentGame.size}
                  </span>
                </div>
              </div>

              {/* Mockup Físico de Cartucho / Caixa Jewel Case Autêntica */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                {/* Visual Cartucho / Disco */}
                <div className="sm:col-span-5 flex justify-center">
                  {currentGame.system === 'snes' ? (
                    /* Cartucho Físico Super Nintendo 16-Bit com chanfros, logo 4 cores e pino dourado */
                    <div className="w-52 h-44 rounded-t-xl bg-[#3c414c] border-2 border-[#2b2f38] shadow-2xl relative flex flex-col justify-between p-3 select-none">
                      {/* Ranhuras de pegada superior do cartucho SNES */}
                      <div className="flex justify-center gap-1.5 pt-1">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                          <div key={i} className="w-4 h-1.5 bg-[#262a32] rounded-full shadow-inner" />
                        ))}
                      </div>

                      {/* Rótulo Central do Cartucho com Logo das 4 Cores */}
                      <div className="w-full bg-[#1b1e26] border border-zinc-700/80 rounded-md p-2 shadow-inner">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-1 mb-1">
                          {/* 4 dots clássicos do Super Famicom / SNES */}
                          <div className="flex gap-1">
                            <span className="w-2 h-2 rounded-full bg-[#e52521]" />
                            <span className="w-2 h-2 rounded-full bg-[#009e42]" />
                            <span className="w-2 h-2 rounded-full bg-[#0078bf]" />
                            <span className="w-2 h-2 rounded-full bg-[#ffc600]" />
                          </div>
                          <span className="font-mono text-[8px] text-zinc-400 font-bold">SUPER NINTENDO</span>
                        </div>
                        <div className="font-bold text-xs text-white truncate text-center py-1">
                          {currentGame.title}
                        </div>
                        <div className="flex items-center justify-between pt-1 font-mono text-[7px] text-zinc-500">
                          <span>{currentGame.cartridgeDesign?.serialCode}</span>
                          <span className="text-purple-400 font-semibold">{currentGame.cartridgeDesign?.chipBadge}</span>
                        </div>
                      </div>

                      {/* Conector dourado inferior */}
                      <div className="h-2 bg-[#b8973b] border-t border-[#8c7023] rounded-b-sm flex justify-center gap-0.5">
                        {[...Array(24)].map((_, i) => (
                          <div key={i} className="w-1 h-full bg-[#705819]" />
                        ))}
                      </div>
                    </div>
                  ) : currentGame.system === 'ps1' ? (
                    /* Jewel Case CD-ROM PlayStation 1 com estojo de acrílico e lombada estriada */
                    <div className="w-48 h-48 rounded bg-[#161a22] border-2 border-zinc-700/80 shadow-2xl relative flex overflow-hidden select-none">
                      {/* Lombada preta canelada clássica do CD PS1 */}
                      <div className="w-5 h-full bg-[#1e232e] border-r border-zinc-700 flex flex-col justify-between py-2 items-center">
                        <div className="flex flex-col gap-1">
                          {[...Array(12)].map((_, i) => (
                            <div key={i} className="w-3 h-1 bg-zinc-800" />
                          ))}
                        </div>
                        <span className="font-mono text-[7px] text-zinc-500 [writing-mode:vertical-rl] tracking-widest">
                          {currentGame.cartridgeDesign?.serialCode}
                        </span>
                      </div>

                      {/* Capa Frontal do CD com Geometria PlayStation */}
                      <div className="flex-1 p-3 flex flex-col justify-between bg-gradient-to-br from-[#1b2230] to-[#0c0e14]">
                        <div className="flex items-center justify-between border-b border-zinc-700/80 pb-1">
                          <span className="font-mono text-[9px] font-bold text-blue-400">PlayStation</span>
                          {/* Símbolos icônicos ▲ ◯ ✕ ▢ */}
                          <span className="font-mono text-[8px] text-zinc-400 tracking-wider">▲ ◯ ✕ ▢</span>
                        </div>

                        <div className="text-center py-2">
                          <Disc className="w-10 h-10 text-blue-400/80 mx-auto mb-1 animate-spin-slow" />
                          <div className="font-bold text-xs text-white leading-tight">{currentGame.title}</div>
                        </div>

                        <div className="font-mono text-[8px] text-zinc-500 border-t border-zinc-800 pt-1 flex justify-between">
                          <span>COMPACT DISC</span>
                          <span>NTSC-U</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Estojo Amaray DVD-ROM PlayStation 2 com faixa azul vertical */
                    <div className="w-44 h-56 rounded-r bg-[#0b101b] border-2 border-zinc-800 shadow-2xl relative flex overflow-hidden select-none">
                      {/* Faixa azul clássica PS2 */}
                      <div className="w-4 h-full bg-[#002f6c] border-r border-sky-600/50 flex items-center justify-center">
                        <span className="font-mono text-[8px] font-bold text-sky-200 [writing-mode:vertical-rl] tracking-widest">
                          PlayStation 2
                        </span>
                      </div>

                      {/* Encarte frontal DVD */}
                      <div className="flex-1 p-3 flex flex-col justify-between bg-gradient-to-b from-[#10192b] to-[#080d16]">
                        <div className="border-b border-zinc-800 pb-1 flex justify-between items-center">
                          <span className="font-mono text-[8px] text-sky-400 font-bold">EMOTION ENGINE</span>
                          <span className="font-mono text-[8px] text-zinc-500">DVD-ROM</span>
                        </div>

                        <div className="text-center py-4">
                          <div className="w-12 h-12 rounded-full border border-sky-500/40 mx-auto mb-2 flex items-center justify-center bg-sky-950/30">
                            <Layers className="w-6 h-6 text-sky-400" />
                          </div>
                          <div className="font-bold text-xs text-white">{currentGame.title}</div>
                          <div className="font-mono text-[9px] text-sky-400 mt-1">128-BIT SYSTEM</div>
                        </div>

                        <div className="font-mono text-[7px] text-zinc-500 border-t border-zinc-800 pt-1 flex justify-between">
                          <span>{currentGame.cartridgeDesign?.serialCode}</span>
                          <span>60 FPS</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Especificações de Engenharia e Hardware */}
                <div className="sm:col-span-7 space-y-3 font-mono text-xs">
                  <div className="frosted-glass-subpanel rounded-xl p-3 space-y-2">
                    <div className="text-[10px] text-zinc-500 tracking-wider uppercase font-bold">
                      ESPECIFICAÇÕES DA PLATAFORMA
                    </div>
                    <div className="flex justify-between text-zinc-300 text-[11px] border-b border-zinc-900 pb-1">
                      <span className="text-zinc-500">RESOLUÇÃO NATIVA</span>
                      <span>{currentGame.nativeResolution}</span>
                    </div>
                    <div className="flex justify-between text-zinc-300 text-[11px] border-b border-zinc-900 pb-1">
                      <span className="text-zinc-500">SISTEMA DE ÁUDIO</span>
                      <span className="truncate max-w-[190px]">{currentGame.soundChip}</span>
                    </div>
                    <div className="flex justify-between text-zinc-300 text-[11px] border-b border-zinc-900 pb-1">
                      <span className="text-zinc-500">FORMATO DE MÍDIA</span>
                      <span>{currentGame.mediaFormat}</span>
                    </div>
                    <div className="flex justify-between text-zinc-300 text-[11px]">
                      <span className="text-zinc-500">ESTADO DA ROM</span>
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <Check className="w-3 h-3" /> VERIFICADA (60 FPS)
                      </span>
                    </div>
                  </div>

                  <p className="font-sans text-xs text-zinc-300 leading-relaxed pt-1">
                    {currentGame.description}
                  </p>
                </div>
              </div>

              {/* Botões de Ação Imediata */}
              <div className="flex items-center gap-3 pt-4 border-t border-zinc-800">
                <button
                  onClick={() => {
                    audioService.playBoot(currentGame.system);
                    onSelectGame(currentGame);
                  }}
                  className="px-6 py-3 bg-zinc-100 hover:bg-white text-zinc-950 font-mono font-bold text-xs tracking-wider rounded-lg transition-all flex items-center gap-2 active:scale-95 shadow-lg"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>INICIAR EMULAÇÃO [ENTER]</span>
                </button>

                {!currentGame.isBuiltIn && (
                  <button
                    onClick={() => onDeleteCustomGame(currentGame.id)}
                    className="p-3 rounded-lg border border-red-900/60 bg-red-950/30 text-red-400 hover:bg-red-900/50 transition-colors"
                    title="Excluir ROM da Biblioteca"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-16 space-y-2">
              <p className="font-mono text-xs text-zinc-500">NENHUM JOGO CORRESPONDENTE</p>
            </div>
          )}
        </div>
      </main>

      {/* =========================================================================
          BOTTOM CONTROL STRIP (Figma Console Controller Prompts)
          ========================================================================= */}
      <footer className="relative z-20 h-10 frosted-glass-footer px-4 sm:px-8 flex items-center justify-between font-mono text-[11px] text-zinc-400">
        <div className="flex items-center gap-4 sm:gap-6">
          <span className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-200 text-[10px]">
              ENTER
            </kbd>
            <span>INICIAR</span>
          </span>
          <span className="hidden sm:flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-200 text-[10px]">
              ↑ / ↓
            </kbd>
            <span>SELECIONAR</span>
          </span>
          <span className="hidden md:flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-200 text-[10px]">
              ⌘+O
            </kbd>
            <span>IMPORTAR ROM</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-zinc-500 hidden sm:inline">
            COMPATÍVEL: SAFARI IOS · MACOS · CHROME
          </span>
          <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            SISTEMA PRONTO
          </span>
        </div>
      </footer>
    </div>
  );
};

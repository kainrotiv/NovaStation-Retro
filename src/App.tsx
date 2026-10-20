import React, { useState, useEffect, useCallback } from 'react';
import { GameItem, ControllerState } from './types/console';
import { BUILT_IN_GAMES } from './data/builtInGames';
import { storageService } from './services/storageService';
import { audioService } from './services/audioService';
import { useGamepad } from './hooks/useGamepad';
import { ConsoleDashboard } from './components/ConsoleDashboard';
import { EmulatorScreen } from './components/EmulatorScreen';
import { RomUploaderModal } from './components/RomUploaderModal';

export default function App() {
  const [games, setGames] = useState<GameItem[]>(BUILT_IN_GAMES);
  const [activeGame, setActiveGame] = useState<GameItem | null>(null);
  const [isUploaderOpen, setIsUploaderOpen] = useState(false);

  // Estado unificado do controle (Gamepad físico, touch virtual ou teclado)
  const [controllerState, setControllerState] = useState<ControllerState>({
    up: false,
    down: false,
    left: false,
    right: false,
    a: false,
    b: false,
    x: false,
    y: false,
    l1: false,
    r1: false,
    l2: false,
    r2: false,
    select: false,
    start: false,
  });

  // Carrega jogos customizados salvos no IndexedDB
  const loadCustomGames = useCallback(async () => {
    const customGames = await storageService.getCustomGames();
    setGames([...BUILT_IN_GAMES, ...customGames]);
  }, []);

  useEffect(() => {
    loadCustomGames();
  }, [loadCustomGames]);

  // Hook da Gamepad API com eventos de navegação
  const { controllerState: gpState, gamepadInfo, vibrate } = useGamepad({
    onConfirm: () => {
      if (!activeGame && games.length > 0) {
        vibrate(40);
      }
    },
    onBack: () => {
      if (activeGame) {
        vibrate(40);
        setActiveGame(null);
      }
    },
  });

  // Atualiza o estado unificado com a entrada do Gamepad
  useEffect(() => {
    if (gamepadInfo.connected) {
      setControllerState((prev) => ({
        ...prev,
        ...gpState,
      }));
    }
  }, [gpState, gamepadInfo.connected]);

  // Handler para botões de touch ou teclado
  const handleButtonPress = useCallback((key: keyof ControllerState, pressed: boolean) => {
    setControllerState((prev) => ({
      ...prev,
      [key]: pressed,
    }));
  }, []);

  // Adição de novo jogo customizado
  const handleGameAdded = (newGame: GameItem) => {
    setGames((prev) => [...prev, newGame]);
    audioService.playBoot(newGame.system);
    setActiveGame(newGame);
  };

  // Exclusão de jogo customizado (sem window.confirm para compatibilidade com iframe)
  const handleDeleteCustomGame = async (id: string) => {
    await storageService.deleteCustomGame(id);
    audioService.playBack();
    setGames((prev) => prev.filter((g) => g.id !== id));
  };

  return (
    <div className="w-full h-screen bg-[#0e1015] text-zinc-100 flex flex-col overflow-hidden font-sans">
      {activeGame ? (
        <EmulatorScreen
          game={activeGame}
          controllerState={controllerState}
          onExit={() => {
            audioService.playBack();
            setActiveGame(null);
          }}
          onButtonPress={handleButtonPress}
          isGamepadConnected={gamepadInfo.connected}
        />
      ) : (
        <ConsoleDashboard
          games={games}
          onSelectGame={(game) => {
            setActiveGame(game);
          }}
          onOpenUploader={() => setIsUploaderOpen(true)}
          onDeleteCustomGame={handleDeleteCustomGame}
          gamepadInfo={gamepadInfo}
        />
      )}

      {/* Modal de Carregamento de ROMs */}
      <RomUploaderModal
        isOpen={isUploaderOpen}
        onClose={() => setIsUploaderOpen(false)}
        onGameAdded={handleGameAdded}
      />
    </div>
  );
}

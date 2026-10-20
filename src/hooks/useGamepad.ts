import { useState, useEffect, useRef, useCallback } from 'react';
import { ControllerState, GamepadInfo } from '../types/console';

interface GamepadNavEvents {
  onNavLeft?: () => void;
  onNavRight?: () => void;
  onNavUp?: () => void;
  onNavDown?: () => void;
  onConfirm?: () => void;
  onBack?: () => void;
  onMenu?: () => void;
}

const DEFAULT_CONTROLLER_STATE: ControllerState = {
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
};

export function useGamepad(navEvents?: GamepadNavEvents) {
  const [controllerState, setControllerState] = useState<ControllerState>(DEFAULT_CONTROLLER_STATE);
  const [gamepadInfo, setGamepadInfo] = useState<GamepadInfo>({
    connected: false,
    id: '',
    type: 'none',
  });

  const lastNavTime = useRef<{ [key: string]: number }>({});
  const navEventsRef = useRef(navEvents);
  navEventsRef.current = navEvents;

  // Identifica o tipo de controle a partir do nome retornado pela Gamepad API
  const identifyGamepadType = (id: string): GamepadInfo['type'] => {
    const lower = id.toLowerCase();
    if (lower.includes('dualsense') || lower.includes('dualshock') || lower.includes('sony') || lower.includes('playstation')) {
      return 'playstation';
    }
    if (lower.includes('xbox') || lower.includes('microsoft') || lower.includes('x-box')) {
      return 'xbox';
    }
    if (lower.includes('nintendo') || lower.includes('switch') || lower.includes('joy-con') || lower.includes('pro controller')) {
      return 'nintendo';
    }
    return 'generic';
  };

  const vibrate = useCallback((duration = 100, weakMagnitude = 0.5, strongMagnitude = 0.5) => {
    if (typeof window === 'undefined' || !navigator.getGamepads) return;
    const gamepads = navigator.getGamepads();
    for (const gp of gamepads) {
      if (gp && 'vibrationActuator' in gp && (gp as any).vibrationActuator) {
        try {
          (gp as any).vibrationActuator.playEffect('dual-rumble', {
            startDelay: 0,
            duration,
            weakMagnitude,
            strongMagnitude,
          });
        } catch {}
      }
    }
  }, []);

  useEffect(() => {
    let animationFrameId: number;

    const handleGamepadConnected = (e: GamepadEvent) => {
      setGamepadInfo({
        connected: true,
        id: e.gamepad.id,
        type: identifyGamepadType(e.gamepad.id),
      });
    };

    const handleGamepadDisconnected = () => {
      // Verifica se ainda restam outros gamepads conectados
      const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
      let found: Gamepad | null = null;
      for (const gp of gamepads) {
        if (gp) {
          found = gp;
          break;
        }
      }
      if (found) {
        setGamepadInfo({
          connected: true,
          id: found.id,
          type: identifyGamepadType(found.id),
        });
      } else {
        setGamepadInfo({
          connected: false,
          id: '',
          type: 'none',
        });
        setControllerState(DEFAULT_CONTROLLER_STATE);
      }
    };

    window.addEventListener('gamepadconnected', handleGamepadConnected);
    window.addEventListener('gamepaddisconnected', handleGamepadDisconnected);

    const NAV_THROTTLE = 220; // ms entre comandos de menu repetidos

    const pollGamepad = () => {
      if (navigator.getGamepads) {
        const gamepads = navigator.getGamepads();
        let activeGp: Gamepad | null = null;
        for (const gp of gamepads) {
          if (gp) {
            activeGp = gp;
            break;
          }
        }

        if (activeGp) {
          if (!gamepadInfo.connected) {
            setGamepadInfo({
              connected: true,
              id: activeGp.id,
              type: identifyGamepadType(activeGp.id),
            });
          }

          const buttons = activeGp.buttons;
          const axes = activeGp.axes;

          // Mapeamento padrão Standard Gamepad W3C:
          // 0: A / Cruz, 1: B / Círculo, 2: X / Quadrado, 3: Y / Triângulo
          // 4: L1, 5: R1, 6: L2, 7: R2
          // 8: Select / Share, 9: Start / Options
          // 12: DPad Cima, 13: DPad Baixo, 14: DPad Esquerda, 15: DPad Direita
          // Axes 0: Analógico Esquerdo X (-1 esq, +1 dir)
          // Axes 1: Analógico Esquerdo Y (-1 cima, +1 baixo)

          const axisX = axes[0] ?? 0;
          const axisY = axes[1] ?? 0;
          const DEADZONE = 0.35;

          const isUp = Boolean(buttons[12]?.pressed || axisY < -DEADZONE);
          const isDown = Boolean(buttons[13]?.pressed || axisY > DEADZONE);
          const isLeft = Boolean(buttons[14]?.pressed || axisX < -DEADZONE);
          const isRight = Boolean(buttons[15]?.pressed || axisX > DEADZONE);

          const isA = Boolean(buttons[0]?.pressed); // Cruz (PS) / A (Xbox)
          const isB = Boolean(buttons[1]?.pressed); // Círculo (PS) / B (Xbox)
          const isY = Boolean(buttons[2]?.pressed); // Quadrado (PS) / X (Xbox)
          const isX = Boolean(buttons[3]?.pressed); // Triângulo (PS) / Y (Xbox)

          const isL1 = Boolean(buttons[4]?.pressed);
          const isR1 = Boolean(buttons[5]?.pressed);
          const isL2 = Boolean(buttons[6]?.pressed || buttons[6]?.value > 0.3);
          const isR2 = Boolean(buttons[7]?.pressed || buttons[7]?.value > 0.3);

          const isSelect = Boolean(buttons[8]?.pressed);
          const isStart = Boolean(buttons[9]?.pressed || buttons[16]?.pressed);

          const newState: ControllerState = {
            up: isUp,
            down: isDown,
            left: isLeft,
            right: isRight,
            a: isA,
            b: isB,
            x: isX,
            y: isY,
            l1: isL1,
            r1: isR1,
            l2: isL2,
            r2: isR2,
            select: isSelect,
            start: isStart,
          };

          setControllerState(newState);

          // Disparo de eventos discretos para navegação em menus
          const now = Date.now();
          const canFire = (key: string) => {
            if (!lastNavTime.current[key] || now - lastNavTime.current[key] > NAV_THROTTLE) {
              lastNavTime.current[key] = now;
              return true;
            }
            return false;
          };

          const callbacks = navEventsRef.current;
          if (callbacks) {
            if (isLeft && canFire('left')) callbacks.onNavLeft?.();
            if (isRight && canFire('right')) callbacks.onNavRight?.();
            if (isUp && canFire('up')) callbacks.onNavUp?.();
            if (isDown && canFire('down')) callbacks.onNavDown?.();
            if (isA && canFire('confirm')) callbacks.onConfirm?.();
            if (isB && canFire('back')) callbacks.onBack?.();
            if (isStart && canFire('menu')) callbacks.onMenu?.();
          }
        }
      }

      animationFrameId = requestAnimationFrame(pollGamepad);
    };

    animationFrameId = requestAnimationFrame(pollGamepad);

    return () => {
      window.removeEventListener('gamepadconnected', handleGamepadConnected);
      window.removeEventListener('gamepaddisconnected', handleGamepadDisconnected);
      cancelAnimationFrame(animationFrameId);
    };
  }, [gamepadInfo.connected]);

  return {
    controllerState,
    gamepadInfo,
    vibrate,
  };
}

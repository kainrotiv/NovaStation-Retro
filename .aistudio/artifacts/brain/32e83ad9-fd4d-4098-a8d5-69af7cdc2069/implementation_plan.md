# NovaStation Console (SNES · PS1 · PS2) — macOS & iOS Edition

Console emulador web multiplataforma projetado especificamente para proporcionar uma experiência fluida de alto desempenho no ecossistema Apple (**macOS** e **iOS/iPadOS**). Conta com dashboard cinematográfico estilo console de nova geração, suporte a gamepads Bluetooth (DualSense, Xbox, Switch Pro), controles virtuais touch na tela otimizados para a zona do polegar no iPhone/iPad, áudio sintetizado e desbloqueado para iOS Safari, demos jogáveis integradas e carregador universal de ROMs via app Arquivos (iCloud/Local) e drag-and-drop no Mac.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> Revisão solicitada: Foco prioritário nos ecossistemas **macOS** e **iOS/iPadOS**. As decisões de produto e arquitetura foram refinadas para atender aos requisitos táteis e de sistema da Apple:

- **Confirmed Decision 1 (Otimização Apple macOS & iOS)**:
  - *iOS*: Layout responsivo adaptado para orientação Retrato (modo portátil com tela em cima e controles confortáveis na zona do polegar embaixo) e Paisagem (controles transparentes laterais integrados à tela). Tratamento rigoroso de safe-area insets (`env(safe-area-inset-top)` e `env(safe-area-inset-bottom)`), prevenção de zoom indesejado no Safari (`touch-action: none`) e desbloqueio do Web Audio API no primeiro toque.
  - *macOS*: Dashboard amplo com atalhos de teclado de desktop (`⌘+O` para abrir ROM, `F` para tela cheia, `Esc` para Quick Menu), navegação por trackpad e suporte nativo a controles DualSense/Xbox via Bluetooth.
- **Confirmed Decision 2 (Biblioteca & Demos)**: Demos jogáveis de domínio público/homebrew para SNES, PS1 e PS2 inclusas de fábrica, além de seletor nativo compatível com o app Arquivos do iOS (iCloud Drive / Downloads) e drag-and-drop no Mac.
- **Confirmed Decision 3 (Controles Físicos e Touch Haptic)**:
  - Gamepad API nativa para controles Bluetooth conectados ao iPhone/iPad/Mac.
  - Controles virtuais na tela com feedback háptico sutil (`navigator.vibrate`) e hitboxes confortáveis ($\ge 44\text{px}$).

---

### 1. Overview & Core Concept

- **O Que Faz**: Transforma qualquer Mac, iPhone ou iPad em uma central de emulação para três gerações lendárias dos videogames (Super Nintendo 16-bit, PlayStation 1 32-bit e PlayStation 2 128-bit). O usuário pode jogar instantaneamente as demos inclusas ou importar seus próprios jogos (`.smc`, `.sfc`, `.iso`, `.bin/.cue`, `.chd`, `.elf`).
- **Público-Alvo**: Jogadores no ecossistema Apple (MacBook, iMac, iPhone e iPad) que buscam uma experiência de emulação sem complicação, sem jailbreak e com visual refinado de console de videogame.
- **Diferencial no iOS/macOS**: Interface que respeita os princípios de design da Apple (Human Interface Guidelines), com tipografia limpa, botões com áreas de toque seguras, feedback háptico e persistência de dados no IndexedDB do Safari.

---

### 2. User Experience & Visual Design

#### Modos de Visualização macOS vs iOS
1. **macOS (Desktop & Trackpad/Controle)**:
   - Dashboard horizontal ampla em tela cheia com navegação fluida por carrossel 3D.
   - Cartões de jogos com iluminação suave, artes de capa com proporção 4:3 e 16:9, e metadados organizados.
   - Atalhos de teclado claros (`Espaço/Enter` = Jogar, `⌘+O` = Abrir ROM, `F` = Fullscreen).
2. **iOS em Modo Retrato (Estilo Portátil / Game Boy Advance)**:
   - Metade superior: Display do jogo centralizado com bordas nítidas e shader CRT opcional.
   - Metade inferior: Painel de controle ergonômico posicionado na zona natural do polegar, com D-Pad direcional responsivo à esquerda, botões de ação (A, B, X, Y) à direita e gatilhos L/R acessíveis.
3. **iOS em Modo Paisagem (Estilo Switch / PSP)**:
   - Jogo expandido em tela cheia com controles táteis semitransparentes sobrepostos nas margens laterais, aproveitando a área do polegar sem obstruir a ação central.
   - Botão rápido de menu no topo para pausar, salvar estado ou sair.

#### Identidade Visual & Tema
- **Aesthetic Direction**: Console Dashboard sofisticado com toques de design Apple (fundo escuro profundo `#0A0D14`, blur translúcido `backdrop-blur-xl`, tipografia nítida e detalhes refinados).
- **Cores por Plataforma (Identidade Retrô Moderna)**:
  - SNES: Roxo e Lilás clássicos (`#8B5CF6`)
  - PS1: Azul clássico e Cinza neutro (`#3B82F6` / `#94A3B8`)
  - PS2: Azul elétrico espacial (`#0284C7`)
- **Tipografia**: `Plus Jakarta Sans` / `Outfit` para títulos e `font-mono tabular-nums` para contadores e HUD.

---

### 3. Key Product Decisions & Trade-Offs

- **Tratamento de Áudio no iOS Safari (AudioContext Unlock)**:
  - *Desafio*: O Safari no iOS bloqueia reprodução automática de áudio até que ocorra um gesto explícito do usuário.
  - *Solução*: Inicialização e desbloqueio automático do `AudioContext` no primeiro toque/clique na tela, garantindo som estéreo cristalino tanto no menu quanto durante o jogo.
- **Safe Area Insets e Touch Action Lock**:
  - *Abordagem*: Adição de meta tags de viewport `viewport-fit=cover` e classes Tailwind `pt-safe`, `pb-safe`, `px-safe` com `touch-action: none` na área do emulador para evitar gestos de scroll/zoom acidentais durante a jogatina no iPhone.
- **Persistência Offline no Navegador**:
  - *Abordagem*: Utilização de `IndexedDB` com fallback no `localStorage` para armazenar ROMs importadas e Memory Cards / Save States, preservando os jogos salvos mesmo após fechar o Safari.

---

### 4. Technical Architecture & Data Strategy

```
┌────────────────────────────────────────────────────────────────────────┐
│               NovaStation: macOS & iOS Emulation Suite                 │
└────────────────────────────────────────────────────────────────────────┘
                                    │
           ┌────────────────────────┴────────────────────────┐
           ▼                                                 ▼
┌───────────────────────────────────────┐ ┌──────────────────────────────┐
│       macOS / iPad Desktop UI         │ │     iOS Mobile Touch UI      │
│ - Widescreen 3D Carousel Dashboard    │ │ - Portrait Handheld View     │
│ - Drag-and-Drop ROM Importer          │ │ - Landscape Overlay Gamepad  │
│ - Keyboard & Bluetooth Gamepad API    │ │ - Haptic Vibration Feedback  │
│ - Menu Quick Bar (Save/Load/CRT)      │ │ - iOS Files App ROM Picker   │
└──────────────────┬────────────────────┘ └──────────────┬───────────────┘
                   │                                     │
                   └──────────────────┬──────────────────┘
                                      ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        Emulation Core Runtime                          │
│ - Snes9x Core (Super Nintendo 16-bit)                                  │
│ - PCSX / Beetle Core (PlayStation 1 32-bit)                            │
│ - Play! / ELF WASM Core (PlayStation 2 128-bit)                        │
│ - Web Audio Safari Auto-Resumer Engine                                 │
│ - Canvas 60FPS Renderer com Alternador de Scanlines CRT                │
└─────────────────────────────────────┬──────────────────────────────────┘
                                      ▼
┌────────────────────────────────────────────────────────────────────────┐
│                      Storage & State Management                        │
│ - IndexedDB: ROMs do Usuário & Capas Personalizadas                    │
│ - Virtual Memory Card: Save States & Arquivos de Save (.srm, .sav)     │
└────────────────────────────────────────────────────────────────────────┘
```

#### Entidades e Componentes Chave
- **GameItem**: Dados do jogo (`id`, `title`, `system`, `coverUrl`, `year`, `genre`, `romUrl`, `isBuiltIn`).
- **TouchControls**: D-Pad direcional, botões de ação estilo PlayStation (△, ◯, ✕, ▢) ou SNES (A, B, X, Y), botões de ombro (L1, R1, L2, R2) e botões de sistema (Start, Select).
- **AudioEngine**: Sintetizador de efeitos sonoros da UI compatível com restrições do Safari no iOS/macOS.
- **SaveStateManager**: Exportação e importação de arquivos de save para backup no iCloud / Mac.

---

### Plano de Execução em Etapas

1. **Setup e Viewport para iOS/macOS**:
   - Ajustar `index.html` com tags Apple (`apple-mobile-web-app-capable`, `viewport-fit=cover`, títulos e ícones).
   - Configurar utilitários para detecção de ambiente (iOS, iPadOS, macOS, touch screen).
2. **Sistema de Áudio & Entrada (Gamepad + Touch)**:
   - Implementar `audioService` compatível com desbloqueio do Safari.
   - Criar componente de controles virtuais na tela com feedback háptico (`TouchController.tsx`) e hook `useGamepad`.
3. **Dashboard e Biblioteca com Demos Integradas**:
   - Desenvolver o carrossel de jogos com temas visuais para SNES, PS1 e PS2.
   - Incluir demos jogáveis prontas para cada plataforma.
   - Implementar seletor de arquivos integrado ao app Arquivos do iOS e arrastar-e-soltar no Mac.
4. **Player de Emulação & Quick Menu**:
   - Integrar o motor de emulação web com suporte a save states, pausa, reset e filtro CRT.
   - Layout responsivo adaptado para tela cheia em Mac e retrato/paisagem no iPhone/iPad.
5. **Verificação e Testes**:
   - Validar compilação (`compile_applet`) e garantir desempenho fluido em 60 FPS.

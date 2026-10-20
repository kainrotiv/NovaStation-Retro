/**
 * NovaStation Web Audio Synthesizer
 * Produz efeitos sonoros procedurais para o console sem arquivos externos.
 * Totalmente compatível com desbloqueio do Safari no iOS e macOS.
 */

class AudioService {
  private ctx: AudioContext | null = null;
  private isUnlocked: boolean = false;
  private isMuted: boolean = false;

  constructor() {
    // Registra listener no documento para desbloquear áudio no Safari iOS
    if (typeof window !== 'undefined') {
      const unlock = () => {
        this.unlockAudio();
        window.removeEventListener('click', unlock);
        window.removeEventListener('touchstart', unlock);
        window.removeEventListener('keydown', unlock);
      };
      window.addEventListener('click', unlock, { once: true });
      window.addEventListener('touchstart', unlock, { once: true });
      window.addEventListener('keydown', unlock, { once: true });
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlockAudio(): void {
    const ctx = this.getContext();
    if (ctx && !this.isUnlocked) {
      // Toca um buffer silencioso de 1 sample para autorizar áudio no iOS Safari
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
      this.isUnlocked = true;
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Som de rolagem do carrossel (Tick suave)
   */
  public playMove(): void {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.04);

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.04);
    } catch {
      // Ignora restrições silenciosamente
    }
  }

  /**
   * Som de confirmação / seleção
   */
  public playSelect(): void {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'triangle';
      osc2.type = 'sine';

      osc1.frequency.setValueAtTime(523.25, now); // C5
      osc1.frequency.setValueAtTime(659.25, now + 0.06); // E5
      osc2.frequency.setValueAtTime(783.99, now + 0.06); // G5

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.22);
      osc2.stop(now + 0.22);
    } catch {}
  }

  /**
   * Som de voltar / cancelar
   */
  public playBack(): void {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.1);

      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.1);
    } catch {}
  }

  /**
   * Som de salvar estado
   */
  public playSave(): void {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const freqs = [440, 554, 659, 880];
      freqs.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + index * 0.04;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.06, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t);
        osc.stop(t + 0.08);
      });
    } catch {}
  }

  /**
   * Som de Boot icônico do sistema escolhido
   */
  public playBoot(system: 'snes' | 'ps1' | 'ps2'): void {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      if (system === 'snes') {
        // SNES: Moeda / Chime cristalino 16-bit
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(987.77, now); // B5
        osc.frequency.setValueAtTime(1318.51, now + 0.08); // E6
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.6);
      } else if (system === 'ps1') {
        // PS1: Famoso crescendo cósmico suave com onda senoidal dupla
        const base = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const shimmer = ctx.createOscillator();
        const gain = ctx.createGain();

        base.type = 'sawtooth';
        sub.type = 'sine';
        shimmer.type = 'sine';

        base.frequency.setValueAtTime(65.41, now); // C2
        base.frequency.exponentialRampToValueAtTime(130.81, now + 1.2);

        sub.frequency.setValueAtTime(32.7, now);
        shimmer.frequency.setValueAtTime(523.25, now + 0.4);

        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.12, now + 0.8);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);

        base.connect(gain);
        sub.connect(gain);
        shimmer.connect(gain);
        gain.connect(ctx.destination);

        base.start(now);
        sub.start(now);
        shimmer.start(now);
        base.stop(now + 2.0);
        sub.stop(now + 2.0);
        shimmer.stop(now + 2.0);
      } else {
        // PS2: Ressonância azul profunda espacial
        const bass = ctx.createOscillator();
        const high = ctx.createOscillator();
        const gain = ctx.createGain();

        bass.type = 'sine';
        high.type = 'triangle';

        bass.frequency.setValueAtTime(55, now); // A1
        high.frequency.setValueAtTime(440, now); // A4
        high.frequency.exponentialRampToValueAtTime(880, now + 1.5);

        gain.gain.setValueAtTime(0.02, now);
        gain.gain.linearRampToValueAtTime(0.1, now + 0.5);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);

        bass.connect(gain);
        high.connect(gain);
        gain.connect(ctx.destination);

        bass.start(now);
        high.start(now);
        bass.stop(now + 2.4);
        high.stop(now + 2.4);
      }
    } catch {}
  }
}

export const audioService = new AudioService();

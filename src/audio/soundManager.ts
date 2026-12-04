import { Howl, Howler } from 'howler';

export type SfxKey =
  | 'click'
  | 'banner-switch'
  | 'wish-confirm'
  | 'reveal-3star'
  | 'reveal-4star'
  | 'reveal-5star'
  | 'summary-swoosh'
  | 'shop-buy'
  | 'paimon-bg-ambience';

const SFX_FILES: Record<SfxKey, string[]> = {
  click: ['/assets/sfx/click.ogg', '/assets/sfx/click.mp3'],
  'banner-switch': ['/assets/sfx/banner-switch.mp3', '/assets/sfx/banner-switch.ogg'],
  'wish-confirm': ['/assets/sfx/wish-confirm.mp3', '/assets/sfx/wish-confirm.ogg'],
  'reveal-3star': ['/assets/sfx/reveal-3star.mp3', '/assets/sfx/reveal-3star.ogg'],
  'reveal-4star': ['/assets/sfx/reveal-4star.mp3', '/assets/sfx/reveal-4star.ogg'],
  'reveal-5star': ['/assets/sfx/reveal-5star.mp3', '/assets/sfx/reveal-5star.ogg'],
  'summary-swoosh': ['/assets/sfx/summary-swoosh.mp3', '/assets/sfx/summary-swoosh.ogg'],
  'shop-buy': ['/assets/sfx/shop-buy.mp3', '/assets/sfx/shop-buy.ogg'],
  'paimon-bg-ambience': [
    '/assets/sfx/paimon-bg-ambience.mp3',
    '/assets/sfx/paimon-bg-ambience.ogg',
  ],
};

class SoundManager {
  private howls = new Map<SfxKey, Howl>();
  private loadedKeys = new Set<SfxKey>();
  private failedKeys = new Set<SfxKey>();
  private audioCtx: AudioContext | null = null;
  private volume = 0.75;
  private ambiencePlaying = false;
  private ambienceOscs: OscillatorNode[] = [];
  private ambienceGain: GainNode | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.preloadHowls();
    }
  }

  private preloadHowls() {
    (Object.keys(SFX_FILES) as SfxKey[]).forEach((key) => {
      const howl = new Howl({
        src: SFX_FILES[key],
        preload: true,
        loop: key === 'paimon-bg-ambience',
        volume: key === 'paimon-bg-ambience' ? 0.25 : this.volume,
        onload: () => {
          this.loadedKeys.add(key);
        },
        onloaderror: () => {
          this.failedKeys.add(key);
        },
      });
      this.howls.set(key, howl);
    });
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (Ctx) {
        this.audioCtx = new Ctx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    Howler.volume(this.volume);
    if (this.ambienceGain && this.audioCtx) {
      this.ambienceGain.gain.setTargetAtTime(
        this.ambiencePlaying ? 0.035 * this.volume : 0,
        this.audioCtx.currentTime,
        0.15,
      );
    }
  }

  public play(key: SfxKey) {
    if (this.volume <= 0.01) return;
    const howl = this.howls.get(key);
    if (howl && this.loadedKeys.has(key) && !this.failedKeys.has(key)) {
      howl.volume(key === 'paimon-bg-ambience' ? 0.28 * this.volume : this.volume);
      howl.play();
      return;
    }
    this.playSynthesizedFallback(key);
  }

  public setAmbience(enabled: boolean) {
    this.ambiencePlaying = enabled;
    const howl = this.howls.get('paimon-bg-ambience');
    if (howl && this.loadedKeys.has('paimon-bg-ambience')) {
      if (enabled && !howl.playing()) {
        howl.volume(0.28 * this.volume);
        howl.play();
      } else if (!enabled && howl.playing()) {
        howl.stop();
      }
      return;
    }

    // Web Audio celestial pad fallback
    if (enabled) {
      const ctx = this.getAudioContext();
      if (!ctx || this.ambienceOscs.length > 0) return;
      const master = ctx.createGain();
      master.gain.value = 0.001;
      master.connect(ctx.destination);
      master.gain.exponentialRampToValueAtTime(
        Math.max(0.002, 0.032 * this.volume),
        ctx.currentTime + 1.2,
      );
      this.ambienceGain = master;

      const freqs = [220, 329.63, 440, 554.37];
      this.ambienceOscs = freqs.map((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        g.gain.value = 0.25 / (i + 1);
        osc.connect(g);
        g.connect(master);
        osc.start();
        return osc;
      });
    } else {
      this.ambienceOscs.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // ignore
        }
      });
      this.ambienceOscs = [];
      if (this.ambienceGain) {
        this.ambienceGain.disconnect();
        this.ambienceGain = null;
      }
    }
  }

  private playSynthesizedFallback(key: SfxKey) {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = this.volume;

    const chime = (
      freq: number,
      startOffset: number,
      duration: number,
      gainPeak: number,
      type: OscillatorType = 'sine',
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.linearRampToValueAtTime(gainPeak * vol, now + startOffset + 0.015);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + startOffset + duration,
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    switch (key) {
      case 'click':
        chime(1046.5, 0, 0.09, 0.12, 'triangle');
        chime(1568.0, 0.015, 0.07, 0.06, 'sine');
        break;
      case 'banner-switch':
        chime(587.33, 0, 0.16, 0.1, 'sine');
        chime(880.0, 0.04, 0.2, 0.09, 'triangle');
        break;
      case 'wish-confirm':
        chime(523.25, 0, 0.35, 0.14, 'sine');
        chime(659.25, 0.06, 0.4, 0.12, 'triangle');
        chime(1046.5, 0.12, 0.55, 0.14, 'sine');
        break;
      case 'reveal-3star':
        chime(523.25, 0, 0.3, 0.12, 'sine');
        chime(783.99, 0.07, 0.35, 0.1, 'triangle');
        break;
      case 'reveal-4star':
        chime(587.33, 0, 0.4, 0.14, 'triangle');
        chime(739.99, 0.06, 0.45, 0.12, 'sine');
        chime(880.0, 0.12, 0.55, 0.14, 'sine');
        chime(1174.66, 0.18, 0.65, 0.12, 'triangle');
        break;
      case 'reveal-5star':
        chime(523.25, 0, 0.9, 0.16, 'triangle');
        chime(659.25, 0.05, 0.95, 0.14, 'sine');
        chime(783.99, 0.11, 1.0, 0.15, 'sine');
        chime(1046.5, 0.17, 1.15, 0.18, 'triangle');
        chime(1318.51, 0.24, 1.25, 0.14, 'sine');
        chime(1567.98, 0.31, 1.35, 0.11, 'sine');
        break;
      case 'summary-swoosh':
        chime(440, 0, 0.22, 0.09, 'sine');
        chime(659.25, 0.05, 0.28, 0.1, 'triangle');
        chime(987.77, 0.11, 0.35, 0.1, 'sine');
        break;
      case 'shop-buy':
        chime(880, 0, 0.14, 0.12, 'triangle');
        chime(1318.51, 0.07, 0.25, 0.14, 'sine');
        break;
      case 'paimon-bg-ambience':
        break;
    }
  }
}

export const soundManager = new SoundManager();

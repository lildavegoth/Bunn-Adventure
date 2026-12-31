import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import { loadAudioSettings, writeAudioSettings } from './storage';

export type SfxKey =
  | 'chop'
  | 'mine'
  | 'harvest'
  | 'crit'
  | 'slash'
  | 'slash_hit'
  | 'step'
  | 'splash'
  | 'craft'
  | 'place'
  | 'lantern'
  | 'banish'
  | 'hurt'
  | 'eat'
  | 'drink'
  | 'chest'
  | 'ui'
  | 'register'
  | 'bat'
  | 'slime'
  | 'cow'
  | 'chicken'
  | 'bubble_pop'
  | 'door_open'
  | 'door_close';

const TRACKS: Record<string, string> = {
  bgm_day: 'assets/audio/bgm_day.mp3',
  bgm_night: 'assets/audio/bgm_night.mp3',
  chop: 'assets/audio/sfx_chop.wav',
  mine: 'assets/audio/sfx_mine.wav',
  harvest: 'assets/audio/sfx_harvest.wav',
  crit: 'assets/audio/sfx_crit.wav',
  slash: 'assets/audio/sfx_slash.wav',
  slash_hit: 'assets/audio/sfx_slash_hit.wav',
  step: 'assets/audio/sfx_step.wav',
  splash: 'assets/audio/sfx_splash.wav',
  craft: 'assets/audio/sfx_craft.wav',
  place: 'assets/audio/sfx_place.wav',
  lantern: 'assets/audio/sfx_lantern.wav',
  banish: 'assets/audio/sfx_banish.wav',
  hurt: 'assets/audio/sfx_hurt.wav',
  eat: 'assets/audio/sfx_eat.wav',
  drink: 'assets/audio/sfx_drink.wav',
  chest: 'assets/audio/sfx_chest.wav',
  ui: 'assets/audio/sfx_ui.wav',
  register: 'assets/audio/sfx_register.wav',
  bat: 'assets/audio/sfx_bat.wav',
  slime: 'assets/audio/sfx_slime.wav',
  cow: 'assets/audio/sfx_cow.wav',
  chicken: 'assets/audio/sfx_chicken.wav',
  bubble_pop: 'assets/audio/sfx_bubble_pop.wav',
  door_open: 'assets/audio/sfx_door_open.wav',
  door_close: 'assets/audio/sfx_door_close.wav',
};

const BGM_BASE_VOL = 0.34;
const SFX_BASE_VOL = 0.55;

class SoundController {
  private mgr: AudioManager;
  private loaded = false;
  private currentBgm: 'bgm_day' | 'bgm_night' | null = null;
  private musicEnabled = true;
  private sfxEnabled = true;

  // Procedural WebAudio ambient loops (River & Waterfall), connected to mgr.sfxGain
  private ambienceStarted = false;
  private riverGainNode: GainNode | null = null;
  private waterfallGainNode: GainNode | null = null;
  private lastRiverVol = -1;
  private lastWaterfallVol = -1;

  constructor() {
    const saved = loadAudioSettings();
    this.musicEnabled = saved.musicEnabled;
    this.sfxEnabled = saved.sfxEnabled;

    this.mgr = createAudio({
      bgmVolume: this.musicEnabled ? BGM_BASE_VOL : 0,
      sfxVolume: this.sfxEnabled ? SFX_BASE_VOL : 0,
      defaultSfxMinGapMs: 45,
    });
  }

  private ensureAmbienceNodes(): void {
    if (this.ambienceStarted) return;
    const ctx = this.mgr.context;
    const dest = this.mgr.sfxGain;
    if (!ctx || !dest) return;

    try {
      this.ambienceStarted = true;
      const sr = ctx.sampleRate || 44100;
      const len = sr * 4;

      // 1. Seamless pink-ish noise buffer for gentle river babbling & waterfall rush
      const noiseBuf = ctx.createBuffer(1, len, sr);
      const data = noiseBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }
      // Crossfade loop ends smoothly
      const fadeLen = Math.floor(sr * 0.2);
      for (let i = 0; i < fadeLen; i++) {
        const w = i / fadeLen;
        data[len - fadeLen + i] = data[len - fadeLen + i] * (1 - w) + data[i] * w;
      }

      // River Ambience Chain: Noise -> Bandpass (520 Hz + gentle LFO) -> Gain -> sfxGain
      const riverSrc = ctx.createBufferSource();
      riverSrc.buffer = noiseBuf;
      riverSrc.loop = true;

      const riverFilter = ctx.createBiquadFilter();
      riverFilter.type = 'bandpass';
      riverFilter.frequency.value = 540;
      riverFilter.Q.value = 0.9;

      const riverLfo = ctx.createOscillator();
      riverLfo.type = 'sine';
      riverLfo.frequency.value = 0.38;
      const riverLfoGain = ctx.createGain();
      riverLfoGain.gain.value = 140;
      riverLfo.connect(riverLfoGain);
      riverLfoGain.connect(riverFilter.frequency);

      const riverGain = ctx.createGain();
      riverGain.gain.value = 0;
      riverSrc.connect(riverFilter);
      riverFilter.connect(riverGain);
      riverGain.connect(dest);

      riverSrc.start();
      riverLfo.start();
      this.riverGainNode = riverGain;

      // Waterfall SFX Chain: Noise -> Lowpass (1350 Hz) + Highpass (140 Hz) -> Gain -> sfxGain
      const wfSrc = ctx.createBufferSource();
      wfSrc.buffer = noiseBuf;
      wfSrc.loop = true;
      wfSrc.playbackRate.value = 1.12;

      const wfLp = ctx.createBiquadFilter();
      wfLp.type = 'lowpass';
      wfLp.frequency.value = 1450;

      const wfHp = ctx.createBiquadFilter();
      wfHp.type = 'highpass';
      wfHp.frequency.value = 130;

      const wfGain = ctx.createGain();
      wfGain.gain.value = 0;
      wfSrc.connect(wfHp);
      wfHp.connect(wfLp);
      wfLp.connect(wfGain);
      wfGain.connect(dest);

      wfSrc.start();
      this.waterfallGainNode = wfGain;
    } catch {
      this.ambienceStarted = false;
    }
  }

  setAmbienceLevels(riverLevel: number, waterfallLevel: number): void {
    const rVol = this.sfxEnabled ? Math.max(0, Math.min(1, riverLevel)) * 0.24 : 0;
    const wVol = this.sfxEnabled ? Math.max(0, Math.min(1, waterfallLevel)) * 0.38 : 0;
    if (rVol <= 0.002 && wVol <= 0.002 && !this.ambienceStarted) return;

    this.ensureAmbienceNodes();
    const ctx = this.mgr.context;
    if (!ctx) return;

    if (this.riverGainNode && Math.abs(rVol - this.lastRiverVol) > 0.004) {
      this.lastRiverVol = rVol;
      this.riverGainNode.gain.setTargetAtTime(rVol, ctx.currentTime, 0.14);
    }
    if (this.waterfallGainNode && Math.abs(wVol - this.lastWaterfallVol) > 0.004) {
      this.lastWaterfallVol = wVol;
      this.waterfallGainNode.gain.setTargetAtTime(wVol, ctx.currentTime, 0.14);
    }
  }

  async unlockAndLoad(): Promise<void> {
    try {
      this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load(TRACKS);
      }
      this.mgr.setBgmVolume(this.musicEnabled ? BGM_BASE_VOL : 0);
      this.mgr.setSfxVolume(this.sfxEnabled ? SFX_BASE_VOL : 0);
      if (this.currentBgm && this.musicEnabled) {
        this.mgr.playBgm(this.currentBgm, { loop: true, volume: BGM_BASE_VOL, fadeMs: 600 });
      }
    } catch {
      // Ignore audio unlock errors in headless browsers
    }
  }

  setBgm(track: 'bgm_day' | 'bgm_night'): void {
    if (this.currentBgm === track) return;
    this.currentBgm = track;
    if (!this.loaded || !this.musicEnabled) return;
    try {
      this.mgr.playBgm(track, { loop: true, volume: BGM_BASE_VOL, fadeMs: 1200 });
    } catch {
      // ignore
    }
  }

  play(key: SfxKey, rate = 1.0, volume = 0.55): void {
    if (!this.loaded || !this.sfxEnabled) return;
    try {
      this.mgr.playSfx(key, { rate, jitter: 0.08, volume });
    } catch {
      // ignore
    }
  }

  /**
   * Gentle, sparkling pixel-chime SFX for Glitter Pond proximity.
   * Routed through mgr.sfxGain so it automatically respects the SFX toggle and volume.
   */
  playGlitterChime(intensity = 1.0): void {
    if (!this.sfxEnabled) return;
    const ctx = this.mgr.context;
    const dest = this.mgr.sfxGain;
    if (!ctx || !dest || ctx.state !== 'running') return;

    const clamped = Math.max(0.08, Math.min(1, intensity));
    const notes = [1318.5, 1568.0, 1760.0, 2093.0, 2349.3, 2637.0]; // E6..E7 crystal pentatonic
    const baseIdx = Math.floor(Math.random() * (notes.length - 1));
    const noteCount = Math.random() < 0.55 ? 2 : 3;
    const now = ctx.currentTime;

    try {
      for (let i = 0; i < noteCount; i++) {
        const start = now + i * (0.065 + Math.random() * 0.04);
        const freq = notes[Math.min(notes.length - 1, baseIdx + i)] * (0.992 + Math.random() * 0.016);
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();
        const overGain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        overtone.type = 'triangle';
        overtone.frequency.setValueAtTime(freq * 2, start);

        const peak = 0.055 * clamped * (i === 0 ? 1 : 0.72);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(peak, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);

        overGain.gain.setValueAtTime(0.0001, start);
        overGain.gain.linearRampToValueAtTime(peak * 0.25, start + 0.012);
        overGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);

        osc.connect(gain);
        overtone.connect(overGain);
        overGain.connect(gain);
        gain.connect(dest);

        osc.start(start);
        overtone.start(start);
        osc.stop(start + 0.45);
        overtone.stop(start + 0.27);
      }
    } catch {
      // ignore WebAudio scheduling errors
    }
  }

  setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    writeAudioSettings({ musicEnabled: this.musicEnabled, sfxEnabled: this.sfxEnabled });
    try {
      this.mgr.setBgmVolume(enabled ? BGM_BASE_VOL : 0);
      if (this.loaded) {
        if (enabled && this.currentBgm) {
          this.mgr.playBgm(this.currentBgm, { loop: true, volume: BGM_BASE_VOL, fadeMs: 400 });
        } else if (!enabled) {
          this.mgr.stopBgm(200);
        }
      }
    } catch {
      // ignore
    }
  }

  setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
    writeAudioSettings({ musicEnabled: this.musicEnabled, sfxEnabled: this.sfxEnabled });
    try {
      this.mgr.setSfxVolume(enabled ? SFX_BASE_VOL : 0);
      if (!enabled) {
        this.setAmbienceLevels(0, 0);
      }
    } catch {
      // ignore
    }
  }

  isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }
}

export const sound = new SoundController();

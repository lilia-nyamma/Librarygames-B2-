import { withBasePath } from "@/lib/basePath";

export type SoundName =
  | "uiClick"
  | "gameStart"
  | "correct"
  | "wrong"
  | "speedUp"
  | "slowDown"
  | "clueUnlock"
  | "dragStart"
  | "dropSuccess"
  | "dropError"
  | "lifeLost"
  | "levelComplete"
  | "gameOver";

export type MusicName = "runner" | "mystery" | "timeline";

type Note = {
  frequency: number;
  endFrequency?: number;
  start?: number;
  duration: number;
  volume?: number;
  type?: OscillatorType;
};

const effects: Record<SoundName, Note[]> = {
  uiClick: [
    { frequency: 620, endFrequency: 760, duration: 0.045, volume: 0.42 },
  ],
  gameStart: [
    { frequency: 260, endFrequency: 390, duration: 0.11 },
    { frequency: 390, endFrequency: 620, start: 0.1, duration: 0.14 },
  ],
  correct: [
    { frequency: 520, endFrequency: 650, duration: 0.1 },
    { frequency: 660, endFrequency: 880, start: 0.08, duration: 0.16 },
  ],
  wrong: [
    { frequency: 210, endFrequency: 145, duration: 0.18, type: "triangle" },
  ],
  speedUp: [{ frequency: 330, endFrequency: 720, duration: 0.18 }],
  slowDown: [
    { frequency: 360, endFrequency: 150, duration: 0.18, type: "triangle" },
  ],
  clueUnlock: [
    { frequency: 590, endFrequency: 790, duration: 0.12, volume: 0.7 },
  ],
  dragStart: [
    { frequency: 280, endFrequency: 360, duration: 0.06, volume: 0.55 },
  ],
  dropSuccess: [
    { frequency: 350, endFrequency: 520, duration: 0.09, volume: 0.7 },
  ],
  dropError: [
    { frequency: 180, endFrequency: 130, duration: 0.12, type: "square" },
  ],
  lifeLost: [
    { frequency: 250, endFrequency: 115, duration: 0.25, type: "triangle" },
    {
      frequency: 145,
      endFrequency: 90,
      start: 0.12,
      duration: 0.22,
      type: "triangle",
    },
  ],
  levelComplete: [
    { frequency: 392, endFrequency: 523, duration: 0.15 },
    { frequency: 523, endFrequency: 659, start: 0.13, duration: 0.18 },
    { frequency: 659, endFrequency: 784, start: 0.28, duration: 0.28 },
  ],
  gameOver: [
    { frequency: 300, endFrequency: 220, duration: 0.2, type: "triangle" },
    {
      frequency: 220,
      endFrequency: 110,
      start: 0.18,
      duration: 0.32,
      type: "triangle",
    },
  ],
};

const musicFiles: Record<MusicName, string> = {
  runner: "/audio/game-1-music.mp3",
  mystery: "/audio/game-2-music.mp3",
  timeline: "/audio/game-3-music.mp3",
};
const MUSIC_VOLUME_RATIO = 0.16;

class SoundEngine {
  ctx?: AudioContext;
  private _enabled = true;
  private _volume = 0.5;
  private musicName?: MusicName;
  private music?: HTMLAudioElement;

  get enabled() {
    return this._enabled;
  }

  set enabled(value: boolean) {
    this._enabled = value;
    if (this.music) {
      this.music.volume = value ? this._volume * MUSIC_VOLUME_RATIO : 0;
      if (value) void this.music.play().catch(() => undefined);
      else this.music.pause();
    }
  }

  get volume() {
    return this._volume;
  }

  set volume(value: number) {
    this._volume = value;
    if (this.music)
      this.music.volume = this._enabled ? value * MUSIC_VOLUME_RATIO : 0;
  }

  init() {
    if (typeof window === "undefined") return;
    this.ctx ??= new AudioContext();
    void this.ctx.resume();
  }

  private note(note: Note) {
    const context = this.ctx;
    if (!context) return;
    const start = context.currentTime + (note.start ?? 0);
    const end = start + note.duration;
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = note.type ?? "sine";
    oscillator.frequency.setValueAtTime(note.frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(
      note.endFrequency ?? note.frequency,
      end,
    );
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.001, this.volume * 0.13 * (note.volume ?? 1)),
      start + Math.min(0.018, note.duration / 3),
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(end);
  }

  play(name: SoundName) {
    if (!this.enabled) return;
    this.init();
    if (this.music?.paused) void this.music.play().catch(() => undefined);
    effects[name].forEach((note) => this.note(note));
  }

  startMusic(name: MusicName) {
    if (this.musicName === name && this.music) return;
    this.stopMusic();
    if (typeof window === "undefined") return;
    this.musicName = name;
    this.music = new Audio(withBasePath(musicFiles[name]));
    this.music.loop = true;
    this.music.preload = "auto";
    this.music.volume = this._enabled ? this._volume * MUSIC_VOLUME_RATIO : 0;
    if (this._enabled) void this.music.play().catch(() => undefined);
  }

  stopMusic(name?: MusicName) {
    if (name && this.musicName !== name) return;
    if (this.music) {
      this.music.pause();
      this.music.currentTime = 0;
      this.music.removeAttribute("src");
      this.music.load();
    }
    this.music = undefined;
    this.musicName = undefined;
  }
}

export const soundEngine = new SoundEngine();

/**
 * UI Sound Effects for QLK-Support.
 * Using standardized Audio API to play short, subtle pings.
 */

const SOUND_URLS = {
  success: 'https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3', // Subtle success
  pop: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',     // Subtle click/pop
  chime: 'https://assets.mixkit.co/active_storage/sfx/2018/2018-preview.mp3',   // Status change chime
};

class SFX {
  private static instance: SFX;
  private audioCache: Record<string, HTMLAudioElement> = {};

  private constructor() {}

  static getInstance() {
    if (typeof window === 'undefined') return null;
    if (!SFX.instance) {
      SFX.instance = new SFX();
    }
    return SFX.instance;
  }

  play(key: keyof typeof SOUND_URLS) {
    if (typeof window === 'undefined') return;

    try {
      if (!this.audioCache[key]) {
        const audio = new Audio();
        audio.src = SOUND_URLS[key];
        audio.volume = 0.3;
        audio.preload = 'auto';
        audio.crossOrigin = 'anonymous';
        audio.addEventListener('error', () => {
          delete this.audioCache[key];
        });
        this.audioCache[key] = audio;
      }

      const audio = this.audioCache[key];
      audio.currentTime = 0;
      audio.play().catch(() => {
        // Ignore autoplay block / network errors
      });
    } catch {
      // Ignore errors
    }
  }
}

export const sfx = {
  play: (key: keyof typeof SOUND_URLS) => {
    SFX.getInstance()?.play(key);
  }
};

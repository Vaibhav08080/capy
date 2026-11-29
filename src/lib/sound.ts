/**
 * Soft sound effects (generated for Capy: wooden plok, bubble pop, bells, a purr) and a
 * rain loop for focus sessions. Quiet by design, respects the "Sounds" setting
 * and the phone's silent switch.
 */
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import { useGameStore } from '@/store/useGameStore';

const SOURCES = {
  plok: require('../../assets/sounds/plok.m4a'),
  pop: require('../../assets/sounds/pop.m4a'),
  chime: require('../../assets/sounds/chime.m4a'),
  levelup: require('../../assets/sounds/levelup.m4a'),
  purr: require('../../assets/sounds/purr.m4a'),
  bubbles: require('../../assets/sounds/bubbles.m4a'),
};
export type SoundName = keyof typeof SOURCES;

const VOLUME: Record<SoundName, number> = { plok: 0.5, pop: 0.35, chime: 0.45, levelup: 0.45, purr: 0.5, bubbles: 0.3 };

const players: Partial<Record<SoundName, AudioPlayer>> = {};
let rain: AudioPlayer | null = null;
let configured = false;

function configure() {
  if (configured) return;
  configured = true;
  setAudioModeAsync({ playsInSilentMode: false }).catch(() => {});
}

export function playSound(name: SoundName) {
  if (!useGameStore.getState().sound) return;
  try {
    configure();
    let p = players[name];
    if (!p) {
      p = createAudioPlayer(SOURCES[name]);
      p.volume = VOLUME[name];
      players[name] = p;
    }
    p.seekTo(0).catch(() => {});
    p.play();
  } catch {
    // sound is a nice-to-have; never crash for it
  }
}

/** Gentle rain under a focus session. */
export function setRain(on: boolean) {
  try {
    configure();
    if (on) {
      if (!rain) {
        rain = createAudioPlayer(require('../../assets/sounds/rain.m4a'));
        rain.loop = true;
        rain.volume = 0.35;
      }
      rain.play();
    } else {
      rain?.pause();
    }
  } catch {}
}

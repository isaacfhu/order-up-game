// music
const MUSIC_VOLUME = 0.2;

import chillMusicUrl from "./sfx/chill_music.mp3";
const music = new Audio(chillMusicUrl);
music.loop = true;
music.volume = MUSIC_VOLUME;

let started = false;

export function startMusic() {
  if (started) return;
  music
    .play()
    .then(() => (started = true))
    .catch((err) => console.log(`MUSIC Playback failed:`, err));
}

// play sfx
export function playSound(audio: HTMLAudioElement) {
  audio.currentTime = 0;
  audio.play().catch((err) => console.log(`SFX Playback failed:`, err));
}

// mute
export function toggleMute() {
  music.muted = !music.muted;
}

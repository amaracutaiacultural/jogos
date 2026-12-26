import { Howl } from 'howler';
import { settings } from './settings';
import { RAIZ } from './raiz';
const names = ['cannon', 'boom', 'splash', 'sonar', 'select', 'shield', 'turn', 'tick', 'engine', 'win', 'lose'] as const;
const fx = Object.fromEntries(names.map(n => [n, new Howl({ src: [`${RAIZ}sfx/${n}.mp3`] })])) as Record<typeof names[number], Howl>;
const loop = (n: string) => new Howl({ src: [`${RAIZ}sfx/${n}.mp3`], loop: true, volume: 0, preload: false });
const ocean = loop('ocean'), music = loop('music'), battle = loop('battle');
let started = false, track = music;
export function sound(n: keyof typeof fx, v = 1) { if (settings.sfx > 0) { const id = fx[n].play(); fx[n].volume(settings.sfx * v, id); } }
export function buzz(p: number | number[]) { if (settings.vibrate) navigator.vibrate?.(p); }
export function refreshAudio(intensity = 0) {
  if (!started) return;
  ocean.volume(settings.amb * 0.7); track.volume(settings.music * (0.55 + 0.45 * intensity));
}
export function setTrack(fight: boolean) {
  const next = fight ? battle : music; if (next === track) return;
  track.stop(); track = next; if (started) { track.load(); track.play(); refreshAudio(); }
}
// navegadores só liberam áudio depois de um toque
addEventListener('pointerdown', () => { started = true; ocean.load(); ocean.play(); track.load(); track.play(); refreshAudio(); }, { once: true });
document.addEventListener('visibilitychange', () => { Howler.mute(document.hidden); });

const svg = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICON = {
  radar: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l6-6"/><circle cx="15.5" cy="15" r="1"/>'),
  shield: svg('<path d="M12 3l8 3v5c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10V6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/>'),
  move: svg('<path d="M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M6 9h11l-3-4M17 9l-3 4"/>'),
  bomb: svg('<circle cx="10.500" cy="14" r="6.500"/><path d="M15 9.500l3-3M18 3v1.500M21 6h-1.500M20.500 3.500l-1 1"/>'),
  chat: svg('<path d="M4 5h16v11H10l-5 4v-4H4z"/>'), log: svg('<path d="M5 6h14M5 12h14M5 18h9"/>'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'),
  target: svg('<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>'),
  fit: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), plus: svg('<path d="M12 5v14M5 12h14"/>'), minus: svg('<path d="M5 12h14"/>'),
};
export const AVATARS = [
  '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M8 10h8M4 14c0 4 4 7 8 7s8-3 8-7"/>',
  '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/><path d="M12 2v8M12 14v8M2 12h8M14 12h8M5 5l5 5M14 14l5 5M19 5l-5 5M10 14l-5 5"/>',
  '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>',
  '<path d="M3 12c4-6 11-6 14 0-3 6-10 6-14 0zM17 12l4-4v8z"/><circle cx="7.500" cy="11" r="1"/>',
  '<path d="M3 18c6 0 8-4 10-14 1 6 4 10 8 14M2 21c3-2 5-2 7 0s4 2 6 0 4-2 7 0"/>',
  '<path d="M9 21l1-13h4l1 13M8 8h8M10 8V4h4v4M3 6l5 1M21 6l-5 1M6 21h12"/>',
  '<path d="M7 12a5 5 0 1 1 10 0c0 3-1 3-1 4M7 12c0 3 1 3 1 4M3 20c3 1 5-1 5-4M21 20c-3 1-5-1-5-4M11 16c0 3-1 5-3 5M13 16c0 3 1 5 3 5"/>',
  '<path d="M12 3l2.500 6 6.500.500-5 4.500 1.500 6.500-5.500-3.500-5.500 3.500L8 14 3 9.500 9.500 9z"/>',
].map(svg);
export const HEX = ['#3fd6ff', '#ffb23f', '#7dff8a', '#ff6bb5', '#b58cff', '#fff25c', '#ff6b4a', '#e8f0f4'];

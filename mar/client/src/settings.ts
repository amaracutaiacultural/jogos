export const store = {
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem('mar.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k: string, v: unknown) { try { localStorage.setItem('mar.' + k, JSON.stringify(v)); } catch { /* sem armazenamento */ } },
};
export const settings = store.get('settings', { music: 0.5, sfx: 0.8, amb: 0.5, vibrate: true, motion: !matchMedia('(prefers-reduced-motion: reduce)').matches,
  quality: 'alta' as 'baixa' | 'media' | 'alta' | 'bateria', daltonic: false });
export const saveSettings = () => store.set('settings', settings);

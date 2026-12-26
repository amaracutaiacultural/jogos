import Phaser from 'phaser';
import type { View } from '../../shared/rules';
import { cellsOf } from '../../shared/rules';
import { settings } from './settings';
import { sound, buzz } from './audio';
import { RAIZ } from './raiz';

export const COLORS = [0x3fd6ff, 0xffb23f, 0x7dff8a, 0xff6bb5, 0xb58cff, 0xfff25c, 0xff6b4a, 0xe8f0f4];
export type Sel = { x: number; y: number; w: number; h: number } | null;
const S = 64, M = 30;
let scene: BoardScene;

class BoardScene extends Phaser.Scene {
  view?: View; sel: Sel = null; onTap: (x: number, y: number) => void = () => {};
  dragShip: ((type: string, x: number, y: number) => void) | null = null;
  private layers!: Record<'grid' | 'ships' | 'marks' | 'fog' | 'sel' | 'fx', Phaser.GameObjects.Container>;
  private down?: { x: number; y: number; moved: boolean; multi: boolean; ship?: { type: string; dx: number; dy: number }; };
  private pinch = 0; private size = 0; private fit = 1; ready = false; private queue: (() => void)[] = [];
  private ships = new Map<string, Phaser.GameObjects.Container>();
  constructor() { super('board'); }
  preload() {
    for (const n of ['carrier', 'cruiser', 'destroyer', 'submarine']) this.load.image(n, `${RAIZ}art/${n}.png`);
    this.load.spritesheet('boom', `${RAIZ}art/boom.png`, { frameWidth: 128, frameHeight: 128 });
    for (const n of ['circle', 'flame', 'spark', 'smoke', 'scorch']) this.load.image(n, `${RAIZ}art/p_${n}.png`);
  }
  create() {
    const c = () => this.add.container(0, 0);
    this.layers = { grid: c(), ships: c(), marks: c(), fog: c(), sel: c(), fx: c() };
    this.anims.create({ key: 'boom', frames: this.anims.generateFrameNumbers('boom', { start: 16, end: 63 }), frameRate: 55 });
    this.input.addPointer(1);
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.input.pointer1.isDown && this.input.pointer2.isDown) { if (this.down) this.down.multi = true; this.pinch = 0; return; }
      this.down = { x: p.x, y: p.y, moved: false, multi: false };
      const cell = this.cellAt(p);
      if (cell && this.dragShip && this.view) {
        const me = this.view.players.find(q => q.id === this.view!.you)!;
        for (const s of me.ships) if (cellsOf(s).some(([x, y]) => x === cell[0] && y === cell[1]))
          this.down.ship = { type: s.type, dx: cell[0] - s.x, dy: cell[1] - s.y };
      }
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      const a = this.input.pointer1, b = this.input.pointer2;
      if (a.isDown && b.isDown) {
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (this.pinch) this.zoomBy(d / this.pinch); this.pinch = d; return;
      }
      if (!p.isDown || !this.down || this.down.multi) return;
      if (Math.hypot(p.x - this.down.x, p.y - this.down.y) > 12 * devicePixelRatio) this.down.moved = true;
      if (this.down.moved && !this.down.ship) {
        const cam = this.cameras.main; cam.scrollX -= (p.x - p.prevPosition.x) / cam.zoom; cam.scrollY -= (p.y - p.prevPosition.y) / cam.zoom; this.clamp();
      }
    });
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => {
      const d = this.down; if (!d) return;
      if (this.input.pointer1.isDown || this.input.pointer2.isDown) return;
      this.down = undefined; this.pinch = 0; if (d.multi) return;
      const cell = this.cellAt(p); if (!cell) return;
      if (d.ship && d.moved) this.dragShip?.(d.ship.type, cell[0] - d.ship.dx, cell[1] - d.ship.dy);
      else if (!d.moved) this.onTap(cell[0], cell[1]);
    });
    this.input.on('wheel', (_p: unknown, _o: unknown, _dx: number, dy: number) => this.zoomBy(dy > 0 ? 0.9 : 1.1));
    this.scale.on('resize', () => this.center());
    this.ready = true; this.queue.splice(0).forEach(f => f());
  }
  whenReady(f: () => void) { this.ready ? f() : this.queue.push(f); }
  private cellAt(p: Phaser.Input.Pointer): [number, number] | null {
    const w = this.cameras.main.getWorldPoint(p.x, p.y); const x = Math.floor(w.x / S), y = Math.floor(w.y / S);
    return x >= 0 && y >= 0 && x < this.size && y < this.size ? [x, y] : null;
  }
  center() {
    if (!this.size) return;
    const cam = this.cameras.main, B = this.size * S + M * 2;
    cam.setSize(this.scale.width, this.scale.height);
    this.fit = Math.min(this.scale.width, this.scale.height) / B;
    cam.setZoom(this.fit); cam.centerOn(this.size * S / 2 - M / 4, this.size * S / 2 - M / 4);
  }
  zoomBy(f: number) { const cam = this.cameras.main; cam.setZoom(Phaser.Math.Clamp(cam.zoom * f, this.fit, this.fit * 3.2)); this.clamp(); }
  private clamp() {
    const cam = this.cameras.main, B = this.size * S;
    const cx = Phaser.Math.Clamp(cam.scrollX + cam.width / 2, 0, B), cy = Phaser.Math.Clamp(cam.scrollY + cam.height / 2, 0, B);
    cam.centerOn(cx, cy);
  }
  private drawGrid() {
    const L = this.layers.grid; L.removeAll(true); const n = this.size, B = n * S;
    const g = this.add.graphics(); L.add(g);
    g.fillStyle(0x021018, 0.28).fillRect(0, 0, B, B);
    g.lineStyle(1.5, 0x8fe9ef, 0.2);
    for (let i = 0; i <= n; i++) { g.lineBetween(i * S, 0, i * S, B); g.lineBetween(0, i * S, B, i * S); }
    g.lineStyle(4, 0x8fe9ef, 0.55).strokeRect(-2, -2, B + 4, B + 4);
    for (let i = 0; i < n; i++) {
      const st = { fontFamily: 'system-ui', fontSize: '18px', color: '#bfeef2', fontStyle: 'bold' };
      L.add(this.add.text(i * S + S / 2, -M / 2 - 2, String.fromCharCode(65 + i), st).setOrigin(0.5));
      L.add(this.add.text(-M / 2 - 2, i * S + S / 2, String(i + 1), st).setOrigin(0.5));
    }
  }
  render(v: View) {
    if (v.size !== this.size) { this.size = v.size; this.drawGrid(); this.ships.clear(); this.layers.ships.removeAll(true); this.center(); }
    this.view = v;
    const me = v.players.find(p => p.id === v.you)!;
    const alive = new Set<string>();
    v.players.forEach((p, pi) => p.ships.forEach(s => {
      const k = p.id + s.type; alive.add(k);
      const sunk = s.hits.every(Boolean), vert = !s.h;
      const cx = (s.x + (s.h ? s.len / 2 : 0.5)) * S, cy = (s.y + (vert ? s.len / 2 : 0.5)) * S;
      let c = this.ships.get(k);
      if (!c) {
        c = this.add.container(cx, cy - (settings.motion ? 30 : 0)).setAlpha(0); this.ships.set(k, c); this.layers.ships.add(c);
        this.tweens.add({ targets: c, alpha: 1, duration: 500, delay: Math.random() * 400 });
      }
      this.tweens.add({ targets: c, x: cx, y: cy, duration: settings.motion ? 650 : 0, ease: 'Sine.easeInOut' });
      c.removeAll(true);
      const g = this.add.graphics(), w = s.len * S - 6, h = S - 8;
      g.lineStyle(3, COLORS[p.color], p.team === me.team ? 0.95 : 0.7).strokeRoundedRect(-(vert ? h : w) / 2, -(vert ? w : h) / 2, vert ? h : w, vert ? w : h, 14);
      const img = this.add.image(0, 0, s.type).setDisplaySize(s.len * S - 4, S - 4).setAngle(vert ? 90 : 0);
      if (sunk) { img.setTint(0x44525c).setAlpha(0.75); }
      c.add([g, img]);
      if (settings.daltonic) c.add(this.add.text(0, 0, String(pi + 1), { fontSize: '26px', fontStyle: 'bold', color: '#fff', stroke: '#000', strokeThickness: 5 }).setOrigin(0.5));
    }));
    for (const [k, c] of this.ships) if (!alive.has(k)) { c.destroy(); this.ships.delete(k); }
    // marcadores
    const M2 = this.layers.marks; this.tweens.killTweensOf(M2.getAll()); M2.removeAll(true);
    const fogged = (x: number, y: number) => v.fogs.some(f => x >= f.x && x < f.x + 3 && y >= f.y && y < f.y + 3);
    const g = this.add.graphics(); M2.add(g);
    const own = new Set(me.ships.flatMap(s => cellsOf(s).map(String)));
    for (const [x, y, m] of v.marks) {
      if (fogged(x, y)) continue;
      const cx = x * S + S / 2, cy = y * S + S / 2;
      if (m === 'water') {
        if (own.has(x + ',' + y)) continue;
        g.lineStyle(3, 0xbfeef2, 0.75).strokeCircle(cx, cy, 13); g.lineStyle(2, 0xbfeef2, 0.35).strokeCircle(cx, cy, 22);
        g.fillStyle(0xffffff, 0.8).fillCircle(cx, cy, 4);
      } else {
        M2.add(this.add.image(cx, cy, 'scorch').setDisplaySize(S, S).setTint(0x000000).setAlpha(0.7));
        const f = this.add.image(cx, cy, 'flame').setDisplaySize(S * 0.7, S * 0.7).setTint(0xff8a3d).setBlendMode('ADD'); M2.add(f);
        if (settings.motion && settings.quality !== 'bateria') this.tweens.add({ targets: f, scale: f.scale * 1.25, alpha: 0.6, angle: 12, duration: 380 + Math.random() * 240, yoyo: true, repeat: -1 });
        g.lineStyle(4, 0xff5a3d, 1).lineBetween(cx - 11, cy - 11, cx + 11, cy + 11).lineBetween(cx + 11, cy - 11, cx - 11, cy + 11);
      }
    }
    // escudos
    const sg = this.add.graphics(); M2.add(sg);
    for (const p of v.players) for (const s of p.ships) cellsOf(s).forEach(([x, y], i) => {
      if (s.shields?.[i]) { sg.fillStyle(0x5ee7ef, 0.28).fillCircle(x * S + 32, y * S + 32, 27); sg.lineStyle(3, 0xbffcff, 0.9).strokeCircle(x * S + 32, y * S + 32, 27); }
    });
    // neblina
    const F = this.layers.fog; this.tweens.killTweensOf(F.getAll()); F.removeAll(true);
    for (const f of v.fogs) for (let i = 0; i < 16; i++) {
      const im = this.add.image((f.x + 0.3 + (i % 4) * 0.8) * S, (f.y + 0.3 + Math.floor(i / 4) * 0.8) * S, 'smoke')
        .setDisplaySize(S * 1.9, S * 1.9).setTint(0xaecbd8).setAlpha(0.5).setAngle(i * 47); F.add(im);
      if (settings.motion) this.tweens.add({ targets: im, angle: im.angle + 40, x: im.x + 9, duration: 3500 + i * 120, yoyo: true, repeat: -1 });
    }
  }
  select(sel: Sel) {
    this.sel = sel; const L = this.layers.sel; this.tweens.killTweensOf(L.getAll()); L.removeAll(true); if (!sel) return;
    const w = sel.w * S, h = sel.h * S;
    const c = this.add.container(sel.x * S + w / 2, sel.y * S + h / 2);
    const g = this.add.graphics(); g.fillStyle(0xffb23f, 0.2).fillRect(-w / 2, -h / 2, w, h); g.lineStyle(4, 0xffd27a, 1);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      g.lineBetween(sx * w / 2, sy * h / 2, sx * (w / 2 - 18), sy * h / 2); g.lineBetween(sx * w / 2, sy * h / 2, sx * w / 2, sy * (h / 2 - 18));
    }
    g.lineStyle(2, 0xffd27a, 0.9).strokeCircle(0, 0, 14).lineBetween(-24, 0, 24, 0).lineBetween(0, -24, 0, 24);
    c.add(g); L.add(c);
    if (settings.motion) this.tweens.add({ targets: c, scale: 1.08, duration: 450, yoyo: true, repeat: -1 });
  }
  private particles(x: number, y: number, key: string, cfg: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig, n: number) {
    const q = settings.quality; const count = Math.ceil(n * (q === 'alta' ? 1 : q === 'media' ? 0.6 : 0.25));
    const e = this.add.particles(x, y, key, { ...cfg, emitting: false }); this.layers.fx.add(e); e.explode(count);
    this.time.delayedCall(1800, () => e.destroy());
  }
  private ring(x: number, y: number, color: number, r: number, delay = 0) {
    const c = this.add.circle(x, y, 8).setStrokeStyle(4, color, 0.9); this.layers.fx.add(c); c.setAlpha(0);
    this.tweens.add({ targets: c, radius: r, alpha: { from: 1, to: 0 }, delay, duration: 700, ease: 'Quad.easeOut', onComplete: () => c.destroy() });
  }
  float(x: number, y: number, text: string, color = '#ffd27a') {
    const t = this.add.text((x + 0.5) * S, y * S + 10, text, { fontFamily: 'system-ui', fontSize: '28px', fontStyle: 'bold', color, stroke: '#06131f', strokeThickness: 6 }).setOrigin(0.5);
    this.layers.fx.add(t); this.tweens.add({ targets: t, y: t.y - 60, alpha: 0, duration: 1400, ease: 'Cubic.easeOut', onComplete: () => t.destroy() });
  }
  impact(x: number, y: number, result: string) {
    const cx = (x + 0.5) * S, cy = (y + 0.5) * S;
    if (result === 'water') {
      sound('splash'); this.ring(cx, cy, 0xbfeef2, 46); this.ring(cx, cy, 0xbfeef2, 62, 160);
      this.particles(cx, cy, 'circle', { speed: { min: 40, max: 190 }, scale: { start: 0.16, end: 0 }, lifespan: 700, tint: [0xffffff, 0x8fe9ef] }, 36);
    } else if (result === 'blocked') {
      sound('shield'); this.ring(cx, cy, 0x5ee7ef, 70);
      this.particles(cx, cy, 'spark', { speed: { min: 80, max: 220 }, scale: { start: 0.35, end: 0 }, lifespan: 600, tint: 0x5ee7ef, blendMode: 'ADD' }, 24);
      this.float(x, y, 'ESCUDO!', '#5ee7ef');
    } else {
      sound('boom'); buzz(60);
      const b = this.add.sprite(cx, cy, 'boom').setDisplaySize(S * 2.6, S * 2.6); this.layers.fx.add(b); b.play('boom').once('animationcomplete', () => b.destroy());
      this.ring(cx, cy, 0xffb23f, 80);
      this.particles(cx, cy, 'spark', { speed: { min: 90, max: 300 }, scale: { start: 0.3, end: 0 }, lifespan: 700, tint: [0xffd27a, 0xff6b3d], blendMode: 'ADD' }, 28);
      this.particles(cx, cy, 'smoke', { speed: { min: 10, max: 60 }, scale: { start: 0.3, end: 1 }, alpha: { start: 0.55, end: 0 }, lifespan: 1600, tint: 0x33414a }, 12);
      if (settings.motion) this.cameras.main.shake(180, 0.006);
    }
  }
  /** Projétil vindo de fora do mapa, sempre de cima: não revela de onde o navio atirou. */
  shot(cells: { x: number; y: number; result: string; sunk?: any }[], done: () => void) {
    sound('cannon'); const dur = settings.motion ? 420 : 0;
    cells.forEach((c, i) => {
      const tx = (c.x + 0.5) * S, ty = (c.y + 0.5) * S;
      const p = this.add.image(tx - 180, -200, 'circle').setDisplaySize(26, 26).setTint(0xffd27a).setBlendMode('ADD'); this.layers.fx.add(p);
      let n = 0;
      this.tweens.add({ targets: p, x: tx, y: ty, duration: dur, delay: i * 60, ease: 'Quad.easeIn',
        onUpdate: () => { if (settings.quality !== 'baixa' && n++ % 3 === 0) this.particles(p.x, p.y, 'smoke', { scale: { start: 0.12, end: 0.3 }, alpha: { start: 0.4, end: 0 }, lifespan: 500 }, 1); },
        onComplete: () => {
          p.destroy(); this.impact(c.x, c.y, c.result);
          if (c.sunk) this.time.delayedCall(250, () => cellsOf(c.sunk).forEach(([x, y], j) => this.time.delayedCall(j * 140, () => this.impact(x, y, 'hit'))));
          if (i === cells.length - 1) done();
        } });
    });
  }
  radar(x: number, y: number, count: number) {
    sound('sonar'); const cx = (x + 1.5) * S, cy = (y + 1.5) * S;
    const g = this.add.graphics({ x: cx, y: cy }); g.fillStyle(0x5ee7ef, 0.35).slice(0, 0, S * 2, 0, 0.9).fillPath(); this.layers.fx.add(g);
    this.tweens.add({ targets: g, angle: 720, alpha: 0, duration: 1800, onComplete: () => g.destroy() });
    for (let i = 0; i < 3; i++) this.ring(cx, cy, 0x5ee7ef, S * 2, i * 300);
    this.float(x + 1, y + 1, `${count} casa${count === 1 ? '' : 's'}`, '#5ee7ef');
  }
  ping(x: number, y: number, name: string) { sound('sonar', 0.5); this.ring((x + 0.5) * S, (y + 0.5) * S, 0x7dff8a, 60); this.ring((x + 0.5) * S, (y + 0.5) * S, 0x7dff8a, 60, 400); this.float(x, y, name, '#7dff8a'); }
}
export function createBoard(parent: HTMLElement) {
  scene = new BoardScene();
  const dpr = Math.min(devicePixelRatio, 2);
  const game = new Phaser.Game({ type: Phaser.AUTO, parent, transparent: true, scene, banner: false, audio: { noAudio: true },
    scale: { mode: Phaser.Scale.NONE, width: 300, height: 300, zoom: 1 / dpr } });
  new ResizeObserver(() => { const r = parent.getBoundingClientRect(); if (r.width > 10 && r.height > 10) game.scale.resize(Math.round(r.width * dpr), Math.round(r.height * dpr)); }).observe(parent);
  return scene;
}
export type Board = BoardScene;

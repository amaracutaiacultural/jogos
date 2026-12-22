/* ============ A CASA CAIU — rede, controles, telas ============ */
const BROKERS = (location.hostname === 'localhost' && Q.get('broker')) ? Q.get('broker').split(',') : ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const Net = { on: false, clients: [], bc: null, seq: 0, seen: {}, code: '', topic: '' };
const LS = { get(k, d) { try { const v = localStorage.getItem('casacaiu_' + k); return v === null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('casacaiu_' + k, v); } catch (e) { } } };
let sens = parseFloat(LS.get('sens', '1')) || 1, autoFire = LS.get('auto', '1') === '1';

function netSend(o) {
  if (!Net.on) return; o.i = me.id; o.q = ++Net.seq; const s = JSON.stringify(o);
  if (Net.bc) { try { Net.bc.postMessage(s); } catch (e) { } }
  for (const c of Net.clients) if (c.connected) { try { c.publish(Net.topic, s, { qos: 0 }); } catch (e) { } }
}
function netRecv(s) {
  let m; try { m = JSON.parse(s); } catch (e) { return; }
  if (!m || typeof m.i !== 'string' || m.i === me.id || m.i.length > 16 || typeof m.q !== 'number') return;
  const sn = Net.seen[m.i] || (Net.seen[m.i] = { max: 0, set: new Set() });
  if (sn.set.has(m.q)) return; sn.set.add(m.q); if (m.q > sn.max) sn.max = m.q;
  if (sn.set.size > 500) { const lim = sn.max - 250; for (const v of sn.set) if (v < lim) sn.set.delete(v); }
  try { onMsg(m); } catch (e) { }
}
const fin = v => typeof v === 'number' && isFinite(v);
function onMsg(m) {
  if (state !== 'play') return;
  if (m.t === 's') {
    if (!Array.isArray(m.p) || !m.p.every(fin) || !Array.isArray(m.r) || !m.r.every(fin)) return;
    const sid = (typeof m.bid === 'string' && m.bid) ? m.bid.slice(0, 24) : m.i; if (sid === me.id || (others[sid] && others[sid].bot)) return;
    let o = others[sid];
    if (!o) {
      if (Object.keys(others).length >= 11) return;
      const name = String(m.n || 'Amigo').slice(0, 12); let h = 0; for (let k = 0; k < sid.length; k++) h = (h * 31 + sid.charCodeAt(k)) >>> 0;
      o = others[sid] = { id: sid, name, ci: h % COLORS.length, x: m.p[0], y: m.p[1], z: m.p[2], yaw: m.r[0], sq: 0, walk: 0, rbot: !!m.bid };
      o.av = mkAvatar(o.ci, name); if (!m.bid) toast(name + ' entrou na casa');
    }
    if (m.q < o.sq) return; o.sq = m.q;
    o.tx = m.p[0]; o.ty = m.p[1]; o.tz = m.p[2]; o.tyaw = m.r[0]; o.pitch = m.r[1]; o.weapon = m.w | 0; o.hp = +m.hp || 0; o.k = m.k | 0; o.d = m.d | 0; o.alive = !!m.al; o.last = now;
  } else if (m.t === 'f') {
    const a = m.a, w = WEAPONS[m.w]; if (!w || !Array.isArray(a) || a.length !== 6 || !a.every(fin)) return;
    if (w.type === 'hit') { tracer(a[0], a[1] - .1, a[2], a[3], a[4], a[5]); puff(a[3], a[4], a[5], 5, [.8, .78, .7], 2.5); sfxAt(w.snd, a[0], a[1], a[2]); }
    else if (w.type === 'proj') { if (projs.length < 60) spawnProj('vis', m.w, m.i, a[0], a[1], a[2], a[3], a[4], a[5]); sfxAt(w.snd, a[0], a[1], a[2]); }
    else if (w.type === 'spray') { sprayFx(a[0], a[1], a[2], a[3], a[4], a[5]); if (Math.random() < .5) sfxAt(w.snd, a[0], a[1], a[2]); }
    else sfxAt(w.snd, a[0], a[1], a[2]);
  } else if (m.t === 'h') {
    if (!fin(m.dmg) || !WEAPONS[m.w]) return; const dmg = Math.max(0, Math.min(150, m.dmg));
    if (m.to === me.id) { const by = (typeof m.by === 'string' && others[m.by]) ? m.by : m.i, o = others[by]; hurtMe(dmg, by, m.w, o ? o.x : me.x, o ? o.z : me.z); }
    else { const b = others[m.to]; if (b && b.bot) botDamage(b, dmg, others[m.i] || null, m.w); }
  } else if (m.t === 'k') {
    if (!WEAPONS[m.w]) return; feed(nameOf(m.by), nameOf(m.v), m.w);
    if (others[m.v]) { others[m.v].alive = false; sfxAt('die', others[m.v].x, others[m.v].y, others[m.v].z); }
    if (m.by === me.id && m.v !== me.id) gotKill();
    const kb = others[m.by]; if (kb && kb.bot && m.v !== m.by) { kb.k++; checkBotWin(kb); }
  } else if (m.t === 'win') handleWin(String(m.n || '?').slice(0, 12));
  else if (m.t === 'bye') dropOther(m.i, true);
}
function dropOther(id, say) { const o = others[id]; if (!o) return; if (say && !o.bot) toast(o.name + ' saiu'); rmAvatar(o.av); delete others[id]; }
let botTick = false;
function netState() {
  if (!Net.on) return;
  netSend({ t: 's', n: me.name, p: [r2(me.x), r2(me.y), r2(me.z)], r: [r2(me.yaw), r2(me.pitch)], w: me.weapon, hp: Math.round(me.hp), k: me.k, d: me.d, al: me.alive ? 1 : 0 });
  botTick = !botTick;
  for (const id in others) { const o = others[id]; if (o.bot) { if (botTick) netSend({ t: 's', bid: o.id, n: o.name, p: [r2(o.x), r2(o.y), r2(o.z)], r: [r2(o.yaw), r2(o.pitch)], w: o.weapon, hp: Math.round(o.hp), k: o.k, d: o.d, al: o.alive ? 1 : 0 }); } else if (now - o.last > 6) dropOther(id, !o.rbot); }
  badge();
}
function badge() {
  const b = $('net'); if (mode !== 'online') { b.textContent = 'Treino'; return; }
  const up = Net.bc || Net.clients.some(c => c.connected), n = 1 + Object.keys(others).length;
  b.textContent = up ? 'Sala ' + Net.code + ' · ' + n + (n > 1 ? ' jogadores' : ' jogador') : 'Reconectando…'; b.style.color = up ? '#fff' : '#ffb23c';
}
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('lib')); document.head.appendChild(s); }); }
async function netOpen(code) {
  Net.code = code; Net.topic = 'casacaiu/v1/' + code; Net.seen = {}; Net.clients = [];
  if (TESTNET) { Net.bc = new BroadcastChannel('casacaiu-' + code); Net.bc.onmessage = e => netRecv(e.data); Net.on = true; return; }
  if (!window.mqtt) await loadScript('js/lib/mqtt.min.js');
  return new Promise((ok, no) => {
    let done = false;
    BROKERS.forEach((u, n) => {
      let c; try { c = window.mqtt.connect(u, { clientId: 'cc' + n + '_' + me.id + '_' + Math.random().toString(36).slice(2, 6), clean: true, keepalive: 30, reconnectPeriod: 3000, connectTimeout: 9000 }); } catch (e) { return; }
      Net.clients.push(c);
      c.on('connect', () => { c.subscribe(Net.topic, { qos: 0 }); if (!done) { done = true; Net.on = true; ok(); } });
      c.on('message', (t, p) => netRecv(typeof p === 'string' ? p : new TextDecoder().decode(p)));
      c.on('error', () => { });
    });
    setTimeout(() => { if (!done) { done = true; netClose(); no(new Error('tempo')); } }, 11000);
  });
}
function netClose() {
  if (Net.on) netSend({ t: 'bye' }); Net.on = false;
  for (const c of Net.clients) { try { c.end(true); } catch (e) { } } Net.clients = [];
  if (Net.bc) { try { Net.bc.close(); } catch (e) { } Net.bc = null; }
}
window.addEventListener('pagehide', () => { if (Net.on) netSend({ t: 'bye' }); });

/* ---------- controles ---------- */
const keys = {};
function readKeys() {
  if (TOUCH) return;
  inp.mx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
  inp.mz = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
  inp.jump = !!keys[' '];
}
function look(dx, dy, k) { me.yaw -= dx * k * sens; me.pitch = Math.max(-1.45, Math.min(1.45, me.pitch - dy * k * sens)); }
function initInput() {
  window.addEventListener('keydown', e => {
    if (state !== 'play' || e.target.tagName === 'INPUT') return; const k = e.key.toLowerCase(); keys[k] = true;
    if (k >= '1' && k <= '5') setWeapon(+k - 1); if (k === 'q') setWeapon((me.weapon + 4) % 5); if (k === 'e') setWeapon((me.weapon + 1) % 5);
    if (k === 'tab' || k === 'p') { e.preventDefault(); pause($('pause').style.display !== 'flex'); }
    if (k === ' ' || k.indexOf('arrow') === 0) e.preventDefault();
  });
  window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
  const cv = $('cv');
  cv.addEventListener('mousedown', e => { if (state !== 'play' || TOUCH) return; audioInit(); if (document.pointerLockElement !== cv) { try { const p = cv.requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (x) { } return; } if (e.button === 0) inp.fire = true; });
  window.addEventListener('mouseup', () => { if (!TOUCH) inp.fire = false; });
  window.addEventListener('mousemove', e => { if (document.pointerLockElement === cv && state === 'play') look(e.movementX, e.movementY, .0023); });
  window.addEventListener('wheel', e => { if (state === 'play') setWeapon((me.weapon + (e.deltaY > 0 ? 1 : 4)) % 5); }, { passive: true });
  document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement !== cv && state === 'play' && !TOUCH && $('pause').style.display !== 'flex') { inp.fire = false; pause(true); } });

  // toque: lado esquerdo anda, lado direito olha
  let mv = null, lk = null; const stick = $('stick'), knob = $('knob'), R = 56;
  const goTouch = () => { if (!TOUCH) { TOUCH = true; document.body.classList.add('touch'); } };
  const layer = $('hud');
  layer.addEventListener('touchstart', e => {
    goTouch(); audioInit(); if (state !== 'play') return;
    for (const t of e.changedTouches) {
      const el = t.target, role = el && el.dataset ? el.dataset.role : null;
      if (role === 'jump') { inp.jump = true; el.dataset.tid = t.identifier; continue; }
      if (role === 'w') { setWeapon(+el.dataset.w); continue; }
      if (role === 'menu') { pause(true); continue; }
      if (role === 'full' || role === 'gyro') continue;
      if (role === 'fire') { inp.fire = true; el.dataset.tid = t.identifier; if (!lk) lk = { id: t.identifier, x: t.clientX, y: t.clientY }; continue; }
      if (t.clientX < window.innerWidth * .42 && !mv) { mv = { id: t.identifier, x: t.clientX, y: t.clientY }; stick.style.display = 'block'; stick.style.left = (t.clientX - R) + 'px'; stick.style.top = (t.clientY - R) + 'px'; knob.style.transform = 'translate(0,0)'; }
      else if (!lk) lk = { id: t.identifier, x: t.clientX, y: t.clientY };
    }
    e.preventDefault();
  }, { passive: false });
  layer.addEventListener('touchmove', e => {
    if (state !== 'play') return;
    for (const t of e.changedTouches) {
      if (mv && t.identifier === mv.id) { let dx = t.clientX - mv.x, dy = t.clientY - mv.y; const l = Math.hypot(dx, dy); if (l > R) { dx *= R / l; dy *= R / l; } knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; const dz = l < 8 ? 0 : 1; inp.mx = dx / R * dz; inp.mz = dy / R * dz; }
      else if (lk && t.identifier === lk.id) { look(t.clientX - lk.x, t.clientY - lk.y, .0055); lk.x = t.clientX; lk.y = t.clientY; }
    }
    e.preventDefault();
  }, { passive: false });
  const end = e => {
    for (const t of e.changedTouches) {
      if (mv && t.identifier === mv.id) { mv = null; inp.mx = inp.mz = 0; stick.style.display = 'none'; }
      if (lk && t.identifier === lk.id) lk = null;
      if ($('bFire').dataset.tid == t.identifier) { inp.fire = false; $('bFire').dataset.tid = ''; }
      if ($('bJump').dataset.tid == t.identifier) { inp.jump = false; $('bJump').dataset.tid = ''; }
    }
  };
  layer.addEventListener('touchend', end); layer.addEventListener('touchcancel', end);
  document.addEventListener('gesturestart', e => e.preventDefault());
  // cliques de mouse nos botões do HUD (computador)
  layer.addEventListener('click', e => { const el = e.target, role = el.dataset ? el.dataset.role : null; if (TOUCH) return; if (role === 'w') setWeapon(+el.dataset.w); if (role === 'menu') pause(true); });
}
/* mira pelo movimento do aparelho (giroscópio). A tela continua funcionando para giros grandes. */
const GYRO_OK = typeof window.DeviceOrientationEvent !== 'undefined';
let aimMode = 'tela', gyroOn = false, gPrev = null;
const _ge = new THREE.Euler(), _gq = new THREE.Quaternion(), _gq1 = new THREE.Quaternion(-Math.sqrt(.5), 0, 0, Math.sqrt(.5)), _gq0 = new THREE.Quaternion(), _gz = new THREE.Vector3(0, 0, 1), _gf = new THREE.Vector3();
function onGyro(e) {
  if (aimMode !== 'mov' || state !== 'play' || e.alpha === null || e.beta === null || e.gamma === null) { gPrev = null; return; }
  const D = Math.PI / 180, so = ((screen.orientation && typeof screen.orientation.angle === 'number') ? screen.orientation.angle : (window.orientation || 0)) * D;
  _ge.set(e.beta * D, e.alpha * D, -e.gamma * D, 'YXZ'); _gq.setFromEuler(_ge).multiply(_gq1).multiply(_gq0.setFromAxisAngle(_gz, -so));
  _gf.set(0, 0, -1).applyQuaternion(_gq); const yw = Math.atan2(-_gf.x, -_gf.z), pt = Math.asin(Math.max(-1, Math.min(1, _gf.y)));
  if (gPrev && $('pause').style.display !== 'flex') {
    let dy = yw - gPrev[0]; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI; const dp = pt - gPrev[1];
    if (Math.abs(dy) < .6 && Math.abs(dp) < .6 && Math.abs(pt) < 1.35) { me.yaw += dy * Math.min(1.6, Math.max(.6, sens)); me.pitch = Math.max(-1.45, Math.min(1.45, me.pitch + dp)); }
  }
  gPrev = [yw, pt];
}
function setAim(mode, quiet) {
  const apply = m => { aimMode = m; LS.set('aim', m); gPrev = null; document.querySelectorAll('#aimSeg button').forEach(b => b.classList.toggle('on', b.dataset.aim === m)); $('bGyro').classList.toggle('on', m === 'mov'); if (!quiet) toast(m === 'mov' ? 'Mira pelo movimento do celular' : 'Mira pela tela'); };
  if (mode !== 'mov' || !GYRO_OK) { apply('tela'); return; }
  const start = () => { if (!gyroOn) { window.addEventListener('deviceorientation', onGyro); gyroOn = true; } apply('mov'); };
  try {
    if (typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') start(); else { apply('tela'); toast('Permita o sensor de movimento para usar essa mira'); } }).catch(() => { apply('tela'); if (!quiet) toast('Toque de novo para liberar o sensor de movimento'); });
    else start();
  } catch (e) { apply('tela'); }
}
/* mira automática no toque: atira sozinho quando a mira está em cima de alguém */
function autoFireCheck() {
  if (!TOUCH || !autoFire || !me.alive || now < nextFire || inp.fire) return;
  const w = WEAPONS[me.weapon], d = aimDir(), dd = [nz(d[0]), nz(d[1]), nz(d[2])], ox = me.x, oy = me.y + eyeY, oz = me.z;
  const range = w.type === 'melee' ? w.range : w.type === 'spray' ? w.range : w.type === 'proj' ? 22 : 60;
  for (const id in others) {
    const o = others[id]; if (!o.alive) continue; const r = rayEnt(ox, oy, oz, dd, o);
    if (r && r[0] < range && rayWorld(ox, oy, oz, dd[0], dd[1], dd[2], r[0]) >= r[0]) { fire(); return; }
  }
}

/* ---------- telas ---------- */
function toast(s) { const t = $('toast'); t.textContent = s; t.style.opacity = 1; clearTimeout(toast.t); toast.t = setTimeout(() => t.style.opacity = 0, 2600); }
function pause(on) {
  $('pause').style.display = on ? 'flex' : 'none'; inp.fire = false; inp.mx = inp.mz = 0;
  if (on) { renderScore($('pScore')); $('pCode').style.display = mode === 'online' ? 'block' : 'none'; $('pCodeN').textContent = Net.code; if (document.pointerLockElement) document.exitPointerLock(); }
}
function shareLink() { return location.origin + location.pathname + '?sala=' + Net.code; }
const TOUCHDEV = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1);
const STANDALONE = !!navigator.standalone || (window.matchMedia && window.matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches);
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
const fsCan = () => { const el = document.documentElement; return !!(el.requestFullscreen || el.webkitRequestFullscreen); };
/* tela cheia: precisa ser chamada dentro de um toque/clique */
function goFull() {
  if (STANDALONE) return;
  try { const el = document.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen; if (f && !fsEl()) { const p = f.call(el, { navigationUI: 'hide' }); if (p && p.then) p.then(lockLand, () => { }); else lockLand(); } } catch (e) { }
}
let wantFull = true;
/* se o Android sair da tela cheia (gesto de voltar, notificação), o próximo toque no jogo entra de novo */
document.addEventListener('touchend', e => { if (TOUCHDEV && wantFull && state === 'play' && !fsEl() && !(e.target && e.target.id === 'bFull')) goFull(); }, true);
function lockLand() { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } }
function exitFull() { try { const f = document.exitFullscreen || document.webkitExitFullscreen; if (f && fsEl()) f.call(document); } catch (e) { } }
function startGame(m) {
  mode = m; state = 'play'; me.k = me.d = 0; winUntil = 0;
  let h = 0; for (let k = 0; k < me.id.length; k++) h = (h * 31 + me.id.charCodeAt(k)) >>> 0; me.ci = h % COLORS.length;
  $('menu').style.display = 'none'; $('hud').style.display = 'block'; setWeapon(0); spawnMe(); camY = me.y;
  const nb = m === 'solo' ? Math.max(1, botN) : (isHost ? botN : 0); for (let i = 0; i < nb; i++) addBot(i);
  setAim(aimMode, true);
  badge();
  if (m === 'online') toast('Sala ' + Net.code + ' — chame os amigos!');
}
function quit() {
  netClose(); isHost = false; for (const id in others) dropOther(id, false); for (const p of projs) killProj(p); projs.length = 0;
  state = 'menu'; pause(false); $('hud').style.display = 'none'; $('menu').style.display = 'flex'; $('dead').style.display = 'none'; $('win').style.display = 'none';

}
async function goOnline(code) {
  const msg = $('mMsg'); msg.textContent = 'Conectando…'; document.querySelectorAll('#menu button').forEach(b => b.disabled = true);
  try { await netOpen(code); msg.textContent = ''; startGame('online'); }
  catch (e) { msg.textContent = 'Não consegui conectar. Confira a internet e tente de novo.'; isHost = false; }
  document.querySelectorAll('#menu button').forEach(b => b.disabled = false);
}
function initUI() {
  const nm = $('mName'); nm.value = LS.get('name', '');
  const getName = () => { const v = (nm.value || '').trim().slice(0, 12) || 'Jogador' + ((Math.random() * 90 + 10) | 0); me.name = v; LS.set('name', nm.value.trim().slice(0, 12)); };
  const pre = (Q.get('sala') || '').replace(/\D/g, '').slice(0, 4); if (pre) $('mCode').value = pre;
  $('bSolo').onclick = () => { audioInit(); if (TOUCHDEV) goFull(); getName(); startGame('solo'); };
  $('bCreate').onclick = () => { audioInit(); if (TOUCHDEV) goFull(); getName(); isHost = true; goOnline(String(1000 + ((Math.random() * 9000) | 0))); };
  $('bJoin').onclick = () => { audioInit(); getName(); const c = ($('mCode').value || '').replace(/\D/g, ''); if (c.length !== 4) { $('mMsg').textContent = 'Digite o código de 4 números da sala.'; return; } if (TOUCHDEV) goFull(); isHost = false; goOnline(c); };
  $('bResume').onclick = () => { pause(false); if (!TOUCH) { try { const p = $('cv').requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { } } else goFull(); };
  if (TOUCHDEV && fsCan() && !STANDALONE) $('bFull').style.display = 'flex';
  const tgFull = e => { if (e) e.preventDefault(); if (fsEl()) { wantFull = false; exitFull(); } else { wantFull = true; goFull(); } }; $('bFull').addEventListener('touchend', tgFull); $('bFull').addEventListener('click', () => { if (!TOUCH) tgFull(); });
  if (IOS && !STANDALONE && !fsCan()) $('iosTip').style.display = 'block';
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, () => setTimeout(resize, 120)));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', () => setTimeout(resize, 60));
  $('bQuit').onclick = quit;
  $('bCopy').onclick = () => { const l = shareLink(); const done = () => toast('Link copiado!'); try { navigator.clipboard.writeText(l).then(done, () => { $('pLink').textContent = l; }); } catch (e) { $('pLink').textContent = l; } };
  const sr = $('pSens'); sr.value = sens; sr.oninput = () => { sens = parseFloat(sr.value) || 1; LS.set('sens', String(sens)); };
  const af = $('pAuto'); af.checked = autoFire; af.onchange = () => { autoFire = af.checked; LS.set('auto', autoFire ? '1' : '0'); };
  botN = Math.max(0, Math.min(8, parseInt(LS.get('botn', '4'), 10) || 0)); botLv = Math.max(0, Math.min(2, parseInt(LS.get('botlv', '1'), 10) || 0));
  const updBots = () => { $('bN').textContent = botN; document.querySelectorAll('#lvSeg button').forEach(b => b.classList.toggle('on', +b.dataset.lv === botLv)); LS.set('botn', String(botN)); LS.set('botlv', String(botLv)); };
  $('bMinus').onclick = () => { botN = Math.max(0, botN - 1); updBots(); }; $('bPlus').onclick = () => { botN = Math.min(8, botN + 1); updBots(); };
  document.querySelectorAll('#lvSeg button').forEach(b => b.onclick = () => { botLv = +b.dataset.lv; updBots(); }); updBots();
  showOthers = LS.get('radar', '1') === '1'; const pr = $('pRadar'); pr.checked = showOthers; pr.onchange = () => { showOthers = pr.checked; LS.set('radar', showOthers ? '1' : '0'); };
  aimMode = LS.get('aim', 'tela') === 'mov' ? 'mov' : 'tela';
  if (!GYRO_OK) { $('pAimRow').style.display = 'none'; aimMode = 'tela'; }
  document.querySelectorAll('#aimSeg button').forEach(b => b.onclick = () => setAim(b.dataset.aim));
  const tgAim = e => { if (e) e.preventDefault(); setAim(aimMode === 'mov' ? 'tela' : 'mov'); }; $('bGyro').addEventListener('touchend', tgAim); $('bGyro').addEventListener('click', () => { if (!TOUCH) tgAim(); });
  if (TOUCHDEV && GYRO_OK) $('bGyro').style.display = 'flex';
  const row = $('wrow'); WEAPONS.forEach((w, i) => { const b = document.createElement('div'); b.className = 'wbtn'; b.dataset.role = 'w'; b.dataset.w = i; b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + w.svg + '</svg><span>' + (i + 1) + '</span>'; row.appendChild(b); });
}
window.addEventListener('DOMContentLoaded', () => {
  if (!window.THREE) { $('mMsg').textContent = 'Não consegui carregar o jogo. Recarregue a página.'; return; }
  try { initGfx(); } catch (e) { $('mMsg').textContent = 'Seu navegador não abriu o 3D (WebGL).'; return; }
  initInput(); initUI();
  let lmax = 0; LOADMGR.onProgress = (u, n, t) => { if (!assetsReady) { lmax = Math.max(lmax, n / t * 100); $('lfill').style.width = lmax + '%'; } };
  let shown = false; const showMenu = () => { if (shown) return; shown = true; $('lfill').style.width = '100%'; const l = $('load'); l.style.opacity = 0; setTimeout(() => { l.style.display = 'none'; }, 520); };
  window.onAssets = () => { let n = 0; const wait = () => { if (LOADMGR_BUSY() && n++ < 80) setTimeout(wait, 100); else showMenu(); }; wait(); };
  document.querySelectorAll('.seg button[data-q]').forEach(b => { b.classList.toggle('on', b.dataset.q === QUALITY); b.onclick = () => { if (b.dataset.q === QUALITY) return; try { localStorage.setItem('casacaiu_q', b.dataset.q); } catch (e) { } const u = new URL(location.href); u.searchParams.delete('q'); if (state === 'play' && mode === 'online') u.searchParams.set('sala', Net.code); netClose(); location.href = u.toString(); }; });
  window.__G = { get ready() { return assetsReady; }, onGyro, setAim, get aim() { return aimMode; }, me, others, solids, WAYPTS, SPAWNS, Net, projs, get state() { return state; }, get now() { return now; }, step, overlapTop, los, fire, setWeapon, hurtMe, inp, areaName };
  setInterval(() => { if (state === 'play') autoFireCheck(); }, 60);
  requestAnimationFrame(frame);
});

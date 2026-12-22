/* ============ A CASA CAIU — jogo: jogador, armas, bots, efeitos ============ */
const GRAV = 22, JUMP = 7.2, SPEED = 5.4, GOAL = 15, RESPAWN = 3;
const WEAPONS = [
  { name: 'Estilingue', svg: '<path d="M12 22v-9M12 13L6 3M12 13l6-10"/><path d="M6 3q6 6 12 0" stroke-width="1.4"/>', cd: .42, dmg: 34, type: 'proj', speed: 40, grav: 9, snd: 'sling' },
  { name: 'Chumbinho', svg: '<path d="M2 9h14l3-2h3v3h-4l-2 2h-5l-3 6H4l2-6H2z"/>', cd: .9, dmg: 45, type: 'hit', snd: 'rifle' },
  { name: 'Veneno', svg: '<rect x="7" y="9" width="9" height="12" rx="2"/><path d="M9 9V5h5v4M14 6h3M20 3v.5M21 6h.5M20 9v.5"/>', cd: .1, dmg: 7, type: 'spray', range: 5.5, snd: 'spray' },
  { name: 'Vinil', svg: '<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r=".6"/>', cd: .95, dmg: 60, type: 'proj', speed: 23, grav: 3, bounce: 2, snd: 'vinyl' },
  { name: 'Vassoura', svg: '<path d="M21 3l-9 9M12 12l-6 1-3 8 8-3 1-6z"/><path d="M7 17l-1 2M10 15l-1 2" stroke-width="1.4"/>', cd: .55, dmg: 50, type: 'melee', range: 2.4, snd: 'broom' }];
const COLORS = [0xe84a3c, 0x3c8ce8, 0xf2c230, 0x45b86a, 0xb45ce0, 0xf08a2e, 0x2fc4c0, 0xe85fa8];
const BOTNAMES = ['Edgar', 'Catuaba', 'Zé Roberto', 'Berenice', 'Bento', 'Jibóia', 'Maritaca', 'Pomba'];
/* nível dos bots: erro de mira, espera entre tiros, dano, velocidade, reação, giro, vassourada */
const BOTLV = [{ err: .15, cd: 1.1, dmg: .38, spd: .72, think: .5, turn: 3.2, melee: 11 }, { err: .07, cd: .5, dmg: .55, spd: .85, think: .28, turn: 5, melee: 18 }, { err: .03, cd: .12, dmg: .8, spd: 1, think: .16, turn: 8, melee: 26 }];
let botLv = 1, botN = 4, isHost = false;
const LV = () => BOTLV[botLv] || BOTLV[1];

let renderer, scene, camera, now = 0, state = 'menu', mode = 'solo', TOUCH = false;
const me = { id: Math.random().toString(36).slice(2, 10), name: 'Jogador', ci: 0, x: 4, y: 0, z: 2.5, vy: 0, yaw: Math.PI, pitch: 0, onGround: false, hp: 100, alive: true, weapon: 0, k: 0, d: 0, respawn: 0, lastHurt: -99 };
const others = {};            // jogadores remotos e bots, por id
const inp = { mx: 0, mz: 0, jump: false, fire: false };
let eyeY = EYE, nextFire = 0, kick = 0, swing = 0, bob = 0, winUntil = 0, lastSpray = 0;

/* ---------- som (sintetizado) ---------- */
let AC = null, noiseBuf = null;
function audioInit() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); loadSounds(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); noiseBuf = AC.createBuffer(1, AC.sampleRate * .5, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { AC = null; }
  loadSounds();
}
function tone(type, f0, f1, dur, vol) { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur); }
function noise(dur, vol, freq, q) { const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime; s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f); f.connect(g); g.connect(AC.destination); s.start(t); s.stop(t + dur); }
const SND = {}, SNDMAP = { jump: 'jump_a', land: 'land', swap: 'weapon_change', hit: 'enemy_hurt' };
function loadSounds() { if (!AC || loadSounds.done) return; loadSounds.done = true; ['jump_a', 'land', 'weapon_change', 'enemy_hurt', 'walking'].forEach(n => fetch('assets/sounds/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b, d => { SND[n] = d; }, () => { })).catch(() => { })); }
function playBuf(n, vol, loop) { const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = SND[n]; s.loop = !!loop; g.gain.value = vol; s.connect(g); g.connect(AC.destination); s.start(); return { s, g }; }
let stepSnd = null;
function footsteps(on) { if (!AC || !SND.walking) return; if (!stepSnd) stepSnd = playBuf('walking', 0, true); stepSnd.g.gain.value = on ? .35 : 0; }
function sfx(k, vol) {
  if (!AC) return; vol = vol === undefined ? 1 : vol; if (vol < .05) return;
  if (SNDMAP[k] && SND[SNDMAP[k]]) { try { playBuf(SNDMAP[k], (k === 'hit' ? .5 : .6) * vol); } catch (e) { } return; }
  try {
    if (k === 'sling') tone('triangle', 520, 140, .16, .25 * vol);
    else if (k === 'rifle') { noise(.14, .5 * vol, 1800, .7); tone('square', 160, 50, .12, .2 * vol); }
    else if (k === 'spray') noise(.12, .14 * vol, 5200, 1.5);
    else if (k === 'vinyl') { noise(.22, .2 * vol, 900, 3); tone('sine', 700, 1100, .2, .08 * vol); }
    else if (k === 'broom') noise(.16, .28 * vol, 500, 1.2);
    else if (k === 'hit') tone('square', 1300, 900, .06, .16 * vol);
    else if (k === 'hurt') tone('sawtooth', 220, 90, .2, .28 * vol);
    else if (k === 'die') tone('sawtooth', 300, 40, .7, .3 * vol);
    else if (k === 'kill') { tone('triangle', 660, 660, .1, .2); setTimeout(() => AC && tone('triangle', 990, 990, .18, .2), 100); }
    else if (k === 'jump') tone('sine', 260, 420, .1, .08 * vol);
    else if (k === 'win') { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => AC && tone('triangle', f, f, .25, .22), i * 140)); }
  } catch (e) { }
}
function sfxAt(k, x, y, z) { const d = Math.hypot(x - me.x, y - me.y, z - me.z); sfx(k, Math.max(0, 1 - d / 26)); }

/* ---------- gráficos ---------- */
let sun, hemi, skyDome, lampPool = [], flashLight;
const SUN_DIR = new THREE.Vector3(-18, 30, 20).normalize();
function initGfx() {
  renderer = new THREE.WebGLRenderer({ canvas: $('cv'), antialias: QUALITY !== 'baixa', powerPreference: 'high-performance' });
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = LIT ? .92 : .95;
  if (LIT) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
  scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xcfdbe6, 38, 150);
  camera = new THREE.PerspectiveCamera(75, 1, .08, 260); camera.rotation.order = 'YXZ'; scene.add(camera);
  // céu em degradê com sol
  skyDome = new THREE.Mesh(new THREE.SphereGeometry(200, 24, 12), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sunD: { value: SUN_DIR } },
    vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 sunD;varying vec3 vP;void main(){vec3 d=normalize(vP);float h=clamp(d.y,0.,1.);vec3 c=mix(vec3(.80,.86,.90),vec3(.22,.46,.80),pow(h,.5));c=mix(c,vec3(.93,.86,.76),pow(1.-h,10.)*.7);float s=max(dot(d,sunD),0.);c+=vec3(1.,.88,.65)*(pow(s,600.)*3.+pow(s,10.)*.22);gl_FragColor=vec4(c,1.);}'
  })); skyDome.renderOrder = -1; skyDome.frustumCulled = false; scene.add(skyDome);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshLambertMaterial({ color: 0x5c6b47 })); gnd.rotation.x = -Math.PI / 2; gnd.position.set(12, YD - 1.6, 23); gnd.receiveShadow = LIT; scene.add(gnd);
  // luz: céu + sol (com sombra) + luminárias dos cômodos
  hemi = new THREE.HemisphereLight(0xd6e6ff, 0x7a6850, LIT ? .42 : 1.0); scene.add(hemi);
  sun = new THREE.DirectionalLight(0xfff0d6, LIT ? 2.4 : 1.1); sun.position.copy(SUN_DIR).multiplyScalar(55).add(new THREE.Vector3(12, 0, 24)); sun.target.position.set(12, 0, 24); scene.add(sun); scene.add(sun.target);
  if (LIT) {
    sun.castShadow = true; const sc = sun.shadow.camera; sc.left = -34; sc.right = 34; sc.top = 34; sc.bottom = -34; sc.near = 5; sc.far = 120;
    sun.shadow.mapSize.set(QUALITY === 'alta' ? 4096 : 2048, QUALITY === 'alta' ? 4096 : 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .05;
    for (let i = 0; i < (QUALITY === 'alta' ? 6 : 4); i++) { const l = new THREE.PointLight(0xffd9a8, 0, 10, 1.6); scene.add(l); lampPool.push(l); }
    flashLight = new THREE.PointLight(0xffc070, 0, 9, 1.5); scene.add(flashLight);
  }
  buildMap(); buildMeshes(scene); buildFx();
  if (QUALITY === 'alta' && THREE.EffectComposer && THREE.SSAOPass) { try { initPost(); } catch (e) { composer = null; } }
  resize();
  const need = {}; PROPS.forEach(p => need[p.file] = 1); CHARS.forEach(c => need[c] = 1); need['weapons/Shotgun_1'] = need['weapons/Can_Red'] = 1;
  loadModels(Object.keys(need), () => { placeProps(scene); MANNEQUINS.forEach((m, i) => { const a = mkAvatar(i + 2, '', true); a.g.position.set(m[0], m[1], m[2]); a.g.rotation.y = m[3]; poseAvatar(a, 0, 0, false); }); buildViewModel(); assetsReady = true; if (window.onAssets) window.onAssets(); });
  window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 250));
}
let assetsReady = false, lampT = 0, composer = null, ssao = null, fxaa = null;
function initPost() {
  composer = new THREE.EffectComposer(renderer);
  ssao = new THREE.SSAOPass(scene, camera, 256, 256); ssao.kernelRadius = .55; ssao.minDistance = .00008; ssao.maxDistance = .0028;
  ssao.beautyRenderTarget.texture.encoding = THREE.sRGBEncoding; ssao.normalMaterial.skinning = true; composer.addPass(ssao);
  const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), .22, .6, .88); composer.addPass(bloom);
  fxaa = new THREE.ShaderPass(THREE.FXAAShader); composer.addPass(fxaa);
}
function updLights(dt) {
  skyDome.position.copy(camera.position);
  if (!LIT) return;
  lampT -= dt; if (lampT > 0) return; lampT = .25;
  const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
  const l = LAMPS.map(q => [Math.hypot(q.x - cx, (q.y - cy) * 2.5, q.z - cz), q]).sort((a, b) => a[0] - b[0]);
  lampPool.forEach((pl, i) => { const q = l[i]; if (q && q[0] < 16) { pl.position.set(q[1].x, q[1].y, q[1].z); pl.color.setHex(q[1].col); pl.intensity = 1.25; } else pl.intensity = 0; });
}
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, QUALITY === 'baixa' ? 1.25 : QUALITY === 'media' ? 1.5 : 2));
  renderer.setSize(w, h, false); if (composer) { const pr = renderer.getPixelRatio(); composer.setSize(w, h); fxaa.material.uniforms.resolution.value.set(1 / (w * pr), 1 / (h * pr)); } camera.aspect = w / h; camera.fov = w < h ? 92 : 74; camera.updateProjectionMatrix();
}
const M = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
function bx(w, h, d, c, x, y, z, parent) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); parent.add(m); return m; }

/* personagens: modelos Quaternius com esqueleto, animados por código */
const CHARS = ['characters/m_Casual', 'characters/w_Casual', 'characters/m_Punk', 'characters/w_Punk', 'characters/m_Worker', 'characters/m_Beach'];
const SM = (c, o) => { const m = LIT ? new THREE.MeshStandardMaterial(Object.assign({ roughness: .7, metalness: .05 }, o || {})) : new THREE.MeshLambertMaterial(); m.color.setHex(c).convertSRGBToLinear(); return m; };
function mkAvatar(ci, name, mannequinMode) {
  const g = new THREE.Group(), a = { g, rig: {} }, src = MODELS[CHARS[ci % CHARS.length]];
  scene.add(g);
  if (src) {
    const m = THREE.SkeletonUtils.clone(src), hold = new THREE.Group(); hold.add(m); hold.rotation.y = Math.PI; g.add(hold); g.updateMatrixWorld(true);
    const bones = {}; let top = -1e9, bot = 1e9; const v = new THREE.Vector3();
    m.traverse(o => { if (o.isBone) { bones[o.name.replace(/[._ ]/g, '')] = o; o.getWorldPosition(v); top = Math.max(top, v.y); bot = Math.min(bot, v.y); } if (o.isSkinnedMesh) { o.frustumCulled = false; o.castShadow = LIT; o.receiveShadow = false; } });
    const sc = 1.74 / Math.max(.001, top - bot); hold.scale.setScalar(sc); hold.position.y = -bot * sc + .02; g.updateMatrixWorld(true);
    if (mannequinMode) { const mm = SM(0xe9e2d6, { roughness: .45 }); mm.skinning = true; m.traverse(o => { if (o.isSkinnedMesh) o.material = Array.isArray(o.material) ? o.material.map(() => mm) : mm; }); }
    const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), pq = new THREE.Quaternion();
    for (const k of ['UpperLegL', 'UpperLegR', 'LowerLegL', 'LowerLegR', 'UpperArmL', 'UpperArmR', 'LowerArmL', 'LowerArmR', 'Head', 'Torso']) {
      const b = bones[k]; if (!b) continue; b.parent.getWorldQuaternion(pq); pq.invert();
      a.rig[k] = { b, rest: b.quaternion.clone(), ax: X.clone().applyQuaternion(pq), ay: Y.clone().applyQuaternion(pq), az: Z.clone().applyQuaternion(pq) };
    }
  } else { bx(.5, 1.7, .3, COLORS[ci % COLORS.length], 0, .85, 0, g); }
  if (!mannequinMode) {
    a.gun = new THREE.Group(); a.gun.position.set(.16, 1.3, -.42); g.add(a.gun); const gm = new THREE.Mesh(new THREE.BoxGeometry(.05, .07, .5), SM(0x2a2a2e)); gm.castShadow = LIT; a.gun.add(gm);
    const c = COLORS[ci % COLORS.length], cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const x = cv.getContext('2d');
    x.font = '600 34px system-ui,sans-serif'; x.textAlign = 'center'; x.lineWidth = 6; x.strokeStyle = 'rgba(0,0,0,.75)'; x.strokeText(name.slice(0, 12), 128, 42); x.fillStyle = '#' + ('00000' + c.toString(16)).slice(-6); x.fillText(name.slice(0, 12), 128, 42);
    const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, fog: false, toneMapped: false })); sp.scale.set(1.3, .325, 1); sp.position.y = 2.08; g.add(sp);
  }
  return a;
}
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
function boneRot(r, ax, ay, az) {    // ângulos em torno dos eixos do corpo: lateral, vertical, frente
  if (!r) return; const q = r.b.quaternion; q.copy(r.rest);
  if (az) q.premultiply(_q1.setFromAxisAngle(r.az, az)); if (ay) q.premultiply(_q1.setFromAxisAngle(r.ay, ay)); if (ax) q.premultiply(_q1.setFromAxisAngle(r.ax, ax));
}
function poseAvatar(a, walk, pitch, armed) {
  const R = a.rig, sw = Math.sin(walk * 2.4), cw = Math.cos(walk * 2.4), amp = a.amp === undefined ? 0 : a.amp;
  boneRot(R.UpperLegL, sw * .75 * amp, 0, 0); boneRot(R.UpperLegR, -sw * .75 * amp, 0, 0);
  boneRot(R.LowerLegL, -Math.max(0, cw) * .9 * amp, 0, 0); boneRot(R.LowerLegR, -Math.max(0, -cw) * .9 * amp, 0, 0);
  if (armed) { boneRot(R.UpperArmR, 0, 1.38, -.22 + pitch * .9); boneRot(R.UpperArmL, 0, -1.0, .3 - pitch * .9); boneRot(R.LowerArmL, 0, -.85, 0); boneRot(R.LowerArmR, 0, 0, 0); }
  else { boneRot(R.UpperArmR, 0, -sw * .4 * amp, -1.28); boneRot(R.UpperArmL, 0, -sw * .4 * amp, 1.28); boneRot(R.LowerArmL, 0, 0, 0); boneRot(R.LowerArmR, 0, 0, 0); }
  boneRot(R.Head, -pitch * .5, 0, 0); boneRot(R.Torso, -pitch * .25, 0, 0);
}
function rmAvatar(a) { if (!a) return; scene.remove(a.g); a.g.traverse(o => { if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); }

/* braços e armas em primeira pessoa */
let vm, vmModels = [], muzzle;
function cyl(r1, r2, len, mat, parent, x, y, z, rx, rz) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, len, 10), mat); m.position.set(x, y, z); m.rotation.set(rx || 0, 0, rz || 0); parent.add(m); return m; }
function mkArm(parent, x, y, z, rx, ry) {      // antebraço com manga + mão
  const g = new THREE.Group(), skin = SM(0xb47a55, { roughness: .8 }), sleeve = SM(0x2c3e5a, { roughness: .9 });
  cyl(.03, .037, .24, sleeve, g, 0, 0, .2, Math.PI / 2); cyl(.026, .03, .13, skin, g, 0, 0, .015, Math.PI / 2);
  const h = new THREE.Mesh(new THREE.SphereGeometry(.036, 10, 8), skin); h.scale.set(1, .8, 1.3); h.position.z = -.085; g.add(h);
  g.position.set(x, y, z); g.rotation.set(rx || 0, ry || 0, 0); parent.add(g); return g;
}
function fitModel(name, len) { const src = MODELS[name]; if (!src) return new THREE.Group(); const o = src.clone(true), h = new THREE.Group(); h.add(o); const bb = new THREE.Box3().setFromObject(h), sz = new THREE.Vector3(); bb.getSize(sz); const c = new THREE.Vector3(); bb.getCenter(c); o.position.sub(c); h.scale.setScalar(len / Math.max(sz.x, sz.y, sz.z)); h.userData.size = sz; h.traverse(q => { if (q.isMesh) { q.castShadow = false; q.receiveShadow = false; } }); return h; }
function buildViewModel() {
  vm = new THREE.Group(); camera.add(vm);
  const mk = fn => { const g = new THREE.Group(); fn(g); g.visible = false; vm.add(g); vmModels.push(g); };
  const wood = SM(0x7a4a22, { roughness: .8 });
  mk(g => {   // estilingue
    cyl(.016, .019, .2, wood, g, 0, -.07, 0); cyl(.012, .015, .14, wood, g, -.04, .075, 0, 0, .42); cyl(.012, .015, .14, wood, g, .04, .075, 0, 0, -.42);
    const band = SM(0xb5322a, { roughness: .6 }); const b1 = cyl(.004, .004, .2, band, g, -.045, .125, .095, Math.PI / 2, 0); b1.rotation.y = -.22; const b2 = cyl(.004, .004, .2, band, g, .045, .125, .095, Math.PI / 2, 0); b2.rotation.y = .22;
    const pad = new THREE.Mesh(new THREE.BoxGeometry(.05, .03, .01), SM(0x4a3020)); pad.position.set(0, .125, .19); g.add(pad);
    mkArm(g, .0, -.1, .08, 1.0, .25); mkArm(g, -.03, .1, .3, .5, -.9);
  });
  mk(g => {   // chumbinho (modelo Quaternius)
    const w = fitModel('weapons/Shotgun_1', .78); w.rotation.y = Math.PI / 2; w.position.set(0, 0, -.14); g.add(w);
    mkArm(g, .0, -.05, .2, .75, .3); mkArm(g, -.01, -.06, -.14, .45, -.95);
    muzzle = new THREE.Object3D(); muzzle.position.set(0, .01, -.56); g.add(muzzle);
  });
  mk(g => {   // veneno
    const w = fitModel('weapons/Can_Red', .2); w.position.set(0, .03, 0); g.add(w);
    cyl(.012, .012, .03, SM(0xeeeeee), g, 0, .145, 0); mkArm(g, .0, -.04, .1, .95, .3);
  });
  mk(g => {   // vinil
    const d = new THREE.Group(); const disc = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .006, 28), SM(0x121214, { roughness: .25, metalness: .3 })); d.add(disc);
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(.052, .052, .008, 20), SM(0xc8352b)); d.add(lab); const ring = new THREE.Mesh(new THREE.TorusGeometry(.11, .002, 4, 28), SM(0x2a2a2e)); ring.rotation.x = Math.PI / 2; ring.position.y = .004; d.add(ring);
    d.rotation.set(.7, 0, .3); d.position.set(-.04, .04, 0); g.add(d); mkArm(g, .07, -.07, .1, .85, .35);
  });
  mk(g => {   // vassoura
    const b = new THREE.Group(); cyl(.015, .015, 1.2, SM(0xc09a5a, { roughness: .7 }), b, 0, 0, 0, Math.PI / 2);
    const br = new THREE.Mesh(new THREE.CylinderGeometry(.12, .065, .2, 4, 1), SM(0xd9b35c, { roughness: 1 })); br.rotation.set(Math.PI / 2, Math.PI / 4, 0); br.scale.set(1, 1, .45); br.position.z = -.68; b.add(br);
    cyl(.019, .019, .05, SM(0xb5322a), b, 0, 0, -.57, Math.PI / 2); b.rotation.x = .5; b.position.set(0, .12, -.25); g.add(b);
    mkArm(g, .0, -.08, .12, .9, .3); mkArm(g, -.02, .05, -.16, .7, -.9);
  });
  vmModels.forEach(g => g.position.set(.22, -.21, -.6));
  setWeapon(me.weapon);
}
/* partículas, traços e projéteis */
const NP = 260; let pGeo, pPos, pCol, pVel = [], pLife = new Float32Array(NP), pi = 0;
const tracers = [], projs = [];
function buildFx() {
  pGeo = new THREE.BufferGeometry(); pPos = new Float32Array(NP * 3).fill(-999); pCol = new Float32Array(NP * 3);
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  for (let i = 0; i < NP; i++) pVel.push([0, 0, 0, 0]);
  const pts = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: .1, vertexColors: true, transparent: true, opacity: .9, depthWrite: false })); pts.frustumCulled = false; scene.add(pts);
  for (let i = 0; i < 8; i++) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3)); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xfff2b0, transparent: true })); l.visible = false; l.frustumCulled = false; scene.add(l); tracers.push({ l, t: 0 }); }
}
function puff(x, y, z, n, col, sp, grav, life) {
  for (let k = 0; k < n; k++) { const i = pi = (pi + 1) % NP; pPos[i * 3] = x; pPos[i * 3 + 1] = y; pPos[i * 3 + 2] = z; pCol[i * 3] = col[0]; pCol[i * 3 + 1] = col[1]; pCol[i * 3 + 2] = col[2]; const v = pVel[i]; v[0] = (Math.random() - .5) * sp; v[1] = (Math.random() - .2) * sp; v[2] = (Math.random() - .5) * sp; v[3] = grav === undefined ? 9 : grav; pLife[i] = (life || .5) * (.6 + Math.random() * .6); }
}
function sprayFx(ox, oy, oz, dx, dy, dz) {
  for (let k = 0; k < 5; k++) { const i = pi = (pi + 1) % NP; pPos[i * 3] = ox + dx * .5; pPos[i * 3 + 1] = oy + dy * .5 - .12; pPos[i * 3 + 2] = oz + dz * .5; pCol[i * 3] = .55; pCol[i * 3 + 1] = .95; pCol[i * 3 + 2] = .4; const v = pVel[i], s = 9 + Math.random() * 4; v[0] = dx * s + (Math.random() - .5) * 2.2; v[1] = dy * s + (Math.random() - .5) * 2.2; v[2] = dz * s + (Math.random() - .5) * 2.2; v[3] = 1; pLife[i] = .45; }
}
function tracer(ax, ay, az, bx_, by, bz) {
  let t = tracers[0]; for (const q of tracers) if (q.t < t.t) t = q;
  const p = t.l.geometry.attributes.position.array; p[0] = ax; p[1] = ay; p[2] = az; p[3] = bx_; p[4] = by; p[5] = bz; t.l.geometry.attributes.position.needsUpdate = true; t.t = .12; t.l.visible = true;
}
function updFx(dt) {
  for (let i = 0; i < NP; i++) { if (pLife[i] <= 0) continue; pLife[i] -= dt; const v = pVel[i]; if (pLife[i] <= 0) { pPos[i * 3 + 1] = -999; continue; } v[1] -= v[3] * dt; pPos[i * 3] += v[0] * dt; pPos[i * 3 + 1] += v[1] * dt; pPos[i * 3 + 2] += v[2] * dt; }
  pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;
  for (const t of tracers) if (t.t > 0) { t.t -= dt; t.l.material.opacity = Math.max(0, t.t / .12); if (t.t <= 0) t.l.visible = false; }
}
function pointSolid(x, y, z) { for (let i = 0; i < solids.length; i++) { const s = solids[i]; if (x > s[0] && x < s[3] && y > s[1] && y < s[4] && z > s[2] && z < s[5]) return true; } return false; }
/* quem: 'me' (meu, causa dano nos outros), 'bot' (de bot, causa dano local), 'vis' (só visual, de jogador remoto) */
function spawnProj(kind, wi, owner, x, y, z, vx, vy, vz) {
  const w = WEAPONS[wi]; let mesh;
  if (wi === 3) { mesh = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .015, 14), M(0x151515)); const l = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .018, 10), M(0xd23a2e)); mesh.add(l); }
  else mesh = new THREE.Mesh(new THREE.BoxGeometry(.08, .08, .08), M(0x5a5a5a));
  scene.add(mesh); projs.push({ kind, wi, owner, x, y, z, vx, vy, vz, g: w.grav, b: w.bounce || 0, life: 3.5, mesh });
}
function killProj(p) { scene.remove(p.mesh); p.mesh.geometry.dispose(); p.dead = true; }
function updProjs(dt) {
  for (const p of projs) {
    p.life -= dt; if (p.life <= 0) { killProj(p); continue; }
    p.vy -= p.g * dt;
    const sub = 2;
    for (let s = 0; s < sub && !p.dead; s++) {
      const h = dt / sub, nx = p.x + p.vx * h, ny = p.y + p.vy * h, nz = p.z + p.vz * h;
      if (pointSolid(nx, ny, nz)) {
        if (p.b > 0) { p.b--; if (pointSolid(nx, p.y, p.z)) p.vx *= -.8; if (pointSolid(p.x, ny, p.z)) p.vy *= -.6; if (pointSolid(p.x, p.y, nz)) p.vz *= -.8; puff(p.x, p.y, p.z, 4, [.2, .2, .2], 2); sfxAt('hit', p.x, p.y, p.z); continue; }
        puff(p.x, p.y, p.z, 7, p.wi === 3 ? [.15, .15, .15] : [.75, .72, .65], 3); killProj(p); break;
      }
      p.x = nx; p.y = ny; p.z = nz;
      if (p.kind === 'vis') continue;
      const tg = [];
      if (p.kind === 'me') { for (const id in others) tg.push(others[id]); }
      else { tg.push(me); for (const id in others) if (id !== p.owner) tg.push(others[id]); }
      for (const o of tg) {
        if (!o.alive) continue;
        if (Math.hypot(o.x - p.x, o.z - p.z) < .48 && p.y > o.y - .05 && p.y < o.y + 1.85) {
          const head = p.y > o.y + 1.42; let dmg = WEAPONS[p.wi].dmg * (head ? 1.5 : 1);
          if (p.kind === 'me') dealDamage(o, dmg, p.wi, head);
          else { dmg *= LV().dmg; if (o === me) hurtMe(dmg, p.owner, p.wi, p.x - p.vx, p.z - p.vz); else if (o.bot) botDamage(o, dmg, others[p.owner], p.wi); else netSend({ t: 'h', to: o.id, dmg: Math.round(dmg), w: p.wi, by: p.owner }); }
          puff(p.x, p.y, p.z, 8, [.9, .85, .7], 3); killProj(p); break;
        }
      }
    }
    if (!p.dead) { p.mesh.position.set(p.x, p.y, p.z); p.mesh.rotation.y += dt * 22; }
  }
  for (let i = projs.length - 1; i >= 0; i--) if (projs[i].dead) projs.splice(i, 1);
}

/* ---------- física compartilhada (eu e bots) ---------- */
function physics(e, wx, wz, jump, dt) {
  const was = e.onGround;
  const n = Math.max(1, Math.ceil(Math.hypot(wx, wz) * dt / .2));
  for (let s = 0; s < n; s++) { if (wx) tryMove(e, e.x + wx * dt / n, e.z); if (wz) tryMove(e, e.x, e.z + wz * dt / n); }
  let jumped = false;
  if (jump && e.onGround) { e.vy = JUMP; e.onGround = false; jumped = true; }
  e.vy -= GRAV * dt; if (e.vy < -30) e.vy = -30;
  const ny = e.y + e.vy * dt, t = overlapTop(e.x, ny, e.z);
  if (t === null) { e.y = ny; e.onGround = false; }
  else if (e.vy <= 0) { e.y = t; e.vy = 0; e.onGround = true; }
  else e.vy = 0;
  if (!e.onGround && was && !jumped && e.vy <= 0) { const t2 = overlapTop(e.x, e.y - .32, e.z); if (t2 !== null && t2 <= e.y + .002 && e.y - t2 <= .32) { e.y = t2; e.vy = 0; e.onGround = true; } }
  if (e.y < -30) { e.y = 0; e.x = 9; e.z = 24; e.vy = 0; }
  return jumped;
}
function spawnPoint() {
  const en = [me]; for (const id in others) en.push(others[id]);
  const sc = SPAWNS.map(s => { let m = 1e9; for (const o of en) if (o.alive) m = Math.min(m, Math.hypot(o.x - s[0], o.z - s[2]) + Math.abs(o.y - s[1]) * 2); return [m, s]; });
  sc.sort((a, b) => b[0] - a[0]); return sc[(Math.random() * Math.min(6, sc.length)) | 0][1];
}
function spawnMe() {
  const s = spawnPoint(); me.x = s[0]; me.y = s[1] + .01; me.z = s[2]; me.vy = 0; me.hp = 100; me.alive = true; me.pitch = 0;
  me.yaw = Math.atan2(-(12 - me.x), -(24 - me.z)); eyeY = EYE; $('dead').style.display = 'none';
}

/* ---------- tiro ---------- */
function aimDir() { const cp = Math.cos(me.pitch); return [-Math.sin(me.yaw) * cp, Math.sin(me.pitch), -Math.cos(me.yaw) * cp]; }
function rayEnt(ox, oy, oz, d, o) {     // devolve [t, cabeça?] ou null
  let best = null;
  const cx = o.x - ox, cy = o.y + 1.6 - oy, cz = o.z - oz, b = cx * d[0] + cy * d[1] + cz * d[2], q = cx * cx + cy * cy + cz * cz - .25 * .25, disc = b * b - q;
  if (disc >= 0) { const t = b - Math.sqrt(disc); if (t > 0) best = [t, true]; }
  const s = [o.x - .4, o.y, o.z - .4, o.x + .4, o.y + 1.45, o.z + .4];
  let tn = -1e9, tf = 1e9;
  for (let a = 0; a < 3; a++) { const od = [ox, oy, oz][a], inv = 1 / d[a]; let t1 = (s[a] - od) * inv, t2 = (s[a + 3] - od) * inv; if (t1 > t2) { const k = t1; t1 = t2; t2 = k; } tn = Math.max(tn, t1); tf = Math.min(tf, t2); }
  if (tf >= tn && tn > 0 && (!best || tn < best[0])) best = [tn, false];
  return best;
}
function los(ax, ay, az, bx_, by, bz) { const dx = bx_ - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz); if (L < .01) return true; return rayWorld(ax, ay, az, dx / L || 1e-9, dy / L || 1e-9, dz / L || 1e-9, L) >= L - .01; }
function nz(v) { return Math.abs(v) < 1e-9 ? 1e-9 : v; }
function fire() {
  const w = WEAPONS[me.weapon]; if (now < nextFire || !me.alive || state !== 'play' || now < winUntil) return;
  nextFire = now + w.cd; kick = 1; const d = aimDir(), ox = me.x, oy = me.y + eyeY, oz = me.z;
  const dd = [nz(d[0]), nz(d[1]), nz(d[2])];
  if (w.type === 'hit') {
    sfx(w.snd); let tw = rayWorld(ox, oy, oz, dd[0], dd[1], dd[2], 70), hit = null, head = false;
    if (flashLight) { flashLight.position.set(ox + d[0] * .7, oy + d[1] * .7, oz + d[2] * .7); flashLight.intensity = 5; }
    for (const id in others) { const o = others[id]; if (!o.alive) continue; const r = rayEnt(ox, oy, oz, dd, o); if (r && r[0] < tw) { tw = r[0]; hit = o; head = r[1]; } }
    const ex = ox + d[0] * tw, ey = oy + d[1] * tw, ez = oz + d[2] * tw;
    tracer(ox + d[0] * .5, oy + d[1] * .5 - .12, oz + d[2] * .5, ex, ey, ez); puff(ex, ey, ez, 6, hit ? [.95, .9, .75] : [.8, .78, .7], 2.5);
    if (hit) dealDamage(hit, w.dmg * (head ? 2 : 1), me.weapon, head);
    netSend({ t: 'f', w: me.weapon, a: [r2(ox), r2(oy), r2(oz), r2(ex), r2(ey), r2(ez)] });
  } else if (w.type === 'proj') {
    sfx(w.snd); const up = me.weapon === 3 ? .04 : .03;
    const v = [d[0] * w.speed, (d[1] + up) * w.speed, d[2] * w.speed], sx = ox + d[0] * .45, sy = oy + d[1] * .45 - .1, sz = oz + d[2] * .45;
    const safe = pointSolid(sx, sy, sz) ? [ox, oy - .1, oz] : [sx, sy, sz];
    spawnProj('me', me.weapon, me.id, safe[0], safe[1], safe[2], v[0], v[1], v[2]);
    netSend({ t: 'f', w: me.weapon, a: [r2(safe[0]), r2(safe[1]), r2(safe[2]), r2(v[0]), r2(v[1]), r2(v[2])] });
  } else {
    const melee = w.type === 'melee', range = w.range, cosA = melee ? .55 : .93;
    if (melee) { sfx(w.snd); swing = 1; } else if (now - lastSpray > .11) { sfx(w.snd); lastSpray = now; }
    if (!melee) sprayFx(ox, oy, oz, d[0], d[1], d[2]);
    for (const id in others) {
      const o = others[id]; if (!o.alive) continue;
      const vx = o.x - ox, vy = o.y + 1 - oy, vz = o.z - oz, L = Math.hypot(vx, vy, vz); if (L > range + .4) continue;
      if ((vx * d[0] + vy * d[1] + vz * d[2]) / (L || 1) < cosA && L > .9) continue;
      if (!los(ox, oy, oz, o.x, o.y + 1.2, o.z)) continue;
      dealDamage(o, w.dmg, me.weapon, false); if (melee) puff(o.x, o.y + 1.2, o.z, 8, [.9, .8, .5], 3);
    }
    netSend({ t: 'f', w: me.weapon, a: [r2(ox), r2(oy), r2(oz), r2(d[0]), r2(d[1]), r2(d[2])] });
  }
}
function r2(v) { return Math.round(v * 100) / 100; }
function dealDamage(o, dmg, wi, head) {
  hitMark(head); sfx('hit');
  if (o.bot) botDamage(o, dmg, me, wi); else netSend({ t: 'h', to: o.id, dmg: Math.round(dmg), w: wi });
}
function hitMark(head) { const h = $('hitm'); h.style.color = head ? '#e9b949' : '#fff'; h.style.opacity = 1; clearTimeout(hitMark.t); hitMark.t = setTimeout(() => h.style.opacity = 0, 130); }
function nameOf(id) { return id === me.id ? me.name : (others[id] ? others[id].name : '???'); }
function hurtMe(dmg, by, wi, fx, fz) {
  if (!me.alive || state !== 'play' || now < winUntil) return;
  me.hp -= dmg; me.lastHurt = now; sfx('hurt');
  const v = $('vig'); v.style.opacity = .75; clearTimeout(hurtMe.t); hurtMe.t = setTimeout(() => v.style.opacity = 0, 220);
  if (me.hp <= 0) {
    me.hp = 0; me.alive = false; me.d++; me.respawn = now + RESPAWN; sfx('die');
    $('dead').style.display = 'flex'; $('deadBy').textContent = (by === me.id ? 'Você se derrubou' : nameOf(by) + ' te derrubou') + ' · ' + WEAPONS[wi].name;
    feed(nameOf(by), me.name, wi);
    if (others[by] && others[by].bot) { others[by].k++; checkBotWin(others[by]); }
    netSend({ t: 'k', v: me.id, by: by, w: wi });
  }
}
function feed(a, b, wi) {
  const f = $('feed'), d = document.createElement('div'); d.textContent = a + '  ›  ' + b + '  ·  ' + WEAPONS[wi].name; f.appendChild(d);
  while (f.children.length > 4) f.removeChild(f.firstChild); setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 5000);
}
function gotKill() { me.k++; sfx('kill'); if (me.k >= GOAL) { netSend({ t: 'win', n: me.name }); handleWin(me.name); } }
function handleWin(name) {
  if (now < winUntil) return; winUntil = now + 6; sfx('win');
  $('win').style.display = 'flex'; $('winName').textContent = name + ' venceu!'; renderScore($('winScore'));
  setTimeout(() => { $('win').style.display = 'none'; me.k = me.d = 0; for (const id in others) { const o = others[id]; if (o.bot) { o.k = o.d = 0; botSpawn(o); } } if (state === 'play') spawnMe(); }, 6000);
}

/* ---------- bots (modo treino) ---------- */
function addBot(i) {
  const id = 'bot' + i + (mode === 'online' ? '_' + me.id.slice(0, 5) : ''), b = { id, bot: true, name: BOTNAMES[i % BOTNAMES.length], ci: i + 1, x: 0, y: 0, z: 0, vy: 0, yaw: 0, pitch: 0, onGround: false, hp: 100, alive: true, weapon: 0, k: 0, d: 0, wp: null, wpi: 0, cur: null, vis: {}, think: 0, enemy: null, cd: 1, lx: 0, lz: 0, stuck: 0, jump: false, str: 1, respawn: 0, walk: 0 };
  b.av = mkAvatar(b.ci, b.name); others[id] = b; botSpawn(b);
}
function botSpawn(b) { const s = spawnPoint(); b.x = s[0]; b.y = s[1] + .01; b.z = s[2]; b.vy = 0; b.hp = 100; b.alive = true; b.wp = null; b.cur = null; b.enemy = null; b.cd = .8; }
function botDamage(b, dmg, by, wi) {
  if (!b.alive || now < winUntil) return; b.hp -= dmg; puff(b.x, b.y + 1.2, b.z, 5, [.95, .9, .8], 2.5);
  if (by && by !== me && !b.enemy) b.enemy = by;
  if (b.hp <= 0) {
    b.alive = false; b.d++; b.respawn = now + RESPAWN; sfxAt('die', b.x, b.y, b.z);
    feed(by ? by.name : '?', b.name, wi);
    if (mode === 'online') netSend({ t: 'k', v: b.id, by: by ? by.id : '', w: wi });
    if (by === me) gotKill(); else if (by && by.bot) { by.k++; checkBotWin(by); }
  }
}
function checkBotWin(b) { if (b.k >= GOAL) { if (mode === 'online') netSend({ t: 'win', n: b.name }); handleWin(b.name); } }
let ADJ = null;
function buildNav() {
  ADJ = WAYPTS.map(() => []);
  for (let i = 0; i < WAYPTS.length; i++) for (let j = i + 1; j < WAYPTS.length; j++) {
    const a = WAYPTS[i], c = WAYPTS[j], d = Math.hypot(a[0] - c[0], a[2] - c[2]); if (d < .8 || d > 13 || Math.abs(a[1] - c[1]) > 3.3) continue;
    if (los(a[0], a[1] + 1.25, a[2], c[0], c[1] + 1.25, c[2])) { ADJ[i].push(j); ADJ[j].push(i); }
  }
}
function nearestWp(x, y, z, needLos) {
  let bd = 1e9, bi = -1;
  for (let k = 0; k < WAYPTS.length; k++) { const w = WAYPTS[k], d = Math.hypot(w[0] - x, w[2] - z) + Math.abs(w[1] - y) * 3; if (d < bd && (!needLos || los(x, y + 1.25, z, w[0], w[1] + 1.25, w[2]))) { bd = d; bi = k; } }
  return bi < 0 && needLos ? nearestWp(x, y, z, false) : bi;
}
function bfsNext(a, goal) {
  const par = new Int16Array(WAYPTS.length).fill(-1), q = [a]; par[a] = a;
  for (let h = 0; h < q.length; h++) { const k = q[h]; if (k === goal) break; for (const j of ADJ[k]) if (par[j] < 0) { par[j] = k; q.push(j); } }
  if (par[goal] < 0) return -1; let k = goal; while (par[k] !== a) k = par[k]; return k;
}
function pickWp(b) {
  if (!ADJ) buildNav();
  const cur = b.cur;
  if (cur == null) { const i = nearestWp(b.x, b.y, b.z, true); b.wpi = i; b.wp = WAYPTS[i]; return; }
  let next = -1;
  if (Math.random() < .7) {
    let tg = me.alive ? me : null;
    if (!tg || Math.random() < .25) { let bd = 1e9; for (const id in others) { const o = others[id]; if (o === b || !o.alive) continue; const d = Math.hypot(o.x - b.x, o.z - b.z); if (d < bd) { bd = d; tg = o; } } }
    if (tg) { const goal = nearestWp(tg.x, tg.y, tg.z, false); if (goal !== cur) next = bfsNext(cur, goal); }
  }
  if (next < 0) { let bt = 1e18; for (const j of ADJ[cur]) { const t = (b.vis[j] || 0) + Math.random() * 3; if (t < bt) { bt = t; next = j; } } }
  if (next < 0) next = cur;
  b.wpi = next; b.wp = WAYPTS[next];
}
function turnTo(cur, tgt, max) { let d = tgt - cur; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return cur + Math.max(-max, Math.min(max, d)); }
function botUpdate(b, dt) {
  if (!b.alive) { if (now > b.respawn && now >= winUntil) botSpawn(b); return; }
  if (now < winUntil) return;
  b.think -= dt;
  if (b.think <= 0) {
    b.think = LV().think + Math.random() * .15; b.enemy = null; let bd = 24;
    const cs = [me]; for (const id in others) if (others[id] !== b) cs.push(others[id]);
    for (const o of cs) { if (!o.alive) continue; const d = Math.hypot(o.x - b.x, o.y - b.y, o.z - b.z) * (o === me ? .8 : 1); if (d < bd && los(b.x, b.y + 1.5, b.z, o.x, o.y + 1.3, o.z)) { bd = d; b.enemy = o; } }
    const mv = Math.hypot(b.x - b.lx, b.z - b.lz); b.lx = b.x; b.lz = b.z;
    if (mv < .2) { b.stuck++; if (b.stuck >= 2) { b.jump = true; b.str = -b.str; } if (b.stuck >= 4) { b.wp = null; b.cur = null; b.stuck = 0; } } else b.stuck = 0;
    if (Math.random() < .15) b.str = -b.str;
  }
  if (b.wp && Math.hypot(b.wp[0] - b.x, b.wp[2] - b.z) < .45 && Math.abs(b.wp[1] - b.y) < 1.2) { b.cur = b.wpi; b.vis[b.cur] = now; b.wp = null; }
  if (!b.wp) pickWp(b);
  let wx = 0, wz = 0, tx, tz;
  if (b.enemy && b.enemy.alive) {
    const e = b.enemy, dx = e.x - b.x, dz = e.z - b.z, d = Math.hypot(dx, dz) || 1, dy = e.y + 1.1 - (b.y + 1.5);
    const ty = Math.atan2(-dx, -dz); b.yaw = turnTo(b.yaw, ty, dt * LV().turn); b.pitch = Math.atan2(dy, d);
    const fx = dx / d, fz = dz / d; let f = d > 6.5 ? 1 : d < 2.2 ? -.2 : .25; if (d < 3.2 && Math.abs(e.y - b.y) < 1) f = d > 1.5 ? .9 : -.3;
    wx = (fx * f + -fz * b.str * .7) * SPEED * .94 * LV().spd; wz = (fz * f + fx * b.str * .7) * SPEED * .94 * LV().spd;
    b.cd -= dt; let dyaw = ty - b.yaw; while (dyaw > Math.PI) dyaw -= 2 * Math.PI; while (dyaw < -Math.PI) dyaw += 2 * Math.PI;
    if (b.cd <= 0 && Math.abs(dyaw) < .25) {
      if (d < 2.3 && Math.abs(e.y - b.y) < 1.2) { b.weapon = 4; b.cd = 1.1; sfxAt('broom', b.x, b.y, b.z); netSend({ t: 'f', w: 4, a: [r2(b.x), r2(b.y + 1.4), r2(b.z), 0, 0, 0] }); if (e === me) hurtMe(LV().melee, b.id, 4, b.x, b.z); else if (e.bot) botDamage(e, 28, b, 4); else netSend({ t: 'h', to: e.id, dmg: LV().melee, w: 4, by: b.id }); }
      else {
        b.weapon = Math.random() < .3 ? 3 : 0; const w = WEAPONS[b.weapon]; b.cd = w.cd + LV().cd + Math.random() * .7;
        const L = Math.hypot(dx, dy, dz), tt = L / w.speed, er = LV().err;
        const ax = dx / L + (Math.random() - .5) * er, ay = (dy + .5 * w.grav * tt * tt) / L + (Math.random() - .5) * er, az = dz / L + (Math.random() - .5) * er;
        spawnProj('bot', b.weapon, b.id, b.x + ax * .5, b.y + 1.45, b.z + az * .5, ax * w.speed, ay * w.speed, az * w.speed); sfxAt(w.snd, b.x, b.y, b.z);
        netSend({ t: 'f', w: b.weapon, a: [r2(b.x + ax * .5), r2(b.y + 1.45), r2(b.z + az * .5), r2(ax * w.speed), r2(ay * w.speed), r2(az * w.speed)] });
      }
    }
  } else if (b.wp) {
    const dx = b.wp[0] - b.x, dz = b.wp[2] - b.z, d = Math.hypot(dx, dz) || 1; wx = dx / d * SPEED * LV().spd; wz = dz / d * SPEED * LV().spd;
    b.yaw = turnTo(b.yaw, Math.atan2(-dx, -dz), dt * 6); b.pitch = 0;
  }
  physics(b, wx, wz, b.jump, dt); b.jump = false; b.walk += Math.hypot(wx, wz) * dt;
}

/* ---------- laço principal ---------- */
let lastT = 0, netAcc = 0, hudAcc = 0, fpsN = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  let dt = (ts - lastT) / 1000; lastT = ts; if (!(dt > 0)) dt = .016; if (dt > .05) dt = .05; fpsN++;
  step(dt); if (composer) composer.render(); else renderer.render(scene, camera);
}
function step(dt) {
  now += dt;
  if (state === 'menu') { const a = now * .08 + 2.2; camera.position.set(11 + Math.cos(a) * 23, 8, 29 + Math.sin(a) * 23); camera.lookAt(10, -1, 26); if (vm) vm.visible = false; }
  else {
    if (vm) vm.visible = true;
    if (me.alive && now >= winUntil) {
      readKeys();
      const s = Math.sin(me.yaw), c = Math.cos(me.yaw), l = Math.hypot(inp.mx, inp.mz), k = l > 1 ? 1 / l : 1;
      const f = -inp.mz * k, r = inp.mx * k;
      const wx = (-s * f + c * r) * SPEED, wz = (-c * f - s * r) * SPEED;
      const wasG = me.onGround, vy0 = me.vy; if (physics(me, wx, wz, inp.jump, dt)) sfx('jump'); if (!wasG && me.onGround && vy0 < -5) { sfx('land'); landK = Math.min(1, -vy0 / 12); }
      footsteps(me.onGround && Math.hypot(wx, wz) > 1);
      if (me.onGround) bob += Math.hypot(wx, wz) * dt;
      if (inp.fire) fire();
      if (now - me.lastHurt > 6 && me.hp < 100) me.hp = Math.min(100, me.hp + 9 * dt);
    } else { footsteps(false); if (!me.alive && now > me.respawn && now >= winUntil) spawnMe(); }
    const te = me.alive ? EYE : .35; eyeY += (te - eyeY) * Math.min(1, dt * (me.alive ? 14 : 5));
    if (me.alive) camY += (me.y - camY) * Math.min(1, dt * 18); else camY = me.y;
    if (Math.abs(me.y - camY) > 1.2) camY = me.y;
    landK = Math.max(0, landK - dt * 5); camera.position.set(me.x, camY + eyeY - landK * .09, me.z); camera.rotation.set(me.pitch + kick * .012, me.yaw, me.alive ? Math.sin(bob * 1.6) * .004 : .5);
    // arma
    kick = Math.max(0, kick - dt * 7); swing = Math.max(0, swing - dt * 4);
    if (vm) {
    for (let i = 0; i < vmModels.length; i++) vmModels[i].visible = i === me.weapon && me.alive;
    swapT = Math.max(0, swapT - dt * 4); vm.position.set(Math.cos(bob * 1.6) * .008, -Math.abs(Math.sin(bob * 1.6)) * .01 - kick * .012 - swapT * .3, kick * .06);
    const wcd = WEAPONS[me.weapon].cd, rl = wcd >= .8 ? Math.max(0, Math.min(1, (nextFire - now) / wcd)) : 0, dip = Math.sin(Math.PI * rl) * (rl < .85 ? 1 : 0);
    vm.rotation.set(kick * .16 - swing * 1.0 - dip * .32, swing * .8 + dip * .12, dip * .1); vm.position.y -= dip * .05;
    const cdEl = $('cd'); if (wcd >= .4 && now < nextFire) { cdEl.style.opacity = 1; $('cdf').style.width = (100 - (nextFire - now) / wcd * 100) + '%'; } else cdEl.style.opacity = 0;
    }
    for (const id in others) { const o = others[id]; if (o.bot) botUpdate(o, dt); else remoteUpdate(o, dt); drawAvatar(o, dt); }
    updProjs(dt);
    netAcc += dt; if (netAcc > .085) { netAcc = 0; netState(); }
    hudAcc += dt; if (hudAcc > .15) { hudAcc = 0; hud(); }
    mmAcc += dt; if (mmAcc > .07) { mmAcc = 0; drawMini(); }
  }
  updFx(dt); updLights(dt);
  if (flashLight && flashLight.intensity > 0) flashLight.intensity = Math.max(0, flashLight.intensity - dt * 60);
}
let camY = 0, swapT = 0, landK = 0;
function drawAvatar(o, dt) {
  const a = o.av; if (!a) return;
  a.g.position.set(o.x, o.y, o.z); a.g.rotation.y = o.yaw;
  if (!o.alive) { a.g.rotation.x = Math.min(Math.PI / 2, (a.g.rotation.x || 0) + dt * 6); a.g.position.y = o.y + .12; if (a.gun) a.gun.visible = false; return; }
  a.g.rotation.x = 0; if (a.gun) { a.gun.visible = true; a.gun.rotation.x = o.pitch || 0; }
  const sp = Math.hypot(o.x - (a.px === undefined ? o.x : a.px), o.z - (a.pz === undefined ? o.z : a.pz)) / Math.max(dt, .001); a.px = o.x; a.pz = o.z;
  a.amp = (a.amp || 0) + ((sp > .6 ? 1 : 0) - (a.amp || 0)) * Math.min(1, dt * 10); a.ph = (a.ph || 0) + Math.min(sp, 7) * dt;
  poseAvatar(a, a.ph, o.pitch || 0, true);
}
function remoteUpdate(o, dt) {
  const k = Math.min(1, dt * 13), px = o.x, pz = o.z;
  if (Math.hypot(o.tx - o.x, o.ty - o.y, o.tz - o.z) > 6) { o.x = o.tx; o.y = o.ty; o.z = o.tz; }
  o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; o.z += (o.tz - o.z) * k; o.yaw = turnTo(o.yaw, o.tyaw, dt * 14);
  o.walk = (o.walk || 0) + Math.hypot(o.x - px, o.z - pz);
}

/* ---------- placar e HUD ---------- */
function allPlayers() { const l = [{ name: me.name, k: me.k, d: me.d, ci: me.ci, me: 1 }]; for (const id in others) { const o = others[id]; l.push({ name: o.name, k: o.k, d: o.d, ci: o.ci }); } l.sort((a, b) => b.k - a.k || a.d - b.d); return l; }
function renderScore(el) {
  el.innerHTML = ''; for (const p of allPlayers()) { const r = document.createElement('div'); r.className = 'srow' + (p.me ? ' sme' : ''); const n = document.createElement('span'); n.textContent = p.name; n.style.color = '#' + ('00000' + COLORS[p.ci % COLORS.length].toString(16)).slice(-6); const v = document.createElement('b'); v.textContent = p.k + ' / ' + p.d; r.appendChild(n); r.appendChild(v); el.appendChild(r); }
}
let lastArea = '', mmLayers = null, showOthers = true, mmAcc = 0;
function buildMini() {
  const S = 8; mmLayers = [0, 1].map(l => {
    const c = document.createElement('canvas'); c.width = 26 * S; c.height = 48 * S; const g = c.getContext('2d'), y0 = l ? -2.8 : .2, y1 = l ? -1.2 : 1.8;
    g.fillStyle = 'rgba(255,255,255,.13)'; AREAS.forEach(a => { if (l ? a[5] < -1 : a[5] >= -1) g.fillRect((a[1] + 1) * S, (a[2] + 1) * S, (a[3] - a[1]) * S, (a[4] - a[2]) * S); });
    g.fillStyle = 'rgba(255,255,255,.85)'; solids.forEach(s => { if (s[1] <= y0 && s[4] >= y1) g.fillRect((s[0] + 1) * S, (s[2] + 1) * S, Math.max(1.5, (s[3] - s[0]) * S), Math.max(1.5, (s[5] - s[2]) * S)); });
    return c;
  });
}
function drawMini() {
  const cv = $('mini'); if (!cv || cv.style.display === 'none') return; if (!mmLayers) buildMini();
  const g = cv.getContext('2d'), W = cv.width, C = W / 2, k = W / 30, S = 8, low = me.y < -1.5, cs = Math.cos(me.yaw), sn = Math.sin(me.yaw);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, W); g.fillStyle = 'rgba(10,12,16,.62)'; g.fillRect(0, 0, W, W);
  g.translate(C, C); g.rotate(me.yaw); g.scale(k / S, k / S); g.drawImage(mmLayers[low ? 1 : 0], -(me.x + 1) * S, -(me.z + 1) * S); g.setTransform(1, 0, 0, 1, 0, 0);
  if (showOthers) for (const id in others) {
    const o = others[id]; if (!o.alive) continue; const dx = o.x - me.x, dz = o.z - me.z; let rx = (dx * cs - dz * sn) * k, ry = (dx * sn + dz * cs) * k; const d = Math.hypot(rx, ry), R = C - 7; if (d > R) { rx *= R / d; ry *= R / d; }
    const col = '#' + ('00000' + COLORS[o.ci % COLORS.length].toString(16)).slice(-6), same = Math.abs(o.y - me.y) < 2;
    g.beginPath(); g.arc(C + rx, C + ry, W * .032, 0, 7); if (same) { g.fillStyle = col; g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(0,0,0,.7)'; g.stroke(); } else { g.lineWidth = W * .014; g.strokeStyle = col; g.stroke(); }
  }
  g.fillStyle = '#e9b949'; g.beginPath(); g.moveTo(C, C - W * .055); g.lineTo(C + W * .038, C + W * .04); g.lineTo(C - W * .038, C + W * .04); g.closePath(); g.fill();
}
function hud() {
  $('hpf').style.width = Math.max(0, me.hp) + '%'; $('hpf').style.background = me.hp > 30 ? '' : '#e8463a'; $('hpn').style.color = me.hp > 30 ? '' : '#ff6a5c'; $('hpn').textContent = Math.ceil(me.hp);
  const l = allPlayers(); $('score').textContent = me.k + ' / ' + GOAL + (l.length > 1 ? ' · líder: ' + l[0].name + ' ' + l[0].k : '');
  const a = areaName(me.x, me.y + .5, me.z); if (a !== lastArea) { lastArea = a; $('area').textContent = a; }
  if (!me.alive) $('deadT').textContent = now < winUntil ? '' : 'Voltando em ' + Math.max(0, Math.ceil(me.respawn - now)) + '…';
  if ($('pause').style.display === 'flex') renderScore($('pScore'));
}
function setWeapon(i) { if (i < 0 || i >= WEAPONS.length) return; if (i !== me.weapon) { swapT = 1; sfx('swap'); } me.weapon = i; const b = document.querySelectorAll('.wbtn'); b.forEach((e, k) => e.classList.toggle('on', k === i)); $('wname').textContent = WEAPONS[i].name; nextFire = Math.max(nextFire, now + .15); }

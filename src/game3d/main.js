import * as THREE from 'three';
import { makeDoll, makeTag, GENDER_HAIRS, OUTFITS_3D, HAIR_COLORS, GENDER_OUTFITS, OUTFIT_COLORS } from './doll.js';
import { buildWorld, buildHotelFloor, buildSimpleInterior, buildHouseInterior } from './world.js';
import { GameState, CITIES, HERMANAS, VECINOS, DULCERA, SALUDOS_VECINO, CASAS } from '../game/data.js';

const ROPA_IDX = (o) => Math.max(0, OUTFITS_3D.indexOf(o));

// ============================================================
// App 3D: máquina de estados create → storm → select → city → interior
// ============================================================
export class App {
  constructor(mount) {
    this.mount = mount;
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); // nitidez completa en pantallas retina
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.setClearColor(0x87b5e0);
    mount.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x87b5e0, 150, 820); // niebla lejana: se ven las otras ciudades
    this.camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 1600);

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x6a7a5a, 1.35)); // más luz para que los colores se vean vivos
    const sun = new THREE.DirectionalLight(0xfff2d9, 1.15);
    sun.position.set(60, 120, 40); this.scene.add(sun);
    const fill = new THREE.DirectionalLight(0xcfe4ff, 0.45); // luz de relleno para las sombras
    fill.position.set(-50, 60, -60); this.scene.add(fill);

    this.worldGroup = new THREE.Group(); this.scene.add(this.worldGroup);

    this.keys = {};
    this.azim = 0; this.pitch = 0.85; this.dist = 11;
    this.state = null;
    this.player = null;
    this.data = { colliders: [], interactables: [], neighbors: [] };
    this.currentKey = null;

    addEventListener('keydown', (e) => { this.keys[e.code] = true; if (e.code === 'KeyE') this.pulsarE(); if (e.code === 'Escape') cerrarDialogo(); });
    addEventListener('keyup', (e) => { this.keys[e.code] = false; });
    addEventListener('resize', () => this.resize());
    const cv = this.renderer.domElement;
    let drag = null;
    cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => {
      if (!drag) return;
      this.azim -= (e.clientX - drag.x) * 0.005;
      this.pitch = Math.min(1.25, Math.max(0.35, this.pitch + (e.clientY - drag.y) * 0.004));
      drag = { x: e.clientX, y: e.clientY };
    });
    cv.addEventListener('pointerup', () => drag = null);
    cv.addEventListener('wheel', (e) => { this.dist = Math.min(26, Math.max(5, this.dist + e.deltaY * 0.01)); e.preventDefault(); }, { passive: false });

    this.clock = new THREE.Clock();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  resize() {
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(innerWidth, innerHeight);
  }

  // ---------- carga de mundos ----------
  clearWorld() {
    while (this.worldGroup.children.length) {
      const c = this.worldGroup.children[0];
      this.worldGroup.remove(c);
    }
    this.anims = [];
    this.data = { colliders: [], interactables: [], neighbors: [] };
  }

  // recolecta aguas y burbujas para animarlas
  collectAnims() {
    this.anims = [];
    this.worldGroup.traverse((o) => {
      if (o.userData?.water) this.anims.push({ m: o, type: 'water', y0: o.position.y, ph: Math.random() * 6 });
      else if (o.userData?.bubble != null) this.anims.push({ m: o, type: 'bubble', y0: o.position.y, ph: o.userData.bubble });
    });
  }

  tick(dt) {
    this.time = (this.time || 0) + dt;
    if (!this.anims) return;
    for (const a of this.anims) {
      if (a.type === 'water') {
        a.m.position.y = a.y0 + Math.sin(this.time * 1.6 + a.ph) * 0.03;
        if (a.m.material) a.m.material.opacity = 0.72 + Math.sin(this.time * 2 + a.ph) * 0.06;
      } else { // burbuja del jacuzzi: sube y reaparece
        const rise = (this.time * 0.9 + a.ph) % 1;
        a.m.position.y = a.y0 + rise * 0.5;
        a.m.scale.setScalar(0.6 + rise * 0.7);
        a.m.material.opacity = 0.75 * (1 - rise);
      }
    }
  }

  addPlayer(spawn) {
    const p = GameState.player;
    this.player = makeDoll({
      gender: p.gender, hair: p.hair, hairColor: HAIR_COLORS[p.hairColor]?.c ?? 0x3b2b20,
      outfit: p.outfit, outfitColor: OUTFIT_COLORS[p.color] ?? 0x4fc3f7, face: p.face,
    });
    this.player.position.set(spawn.x, 0, spawn.z);
    this.player.rotation.y = spawn.yaw ?? 0;
    this.worldGroup.add(this.player);
    const tag = makeTag(GameState.name || 'TÚ', '#ffd97a');
    tag.scale.set(2.2, 0.55, 1); tag.position.y = 2.5; this.player.add(tag);
    this.spawn = spawn;
  }

  loadCity(exitPos) {
    this.clearWorld();
    this.state = 'city';
    document.body.dataset.screen = 'game';
    const vecinos = VECINOS.filter(v => !v.inside);
    this.data = buildWorld(this.worldGroup, GameState.city, {
      vecinos: vecinos.map(v => ({ ...v, outfit: ROPA_IDX(v.outfit) })),
      saludos: SALUDOS_VECINO,
      names: CITIES.map(c => c.name),
      casas: CASAS,
    });
    this.swims = this.data.swim || [];
    document.getElementById('hud-city').textContent = '🏙️ ' + CITIES[GameState.city].name;
    this.collectAnims();
    const sp = exitPos || this.data.spawn;
    this.addPlayer({ x: sp.x, z: sp.z, yaw: sp.yaw ?? Math.PI });
    this.azim = 0; this.pitch = 0.5; this.dist = 13; // mira hacia la avenida
  }

  loadInterior(key, from) {
    this.clearWorld();
    this.state = 'interior';
    document.body.dataset.screen = 'game';
    if (key.startsWith('hotel')) {
      const floor = key === 'hotel-2' ? 1 : 0;
      this.data = buildHotelFloor(this.worldGroup, floor);
    } else if (key.startsWith('casa-')) {
      const n = parseInt(key.split('-')[1], 10);
      this.data = buildHouseInterior(this.worldGroup, n, CASAS[n]);
    } else {
      let npcs = [];
      if (key === 'dulceria') npcs = [{ ...DULCERA, outfit: ROPA_IDX(DULCERA.outfit) }];
      if (key === 'farmacia' || key === 'gimnasio') {
        npcs = VECINOS.filter(v => v.inside === key).map(v => ({ ...v, outfit: ROPA_IDX(v.outfit) }));
      }
      this.data = buildSimpleInterior(this.worldGroup, key, npcs);
    }
    this.currentKey = key;
    this.swims = []; // en interiores no hay piscinas (la de la mansión se ve desde el patio)
    this.addPlayer(this.data.spawn);
    this.collectAnims();
    // cámara de interior: baja (para no atravesar el techo) y detrás del personaje
    this.azim = 0; this.pitch = 0.42; this.dist = key === 'hotel-lobby' ? 8 : key === 'hotel-2' ? 6 : 5.5;
    if (from) { /* volver aquí al salir */ this.data.exitTo = from; }
  }

  // ---------- interacción ----------
  cerca() {
    if (!this.player) return null;
    let best = null, bd = 3.4;
    for (const t of this.data.interactables) {
      const p = t.pos, dx = p.x - this.player.position.x, dz = p.z - this.player.position.z;
      const d = Math.hypot(dx, dz);
      if (d < bd) { bd = d; best = t; }
    }
    return best;
  }

  pulsarE() {
    if (this.state !== 'city' && this.state !== 'interior') return;
    if (dialogoAbierto()) { cerrarDialogo(); return; }
    const t = this.cerca();
    if (!t) return;
    switch (t.type) {
      case 'door':
        this.exitReturn = { x: t.pos.x, z: t.pos.z + 3 };
        this.loadInterior(t.key);
        break;
      case 'npc': case 'info':
        abrirDialogo(t.label, (t.getText ? t.getText() : (t.text ?? t.info ?? '')));
        break;
      case 'stairs-up': this.loadInterior('hotel-2'); break;
      case 'stairs-down': this.loadInterior('hotel-lobby'); break;
      case 'exit':
        if (this.currentKey && this.currentKey.startsWith('hotel') && t.label.includes('Bajar')) { this.loadInterior('hotel-lobby'); break; }
        this.loadCity(this.exitReturn);
        break;
    }
  }

  // ---------- bucle ----------
  loop() {
    requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    if ((this.state === 'city' || this.state === 'interior') && this.player) {
      this.mover(dt);
      this.animar(dt);
      this.tick(dt);
      this.camara();
    }
    if (this.preview) { this.preview.rotationY += dt; this.preview.update(); }
    this.renderer.render(this.scene, this.camera);
  }

  mover(dt) {
    if (dialogoAbierto()) return;
    const k = this.keys;
    let ix = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
    let iz = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0);
    this.moving = !!(ix || iz);
    if (!ix && !iz) return;
    const run = k.ShiftLeft || k.ShiftRight ? 1.8 : 1;
    const f = new THREE.Vector3(-Math.sin(this.azim), 0, -Math.cos(this.azim));
    const r = new THREE.Vector3(-f.z, 0, f.x);
    const dir = new THREE.Vector3().addScaledVector(f, iz).addScaledVector(r, ix).normalize();
    // ¿estoy dentro de una zona de agua? => NADO
    this.enAgua = null;
    for (const s of this.swims || []) {
      if (Math.abs(this.player.position.x - s.x) < s.w / 2 && Math.abs(this.player.position.z - s.z) < s.d / 2) { this.enAgua = s; break; }
    }
    const vel = (this.enAgua ? 4.2 : 7.5) * run * dt;
    const px = this.player.position;

    const col = (x, z) => this.data.colliders.some(c => x > c.minX - 0.45 && x < c.maxX + 0.45 && z > c.minZ - 0.45 && z < c.maxZ + 0.45);
    if (!col(px.x + dir.x * vel, px.z)) px.x += dir.x * vel;
    if (!col(px.x, px.z + dir.z * vel)) px.z += dir.z * vel;
    this.player.rotation.y = Math.atan2(dir.x, dir.z);
    this.moving = true; this.walkT = (this.walkT || 0) + dt * run * 10;
  }

  animar() {
    // paseo de los vecinos (dentro del grupo de cada ciudad)
    for (const n of this.data.neighbors) {
      n.t += n.speed * 0.016;
      const x = n.from + (Math.sin(n.t) * 0.5 + 0.5) * (n.to - n.from);
      const dx = x - n.doll.position.x;
      n.doll.position.x = x;
      if (Math.abs(dx) > 0.001) n.doll.rotation.y = dx > 0 ? Math.PI / 2 : -Math.PI / 2;
    }
    // la zona de "pulsar E" de los paseantes sigue a su muñeco (en coords de mundo)
    for (const it of this.data.interactables) {
      if (it.follow) it.pos.set(it.follow.position.x + (it.off || 0), 0, it.follow.position.z);
    }
    // flotar en el agua (nado) o caminar normal
    if (this.enAgua) {
      this.player.position.y = this.enAgua.feet + Math.sin((this.time || 0) * 3) * 0.06;
      this.player.rotation.x = -0.1;
    } else {
      this.player.rotation.x = 0;
      if (this.moving) this.player.position.y = 0.04 + Math.abs(Math.sin(this.walkT)) * 0.06;
      else this.player.position.y = 0;
    }
    const t = this.enAgua ? { label: '🏊 ¡Estás nadando! Sal caminando cuando quieras' } : this.cerca();
    const hint = document.getElementById('hud-hint');
    if (hint) {
      if (this.enAgua) { hint.style.display = 'block'; hint.innerHTML = '<b>🏊</b> Nadando — sal caminando cuando quieras'; }
      else if (t) { hint.style.display = 'block'; hint.innerHTML = `<b>E</b> — ${t.label}`; }
      else hint.style.display = 'none';
    }
    // HUD de mundo abierto: en qué ciudad estoy / distancias a las demás
    const dist = document.getElementById('hud-where');
    if (dist && this.data.cityCenters && this.state === 'city') {
      const p = this.player.position;
      const names = this.data.names || ['Ciudad 1', 'Ciudad 2', 'Ciudad 3'];
      const partes = [];
      this.data.cityCenters.forEach((cx, i) => {
        const d = Math.round(Math.hypot(p.x - cx, p.z - 40));
        if (d < 130) partes[0] = '📍 ' + names[i];
        else partes.push(`${cx < p.x ? '⬅' : '➡'} ${names[i]}: ${d} m`);
      });
      dist.textContent = partes.join('   ·   ');
      dist.style.display = partes.length ? 'block' : 'none';
    } else if (dist) dist.style.display = 'none';
  }

  camara() {
    const ox = this.dist * Math.cos(this.pitch) * Math.sin(this.azim);
    const oy = this.dist * Math.sin(this.pitch);
    const oz = this.dist * Math.cos(this.pitch) * Math.cos(this.azim);
    const p = this.player.position;
    this.camera.position.set(p.x + ox, p.y + oy + 0.8, p.z + oz);
    this.camera.lookAt(p.x, p.y + 1.5, p.z);
  }

  // ---------- preview del taller ----------
  setPreview(canvasHolder, opts) {
    if (!this.preview) {
      const sceneP = new THREE.Scene();
      sceneP.background = new THREE.Color(0x141c2e);
      sceneP.add(new THREE.HemisphereLight(0xffffff, 0x445566, 1.1));
      const l2 = new THREE.DirectionalLight(0xffffff, 0.9); l2.position.set(3, 6, 4); sceneP.add(l2);
      const camP = new THREE.PerspectiveCamera(38, 1, 0.1, 30);
      camP.position.set(0, 2.4, 5.4); camP.lookAt(0, 1.4, 0);
      const rend = new THREE.WebGLRenderer({ canvas: canvasHolder, antialias: true, alpha: true });
      rend.setSize(260, 330);
      const doll = makeDoll(opts);
      sceneP.add(doll);
      this.preview = {
        scene: sceneP, cam: camP, rend, doll, rotationY: 0,
        update: () => {
          doll.rotation.y = Math.sin(this.preview.rotationY * 0.8) * 0.6;
          rend.render(sceneP, camP);
        },
        set(opts2) {
          sceneP.remove(this.doll);
          this.doll = makeDoll(opts2);
          sceneP.add(this.doll);
        },
      };
    } else {
      this.preview.set(opts);
    }
  }
}

// ---------- helpers de diálogo (DOM) ----------
function dialogoAbierto() {
  const d = document.getElementById('dlg');
  return d && d.style.display === 'flex';
}
function abrirDialogo(name, text) {
  const d = document.getElementById('dlg');
  document.getElementById('dlg-name').textContent = name;
  document.getElementById('dlg-text').textContent = text;
  d.style.display = 'flex';
}
function cerrarDialogo() {
  const d = document.getElementById('dlg');
  if (d) d.style.display = 'none';
}
export { abrirDialogo, cerrarDialogo, dialogoAbierto };

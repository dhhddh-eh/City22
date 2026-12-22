const CITIES = [
  {id:'ufa', name:'Уфа', lat:54.7367, lon:55.9837},
  {id:'salavat', name:'Салават', lat:53.3617, lon:55.9245},
  {id:'sterlitamak', name:'Стерлитамак', lat:53.6303, lon:55.9310},
  {id:'meleuz', name:'Мелеуз', lat:52.9575, lon:55.9297}
];

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x7fb2e5);
scene.fog = new THREE.Fog(0x9cc4e8, 160, 560);
const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, 0.1, 1400);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x4a5a40, 0.9));
const sun = new THREE.DirectionalLight(0xfff2d6, 1.1);
sun.position.set(90, 140, 70);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -160; sun.shadow.camera.right = 160;
sun.shadow.camera.top = 160; sun.shadow.camera.bottom = -160;
scene.add(sun);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), new THREE.MeshLambertMaterial({color: 0x4e7344}));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const panelMat = new THREE.MeshLambertMaterial({map: TEX.panel.clone()});
const brickMat = new THREE.MeshLambertMaterial({map: TEX.brick.clone()});
const roofMat = new THREE.MeshLambertMaterial({map: TEX.roof.clone()});
[panelMat, brickMat].forEach(m => {
  m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping;
  m.map.repeat.set(0.14, 0.14);
});

let currentCar = buildLadaCar(LADA_CARS[0], LADA_CARS[0].colors[0]);
currentCar.position.set(0, 0, 20);
scene.add(currentCar);

let currentCityGroup = null;
let fallbackBuildings = null;

function makeRoad(w, l, x, z, rotY) {
  const tex = TEX.asphalt.clone();
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, Math.max(1, l / 16));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), new THREE.MeshLambertMaterial({map: tex}));
  m.rotation.x = -Math.PI / 2;
  m.rotation.z = rotY || 0;
  m.position.set(x, 0.04, z);
  m.receiveShadow = true;
  return m;
}

function makeTree(x, z) {
  const t = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 2.2, 6), new THREE.MeshLambertMaterial({color: 0x5a3d24}));
  trunk.position.y = 1.1; t.add(trunk);
  const crown = new THREE.Mesh(new THREE.SphereGeometry(1.3 + Math.random()*0.5, 7, 6), new THREE.MeshLambertMaterial({color: 0x2e6b34}));
  crown.position.y = 2.8; crown.scale.y = 1.15; t.add(crown);
  t.position.set(x, 0, z);
  return t;
}

function buildProceduralCity(city) {
  const g = new THREE.Group();
  fallbackBuildings = new THREE.Group();
  g.add(fallbackBuildings);

  // Главная дорога и сетка
  g.add(makeRoad(16, 520, 0, 0, 0));
  for (let z = -240; z <= 240; z += 60) {
    g.add(makeRoad(10, 240, -120, z, Math.PI/2));
    g.add(makeRoad(10, 240,  120, z, Math.PI/2));
  }

  // Река Белая сбоку + мост
  const river = new THREE.Mesh(new THREE.PlaneGeometry(38, 900), new THREE.MeshPhongMaterial({color: 0x2f6f9f, shininess: 100}));
  river.rotation.x = -Math.PI / 2;
  river.position.set(-140, 0.02, 0);
  g.add(river);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(18, 0.5, 44), new THREE.MeshLambertMaterial({color: 0x777b82}));
  bridge.position.set(-140, 2.2, -60);
  g.add(bridge);

  // Кварталы зданий (не серые: панель/кирпич + крыша)
  for (let bx = -90; bx <= 90; bx += 30) {
    for (let bz = -210; bz <= 210; bz += 36) {
      if (Math.abs(bx) < 14) continue;
      if (Math.abs(bz + 60) < 26 && Math.abs(bx + 140) < 30) continue;
      if (Math.random() < 0.18) continue;
      const levels = 3 + Math.floor(Math.random() * 10);
      const h = levels * 3.1;
      const w = 12 + Math.random() * 10;
      const d = 10 + Math.random() * 9;
      const mat = Math.random() < 0.35 ? brickMat : panelMat;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [mat, mat, roofMat, roofMat, mat, mat]);
      mesh.position.set(bx + (Math.random()-0.5)*6, h/2, bz + (Math.random()-0.5)*6);
      mesh.castShadow = true; mesh.receiveShadow = true;
      fallbackBuildings.add(mesh);
    }
  }

  // Деревья вдоль дорог
  for (let z = -220; z <= 220; z += 22) {
    g.add(makeTree(-11, z));
    g.add(makeTree(11, z));
  }

  // Особые приметы городов
  if (city.id === 'salavat') {
    for (let i = 0; i < 6; i++) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.2, 55 + i*12, 10), new THREE.MeshLambertMaterial({color: 0x9aa0a6}));
      pipe.position.set(-70 + i*30, 32 + i*6, -180);
      g.add(pipe);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(2.5, 8, 8), new THREE.MeshBasicMaterial({color: 0xff7b1c}));
      flame.position.set(-70 + i*30, 68 + i*6, -180);
      g.add(flame);
    }
  }
  if (city.id === 'sterlitamak') {
    const sh = new THREE.Mesh(new THREE.ConeGeometry(160, 85, 5), new THREE.MeshLambertMaterial({color: 0x6b7a65}));
    sh.position.set(260, 42, -320);
    g.add(sh);
  }
  if (city.id === 'ufa') {
    const mon = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.2, 28, 8), new THREE.MeshLambertMaterial({color: 0xb8b0a0}));
    mon.position.set(10, 14, -70);
    g.add(mon);
  }
  if (city.id === 'meleuz') {
    for (let x = -70; x <= 70; x += 18) {
      const h = 3.2 + Math.random()*1.5;
      const house = new THREE.Mesh(new THREE.BoxGeometry(8, h, 8), [brickMat, brickMat, roofMat, roofMat, brickMat, brickMat]);
      house.position.set(x, h/2, 130 + Math.random()*20);
      g.add(house);
    }
  }

  return g;
}
function latLonToMeters(lat, lon, cLat, cLon) {
  return [(lon - cLon) * 111320 * Math.cos(cLat * Math.PI / 180), -(lat - cLat) * 111320];
}

function tryLoadOSMBackground(city, cityGroup) {
  const status = document.getElementById('status');
  const q = `[out:json][timeout:8];way["building"](around:500,${city.lat},${city.lon});out body;>;out skel qt;`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3500);

  fetch('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(q), {signal: ctrl.signal})
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(data => {
      clearTimeout(timer);
      const nodes = {};
      data.elements.forEach(el => { if (el.type === 'node') nodes[el.id] = [el.lon, el.lat]; });
      const osmGroup = new THREE.Group();
      let count = 0;
      data.elements.forEach(el => {
        if (el.type !== 'way' || !el.tags || !el.tags.building) return;
        try {
          const pts = el.nodes.map(id => nodes[id]).filter(Boolean);
          if (pts.length < 3) return;
          let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
          pts.forEach(p => {
            const [x, z] = latLonToMeters(p[1], p[0], city.lat, city.lon);
            minX = Math.min(minX, x); maxX = Math.max(maxX, x);
            minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
          });
          const w = Math.max(3, maxX - minX), d = Math.max(3, maxZ - minZ);
          const levels = parseFloat(el.tags['building:levels']) || 3;
          const h = Math.min(45, levels * 3.1);
          const mat = (count % 4 === 0) ? brickMat : panelMat;
          const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [mat, mat, roofMat, roofMat, mat, mat]);
          mesh.position.set((minX+maxX)/2, h/2, (minZ+maxZ)/2);
          mesh.castShadow = true; mesh.receiveShadow = true;
          osmGroup.add(mesh);
          count++;
        } catch(e) {}
      });
      if (count >= 15) {
        if (fallbackBuildings) fallbackBuildings.visible = false;
        cityGroup.add(osmGroup);
        status.textContent = 'OSM: ' + count + ' реальных зданий';
      } else {
        status.textContent = 'город по сетке';
      }
      setTimeout(() => { status.style.opacity = 0; }, 2500);
    })
    .catch(() => {
      clearTimeout(timer);
      status.textContent = 'город по сетке';
      setTimeout(() => { status.style.opacity = 0; }, 2500);
    });
}

function switchCity(idx) {
  const city = CITIES[idx];
  document.getElementById('cityname').textContent = city.name;
  document.getElementById('status').style.opacity = 0.9;
  document.getElementById('status').textContent = 'город готов';
  if (currentCityGroup) scene.remove(currentCityGroup);
  currentCityGroup = buildProceduralCity(city);
  scene.add(currentCityGroup);
  tryLoadOSMBackground(city, currentCityGroup);
  currentCar.position.set(0, 0, 20);
  heading = 0; vel = 0; gear = 1;
  camera.position.set(0, 4.5, 29);
  camera.lookAt(0, 1.4, 20);
}

// --- Управление ---
let vel = 0, heading = 0, steer = 0, gear = 1, handbrake = false;
let gasHeld = false, brakeHeld = false, leftHeld = false, rightHeld = false;
let camMode = 0;

function bindHold(id, down, up) {
  const el = document.getElementById(id);
  el.addEventListener('pointerdown', e => { e.preventDefault(); down(); });
  ['pointerup','pointercancel','pointerleave'].forEach(ev => el.addEventListener(ev, e => { e.preventDefault(); if (up) up(); }));
}
bindHold('gas', () => gasHeld = true, () => gasHeld = false);
bindHold('brake', () => brakeHeld = true, () => brakeHeld = false);
bindHold('left', () => leftHeld = true, () => leftHeld = false);
bindHold('right', () => rightHeld = true, () => rightHeld = false);
document.getElementById('hand').addEventListener('pointerdown', e => { e.preventDefault(); handbrake = !handbrake; });
document.getElementById('gear').addEventListener('pointerdown', e => { e.preventDefault(); gear = gear === 1 ? -1 : 1; });
document.getElementById('cam').addEventListener('pointerdown', e => { e.preventDefault(); camMode = (camMode + 1) % 3; });

const citySel = document.getElementById('citySel');
CITIES.forEach((c, i) => { const o = document.createElement('option'); o.value = i; o.textContent = c.name; citySel.appendChild(o); });
const carSel = document.getElementById('carSel');
LADA_CARS.forEach((c, i) => { const o = document.createElement('option'); o.value = i; o.textContent = c.name; carSel.appendChild(o); });

citySel.addEventListener('change', () => switchCity(parseInt(citySel.value)));
carSel.addEventListener('change', () => {
  const cfg = LADA_CARS[carSel.value];
  const pos = currentCar.position.clone();
  scene.remove(currentCar);
  currentCar = buildLadaCar(cfg, cfg.colors[0]);
  currentCar.position.copy(pos);
  scene.add(currentCar);
});

function update(dt) {
  const targetSteer = (leftHeld ? 1 : 0) - (rightHeld ? 1 : 0);
  steer += (targetSteer - steer) * Math.min(1, dt * 9);
  const cfg = LADA_CARS[carSel.value];
  const hpFactor = cfg.hp / 87;
  const maxSpeed = 125 * Math.min(1.35, hpFactor);
  const dir = gear < 0 ? -1 : 1;

  if (gasHeld) vel += dir * 24 * hpFactor * dt;
  if (brakeHeld) {
    const b = 42 * dt;
    if (Math.abs(vel) <= b) vel = 0; else vel -= Math.sign(vel) * b;
  }
  if (handbrake) vel -= vel * Math.min(1, dt * 4);
  vel -= vel * 0.30 * dt;
  vel = Math.max(-35, Math.min(maxSpeed, vel));
  if (Math.abs(vel) < 0.08) vel = 0;

  heading += steer * dt * 1.65 * (vel / (Math.abs(vel) + 18));
  currentCar.rotation.y = heading;
  currentCar.position.x += Math.sin(heading) * vel * dt * 0.36;
  currentCar.position.z -= Math.cos(heading) * vel * dt * 0.36;

  currentCar.userData.wheels.forEach(w => {
    if (w.front) w.group.rotation.y = steer * 0.42;
    w.group.rotation.x += (vel * dt * 0.36) / w.radius;
  });

  const x = currentCar.position.x, z = currentCar.position.z;
  if (camMode === 0) {
    const cx = x - Math.sin(heading) * 8.5;
    const cz = z + Math.cos(heading) * 8.5;
    camera.position.lerp(new THREE.Vector3(cx, 4.2, cz), Math.min(1, dt * 6));
    camera.lookAt(x, 1.4, z);
  } else if (camMode === 1) {
    camera.position.set(x + Math.sin(heading) * 0.4, 1.55, z - Math.cos(heading) * 0.4);
    camera.lookAt(x + Math.sin(heading) * 20, 1.4, z - Math.cos(heading) * 20);
  } else {
    camera.position.set(x + 12, 9, z + 12);
    camera.lookAt(x, 1.2, z);
  }

  document.getElementById('speedo').firstChild.nodeValue = Math.round(Math.abs(vel)) + ' км/ч ';
  document.getElementById('gearlbl').textContent = handbrake ? 'P' : (gear < 0 ? 'R' : 'D1');
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

switchCity(0);
requestAnimationFrame(loop);

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

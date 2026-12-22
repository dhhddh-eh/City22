const scene = new THREE.Scene();
scene.background = new THREE.Color(0x7fb2e5);
scene.fog = new THREE.Fog(0x9cc4e8, 140, 520);

const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, 0.1, 1200);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight(0xcfe6ff, 0x4a5a40, 0.85);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2d6, 1.15);
sun.position.set(90, 140, 70);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -160; sun.shadow.camera.right = 160;
sun.shadow.camera.top = 160; sun.shadow.camera.bottom = -160;
scene.add(sun);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshLambertMaterial({color: 0x4e7344}));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

let currentCar = buildLadaCar(LADA_CARS[0], LADA_CARS[0].colors[0]);
scene.add(currentCar);
let currentCityGroup = null;

// Парковка с другими Ладами
const parked = [];
function spawnParkedCars() {
  parked.forEach(c => scene.remove(c));
  parked.length = 0;
  LADA_CARS.slice(0, 7).forEach((cfg, i) => {
    const c = buildLadaCar(cfg, cfg.colors[0]);
    c.position.set(-10 + i * 3.2, 0, -8);
    c.rotation.y = Math.PI;
    scene.add(c);
    parked.push(c);
  });
}
spawnParkedCars();

let speed = 0, heading = 0, steer = 0, gear = 1, handbrake = false;
let gasHeld = false, brakeHeld = false, leftHeld = false, rightHeld = false;
let camMode = 0; // 0 - за машиной, 1 - капот, 2 - орбита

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

async function switchCity(idx) {
  const city = CITIES[idx];
  document.getElementById('cityname').textContent = city.name;
  const loader = document.getElementById('loader');
  loader.style.display = 'flex';
  document.getElementById('loadTitle').textContent = city.name;
  document.getElementById('loadSub').textContent = 'Загружаем реальные улицы и дома из OpenStreetMap...';

  if (currentCityGroup) scene.remove(currentCityGroup);
  currentCityGroup = await loadCityOSM(city, scene, msg => {
    document.getElementById('loadSub').textContent = msg;
  });

  currentCar.position.set(0, 0, 20);
  heading = 0; speed = 0; gear = 1;
  loader.style.display = 'none';
}

citySel.addEventListener('change', () => switchCity(parseInt(citySel.value)));
carSel.addEventListener('change', () => {
  const cfg = LADA_CARS[carSel.value];
  scene.remove(currentCar);
  currentCar = buildLadaCar(cfg, cfg.colors[0]);
  currentCar.position.set(0, 0, 20);
  scene.add(currentCar);
});

function update(dt) {
  const targetSteer = (leftHeld ? 1 : 0) - (rightHeld ? 1 : 0);
  steer += (targetSteer - steer) * Math.min(1, dt * 9);

  const cfg = LADA_CARS[carSel.value];
  const hpFactor = cfg.hp / 87;
  const maxSpeed = 125 * Math.min(1.35, hpFactor);

  if (gasHeld) speed += 24 * hpFactor * dt;
  if (brakeHeld) speed -= 42 * dt;
  if (handbrake) speed -= 65 * dt;
  speed -= speed * 0.30 * dt;
  speed = Math.max(-35, Math.min(maxSpeed, speed));
  if (Math.abs(speed) < 0.08) speed = 0;

  const dir = gear < 0 ? -1 : 1;
  heading += steer * dt * 1.65 * (speed / (Math.abs(speed) + 18)) * dir;
  currentCar.rotation.y = heading;

  const fwdX = Math.sin(heading) * dir;
  const fwdZ = -Math.cos(heading) * dir;
  currentCar.position.x += fwdX * Math.abs(speed) * dt * 0.36 * dir;
  currentCar.position.z += fwdZ * Math.abs(speed) * dt * 0.36 * dir;

  // Вращение колёс и поворот передних
  const wheels = currentCar.userData.wheels;
  wheels.forEach(w => {
    if (w.front) w.group.rotation.y = steer * 0.42;
    w.group.rotation.x += (speed * dt * 0.36) / w.radius;
  });

  // Камера
  if (camMode === 0) {
    const cx = currentCar.position.x - Math.sin(heading) * 8.5;
    const cz = currentCar.position.z + Math.cos(heading) * 8.5;
    camera.position.lerp(new THREE.Vector3(cx, 4.2, cz), Math.min(1, dt * 6));
    camera.lookAt(currentCar.position.x, 1.4, currentCar.position.z);
  } else if (camMode === 1) {
    camera.position.set(
      currentCar.position.x + Math.sin(heading) * 0.4,
      1.55,
      currentCar.position.z - Math.cos(heading) * 0.4
    );
    camera.lookAt(
      currentCar.position.x + Math.sin(heading) * 20,
      1.4,
      currentCar.position.z - Math.cos(heading) * 20
    );
  } else {
    camera.position.set(currentCar.position.x + 12, 9, currentCar.position.z + 12);
    camera.lookAt(currentCar.position.x, 1.2, currentCar.position.z);
  }

  document.getElementById('speedo').firstChild.nodeValue = Math.round(Math.abs(speed)) + ' км/ч ';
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

addEventListener('r'size', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

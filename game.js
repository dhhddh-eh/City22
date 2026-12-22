const cities = [
  {id:'ufa', name:'Уфа', sky:0x8fb8de, ground:0x4f7a46, bld:0xb9b3a7},
  {id:'salavat', name:'Салават', sky:0xc7b79e, ground:0x5c6b4c, bld:0xa9a49b},
  {id:'sterlitamak', name:'Стерлитамак', sky:0x9ec4e6, ground:0x567a50, bld:0xc2b8aa},
  {id:'meleuz', name:'Мелеуз', sky:0xa9cfe8, ground:0x4c7c4f, bld:0xbfb6a8}
];
const cars = [
  {id:'granta', name:'Granta Sedan 87 л.с', hp:87, color:0x9b1c1c},
  {id:'granta_cross', name:'Granta Cross', hp:87, color:0x6e4b2a},
  {id:'vesta', name:'Vesta Sedan 106 л.с', hp:106, color:0x1f4e8c},
  {id:'vesta_sw', name:'Vesta SW', hp:106, color:0x2e6b4f},
  {id:'vesta_cross', name:'Vesta Cross', hp:122, color:0x555a60},
  {id:'niva', name:'Niva Travel/Legend', hp:80, color:0x3d5c3a},
  {id:'largus', name:'Largus', hp:87, color:0xd8d8d8},
  {id:'aura', name:'Aura', hp:90, color:0x2c2f36},
  {id:'iskra', name:'Iskra', hp:106, color:0x8c1f28}
];
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth/innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);

const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(30, 60, 20);
scene.add(light);
scene.add(new THREE.AmbientLight(0xffffff, 0.55));

const ground = new THREE.Mesh(new THREE.PlaneGeometry(600,600), new THREE.MeshLambertMaterial({color:0x4f7a46}));
ground.rotation.x = -Math.PI/2;
scene.add(ground);

const road = new THREE.Mesh(new THREE.PlaneGeometry(14,600), new THREE.MeshLambertMaterial({color:0x333333}));
road.rotation.x = -Math.PI/2; road.position.y = 0.02;
scene.add(road);

const buildings = [];
for(let i=0;i<45;i++){
  const w = 6+Math.random()*8, h = 8+Math.random()*28, d = 6+Math.random()*8;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), new THREE.MeshLambertMaterial({color:0xb9b3a7}));
  const side = i%2===0 ? 1 : -1;
  m.position.set(side*(14+Math.random()*35), h/2, -240 + i*11);
  scene.add(m); buildings.push(m);
}

const car = new THREE.Group();
const body = new THREE.Mesh(new THREE.BoxGeometry(2,1,4.2), new THREE.MeshLambertMaterial({color:0x9b1c1c}));
body.position.y = 0.9; car.add(body);
const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.7,0.75,2), new THREE.MeshLambertMaterial({color:0x222831}));
cabin.position.set(0,1.65,-0.1); car.add(cabin);
scene.add(car);

let speed = 0, heading = 0, steer = 0, gear = 1, handbrake = false;
let gasHeld = false, brakeHeld = false, leftHeld = false, rightHeld = false;
const maxSpeedKmh = 120;

function bindHold(id, down, up){
  const el = document.getElementById(id);
  el.addEventListener('pointerdown', e=>{e.preventDefault(); down();});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>el.addEventListener(ev, e=>{e.preventDefault(); if(up) up();}));
}
bindHold('gas', ()=>gasHeld=true, ()=>gasHeld=false);
bindHold('brake', ()=>brakeHeld=true, ()=>brakeHeld=false);
bindHold('left', ()=>leftHeld=true, ()=>leftHeld=false);
bindHold('right', ()=>rightHeld=true, ()=>rightHeld=false);
document.getElementById('hand').addEventListener('pointerdown', e=>{e.preventDefault(); handbrake=!handbrake;});
document.getElementById('gear').addEventListener('pointerdown', e=>{e.preventDefault(); gear = gear===1 ? -1 : 1;});

const citySel = document.getElementById('citySel');
cities.forEach((c,i)=>{const o=document.createElement('option'); o.value=i; o.textContent=c.name; citySel.appendChild(o);});
const carSel = document.getElementById('carSel');
cars.forEach((c,i)=>{const o=document.createElement('option'); o.value=i; o.textContent=c.name; carSel.appendChild(o);});

citySel.addEventListener('change', ()=>{
  const c = cities[citySel.value];
  document.getElementById('cityname').textContent = c.name;
  scene.background = new THREE.Color(c.sky);
  ground.material.color.setHex(c.ground);
  buildings.forEach(b=>b.material.color.setHex(c.bld));
});
carSel.addEventListener('change', ()=>{
  const c = cars[carSel.value];
  body.material.color.setHex(c.color);
});

function update(dt){
  const targetSteer = (leftHeld?1:0) - (rightHeld?1:0);
  steer += (targetSteer - steer) * Math.min(1, dt*8);
  const accel = gasHeld ? 1 : 0;
  const brake = brakeHeld ? 1 : 0;
  const hpFactor = cars[carSel.value].hp / 87;
  speed += accel * 22 * hpFactor * dt;
  speed -= brake * 40 * dt;
  if(handbrake) speed -= 55 * dt;
  speed -= speed * 0.35 * dt;
  speed = Math.max(-35, Math.min(maxSpeedKmh, speed));
  if(Math.abs(speed) < 0.1) speed = 0;

  heading += steer * dt * (1.6 * (speed / (Math.abs(speed)+25)) * (gear>=0?1:-1));
  car.rotation.y = heading;
  car.position.x += Math.sin(heading) * speed * dt * 0.35;
  car.position.z -= Math.cos(heading) * speed * dt * 0.35;
  if(car.position.z < -260) car.position.z = 260;

  camera.position.set(car.position.x - Math.sin(heading)*9, 5.5, car.position.z + Math.cos(heading)*9);
  camera.lookAt(car.position.x, 1.5, car.position.z - Math.cos(heading)*4);

  document.getElementById('speedo').firstChild.nodeValue = Math.round(Math.abs(speed)) + ' км/ч ';
  document.getElementById('gearlbl').textContent = handbrake ? 'P' : (gear<0 ? 'R' : 'D1');
}

let last = performance.now();
function loop(now){
  const dt = Math.min(0.05, (now-last)/1000); last = now;
  update(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

addEventListener('resize', ()=>{
  camera.aspect = innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

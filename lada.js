const LADA_CARS = [
  {id:'granta', name:'Granta Sedan 1.6 87 л.с', type:'sedan', hp:87, colors:[0x7a1f1f, 0xe6e6e6, 0x4c5258]},
  {id:'granta_lift', name:'Granta Liftback 87 л.с', type:'liftback', hp:87, colors:[0x7a1f1f, 0x2d4d73]},
  {id:'granta_cross', name:'Granta Cross', type:'cross', hp:87, colors:[0x6b4a2b, 0x8b9196]},
  {id:'vesta', name:'Vesta Sedan 106 л.с', type:'sedan', hp:106, colors:[0x1f4e8c, 0xc2c7cc, 0x8c1c1c]},
  {id:'vesta_sw', name:'Vesta SW', type:'sw', hp:106, colors:[0x2e6b4f, 0x1f4e8c]},
  {id:'vesta_cross', name:'Vesta Cross 122 л.с', type:'cross', hp:122, colors:[0x4b5157, 0xd0d4d8]},
  {id:'niva_travel', name:'Niva Travel 4x4', type:'suv', hp:80, colors:[0x3d5c3a, 0xc45a1a]},
  {id:'niva_legend', name:'Niva Legend 4x4', type:'suv', hp:83, colors:[0x3d5c3a, 0x8a8f94]},
  {id:'largus', name:'Largus', type:'van', hp:87, colors:[0xd8d8d8, 0x2c4d75]},
  {id:'aura', name:'Aura', type:'sedan', hp:90, colors:[0x2c2f36, 0xd9e2ec]},
  {id:'iskra', name:'Iskra', type:'sedan', hp:106, colors:[0x8c1f28, 0xd9e2ec]}
];

function buildLadaCar(cfg, colorHex) {
  const g = new THREE.Group();
  const paint = new THREE.MeshPhongMaterial({color: colorHex, shininess: 85, specular: 0x555555});
  const glass = new THREE.MeshPhongMaterial({color: 0x16222e, shininess: 120, specular: 0x99bbdd, opacity: 0.92, transparent: true});
  const dark = new THREE.MeshLambertMaterial({color: 0x1b1d20});
  const chrome = new THREE.MeshPhongMaterial({color: 0xcfd4da, shininess: 120});

  let L = 4.25, W = 1.7, H = 1.42, clear = 0.16;
  if (cfg.type === 'sw' || cfg.type === 'van') { L = 4.47; H = 1.62; }
  if (cfg.type === 'cross') { L = 4.15; H = 1.56; clear = 0.20; }
  if (cfg.type === 'suv') { L = 3.85; W = 1.74; H = 1.66; clear = 0.23; }
  if (cfg.type === 'liftback') { L = 4.26; H = 1.46; }

  // Боковой профиль кузова (X = длина от -L/2 до L/2, Y = высота)
  const s = new THREE.Shape();
  const x0 = -L/2, x1 = L/2;
  s.moveTo(x0, 0.32);
  s.lineTo(x1 - 0.08, 0.32);
  s.lineTo(x1, 0.62);
  s.lineTo(x1 - 0.12, 0.86); // капот
  s.lineTo(L*0.18, 0.92);
  s.lineTo(L*0.08, H - 0.06); // лобовое стекло
  if (cfg.type === 'suv' || cfg.type === 'van') {
    s.lineTo(-L*0.42, H - 0.04);
    s.lineTo(x0 + 0.04, 1.15);
  } else if (cfg.type === 'sw' || cfg.type === 'liftback') {
    s.lineTo(-L*0.36, H - 0.05);
    s.lineTo(-L*0.46, 0.98);
    s.lineTo(x0, 0.96);
  } else {
    s.lineTo(-L*0.16, H - 0.05);
    s.lineTo(-L*0.34, 0.96); // заднее стекло
    s.lineTo(x0, 0.90); // багажник
  }
  s.lineTo(x0, 0.32);

  const extrude = new THREE.ExtrudeGeometry(s, {depth: W, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2});
  extrude.translate(0, 0, -W/2);
  const body = new THREE.Mesh(extrude, paint);
  body.rotation.y = Math.PI / 2;
  body.position.y = clear;
  body.castShadow = true; body.receiveShadow = true;
  g.add(body);

  // Стёкла боковые
  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(W + 0.03, 0.42, L * 0.48), glass);
  sideWin.position.set(0, clear + H * 0.72, cfg.type==='sedan' ? -0.15 : 0.1);
  g.add(sideWin);

  // Фары и задние фонари
  const headMat = new THREE.MeshBasicMaterial({color: 0xfff6cc});
  const tailMat = new THREE.MeshBasicMaterial({color: 0xdd1c1c});
  [-0.55, 0.55].forEach(x => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.06), headMat);
    hl.position.set(x, clear + 0.62, L/2 + 0.02);
    g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.15, 0.06), tailMat);
    tl.position.set(x, clear + 0.68, -L/2 - 0.02);
    g.add(tl);
  });

  // Решётка + шильдик Lada
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.20, 0.05), dark);
  grille.position.set(0, clear + 0.60, L/2 + 0.025);
  g.add(grille);
  const badgeMat = new THREE.MeshBasicMaterial({map: TEX.badge});
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.14), badgeMat);
  badge.position.set(0, clear + 0.61, L/2 + 0.055);
  g.add(badge);

  // Номер
  const plateMat = new THREE.MeshBasicMaterial({map: TEX.plate});
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.13), plateMat);
  plate.position.set(0, clear + 0.36, L/2 + 0.065);
  g.add(plate);
  const plateRear = plate.clone();
  plateRear.position.set(0, clear + 0.48, -L/2 - 0.065);
  plateRear.rotation.y = Math.PI;
  g.add(plateRear);

  // Зеркала
  [-1, 1].forEach(side => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.10, 0.12), paint);
    m.position.set(side * (W/2 + 0.08), clear + 0.98, L * 0.14);
    g.add(m);
  });

  // Колёса (4 шт.), передние поворачиваются
  const wheelR = cfg.type==='suv' ? 0.36 : 0.31;
  const wheels = [];
  const wheelPos = [
    [-W/2 - 0.02, clear + wheelR,  L*0.30],
    [ W/2 + 0.02, clear + wheelR,  L*0.30],
    [-W/2 - 0.02, clear + wheelR, -L*0.30],
    [ W/2 + 0.02, clear + wheelR, -L*0.30]
  ];
  wheelPos.forEach((p, idx) => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(wheelR, wheelR, 0.22, 18), dark);
    tire.rotation.z = Math.PI / 2;
    wg.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(wheelR * 0.58, wheelR * 0.58, 0.235, 10), chrome);
    rim.rotation.z = Math.PI / 2;
    wg.add(rim);
    wg.position.set(p[0], p[1], p[2]);
    g.add(wg);
    wheels.push({group: wg, front: idx < 2, radius: wheelR});
  });

  g.userData = {wheels, L, W, H, clear};
  return g;
}

const LADA_CARS = [
  {id:'granta', name:'Granta Sedan 87 л.с', type:'sedan', hp:87, wb:2.476, L:4.268, W:1.70, H:1.42, wr:0.31, colors:[0x7a1f1f, 0xe2e4e6, 0x454b52]},
  {id:'granta_lift', name:'Granta Liftback 87 л.с', type:'liftback', hp:87, wb:2.476, L:4.268, W:1.70, H:1.46, wr:0.31, colors:[0x7a1f1f, 0x2c4d75]},
  {id:'granta_cross', name:'Granta Cross 87 л.с', type:'cross', hp:87, wb:2.476, L:4.148, W:1.70, H:1.56, wr:0.34, colors:[0x6b4a2b, 0x8a9196]},
  {id:'granta_sport', name:'Granta Sportline 106 л.с', type:'sedan', hp:106, wb:2.476, L:4.268, W:1.70, H:1.40, wr:0.32, colors:[0x9b1c1c, 0xf0f0f0]},
  {id:'vesta', name:'Vesta Sedan 106 л.с', type:'sedan', hp:106, wb:2.635, L:4.410, W:1.764, H:1.45, wr:0.32, colors:[0x1f4e8c, 0xc2c7cc, 0x8c1c1c]},
  {id:'vesta_sw', name:'Vesta SW 106 л.с', type:'sw', hp:106, wb:2.635, L:4.410, W:1.764, H:1.50, wr:0.32, colors:[0x2e6b4f, 0x1f4e8c]},
  {id:'vesta_cross', name:'Vesta Cross 122 л.с', type:'cross', hp:122, wb:2.635, L:4.410, W:1.764, H:1.54, wr:0.35, colors:[0x4b5157, 0xd0d4d8]},
  {id:'vesta_sport', name:'Vesta Sportline 118 л.с', type:'sedan', hp:118, wb:2.635, L:4.410, W:1.764, H:1.42, wr:0.33, colors:[0xd9d9d9, 0x9b1c1c]},
  {id:'niva_travel', name:'Niva Travel 4x4', type:'suv', hp:80, wb:2.45, L:4.056, W:1.78, H:1.62, wr:0.36, colors:[0x3d5c3a, 0xb85c1c]},
  {id:'niva_legend', name:'Niva Legend 4x4', type:'suv', hp:83, wb:2.20, L:3.72, W:1.68, H:1.60, wr:0.36, colors:[0x3d5c3a, 0x8a8f94], spare:true},
  {id:'largus_van', name:'Largus Van', type:'van', hp:87, wb:2.905, L:4.47, W:1.74, H:1.64, wr:0.32, colors:[0xd8d8d8, 0x2c4d75]},
  {id:'largus_est', name:'Largus Estate', type:'sw', hp:106, wb:2.905, L:4.47, W:1.74, H:1.62, wr:0.32, colors:[0xd8d8d8, 0x2c4d75]},
  {id:'aura', name:'Lada Aura 90 л.с', type:'sedan', hp:90, wb:2.70, L:4.48, W:1.76, H:1.48, wr:0.32, colors:[0x2c2f36, 0xd9e2ec]},
  {id:'iskra', name:'Lada Iskra 106 л.с', type:'sedan', hp:106, wb:2.68, L:4.47, W:1.76, H:1.46, wr:0.32, colors:[0x8c1f28, 0xd9e2ec]}
];

function buildLadaCar(spec, colorHex) {
  const car = new THREE.Group();
  const bodyGroup = new THREE.Group();
  car.add(bodyGroup);

  const paint = new THREE.MeshPhongMaterial({color: colorHex, shininess: 90, specular: 0x666666});
  const glass = new THREE.MeshPhongMaterial({color: 0x141e28, shininess: 130, specular: 0xaaccff, opacity: 0.92, transparent: true});
  const dark = new THREE.MeshLambertMaterial({color: 0x1b1d20});
  const chrome = new THREE.MeshPhongMaterial({color: 0xd0d5db, shininess: 130});
  const plastic = new THREE.MeshLambertMaterial({color: 0x25282c});
  const headMat = new THREE.MeshPhongMaterial({color: 0xfff8dd, emissive: 0x665522, shininess: 120});
  const tailMat = new THREE.MeshPhongMaterial({color: 0xcc1818, emissive: 0x440000, shininess: 90});

  const L = spec.L, W = spec.W, H = spec.H, cl = spec.type==='suv' ? 0.23 : (spec.type==='cross' ? 0.20 : 0.16);
  const wb = spec.wb, wr = spec.wr;
  const halfL = L/2, halfW = W/2;

  // Нижняя часть кузова (профиль в плоскости X=-Z, Y=height)
  const s = new THREE.Shape();
  const xF = halfL, xR = -halfL;
  s.moveTo(xR, cl + 0.12);
  s.lineTo(xF, cl + 0.12);
  s.lineTo(xF - 0.04, cl + 0.56);
  s.lineTo(xF - 0.16, cl + 0.72);
  s.lineTo(L*0.16, cl + 0.82);
  if (spec.type==='sw' || spec.type==='liftback' || spec.type==='cross' || spec.type==='suv' || spec.type==='van') {
    s.lineTo(-L*0.42, cl + 0.88);
    s.lineTo(xR + 0.04, cl + 0.88);
    s.lineTo(xR, cl + 0.65);
  } else {
    s.lineTo(-L*0.36, cl + 0.84);
    s.lineTo(xR + 0.05, cl + 0.78);
    s.lineTo(xR, cl + 0.60);
  }
  s.lineTo(xR, cl + 0.12);

  const lowerGeo = new THREE.ExtrudeGeometry(s, {depth: W, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2});
  lowerGeo.translate(0, 0, -halfW);
  lowerGeo.rotateY(Math.PI / 2);
  const lowerMesh = new THREE.Mesh(lowerGeo, paint);
  lowerMesh.castShadow = true; lowerMesh.receiveShadow = true;
  bodyGroup.add(lowerMesh);

  // Кабина / теплица
  const cw = W - 0.18;
  const cs = new THREE.Shape();
  const roofFront = L*0.06;
  const roofRear = (spec.type==='sedan' ? -L*0.16 : -L*0.34);
  const rearBase = (spec.type==='sedan' ? -L*0.36 : -L*0.44);
  cs.moveTo(L*0.16, cl + 0.80);
  cs.lineTo(roofFront, cl + H);
  cs.lineTo(roofRear, cl + H);
  cs.lineTo(rearBase, cl + 0.82);
  cs.lineTo(L*0.16, cl + 0.80);
  const cabGeo = new THREE.ExtrudeGeometry(cs, {depth: cw, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1});
  cabGeo.translate(0, 0, -cw/2);
  cabGeo.rotateY(Math.PI / 2);
  const cabMesh = new THREE.Mesh(cabGeo, paint);
  cabMesh.castShadow = true;
  bodyGroup.add(cabMesh);

  // Лобовое стекло (спереди -Z)
  const wsH = (cl + H) - (cl + 0.82);
  const wsLen = Math.hypot(L*0.10, wsH);
  const ws = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.08, 0.04, wsLen), glass);
  ws.position.set(0, cl + 0.82 + wsH/2 - 0.01, -L*0.11);
  ws.rotation.x = -Math.atan2(L*0.10, wsH);
  bodyGroup.add(ws);

  // Заднее стекло (сзади +Z)
  const rwsLen = Math.hypot(L*0.10, wsH * 0.95);
  const rws = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.10, 0.04, rwsLen), glass);
  rws.position.set(0, cl + 0.82 + wsH/2 - 0.01, -(roofRear + rearBase)/2 * -1);
  rws.rotation.x = Math.atan2(L*0.10, wsH * 0.95);
  bodyGroup.add(rws);

  // Боковые стёкла
  const winLen = Math.abs(roofRear - L*0.12) + 0.15;
  [-1, 1].forEach(side => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.40, winLen), glass);
    sw.position.set(side * (cw/2 + 0.01), cl + 0.82 + wsH*0.42, -(roofRear + L*0.10)/2 * -1);
    bodyGroup.add(sw);
  });

  // ФАРЫ СПЕРЕДИ (z = -halfL)
  [-0.56, 0.56].forEach(x => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.17, 0.08), headMat);
    hl.position.set(x, cl + 0.58, -halfL - 0.01);
    bodyGroup.add(hl);
    const fog = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.10, 0.06), plastic);
    fog.position.set(x * 1.1, cl + 0.28, -halfL - 0.02);
    bodyGroup.add(fog);
  });

  // Решётка радиатора + шильдик LADA спереди
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.20, 0.06), dark);
  grille.position.set(0, cl + 0.56, -halfL - 0.03);
  bodyGroup.add(grille);
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.14), new THREE.MeshBasicMaterial({map: TEX.badge}));
  badge.position.set(0, cl + 0.57, -halfL - 0.065);
  badge.rotation.y = Math.PI; // смотрит на -Z (вперёд)
  bodyGroup.add(badge);

  // Передний номер
  const plateFront = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.12), new THREE.MeshBasicMaterial({map: TEX.plate}));
  plateFront.position.set(0, cl + 0.32, -halfL - 0.075);
  plateFront.rotation.y = Math.PI;
  bodyGroup.add(plateFront);

  // ЗАДНИЕ ФОНАРИ (z = +halfL)
  [-0.56, 0.56].forEach(x => {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.17, 0.08), tailMat);
    tl.position.set(x, cl + 0.72, halfL + 0.01);
    bodyGroup.add(tl);
  });
  const rearPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.12), new THREE.MeshBasicMaterial({map: TEX.plate}));
  rearPlate.position.set(0, cl + 0.44, halfL + 0.075);
  bodyGroup.add(rearPlate);

  // Выхлопная труба сзади
  const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.18, 8), chrome);
  exh.rotation.x = Math.PI / 2;
  exh.position.set(0.5, cl + 0.10, halfL + 0.04);
  bodyGroup.add(exh);

  // Запаска сзади на Niva Legend
  if (spec.spare) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(wr*0.95, wr*0.95, 0.20, 16), dark);
    sp.rotation.x = Math.PI / 2;
    sp.position.set(0, cl + 0.76, halfL + 0.12);
    bodyGroup.add(sp);
  }

  // Зеркала
  [-1, 1].forEach(side => {
    const mir = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.10, 0.12), paint);
    mir.position.set(side * (halfW + 0.08), cl + 0.94, -L*0.09);
    bodyGroup.add(mir);
  });

  // Чёрный пластик по низу (пороги и арки для Cross/SUV)
  if (spec.type === 'cross' || spec.type === 'suv') {
    [-1, 1].forEach(side => {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, L*0.65), plastic);
      skirt.position.set(side * (halfW + 0.01), cl + 0.08, 0);
      bodyGroup.add(skirt);
    });
  }

  // КОЛЁСА (низ колеса ровно на y = 0)
  const wheels = [];
  const trackX = halfW - 0.08;
  const wheelZ = [-wb/2, wb/2];
  for (let zi = 0; zi < 2; zi++) {
    for (let si = 0; si < 2; si++) {
      const side = si === 0 ? -1 : 1;
      const isFront = zi === 0;
      const steerPivot = new THREE.Group();
      steerPivot.position.set(side * trackX, wr, wheelZ[zi]);
      car.add(steerPivot);

      const spinPivot = new THREE.Group();
      steerPivot.add(spinPivot);

      const tire = new THREE.Mesh(new THREE.CylinderGeometry(wr, wr, 0.21, 18), dark);
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      spinPivot.add(tire);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(wr * 0.58, wr * 0.58, 0.22, 10), chrome);
      rim.rotation.z = Math.PI / 2;
      spinPivot.add(rim);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(wr * 0.2, wr * 0.2, 0.24, 8), dark);
      hub.rotation.z = Math.PI / 2;
      spinPivot.add(hub);

      wheels.push({steerPivot, spinPivot, front: isFront, radius: wr});
    }
  }

  car.userData = {wheels, bodyGroup, L, W, H, wb, wr, headMat, tailMat};
  return car;
}

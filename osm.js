const CITIES = [
  {id:'ufa', name:'Уфа', lat:54.7367, lon:55.9837, river:'Белая'},
  {id:'salavat', name:'Салават', lat:53.3617, lon:55.9245, river:'Белая'},
  {id:'sterlitamak', name:'Стерлитамак', lat:53.6303, lon:55.9310, river:'Белая'},
  {id:'meleuz', name:'Мелеуз', lat:52.9575, lon:55.9297, river:'Белая'}
];

function latLonToMeters(lat, lon, cLat, cLon) {
  const x = (lon - cLon) * 111320 * Math.cos(cLat * Math.PI / 180);
  const z = -(lat - cLat) * 111320;
  return [x, z];
}

async function loadCityOSM(city, scene, onStatus) {
  const radius = 750;
  const q = `[out:json][timeout:25];(
    way["building"](around:${radius},${city.lat},${city.lon});
    way["highway"](around:${radius},${city.lat},${city.lon});
    way["natural"="water"](around:${radius + 300},${city.lat},${city.lon});
    way["leisure"="park"](around:${radius},${city.lat},${city.lon});
    way["man_made"="works"](around:1200,${city.lat},${city.lon});
  );out body;>;out skel qt;`;

  let data = null;
  try {
    const res = await fetch('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(q));
    if (res.ok) data = await res.json();
  } catch(e) { console.warn('OSM fetch error', e); }

  const group = new THREE.Group();
  const roofMat = new THREE.MeshLambertMaterial({map: TEX.roof});
  const panelMat = new THREE.MeshLambertMaterial({map: TEX.panel.clone()});
  const brickMat = new THREE.MeshLambertMaterial({map: TEX.brick.clone()});
  panelMat.map.wrapS = panelMat.map.wrapT = THREE.RepeatWrapping;
  brickMat.map.wrapS = brickMat.map.wrapT = THREE.RepeatWrapping;
  panelMat.map.repeat.set(0.14, 0.14);
  brickMat.map.repeat.set(0.14, 0.14);

  let bldCount = 0, roadCount = 0;

  if (data && data.elements) {
    const nodes = {};
    data.elements.forEach(el => { if (el.type === 'node') nodes[el.id] = [el.lon, el.lat]; });

    // Дороги
    data.elements.forEach(el => {
      if (el.type !== 'way' || !el.tags || !el.tags.highway) return;
      const pts = el.nodes.map(id => nodes[id]).filter(Boolean);
      if (pts.length < 2) return;
      const hw = el.tags.highway;
      const width = (hw === 'primary' || hw === 'trunk' || hw === 'motorway') ? 14 : (hw === 'secondary' || hw === 'tertiary') ? 9 : 5.5;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x1, z1] = latLonToMeters(pts[i][1], pts[i][0], city.lat, city.lon);
        const [x2, z2] = latLonToMeters(pts[i+1][1], pts[i+1][0], city.lat, city.lon);
        const dx = x2 - x1, dz = z2 - z1;
        const len = Math.hypot(dx, dz);
        if (len < 0.5) continue;
        const tex = TEX.asphalt.clone();
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(1, Math.max(1, len / 14));
        const mat = new THREE.MeshLambertMaterial({map: tex});
        const seg = new THREE.Mesh(new THREE.PlaneGeometry(width, len), mat);
        seg.rotation.order = 'YXZ';
        seg.rotation.y = Math.atan2(-dx, -dz);
        seg.rotation.x = -Math.PI / 2;
        seg.position.set((x1 + x2) / 2, 0.04, (z1 + z2) / 2);
        group.add(seg);
        roadCount++;
      }
    });

    // Вода (Белая)
    data.elements.forEach(el => {
      if (el.type !== 'way' || !el.tags || el.tags.natural !== 'water') return;
      const pts = el.nodes.map(id => nodes[id]).filter(Boolean);
      if (pts.length < 3) return;
      const shape = new THREE.Shape();
      pts.forEach((p, idx) => {
        const [x, z] = latLonToMeters(p[1], p[0], city.lat, city.lon);
        if (idx === 0) shape.moveTo(x, -z); else shape.lineTo(x, -z);
      });
      const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshPhongMaterial({color: 0x2f6f9f, shininess: 100}));
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = 0.02;
      group.add(mesh);
    });

    // Здания
    data.elements.forEach(el => {
      if (el.type !== 'way' || !el.tags || !el.tags.building) return;
      const pts = el.nodes.map(id => nodes[id]).filter(Boolean);
      if (pts.length < 3) return;
      const levels = parseFloat(el.tags['building:levels']) || (2 + Math.floor(Math.random() * 8));
      const h = Math.min(45, levels * 3.1);
      const shape = new THREE.Shape();
      pts.forEach((p, idx) => {
        const [x, z] = latLonToMeters(p[1], p[0], city.lat, city.lon);
        if (idx === 0) shape.moveTo(x, -z); else shape.lineTo(x, -z);
      });
      const isBrick = el.tags['building:material'] === 'brick' || (bldCount % 4 === 0);
      const wallMat = isBrick ? brickMat : panelMat;
      const geo = new THREE.ExtrudeGeometry(shape, {depth: h, bevelEnabled: false});
      const mesh = new THREE.Mesh(geo, [roofMat, wallMat]);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = 0.02;
      mesh.castShadow = true; mesh.receiveShadow = true;
      group.add(mesh);
      bldCount++;
    });
  }

  // Если Overpass не ответил — генерируем реалистичную застройку вокруг центра
  if (bldCount < 15) {
    onStatus('OSM не ответил, строим кварталы по карте города...');
    for (let ix = -6; ix <= 6; ix++) {
      for (let iz = -8; iz <= 8; iz++) {
        if (Math.abs(ix) < 1.5 || (Math.random() < 0.25)) continue;
        const w = 12 + Math.random() * 18, d = 10 + Math.random() * 14;
        const h = (4 + Math.floor(Math.random() * 9)) * 3.0;
        const geo = new THREE.BoxGeometry(w, h, d);
        const mesh = new THREE.Mesh(geo, [panelMat, panelMat, roofMat, roofMat, panelMat, panelMat]);
        mesh.position.set(ix * 28 + (Math.random()-0.5)*6, h/2, iz * 26 + (Math.random()-0.5)*6);
        mesh.castShadow = true; mesh.receiveShadow = true;
        group.add(mesh);
        bldCount++;
      }
    }
    for (let i = -220; i <= 220; i += 20) {
      const tex = TEX.asphalt.clone();
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 2);
      const road = new THREE.Mesh(new THREE.PlaneGeometry(10, 20), new THREE.MeshLambertMaterial({map: tex}));
      road.rotation.x = -Math.PI / 2; road.position.set(0, 0.04, i);
      group.add(road); roadCount++;
    }
  }

  // Деревья
  for (let i = 0; i < 180; i++) {
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 2.2, 6), new THREE.MeshLambertMaterial({color: 0x5a3d24}));
    trunk.position.y = 1.1; t.add(trunk);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(1.4 + Math.random()*0.6, 7, 6), new THREE.MeshLambertMaterial({color: 0x2e6b34}));
    crown.position.y = 2.9; crown.scale.y = 1.15; t.add(crown);
    const ang = Math.random() * Math.PI * 2, rad = 15 + Math.random() * 240;
    t.position.set(Math.cos(ang) * rad, 0, Math.sin(ang) * rad);
    group.add(t);
  }

  // Узнаваемые ориентиры
  if (city.id === 'salavat') {
    // Трубы и факелы промзоны на севере
    for (let i = 0; i < 5; i++) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.2, 55 + i*12, 12), new THREE.MeshLambertMaterial({color: 0x9aa0a6}));
      pipe.position.set(-120 + i*38, 32 + i*6, -180);
      group.add(pipe);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(2.5, 8, 8), new THREE.MeshBasicMaterial({color: 0xff7b1c}));
      flame.position.set(-120 + i*38, 68 + i*6, -180);
      group.add(flame);
    }
  }
  if (city.id === 'sterlitamak') {
    // Силуэт шихана Торатау на горизонте
    const sh = new THREE.Mesh(new THREE.ConeGeometry(160, 85, 5), new THREE.MeshLambertMaterial({color: 0x6b7a65}));
    sh.position.set(260, 42, -320);
    group.add(sh);
  }

  scene.add(group);
  onStatus(`Готово: ${bldCount} зданий, ${roadCount} дорог`);
  return {group, bldCount, roadCount};
}

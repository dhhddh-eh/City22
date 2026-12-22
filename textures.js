function makeTex(w, h, draw, rx, ry) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (rx) t.repeat.set(rx, ry || rx);
  return t;
}

function makeFacade(base, brick) {
  return makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    if (brick) {
      for (let y = 0; y < h; y += 16) {
        for (let x = 0; x < w; x += 34) {
          const off = (Math.floor(y/16) % 2) * 17;
          ctx.fillStyle = ['#8e4d3a','#a5624b','#7c4231'][Math.floor(Math.random()*3)];
          ctx.fillRect(x+off, y, 31, 14);
        }
      }
    } else {
      for (let y = 0; y < h; y += 64) {
        ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(0, y, w, 2);
      }
      for (let x = 0; x < w; x += 64) {
        ctx.fillStyle = 'rgba(0,0,0,.07)'; ctx.fillRect(x, 0, 2, h);
      }
    }
    for (let y = 10; y < h; y += 42) {
      for (let x = 14; x < w; x += 44) {
        const lit = Math.random() < 0.18;
        ctx.fillStyle = lit ? '#ffe08a' : '#26303d';
        ctx.fillRect(x, y, 22, 26);
        ctx.strokeStyle = '#d8d8d8'; ctx.lineWidth = 2;
        ctx.strokeRect(x, y, 22, 26);
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.fillRect(x + 10, y, 2, 26);
        if (!brick && Math.random() < 0.35) {
          ctx.fillStyle = '#6a7078';
          ctx.fillRect(x - 2, y + 6, 26, 14);
        }
      }
    }
  });
}

const TEX = {
  panel: makeFacade('#c6c0b4', false),
  panelWarm: makeFacade('#cbb89d', false),
  brick: makeFacade('#9c5a45', true),
  center: makeFacade('#b89f82', false),
  privateWall: makeFacade('#d4c4a8', false),
  industrial: makeTex(128,128,(ctx,w,h)=>{ctx.fillStyle='#7d858c';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#5f666c';for(let i=0;i<w;i+=16){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,h);ctx.stroke();}}),
  roof: makeTex(128,128,(ctx,w,h)=>{ctx.fillStyle='#444a52';ctx.fillRect(0,0,w,h);ctx.strokeStyle='rgba(0,0,0,.3)';for(let i=0;i<w;i+=12){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(w,i);ctx.stroke();}}),
  roofRed: makeTex(128,128,(ctx,w,h)=>{ctx.fillStyle='#7b3b2c';ctx.fillRect(0,0,w,h);ctx.strokeStyle='rgba(0,0,0,.28)';for(let i=0;i<w;i+=14){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(w,i);ctx.stroke();}}),
  roofGreen: makeTex(128,128,(ctx,w,h)=>{ctx.fillStyle='#3d5e47';ctx.fillRect(0,0,w,h);ctx.strokeStyle='rgba(0,0,0,.25)';for(let i=0;i<w;i+=14){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(w,i);ctx.stroke();}}),
  asphalt: makeTex(128,256,(ctx,w,h)=>{
    ctx.fillStyle='#2b2e33'; ctx.fillRect(0,0,w,h);
    for(let i=0;i<450;i++){ctx.fillStyle=`rgba(255,255,255,${Math.random()*.06})`;ctx.fillRect(Math.random()*w,Math.random()*h,2,2);}
    ctx.fillStyle='#e8e8e8'; for(let y=10;y<h;y+=48) ctx.fillRect(w/2-2,y,4,24);
    ctx.fillStyle='rgba(240,240,240,.85)'; ctx.fillRect(4,0,2,h); ctx.fillRect(w-6,0,2,h);
  }),
  asphalt4: makeTex(256,256,(ctx,w,h)=>{
    ctx.fillStyle='#292c30'; ctx.fillRect(0,0,w,h);
    for(let i=0;i<600;i++){ctx.fillStyle=`rgba(255,255,255,${Math.random()*.05})`;ctx.fillRect(Math.random()*w,Math.random()*h,2,2);}
    ctx.fillStyle='#d6b43a'; ctx.fillRect(w/2-6,0,2,h); ctx.fillRect(w/2+4,0,2,h);
    ctx.fillStyle='#e8e8e8';
    for(let y=10;y<h;y+=48){
      ctx.fillRect(w*0.25-2,y,4,24); ctx.fillRect(w*0.75-2,y,4,24);
    }
    ctx.fillRect(6,0,2,h); ctx.fillRect(w-8,0,2,h);
  }),
  sidewalk: makeTex(128,128,(ctx,w,h)=>{
    ctx.fillStyle='#8b8f94'; ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='rgba(0,0,0,.2)';
    for(let i=0;i<w;i+=32){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,h);ctx.moveTo(0,i);ctx.lineTo(w,i);ctx.stroke();}
  }),
  grass: makeTex(128,128,(ctx,w,h)=>{
    ctx.fillStyle='#4c7244'; ctx.fillRect(0,0,w,h);
    for(let i=0;i<300;i++){ctx.fillStyle=`rgba(${60+Math.random()*40},${100+Math.random()*50},${50+Math.random()*30},.5)`;ctx.fillRect(Math.random()*w,Math.random()*h,3,3);}
  }),
  plate: makeTex(256,64,(ctx,w,h)=>{
    ctx.fillStyle='#f4f4f4'; ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#111'; ctx.lineWidth=4; ctx.strokeRect(2,2,w-4,h-4);
    ctx.fillStyle='#111'; ctx.font='bold 40px Arial'; ctx.textAlign='center';
    ctx.fillText('А 102 РУ', w/2-8, 47);
    ctx.font='bold 16px Arial'; ctx.fillText('102', w-24, 30);
  }),
  badge: makeTex(128,64,(ctx,w,h)=>{
    ctx.fillStyle='#14181e'; ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#cfd4da'; ctx.lineWidth=4; ctx.strokeRect(5,5,w-10,h-10);
    ctx.fillStyle='#fff'; ctx.font='bold 28px Arial'; ctx.textAlign='center';
    ctx.fillText('LADA', w/2, 42);
  })
};

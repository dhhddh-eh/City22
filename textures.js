function makeCanvasTex(w, h, draw, repeatX, repeatY) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (repeatX) t.repeat.set(repeatX, repeatY || repeatX);
  return t;
}

const TEX = {
  panel: makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#b9b4aa'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(0, y, w, 2);
      for (let x = 8; x < w; x += 42) {
        ctx.fillStyle = (Math.random() < 0.15) ? '#ffd98a' : '#2b3642';
        ctx.fillRect(x, y + 7, 24, 18);
        ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.strokeRect(x, y + 7, 24, 18);
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x + 10, y + 7, 2, 18);
      }
    }
  }),
  brick: makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#9c5a45'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      for (let x = 0; x < w; x += 36) {
        const off = (Math.floor(y / 16) % 2) * 18;
        ctx.fillStyle = ['#8f4c38','#a8664f','#7d4332'][Math.floor(Math.random()*3)];
        ctx.fillRect(x + off, y, 33, 14);
        if (Math.random() < 0.08) {
          ctx.fillStyle = '#ffd98a'; ctx.fillRect(x + off + 7, y + 2, 14, 10);
        }
      }
    }
  }),
  roof: makeCanvasTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#4c5058'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    for (let i = 0; i < w; i += 16) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
    }
  }),
  asphalt: makeCanvasTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#2c2f33'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 800; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random()*0.06})`;
      ctx.fillRect(Math.random()*w, Math.random()*h, 2, 2);
    }
    ctx.fillStyle = '#e8e8e8';
    for (let y = 20; y < h; y += 64) ctx.fillRect(w/2 - 3, y, 6, 30);
    ctx.fillStyle = '#d6b43a';
    ctx.fillRect(6, 0, 4, h); ctx.fillRect(w - 10, 0, 4, h);
  }),
  plate: makeCanvasTex(256, 64, (ctx, w, h) => {
    ctx.fillStyle = '#f4f4f4'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#111'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, w-4, h-4);
    ctx.fillStyle = '#111'; ctx.font = 'bold 44px Arial'; ctx.textAlign = 'center';
    ctx.fillText('А 102 РУ', w/2, 48);
    ctx.font = 'bold 18px Arial'; ctx.fillText('102', w - 26, 32);
  }),
  badge: makeCanvasTex(128, 64, (ctx, w, h) => {
    ctx.fillStyle = '#111'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d9d9d9'; ctx.lineWidth = 4; ctx.strokeRect(6, 6, w-12, h-12);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 30px Arial'; ctx.textAlign = 'center';
    ctx.fillText('LADA', w/2, 42);
  })
};

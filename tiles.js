// ============================================================
// Tile Catalog — each tile has visual swatch + AI prompt description
// ============================================================

const TILE_CATALOG = [
  {
    id: 'marble-white',
    name: 'Mármol Blanco',
    color: '#f0ece4',
    prompt: 'large white Carrara marble floor tiles with subtle gray veining, polished finish, luxurious look',
    generate(size) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#f0ece4';
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = 'rgba(180,170,160,0.3)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        const sx = Math.random() * size, sy = Math.random() * size;
        ctx.moveTo(sx, sy);
        for (let j = 0; j < 4; j++) ctx.quadraticCurveTo(sx+(Math.random()-0.5)*size*0.8, sy+(Math.random()-0.5)*size*0.8, sx+(Math.random()-0.5)*size, sy+(Math.random()-0.5)*size);
        ctx.stroke();
      }
      return c;
    }
  },
  {
    id: 'marble-black',
    name: 'Mármol Negro',
    color: '#1a1a1e',
    prompt: 'large polished black marble floor tiles with gold and white veining, elegant luxury finish',
    generate(size) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#1a1a1e';
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = 'rgba(200,180,140,0.25)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); const sx=Math.random()*size,sy=Math.random()*size; ctx.moveTo(sx,sy); ctx.quadraticCurveTo(Math.random()*size,Math.random()*size,Math.random()*size,Math.random()*size); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 0.8;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(Math.random()*size,Math.random()*size); ctx.quadraticCurveTo(Math.random()*size,Math.random()*size,Math.random()*size,Math.random()*size); ctx.stroke(); }
      return c;
    }
  },
  {
    id: 'marble-gray',
    name: 'Mármol Gris',
    color: '#c8c4be',
    prompt: 'large gray marble floor tiles with darker gray veining, honed matte finish, modern minimalist',
    generate(size) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#c8c4be';
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = 'rgba(90,85,80,0.25)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 5; i++) { ctx.beginPath(); const sx=Math.random()*size,sy=Math.random()*size; ctx.moveTo(sx,sy); ctx.quadraticCurveTo(sx+(Math.random()-0.5)*size, sy+(Math.random()-0.5)*size, sx+(Math.random()-0.5)*size*1.2, sy+(Math.random()-0.5)*size*1.2); ctx.stroke(); }
      return c;
    }
  },
  {
    id: 'wood-oak',
    name: 'Madera Roble',
    color: '#b5894e',
    prompt: 'warm oak wood-look porcelain floor planks, natural wood grain pattern, matte finish, light brown warm tone',
    generate(size) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#b5894e';
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 2) {
        ctx.strokeStyle = `rgba(${100+Math.random()*30},${70+Math.random()*20},${30+Math.random()*15},${0.1+Math.random()*0.15})`;
        ctx.lineWidth = 1+Math.random();
        ctx.beginPath(); ctx.moveTo(Math.sin(y*0.05)*3,y); ctx.lineTo(size,y); ctx.stroke();
      }
      return c;
    }
  },
  {
    id: 'wood-walnut',
    name: 'Madera Nogal',
    color: '#5c3a1e',
    prompt: 'dark walnut wood-look porcelain floor planks, rich deep brown with natural grain texture, satin finish',
    generate(size) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#5c3a1e';
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 2) {
        ctx.strokeStyle = `rgba(${40+Math.random()*30},${25+Math.random()*15},${10+Math.random()*10},${0.1+Math.random()*0.2})`;
        ctx.lineWidth = 1+Math.random()*1.5;
        ctx.beginPath(); ctx.moveTo(Math.sin(y*0.04)*4,y); ctx.lineTo(size,y); ctx.stroke();
      }
      return c;
    }
  },
  {
    id: 'wood-ash',
    name: 'Madera Fresno',
    color: '#d4c4a8',
    prompt: 'light ash wood-look porcelain floor planks, pale blonde wood with subtle grain, Scandinavian style, matte finish',
    generate(size) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#d4c4a8';
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 2) {
        ctx.strokeStyle = `rgba(${170+Math.random()*30},${155+Math.random()*25},${120+Math.random()*20},${0.08+Math.random()*0.12})`;
        ctx.lineWidth = 1+Math.random();
        ctx.beginPath(); ctx.moveTo(Math.sin(y*0.03)*3,y); ctx.lineTo(size,y); ctx.stroke();
      }
      return c;
    }
  },
  {
    id: 'ceramic-beige',
    name: 'Cerámica Beige',
    color: '#ddd0b8',
    prompt: 'large beige ceramic floor tiles, warm neutral tone, matte finish, subtle texture, clean and modern',
    generate(size) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ddd0b8';
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < size*size*0.05; i++) {
        const v = 180+Math.random()*50;
        ctx.fillStyle = `rgba(${v},${v-10},${v-25},0.06)`;
        ctx.fillRect(Math.random()*size,Math.random()*size,1+Math.random()*2,1+Math.random()*2);
      }
      return c;
    }
  },
  {
    id: 'terracotta',
    name: 'Terracota',
    color: '#c2714f',
    prompt: 'terracotta clay floor tiles, warm reddish-orange earth tone, rustic matte texture, Mediterranean style',
    generate(size) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#c2714f';
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < size*size*0.04; i++) {
        const v = 150+Math.random()*60;
        ctx.fillStyle = `rgba(${v},${v*0.55},${v*0.35},0.1)`;
        ctx.fillRect(Math.random()*size,Math.random()*size,1+Math.random()*2,1+Math.random()*2);
      }
      return c;
    }
  },
  {
    id: 'porcelain-white',
    name: 'Porcelanato Blanco',
    color: '#f5f3ef',
    prompt: 'large white porcelain floor tiles, clean bright white, slight sheen, minimal modern look, rectified edges',
    generate(size) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#f5f3ef';
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < size*size*0.02; i++) {
        ctx.fillStyle = `rgba(220,218,215,${0.08+Math.random()*0.08})`;
        ctx.fillRect(Math.random()*size,Math.random()*size,1,1);
      }
      return c;
    }
  },
  {
    id: 'slate-dark',
    name: 'Pizarra Oscura',
    color: '#3a3a3e',
    prompt: 'dark slate-look floor tiles, charcoal gray with natural stone layered texture, matte finish, contemporary',
    generate(size) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#3a3a3e';
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 1+Math.random()*2) {
        ctx.strokeStyle = `rgba(${50+Math.random()*30},${50+Math.random()*30},${55+Math.random()*30},${0.1+Math.random()*0.12})`;
        ctx.lineWidth = 0.5+Math.random();
        ctx.beginPath(); ctx.moveTo(0,y);
        for (let x = 0; x < size; x+=10) ctx.lineTo(x,y+(Math.random()-0.5)*2);
        ctx.stroke();
      }
      return c;
    }
  },
  {
    id: 'cement-gray',
    name: 'Cemento Pulido',
    color: '#a8a5a0',
    prompt: 'polished concrete-look floor tiles, industrial gray cement, smooth matte finish, urban loft style',
    generate(size) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#a8a5a0';
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < size*size*0.08; i++) {
        const v = 140+Math.random()*50;
        ctx.fillStyle = `rgba(${v},${v},${v},0.05)`;
        ctx.fillRect(Math.random()*size,Math.random()*size,1+Math.random()*3,1+Math.random()*3);
      }
      return c;
    }
  },
  {
    id: 'hex-blue',
    name: 'Hexagonal Azul',
    color: '#2c5f7c',
    prompt: 'blue hexagonal mosaic floor tiles, deep ocean blue glazed ceramic, hexagon pattern with thin white grout lines',
    generate(size) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#2c5f7c';
      ctx.fillRect(0, 0, size, size);
      const grad = ctx.createLinearGradient(0,0,size,size);
      grad.addColorStop(0,'rgba(255,255,255,0.08)');
      grad.addColorStop(0.5,'rgba(255,255,255,0.02)');
      grad.addColorStop(1,'rgba(255,255,255,0.06)');
      ctx.fillStyle = grad;
      ctx.fillRect(0,0,size,size);
      return c;
    }
  },
  {
    id: 'mosaic-bw',
    name: 'Mosaico B/N',
    color: '#e0ddd8',
    prompt: 'classic black and white checkered floor tiles, alternating black and white square tiles, retro vintage style',
    generate(size) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      const half = size/2;
      ctx.fillStyle = '#f0eeea';
      ctx.fillRect(0,0,size,size);
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(0,0,half,half);
      ctx.fillRect(half,half,half,half);
      return c;
    }
  },
  {
    id: 'travertine',
    name: 'Travertino',
    color: '#d4c9b0',
    prompt: 'natural travertine stone floor tiles, warm beige with characteristic pitting and tonal variation, filled and honed finish',
    generate(size) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#d4c9b0';
      ctx.fillRect(0,0,size,size);
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = `rgba(160,145,120,${0.12+Math.random()*0.12})`;
        ctx.beginPath();
        ctx.ellipse(Math.random()*size,Math.random()*size,2+Math.random()*5,1+Math.random()*3,Math.random()*Math.PI,0,Math.PI*2);
        ctx.fill();
      }
      return c;
    }
  },
  {
    id: 'green-zellige',
    name: 'Zellige Verde',
    color: '#3d7c6b',
    prompt: 'green zellige-style glazed ceramic floor tiles, handmade artisan look, rich emerald green with natural color variation, Moroccan style',
    generate(size) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#3d7c6b';
      ctx.fillRect(0,0,size,size);
      for (let i = 0; i < size*size*0.03; i++) {
        ctx.fillStyle = `rgba(${40+Math.random()*40},${100+Math.random()*50},${80+Math.random()*40},0.08)`;
        ctx.fillRect(Math.random()*size,Math.random()*size,2+Math.random()*3,2+Math.random()*3);
      }
      const grad = ctx.createLinearGradient(0,0,size,size);
      grad.addColorStop(0,'rgba(255,255,255,0.06)');
      grad.addColorStop(1,'rgba(0,0,0,0.04)');
      ctx.fillStyle = grad;
      ctx.fillRect(0,0,size,size);
      return c;
    }
  },
];

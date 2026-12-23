// Jednorazowe renderowanie lokalnych grafik społecznościowych i miniatury hero.
import { chromium } from '@playwright/test';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { codes, translator } from './locales.mjs';
const pages = JSON.parse(readFileSync('src/pages.json', 'utf8'));
const data = (name, mime) =>
  'data:' + mime + ';base64,' + readFileSync('src/assets/' + name).toString('base64');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<style>
 @font-face{font-family:Inter;src:url(${data('inter.woff', 'font/woff')});font-weight:100 900}
 body{margin:0;background:#030305;color:white;font:600 44px Inter;letter-spacing:-.05em}
 canvas{position:absolute;inset:0}
 main{position:relative;display:grid;align-content:center;height:100%;margin-left:76px;width:590px}
 header{display:flex;align-items:center;gap:12px}
 img{width:60px;height:60px}
 h1{font-size:94px;font-weight:650;letter-spacing:-.056em;line-height:1.04;margin:36px 0 0;text-wrap:balance}
 </style><canvas width="1200" height="630"></canvas><main><header><img src="${data('icon.svg', 'image/svg+xml')}">Cognify</header><h1></h1></main>`);
  const small = await page.evaluate(
    async (src) => {
      await document.fonts.ready;
      const image = new Image();
      image.src = src;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 450;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, 0, 0, 1200, 450);
      return canvas.toDataURL('image/webp', 0.94).split(',')[1];
    },
    data('flow.webp', 'image/webp'),
  );
  writeFileSync('src/assets/flow-small.webp', Buffer.from(small, 'base64'));
  for (const code of codes) {
    const dir = 'src/assets/share/' + code;
    mkdirSync(dir, { recursive: true });
    const { translate } = translator(code);
    for (const [i, slug] of Object.keys(pages).entries()) {
      const title =
        slug === 'home'
          ? translate('Mniej rutyny.') + ' ' + translate('Więcej czasu.')
          : translate(pages[slug].title);
      await page.evaluate(
        async ({ title, i }) => {
          const headline = document.querySelector('h1');
          headline.textContent = title;
          await document.fonts.ready;
          let size = 94;
          headline.style.fontSize = size + 'px';
          while (headline.scrollWidth > 590 || headline.offsetHeight > 312)
            headline.style.fontSize = --size + 'px';
          const ctx = document.querySelector('canvas').getContext('2d');
          ctx.clearRect(0, 0, 1200, 630);
          ctx.save();
          ctx.translate(922, 318);
          const hue = [207, 253, 325, 241, 269, 199, 258, 309, 332, 205, 315, 270][i];
          const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 380);
          glow.addColorStop(0, 'hsla(' + hue + ',90%,48%,.31)');
          glow.addColorStop(1, 'transparent');
          ctx.fillStyle = glow;
          ctx.fillRect(-450, -320, 750, 640);
          ctx.globalCompositeOperation = 'lighter';
          const gradient = ctx.createLinearGradient(-230, -180, 230, 200);
          gradient.addColorStop(0, 'hsl(' + (hue - 25) + ',95%,66%)');
          gradient.addColorStop(0.52, 'hsl(' + hue + ',92%,53%)');
          gradient.addColorStop(1, 'hsl(' + (hue + 41) + ',95%,74%)');
          ctx.strokeStyle = gradient;
          ctx.rotate(i * 0.53 - 0.25);
          for (let line = 0; line < 112; line++) {
            const a = (line / 112) * Math.PI * 2;
            ctx.lineWidth = line % 11 ? 1.4 : 2.6;
            ctx.globalAlpha = 0.44 + 0.24 * Math.cos(3 * a);
            ctx.beginPath();
            ctx.ellipse(
              70 * Math.cos(a),
              88 * Math.sin(a),
              177 + 20 * Math.sin(a * 2),
              74 + 24 * Math.sin(a * 3),
              a * ((i % 4) + 1) * 0.5,
              0,
              2 * Math.PI,
            );
            ctx.stroke();
          }
          ctx.restore();
        },
        { title, i },
      );
      await page.screenshot({ path: dir + '/' + slug + '.jpg', quality: 90 });
    }
  }
} finally {
  await browser.close();
}

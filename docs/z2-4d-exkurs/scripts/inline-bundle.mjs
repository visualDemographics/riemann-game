import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(import.meta.dirname, '..', 'dist');
const outHtml = path.resolve(import.meta.dirname, '..', '..', 'z2-4d-exkurs.html');
const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

const assetsDir = path.join(distDir, 'assets');
const assetFiles = fs.readdirSync(assetsDir);

let html = indexHtml;
let inlineJs = '';
for (const file of assetFiles) {
  const full = path.join(assetsDir, file);
  if (file.endsWith('.css')) {
    const css = fs.readFileSync(full, 'utf8');
    const linkRe = new RegExp(`<link[^>]*href="[^"]*${file}"[^>]*>`, 'g');
    html = html.replace(linkRe, () => `<style>\n${css}\n</style>`);
  } else if (file.endsWith('.js')) {
    inlineJs = fs.readFileSync(full, 'utf8').replaceAll('</script>', '<\\/script>');
    const scriptRe = new RegExp(`<script[^>]*src="[^"]*${file}"[^>]*></script>`, 'g');
    html = html.replace(scriptRe, '');
  }
}

if (inlineJs) {
  html = html.replace('</body>', () => `<script>\n${inlineJs}\n</script>\n</body>`);
}

fs.writeFileSync(outHtml, html, 'utf8');
const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`Emitted self-contained ${outHtml} (${kb} kB)`);

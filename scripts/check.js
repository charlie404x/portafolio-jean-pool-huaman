// Verifica que todos los recursos locales y anclas internas de index.html existan.
// Uso: npm run check
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const errors = [];

// recursos locales en href, src y srcset
const refs = new Set();
for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) refs.add(m[1]);
for (const m of html.matchAll(/\s(?:srcset|imagesrcset)="([^"]+)"/g)) {
  m[1].split(',').forEach(part => refs.add(part.trim().split(/\s+/)[0]));
}

for (const m of html.matchAll(/property="og:image" content="([^"]+)"/g)) refs.add(m[1]);

const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));

for (const ref of refs) {
  if (/^(https?:|mailto:|tel:)/.test(ref)) continue;
  if (ref.startsWith('#')) {
    if (ref.length > 1 && !ids.has(ref.slice(1))) errors.push(`Ancla sin destino: ${ref}`);
    continue;
  }
  if (!fs.existsSync(path.join(root, ref.split('#')[0]))) errors.push(`Archivo no encontrado: ${ref}`);
}

// url() dentro del CSS
const css = fs.readFileSync(path.join(root, 'css/styles.css'), 'utf8');
for (const m of css.matchAll(/url\("?([^")]+)"?\)/g)) {
  if (m[1].startsWith('data:')) continue;
  if (!fs.existsSync(path.join(root, 'css', m[1]))) errors.push(`CSS: recurso no encontrado: ${m[1]}`);
}

// diálogos referenciados
for (const m of html.matchAll(/data-dialog-open="([^"]+)"/g)) {
  if (!ids.has(m[1])) errors.push(`Diálogo inexistente: ${m[1]}`);
}

// ids duplicados
const all = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
all.filter((id, i) => all.indexOf(id) !== i).forEach(id => errors.push(`id duplicado: ${id}`));

if (errors.length) {
  console.error('Problemas encontrados:\n- ' + errors.join('\n- '));
  process.exit(1);
}
console.log(`OK: ${refs.size} referencias revisadas, sin errores.`);

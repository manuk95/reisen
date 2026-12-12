import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Astro's /reisen/ contract stays the same on the GitHub host and a custom domain.
export function preparePages(source, output, hostedBasePath) {
  if (!['', '/', '/reisen'].includes(hostedBasePath)) throw new Error('Unbekannter GitHub-Pages-Basispfad');
  if (!existsSync(path.join(source, 'index.html'))) throw new Error('dist/index.html fehlt; zuerst die Website bauen');
  rmSync(output, { recursive: true, force: true });
  const customDomain = hostedBasePath === '' || hostedBasePath === '/';
  const destination = customDomain ? path.join(output, 'reisen') : output;
  cpSync(source, destination, { recursive: true });

  if (customDomain) {
    // Keep existing root URLs usable while assets, search and the PWA live once at /reisen/.
    const htmlFiles = (directory) => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
      const file = path.join(directory, entry.name);
      return entry.isDirectory() ? htmlFiles(file) : entry.name.endsWith('.html') ? [file] : [];
    });
    for (const file of htmlFiles(source)) {
      const relative = path.relative(source, file);
      const target = '/reisen/' + relative.split(path.sep).map(encodeURIComponent).join('/').replace(/index\.html$/, '');
      const redirect = path.join(output, relative);
      mkdirSync(path.dirname(redirect), { recursive: true });
      writeFileSync(redirect, `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${target}"><title>Weiter zum Reiseführer</title></head><body><a href="${target}">Weiter zum Reiseführer</a><script>location.replace(${JSON.stringify(target)}+location.search+location.hash)</script></body></html>\n`);
    }
  }
  console.log(`Pages-Artefakt für ${customDomain ? 'eigene Domain mit /reisen/' : 'GitHub-Projektpfad /reisen/'} vorbereitet.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  preparePages('dist', 'pages-output', process.env.PAGES_BASE_PATH);
}

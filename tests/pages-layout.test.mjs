import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { preparePages } from '../scripts/prepare-pages.mjs';

for (const basePath of ['', '/reisen']) {
  test(`deployed diary links and assets resolve with hosting base ${JSON.stringify(basePath)}`, () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'reisen-pages-'));
    try {
      const source = path.join(directory, 'dist');
      const output = path.join(directory, 'pages-output');
      const fixtures = {
        'index.html': '<a href="/reisen/georgien/tagebuch/tag-08/">Tagebuch</a>',
        'georgien/tagebuch/tag-08/index.html': '<a href="/reisen/georgien/sehenswuerdigkeiten/prometheus/">Höhle</a><img src="/reisen/images/test.jpg"><link rel="stylesheet" href="/reisen/_astro/site.css">',
        'georgien/sehenswuerdigkeiten/prometheus/index.html': '<h1>Prometheus-Höhle</h1>',
        'images/test.jpg': 'image-fixture',
        '_astro/site.css': 'body{color:black}',
        'pagefind/pagefind.js': 'search-fixture',
        'sw.js': 'worker-fixture',
        'manifest.webmanifest': '{"start_url":"/reisen/"}',
      };
      for (const [file, content] of Object.entries(fixtures)) {
        const destination = path.join(source, file);
        mkdirSync(path.dirname(destination), { recursive: true });
        writeFileSync(destination, content);
      }
      // An old artifact cannot leak into the next publication.
      mkdirSync(output);
      writeFileSync(path.join(output, 'stale.html'), 'old');
      preparePages(source, output, basePath);
      const resolveUrl = (url) => path.join(output, url.slice(basePath.length).replace(/^\//, ''));
      for (const [file, content] of Object.entries(fixtures)) {
        const deployedUrl = '/reisen/' + file;
        assert.equal(readFileSync(resolveUrl(deployedUrl), 'utf8'), content, deployedUrl);
      }
      assert.ok(!existsSync(path.join(output, 'stale.html')));
      if (basePath === '') {
        const redirect = readFileSync(path.join(output, 'georgien/tagebuch/tag-08/index.html'), 'utf8');
        assert.match(redirect, /href="\/reisen\/georgien\/tagebuch\/tag-08\/"/);
        assert.match(redirect, /location\.search\+location\.hash/);
        assert.ok(!existsSync(path.join(output, 'images')), 'assets are stored once');
      }
      assert.throws(() => preparePages(source, output, '/unexpected'), /Basispfad/);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
}

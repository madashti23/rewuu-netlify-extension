import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateFormUrl, escapeHtml, buildSnippet, ALLOWED_HOSTNAMES } from '../src/snippet.ts';
import { scanPublicCopy } from '../scripts/wording-scan.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');

test('validateFormUrl accepts rewuu.com form links', () => {
  for (const input of ['https://rewuu.com/f/abc123', 'https://www.rewuu.com/f/abc123']) {
    const result = validateFormUrl(input);
    assert.equal(result.ok, true, input);
    assert.equal(result.url, input);
  }
});

test('validateFormUrl rejects non-rewuu hosts and unsafe schemes', () => {
  const bad = [
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'data:text/html,<h1>x</h1>',
    'http://rewuu.com/f/abc123',
    'https://evil.example/f/abc123',
    'https://rewuu.com.evil.example/f/abc123',
    'https://notrewuu.com/f/abc123',
    'https://user:pass@rewuu.com/f/abc123',
    'https://rewuu.com/admin',
    'https://rewuu.com/f/',
    'https://rewuu.com/f/a',
    'not a url',
    '',
    null,
    undefined,
  ];
  for (const input of bad) {
    assert.equal(validateFormUrl(input).ok, false, String(input));
  }
});

test('validateFormUrl only allows the documented hostnames', () => {
  assert.deepEqual([...ALLOWED_HOSTNAMES], ['rewuu.com', 'www.rewuu.com']);
});

test('escapeHtml escapes text and attribute characters', () => {
  assert.equal(
    escapeHtml(`<a href="x" onclick='y'>&`),
    '&lt;a href=&quot;x&quot; onclick=&#39;y&#39;&gt;&amp;',
  );
  assert.equal(escapeHtml(null), '');
});

test('buildSnippet emits a script-free anchor with safe attributes', () => {
  const html = buildSnippet({ formUrl: 'https://rewuu.com/f/abc123', label: 'Tell us <b>more</b>' });

  assert.match(html, /<a class="rewuu-feedback-link"/);
  assert.match(html, /href="https:\/\/rewuu\.com\/f\/abc123"/);
  assert.match(html, /target="_blank"/);
  assert.match(html, /rel="noopener"/);
  assert.match(html, /Tell us &lt;b&gt;more&lt;\/b&gt;/);
  assert.doesNotMatch(html, /<script/i);
  assert.doesNotMatch(html, /<b>/);
  assert.doesNotMatch(html, /onclick|onerror|onload/i);
});

test('buildSnippet omits target when newTab is false', () => {
  const html = buildSnippet({ formUrl: 'https://rewuu.com/f/abc123', newTab: false });
  assert.doesNotMatch(html, /target="/);
  assert.doesNotMatch(html, /rel="noopener"/);
  assert.match(html, /Share feedback/);
});

test('buildSnippet refuses an invalid form URL', () => {
  assert.throws(() => buildSnippet({ formUrl: 'javascript:alert(1)' }), /https:/);
  assert.throws(() => buildSnippet({ formUrl: 'https://evil.example/f/abc123' }), /rewuu\.com/);
});

test('extension.yaml declares the required metadata', () => {
  const yaml = read('extension.yaml');
  assert.match(yaml, /^slug: rewuu-feedback-forms$/m);
  assert.match(yaml, /^name: Rewuu Feedback Forms$/m);
  assert.match(yaml, /^description: /m);
  assert.match(yaml, /^developer: Rewuu$/m);
  assert.match(yaml, /^scopes: \[\]$/m);
  for (const field of ['formUrl', 'label', 'newTab', 'outputPath']) {
    assert.match(yaml, new RegExp(`name: ${field}\\b`), field);
  }
});

test('details.md links to the public Rewuu pages', () => {
  const details = read('details.md');
  for (const url of [
    'https://rewuu.com',
    'https://rewuu.com/privacy',
    'https://rewuu.com/terms',
    'https://rewuu.com/docs',
  ]) {
    assert.ok(details.includes(url), url);
  }
  assert.match(details, /AI customer feedback software/);
});

test('public copy avoids banned wording', () => {
  for (const file of ['README.md', 'details.md', 'extension.yaml', 'netlify.toml', 'package.json']) {
    const hits = scanPublicCopy(read(file));
    assert.deepEqual(hits, [], `${file}: ${hits.join(', ')}`);
  }
});

test('package scripts cover test and wording scan', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.ok(pkg.scripts.test);
  assert.ok(pkg.scripts['scan:wording']);
  assert.equal(pkg.license, 'MIT');
});

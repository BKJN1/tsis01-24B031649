#!/usr/bin/env node
// tools/check-site.mjs — static checks for the site in src/ (Node.js 24, no npm packages).
// Usage: node tools/check-site.mjs        Exit code 1 if any check fails.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const TEXT_EXT = new Set(['.html', '.css', '.js', '.svg', '.json', '.txt', '.md', '.xml', '.webmanifest', '']);
const MAX_BYTES = 200 * 1024;
const SECTIONS = ['intro', 'education', 'subjects', 'activities', 'projects', 'plans', 'contact', 'privacy'];
const LANGS = ['kk', 'ru', 'en'];

let failed = 0;
function report(ok, name, detail = '') {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${!ok && detail ? ' — ' + detail : ''}`);
}

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const files = walk(SRC);
const rel = (p) => relative(SRC, p).replaceAll('\\', '/');
const textFiles = files.filter((f) => TEXT_EXT.has(extname(f).toLowerCase()) || rel(f) === '.htaccess');
const text = new Map(textFiles.map((f) => [rel(f), readFileSync(f, 'utf8')]));
const htmlFiles = [...text.keys()].filter((f) => f.endsWith('.html'));

// Strip HTML comments so commented-out markup does not count.
const stripComments = (s) => s.replace(/<!--[\s\S]*?-->/g, '');
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((m) => m[0]);
function attr(tag, name) {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? (m[1] ?? m[2] ?? m[3]) : null;
}

// ---------- Per-page checks ----------
for (const file of htmlFiles) {
  const html = stripComments(text.get(file));
  const metas = tags(html, 'meta');

  report(metas.some((t) => (attr(t, 'charset') || '').toLowerCase() === 'utf-8'), `${file}: <meta charset="utf-8">`);

  const vp = metas.find((t) => (attr(t, 'name') || '').toLowerCase() === 'viewport');
  report(!!vp && /width\s*=\s*device-width/i.test(attr(vp, 'content') || ''), `${file}: viewport meta`);

  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  report(!!title && title[1].trim().length > 0, `${file}: non-empty <title>`);

  const htmlTag = tags(html, 'html')[0];
  report(!!htmlTag && !!(attr(htmlTag, 'lang') || '').trim(), `${file}: lang attribute on <html>`);

  const buttonIds = new Set(tags(html, 'button').map((t) => attr(t, 'data-testid')).filter(Boolean));
  const missingLang = LANGS.map((l) => `lang-${l}`).filter((id) => !buttonIds.has(id));
  report(missingLang.length === 0, `${file}: buttons lang-kk, lang-ru, lang-en`, `missing ${missingLang.join(', ')}`);

  const imgs = tags(html, 'img');
  // Non-empty alt is required for every <img> (stricter than WCAG, which allows alt="" for decorative images).
  const emptyAlt = imgs.filter((t) => !(attr(t, 'alt') || '').trim());
  report(emptyAlt.length === 0, `${file}: every <img> has a non-empty alt (${imgs.length} img)`,
    `${emptyAlt.length} img without non-empty alt: ${emptyAlt.map((t) => attr(t, 'src')).join(', ')}`);

  const blank = tags(html, 'a').concat(tags(html, 'form')).filter((t) => (attr(t, 'target') || '').toLowerCase() === '_blank');
  const unsafe = blank.filter((t) => {
    const r = (attr(t, 'rel') || '').toLowerCase().split(/\s+/);
    return !(r.includes('noopener') && r.includes('noreferrer'));
  });
  report(unsafe.length === 0, `${file}: target=_blank links have rel="noopener noreferrer" (${blank.length} links)`,
    unsafe.map((t) => attr(t, 'href')).join(', '));

  if (file === 'index.html') {
    const h1 = tags(html, 'h1').length;
    report(h1 === 1, `${file}: exactly one <h1>`, `found ${h1}`);
    report(buttonIds.has('menu'), `${file}: button data-testid="menu"`);
    const found = new Set(tags(html, '[a-z][a-z0-9-]*').map((t) => attr(t, 'data-section')).filter(Boolean));
    const missing = SECTIONS.filter((s) => !found.has(s));
    report(missing.length === 0, `${file}: 8 data-section blocks`, `missing ${missing.join(', ')}`);
  }
}

// ---------- No http:// ----------
{
  const hits = [];
  for (const [file, content] of text) {
    const cleaned = content.replaceAll('xmlns="http://www.w3.org/2000/svg"', '');
    cleaned.split('\n').forEach((line, i) => { if (/http:\/\//i.test(line)) hits.push(`${file}:${i + 1}`); });
  }
  report(hits.length === 0, 'src: no "http://" (except SVG xmlns)', hits.join(', '));
}

// ---------- i18n dictionaries ----------
let I18N = null;
try {
  const noop = () => {};
  const classList = { add: noop, remove: noop, toggle: noop, contains: () => false };
  const documentStub = {
    readyState: 'loading',
    documentElement: { classList, setAttribute: noop, getAttribute: () => null, lang: '' },
    addEventListener: noop, removeEventListener: noop, dispatchEvent: noop,
    querySelector: () => null, querySelectorAll: () => [], getElementById: () => null,
    title: ''
  };
  const sandbox = {
    document: documentStub,
    navigator: { languages: ['en'], language: 'en' },
    location: { search: '', href: 'https://example.test/' },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    URLSearchParams, console,
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init && init.detail; } },
    addEventListener: noop
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(text.get('js/i18n.js'), sandbox, { filename: 'src/js/i18n.js', timeout: 2000 });
  I18N = sandbox.I18N || sandbox.window.I18N || null;
  report(!!I18N && LANGS.every((l) => I18N[l] && typeof I18N[l] === 'object'), 'i18n.js: loads in vm and exposes kk, ru, en dictionaries');
} catch (e) {
  report(false, 'i18n.js: loads in vm and exposes kk, ru, en dictionaries', e.message);
}

if (I18N) {
  const keys = Object.fromEntries(LANGS.map((l) => [l, new Set(Object.keys(I18N[l] || {}))]));
  const all = new Set(LANGS.flatMap((l) => [...keys[l]]));
  const diffs = [];
  for (const l of LANGS) {
    const miss = [...all].filter((k) => !keys[l].has(k));
    if (miss.length) diffs.push(`${l} missing: ${miss.join(', ')}`);
  }
  report(diffs.length === 0, `i18n.js: kk, ru, en have identical key sets (${LANGS.map((l) => `${l}=${keys[l].size}`).join(', ')})`, diffs.join(' | '));

  const empty = [];
  for (const l of LANGS) for (const [k, v] of Object.entries(I18N[l] || {})) if (typeof v !== 'string' || !v.trim()) empty.push(`${l}:${k}`);
  report(empty.length === 0, 'i18n.js: no empty translations', empty.join(', '));

  const used = new Map();
  for (const file of htmlFiles) {
    const html = stripComments(text.get(file));
    for (const t of tags(html, '[a-z][a-z0-9-]*')) {
      const k = attr(t, 'data-i18n');
      if (k) used.set(k.trim(), file);
      const a = attr(t, 'data-i18n-attr');
      if (a) for (const pair of a.split(';')) {
        const [, key] = pair.split(':');
        if (key && key.trim()) used.set(key.trim(), file);
      }
    }
  }
  // Keys referenced from main.js via tr('...')
  for (const m of (text.get('js/main.js') || '').matchAll(/\btr\(\s*'([^']+)'\s*\)/g)) used.set(m[1], 'js/main.js');
  const missingUsed = [];
  for (const [k, file] of used) for (const l of LANGS) if (!keys[l].has(k)) missingUsed.push(`${l}:${k} (${file})`);
  report(missingUsed.length === 0, `i18n: every data-i18n / data-i18n-attr key exists in kk, ru, en (${used.size} keys used)`, missingUsed.join(', '));

  const kkText = Object.values(I18N.kk || {}).join(' ');
  const kkLetters = [...new Set(kkText.match(/[әғқңөұүіҺһӘҒҚҢӨҰҮІ]/g) || [])];
  report(kkLetters.length >= 3, `i18n.js: Kazakh dictionary uses Kazakh-specific letters (${kkLetters.join('') || 'none'})`);

  // Kazakh values must be translated: long kk values that differ from en should contain Cyrillic
  // (printed as a warning), and long kk values identical to ru are a FAIL unless they are proper names.
  const KK_MIN = 12;
  const KK_PROPER_NAMES = new Set([]); // keys whose kk value may equal ru (proper names only)
  const noCyr = [], sameAsRu = [];
  for (const [k, v] of Object.entries(I18N.kk || {})) {
    if (typeof v !== 'string' || v.length <= KK_MIN) continue;
    if (v !== (I18N.en || {})[k] && !/[Ѐ-ӿ]/.test(v)) noCyr.push(k);
    if (v === (I18N.ru || {})[k] && !KK_PROPER_NAMES.has(k)) sameAsRu.push(k);
  }
  if (noCyr.length) console.log(`WARN i18n.js: kk values > ${KK_MIN} chars without Cyrillic letters: ${noCyr.join(', ')}`);
  report(sameAsRu.length === 0, `i18n.js: no kk value > ${KK_MIN} chars identical to ru (${noCyr.length} kk without Cyrillic)`, `same as ru: ${sameAsRu.join(', ')}`);
}

// ---------- Privacy ----------
{
  const phoneRe = /(?:\+7|(?<![\d])8)[\s-]*\(?\d{3}\)?[\s-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}(?!\d)/g;
  const phone = [], gpa = [], ielts = [];
  for (const [file, content] of text) {
    content.split('\n').forEach((line, i) => {
      if (phoneRe.test(line)) phone.push(`${file}:${i + 1}`);
      phoneRe.lastIndex = 0;
      if (/GPA/i.test(line)) gpa.push(`${file}:${i + 1}`);
      if (/IELTS/i.test(line)) ielts.push(`${file}:${i + 1}`);
    });
  }
  report(phone.length === 0, 'privacy: no phone-number-like pattern (+7/8 + 10 digits)', phone.join(', '));
  report(gpa.length === 0, 'privacy: no "GPA"', gpa.join(', '));
  report(ielts.length === 0, 'privacy: no "IELTS"', ielts.join(', '));
}

// ---------- Size ----------
{
  const total = files.reduce((sum, f) => sum + statSync(f).size, 0);
  report(total < MAX_BYTES, `size: total src ${(total / 1024).toFixed(1)} KB < 200 KB (${files.length} files)`);
}

console.log(`\n${failed === 0 ? 'ALL CHECKS PASSED' : failed + ' CHECK(S) FAILED'}`);
process.exit(failed === 0 ? 0 : 1);

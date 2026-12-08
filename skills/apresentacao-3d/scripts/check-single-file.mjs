#!/usr/bin/env node
/**
 * Verifica se um index.html é realmente autossuficiente (abre via file:// sem servidor).
 * Uso: node check-single-file.mjs dist/index.html
 * Sai com código 1 se encontrar ERROS.
 */
import { readFileSync, statSync } from 'node:fs';

const file = process.argv[2] ?? 'dist/index.html';
let html;
try {
  html = readFileSync(file, 'utf8');
} catch {
  console.error(`Não consegui ler ${file}. Rode "npm run build" antes.`);
  process.exit(2);
}

const errors = [];
const warnings = [];
const short = (s) => (s.length > 90 ? s.slice(0, 87) + '...' : s);
const isInline = (v) => /^(data:|blob:|#|javascript:|about:)/i.test(v.trim());
const ASSET_EXT = 'png|jpe?g|webp|avif|gif|svg|glb|gltf|bin|hdr|exr|ktx2|mp4|webm|mp3|wav|woff2?|ttf|otf|json|wasm';

// 1. Tags que carregam recurso externo.
const tagRe = /<(script|link|img|source|video|audio|iframe|embed|object)\b[^>]*?\b(src|href|data)\s*=\s*["']([^"']+)["'][^>]*>/gi;
for (const m of html.matchAll(tagRe)) {
  const [tag, name, , value] = m;
  if (isInline(value)) continue;
  const lower = name.toLowerCase();
  if (lower === 'link' && !/rel\s*=\s*["'][^"']*(stylesheet|preload|modulepreload|icon|manifest)/i.test(tag)) {
    warnings.push(`<link> externo (não bloqueia, mas confira): ${short(value)}`);
    continue;
  }
  errors.push(`<${lower}> aponta para fora do arquivo: ${short(value)}`);
}

// 2. url() no CSS embutido.
for (const style of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
  for (const m of style[1].matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
    if (!isInline(m[1])) errors.push(`url() externo no CSS: ${short(m[1])}`);
  }
}

// 3. Caminhos literais de assets dentro do JS (ex.: '/foto.jpg', './assets/x.glb').
const pathRe = new RegExp(`["'\`]((?:\\.{0,2}/)[^"'\`\\s<>]+\\.(?:${ASSET_EXT}))["'\`]`, 'gi');
for (const m of html.matchAll(pathRe)) errors.push(`caminho de asset não embutido: ${short(m[1])}`);

// 4. Recursos de rede conhecidos que quebram offline.
for (const host of ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net', 'unpkg.com', 'cdnjs.cloudflare.com', 'esm.sh']) {
  if (html.includes(host)) errors.push(`depende de ${host} (não funciona offline)`);
}

// 5. Padrões que costumam falhar em file://.
if (/\bimport\(\s*["'`]\.{0,2}\//.test(html)) errors.push('import() dinâmico de arquivo separado');
if (/new\s+(Shared)?Worker\(/.test(html)) warnings.push('Web Worker encontrado: confirme que não carrega arquivo externo');
if (/\bfetch\(\s*["'`]\.{0,2}\/[^"'`]+["'`]/.test(html)) errors.push('fetch() de arquivo local (bloqueado em file://)');
if (/DRACOLoader|KTX2Loader|MeshoptDecoder/.test(html)) warnings.push('Decoder Draco/KTX2/Meshopt encontrado: precisa de WASM externo');

// Relatório.
const mb = statSync(file).size / 1024 / 1024;
const uniq = (a) => [...new Set(a)];
console.log(`\nArquivo: ${file}`);
console.log(`Tamanho: ${mb.toFixed(2)} MB${mb > 30 ? '  (AVISO: acima de ~30 MB, pode demorar a abrir)' : ''}`);
for (const e of uniq(errors)) console.log(`ERRO   ${e}`);
for (const w of uniq(warnings)) console.log(`AVISO  ${w}`);
if (!errors.length) console.log('OK     nenhuma referência externa que quebre em file://');
console.log('');
process.exit(errors.length ? 1 : 0);

# Empacotamento single-file (Etapa 6)

Objetivo: `dist/index.html` único, com JS, CSS, fontes, imagens e modelos embutidos, que
abre com dois cliques via `file://`, sem servidor e sem erro de CORS.

## Por que funciona

- `vite-plugin-singlefile` embute o JS e o CSS gerados dentro do HTML. Assim não há
  `<script type="module" src>` externo, que o Chrome bloqueia em `file://`.
- `assetsInlineLimit` alto (o plugin já configura) transforma todo asset **importado** em
  data URI, inclusive `url()` de fontes no CSS.
- `base: './'` evita caminhos absolutos.
- Nada de `import()` dinâmico com chunks separados: o plugin desliga o code splitting.

## O que quebra em `file://` (evitar desde a Etapa 2)

| Quebra | Alternativa |
|---|---|
| Caminho literal para `public/` (`'/img.jpg'`) | `import url from './img.jpg?url'` (veja assets.md) |
| `<link>` do Google Fonts ou CDN | `@fontsource` / `@fontsource-variable` via npm |
| `fetch('./dados.json')` | `import dados from './dados.json'` |
| Web Workers em arquivo separado, WASM (Draco, KTX2, Basis) | Modelos sem compressão, texturas WebP/JPEG |
| `import()` dinâmico de chunks | Imports estáticos |
| Vídeo pesado | Vídeo curto em WebM pequeno via `?url`. Avise sobre o tamanho |

## Passo a passo

1. `npm run build`.
2. Rode o verificador desta skill:

   ```bash
   node <pasta-da-skill>/scripts/check-single-file.mjs dist/index.html
   ```

   Ele lista referências externas (`src`/`href` que não são data URI, `url()` externos,
   `http(s)://`, `import()`) e o tamanho final. Corrija tudo o que ele apontar como
   **ERRO**. Avisos (por exemplo um link de citação no texto) podem ficar, se forem
   intencionais.
3. Teste de verdade: abra `dist/index.html` com `file://` num navegador (Chrome e, se
   possível, Safari ou Edge). Percorra todos os passos para frente e para trás e confira
   que o console está limpo e que fontes e imagens apareceram.
4. Entregue:
   - o caminho de `dist/index.html` e o tamanho em MB;
   - a dica de renomear para algo como `apresentacao-<tema>.html`;
   - a observação sobre o Google Drive: lá o arquivo serve para **guardar e
     compartilhar**. Para apresentar, é preciso baixá-lo e abrir localmente, porque o Drive
     mostra o código, não executa a página.
   - dicas de palco: tela cheia com `F`, passador de slides funciona (PageDown/PageUp), e
     `#N` na URL abre num passo específico.

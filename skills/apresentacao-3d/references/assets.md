# Assets visuais (Etapa 3)

O usuário coloca as imagens em `public/`. Na build, porém, o Vite **copia** `public/` para
`dist/` sem embutir os arquivos, e um caminho como `'/foto.jpg'` quebra no `index.html`
único. Por isso, todo asset usado em cena precisa ser **importado** pelo JS, para que o
Vite o transforme em data URI.

## Como integrar

1. Mova (ou copie) os arquivos de `public/` para `src/assets/`, com nomes em kebab-case sem
   acentos.
2. Importe com `?url`:

   ```js
   import capaUrl from '../assets/capa-cap2.jpg?url';
   const tex = await new THREE.TextureLoader().loadAsync(capaUrl);
   tex.colorSpace = THREE.SRGBColorSpace;
   ```

   Em `dev` isso é uma URL normal. No build com `vite-plugin-singlefile` vira
   `data:image/jpeg;base64,...`.
3. No HTML ou CSS de um capítulo, use a variável importada (`<img src="${capaUrl}">`) em
   vez de um caminho literal.
4. Deixe `public/` vazio de assets usados em cena, ou mantenha ali só os originais em alta
   resolução, que não entram no bundle.

## Otimize antes de embutir

Base64 aumenta o tamanho em ~33%, e tudo carrega de uma vez. Faça assim:

- Imagens de fundo e texturas: até 2048px no lado maior, em **WebP** ou JPEG qualidade
  ~80. Se o usuário tiver ferramentas (`cwebp`, `sips`, `magick`), converta. Se não
  tiver, avise sobre o tamanho.
- Alvo para o `index.html` final: abaixo de ~30 MB. Acima disso, avise que pode demorar a
  abrir em máquinas fracas.
- Imagem como plano 3D: `PlaneGeometry` com a proporção real da imagem e
  `MeshBasicMaterial` (não reage à luz, então mantém as cores fiéis) ou `MeshStandardMaterial`
  (para integrar à iluminação).

## Modelos 3D e HDR

- GLB: importe com `?url` e carregue com `GLTFLoader`. **Não** use Draco, KTX2 nem
  Meshopt: os decoders são WASM/worker externos e quebram no `file://`.
- HDR/EXR para iluminação: importe com `?url` e use `RGBELoader` + `PMREMGenerator`. Prefira
  HDRs de 1k, porque o peso cresce rápido.

## Carregamento

Carregue os assets antes de liberar a navegação (o template expõe `await` no `main.js`
antes de `deck.ready()`). Assim o primeiro clique nunca encontra textura faltando.

# Padrões visuais

O objetivo é parecer abertura de filme ou keynote de lançamento, não slide corporativo.
Use este arquivo como repertório, não como checklist: escolha o que serve ao tema.

## Tipografia hierárquica (no sistema 1920×1080)

| Papel | Tamanho | Peso / estilo | Uso |
|---|---|---|---|
| `.display` | 120–180px | 700–800, tracking −0.03em | Título de capa, número-herói |
| `.h2` | 64–80px | 600 | Título de capítulo / cena |
| `.lead` | 32–40px | 300–400 | Frase-âncora, subtítulo |
| `.body` | 26–30px | 400, line-height 1.35 | Tópicos e cartões |
| `.eyebrow` | 18–22px | 600, CAIXA ALTA, tracking +0.2em | Rótulo acima do título, nº do capítulo |

- No máximo 2 famílias: uma display e uma de texto. Variable fonts via `@fontsource`
  (ficam embutidas no bundle). **Nunca** use o `<link>` do Google Fonts, porque quebra
  offline.
- Números e datas grandes com `font-variant-numeric: tabular-nums`.
- Contraste: texto principal ≥ 90% de opacidade e secundário ~60%, nunca abaixo de 50% em
  projetor.

## Layouts

- **Capa de capítulo**: eyebrow ("CAPÍTULO 02"), display e lead, alinhados à esquerda no
  terço inferior. A cena 3D domina o resto.
- **Split screen**: texto em 40% de um lado e o 3D emoldurado do outro. A câmera desloca
  o `cameraTarget` para equilibrar.
- **Cartões de vidro (glassmorphism)**: de 3 a 4 cartões em grid, cada um revelado num
  micro-clique. Cada cartão tem ícone ou número, título curto e uma linha de apoio. Use
  `.glass` do template.
- **Número-herói**: um dado gigante (`.display`) e uma legenda em `.lead`. Para métricas.
- **Linha do tempo**: uma linha horizontal que se desenha (`scaleX` 0→1) e marcos que
  surgem um por clique. Para datas, porque preserva a ordem e cada data ganha destaque.
- **Citação**: aspas grandes em baixa opacidade, a frase em `.h2` itálico e o autor em
  eyebrow.

Margem segura: 120px nas laterais e 100px em cima e embaixo dentro do `#stage`.

## Luz e atmosfera

- Fundo quase preto com um leve tom da paleta (nunca `#000` puro) e `FogExp2` para dar
  profundidade.
- Três pontos: ambiente baixa (0.1–0.2), luz-chave direcional lateral e uma rim light
  colorida por trás, que recorta a silhueta.
- `ACESFilmicToneMapping` e `SRGBColorSpace` (já no template).
- Brilho: material `emissive` e partículas com `AdditiveBlending`. Bloom via
  `EffectComposer` + `UnrealBloomPass` só se a máquina de apresentação aguentar. Ofereça
  como opção.
- Mudança de capítulo = mudança de luz: anime `color` e `intensity` das luzes junto com a
  câmera.

## Câmera

- Movimentos longos (1.6–2.6s) com `power3.inOut` ou `expo.inOut`. Micro-cliques usam
  tweens curtos (0.6–1s, `power2.out`).
- Tipos: *dolly in* (aproximar para dar foco), *orbit* (girar em volta para revelar), *crane*
  (subir e olhar para baixo, para visão geral) e *push through* (atravessar um objeto para
  entrar no capítulo seguinte).
- Sempre anime `cameraTarget` junto com a posição, para o enquadramento não "dar tranco".
- Entre capítulos a câmera **viaja** para uma nova região da mesma cena: o espaço 3D é um
  mapa, e cada capítulo é um lugar nele.

## Entrada de texto

- Padrão: `autoAlpha 0→1` + `y 40→0`, com stagger de 0.08–0.12s entre linhas.
- Títulos display: máscara (`clip-path: inset(0 0 100% 0)` → `inset(0)`) ou letras com
  stagger. Use só em capas, nunca em todo texto.
- Saída do capítulo anterior: `autoAlpha→0` + `y→-30` rápido (0.5s), antes da câmera
  partir.

## Anti-clichês (evite)

- Parágrafos e bullets densos herdados do PowerPoint.
- Gradiente roxo→azul genérico, cubo girando no meio sem motivo, texto com sombra pesada.
- Tudo centralizado em todas as telas.
- Ícones de clip-art e emojis como ícone.
- Efeito em tudo. Um momento "uau" por capítulo vale mais que dez transições.
- Fontes de sistema no resultado final.

## Paletas de partida

| Direção | Fundo | Primária | Acento | Texto |
|---|---|---|---|---|
| Cosmos | `#05060a` | `#3b82f6` | `#22d3ee` | `#e5e7eb` |
| Editorial | `#0e0b08` | `#c8a97e` | `#f5e6c8` | `#f3efe8` |
| Arquitetônico | `#0b0c0d` | `#d4d4d4` | `#f97316` | `#fafafa` |
| Orgânico | `#071311` | `#34d399` | `#a7f3d0` | `#ecfdf5` |
| Neon | `#07020d` | `#e11d74` | `#22d3ee` | `#fdf4ff` |

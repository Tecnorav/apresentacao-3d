# Arquitetura do projeto (Etapas 2, 4 e 5)

O template em `assets/template/` já implementa o que está descrito aqui. Este arquivo
explica o porquê de cada peça, para que você a estenda sem quebrar a navegação.

## Estrutura

```
projeto/
├── index.html              # canvas WebGL + #stage (camada HTML 1920×1080) + #hud
├── vite.config.js          # vite-plugin-singlefile: build vira 1 arquivo
├── package.json
├── public/                 # onde o usuário larga imagens (Etapa 3); veja assets.md
└── src/
    ├── main.js             # monta palco + deck, registra capítulos em ordem
    ├── core/
    │   ├── stage.js        # renderer, cena, câmera, luzes, loop, resize
    │   ├── deck.js         # timeline mestre + paradas + navegação (máquina de estados)
    │   └── ui.js           # cria camadas HTML dentro de #stage
    ├── chapters/
    │   ├── 00-abertura.js
    │   └── _modelo-capitulo.js   # modelo para a Etapa 4 (não registrado)
    └── styles/main.css     # tokens de design, tipografia, glass, layouts
```

## Duas camadas visuais

- **Canvas WebGL** em tela cheia: a cena 3D contínua. Pode sangrar além do 16:9.
- **`#stage`**: uma camada HTML fixa de **1920×1080**, escalada por CSS (`--s`) para caber
  na tela com letterbox. Todo texto e cartão é desenhado nesse sistema de coordenadas, de
  modo que o layout se mantém idêntico em projetor, TV ou notebook. Use `px` pensando em
  1920×1080.

## O deck: uma única timeline mestre com paradas

A apresentação inteira é **uma timeline GSAP pausada**. Cada micro-clique é uma
**parada** (label) nela. Avançar anima o playhead até a próxima parada. Voltar anima até a
anterior.

Esse desenho satisfaz as regras 1 e 2 de uma vez:

- Nada toca sozinho, porque a timeline está pausada e só se move com `goTo`.
- Voltar é **exato**: o GSAP reverte cada tween ao valor registrado, incluindo câmera,
  luzes e materiais. Não existe código de "desfazer" escrito à mão que possa divergir.
- A cena é contínua: o capítulo seguinte começa onde a câmera parou.

API (veja `src/core/deck.js`):

```js
deck.tl                    // a timeline mestre: adicione tweens aqui
deck.stop('cap2:clique1')  // marca uma parada no FIM atual da timeline
deck.next() / deck.prev()
deck.goTo(i, { instant })  // instant = seek sem animação (Home, deep link, reiniciar)
deck.index / deck.count
```

Comportamentos já embutidos:

- Clique ou tecla durante uma transição: a transição em curso salta para o fim e a próxima
  começa. O apresentador nunca fica "preso" esperando.
- Voltar anima mais rápido (×1.6) do que avançar.
- Teclas: `→`, `Espaço` e `PageDown` avançam. `←` e `PageUp` voltam. `Home` volta ao
  início sem animação. `F` alterna a tela cheia. Teclas seguradas (repeat) são ignoradas.
- O clique ou toque avança, exceto sobre elementos com `data-no-advance`, `button` ou `a`.
- Em telas de toque, deslizar para a esquerda avança e para a direita volta (50px de
  deslize horizontal). Deslizes verticais são ignorados.
- Deep link: `#12` abre direto na parada 12. A URL é atualizada a cada passo, então
  recarregar a página mantém a posição. É assim que o usuário testa um capítulo na Etapa 4.
- O HUD (contador "7 / 31") aparece em `npm run dev` e em `npm run previa` (prévias do
  modo chat). Some no build final.

## Contrato de um capítulo

```js
export default function capitulo({ tl, stop, stage, ui, previous }) {
  // 1. criar objetos 3D e a camada HTML (estado inicial invisível via gsap.set)
  // 2. transição de entrada: esconder previous.layer, mover a câmera
  // 3. stop('capN:capa')
  // 4. para cada micro-clique: tweens + stop('capN:cliqueK')
  return { layer, objects };   // vira o `previous` do próximo capítulo
}
```

Os capítulos são registrados em ordem em `src/main.js`. Todo o conteúdo do capítulo é
construído uma vez, no carregamento. Nada é criado ou destruído durante a navegação.

## Armadilhas do GSAP que quebram o "voltar perfeito"

1. **Defina o estado inicial com `gsap.set` fora da timeline**, antes de adicionar os
   tweens. O tween grava o valor de partida na primeira renderização, e é para esse valor
   que ele volta.
2. **Evite `from()`/`fromTo()` com `immediateRender` dentro da timeline mestre.** Eles
   aplicam o estado inicial na hora da construção e bagunçam capítulos que mexem no mesmo
   alvo. Use `gsap.set` + `to()`.
3. **O primeiro tween depois de um `stop()` não pode começar antes dele.** Não use `"-=1"`
   logo após uma parada, senão parte da animação vaza para o passo anterior. Sobreposições
   (`"<"`, `"-=0.4"`) são permitidas entre tweens do mesmo passo.
4. **Nada de efeitos colaterais fora da timeline** (`onComplete` que cria elementos,
   `setTimeout`, `classList.add` solto). Para mudar algo discreto, use `tl.set(alvo, {...})`,
   que é revertido corretamente. Exemplos: `visible`, `display`, a classe de um elemento.
5. **Animação ambiente** (rotação lenta, partículas) vai em `stage.onTick`, nunca na
   timeline. Ela não carrega conteúdo, então pode rodar sempre.
6. **Dois capítulos animando a mesma propriedade** (por exemplo `camera.position`) é
   normal e é o que dá a continuidade. Só não deixe dois tweens do mesmo passo disputarem a
   mesma propriedade ao mesmo tempo.
7. **Câmera**: anime `camera.position` e `stage.cameraTarget` (o loop faz o `lookAt`).
   Não anime a rotação da câmera diretamente, nem `camera.fov`: o `stage.js` ajusta o campo
   de visão em telas estreitas (celular em pé) para a cena continuar alinhada ao texto.

## Verificação antes de cada portão

- Console limpo em `npm run dev`.
- Percorra os passos do capítulo para frente e para trás. Ao voltar, cada passo deve ficar
  idêntico ao de quando se chegou nele avançando.
- Abra direto no `#N` do capítulo: precisa renderizar o mesmo estado de quando se chega
  navegando.
- Cliques rápidos e repetidos não devem deixar elementos "pela metade".

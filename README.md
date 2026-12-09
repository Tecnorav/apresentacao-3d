# apresentacao-3d

Plugin para o **Claude Code** que cria apresentações web 3D cinematográficas e interativas
(Vite + Three.js + GSAP). O fluxo vai do briefing até um único `index.html` que abre com
dois cliques, sem servidor.

*[English below](#english)*

## Instalação

Dentro do Claude Code:

```
/plugin marketplace add Tecnorav/apresentacao-3d
/plugin install apresentacao-3d@apresentacao-3d
```

O segundo comando abre o painel do plugin, onde você confirma a instalação. Pelo terminal:

```bash
claude plugin marketplace add Tecnorav/apresentacao-3d
```

```bash
claude plugin install apresentacao-3d@apresentacao-3d
```

## Como usar

Peça naturalmente ("quero montar uma apresentação 3D sobre…", "transforma esse texto numa
apresentação cinematográfica") ou chame direto:

```
/apresentacao-3d:apresentacao-3d Lançamento do produto X para o board
```

A skill conduz 6 etapas e **para em cada uma até você aprovar**:

| Etapa | O que acontece |
|---|---|
| 1. Briefing e roteiro | Perguntas sobre tema, público e estética. Você cola o conteúdo bruto e recebe um roteiro em capítulos, slides capa e micro-cliques. Nenhum código ainda. |
| 2. Palco e abertura | Projeto Vite + Three.js + GSAP, navegação manual e a abertura 3D. Você testa no `localhost` (computador) ou numa prévia em arquivo (claude.ai e celular). |
| 3. Assets (opcional) | Suas imagens (na pasta `public/` ou anexadas no chat) entram na cena e são embutidas no build. |
| 4. Capítulo por capítulo | Um capítulo por vez, com tabela de fidelidade (nada do seu texto é omitido). |
| 5. Grand finale | Conclusão conectada à abertura e um botão discreto de reiniciar. |
| 6. Empacotamento | `dist/index.html` único, com imagens em Base64, verificado para rodar via `file://`. |

O projeto guarda o progresso em `ROTEIRO.md`, então dá para retomar em outra sessão.

### Onde funciona

| Onde | Como testa cada etapa |
|---|---|
| Claude Code (Mac, Windows, Linux) | Servidor local (`localhost`) |
| claude.ai no navegador, no app de desktop ou no celular | Prévia em arquivo único, entregue a cada etapa; o projeto é entregue junto para retomar em outra conversa |

No claude.ai, a execução de código precisa estar ligada e com acesso aos gerenciadores de pacote (npm).

### Durante a apresentação

| Ação | Teclas |
|---|---|
| Avançar | clique ou toque, `→`, `Espaço`, `PageDown` (passador de slides), deslizar para a esquerda |
| Voltar | `←`, `PageUp`, deslizar para a direita |
| Início | `Home` |
| Tela cheia | `F` |
| Ir a um passo | `#N` no fim da URL |

Nada avança sozinho. Voltar restaura exatamente o passo anterior.

> **Google Drive:** serve para guardar e compartilhar o `index.html`. Para apresentar,
> baixe o arquivo e abra localmente, porque o Drive não executa HTML na pré-visualização.

## Requisitos

- Claude Code, ou claude.ai com execução de código ligada
- Node.js 18+ (para as Etapas 2 a 6). Se não estiver instalado, a skill oferece baixar uma cópia portátil, sem instalar nada no sistema.

## Estrutura

```
.claude-plugin/
  plugin.json
  marketplace.json
skills/apresentacao-3d/
  SKILL.md                     # fluxo, regras e portões de aprovação
  references/                  # carregados sob demanda
    briefing-e-roteiro.md
    arquitetura.md
    padroes-visuais.md
    assets.md
    build-single-file.md
    modo-chat.md               # claude.ai e celular: prévias e retomada
  assets/template/             # projeto inicial Vite + Three.js + GSAP + single-file
  scripts/check-single-file.mjs  # verifica se o bundle é autossuficiente
```

## Licença

MIT

---

<a id="english"></a>

## English

A **Claude Code** plugin for building cinematic, interactive 3D web presentations (Vite +
Three.js + GSAP). It takes you from briefing to a single self-contained `index.html` that
opens with a double-click, with no server.

The skill itself is written in Brazilian Portuguese and answers in the user's language.

### Install

```
/plugin marketplace add Tecnorav/apresentacao-3d
/plugin install apresentacao-3d@apresentacao-3d
```

### Use

Ask naturally ("build me a cinematic 3D presentation about…") or call
`/apresentacao-3d:apresentacao-3d <topic>`. The skill runs a 6-stage workflow and **stops for your approval
at each stage**:

1. **Briefing and script.** Questions about topic, audience and look. Your raw content
   becomes a script of chapters, cover slides and micro-clicks. No code yet.
2. **Stage and opening.** A Vite + Three.js + GSAP project, a manual navigation state
   machine and the 3D opening. You test it on `localhost`.
3. **Assets (optional).** Your images are wired into the scene and inlined at build time.
4. **One chapter at a time**, with a fidelity table so none of your content is dropped.
5. **Grand finale.** It ties back to the opening and adds a subtle restart button.
6. **Single-file bundle.** `dist/index.html` with everything inlined as Base64, checked to
   run from `file://`.

Ground rules: nothing advances on a timer (click, `→`, `Space` and `PageDown` go forward;
`←` and `PageUp` go back to the exact previous state). The design is cinematic with no
templates or walls of text, every piece of your content is kept, and the output is
portable.

It runs in Claude Code, where each stage is tested on localhost, and is designed for claude.ai on web, desktop or mobile, where each stage is tested through a single-file preview. Presentations support touch: tap or swipe left to advance, swipe right to go back.

Requirements: Claude Code, or claude.ai with code execution on, and Node.js 18+ (if Node is missing, the skill offers to download a portable copy). License: MIT.

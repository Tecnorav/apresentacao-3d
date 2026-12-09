# Modo chat (claude.ai no navegador, no desktop ou no celular)

No modo chat você executa código num ambiente isolado, e o usuário não alcança um
`localhost`. Ele pode estar no celular. O fluxo, as regras e os portões são os mesmos do
modo local. Mudam três coisas: como o usuário testa, como o projeto sobrevive entre
conversas e o que fazer quando o ambiente não ajuda.

## Pré-requisitos do ambiente

- **Execução de código ligada.** Sem ela, só a Etapa 1 funciona. Se você não conseguir
  executar comandos, diga isso em uma frase e explique que a pessoa precisa ativar "Execução
  de código e criação de arquivos" nas configurações do claude.ai. Se for uma conta da
  organização, quem ativa é um administrador.
- **Node.js**: rode `node -v`. Em geral já existe. Se não existir, tente baixar a versão LTS
  de `https://nodejs.org/dist/` para a sua pasta de trabalho.
- **Acesso ao npm**: o `npm install` do template baixa pacotes do registro do npm. Se a rede
  bloquear, diga isso ao usuário: um administrador pode liberar os gerenciadores de pacote
  nas configurações de rede da execução de código. A outra saída é continuar num computador
  com o Claude Code.

## Prévia em vez de localhost

Em cada portão das Etapas 2, 4 e 5:

1. Rode `npm run previa`. É o mesmo build de arquivo único da Etapa 6, com o contador de
   passos visível no canto ("7 / 31 · cap2:card1"), para o usuário dizer onde viu cada
   coisa.
2. Rode `scripts/check-single-file.mjs` desta skill sobre `dist/index.html`.
3. Copie `dist/index.html` para a pasta de saída com um nome que diga o que é, como
   `previa-abertura.html` ou `previa-cap2.html`, e entregue o arquivo.
4. Diga como testar: abrir o arquivo; no computador, clique e setas; no celular, tocar ou
   deslizar para a esquerda para avançar e deslizar para a direita para voltar. O deep
   link `#N` nem sempre funciona em prévias dentro de aplicativos. Por isso diga **em qual
   passo do contador** o capítulo novo começa.

Teste antes de entregar, se puder abrir um navegador no seu ambiente. Senão, revise a
timeline seguindo as armadilhas de `references/arquitetura.md`.

## Celular e tablet

- A apresentação final também abre no celular. Tocar avança e deslizar volta (já está no
  `deck.js` do template).
- Celulares têm menos GPU. Mantenha partículas abaixo de ~3000, evite bloom e confira se o
  `setPixelRatio` continua limitado a 2.
- Em tela vertical, o `#stage` de 1920×1080 encolhe com faixas em cima e embaixo. É o
  esperado: a apresentação é 16:9. Sugira girar o aparelho para apresentar.

## O projeto entre conversas

Arquivos do ambiente de execução somem quando a conversa termina. Em **cada portão
aprovado**, entregue também:

- `ROTEIRO.md`, com o Status atualizado;
- `projeto-apresentacao.zip` com o código-fonte (`package.json`, `vite.config.js`,
  `index.html`, `src/`), **sem** `node_modules` nem `dist`.

Para retomar noutra conversa, o usuário anexa os dois arquivos e pede para continuar.
Descompacte o projeto, rode `npm install` e siga do Status. Se só o `ROTEIRO.md` vier,
recrie o projeto a partir do template e refaça os capítulos já aprovados antes de seguir.

## Imagens (Etapa 3)

No modo chat não existe `public/` do usuário: ele **anexa as imagens na conversa**. Salve
os arquivos em `src/assets/` e siga `references/assets.md`. As imagens entram no pacote do
projeto que você entrega em cada portão.

## Entrega final (Etapa 6)

Entregue `dist/index.html` renomeado para `apresentacao-<tema>.html`, com o tamanho. Avise
que, para apresentar, o arquivo deve ser baixado e aberto num navegador (Chrome, Edge ou
Safari). No celular, ele abre pelo app Arquivos ou pelo navegador.

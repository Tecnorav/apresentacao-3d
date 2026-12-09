import '@fontsource-variable/inter';
import './styles/main.css';

import { createStage } from './core/stage.js';
import { createDeck } from './core/deck.js';
import { createUI } from './core/ui.js';

import abertura from './chapters/00-abertura.js';
// import cap1 from './chapters/01-nome.js';

// Capítulos na ordem em que são apresentados.
const CHAPTERS = [abertura /*, cap1 */];

const stage = createStage(document.getElementById('gl'));
const ui = createUI();

const hud = document.getElementById('hud');
const counter = document.getElementById('counter');
// Contador visível no dev e nas prévias (npm run previa); some no build final.
if (import.meta.env.DEV || import.meta.env.MODE === 'previa') hud.hidden = false;

const deck = createDeck({
  onChange: (i, last, name) => {
    counter.textContent = `${i} / ${last} · ${name}`;
  },
});

// Assets (Etapa 3): carregue aqui, antes de ligar a navegação.
// await Promise.all([...]);

let previous = null;
for (const chapter of CHAPTERS) {
  previous = chapter({ tl: deck.tl, stop: deck.stop, stage, ui, previous, deck }) ?? previous;
}

deck.ready();

// Acesso pelo console em dev (ex.: deck.goTo(5)).
if (import.meta.env.DEV) window.deck = deck;

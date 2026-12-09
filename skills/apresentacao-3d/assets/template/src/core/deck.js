import { gsap } from 'gsap';

/**
 * Máquina de estados da apresentação.
 *
 * Toda a apresentação é UMA timeline GSAP pausada. Cada micro-clique é uma parada
 * (label). Avançar/voltar animam o playhead entre paradas, então:
 *  - nada avança sozinho (a timeline nunca toca por conta própria);
 *  - voltar restaura exatamente o estado anterior (o GSAP reverte cada tween).
 */
export function createDeck({ backSpeed = 1.6, onChange } = {}) {
  const tl = gsap.timeline({
    paused: true,
    defaults: { duration: 1, ease: 'power3.inOut' },
  });
  const stops = [{ name: 'inicio', time: 0 }];
  let index = 0;
  let active = null; // tween que move o playhead entre paradas

  /** Marca uma parada no fim atual da timeline. */
  function stop(name) {
    const time = tl.duration();
    const last = stops[stops.length - 1];
    if (time <= last.time && stops.length > 1) {
      console.warn(`[deck] parada "${name}" sem animação desde "${last.name}"`);
    }
    tl.addLabel(name, time);
    stops.push({ name, time });
  }

  function finishActive() {
    // progress(1) dispara o onComplete, que zera `active`: guarde a referência antes.
    const running = active;
    active = null;
    if (running) {
      running.progress(1);
      running.kill();
    }
  }

  function goTo(i, { instant = false } = {}) {
    i = Math.max(0, Math.min(stops.length - 1, i));
    finishActive();
    if (i === index && tl.time() === stops[i].time) return;
    const target = stops[i].time;
    const back = i < index;
    index = i;
    if (instant) {
      tl.seek(target);
    } else {
      const dist = Math.abs(target - tl.time());
      active = tl.tweenTo(target, {
        duration: back ? dist / backSpeed : dist,
        ease: 'none',
        onComplete: () => {
          active = null;
        },
      });
    }
    changed();
  }

  function changed() {
    history.replaceState(null, '', `#${index}`);
    onChange?.(index, stops.length - 1, stops[index].name);
  }

  const next = () => goTo(index + 1);
  const prev = () => goTo(index - 1);

  function onKey(e) {
    if (e.repeat) return;
    switch (e.key) {
      case 'ArrowRight':
      case ' ':
      case 'PageDown':
        e.preventDefault();
        next();
        break;
      case 'ArrowLeft':
      case 'PageUp':
        e.preventDefault();
        prev();
        break;
      case 'Home':
        e.preventDefault();
        goTo(0, { instant: true });
        break;
      case 'f':
      case 'F':
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen?.();
        break;
    }
  }

  // Clique ou toque avança. Deslizar para a esquerda avança, para a direita volta
  // (celular e tablet, onde não há setas).
  const SWIPE = 50; // px mínimos na horizontal para contar como deslize
  let down = null;

  function onPointerDown(e) {
    if (e.button !== 0) return;
    down = { x: e.clientX, y: e.clientY };
  }

  function onPointer(e) {
    if (e.button !== 0) return;
    const start = down;
    down = null;
    if (e.target.closest('[data-no-advance], button, a, input, textarea, select')) return;
    const dx = start ? e.clientX - start.x : 0;
    const dy = start ? e.clientY - start.y : 0;
    if (Math.abs(dx) >= SWIPE && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next();
      else prev();
      return;
    }
    if (Math.abs(dy) >= SWIPE) return; // deslize vertical: ignora
    next();
  }

  /** Liga a navegação. Chame depois de registrar todos os capítulos e carregar assets. */
  function ready() {
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointer);
    const fromHash = parseInt(location.hash.slice(1), 10);
    if (Number.isFinite(fromHash) && fromHash > 0) goTo(fromHash, { instant: true });
    else {
      tl.seek(0);
      changed();
    }
  }

  return {
    tl,
    stop,
    next,
    prev,
    goTo,
    ready,
    get index() {
      return index;
    },
    get count() {
      return stops.length;
    },
    get stops() {
      return stops.slice();
    },
  };
}

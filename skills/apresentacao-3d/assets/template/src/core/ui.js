/**
 * Camadas HTML dentro de #stage (coordenadas fixas 1920×1080).
 * Cada capítulo cria a sua; `q('nome')` acha elementos marcados com data-a="nome".
 */
export function createUI(root = document.getElementById('stage')) {
  function layer(html, className = '') {
    const el = document.createElement('section');
    el.className = `layer ${className}`.trim();
    el.innerHTML = html;
    root.appendChild(el);
    const q = (name) => el.querySelector(`[data-a="${name}"]`);
    const qa = (name) => [...el.querySelectorAll(`[data-a="${name}"]`)];
    return { el, q, qa };
  }
  return { root, layer };
}

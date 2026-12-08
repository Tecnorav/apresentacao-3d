import * as THREE from 'three';
import { gsap } from 'gsap';

/**
 * MODELO DE CAPÍTULO (Etapa 4). Copie para NN-nome.js e registre em src/main.js.
 *
 * Fluxo: sai o capítulo anterior → a câmera viaja → capa → um cartão por micro-clique.
 * Regras (detalhes em references/arquitetura.md):
 *  - estado inicial com gsap.set FORA da timeline;
 *  - nada de from()/setTimeout/onComplete que crie coisas;
 *  - o 1º tween depois de stop() nunca começa antes dele.
 */
export default function capitulo({ tl, stop, stage, ui, previous }) {
  const { scene, camera, cameraTarget, lights } = stage;
  const ID = 'cap1'; // prefixo das paradas
  const ORIGEM = new THREE.Vector3(14, 0, -10); // região do mapa 3D deste capítulo

  // ---------- 3D ----------
  const anel = new THREE.Mesh(
    new THREE.TorusGeometry(2.2, 0.04, 16, 160),
    new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 0.8 }),
  );
  anel.position.copy(ORIGEM);
  anel.rotation.x = Math.PI / 2.4;
  anel.scale.setScalar(0.001);
  scene.add(anel);

  // ---------- HTML ----------
  const { el, q, qa } = ui.layer(
    `
    <div class="capa">
      <p class="eyebrow" data-a="eyebrow">CAPÍTULO 01</p>
      <h2 class="h2" data-a="titulo">Título do capítulo</h2>
      <p class="lead" data-a="lead">Frase-âncora do capítulo</p>
    </div>
    <div class="cards">
      <article class="glass card" data-a="card"><span class="num">01</span><h3>Tópico</h3><p>Uma linha de apoio.</p></article>
      <article class="glass card" data-a="card"><span class="num">02</span><h3>Tópico</h3><p>Uma linha de apoio.</p></article>
      <article class="glass card" data-a="card"><span class="num">03</span><h3>Tópico</h3><p>Uma linha de apoio.</p></article>
    </div>`,
    `layer-${ID}`,
  );
  gsap.set([q('eyebrow'), q('titulo'), q('lead')], { autoAlpha: 0, y: 40 });
  gsap.set(qa('card'), { autoAlpha: 0, y: 60 });

  // ---------- Entrada + capa ----------
  if (previous?.layer) {
    tl.to(previous.layer, { autoAlpha: 0, y: -30, duration: 0.5, ease: 'power2.in' });
  }
  tl.to(camera.position, { x: ORIGEM.x - 2, y: 1.5, z: ORIGEM.z + 7, duration: 2.2 }, '>')
    .to(cameraTarget, { x: ORIGEM.x, y: 0, z: ORIGEM.z, duration: 2.2 }, '<')
    .to(lights.rim, { intensity: 80, duration: 2 }, '<')
    .to(anel.scale, { x: 1, y: 1, z: 1, duration: 1.6, ease: 'expo.out' }, '-=1.2')
    .to(q('eyebrow'), { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out' }, '-=0.8')
    .to(q('titulo'), { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out' }, '<0.1')
    .to(q('lead'), { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out' }, '<0.15');
  stop(`${ID}:capa`);

  // ---------- Micro-cliques: um cartão por clique ----------
  qa('card').forEach((card, i) => {
    tl.to(card, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' });
    stop(`${ID}:card${i + 1}`);
  });

  return { layer: el, objects: { anel } };
}

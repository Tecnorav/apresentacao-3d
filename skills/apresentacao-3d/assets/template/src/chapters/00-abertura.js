import * as THREE from 'three';
import { gsap } from 'gsap';

/**
 * Abertura. Passo 0: escuro, núcleo distante. Clique 1: a câmera se aproxima e o título
 * surge. Clique 2: o subtítulo aparece.
 * Troque a forma, as cores e o texto pela estética do briefing: isto é um ponto de partida.
 */
export default function abertura({ tl, stop, stage, ui }) {
  const { scene, camera, cameraTarget, lights, onTick } = stage;

  // ---------- 3D ----------
  const group = new THREE.Group();
  scene.add(group);

  const geo = new THREE.IcosahedronGeometry(1.6, 1);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.85,
    roughness: 0.25,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.15,
    flatShading: true,
  });
  const core = new THREE.Mesh(geo, coreMat);
  const wire = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo),
    new THREE.LineBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.35 }),
  );
  group.add(core, wire);

  const COUNT = 1800;
  const pos = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const r = 6 + Math.random() * 18;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
    pos[i * 3 + 2] = r * Math.cos(ph);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      color: 0x93c5fd,
      size: 0.04,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  scene.add(dust);

  // Movimento ambiente: não é conteúdo, pode rodar sempre.
  onTick((t) => {
    group.rotation.y = t * 0.15;
    group.rotation.x = Math.sin(t * 0.3) * 0.12;
    dust.rotation.y = -t * 0.015;
  });

  // ---------- HTML ----------
  const { el, q } = ui.layer(
    `
    <div class="abertura">
      <p class="eyebrow" data-a="eyebrow">EYEBROW · CONTEXTO</p>
      <h1 class="display" data-a="titulo">Título da apresentação</h1>
      <p class="lead" data-a="sub">Subtítulo ou frase-âncora</p>
    </div>`,
    'layer-abertura',
  );

  // Estado inicial FORA da timeline (é para cá que o "voltar" retorna).
  gsap.set([q('eyebrow'), q('titulo'), q('sub')], { autoAlpha: 0, y: 40 });

  // Passo 0 = 'inicio' (criado pelo deck): escuro, núcleo distante.

  // ---------- Clique 1: aproximação + título ----------
  tl.to(camera.position, { x: 1.2, y: 0.3, z: 8, duration: 2.4, ease: 'expo.inOut' })
    .to(cameraTarget, { x: 1.6, duration: 2.4, ease: 'expo.inOut' }, '<')
    .to(coreMat, { emissiveIntensity: 0.6, duration: 2 }, '<')
    .to(lights.rim, { intensity: 120, duration: 2 }, '<')
    .to(q('eyebrow'), { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out' }, '-=1.1')
    .to(q('titulo'), { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out' }, '<0.12');
  stop('abertura:titulo');

  // ---------- Clique 2: subtítulo ----------
  tl.to(q('sub'), { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out' });
  stop('abertura:subtitulo');

  return { layer: el, objects: { group, core, dust } };
}

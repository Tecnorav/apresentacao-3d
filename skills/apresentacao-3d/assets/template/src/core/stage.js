import * as THREE from 'three';

/**
 * Palco 3D contínuo: renderer, cena, câmera, luzes e loop.
 * A câmera olha sempre para `cameraTarget`: anime os dois juntos.
 * `onTick(fn)` registra animação ambiente (não é conteúdo, pode rodar sempre).
 */
export function createStage(canvas, { background = 0x05060a } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(background);
  scene.fog = new THREE.FogExp2(background, 0.045);

  const BASE_FOV = 40; // campo de visão vertical em 16:9
  const camera = new THREE.PerspectiveCamera(BASE_FOV, 16 / 9, 0.1, 200);
  camera.position.set(0, 0, 16);
  const cameraTarget = new THREE.Vector3(0, 0, 0);

  // Iluminação em três pontos: ambiente baixa, chave lateral, recorte colorido.
  const lights = {
    ambient: new THREE.AmbientLight(0xffffff, 0.15),
    key: new THREE.DirectionalLight(0xffffff, 2.2),
    rim: new THREE.PointLight(0x3b82f6, 60, 40, 2),
  };
  lights.key.position.set(6, 4, 6);
  lights.rim.position.set(-4, 2, -5);
  scene.add(lights.ambient, lights.key, lights.rim);

  const tickers = new Set();
  const clock = new THREE.Clock();

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Telas mais estreitas que 16:9 (celular em pé, tablet): abre o campo de visão
    // vertical para manter o mesmo enquadramento horizontal do 16:9. Assim a cena 3D
    // continua alinhada com a camada HTML 1920×1080, em vez de crescer por cima do texto.
    const base = THREE.MathUtils.degToRad(BASE_FOV);
    camera.fov =
      camera.aspect >= 16 / 9
        ? BASE_FOV
        : THREE.MathUtils.radToDeg(
            2 * Math.atan((Math.tan(base / 2) * (16 / 9)) / camera.aspect),
          );
    camera.updateProjectionMatrix();
    // Escala da camada HTML 1920×1080 (letterbox).
    const s = Math.min(w / 1920, h / 1080);
    document.documentElement.style.setProperty('--s', String(s));
  }
  window.addEventListener('resize', resize);
  resize();

  renderer.setAnimationLoop(() => {
    const dt = clock.getDelta();
    const t = clock.elapsedTime;
    tickers.forEach((fn) => fn(t, dt));
    camera.lookAt(cameraTarget);
    renderer.render(scene, camera);
  });

  return {
    renderer,
    scene,
    camera,
    cameraTarget,
    lights,
    onTick: (fn) => {
      tickers.add(fn);
      return () => tickers.delete(fn);
    },
  };
}

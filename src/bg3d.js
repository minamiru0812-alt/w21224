import * as THREE from "three";

export function initBackground3D() {
  const canvas = document.getElementById("bg3dCanvas");
  if (!canvas) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.z = 14;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // 燈光
  const ambient = new THREE.AmbientLight(0xffffff, 0.9);
  scene.add(ambient);
  const dirLight = new THREE.DirectionalLight(0xfff0d4, 1.1);
  dirLight.position.set(6, 10, 8);
  scene.add(dirLight);

  // 音效（點擊氣泡「啵」一聲）
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;
  function playPopSound() {
    if (!AudioCtx) return;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(980, audioCtx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.14, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.09);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
  }

  // 建立 3D 氣泡與熱帶水果幾何體
  const bubbles = [];
  const bubbleGeo = new THREE.SphereGeometry(1, 24, 24);
  const colors = [0xffb703, 0xff5a5f, 0xfb8500, 0xffe5b4];

  for (let i = 0; i < 28; i++) {
    const color = colors[i % colors.length];
    const mat = new THREE.MeshPhysicalMaterial({
      color,
      transparent: true,
      opacity: 0.42,
      roughness: 0.15,
      metalness: 0.05,
    });
    const mesh = new THREE.Mesh(bubbleGeo, mat);
    const scale = 0.35 + Math.random() * 0.75;
    mesh.scale.setScalar(scale);

    mesh.position.set(
      (Math.random() - 0.5) * 22,
      (Math.random() - 0.5) * 18,
      (Math.random() - 0.5) * 10 - 2
    );

    scene.add(mesh);
    bubbles.push({
      mesh,
      baseScale: scale,
      speedY: 0.008 + Math.random() * 0.014,
      wobbleOffset: Math.random() * Math.PI * 2,
      popping: false,
      popScale: scale,
    });
  }

  // 滑鼠視差與點擊「啵」破掉偵測
  let mouseX = 0;
  let mouseY = 0;
  let scrollY = window.scrollY;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  window.addEventListener("mousemove", (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 1.6;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 1.2;
  });

  window.addEventListener("scroll", () => {
    scrollY = window.scrollY;
  });

  window.addEventListener("pointerdown", (e) => {
    // 避免點到按鈕或卡片時誤觸
    if (e.target.closest("button, a, .drink-card, .game-wrapper, .modal-card")) return;

    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(bubbles.map((b) => b.mesh));
    if (hits.length > 0) {
      const hitMesh = hits[0].object;
      const target = bubbles.find((b) => b.mesh === hitMesh);
      if (target && !target.popping) {
        target.popping = true;
        target.popScale = target.baseScale;
        playPopSound();
      }
    }
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // 動畫迴圈
  let clock = 0;
  function animate() {
    requestAnimationFrame(animate);
    clock += 0.02;

    // 視差移動相機
    camera.position.x += (mouseX - camera.position.x) * 0.04;
    camera.position.y += (-mouseY - scrollY * 0.003 - camera.position.y) * 0.04;
    camera.lookAt(0, -scrollY * 0.002, 0);

    bubbles.forEach((b) => {
      if (b.popping) {
        b.popScale += 0.14;
        b.mesh.scale.setScalar(b.popScale);
        b.mesh.material.opacity -= 0.06;
        if (b.mesh.material.opacity <= 0) {
          // 重生到下方
          b.popping = false;
          b.mesh.material.opacity = 0.42;
          b.mesh.scale.setScalar(b.baseScale);
          b.mesh.position.y = -10;
          b.mesh.position.x = (Math.random() - 0.5) * 22;
        }
      } else {
        b.mesh.position.y += b.speedY;
        b.mesh.position.x += Math.sin(clock + b.wobbleOffset) * 0.006;
        if (b.mesh.position.y > 11) {
          b.mesh.position.y = -11;
          b.mesh.position.x = (Math.random() - 0.5) * 22;
        }
      }
    });

    renderer.render(scene, camera);
  }

  animate();
}

import * as THREE from "three";

export function initRacingGame() {
  const container = document.getElementById("gameCanvasWrap");
  if (!container) return;

  const scoreEl = document.getElementById("gameScore");
  const livesEl = document.getElementById("gameLives");
  const startBtn = document.getElementById("gameStartBtn");
  const leftBtn = document.getElementById("gameLeftBtn");
  const rightBtn = document.getElementById("gameRightBtn");
  const charBtns = document.querySelectorAll(".char-btn");
  const overlayEl = document.getElementById("gameOverlay");
  const overlayTitle = document.getElementById("gameOverlayTitle");
  const overlayDesc = document.getElementById("gameOverlayDesc");
  const couponBanner = document.getElementById("couponBanner");

  // 遊戲狀態
  const TARGET_SCORE = 300;
  let isPlaying = false;
  let score = 0;
  let lives = 3;
  let currentLane = 1; // 0: 左, 1: 中, 2: 右
  const laneX = [-2.2, 0, 2.2];
  let selectedChar = "cat";
  let couponUnlocked = false;
  let speed = 0.30;
  let spawnTimer = 0;

  // Web Audio API 音效
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;

  function playTone(freq, duration, type = "sine", vol = 0.15, delay = 0) {
    if (!AudioCtx) return;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(audioCtx.currentTime + delay);
    osc.stop(audioCtx.currentTime + delay + duration);
  }

  function playDrinkSound() {
    playTone(587.33, 0.09, "sine", 0.15, 0);
    playTone(880, 0.14, "sine", 0.15, 0.07);
  }

  function playHitSound() {
    playTone(140, 0.22, "sawtooth", 0.18, 0);
  }

  function playWinSound() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      playTone(f, 0.18, "triangle", 0.16, idx * 0.09);
    });
  }

  function playGameOverSound() {
    playTone(300, 0.18, "triangle", 0.15, 0);
    playTone(210, 0.28, "triangle", 0.15, 0.16);
  }

  // Three.js 場景初始化
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xfff2dc);
  scene.fog = new THREE.Fog(0xfff2dc, 18, 45);

  const camera = new THREE.PerspectiveCamera(
    55,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.set(0, 4.8, 7.5);
  camera.lookAt(0, 0.5, -4);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // 燈光
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
  scene.add(ambientLight);
  const dirLight = new THREE.DirectionalLight(0xfff5e4, 0.9);
  dirLight.position.set(5, 10, 6);
  scene.add(dirLight);

  // 賽道地板
  const roadGeo = new THREE.PlaneGeometry(8, 60);
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x3d2c22 });
  const road = new THREE.Mesh(roadGeo, roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.z = -20;
  scene.add(road);

  // 車道線
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xffb703 });
  const laneLines = [];
  for (let z = 4; z > -45; z -= 4) {
    [-1.1, 1.1].forEach((x) => {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 1.8), lineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(x, 0.02, z);
      scene.add(line);
      laneLines.push(line);
    });
  }

  // 建立 3D 貓咪／狗狗賽車
  const playerGroup = new THREE.Group();
  scene.add(playerGroup);

  function buildPlayerCar(type) {
    while (playerGroup.children.length > 0) {
      playerGroup.remove(playerGroup.children[0]);
    }

    const carColor = type === "cat" ? 0xfb8500 : 0xff5a5f;
    // 車身
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.55, 2.0),
      new THREE.MeshStandardMaterial({ color: carColor })
    );
    body.position.y = 0.45;
    playerGroup.add(body);

    // 輪子
    const wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.2, 12);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
    [
      [-0.7, 0.28, 0.65],
      [0.7, 0.28, 0.65],
      [-0.7, 0.28, -0.65],
      [0.7, 0.28, -0.65],
    ].forEach(([x, y, z]) => {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(x, y, z);
      playerGroup.add(w);
    });

    // 車手頭（貓咪或狗狗）
    const headColor = type === "cat" ? 0xffb703 : 0xd4a373;
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.65, 0.7),
      new THREE.MeshStandardMaterial({ color: headColor })
    );
    head.position.set(0, 1.05, 0.1);
    playerGroup.add(head);

    // 耳朵
    const earGeo =
      type === "cat"
        ? new THREE.ConeGeometry(0.18, 0.35, 4)
        : new THREE.BoxGeometry(0.18, 0.32, 0.18);
    const earMat = new THREE.MeshStandardMaterial({ color: headColor });
    const leftEar = new THREE.Mesh(earGeo, earMat);
    leftEar.position.set(-0.24, 1.48, 0.1);
    const rightEar = new THREE.Mesh(earGeo, earMat);
    rightEar.position.set(0.24, 1.48, 0.1);
    playerGroup.add(leftEar, rightEar);
  }

  buildPlayerCar(selectedChar);

  // 物件池：飲料（加分）與障礙物（扣愛心）
  const items = [];

  function spawnItem() {
    const lane = Math.floor(Math.random() * 3);
    const isDrink = Math.random() < 0.48;
    let mesh;

    if (isDrink) {
      // 芒果氣泡飲料杯
      mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.28, 0.9, 12),
        new THREE.MeshStandardMaterial({ color: 0xffb703, emissive: 0x553300 })
      );
      mesh.position.set(laneX[lane], 0.6, -38);
    } else {
      // 路障三角錐
      mesh = new THREE.Mesh(
        new THREE.ConeGeometry(0.48, 1.0, 12),
        new THREE.MeshStandardMaterial({ color: 0xff5a5f })
      );
      mesh.position.set(laneX[lane], 0.5, -38);
    }

    scene.add(mesh);
    items.push({ mesh, isDrink, lane });
  }

  function updateHUD() {
    scoreEl.textContent = score;
    livesEl.textContent = "❤️".repeat(Math.max(0, lives)) + "🤍".repeat(Math.max(0, 3 - lives));
  }

  function startGame() {
    items.forEach((it) => scene.remove(it.mesh));
    items.length = 0;
    score = 0;
    lives = 3;
    currentLane = 1;
    speed = 0.30;
    couponUnlocked = false;
    couponBanner.classList.remove("show");
    overlayEl.classList.add("hidden");
    isPlaying = true;
    updateHUD();
  }

  function endGame() {
    isPlaying = false;
    playGameOverSound();
    overlayTitle.textContent = "比賽結束！";
    const diff = Math.max(0, TARGET_SCORE - score);
    overlayDesc.textContent = couponUnlocked
      ? `你的最終得分：${score} 分（已達成 ${TARGET_SCORE} 分目標，解鎖 9 折優惠碼 GUOYANG90！）`
      : `你的最終得分：${score} 分，離達標（${TARGET_SCORE} 分）還差 ${diff} 分！`;
    startBtn.textContent = "再玩一次";
    overlayEl.classList.remove("hidden");
  }

  function moveLeft() {
    if (!isPlaying) return;
    if (currentLane > 0) currentLane -= 1;
  }

  function moveRight() {
    if (!isPlaying) return;
    if (currentLane < 2) currentLane += 1;
  }

  // 控制事件
  window.addEventListener("keydown", (e) => {
    if (!isPlaying) return;
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") moveLeft();
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") moveRight();
  });

  leftBtn.addEventListener("click", moveLeft);
  rightBtn.addEventListener("click", moveRight);
  startBtn.addEventListener("click", startGame);

  charBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      charBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedChar = btn.dataset.char;
      buildPlayerCar(selectedChar);
    });
  });

  // 響應式調整畫布大小
  window.addEventListener("resize", () => {
    if (!container.clientWidth || !container.clientHeight) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });

  // 主動畫迴圈
  function animate() {
    requestAnimationFrame(animate);

    // 車手平滑換道
    const targetX = laneX[currentLane];
    playerGroup.position.x += (targetX - playerGroup.position.x) * 0.22;

    if (isPlaying) {
      // 車道線捲動
      laneLines.forEach((line) => {
        line.position.z += speed;
        if (line.position.z > 6) line.position.z = -42;
      });

      // 生成物件
      spawnTimer += 1;
      if (spawnTimer > 20) {
        spawnItem();
        spawnTimer = 0;
        speed = Math.min(0.55, speed + 0.004);
      }

      // 更新物件與碰撞偵測
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.mesh.position.z += speed;
        if (it.isDrink) it.mesh.rotation.y += 0.05;

        const dz = Math.abs(it.mesh.position.z - playerGroup.position.z);
        const dx = Math.abs(it.mesh.position.x - playerGroup.position.x);

        if (dz < 1.1 && dx < 0.95) {
          scene.remove(it.mesh);
          items.splice(i, 1);

          if (it.isDrink) {
            score += 20;
            playDrinkSound();
            if (score >= TARGET_SCORE && !couponUnlocked) {
              couponUnlocked = true;
              couponBanner.classList.add("show");
              playWinSound();
            }
          } else {
            lives -= 1;
            playHitSound();
            if (lives <= 0) {
              updateHUD();
              endGame();
              break;
            }
          }
          updateHUD();
          continue;
        }

        if (it.mesh.position.z > 8) {
          scene.remove(it.mesh);
          items.splice(i, 1);
        }
      }
    }

    renderer.render(scene, camera);
  }

  animate();
}

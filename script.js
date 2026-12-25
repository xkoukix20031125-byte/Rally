
(() => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x91c5e8);
  scene.fog = new THREE.Fog(0x91c5e8, 45, 190);

  const camera = new THREE.PerspectiveCamera(
    65, window.innerWidth / window.innerHeight, 0.1, 400
  );

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance"
  });

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.getElementById("game").prepend(renderer.domElement);

  // LIGHTING
  scene.add(new THREE.HemisphereLight(0xffffff, 0x52613b, 2));

  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(-30, 60, 40);
  sun.castShadow = true;
  scene.add(sun);

  // MATERIALS
  const materials = {
    road: new THREE.MeshStandardMaterial({color: 0x55504a, roughness: 1}),
    grass: new THREE.MeshStandardMaterial({color: 0x426b35}),
    darkGrass: new THREE.MeshStandardMaterial({color: 0x31552c}),
    white: new THREE.MeshStandardMaterial({color: 0xffffff}),
    black: new THREE.MeshStandardMaterial({color: 0x151515}),
    red: new THREE.MeshStandardMaterial({color: 0xd52c24}),
    glass: new THREE.MeshStandardMaterial({color: 0x193c52, roughness: 0.3}),
    tire: new THREE.MeshStandardMaterial({color: 0x171717})
  };

  // GROUND
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(500, 500),
    materials.grass
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.12;
  scene.add(ground);

  // ROAD CURVE
  function roadX(z) {
    return Math.sin(z * 0.012) * 11 +
           Math.sin(z * 0.027) * 3;
  }

  const roadPoints = [];

  for (let z = 0; z <= 700; z += 3) {
    roadPoints.push(new THREE.Vector3(roadX(z), 0, -z));
  }

  const roadCurve = new THREE.CatmullRomCurve3(roadPoints);
  const roadGeometry = new THREE.BufferGeometry();
  const vertices = [];
  const indices = [];

  const segments = 700;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const point = roadCurve.getPoint(t);
    const tangent = roadCurve.getTangent(t);
    const side = new THREE.Vector3(-tangent.z, 0, tangent.x);

    vertices.push(
      point.x - side.x * 5, 0, point.z - side.z * 5,
      point.x + side.x * 5, 0, point.z + side.z * 5
    );

    if (i < segments) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }

  roadGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(vertices, 3)
  );
  roadGeometry.setIndex(indices);
  roadGeometry.computeVertexNormals();

  const road = new THREE.Mesh(roadGeometry, materials.road);
  road.position.y = 0.02;
  scene.add(road);

  // ROAD EDGE LINES
  for (const side of [-1, 1]) {
    const points = [];

    for (let z = 0; z <= 700; z += 3) {
      const t = z / 700;
      const point = roadCurve.getPoint(t);
      const tangent = roadCurve.getTangent(t);
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x);

      points.push(new THREE.Vector3(
        point.x + normal.x * 4.7 * side,
        0.06,
        point.z + normal.z * 4.7 * side
      ));
    }

    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({color: 0xe8e1cf})
    );

    scene.add(line);
  }

  // TREES
  function makeTree(x, z, scale) {
    const group = new THREE.Group();

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.25, 2.5, 5),
      new THREE.MeshStandardMaterial({color: 0x69452b})
    );
    trunk.position.y = 1.25;
    group.add(trunk);

    for (let i = 0; i < 3; i++) {
      const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(1.5 - i * 0.2, 3, 5),
        new THREE.MeshStandardMaterial({
          color: i % 2 ? 0x285b32 : 0x36713b
        })
      );

      leaves.position.y = 2.7 + i * 1.25;
      group.add(leaves);
    }

    group.position.set(x, 0, z);
    group.scale.setScalar(scale);
    scene.add(group);
  }

  for (let z = 8; z < 700; z += 9) {
    const center = roadX(z);

    makeTree(center - 11 - Math.random() * 12, -z, 0.8 + Math.random());
    makeTree(center + 11 + Math.random() * 12, -z, 0.8 + Math.random());
  }

  // CAR
  const car = new THREE.Group();
  scene.add(car);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.55, 3.7),
    materials.red
  );
  body.position.y = 0.75;
  body.castShadow = true;
  car.add(body);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.75, 1.8),
    materials.glass
  );
  cabin.position.set(0, 1.32, -0.25);
  car.add(cabin);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.12, 1.85),
    materials.red
  );
  roof.position.set(0, 1.73, -0.25);
  car.add(roof);

  const spoiler = new THREE.Mesh(
    new THREE.BoxGeometry(2, 0.12, 0.3),
    materials.black
  );
  spoiler.position.set(0, 1.25, -1.75);
  car.add(spoiler);

  // WHEELS
  const wheels = [];

  for (const x of [-1, 1]) {
    for (const z of [-1.2, 1.2]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 0.3, 12),
        materials.tire
      );

      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.45, z);
      wheel.castShadow = true;
      car.add(wheel);
      wheels.push(wheel);
    }
  }

  // LIGHTS
  for (const x of [-0.65, 0.65]) {
    const light = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.18, 0.08),
      materials.white
    );
    light.position.set(x, 0.83, 1.87);
    car.add(light);
  }

  // GAME STATE
  let distance = 0;
  let speed = 0;
  let steering = 0;
  let running = false;
  let elapsed = 0;
  let lastTime = 0;

  const keys = {};

  const timerElement = document.getElementById("timer");
  const speedElement = document.getElementById("speed");
  const message = document.getElementById("message");
  const startButton = document.getElementById("start");

  const controls = {
    left: false,
    right: false,
    accelerate: false,
    brake: false
  };

  // TOUCH CONTROLS
  function bindButton(id, key) {
    const button = document.getElementById(id);

    button.addEventListener("pointerdown", e => {
      e.preventDefault();
      controls[key] = true;
      button.setPointerCapture(e.pointerId);
    });

    const release = e => {
      e.preventDefault();
      controls[key] = false;
    };

    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", () => {
      controls[key] = false;
    });
  }

  bindButton("left", "left");
  bindButton("right", "right");
  bindButton("accelerate", "accelerate");
  bindButton("brake", "brake");

  // KEYBOARD
  window.addEventListener("keydown", e => {
    keys[e.key.toLowerCase()] = true;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
      e.preventDefault();
    }
  });

  window.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
  });

  // CAMERA TARGET
  const cameraPosition = new THREE.Vector3();
  const cameraTarget = new THREE.Vector3();

  function updateCamera() {
    cameraPosition.set(
      car.position.x,
      3.5,
      car.position.z + 9
    );

    cameraTarget.set(
      car.position.x,
      0.8,
      car.position.z - 5
    );

    camera.position.copy(cameraPosition);
    camera.lookAt(cameraTarget);
  }

  // START
  function startRace() {
    distance = 0;
    speed = 0;
    steering = 0;
    elapsed = 0;
    running = true;

    car.position.set(roadX(0), 0, 0);
    car.rotation.set(0, 0, 0);

    timerElement.textContent = "00:00.000";
    speedElement.textContent = "0 km/h";

    message.style.display = "none";

    updateCamera();
  }

  startButton.addEventListener("click", startRace);

  function finishRace() {
    running = false;
    message.style.display = "flex";
    message.querySelector("h1").textContent = "FINISH!";
    message.querySelector("p").textContent =
      "TIME: " + timerElement.textContent;
    startButton.textContent = "RESTART";
  }

  // UPDATE
  function update(dt) {
    if (!running) return;

    elapsed += dt;

    const gas = controls.accelerate || keys.w || keys.arrowup;
    const brake = controls.brake || keys.s || keys.arrowdown;
    const left = controls.left || keys.a || keys.arrowleft;
    const right = controls.right || keys.d || keys.arrowright;

    if (gas) speed += 20 * dt;
    else speed -= 5 * dt;

    if (brake) speed -= 35 * dt;

    speed = THREE.MathUtils.clamp(speed, 0, 48);

    const steerInput = (right ? 1 : 0) - (left ? 1 : 0);
    steering += (steerInput - steering) * Math.min(1, dt * 5);

    const currentZ = -distance;

    car.position.x += steering * speed * 0.055 * dt * 8;
    car.position.z = currentZ;

    const roadDirection = Math.atan2(
      roadX(distance + 1) - roadX(distance - 1), -2
    );

    car.rotation.y = -roadDirection - steering * 0.35;
    car.rotation.z = -steering * 0.12 * Math.min(speed / 20, 1);

    distance += speed * dt * 0.65;

    for (const wheel of wheels) {
      wheel.rotation.x += speed * dt * 0.15;
    }

    updateCamera();

    speedElement.textContent = Math.round(speed * 4) + " km/h";

    const minutes = Math.floor(elapsed / 60);
    const seconds = Math.floor(elapsed % 60);
    const milliseconds = Math.floor((elapsed % 1) * 1000);

    timerElement.textContent =
      String(minutes).padStart(2, "0") + ":" +
      String(seconds).padStart(2, "0") + "." +
      String(milliseconds).padStart(3, "0");

    if (distance >= 700) {
      finishRace();
    }
  }

  // ANIMATION
  function animate(time) {
    requestAnimationFrame(animate);

    const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
    lastTime = time;

    update(dt);
    renderer.render(scene, camera);
  }

  // INITIAL CAMERA - FIXED
  car.position.set(roadX(0), 0, 0);

  camera.position.set(0, 3.5, 9);
  camera.lookAt(0, 0.8, -5);

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  animate(0);
})();


// ======================================
// RALLY Ver.0.5
// MANUAL STEERING + DRIFT + OFF-ROAD PHYSICS
// ======================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 80, 260);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

document.getElementById("game").prepend(renderer.domElement);

// ======================================
// LIGHTING
// ======================================

scene.add(new THREE.HemisphereLight(0xffffff, 0x526344, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(-30, 60, 30);
sun.castShadow = true;
scene.add(sun);

// ======================================
// MATERIALS
// ======================================

const materials = {
  grass: new THREE.MeshStandardMaterial({ color: 0x477c3b }),
  road: new THREE.MeshStandardMaterial({ color: 0x343638 }),
  white: new THREE.MeshStandardMaterial({ color: 0xffffff }),
  black: new THREE.MeshStandardMaterial({ color: 0x151515 }),
  red: new THREE.MeshStandardMaterial({ color: 0xc51f27 }),
  darkRed: new THREE.MeshStandardMaterial({ color: 0x80151b }),
  glass: new THREE.MeshStandardMaterial({
    color: 0x172c3d,
    roughness: 0.2,
    metalness: 0.3
  }),
  tire: new THREE.MeshStandardMaterial({ color: 0x101010 }),
  metal: new THREE.MeshStandardMaterial({
    color: 0xaaaaaa,
    metalness: 0.7,
    roughness: 0.3
  }),
  yellow: new THREE.MeshStandardMaterial({
    color: 0xffd21c,
    emissive: 0x332000
  })
};

// ======================================
// GROUND
// ======================================

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(1000, 1500),
  materials.grass
);

ground.rotation.x = -Math.PI / 2;
ground.position.set(0, -0.15, -350);
ground.receiveShadow = true;
scene.add(ground);

// ======================================
// ROAD
// ======================================

function roadX(z) {
  return Math.sin(z * 0.012) * 11 +
         Math.sin(z * 0.027) * 3;
}

const roadPoints = [];

for (let z = 20; z >= -750; z -= 5) {
  roadPoints.push(
    new THREE.Vector3(roadX(z), 0, z)
  );
}

const roadCurve = new THREE.CatmullRomCurve3(roadPoints);

const road = new THREE.Mesh(
  new THREE.TubeGeometry(roadCurve, 500, 5, 8, false),
  materials.road
);

road.scale.y = 0.025;
road.position.y = 0.02;
road.receiveShadow = true;
scene.add(road);

// Road edges
for (const side of [-1, 1]) {
  const points = [];

  for (let z = 20; z >= -750; z -= 5) {
    points.push(
      new THREE.Vector3(
        roadX(z) + side * 4.7,
        0.08,
        z
      )
    );
  }

  const line = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(points),
      300,
      0.09,
      5,
      false
    ),
    materials.white
  );

  scene.add(line);
}

// Road markers
for (let z = 10; z > -750; z -= 12) {
  const marker = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.025, 4),
    materials.white
  );

  marker.position.set(roadX(z), 0.09, z);
  scene.add(marker);
}

// ======================================
// TREES
// ======================================

function createTree(x, z, scale = 1) {
  const tree = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 2, 6),
    new THREE.MeshStandardMaterial({ color: 0x654321 })
  );

  trunk.position.y = 1;
  tree.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.ConeGeometry(1.3, 3.5, 7),
    new THREE.MeshStandardMaterial({ color: 0x174b28 })
  );

  leaves.position.y = 3.3;
  tree.add(leaves);

  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);

  tree.traverse(obj => {
    if (obj.isMesh) obj.castShadow = true;
  });

  scene.add(tree);
}

for (let z = 15; z > -750; z -= 9) {
  const center = roadX(z);

  createTree(
    center - 11 - Math.random() * 8,
    z,
    0.8 + Math.random() * 0.7
  );

  createTree(
    center + 11 + Math.random() * 8,
    z,
    0.8 + Math.random() * 0.7
  );
}

// ======================================
// CAR
// ======================================

const car = new THREE.Group();
scene.add(car);

const bodyGroup = new THREE.Group();
car.add(bodyGroup);

function addBox(parent, w, h, d, material, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);

  return mesh;
}

// Body
addBox(bodyGroup, 2.05, 0.65, 4.1, materials.red, 0, 0.8, 0);
addBox(bodyGroup, 1.95, 0.18, 1.2, materials.red, 0, 1.18, -1.35);
addBox(bodyGroup, 1.95, 0.25, 1.0, materials.red, 0, 1.12, 1.5);

// Cabin
const cabin = new THREE.Mesh(
  new THREE.BoxGeometry(1.55, 0.8, 1.85),
  materials.glass
);

cabin.position.set(0, 1.48, 0.05);
cabin.castShadow = true;
bodyGroup.add(cabin);

// Roof
addBox(bodyGroup, 1.6, 0.16, 1.75, materials.red, 0, 1.92, 0.05);

// Side details
for (const side of [-1, 1]) {
  addBox(bodyGroup, 0.12, 0.65, 1.85, materials.red, side * 0.83, 1.48, 0.05);
  addBox(bodyGroup, 0.28, 0.16, 0.22, materials.black, side * 1.12, 1.35, -0.65);
  addBox(bodyGroup, 0.035, 0.13, 1.2, materials.white, side * 1.04, 0.9, 0.35);
}

// Front grille and bumpers
addBox(bodyGroup, 0.9, 0.28, 0.08, materials.black, 0, 0.78, -2.09);
addBox(bodyGroup, 2.2, 0.22, 0.25, materials.black, 0, 0.48, -2.12);
addBox(bodyGroup, 2.1, 0.2, 0.25, materials.black, 0, 0.48, 2.12);

// Front lights
for (const side of [-1, 1]) {
  const light = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.22, 0.1),
    materials.yellow
  );

  light.position.set(side * 0.72, 1.02, -2.1);
  bodyGroup.add(light);
}

// Rear lights
for (const side of [-1, 1]) {
  addBox(bodyGroup, 0.42, 0.2, 0.08, materials.darkRed, side * 0.72, 1.0, 2.08);
}

// Spoiler
addBox(bodyGroup, 2.15, 0.12, 0.35, materials.black, 0, 1.65, 1.9);

for (const side of [-1, 1]) {
  addBox(bodyGroup, 0.12, 0.42, 0.12, materials.metal, side * 0.8, 1.43, 1.9);
}

// Rally number panels
addBox(bodyGroup, 0.06, 0.45, 0.65, materials.white, 1.055, 0.95, 0.3);
addBox(bodyGroup, 0.06, 0.45, 0.65, materials.white, -1.055, 0.95, 0.3);

// ======================================
// INDEPENDENT WHEELS
// ======================================

const wheels = [];
const frontWheels = [];
const rearWheels = [];

function createWheel(side, z, isFront) {
  const pivot = new THREE.Group();

  pivot.position.set(side * 1.02, 0.48, z);
  car.add(pivot);

  const tire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.43, 0.43, 0.28, 16),
    materials.tire
  );

  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  pivot.add(tire);

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.3, 12),
    materials.metal
  );

  rim.rotation.z = Math.PI / 2;
  pivot.add(rim);

  wheels.push({
    pivot,
    tire,
    rim,
    isFront
  });

  if (isFront) {
    frontWheels.push(pivot);
  } else {
    rearWheels.push(pivot);
  }
}

for (const side of [-1, 1]) {
  createWheel(side, -1.35, true);
  createWheel(side, 1.35, false);
}

// ======================================
// GAME STATE
// ======================================

let speed = 0;
let running = false;
let elapsed = 0;
let lastTime = 0;
let distance = 0;

let steeringAngle = 0;
let carYaw = 0;
let driftVelocity = 0;
let driftAmount = 0;
let suspensionOffset = 0;
let suspensionVelocity = 0;
let bodyPitch = 0;
let bodyRoll = 0;
let rearSlipAngle = 0;

let outsideWheels = 0;

const maxSpeed = 55;
const acceleration = 23;
const braking = 45;
const wheelBase = 2.7;

let keys = {};

let touch = {
  left: false,
  right: false,
  gas: false,
  brake: false,
  drift: false
};

car.position.set(roadX(0), 0, 0);

// ======================================
// DRIFT BUTTON
// ======================================

const pedals = document.querySelector(".pedals");
const driftButton = document.createElement("button");

driftButton.id = "drift";
driftButton.textContent = "DRIFT";
driftButton.style.width = "72px";
driftButton.style.height = "65px";
driftButton.style.background = "rgba(40,90,180,.9)";
driftButton.style.fontSize = "13px";
driftButton.style.border = "2px solid white";
driftButton.style.borderRadius = "10px";
driftButton.style.color = "white";
driftButton.style.fontWeight = "bold";
driftButton.style.touchAction = "none";

if (pedals) {
  pedals.insertBefore(driftButton, pedals.firstChild);
}

// ======================================
// UI
// ======================================

const startButton = document.getElementById("start");
const message = document.getElementById("message");
const timerElement = document.getElementById("timer");
const speedElement = document.getElementById("speed");

function formatTime(time) {
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  const milliseconds = Math.floor((time % 1) * 1000);

  return (
    String(minutes).padStart(2, "0") + ":" +
    String(seconds).padStart(2, "0") + "." +
    String(milliseconds).padStart(3, "0")
  );
}

// ======================================
// START GAME
// ======================================

function startGame() {
  speed = 0;
  distance = 0;
  elapsed = 0;

  steeringAngle = 0;
  carYaw = 0;
  driftVelocity = 0;
  driftAmount = 0;
  suspensionOffset = 0;
  suspensionVelocity = 0;
  bodyPitch = 0;
  bodyRoll = 0;
  rearSlipAngle = 0;
  outsideWheels = 0;

  bodyGroup.position.set(0, 0, 0);
  bodyGroup.rotation.set(0, 0, 0);

  car.position.set(roadX(0), 0, 0);
  car.rotation.set(0, 0, 0);

  wheels.forEach(wheel => {
    wheel.pivot.rotation.set(0, 0, 0);
    wheel.pivot.position.y = 0.48;

    wheel.tire.rotation.x = 0;
    wheel.rim.rotation.x = 0;
  });

  running = true;

  message.style.display = "none";
  lastTime = performance.now();
}

startButton.addEventListener("click", startGame);

// ======================================
// TOUCH CONTROLS
// ======================================

function bindTouch(button, key) {
  if (!button) return;

  button.addEventListener("pointerdown", e => {
    e.preventDefault();
    touch[key] = true;

    if (button.setPointerCapture) {
      button.setPointerCapture(e.pointerId);
    }
  });

  const release = e => {
    e.preventDefault();
    touch[key] = false;
  };

  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);

  button.addEventListener("lostpointercapture", () => {
    touch[key] = false;
  });
}

bindTouch(document.getElementById("left"), "left");
bindTouch(document.getElementById("right"), "right");
bindTouch(document.getElementById("accelerate"), "gas");
bindTouch(document.getElementById("brake"), "brake");
bindTouch(driftButton, "drift");

// ======================================
// KEYBOARD
// ======================================

window.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;

  if (e.code === "Space") {
    e.preventDefault();
    keys["space"] = true;
  }
});

window.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;

  if (e.code === "Space") {
    keys["space"] = false;
  }
});

window.addEventListener("blur", () => {
  keys = {};

  touch = {
    left: false,
    right: false,
    gas: false,
    brake: false,
    drift: false
  };
});

// ======================================
// CAMERA
// ======================================

function updateCamera(delta) {
  const desiredPosition = new THREE.Vector3(
    car.position.x,
    3.8,
    car.position.z + 9
  );

  camera.position.lerp(
    desiredPosition,
    Math.min(delta * 5, 1)
  );

  const lookTarget = new THREE.Vector3(
    car.position.x,
    0.9,
    car.position.z - 7
  );

  camera.lookAt(lookTarget);
}

// ======================================
// OFF-ROAD DETECTION
// ======================================

function checkOffRoad() {
  car.updateMatrixWorld(true);

  let count = 0;

  wheels.forEach(wheel => {
    const worldPosition =
      wheel.pivot.getWorldPosition(new THREE.Vector3());

    const center = roadX(worldPosition.z);

    const distanceFromCenter =
      Math.abs(worldPosition.x - center);

    if (distanceFromCenter > 4.7) {
      count++;
    }
  });

  outsideWheels = count;

  return count;
}

// ======================================
// VEHICLE PHYSICS
// ======================================

function updateGame(delta) {
  if (!running) return;

  const gas =
    touch.gas ||
    keys["w"] ||
    keys["arrowup"];

  const brake =
    touch.brake ||
    keys["s"] ||
    keys["arrowdown"];

  const left =
    touch.left ||
    keys["a"] ||
    keys["arrowleft"];

  const right =
    touch.right ||
    keys["d"] ||
    keys["arrowright"];

  const drifting =
    touch.drift ||
    keys["space"];

  const steeringInput =
    (right ? 1 : 0) - (left ? 1 : 0);

  // ==================================
  // ACCELERATION
  // ==================================

  if (gas) {
    speed += acceleration * delta;
  } else {
    speed -= 7 * delta;
  }

  if (brake) {
    speed -= braking * delta;
  }

  speed = THREE.MathUtils.clamp(
    speed,
    0,
    maxSpeed
  );

  const speedFactor = speed / maxSpeed;

  // ==================================
  // FRONT WHEEL STEERING
  // ==================================

  const maxSteering =
    THREE.MathUtils.lerp(0.48, 0.30, speedFactor);

  const targetSteering =
    steeringInput * maxSteering;

  steeringAngle +=
    (targetSteering - steeringAngle) *
    Math.min(delta * 7, 1);

  frontWheels.forEach(wheel => {
    wheel.rotation.y = steeringAngle;
  });

  // ==================================
  // MANUAL CAR DIRECTION
  // ==================================

  const turnRate =
  (speed / (speed + 18)) *
  2.2 *
  Math.tan(steeringAngle);

carYaw -= turnRate * delta;
  carYaw -= turnRate * delta;

  car.rotation.y = carYaw;

  // ==================================
  // DRIFT PHYSICS
  // ==================================

  const driftTarget =
    drifting && speed > 5 ? 1 : 0;

  driftAmount +=
    (driftTarget - driftAmount) *
    Math.min(
      delta * (driftTarget ? 3.8 : 2.4),
      1
    );

  const driftSteerPower =
  5 + speedFactor * 3;

const lateralForce = THREE.MathUtils.lerp(
  0.3,
  driftSteerPower,
  driftAmount
);

driftVelocity +=
  steeringInput * lateralForce * delta;

  driftVelocity +=
    steeringInput * lateralForce * delta;

  const grip =
  THREE.MathUtils.lerp(0.5, 0.04, driftAmount);

  driftVelocity *=
    Math.max(0, 1 - grip * delta);

  driftVelocity = THREE.MathUtils.clamp(
    driftVelocity,
    -10,
    10
  );

  const slipTarget = THREE.MathUtils.clamp(
    -driftVelocity * 0.035,
    -0.22,
    0.22
  );

  rearSlipAngle +=
    (slipTarget * driftAmount - rearSlipAngle) *
    Math.min(delta * 5, 1);

  rearWheels.forEach(wheel => {
    wheel.rotation.y = rearSlipAngle;
  });

  // ==================================
  // POSITION
  // ==================================

  const movement = speed * delta * 1.5;

  const lateralMovement =
    driftVelocity * delta * driftAmount;

  car.position.x +=
    -Math.sin(carYaw) * movement +
    Math.cos(carYaw) * lateralMovement;

  car.position.z +=
    -Math.cos(carYaw) * movement -
    Math.sin(carYaw) * lateralMovement;

  distance += movement;

  // ==================================
  // OFF-ROAD SPEED
  // ==================================

  checkOffRoad();

  let roadSpeedLimit = maxSpeed;

  if (outsideWheels >= 4) {
    roadSpeedLimit = maxSpeed * 0.25;
  } else if (outsideWheels >= 3) {
    roadSpeedLimit = maxSpeed * 0.55;
  }

  speed = Math.min(speed, roadSpeedLimit);

  // ==================================
  // SUSPENSION
  // ==================================

  const roadBump =
    Math.sin(distance * 0.095) * 0.025 +
    Math.sin(distance * 0.21) * 0.012;

  const suspensionTarget =
    roadBump * speedFactor;

  suspensionVelocity +=
    (suspensionTarget - suspensionOffset) *
    34 * delta;

  suspensionVelocity *=
    Math.max(0, 1 - 10 * delta);

  suspensionOffset +=
    suspensionVelocity * delta;

  // ==================================
  // BODY MOVEMENT
  // ==================================

  const targetRoll =
    -steeringInput * 0.075 -
    driftVelocity * 0.010;

  bodyRoll +=
    (targetRoll - bodyRoll) *
    Math.min(delta * 5, 1);

  const targetPitch =
    (brake ? 0.055 : 0) -
    (gas ? 0.025 : 0) +
    Math.sin(distance * 0.095) *
    0.008 * speedFactor;

  bodyPitch +=
    (targetPitch - bodyPitch) *
    Math.min(delta * 4, 1);

  bodyGroup.position.y = suspensionOffset;
  bodyGroup.rotation.x = bodyPitch;
  bodyGroup.rotation.z = bodyRoll;

  // ==================================
  // WHEEL MOVEMENT
  // ==================================

  wheels.forEach((wheel, index) => {
    wheel.pivot.position.y =
      0.48 +
      suspensionOffset * 0.35 +
      Math.sin(distance * 0.095 + index * 1.7) *
      0.018 * speedFactor;

    wheel.tire.rotation.x -= movement * 1.5;
    wheel.rim.rotation.x -= movement * 1.5;
  });

  // ==================================
  // TIMER AND SPEED
  // ==================================

  elapsed += delta;

  timerElement.textContent =
    formatTime(elapsed);

  speedElement.textContent =
    Math.round(speed * 3.6) + " km/h";

  if (distance >= 750) {
    finishGame();
  }
}

// ======================================
// FINISH
// ======================================

function finishGame() {
  running = false;
  speed = 0;

  message.style.display = "flex";

  message.innerHTML = `
    <h1>FINISH!</h1>
    <p>YOUR TIME: ${formatTime(elapsed)}</p>
    <button id="start">RETRY</button>
  `;

  document.getElementById("start").addEventListener(
    "click",
    startGame
  );
}

// ======================================
// ANIMATION
// ======================================

function animate(now) {
  requestAnimationFrame(animate);

  const delta = Math.min(
    (now - (lastTime || now)) / 1000,
    0.05
  );

  lastTime = now;

  updateGame(delta);
  updateCamera(delta);

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);

// ======================================
// RESIZE
// ======================================

window.addEventListener("resize", () => {
  camera.aspect =
    window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );
});

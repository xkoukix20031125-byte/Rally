
// ======================================
// RALLY Ver.1.1
// CAR SELECT + CAR PERFORMANCE
// POWERFUL DRIFT + ROAD ALIGNED RECOVERY
// ======================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 80, 300);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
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
// COURSE DATA
// ======================================

const courses = {
  forest: {
    name: "FOREST",
    description: "A winding road surrounded by a deep green forest.",
    background: 0x87ceeb,
    fog: 0x87ceeb,
    fogNear: 80,
    fogFar: 300,
    ground: 0x477c3b,
    road: 0x343638,
    curve: z =>
      Math.sin(z * 0.012) * 11 +
      Math.sin(z * 0.027) * 3
  },

  mountain: {
    name: "MOUNTAIN",
    description: "A challenging mountain road with rocky scenery.",
    background: 0x9ba9b6,
    fog: 0x9ba9b6,
    fogNear: 65,
    fogFar: 270,
    ground: 0x77796d,
    road: 0x414247,
    curve: z =>
      Math.sin(z * 0.009) * 15 +
      Math.sin(z * 0.023) * 5 +
      Math.sin(z * 0.041) * 2
  },

  desert: {
    name: "DESERT",
    description: "A long sandy road through a hot desert.",
    background: 0xe9b66f,
    fog: 0xe9b66f,
    fogNear: 100,
    fogFar: 340,
    ground: 0xc9a05b,
    road: 0x51453b,
    curve: z =>
      Math.sin(z * 0.007) * 13 +
      Math.sin(z * 0.016) * 5
  }
};

// ======================================
// ROUTE DATA
// ======================================

const routeData = {
  forest: [
    {
      id: "route1",
      name: "GREEN LINE",
      difficulty: "EASY",
      description: "A gentle forest road with wide turns.",
      amp: 3,
      freq: 1.5,
      phase: 0,
      secondary: 1
    },
    {
      id: "route2",
      name: "SNAKE ROAD",
      difficulty: "NORMAL",
      description: "A winding road with continuous corners.",
      amp: 11,
      freq: 3.5,
      phase: 0.5,
      secondary: 3
    },
    {
      id: "route3",
      name: "FOREST TWIST",
      difficulty: "HARD",
      description: "Sharp turns and tricky direction changes.",
      amp: 16,
      freq: 5,
      phase: 1.2,
      secondary: 4
    },
    {
      id: "route4",
      name: "RIVER SIDE",
      difficulty: "NORMAL",
      description: "Fast straights mixed with sweeping turns.",
      amp: 8,
      freq: 2.2,
      phase: 2.5,
      secondary: 2
    },
    {
      id: "route5",
      name: "WILD TRACK",
      difficulty: "EXPERT",
      description: "A challenging route with tight curves.",
      amp: 19,
      freq: 6,
      phase: 2,
      secondary: 5
    }
  ],

  mountain: [
    {
      id: "route1",
      name: "HILL CLIMB",
      difficulty: "EASY",
      description: "A relatively gentle mountain road.",
      amp: 5,
      freq: 1.5,
      phase: 0,
      secondary: 2
    },
    {
      id: "route2",
      name: "ROCKY SNAKE",
      difficulty: "NORMAL",
      description: "A winding road through rocky hills.",
      amp: 14,
      freq: 3.5,
      phase: 1,
      secondary: 4
    },
    {
      id: "route3",
      name: "CLIFF EDGE",
      difficulty: "HARD",
      description: "Tight corners and rapid direction changes.",
      amp: 19,
      freq: 5.5,
      phase: 2,
      secondary: 5
    },
    {
      id: "route4",
      name: "HIGHWAY",
      difficulty: "NORMAL",
      description: "Longer straights and fast sweeping bends.",
      amp: 9,
      freq: 2,
      phase: 0.8,
      secondary: 2
    },
    {
      id: "route5",
      name: "MOUNTAIN KING",
      difficulty: "EXPERT",
      description: "A demanding road with many sharp turns.",
      amp: 22,
      freq: 6,
      phase: 2.8,
      secondary: 6
    }
  ],

  desert: [
    {
      id: "route1",
      name: "SAND ROAD",
      difficulty: "EASY",
      description: "A wide desert road with gentle corners.",
      amp: 4,
      freq: 1.5,
      phase: 0,
      secondary: 1
    },
    {
      id: "route2",
      name: "DUNE SNAKE",
      difficulty: "NORMAL",
      description: "A winding route through the dunes.",
      amp: 12,
      freq: 3.2,
      phase: 0.8,
      secondary: 3
    },
    {
      id: "route3",
      name: "SAND STORM",
      difficulty: "HARD",
      description: "A twisting road with sudden turns.",
      amp: 18,
      freq: 5,
      phase: 1.5,
      secondary: 5
    },
    {
      id: "route4",
      name: "DESERT HIGHWAY",
      difficulty: "NORMAL",
      description: "Fast sections and long sweeping curves.",
      amp: 8,
      freq: 2,
      phase: 2.5,
      secondary: 2
    },
    {
      id: "route5",
      name: "LOST DESERT",
      difficulty: "EXPERT",
      description: "A difficult road through twisting sand roads.",
      amp: 21,
      freq: 6,
      phase: 0.4,
      secondary: 6
    }
  ]
};

let selectedCourse = "forest";
let selectedRoute = "route1";

// ======================================
// CAR SELECT DATA
// ======================================

let selectedCar = "rally";

const carTypes = {
  sport: {
    name: "SPORT",
    description: "High acceleration and top speed.",
    color: 0x2479d0,
    maxSpeed: 62,
    acceleration: 30,
    braking: 48,
    reverseMaxSpeed: 20,
    grip: 0.85,
    steering: 1.08,
    bodyScale: [1.04, 0.88, 1.08],
    wheelScale: 0.92,
    wheelHeight: 0.48
  },

  rally: {
    name: "RALLY",
    description: "Balanced performance for every course.",
    color: 0xc51f27,
    maxSpeed: 55,
    acceleration: 23,
    braking: 45,
    reverseMaxSpeed: 18,
    grip: 1.0,
    steering: 1.0,
    bodyScale: [1, 1, 1],
    wheelScale: 1,
    wheelHeight: 0.48
  },

  offroad: {
    name: "OFFROAD",
    description: "Stable handling and powerful tires.",
    color: 0xd2a33c,
    maxSpeed: 52,
    acceleration: 21,
    braking: 48,
    reverseMaxSpeed: 18,
    grip: 1.3,
    steering: 0.92,
    bodyScale: [1.02, 1.08, 1],
    wheelScale: 1.18,
    wheelHeight: 0.58
  }
};

function getCarStats() {
  return carTypes[selectedCar] || carTypes.rally;
}

// ======================================
// ROAD POSITION
// ======================================

function getSelectedRouteData() {
  return routeData[selectedCourse].find(
    route => route.id === selectedRoute
  ) || routeData[selectedCourse][0];
}

function roadX(z) {
  const base = courses[selectedCourse].curve(z);
  const route = getSelectedRouteData();

  const progress = -z / 750;

  const mainCurve =
    Math.sin(progress * Math.PI * 2 * route.freq + route.phase)
    * route.amp;

  const smallCurve =
    Math.sin(progress * Math.PI * 2 * route.freq * 2.1)
    * route.secondary;

  const longCurve =
    Math.sin(progress * Math.PI * 2 * 0.8 + route.phase)
    * route.amp * 0.25;

  return base + mainCurve + smallCurve + longCurve;
}

function getRoadSlope(z) {
  const step = 0.5;

  return (
    roadX(z + step) - roadX(z - step)
  ) / (step * 2);
}

function getRoadYaw(z) {
  return Math.atan(getRoadSlope(z));
}

// ======================================
// COURSE WORLD
// ======================================

const courseGroup = new THREE.Group();
scene.add(courseGroup);

function clearCourse() {
  while (courseGroup.children.length > 0) {
    const object = courseGroup.children[0];
    courseGroup.remove(object);

    object.traverse(child => {
      if (child.geometry) child.geometry.dispose();
    });
  }
}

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

  courseGroup.add(tree);
}

function createRock(x, z, scale = 1) {
  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1, 0),
    new THREE.MeshStandardMaterial({
      color: 0x77736b,
      roughness: 1
    })
  );

  rock.position.set(x, scale * 0.5, z);
  rock.scale.set(scale * 1.4, scale, scale * 1.1);

  rock.rotation.set(
    Math.random(),
    Math.random(),
    Math.random()
  );

  rock.castShadow = true;
  courseGroup.add(rock);
}

function createCactus(x, z, scale = 1) {
  const cactus = new THREE.Group();

  const green = new THREE.MeshStandardMaterial({
    color: 0x28753c
  });

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.28, 2.8, 8),
    green
  );

  stem.position.y = 1.4;
  cactus.add(stem);

  const arm1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.16, 1.1, 8),
    green
  );

  arm1.position.set(0.4, 1.5, 0);
  arm1.rotation.z = -0.9;
  cactus.add(arm1);

  const arm2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.16, 0.9, 8),
    green
  );

  arm2.position.set(-0.35, 1.8, 0);
  arm2.rotation.z = 0.9;
  cactus.add(arm2);

  cactus.position.set(x, 0, z);
  cactus.scale.setScalar(scale);

  cactus.traverse(obj => {
    if (obj.isMesh) obj.castShadow = true;
  });

  courseGroup.add(cactus);
}

// ======================================
// BUILD COURSE
// ======================================

function buildCourse(courseId) {
  selectedCourse = courseId;

  const config = courses[courseId];

  clearCourse();

  scene.background = new THREE.Color(config.background);
  scene.fog = new THREE.Fog(
    config.fog,
    config.fogNear,
    config.fogFar
  );

  materials.road.color.setHex(config.road);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1000, 1500),
    new THREE.MeshStandardMaterial({
      color: config.ground
    })
  );

  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.15, -350);
  ground.receiveShadow = true;
  courseGroup.add(ground);

  // Main road
  const roadPoints = [];

  for (let z = 20; z >= -750; z -= 3) {
    roadPoints.push(
      new THREE.Vector3(roadX(z), 0, z)
    );
  }

  const roadCurve = new THREE.CatmullRomCurve3(roadPoints);

  const road = new THREE.Mesh(
    new THREE.TubeGeometry(roadCurve, 700, 6.5, 8, false),
    materials.road
  );

  road.scale.y = 0.025;
  road.position.y = 0.02;
  road.receiveShadow = true;
  courseGroup.add(road);

  // Road edges
  for (const side of [-1, 1]) {
    const points = [];

    for (let z = 20; z >= -750; z -= 3) {
      points.push(
        new THREE.Vector3(
          roadX(z) + side * 6.2,
          0.08,
          z
        )
      );
    }

    const line = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points),
        500,
        0.09,
        5,
        false
      ),
      materials.white
    );

    courseGroup.add(line);
  }

  // Road markers
  for (let z = 10; z > -750; z -= 12) {
    const marker = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.025, 4),
      materials.white
    );

    marker.position.set(roadX(z), 0.09, z);
    courseGroup.add(marker);
  }

  // Scenery
  for (let z = 15; z > -750; z -= 9) {
    const center = roadX(z);

    if (courseId === "forest") {
      createTree(
        center - 9.5 - Math.random() * 5,
        z,
        0.8 + Math.random() * 0.7
      );

      createTree(
        center + 9.5 + Math.random() * 5,
        z,
        0.8 + Math.random() * 0.7
      );
    }

    if (courseId === "mountain") {
      createRock(
        center - 12 - Math.random() * 12,
        z,
        1 + Math.random() * 2
      );

      createRock(
        center + 12 + Math.random() * 12,
        z,
        1 + Math.random() * 2
      );
    }

    if (courseId === "desert") {
      if (Math.random() > 0.3) {
        createCactus(
          center - 13 - Math.random() * 12,
          z,
          0.7 + Math.random() * 0.6
        );
      }

      if (Math.random() > 0.3) {
        createCactus(
          center + 13 + Math.random() * 12,
          z,
          0.7 + Math.random() * 0.6
        );
      }
    }
  }

  // Mountain peaks
  if (courseId === "mountain") {
    for (let z = 10; z > -750; z -= 35) {
      for (const side of [-1, 1]) {
        const peak = new THREE.Mesh(
          new THREE.ConeGeometry(
            10 + Math.random() * 8,
            18 + Math.random() * 18,
            5
          ),
          new THREE.MeshStandardMaterial({
            color: 0x686d70
          })
        );

        peak.position.set(
          roadX(z) + side * (30 + Math.random() * 15),
          8,
          z
        );

        peak.castShadow = true;
        courseGroup.add(peak);
      }
    }
  }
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

addBox(bodyGroup, 2.05, 0.65, 4.1, materials.red, 0, 0.8, 0);
addBox(bodyGroup, 1.95, 0.18, 1.2, materials.red, 0, 1.18, -1.35);
addBox(bodyGroup, 1.95, 0.25, 1.0, materials.red, 0, 1.12, 1.5);

const cabin = new THREE.Mesh(
  new THREE.BoxGeometry(1.55, 0.8, 1.85),
  materials.glass
);

cabin.position.set(0, 1.48, 0.05);
cabin.castShadow = true;
bodyGroup.add(cabin);

addBox(bodyGroup, 1.6, 0.16, 1.75, materials.red, 0, 1.92, 0.05);

for (const side of [-1, 1]) {
  addBox(bodyGroup, 0.12, 0.65, 1.85, materials.red, side * 0.83, 1.48, 0.05);
  addBox(bodyGroup, 0.28, 0.16, 0.22, materials.black, side * 1.12, 1.35, -0.65);
  addBox(bodyGroup, 0.035, 0.13, 1.2, materials.white, side * 1.04, 0.9, 0.35);
}

addBox(bodyGroup, 0.9, 0.28, 0.08, materials.black, 0, 0.78, -2.09);
addBox(bodyGroup, 2.2, 0.22, 0.25, materials.black, 0, 0.48, -2.12);
addBox(bodyGroup, 2.1, 0.2, 0.25, materials.black, 0, 0.48, 2.12);

for (const side of [-1, 1]) {
  const light = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.22, 0.1),
    materials.yellow
  );

  light.position.set(side * 0.72, 1.02, -2.1);
  bodyGroup.add(light);
}

for (const side of [-1, 1]) {
  addBox(bodyGroup, 0.42, 0.2, 0.08, materials.darkRed, side * 0.72, 1.0, 2.08);
}

addBox(bodyGroup, 2.15, 0.12, 0.35, materials.black, 0, 1.65, 1.9);

for (const side of [-1, 1]) {
  addBox(bodyGroup, 0.12, 0.42, 0.12, materials.metal, side * 0.8, 1.43, 1.9);
}

addBox(bodyGroup, 0.06, 0.45, 0.65, materials.white, 1.055, 0.95, 0.3);
addBox(bodyGroup, 0.06, 0.45, 0.65, materials.white, -1.055, 0.95, 0.3);

// ======================================
// WHEELS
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

  wheels.push({ pivot, tire, rim, isFront });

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
// APPLY CAR STYLE
// ======================================

function applyCarStyle() {
  const stats = getCarStats();

  materials.red.color.setHex(stats.color);

  bodyGroup.scale.set(
    stats.bodyScale[0],
    stats.bodyScale[1],
    stats.bodyScale[2]
  );

  wheels.forEach(wheel => {
    wheel.pivot.scale.setScalar(stats.wheelScale);
    wheel.pivot.position.y = stats.wheelHeight;
  });
}

// ======================================
// GAME STATE
// ======================================

let speed = 0;
let running = false;
let isWarping = false;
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

let keys = {};

let touch = {
  left: false,
  right: false,
  gas: false,
  brake: false,
  drift: false
};

car.position.set(roadX(0), 0, 0);
carYaw = getRoadYaw(0);
car.rotation.set(0, carYaw, 0);

// ======================================
// UI REFERENCES
// ======================================

const titleScreen = document.getElementById("title-screen");
const courseScreen = document.getElementById("course-screen");
const routeScreen = document.getElementById("route-screen");
const carScreen = document.getElementById("car-screen");
const countdownScreen = document.getElementById("countdown-screen");
const resultScreen = document.getElementById("result-screen");

const hud = document.getElementById("hud");
const controls = document.getElementById("controls");
const help = document.getElementById("help");

const timerElement = document.getElementById("timer");
const speedElement = document.getElementById("speed");
const countdownNumber = document.getElementById("countdown-number");

const courseInfoName = document.getElementById("course-info-name");
const courseInfoDescription = document.getElementById("course-info-description");

const routeStageName = document.getElementById("route-stage-name");
const routeList = document.getElementById("route-list");
const routeInfoName = document.getElementById("route-info-name");
const routeInfoDifficulty = document.getElementById("route-info-difficulty");
const routeInfoDescription = document.getElementById("route-info-description");

const carInfoName = document.getElementById("car-info-name");
const carInfoDescription = document.getElementById("car-info-description");

const resultTime = document.getElementById("result-time");
const resultCourse = document.getElementById("result-course");

const warpOverlay = document.getElementById("warp-overlay");

// ======================================
// SCREEN MANAGEMENT
// ======================================

function showScreen(screen) {
  [
    titleScreen,
    courseScreen,
    routeScreen,
    carScreen,
    countdownScreen,
    resultScreen
  ].forEach(item => {
    if (item) item.classList.add("hidden");
  });

  if (screen) {
    screen.classList.remove("hidden");
  }
}

function showRaceUI(show) {
  hud.classList.toggle("hidden", !show);
  controls.classList.toggle("hidden", !show);
  help.classList.toggle("hidden", !show);
}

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
// COURSE SELECTION
// ======================================

function selectCourse(courseId) {
  if (!courses[courseId]) return;

  selectedCourse = courseId;
  selectedRoute = "route1";

  document.querySelectorAll(".course-card").forEach(card => {
    card.classList.toggle(
      "selected",
      card.dataset.course === courseId
    );
  });

  const config = courses[courseId];

  courseInfoName.textContent = config.name + " COURSE";
  courseInfoDescription.textContent = config.description;
}

document.querySelectorAll(".course-card").forEach(card => {
  card.addEventListener("click", () => {
    selectCourse(card.dataset.course);
  });
});

// ======================================
// ROUTE SELECTION
// ======================================

function selectRoute(routeId) {
  const route = routeData[selectedCourse].find(
    item => item.id === routeId
  );

  if (!route) return;

  selectedRoute = routeId;

  document.querySelectorAll(".route-card").forEach(card => {
    card.classList.toggle(
      "selected",
      card.dataset.route === routeId
    );
  });

  routeInfoName.textContent = route.name;
  routeInfoDifficulty.textContent =
    "DIFFICULTY: " + route.difficulty;

  routeInfoDescription.textContent = route.description;
}

function renderRouteSelection() {
  const routes = routeData[selectedCourse];

  routeStageName.textContent = courses[selectedCourse].name;

  routeList.innerHTML = "";

  routes.forEach((route, index) => {
    const card = document.createElement("button");

    card.className = "route-card";
    card.dataset.route = route.id;

    card.innerHTML = `
      <div class="route-card-top">
        <span class="route-card-number">0${index + 1}</span>
        <span class="route-card-difficulty">${route.difficulty}</span>
      </div>
      <div class="route-card-name">${route.name}</div>
      <div class="route-card-description">${route.description}</div>
    `;

    card.addEventListener("click", () => {
      selectRoute(route.id);
    });

    routeList.appendChild(card);
  });

  selectRoute(selectedRoute);
}

// ======================================
// CAR SELECTION
// ======================================

function selectCar(carId) {
  if (!carTypes[carId]) return;

  selectedCar = carId;

  document.querySelectorAll(".car-card").forEach(card => {
    card.classList.toggle(
      "selected",
      card.dataset.car === carId
    );
  });

  const stats = getCarStats();

  carInfoName.textContent = stats.name;
  carInfoDescription.textContent = stats.description;

  applyCarStyle();
}

document.querySelectorAll(".car-card").forEach(card => {
  card.addEventListener("click", () => {
    selectCar(card.dataset.car);
  });
});

// ======================================
// MENU BUTTONS
// ======================================

document.getElementById("start").addEventListener("click", () => {
  showScreen(courseScreen);
});

document.getElementById("back-title").addEventListener("click", () => {
  showScreen(titleScreen);
});

document.getElementById("course-next").addEventListener("click", () => {
  renderRouteSelection();
  showScreen(routeScreen);
});

document.getElementById("route-back").addEventListener("click", () => {
  showScreen(courseScreen);
});

document.getElementById("ready").addEventListener("click", () => {
  selectCar(selectedCar);
  showScreen(carScreen);
});

document.getElementById("car-back").addEventListener("click", () => {
  showScreen(routeScreen);
});

document.getElementById("car-ready").addEventListener("click", () => {
  applyCarStyle();
  buildCourse(selectedCourse);
  startGame();
});

document.getElementById("retry").addEventListener("click", () => {
  applyCarStyle();
  buildCourse(selectedCourse);
  startGame();
});

document.getElementById("result-title").addEventListener("click", () => {
  running = false;
  isWarping = false;
  showRaceUI(false);
  showScreen(titleScreen);
});

// ======================================
// DRIFT BUTTON
// ======================================

const pedals = document.querySelector(".pedals");
const driftButton = document.createElement("button");

driftButton.id = "drift";
driftButton.textContent = "DRIFT";

if (pedals) {
  pedals.insertBefore(driftButton, pedals.firstChild);
}

// ======================================
// START / COUNTDOWN
// ======================================

let countdownInterval = null;

function resetCar() {
  speed = 0;
  distance = 0;
  elapsed = 0;

  steeringAngle = 0;
  carYaw = getRoadYaw(0);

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
  car.rotation.set(0, carYaw, 0);

  wheels.forEach(wheel => {
    wheel.pivot.rotation.set(0, 0, 0);
    wheel.pivot.position.y = getCarStats().wheelHeight;
    wheel.tire.rotation.x = 0;
    wheel.rim.rotation.x = 0;
  });

  timerElement.textContent = formatTime(0);
  speedElement.textContent = "0 km/h";
}

function startGame() {
  running = false;
  isWarping = false;

  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }

  warpOverlay.classList.remove("active");
  warpOverlay.classList.add("hidden");

  resetCar();

  touch = {
    left: false,
    right: false,
    gas: false,
    brake: false,
    drift: false
  };

  keys = {};

  showRaceUI(false);
  showScreen(countdownScreen);

  let count = 3;
  countdownNumber.textContent = count;

  countdownInterval = setInterval(() => {
    count--;

    if (count > 0) {
      countdownNumber.textContent = count;
    } else if (count === 0) {
      countdownNumber.textContent = "GO!";
    } else {
      clearInterval(countdownInterval);
      countdownInterval = null;

      showScreen(null);
      showRaceUI(true);

      running = true;
      lastTime = performance.now();
    }
  }, 850);
}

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
    keys.space = true;
  }
});

window.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;

  if (e.code === "Space") {
    keys.space = false;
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

    if (distanceFromCenter > 9.0) {
      count++;
    }
  });

  outsideWheels = count;
  return count;
}

// ======================================
// WARP / RECOVERY
// ======================================

function warpBackToRoad() {
  if (isWarping || !running) return;

  isWarping = true;

  touch = {
    left: false,
    right: false,
    gas: false,
    brake: false,
    drift: false
  };

  keys = {};

  warpOverlay.classList.remove("hidden");
  warpOverlay.classList.remove("active");

  void warpOverlay.offsetWidth;

  warpOverlay.classList.add("active");

  setTimeout(() => {
    const safeZ = THREE.MathUtils.clamp(
      car.position.z,
      -740,
      10
    );

    const safeX = roadX(safeZ);

    car.position.set(safeX, 0, safeZ);

    carYaw = getRoadYaw(safeZ);
    car.rotation.set(0, carYaw, 0);

    driftVelocity = 0;
    driftAmount = 0;
    rearSlipAngle = 0;
    steeringAngle = 0;

    frontWheels.forEach(wheel => {
      wheel.rotation.y = 0;
    });

    rearWheels.forEach(wheel => {
      wheel.rotation.y = 0;
    });

    bodyGroup.position.set(0, 0, 0);
    bodyGroup.rotation.set(0, 0, 0);

    speed *= 0.65;

  }, 570);

  setTimeout(() => {
    warpOverlay.classList.remove("active");
    warpOverlay.classList.add("hidden");

    isWarping = false;
  }, 1200);
}

// ======================================
// VEHICLE PHYSICS
// ======================================

function updateGame(delta) {
  if (!running || isWarping) return;

  const carStats = getCarStats();

  const maxSpeed = carStats.maxSpeed;
  const acceleration = carStats.acceleration;
  const braking = carStats.braking;
  const reverseMaxSpeed = carStats.reverseMaxSpeed;

  const gas =
    touch.gas ||
    keys.w ||
    keys.arrowup;

  const brake =
    touch.brake ||
    keys.s ||
    keys.arrowdown;

  const left =
    touch.left ||
    keys.a ||
    keys.arrowleft;

  const right =
    touch.right ||
    keys.d ||
    keys.arrowright;

  const drifting =
    touch.drift ||
    keys.space;

  const steeringInput =
    (right ? 1 : 0) - (left ? 1 : 0);

  // ======================================
  // ACCELERATION + REVERSE
  // ======================================

  if (gas) {
    if (speed < 0) {
      speed += braking * delta;
    } else {
      speed += acceleration * delta;
    }
  } else if (brake) {
    if (speed > 0) {
      speed -= braking * delta;
    } else {
      speed -= acceleration * 0.65 * delta;
    }
  } else {
    if (speed > 0) {
      speed = Math.max(0, speed - 7 * delta);
    } else {
      speed = Math.min(0, speed + 7 * delta);
    }
  }

  speed = THREE.MathUtils.clamp(
    speed,
    -reverseMaxSpeed,
    maxSpeed
  );

  const speedFactor = Math.abs(speed) / maxSpeed;

  // ======================================
  // FRONT STEERING
  // ======================================

  const maxSteering =
    THREE.MathUtils.lerp(0.48, 0.30, speedFactor) *
    carStats.steering;

  const targetSteering =
    steeringInput * maxSteering;

  steeringAngle +=
    (targetSteering - steeringAngle) *
    Math.min(delta * 7, 1);

  frontWheels.forEach(wheel => {
    wheel.rotation.y = steeringAngle;
  });

  // ======================================
  // DRIFT STEERING POWER
  // ======================================

  const direction = speed < 0 ? -1 : 1;

  const normalTurn =
    (Math.abs(speed) / (Math.abs(speed) + 18)) *
    2.2 *
    Math.tan(steeringAngle);

  const driftTurn =
    drifting && speed > 5
      ? steeringInput *
        (1.0 + speedFactor * 0.8) *
        driftAmount
      : 0;

  carYaw -=
    (normalTurn + driftTurn) * delta * direction;

  car.rotation.y = carYaw;

  // ======================================
  // DRIFT AMOUNT
  // ======================================

  const driftTarget =
    drifting && speed > 5 ? 1 : 0;

  driftAmount +=
    (driftTarget - driftAmount) *
    Math.min(delta * (driftTarget ? 3.8 : 2.4), 1);

  // ======================================
  // DRIFT LATERAL FORCE
  // ======================================

  const driftSteerPower = 9 + speedFactor * 5;

  const lateralForce = THREE.MathUtils.lerp(
    0.3,
    driftSteerPower,
    driftAmount
  );

  driftVelocity +=
    steeringInput * lateralForce * delta;

  const grip =
    THREE.MathUtils.lerp(0.5, 0.04, driftAmount) *
    carStats.grip;

  driftVelocity *=
    Math.max(0, 1 - grip * delta);

  driftVelocity = THREE.MathUtils.clamp(
    driftVelocity,
    -16,
    16
  );

  // ======================================
  // REAR SLIP
  // ======================================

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

  // ======================================
  // MOVEMENT
  // ======================================

  const movement = speed * delta * 1.5;

  const lateralMovement =
    driftVelocity * delta * driftAmount;

  car.position.x +=
    -Math.sin(carYaw) * movement +
    Math.cos(carYaw) * lateralMovement;

  car.position.z +=
    -Math.cos(carYaw) * movement -
    Math.sin(carYaw) * lateralMovement;

  distance += Math.max(0, movement);

  // ======================================
  // OFF-ROAD DETECTION
  // ======================================

  checkOffRoad();

  if (outsideWheels >= 3) {
    warpBackToRoad();
    return;
  }

  let roadSpeedLimit = maxSpeed;

  if (outsideWheels >= 2) {
    roadSpeedLimit = maxSpeed * 0.55;
  }

  if (speed > roadSpeedLimit) {
    speed = roadSpeedLimit;
  }

  // ======================================
  // SUSPENSION
  // ======================================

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

  // ======================================
  // BODY MOVEMENT
  // ======================================

  const targetRoll =
    -steeringInput * 0.075 -
    driftVelocity * 0.010;

  bodyRoll +=
    (targetRoll - bodyRoll) *
    Math.min(delta * 5, 1);

  const targetPitch =
    (brake && speed > 0 ? 0.055 : 0) -
    (gas ? 0.025 : 0) +
    Math.sin(distance * 0.095) *
    0.008 * speedFactor;

  bodyPitch +=
    (targetPitch - bodyPitch) *
    Math.min(delta * 4, 1);

  bodyGroup.position.y = suspensionOffset;
  bodyGroup.rotation.x = bodyPitch;
  bodyGroup.rotation.z = bodyRoll;

  // ======================================
  // WHEELS
  // ======================================

  wheels.forEach((wheel, index) => {
    wheel.pivot.position.y =
      getCarStats().wheelHeight +
      suspensionOffset * 0.35 +
      Math.sin(distance * 0.095 + index * 1.7) *
      0.018 * speedFactor;

    wheel.tire.rotation.x -= movement * 1.5;
    wheel.rim.rotation.x -= movement * 1.5;
  });

  // ======================================
  // TIMER + SPEED
  // ======================================

  elapsed += delta;

  timerElement.textContent = formatTime(elapsed);

  speedElement.textContent =
    Math.round(Math.abs(speed) * 3.6) +
    (speed < 0 ? " km/h REV" : " km/h");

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

  resultTime.textContent = formatTime(elapsed);

  resultCourse.textContent =
    courses[selectedCourse].name +
    " / " +
    getSelectedRouteData().name;

  showRaceUI(false);
  showScreen(resultScreen);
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

// ======================================
// INITIALIZE
// ======================================

buildCourse(selectedCourse);
selectCourse(selectedCourse);
renderRouteSelection();
selectCar(selectedCar);

showScreen(titleScreen);
showRaceUI(false);

camera.position.set(0, 3.8, 9);
camera.lookAt(0, 0.9, -7);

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

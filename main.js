import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { createAbandonedHouse } from './house.js';
import RAPIER from '@dimforge/rapier3d-compat';
import { createObjects } from './objects.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { createTrees } from './trees.js';
import { VRButton } from 'three/addons/webxr/VRButton.js';




// ==========================================
// MÚSICA AMBIENTAL
// ==========================================

const ambientMusic = new Audio(`${import.meta.env.BASE_URL}audio/ambient.mp3`);

ambientMusic.loop = true;
ambientMusic.volume = 0.25;
ambientMusic.preload = 'auto';

let musicStarted = false;

function startAmbientMusic() {

    if (musicStarted) return;

    ambientMusic.play()
        .then(() => {
            musicStarted = true;
            console.log('Música ambiental iniciada');
            updateAudioControls();
        })
        .catch(error => {
            console.warn('No se pudo iniciar la música:', error);
        });
}

// ==========================================
// SISTEMA DE EFECTOS DE SONIDO
// ==========================================

const soundEffects = {
    ghost1: new Audio(`${import.meta.env.BASE_URL}audio/fantasma_1.mp3`),
    ghost2: new Audio(`${import.meta.env.BASE_URL}audio/fantasma_2.mp3`),
    ghost3: new Audio(`${import.meta.env.BASE_URL}audio/fantasma_3.mp3`),
};

// Volúmenes individuales
soundEffects.ghost1.volume = 0.30;
soundEffects.ghost2.volume = 0.30;
soundEffects.ghost3.volume = 0.30;

// Precargar sonidos
Object.values(soundEffects).forEach(sound => {
    sound.preload = 'auto';
});

// Reproducir efectos individuales
function playEffect(name) {

    const sound = soundEffects[name];

    if (!sound) return Promise.resolve(false);

    sound.currentTime = 0;

    return sound.play()
        .then(() => {
            console.log(`Sonido reproduciéndose: ${name}`);
            return true;
        })
        .catch(error => {
            console.warn(`No se pudo reproducir ${name}:`, error);
            return false;
        });

}

// Cada fantasma tiene un sonido exclusivo
function playGhostSound(index) {

    const soundNames = {
        0: 'ghost1',
        1: 'ghost2',
        2: 'ghost3'
    };

    const soundName = soundNames[index];

    if (!soundName) {
        return Promise.resolve(false);
    }

    return playEffect(soundName);

}

// ==========================================
// CONTROL DE MÚSICA
// ==========================================

function toggleAmbientMusic() {

    if (ambientMusic.paused) {

        ambientMusic.play()
            .then(() => {
                musicStarted = true;
                updateAudioControls();
            })
            .catch(error => {
                console.error('Error al reproducir música:', error);
            });

    } else {

        ambientMusic.pause();
        updateAudioControls();

    }

}

// Aumentar o disminuir volumen
function changeMusicVolume(amount) {

    ambientMusic.volume = THREE.MathUtils.clamp(
        ambientMusic.volume + amount,
        0,
        1
    );

    updateAudioControls();
}

// ==========================================
// CONECTAR CONTROLES DE MÚSICA
// ==========================================

const musicToggle = document.getElementById('musicToggle');
const volumeDown = document.getElementById('volumeDown');
const volumeUp = document.getElementById('volumeUp');
const musicVolume = document.getElementById('musicVolume');

// Botón reproducir / pausar
musicToggle.addEventListener('click', toggleAmbientMusic);

// Disminuir volumen 5%
volumeDown.addEventListener('click', () => {
    changeMusicVolume(-0.05);
});

// Aumentar volumen 5%
volumeUp.addEventListener('click', () => {
    changeMusicVolume(0.05);
});

// Actualizar interfaz
function updateAudioControls() {

    musicToggle.textContent = ambientMusic.paused
        ? '▶ REPRODUCIR'
        : 'Ⅱ PAUSAR';

    musicVolume.textContent =
        `${Math.round(ambientMusic.volume * 100)}%`;

}

// Mostrar valores iniciales
updateAudioControls();

// Iniciar música con la primera interacción,
// excepto cuando se pulsa un control de música.
window.addEventListener('pointerdown', (event) => {

    if (event.target.closest('#musicControls')) return;

    startAmbientMusic();

}, { once: true });

window.addEventListener('keydown', startAmbientMusic, { once: true });
// Iniciar música después de la primera interacción
window.addEventListener(
    'keydown',
    startAmbientMusic,
    { once: true }
);

window.addEventListener(
    'pointerdown',
    startAmbientMusic,
    { once: true }
);


console.time('TIEMPO RAPIER');
await RAPIER.init();
console.timeEnd('TIEMPO RAPIER');
console.log('Rapier está funcionando correctamente:', RAPIER);

// ==========================================
// ESCENA
// ==========================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x08080e);

// ==========================================
// NIEBLA GRIS CLARA
// ==========================================

const fogColor = new THREE.Color(0x242630);

scene.fog = new THREE.Fog(
    fogColor,
    18,
    65
);

const camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(0, 2, -4);

// GRUPO PARA ACOMPAÑAR AL JUGADOR EN VR
const vrCameraRig = new THREE.Group();
vrCameraRig.name = 'VRCameraRig';
vrCameraRig.add(camera);
scene.add(vrCameraRig);


const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
);

// ==========================================
// CONFIGURACIÓN WEBXR - META QUEST 3
// ==========================================

renderer.xr.enabled = true;

renderer.xr.setReferenceSpaceType('local-floor');

// ==========================================
// CONFIGURACIÓN GRÁFICA
// ==========================================

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;

document.body.appendChild(renderer.domElement);

// ==========================================
// BOTÓN DE REALIDAD VIRTUAL
// ==========================================
const vrButton = VRButton.createButton(renderer);
document.body.appendChild(vrButton);

vrButton.style.display = 'none';

// ==========================================
// HDRI - BOSQUE NOCTURNO
// ==========================================

const rgbeLoader = new RGBELoader();

rgbeLoader.load(
    `${import.meta.env.BASE_URL}models/hdr/forest_grove_4k.hdr`,

    (texture) => {

        texture.mapping = THREE.EquirectangularReflectionMapping;

        // Mostrar el bosque como fondo
        scene.background = texture;

        // Oscurecer solamente el fondo
        scene.backgroundIntensity = 0.10;

        console.log('HDRI del bosque nocturno cargado');

    },

    undefined,

    (error) => {
        console.error('Error al cargar el HDRI:', error);
    }
);

// ==========================================
// CASA Y COLISIONES
// ==========================================

console.time('TIEMPO CASA');
const abandonedHouse = createAbandonedHouse(scene);
console.timeEnd('TIEMPO CASA');

// Obtener las colisiones de la casa
const houseColliders = abandonedHouse.userData.colliders || [];

console.log('Colisiones de la casa:', houseColliders.length);

    // ==========================================
    // MOTOR DE FÍSICA RAPIER
    // ==========================================

    const physicsWorld = new RAPIER.World({
        x: 0,
        y: -9.81,
        z: 0
    });

    physicsWorld.timestep = 1 / 60;

    // Suelo físico de la planta baja
    const groundBody = physicsWorld.createRigidBody(
        RAPIER.RigidBodyDesc.fixed()
            .setTranslation(0, -0.15, 0)
    );

    physicsWorld.createCollider(
        RAPIER.ColliderDesc.cuboid(12, 0.15, 10),
        groundBody
    );

    console.log('Mundo físico inicializado');

    // ==========================================
    // COLISIONES FÍSICAS DE LAS PAREDES
    // ==========================================

    for (const collider of houseColliders) {

        const wallBox = collider.box;

        if (!wallBox || wallBox.isEmpty()) continue;

        const center = new THREE.Vector3();
        const size = new THREE.Vector3();

        wallBox.getCenter(center);
        wallBox.getSize(size);

        const wallBody = physicsWorld.createRigidBody(
            RAPIER.RigidBodyDesc.fixed().setTranslation(
                center.x,
                center.y,
                center.z
            )
        );

        physicsWorld.createCollider(
            RAPIER.ColliderDesc.cuboid(
                Math.max(size.x / 2, 0.01),
                Math.max(size.y / 2, 0.01),
                Math.max(size.z / 2, 0.01)
            ),
            wallBody
        );
    }


    // ==========================================
    // CARGAR OBJETOS 3D CON FÍSICA
    // ==========================================

    // Los objetos se cargarán en segundo plano.
    // Así el resto del juego puede continuar sin esperarlos.

    let updatePhysicalObjects = () => {};

    updatePhysicalObjects.objects = [];

    createObjects(scene, physicsWorld, RAPIER)
        .then((updateFunction) => {
            updatePhysicalObjects = updateFunction;

            console.log('Todos los objetos están listos');
        })
        .catch((error) => {
            console.error('Error al cargar los objetos:', error);
        });

    // ==========================================
    // COLISIONES DE OBJETOS AL ARRASTRAR
    // ==========================================

    function canMoveObject(object, targetPosition) {

        const currentPosition = object.visualGroup.position.clone();

        // Obtener las dimensiones reales del objeto
        const originalBox = new THREE.Box3()
            .setFromObject(object.visualGroup);

        // Desplazamiento solicitado
        const movement = new THREE.Vector3(
            targetPosition.x - currentPosition.x,
            0,
            targetPosition.z - currentPosition.z
        );

        // Evitar atravesar paredes al mover rápidamente el mouse
        const distance = movement.length();

        const steps = Math.max(
            1,
            Math.ceil(distance / 0.12)
        );

        for (let i = 1; i <= steps; i++) {

            const progress = i / steps;

            const offset = movement.clone()
                .multiplyScalar(progress);

            const testBox = originalBox.clone()
                .translate(offset);

            // Evitar que los objetos salgan de la casa
            const insideHouse =
                testBox.min.x >= -11.8 &&
                testBox.max.x <= 11.8 &&
                testBox.min.z >= -9.8 &&
                testBox.max.z <= 9.8;

            if (!insideHouse) {
                return false;
            }

            // Comprobar colisión con las paredes reales
            for (const collider of houseColliders) {

                const wallBox = collider.box;

                if (!wallBox) continue;

                if (testBox.intersectsBox(wallBox)) {
                    return false;
                }

            }

        }

        return true;

    }

    // ==========================================
    // AGARRAR Y MOVER OBJETOS
    // ==========================================

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    let grabbedObject = null;
    let dragPlane = null;

    const dragPoint = new THREE.Vector3();

    const canvas = renderer.domElement;

    // Detectar posición del mouse
    function updateMousePosition(event) {

        const rect = canvas.getBoundingClientRect();

        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    }

    // Agarrar objeto
    canvas.addEventListener('pointerdown', (event) => {

        if (event.button !== 0 || grabbedObject) return;

        updateMousePosition(event);

        raycaster.setFromCamera(mouse, camera);

        const objectMeshes = [];

        updatePhysicalObjects.objects.forEach(object => {

            object.visualGroup.traverse(child => {

                if (child.isMesh) {
                    objectMeshes.push(child);
                }

            });

        });

        const intersections = raycaster.intersectObjects(
            objectMeshes,
            false
        );

        if (intersections.length === 0) return;

        const selectedMesh = intersections[0].object;

        grabbedObject = updatePhysicalObjects.objects.find(object => {

            let found = false;

            object.visualGroup.traverse(child => {

                if (child === selectedMesh) {
                    found = true;
                }

            });

            return found;

        });

        if (!grabbedObject) return;

        // Convertir temporalmente el objeto en cinemático
        grabbedObject.body.setBodyType(
            RAPIER.RigidBodyType.KinematicPositionBased,
            true
        );

        const currentPosition = grabbedObject.body.translation();

        dragPlane = new THREE.Plane(
            new THREE.Vector3(0, 1, 0),
            -currentPosition.y
        );

        canvas.style.cursor = 'grabbing';

        showStatus(`Moviendo: ${grabbedObject.name}`);

    });

    // Mover objeto
    canvas.addEventListener('pointermove', (event) => {

        if (!grabbedObject) return;

        updateMousePosition(event);

        raycaster.setFromCamera(mouse, camera);

        
        if (raycaster.ray.intersectPlane(dragPlane, dragPoint)) {

            const currentPosition = grabbedObject.body.translation();

            const targetPosition = {
                x: dragPoint.x,
                y: currentPosition.y,
                z: dragPoint.z
            };

            // Comprobar paredes y límites exteriores
            if (canMoveObject(grabbedObject, targetPosition)) {

                grabbedObject.body.setNextKinematicTranslation(
                    targetPosition
                );

            }

        }


    });

    // Soltar objeto
    function releaseObject() {

        if (!grabbedObject) return;

        grabbedObject.body.setBodyType(
            grabbedObject.originalType,
            true
        );

        if (grabbedObject.dynamic) {

            grabbedObject.body.setLinvel(
                { x: 0, y: 0, z: 0 },
                true
            );

            grabbedObject.body.setAngvel(
                { x: 0, y: 0, z: 0 },
                true
            );

            grabbedObject.body.wakeUp();

        }

        showStatus(`${grabbedObject.name} colocado`);

        grabbedObject = null;
        dragPlane = null;

        canvas.style.cursor = 'grab';

    }

    canvas.addEventListener('pointerup', releaseObject);
    canvas.addEventListener('pointercancel', releaseObject);


// ==========================================
// ILUMINACIÓN - AMBIENTE DE TERROR
// ==========================================

const ambientLight = new THREE.AmbientLight(
    0xffffff,
    0.025
);
scene.add(ambientLight);

const mainLight = new THREE.DirectionalLight(
    0x8990a8,
    0.05
);

mainLight.position.set(5, 10, 5);
mainLight.castShadow = true;
mainLight.shadow.mapSize.set(2048, 2048);

scene.add(mainLight);

const purpleLight = new THREE.PointLight(
    0x853cff,
    0.04,
    12
);

purpleLight.position.set(-4, 5, -4);
scene.add(purpleLight);


// ==========================================
// LINTERNA DEL JUGADOR
// ==========================================

const flashlight = new THREE.SpotLight(
    0xfff1d6,
    45,
    22,
    0.42,
    0.45,
    2
);

flashlight.visible = true;
flashlight.castShadow = false;

const flashlightTarget = new THREE.Object3D();

scene.add(flashlight);
scene.add(flashlightTarget);

flashlight.target = flashlightTarget;

let flashlightOn = true;

// ==========================================
// ENCENDER Y APAGAR LINTERNA
// ==========================================

function toggleFlashlight() {

    flashlightOn = !flashlightOn;

    flashlight.visible = flashlightOn;

    showStatus(
        flashlightOn
            ? 'Linterna encendida'
            : 'Linterna apagada'
    );

}

const flashlightDirection = new THREE.Vector3();

function updateFlashlight() {

    if (!playerRoot) return;

    // Actualizar matrices de cámara y personaje.
    camera.updateMatrixWorld(true);
    playerRoot.updateMatrixWorld(true);

    // Obtener la posición y dirección de la cámara.
    const cameraPosition = new THREE.Vector3();
    camera.getWorldPosition(cameraPosition);

    camera.getWorldDirection(flashlightDirection);

    if (renderer.xr.isPresenting) {

        // En VR, la linterna sigue la cabeza.
        flashlight.position.copy(cameraPosition);

    } else {

        // En computadora, se mantiene a la altura
        // de la cabeza del personaje.
        flashlight.position.copy(playerRoot.position);
        flashlight.position.y += characterHeight * 0.82;

    }

    // Orientar la luz hacia donde mira la cámara.
    flashlightTarget.position
        .copy(flashlight.position)
        .addScaledVector(flashlightDirection, 10);

}

// ==========================================
// TEXTURA PROCEDURAL - TIERRA DE BOSQUE
// ==========================================

function createForestGroundTexture() {

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;

    const ctx = canvas.getContext('2d');

    // Base de tierra oscura
    ctx.fillStyle = '#35372e';
    ctx.fillRect(0, 0, 1024, 1024);

    // Manchas de humedad
    for (let i = 0; i < 180; i++) {

        const x = Math.random() * 1024;
        const y = Math.random() * 1024;
        const radius = 15 + Math.random() * 65;

        const gradient = ctx.createRadialGradient(
            x, y, 1,
            x, y, radius
        );

        gradient.addColorStop(0, 'rgba(15, 20, 15, 0.65)');
        gradient.addColorStop(1, 'rgba(15, 20, 15, 0)');

        ctx.fillStyle = gradient;

        ctx.fillRect(
            x - radius,
            y - radius,
            radius * 2,
            radius * 2
        );
    }

    // Piedras pequeñas
    for (let i = 0; i < 450; i++) {

        const x = Math.random() * 1024;
        const y = Math.random() * 1024;
        const radius = 1 + Math.random() * 5;

        ctx.fillStyle = Math.random() > 0.5
            ? '#55564b'
            : '#242820';

        ctx.beginPath();
        ctx.ellipse(
            x,
            y,
            radius * 1.5,
            radius,
            Math.random() * Math.PI,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }

    // Hojas secas
    const leafColors = [
        '#62513a',
        '#756044',
        '#493b2b',
        '#83704c',
        '#393b2d'
    ];

    for (let i = 0; i < 650; i++) {

        const x = Math.random() * 1024;
        const y = Math.random() * 1024;

        const width = 3 + Math.random() * 9;
        const height = 2 + Math.random() * 5;

        ctx.save();

        ctx.translate(x, y);
        ctx.rotate(Math.random() * Math.PI);

        ctx.fillStyle = leafColors[
            Math.floor(Math.random() * leafColors.length)
        ];

        ctx.beginPath();
        ctx.ellipse(
            0,
            0,
            width,
            height,
            0,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();
    }

    // Crear textura de Three.js
    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    texture.repeat.set(60, 60);

    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    return texture;
}

// ==========================================
// SUELO EXTERIOR - PATIO NOCTURNO
// ==========================================

const forestGroundTexture = createForestGroundTexture();

const floorGeometry = new THREE.PlaneGeometry(600, 600);

const floorMaterial = new THREE.MeshStandardMaterial({
    map: forestGroundTexture,
    color: 0xffffff,
    roughness: 1,
    metalness: 0
});

const floor = new THREE.Mesh(
    floorGeometry,
    floorMaterial
);

floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.18;

floor.receiveShadow = true;

scene.add(floor);

// ==========================================
// ÁRBOLES DEL EXTERIOR
// ==========================================

const exteriorTrees = createTrees(scene);

const treeColliders = exteriorTrees.userData.colliders || [];

console.log('Colisiones de árboles:', treeColliders.length);

// ==========================================
// CARGADOR FBX Y SELECCIÓN DEL PERSONAJE
// ==========================================

const loader = new FBXLoader();
const preloadedCharacters = {};
const characterPreloadPromises = {};

function preloadCharacter(name) {

    if (preloadedCharacters[name]) {
        return Promise.resolve(preloadedCharacters[name]);
    }

    if (!characterPreloadPromises[name]) {

        characterPreloadPromises[name] = new Promise((resolve, reject) => {

            loader.load(
                `${import.meta.env.BASE_URL}models/characters/${name}.fbx`,

                (fbx) => {
                    preloadedCharacters[name] = fbx;
                    console.log(`Personaje ${name} precargado`);
                    resolve(fbx);
                },

                undefined,

                (error) => {
                    delete characterPreloadPromises[name];
                    reject(error);
                }
            );

        });

    }

    return characterPreloadPromises[name];
}

let selectedCharacter = 'mujer';
let playerName = 'Jugador';

const characterScreen = document.getElementById('characterScreen');
const playerNameInput = document.getElementById('playerName');
const playerTag = document.getElementById('playerTag');

// Seleccionar personaje
document.querySelectorAll('.character-option').forEach((option) => {

    option.addEventListener('click', () => {

        selectedCharacter = option.dataset.character;
        preloadCharacter(selectedCharacter);

        document.querySelectorAll('.character-option').forEach((item) => {
            item.classList.remove('selected');
        });

        option.classList.add('selected');

    });

});

preloadCharacter(selectedCharacter);

// ==========================================
// VARIABLES DEL JUGADOR
// ==========================================

let playerRoot = null;
let character = null;
let characterLoading = false;
let characterLoaded = false;

let mixer = null;

let characterHeight = 1.7;

const animations = {};

let currentAnimation = null;

let cameraMode = 'third';

let isMoving = false;
let isMovingBackward = false;

let targetRotationY = 0;

let groundY = 0;

let isRunning = false;
let isJumping = false;
let isHurt = false;

let manualAnimation = false;

let verticalVelocity = 0;

const gravity = 18;
const jumpForce = 7;

const moveSpeed = 3;
const runSpeed = 6;
const rotationSpeed = 1.2;

const keys = {};

const animationNames = [
    'Idle',
    'Walking',
    'Running',
    'Jump',
    'Slow',
    'Hurt'
];

// ==========================================
// ESTADO
// ==========================================

const status = document.getElementById('status');

function showStatus(message) {

    if (status) {
        status.textContent = message;
    }

}

// ==========================================
// CONFIGURACIÓN DE CÁMARA
// ==========================================

const cameraDistance = 1.8;
const cameraHeight = 1.25;
const cameraLookHeight = 1.05;

// Suavizado de cámara
const cameraSmoothFactor = 3.5;

const cameraSmoothPosition = new THREE.Vector3();
const cameraSmoothTarget = new THREE.Vector3();

let cameraInitialized = false;

// ==========================================
// COLISIÓN DE CÁMARA
// ==========================================


function getCameraSafeDistance(origin, direction, maxDistance) {

    const ray = new THREE.Ray(origin, direction);

    let safeDistance = maxDistance;

    const cameraRadius = 0.18;
    const wallMargin = 0.12;

    for (const collider of houseColliders) {

        if (!collider.box || collider.box.isEmpty()) continue;

        const expandedBox = collider.box.clone();

        expandedBox.expandByScalar(cameraRadius + wallMargin);

        const intersection = ray.intersectBox(
            expandedBox,
            new THREE.Vector3()
        );

        if (!intersection) continue;

        const distance = origin.distanceTo(intersection);

        if (distance < safeDistance) {

            safeDistance = Math.max(0.25, distance - 0.08);

        }

    }

    return safeDistance;
}




// ==========================================
// SISTEMA DE 3 FANTASMAS CON IMÁGENES ANIMADAS
// ==========================================

const ghost = new THREE.Group();

ghost.name = 'ParanormalGhost';
ghost.visible = false;

scene.add(ghost);

// Rutas de las imágenes
const ghostImages = [
    'assets/ghosts/fantasma_1.png',
    'assets/ghosts/fantasma_2.png',
    'assets/ghosts/fantasma_3.png'
];

const ghostModels = [];

const ghostTextureLoader = new THREE.TextureLoader();

let loadedGhosts = 0;

// Cargar las tres imágenes
ghostImages.forEach((path, index) => {

    ghostTextureLoader.load(
        `${import.meta.env.BASE_URL}${path}`,

        (texture) => {

            texture.colorSpace = THREE.SRGBColorSpace;

            const material = new THREE.MeshBasicMaterial({
                map: texture,
                color: 0xb5b1c0,
                transparent: true,
                opacity: 0,
                side: THREE.DoubleSide,
                depthTest: true,
                depthWrite: false,
                alphaTest: 0.01
            });

            // Plano que mostrará la imagen
            const geometry = new THREE.PlaneGeometry(1, 1);

            const ghostMesh = new THREE.Mesh(
                geometry,
                material
            );

            // Mantener proporción de la imagen
            const aspectRatio =
                texture.image.width / texture.image.height;

            const height = 2.2;
            const width = height * aspectRatio;

            ghostMesh.scale.set(width, height, 1);

            // Centrar el fantasma desde los pies
            ghostMesh.position.y = height / 2;

            ghostMesh.visible = false;

            ghost.add(ghostMesh);

            ghostModels[index] = ghostMesh;

            loadedGhosts++;

            console.log(`Imagen del fantasma ${index + 1} cargada`);

        },

        undefined,

        (error) => {
            console.error(`Error cargando ${path}:`, error);
        }

    );

});

// ==========================================
// SISTEMA DE CORDURA Y TIEMPO
// ==========================================

let sanity = 100;
const maxSanity = 100;
let gameTime = 0;
const totalGameTime = 300; // 5 minutos
let collectedSanityObjects = 0;
const totalSanityObjects = 4;
let gameFinished = false;

// ==========================================
// HUD DEL JUEGO
// ==========================================

function createGameHUD() {

    const hud = document.createElement('div');
    hud.id = 'game-hud';
    // Posición y visibilidad del HUD
    hud.style.cssText = `
        position: fixed !important;
        top: 20px !important;
        left: 20px !important;
        z-index: 999999 !important;
        display: flex !important;
        flex-direction: column;
        gap: 10px;
        padding: 14px;
        background: rgba(0, 0, 0, 0.75);
        color: white;
        font-family: Arial, sans-serif;
        font-size: 16px;
        border-radius: 10px;
        min-width: 190px;
        pointer-events: none;
    `;

    hud.innerHTML = `
        <div id="sanity-container">
            <span>Cordura</span>
            <div id="sanity-bar">
                <div id="sanity-fill"></div>
            </div>
            <span id="sanity-text">100%</span>
        </div>

        <div id="timer">05:00</div>

        <div id="objects-counter">Objetos: 0/4</div>
    `;

    document.body.appendChild(hud);

    return hud;
}

// ==========================================
// ACTUALIZAR HUD DE CORDURA Y OBJETOS
// ==========================================

function updateSanityHUD() {

    const sanityFill = document.getElementById('sanity-fill');
    const sanityText = document.getElementById('sanity-text');
    const objectsCounter = document.getElementById('objects-counter');

    if (sanityFill) {
        sanityFill.style.width = `${sanity}%`;
    }

    if (sanityText) {
        sanityText.textContent = `${Math.round(sanity)}%`;
    }

    if (objectsCounter) {
        objectsCounter.textContent =
            `Objetos: ${collectedSanityObjects}/${totalSanityObjects}`;
    }

    updateVRSanityHUD();

}


// ==========================================
// MOSTRAR RESULTADO DE LA PARTIDA
// ==========================================

function finishGame(victory, message) {

    if (vrSanityHUD) {
        vrSanityHUD.visible = false;
    }

    if (gameFinished) return;

    gameFinished = true;

    ghost.visible = false;
    ghostActive = false;

    const overlay = document.createElement('div');

    overlay.id = 'game-result';

    overlay.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 10000;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        gap: 18px;
        background: rgba(0, 0, 0, 0.88);
        color: white;
        font-family: Arial, sans-serif;
        text-align: center;
    `;

    const heading = document.createElement('h1');

    heading.textContent = victory
        ? '¡HAS SOBREVIVIDO!'
        : 'FIN DE LA PARTIDA';

    heading.style.color = victory ? '#73eaff' : '#d65b68';

    const description = document.createElement('p');
    description.textContent = message;

    const score = document.createElement('p');
    score.textContent =
        `Objetos encontrados: ${collectedSanityObjects}/${totalSanityObjects}`;

    const restartButton = document.createElement('button');

    restartButton.textContent = 'VOLVER A JUGAR';

    restartButton.style.cssText = `
        padding: 13px 28px;
        border: 1px solid #73eaff;
        background: #10131b;
        color: white;
        font-size: 15px;
        cursor: pointer;
        border-radius: 5px;
    `;

    restartButton.addEventListener('click', () => {
        window.location.reload();
    });

    overlay.append(
        heading,
        description,
        score,
        restartButton
    );

    document.body.appendChild(overlay);

    console.log(
        victory ? 'Partida ganada' : 'Partida perdida',
        message
    );

    // Mostrar pantalla de resultado en Meta Quest 3
    if (vrUIPanel) {
        vrResultData = { victory, message };
        vrScreenState = 'result';
        vrUIPanel.visible = renderer.xr.isPresenting;
        renderVRScreen();
    }

}


// ==========================================
// TEMPORIZADOR Y CONDICIONES DE PARTIDA
// ==========================================

function updateGameSystems(delta) {

    if (!gameStarted || gameFinished || !playerRoot) return;

    gameTime += delta;

    const remainingTime = Math.max(
        0,
        totalGameTime - gameTime
    );

    const minutes = Math.floor(remainingTime / 60);
    const seconds = Math.floor(remainingTime % 60);

    const timer = document.getElementById('timer');

    if (timer) {

        timer.textContent =
            `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    }

    // Victoria: encontrar los cuatro objetos
    if (collectedSanityObjects >= totalSanityObjects) {

        finishGame(
            true,
            'Encontraste los cuatro objetos especiales.'
        );

        return;

    }

    // Derrota: cordura agotada
    if (sanity <= 0) {

        finishGame(
            false,
            'Tu cordura llegó a cero.'
        );

        return;

    }

    // Derrota: tiempo agotado
    if (remainingTime <= 0) {

        finishGame(
            false,
            'Se terminó el tiempo y no encontraste todos los objetos.'
        );

    }

}


// ==========================================
// OBJETOS ESPECIALES DE CORDURA
// ==========================================

let gameStarted = false;
let sanityObjects = [];


function createSanityObjects() {

    // Evitar duplicar los objetos
    if (sanityObjects.length > 0) return;

    const definitions = [
        {
            name: 'Cristal de cordura',
            type: 'crystal',
            random: true,
            area: 'inside'
        },
        {
            name: 'Reloj antiguo',
            type: 'clock',
            random: true,
            area: 'inside'
        },
        {
            name: 'Amuleto perdido',
            type: 'amulet',
            random: true,
            area: 'inside'
        },
        {
            name: 'Llave del bosque',
            type: 'key',
            random: true,
            area: 'outside'
        }
    ];

    // ======================================
    // POSICIONES ALEATORIAS
    // ======================================

    const insidePositions = [
        // Planta baja
        { x: -8, z: -7, y: 0 },
        { x: -5, z: 0, y: 0 },
        { x: -8, z: 7, y: 0 },
        { x: 5, z: -7, y: 0 },
        { x: 8, z: 0, y: 0 },
        { x: 5, z: 7, y: 0 },

        // Planta alta
        { x: -8, z: -7, y: 4.15 },
        { x: -5, z: 5, y: 4.15 },
        { x: 8, z: -7, y: 4.15 },
        { x: 5, z: 7, y: 4.15 }
    ];

    const outsidePositions = [
        { x: -16, z: 12, y: 0 },
        { x: -19, z: 4, y: 0 },
        { x: -15, z: -12, y: 0 },
        { x: 16, z: 12, y: 0 },
        { x: 19, z: 3, y: 0 },
        { x: 15, z: -12, y: 0 },
        { x: 0, z: 17, y: 0 },
        { x: 0, z: -16, y: 0 }
    ];

    function shufflePositions(positions) {

        const shuffled = [...positions];

        for (let i = shuffled.length - 1; i > 0; i--) {

            const j = Math.floor(Math.random() * (i + 1));

            [shuffled[i], shuffled[j]] =
                [shuffled[j], shuffled[i]];

        }

        return shuffled;

    }

    const availableInside = shufflePositions(insidePositions);
    const availableOutside = shufflePositions(outsidePositions);

    let insideIndex = 0;
    let outsideIndex = 0;

    // ======================================
    // MATERIALES
    // ======================================

    const glowMaterial = new THREE.MeshStandardMaterial({
        color: 0x69eaff,
        emissive: 0x16bfff,
        emissiveIntensity: 2.5,
        metalness: 0.35,
        roughness: 0.25
    });

    const goldMaterial = new THREE.MeshStandardMaterial({
        color: 0xffd36a,
        emissive: 0xffa500,
        emissiveIntensity: 2,
        metalness: 0.7,
        roughness: 0.25
    });

    // ======================================
    // CREAR OBJETOS
    // ======================================

    definitions.forEach((data) => {

        let position;

        if (data.area === 'inside') {

            position = availableInside[insideIndex++];

        } else {

            position = availableOutside[outsideIndex++];

        }

        const group = new THREE.Group();

        group.name = data.name;

        let mainMesh;

        if (data.type === 'crystal') {

            mainMesh = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.42, 0),
                glowMaterial
            );

        } else if (data.type === 'clock') {

            mainMesh = new THREE.Mesh(
                new THREE.TorusGeometry(0.36, 0.09, 12, 32),
                goldMaterial
            );

        } else if (data.type === 'amulet') {

            mainMesh = new THREE.Mesh(
                new THREE.DodecahedronGeometry(0.38, 0),
                glowMaterial
            );

        } else {

            mainMesh = new THREE.Mesh(
                new THREE.TorusGeometry(0.28, 0.07, 10, 24),
                goldMaterial
            );

        }

        mainMesh.position.y = 0.85;
        mainMesh.castShadow = true;

        group.add(mainMesh);

        // ANILLO LUMINOSO

        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.58, 0.025, 8, 40),
            glowMaterial
        );

        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.85;

        group.add(ring);

        // LUZ

        const light = new THREE.PointLight(
            data.type === 'clock' || data.type === 'key'
                ? 0xffb52e
                : 0x28cfff,
            2.5,
            4
        );

        light.position.y = 0.9;

        group.add(light);

        // POSICIÓN ALEATORIA

        group.position.set(
            position.x,
            position.y,
            position.z
        );

        group.userData = {
            collected: false,
            name: data.name,
            baseY: position.y,
            mainMesh,
            area: data.area
        };

        scene.add(group);

        group.updateMatrixWorld(true);

        // ACTUALIZAR COLISIÓN

        const colliderBox = new THREE.Box3()
            .setFromObject(group);

        colliderBox.expandByScalar(0.08);

        sanityObjects.push({
            group,
            colliderBox
        });

        console.log(
            `${data.name} colocado en:`,
            position,
            data.area
        );

    });

    console.log(
        'Objetos especiales creados:',
        sanityObjects.length
    );

}



// ==========================================
// RECOGER OBJETOS
// ==========================================


function updateSanityObjects(delta) {

    if (!gameStarted || !playerRoot) return;

    for (const item of sanityObjects) {

        const object = item.group;

        if (!object || object.userData.collected) continue;

        // Movimiento flotante y giro
        object.rotation.y += delta * 0.8;

        object.position.y =
            object.userData.baseY +
            Math.sin(performance.now() * 0.002) * 0.10;

        // Distancia horizontal
        const dx = playerRoot.position.x - object.position.x;
        const dz = playerRoot.position.z - object.position.z;

        const distance = Math.sqrt(dx * dx + dz * dz);

        // Diferencia de altura
        const heightDifference = Math.abs(
            playerRoot.position.y - object.userData.baseY
        );

        if (distance < 1.15 && heightDifference < 2) {
            collectSanityObject(item);
        }
    }
}



// ==========================================
// RECOLECCIÓN Y RECUPERACIÓN DE CORDURA
// ==========================================

function collectSanityObject(item) {

    if (item.group.userData.collected) return;

    item.group.userData.collected = true;

    scene.remove(item.group);

    collectedSanityObjects++;

    sanity = Math.min(maxSanity, sanity + 25);

    // Actualizar HUD
    const sanityFill = document.getElementById('sanity-fill');
    const sanityText = document.getElementById('sanity-text');
    const objectsCounter = document.getElementById('objects-counter');

    if (sanityFill) {
        sanityFill.style.width = `${sanity}%`;
    }

    if (sanityText) {
        sanityText.textContent = `${Math.round(sanity)}%`;
    }

    if (objectsCounter) {
        objectsCounter.textContent =
            `Objetos: ${collectedSanityObjects}/4`;
    }

    console.log(
        `Objeto encontrado: ${item.group.userData.name}`
    );

    updateSanityHUD();

}


// ==========================================
// CONTROL DE APARICIONES
// ==========================================

let ghostActive = false;
let ghostTime = 0;
let ghostCooldown = 0;
let ghostBaseY = 0;

let nextGhostIndex = 0;
let activeGhostIndex = -1;

// Controlar que el sonido se reproduzca una sola vez
let ghostSoundPlayed = false;

const ghostDuration = 6.5;

// Controlar que cada aparición haga daño una sola vez
let ghostDamageApplied = false;

const ghostDamage = 15;
const ghostDamageDistance = 4.5;

// Primera aparición aleatoria
let nextGhostTime = THREE.MathUtils.randFloat(2, 4);

// ==========================================
// BUSCAR UN LUGAR LIBRE PARA EL FANTASMA
// ==========================================

function findGhostSpawnPosition(activeGhost, direction) {

    const right = new THREE.Vector3(1, 0, 0);
    right.applyQuaternion(playerRoot.quaternion);

    const distances = [2.5, 3, 3.5, 4, 4.5, 5];
    const lateralOffsets = [
        0,
        -1,
        1,
        -1.5,
        1.5,
        -2,
        2
    ];

    const ghostWidth = Math.max(activeGhost.scale.x, 0.8);
    const ghostHeight = activeGhost.scale.y;

    for (const distance of distances) {

        for (const lateral of lateralOffsets) {

            const candidate = playerRoot.position.clone();

            candidate.addScaledVector(direction, distance);
            candidate.addScaledVector(right, lateral);

            // Caja aproximada que ocupa el fantasma
            const ghostBox = new THREE.Box3(
                new THREE.Vector3(
                    candidate.x - ghostWidth / 2,
                    candidate.y,
                    candidate.z - 0.25
                ),
                new THREE.Vector3(
                    candidate.x + ghostWidth / 2,
                    candidate.y + ghostHeight,
                    candidate.z + 0.25
                )
            );

            let blocked = false;

            // Revisar paredes
            for (const collider of houseColliders) {

                if (collider.box && ghostBox.intersectsBox(collider.box)) {
                    blocked = true;
                    break;
                }

            }

            if (blocked) continue;

            // Revisar árboles
            for (const treeBox of treeColliders) {

                if (treeBox && ghostBox.intersectsBox(treeBox)) {
                    blocked = true;
                    break;
                }

            }

            if (blocked) continue;

            // Revisar muebles y objetos 3D
            for (const object of updatePhysicalObjects.objects) {

                if (!object.visualGroup) continue;

                const objectBox = new THREE.Box3()
                    .setFromObject(object.visualGroup);

                if (!objectBox.isEmpty() && ghostBox.intersectsBox(objectBox)) {
                    blocked = true;
                    break;
                }

            }

            // Si no hay obstáculos, usar esta posición
            if (!blocked) {
                return candidate;
            }

        }

    }

    // No se encontró un espacio libre
    return null;

}

// ==========================================
// DETECTAR SI EL FANTASMA ES VISIBLE
// ==========================================

function isGhostInFrontOfCamera(ghostObject) {

    camera.updateMatrixWorld(true);
    ghostObject.updateMatrixWorld(true);

    // Obtener la posición GLOBAL de la cámara
    const cameraPosition = new THREE.Vector3();
    camera.getWorldPosition(cameraPosition);

    // Obtener la posición GLOBAL del fantasma
    const ghostPosition = new THREE.Vector3();
    ghostObject.getWorldPosition(ghostPosition);

    // Dirección hacia donde mira la cámara
    const cameraDirection = new THREE.Vector3();
    camera.getWorldDirection(cameraDirection);

    // Dirección desde la cámara hacia el fantasma
    const directionToGhost = new THREE.Vector3()
        .subVectors(ghostPosition, cameraPosition);

    const distance = directionToGhost.length();

    directionToGhost.normalize();

    // Comprobar que el fantasma esté delante
    const dot = cameraDirection.dot(directionToGhost);

    if (dot < 0.65) return false;

    // En computadora comprobar que esté dentro de pantalla
    if (!renderer.xr.isPresenting) {

        const projectedPosition = ghostPosition.clone();

        projectedPosition.project(camera);

        if (
            projectedPosition.z < -1 ||
            projectedPosition.z > 1 ||
            Math.abs(projectedPosition.x) > 1 ||
            Math.abs(projectedPosition.y) > 1
        ) {
            return false;
        }

    }

    // Comprobar que ninguna pared lo esté ocultando
    const ray = new THREE.Ray(
        cameraPosition.clone(),
        directionToGhost.clone()
    );

    for (const collider of houseColliders) {

        if (!collider.box || collider.box.isEmpty()) continue;

        const intersection = ray.intersectBox(
            collider.box,
            new THREE.Vector3()
        );

        if (!intersection) continue;

        const wallDistance = cameraPosition.distanceTo(intersection);

        if (wallDistance < distance - 0.2) {
            return false;
        }

    }

    return true;
}
function spawnGhost() {

    if (!playerRoot || ghostActive) return;

    // Esperar a que las tres imágenes estén cargadas
    if (loadedGhosts < 3) {
        console.log('Esperando a que carguen los tres fantasmas...');
        return;
    }

    // Obtener los fantasmas que se cargaron correctamente
    const availableGhosts = ghostModels
        .map((model, index) => model ? index : -1)
        .filter(index => index !== -1);

    if (availableGhosts.length === 0) return;

    // Seleccionar el siguiente fantasma en orden
    const selectedIndex =
        availableGhosts[nextGhostIndex % availableGhosts.length];

    const activeGhost = ghostModels[selectedIndex];

    // Dirección hacia adelante del jugador
    const direction = new THREE.Vector3(0, 0, 1);
    direction.applyQuaternion(playerRoot.quaternion);

    // Buscar una posición sin obstáculos
    const spawnPosition = findGhostSpawnPosition(
        activeGhost,
        direction
    );

    // Si no hay espacio, intentar nuevamente después
    if (!spawnPosition) {
        console.log('No se encontró espacio libre para el fantasma');
        return;
    }

    // Avanzar al siguiente fantasma
    nextGhostIndex =
        (nextGhostIndex + 1) % availableGhosts.length;

    activeGhostIndex = selectedIndex;

    // Ocultar los otros fantasmas
    ghostModels.forEach((model, index) => {

        if (model) {
            model.visible = index === selectedIndex;
        }

    });

    // Reiniciar la transparencia
    activeGhost.material.opacity = 0;

    // Colocar el fantasma
    ghost.position.copy(spawnPosition);

    ghostBaseY = ghost.position.y;

    // Reiniciar el control del sonido
    ghostSoundPlayed = false;

    // Permitir que la nueva aparición pueda hacer daño
    ghostDamageApplied = false;

    // Mantener el fantasma vertical
    ghost.rotation.set(0, 0, 0);

    // Mostrar el fantasma
    ghost.visible = true;

    ghostActive = true;

    ghostTime = 0;

    console.log(
        `¡Apareció el fantasma ${selectedIndex + 1}!`
    );

}

// ==========================================
// ACTUALIZAR FANTASMAS
// ==========================================

function updateGhost(delta) {

    if (!gameStarted || gameFinished || !playerRoot) return;

    // Esperar la siguiente aparición
    if (!ghostActive) {

        ghostCooldown += delta;

        if (ghostCooldown >= nextGhostTime) {

            spawnGhost();

            ghostCooldown = 0;

            nextGhostTime = THREE.MathUtils.randFloat(5, 9);

        }

        return;
    }

    const activeGhost = ghostModels[activeGhostIndex];

    if (!activeGhost) return;

    ghostTime += delta;

    // ======================================
    // ORIENTACIÓN HACIA LA CÁMARA
    // ======================================

    ghost.rotation.set(0, 0, 0);

    // La imagen individual siempre mira hacia la cámara
    activeGhost.quaternion.copy(camera.quaternion);

    // ======================================
    // APARICIÓN GRADUAL
    // ======================================

    if (ghostTime < 1.1) {

        activeGhost.material.opacity =
            (ghostTime / 1.1) * 0.85;

    }

    // ======================================
    // MOVIMIENTO MUY LIGERO
    // ======================================

    ghost.position.y =
        ghostBaseY + Math.sin(ghostTime * 1.5) * 0.035;

    // ======================================
    // SONIDO CUANDO ENTRA EN LA CÁMARA
    // ======================================

    if (
        !ghostSoundPlayed &&
        activeGhost.material.opacity > 0.25 &&
        isGhostInFrontOfCamera(activeGhost)
    ) {

        playGhostSound(activeGhostIndex).then((played) => {

            if (played) {

                ghostSoundPlayed = true;

                console.log(
                    `Sonido del fantasma ${activeGhostIndex + 1}`
                );

            }

        });

    }

    // ======================================
    // DAÑO DE CORDURA POR FANTASMAS
    // ======================================

    if (
        !ghostDamageApplied &&
        activeGhost.material.opacity > 0.25 &&
        isGhostInFrontOfCamera(activeGhost)
    ) {

        const ghostPosition = new THREE.Vector3();

        activeGhost.getWorldPosition(ghostPosition);

        const distanceToPlayer = playerRoot.position.distanceTo(
            ghostPosition
        );

        if (distanceToPlayer <= ghostDamageDistance) {

            sanity = Math.max(
                0,
                sanity - ghostDamage
            );

            ghostDamageApplied = true;

            updateSanityHUD();

            console.log(
                `¡El fantasma te afectó! Cordura: ${sanity}%`
            );

        }

    }

    // ======================================
    // DESAPARICIÓN GRADUAL
    // ======================================

    if (ghostTime > ghostDuration - 1.1) {

        activeGhost.material.opacity =
            ((ghostDuration - ghostTime) / 1.1) * 0.85;

    }

    // ======================================
    // TERMINAR APARICIÓN
    // ======================================

    if (ghostTime >= ghostDuration) {

        ghost.visible = false;

        activeGhost.visible = false;

        activeGhost.material.opacity = 0;

        ghostActive = false;

        activeGhostIndex = -1;

        ghostSoundPlayed = false;

        console.log('El fantasma desapareció');

    }

}

console.log('Sistema de fantasmas con imágenes preparado');




// ==========================================
// INICIO Y PANTALLA DE INSTRUCCIONES
// ==========================================

const startForm = document.getElementById('startForm');

const instructionsScreen =
    document.getElementById('instructionsScreen');

const backToSelection =
    document.getElementById('backToSelection');

const beginGame =
    document.getElementById('beginGame');

let gameHUD = null;


// ==========================================
// HUD COMPLETO PARA META QUEST 3
// ==========================================

let vrSanityHUD;
let vrSanityTexture;
let vrSanityCanvas;
let vrSanityContext;

function createVRSanityHUD() {

    vrSanityHUD = new THREE.Group();
    vrSanityHUD.name = 'VRGameHUD';

    // Canvas donde se dibuja todo el HUD
    vrSanityCanvas = document.createElement('canvas');

    vrSanityCanvas.width = 512;
    vrSanityCanvas.height = 288;

    vrSanityContext = vrSanityCanvas.getContext('2d');

    vrSanityTexture = new THREE.CanvasTexture(vrSanityCanvas);

    vrSanityTexture.colorSpace = THREE.SRGBColorSpace;

    // Material transparente
    const material = new THREE.MeshBasicMaterial({
        map: vrSanityTexture,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        side: THREE.DoubleSide
    });

    // Plano completo del HUD
    const geometry = new THREE.PlaneGeometry(0.90, 0.506);

    const hudPlane = new THREE.Mesh(
        geometry,
        material
    );

    hudPlane.renderOrder = 999;

    vrSanityHUD.add(hudPlane);

    // Posición superior izquierda de la vista
    vrSanityHUD.position.set(
        -0.36,
        0.34,
        -1.2
    );

    camera.add(vrSanityHUD);

    vrSanityHUD.visible = false;

    updateVRSanityHUD();

    console.log('HUD completo de realidad virtual creado');

}

// ==========================================
// DIBUJAR CORDURA, TIEMPO Y OBJETOS
// ==========================================

function updateVRSanityHUD() {

    if (!vrSanityContext || !vrSanityTexture) return;

    const ctx = vrSanityContext;

    const width = 512;
    const height = 288;

    ctx.clearRect(0, 0, width, height);

    // ======================================
    // CORDURA
    // ======================================

    ctx.font = 'bold 20px Arial';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';

    ctx.fillText('Cordura', 52, 55);

    // Fondo de la barra
    ctx.fillStyle = '#333333';

    ctx.beginPath();
    ctx.roundRect(52, 82, 286, 14, 7);
    ctx.fill();

    // Porcentaje de cordura
    const percentage = THREE.MathUtils.clamp(
        sanity / maxSanity,
        0,
        1
    );

    // Color de la barra
    if (percentage > 0.5) {
        ctx.fillStyle = '#65bd78';
    } else if (percentage > 0.25) {
        ctx.fillStyle = '#ffb52e';
    } else {
        ctx.fillStyle = '#ff3333';
    }

    // Relleno
    if (percentage > 0) {

        ctx.beginPath();

        ctx.roundRect(
            52,
            82,
            286 * percentage,
            14,
            7
        );

        ctx.fill();

    }

    // Porcentaje numérico
    ctx.font = 'bold 17px Arial';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff';

    ctx.fillText(
        `${Math.round(sanity)}%`,
        338,
        126
    );

    // ======================================
    // TEMPORIZADOR
    // ======================================

    const remainingTime = Math.max(
        0,
        totalGameTime - gameTime
    );

    const minutes = Math.floor(remainingTime / 60);

    const seconds = Math.floor(remainingTime % 60);

    const timeText =
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    ctx.font = 'bold 42px Arial';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';

    ctx.fillText(timeText, 52, 190);

    // ======================================
    // CONTADOR DE OBJETOS
    // ======================================

    // Línea verde vertical
    ctx.fillStyle = '#65bd78';

    ctx.fillRect(
        52,
        207,
        4,
        48
    );

    // Texto de objetos encontrados
    ctx.font = 'bold 19px Arial';
    ctx.fillStyle = '#ffffff';

    ctx.fillText(
        `Objetos: ${collectedSanityObjects}/${totalSanityObjects}`,
        72,
        239
    );

    // Actualizar textura
    vrSanityTexture.needsUpdate = true;

}

// ==========================================
// PANTALLAS UI EN REALIDAD VIRTUAL (QUEST 3)
// ==========================================

let vrUIPanel = null;
let vrUICanvas = null;
let vrUIContext = null;
let vrUITexture = null;
let vrScreenState = 'selection'; // 'selection' | 'instructions' | 'result' | 'hidden'
let vrResultData = { victory: false, message: '' };

function createVRUIPanel() {
    vrUICanvas = document.createElement('canvas');
    vrUICanvas.width = 1024;
    vrUICanvas.height = 640;
    vrUIContext = vrUICanvas.getContext('2d');

    vrUITexture = new THREE.CanvasTexture(vrUICanvas);
    vrUITexture.colorSpace = THREE.SRGBColorSpace;

    const material = new THREE.MeshBasicMaterial({
        map: vrUITexture,
        transparent: true,
        depthTest: false,
        toneMapped: false,
        side: THREE.DoubleSide
    });

    const geometry = new THREE.PlaneGeometry(1.8, 1.125);
    vrUIPanel = new THREE.Mesh(geometry, material);
    vrUIPanel.renderOrder = 1000;

    // Posicionar el panel justo frente a la vista del visor
    vrUIPanel.position.set(0, 0, -1.6);
    camera.add(vrUIPanel);

    renderVRScreen();
}

function renderVRScreen() {
    if (!vrUIContext || !vrUITexture) return;

    const ctx = vrUIContext;
    const w = vrUICanvas.width;
    const h = vrUICanvas.height;

    // Fondo oscuro estilo The Last Night
    ctx.fillStyle = 'rgba(8, 8, 16, 0.94)';
    ctx.fillRect(0, 0, w, h);

    // Borde exterior
    ctx.strokeStyle = '#4551f5';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.textAlign = 'center';

    if (vrScreenState === 'selection') {
        ctx.fillStyle = '#5348b9';
        ctx.font = 'bold 18px Arial';
        ctx.fillText('LA OSCURIDAD GUARDA SUS PROPIOS SECRETOS', w / 2, 70);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 54px Arial';
        ctx.fillText('THE LAST NIGHT', w / 2, 135);

        ctx.fillStyle = '#c6b3d6';
        ctx.font = '24px Arial';
        ctx.fillText(`Personaje actual: ${selectedCharacter.toUpperCase()}`, w / 2, 230);
        ctx.fillText(`Jugador: ${playerName || 'Jugador VR'}`, w / 2, 275);

        // Instrucción de mandos para navegar
        ctx.fillStyle = '#171522';
        ctx.fillRect(w / 2 - 260, 340, 520, 65);
        ctx.strokeStyle = '#757bd1';
        ctx.strokeRect(w / 2 - 260, 340, 520, 65);
        ctx.fillStyle = '#d8d5ff';
        ctx.font = 'bold 20px Arial';
        ctx.fillText('[BOTÓN X / A] Cambiar Personaje (Mujer / Hombre)', w / 2, 380);

        ctx.fillStyle = '#4846b9';
        ctx.fillRect(w / 2 - 220, 440, 440, 75);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px Arial';
        ctx.fillText('[GATILLO DERECHO] CONTINUAR →', w / 2, 485);

    } else if (vrScreenState === 'instructions') {
        ctx.fillStyle = '#7777df';
        ctx.font = 'bold 20px Arial';
        ctx.fillText('01 / TU MISIÓN Y CONTROLES QUEST 3', w / 2, 70);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 38px Arial';
        ctx.fillText('SOBREVIVE Y ENCUENTRA LOS 4 OBJETOS', w / 2, 125);

        ctx.fillStyle = '#b9b6c9';
        ctx.font = '22px Arial';
        ctx.fillText('Stick Izquierdo: Moverse y Girar  |  Botón X: Cambiar Cámara', w / 2, 220);
        ctx.fillText('Botón A: Saltar  |  Botón B: Encender/Apagar Linterna', w / 2, 265);
        ctx.fillText('Evita mirar directamente a los fantasmas o perderás cordura.', w / 2, 330);

        ctx.fillStyle = '#4846b9';
        ctx.fillRect(w / 2 - 220, 440, 440, 75);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px Arial';
        ctx.fillText('[GATILLO DERECHO] ENTRAR A LA CASA →', w / 2, 485);

    } else if (vrScreenState === 'result') {
        ctx.fillStyle = vrResultData.victory ? '#73eaff' : '#d65b68';
        ctx.font = 'bold 58px Arial';
        ctx.fillText(
            vrResultData.victory ? '¡HAS SOBREVIVIDO!' : 'FIN DE LA PARTIDA',
            w / 2,
            190
        );

        ctx.fillStyle = '#ffffff';
        ctx.font = '26px Arial';
        ctx.fillText(vrResultData.message, w / 2, 275);

        ctx.fillStyle = '#c8c4d5';
        ctx.font = '24px Arial';
        ctx.fillText(
            `Objetos encontrados: ${collectedSanityObjects}/${totalSanityObjects}`,
            w / 2,
            335
        );

        ctx.fillStyle = '#10131b';
        ctx.fillRect(w / 2 - 200, 430, 400, 75);
        ctx.strokeStyle = '#73eaff';
        ctx.strokeRect(w / 2 - 200, 430, 400, 75);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px Arial';
        ctx.fillText('[GATILLO DERECHO] VOLVER A JUGAR', w / 2, 475);
    }

    vrUITexture.needsUpdate = true;
}



// ==========================================
// PRIMER PASO: MOSTRAR INSTRUCCIONES
// ==========================================

if (startForm) {

    startForm.addEventListener('submit', (event) => {

        event.preventDefault();

        playerName = playerNameInput.value.trim();

        if (!playerName) {

            playerNameInput.focus();
            return;

        }

        // Ocultar selección de personaje
        characterScreen.hidden = true;

        // Mostrar instrucciones
        instructionsScreen.hidden = false;

    });

}


// ==========================================
// VOLVER A SELECCIÓN DE PERSONAJE
// ==========================================

if (backToSelection) {

    backToSelection.addEventListener('click', () => {

        instructionsScreen.hidden = true;

        characterScreen.hidden = false;

    });

}


// ==========================================
// SEGUNDO PASO: COMENZAR PARTIDA
// ==========================================

if (beginGame) {

    beginGame.addEventListener('click', () => {

        // Evitar iniciar dos veces
        if (gameStarted) return;

        // Ocultar instrucciones
        instructionsScreen.hidden = true;

        // Mostrar nombre del jugador
        if (playerTag) {

            playerTag.textContent =
                `JUGADOR: ${playerName}`;

            playerTag.hidden = false;

        }

        // Crear HUD
        gameHUD = createGameHUD();

        // Crear HUD de realidad virtual
        if (!vrSanityHUD) {
            createVRSanityHUD();
        }

        updateVRSanityHUD();

        // Se mostrará únicamente al entrar en VR.
        vrSanityHUD.visible = false;

        // Activar partida
        gameStarted = true;

        // Crear objetos de cordura
        createSanityObjects();

        // Cargar personaje seleccionado
        loadCharacter();

        console.log('THE LAST NIGHT: PARTIDA INICIADA');

    });

}



// ==========================================
// CARGAR PERSONAJE
// ==========================================


function loadCharacter() {
    

    if (characterLoading || characterLoaded) return;

    characterLoading = true;

    showStatus('Preparando personaje...');

    console.time('TIEMPO PERSONAJE FBX');

    preloadCharacter(selectedCharacter)

        .then((fbx) => {

            character = fbx;

            console.timeEnd('TIEMPO PERSONAJE FBX');

            characterLoaded = true;
            characterLoading = false;

            character.scale.setScalar(1);

            character.updateMatrixWorld(true);

            // CALCULAR ESCALA
            const originalBox = new THREE.Box3()
                .setFromObject(character);

            const originalHeight =
                originalBox.getSize(new THREE.Vector3()).y;

            if (originalHeight > 0) {

                const desiredHeight = 1.7;

                const scaleFactor =
                    desiredHeight / originalHeight;

                character.scale.setScalar(scaleFactor);

            }

            character.updateMatrixWorld(true);

            // CONFIGURAR MATERIALES
            character.traverse((object) => {

                if (object.isMesh) {

                    object.castShadow = true;
                    object.receiveShadow = true;

                    if (object.material) {

                        const materials = Array.isArray(object.material)
                            ? object.material
                            : [object.material];

                        materials.forEach((material) => {

                            material.side = THREE.DoubleSide;
                            material.needsUpdate = true;

                        });

                    }

                }

            });

            // CENTRAR MODELO FBX
            const box = new THREE.Box3()
                .setFromObject(character);

            const center = box.getCenter(new THREE.Vector3());

            character.position.x -= center.x;
            character.position.z -= center.z;
            character.position.y -= box.min.y;

            // CREAR PIVOTE
            playerRoot = new THREE.Group();

            playerRoot.name = 'PlayerRoot';

            playerRoot.add(character);

            // POSICIÓN INICIAL
            playerRoot.position.set(0, 0, -6.8);

            scene.add(playerRoot);
            vrButton.style.display = '';

            // POSICIÓN INICIAL DE ROTACIÓN
            targetRotationY = playerRoot.rotation.y;
            groundY = playerRoot.position.y;

            // ALTURA REAL
            character.updateMatrixWorld(true);

            const finalBox = new THREE.Box3()
                .setFromObject(character);

            characterHeight =
                finalBox.max.y - finalBox.min.y;

            console.log('Personaje:', selectedCharacter);
            console.log('Jugador:', playerName);
            console.log('Altura:', characterHeight);
            console.log('Pivote:', playerRoot.position);

            // MEZCLADOR DE ANIMACIONES
            mixer = new THREE.AnimationMixer(character);

            mixer.addEventListener('finished', (event) => {

                if (event.action === animations.Hurt) {

                    isHurt = false;
                    updateMovementAnimation();

                }

                if (event.action === animations.Jump) {

                    if (!isJumping) {
                        updateMovementAnimation();
                    }

                }

            });

            // ACTUALIZAR CÁMARA
            console.timeEnd('TIEMPO TOTAL INICIO');

            showStatus('¡Partida iniciada!');

            // CARGAR ANIMACIONES EN SEGUNDO PLANO
           
            console.log('PERSONAJE CARGADO, INICIANDO ANIMACIONES');
            console.log('MIXER:', mixer);
            console.log('ANIMATION NAMES:', animationNames);

            loadAnimations();

        })

        .catch((error) => {

            characterLoading = false;

            console.error('Error al cargar personaje:', error);

            showStatus('Error al cargar el personaje');

            alert(
                'No se pudo cargar el personaje. ' +
                'Revisa la ruta y el nombre del archivo FBX.'
            );

        });

}


// ==========================================
// CARGAR ANIMACIONES
// ==========================================

let loadedAnimations = 0;

let animationsLoading = false;
let animationsLoaded = false;

function loadAnimations() {

    console.log('ENTRÓ A loadAnimations()');
    if (animationsLoading || animationsLoaded) return;

    animationsLoading = true;
    loadedAnimations = 0;
    

    console.time('TIEMPO ANIMACIONES');

    animationNames.forEach((name) => {

        loader.load(

            `${import.meta.env.BASE_URL}models/animations/${name}.fbx`,

            (fbx) => {

                if (!fbx.animations || fbx.animations.length === 0) {

                console.warn(`${name}.fbx no contiene animaciones`);

                loadedAnimations++;

                if (loadedAnimations === animationNames.length) {
                    animationsLoading = false;
                    animationsLoaded = true;
                    console.timeEnd('TIEMPO ANIMACIONES');
                    showStatus('Personaje y animaciones listos');
                }

                return;
            }

                const clip = fbx.animations[0];

                // ==========================================
                // CORREGIR DESPLAZAMIENTO DE LA CADERA
                // ==========================================

                if (['Walking', 'Running', 'Slow'].includes(name)) {

                    const hipsTrack = clip.tracks.find(track =>
                        track.name === 'mixamorigHips.position'
                    );

                    if (hipsTrack) {

                        const values = hipsTrack.values;

                        const initialX = values[0];
                        const initialZ = values[2];

                        for (let i = 0; i < values.length; i += 3) {

                            values[i] = initialX;
                            values[i + 2] = initialZ;

                        }

                        console.log(
                            `Desplazamiento horizontal corregido: ${name}`
                        );

                    }

                }

                if (name === 'Walking') {

                    console.log('===== REVISIÓN WALKING =====');

                    console.log('Duración:', clip.duration);

                    console.log('Cantidad de pistas:', clip.tracks.length);

                    clip.tracks.forEach((track) => {

                        console.log(
                            'Pista:',
                            track.name,
                            '| Primer valor:',
                            track.values.slice(0, 3),
                            '| Último valor:',
                            track.values.slice(-3)
                        );

                    });

                }

                
                const action = mixer.clipAction(clip);

                // ==========================================
                // CONFIGURAR TIPO DE REPETICIÓN
                // ==========================================

                if (name === 'Jump' || name === 'Hurt') {

                    // Animaciones de una sola ejecución
                    action.setLoop(THREE.LoopOnce, 1);
                    action.clampWhenFinished = true;

                } else {

                    // Animaciones continuas
                    action.setLoop(THREE.LoopRepeat, Infinity);
                    action.clampWhenFinished = false;

                }

                // ==========================================
                // MOSTRAR TRACKS DE MOVIMIENTO
                // ==========================================

                if (
                    name === 'Walking' ||
                    name === 'Running' ||
                    name === 'Slow'
                ) {

                    console.log(
                        `Tracks de ${name}:`,
                        clip.tracks.map(track => track.name)
                    );

                }

                // ==========================================
                // GUARDAR ANIMACIÓN
                // ==========================================

                animations[name] = action;

                loadedAnimations++;

                console.log(`Animación cargada: ${name}`);

                // ==========================================
                // INICIAR ANIMACIÓN IDLE
                // ==========================================

                if (name === 'Idle' && !currentAnimation) {

                    playAnimation('Idle');

                }

                // ==========================================
                // ACTUALIZAR ESTADO DE CARGA
                // ==========================================

                showStatus(
                    `Animaciones cargadas: ${loadedAnimations}/${animationNames.length}`
                );

                if (loadedAnimations === animationNames.length) {

                    animationsLoading = false;
                    animationsLoaded = true;

                    console.timeEnd('TIEMPO ANIMACIONES');

                    showStatus('Personaje y animaciones listos');

                }

                },

                undefined,

                (error) => {

                    console.error(`Error cargando animación ${name}:`, error);

                    loadedAnimations++;

                    if (loadedAnimations === animationNames.length) {

                        animationsLoading = false;
                        animationsLoaded = true;

                        console.timeEnd('TIEMPO ANIMACIONES');

                        showStatus('Personaje y animaciones listos');

                    }

                }

                );

                });

                }

// ==========================================
// REPRODUCIR ANIMACIONES CON TRANSICIONES
// ==========================================
    

function playAnimation(name) {

    const nextAction = animations[name];

    if (!nextAction) {
        return;
    }

    // Si ya está reproduciéndose, no reiniciarla.
    if (
        currentAnimation === name &&
        nextAction.isRunning()
    ) {
        return;
    }

    const previousAction = currentAnimation
        ? animations[currentAnimation]
        : null;

    nextAction.enabled = true;
    nextAction.setEffectiveWeight(1);
    nextAction.setEffectiveTimeScale(1);

    // Reiniciar solamente cuando entramos
    // en una animación diferente.
    nextAction.reset();

    nextAction.play();

    if (previousAction && previousAction !== nextAction) {

        nextAction.crossFadeFrom(
            previousAction,
            0.35,
            true
        );

    } else {

        nextAction.fadeIn(0.35);

    }

    currentAnimation = name;
}


// ==========================================
// ANIMACIONES AUTOMÁTICAS
// ==========================================

function updateMovementAnimation() {

    if (isJumping || isHurt || manualAnimation) return;

    if (isMovingBackward) {

        playAnimation('Slow');

    } else if (isMoving && isRunning) {

        playAnimation('Running');

    } else if (isMoving) {

        playAnimation('Walking');

    } else {

        playAnimation('Idle');

    }

}

// ==========================================
// CAMBIAR CÁMARA
// ==========================================


function updateCamera(delta = 1 / 60) {

    if (!playerRoot || !character) return;

    const playerPosition = playerRoot.position.clone();

    const playerQuaternion = new THREE.Quaternion();
    playerRoot.getWorldQuaternion(playerQuaternion);

    let desiredPosition;
    let desiredTarget;

    if (cameraMode === 'third') {

        character.visible = true;

        desiredTarget = playerPosition.clone();
        desiredTarget.y += cameraLookHeight;

        const offset = new THREE.Vector3(
            0,
            cameraHeight,
            -cameraDistance
        );

        offset.applyQuaternion(playerQuaternion);

        const idealPosition = playerPosition.clone().add(offset);

        const direction = new THREE.Vector3()
            .subVectors(idealPosition, desiredTarget)
            .normalize();

        const desiredDistance = desiredTarget.distanceTo(idealPosition);

        const safeDistance = getCameraSafeDistance(
            desiredTarget,
            direction,
            desiredDistance
        );

        desiredPosition = desiredTarget.clone().addScaledVector(
            direction,
            safeDistance
        );

    } else {

        character.visible = false;

        desiredPosition = playerPosition.clone();
        desiredPosition.y += characterHeight * 0.88;

        const forward = new THREE.Vector3(0, 0, 1);
        forward.applyQuaternion(playerQuaternion);

        desiredTarget = desiredPosition.clone()
            .addScaledVector(forward, 5);

    }

    // Primera colocación de cámara
    if (!cameraInitialized) {

        cameraSmoothPosition.copy(desiredPosition);
        cameraSmoothTarget.copy(desiredTarget);

        cameraInitialized = true;

    } else {

        // Suavizar movimiento y orientación
        const smooth = 1 - Math.exp(
            -cameraSmoothFactor * delta
        );

        cameraSmoothPosition.lerp(
            desiredPosition,
            smooth
        );

        cameraSmoothTarget.lerp(
            desiredTarget,
            smooth
        );

    }

    camera.position.copy(cameraSmoothPosition);
    camera.lookAt(cameraSmoothTarget);

}

// ==========================================
// CAMBIAR CÁMARA
// ==========================================

function toggleCamera() {

    if (!playerRoot || !character) return;

    cameraMode =
        cameraMode === 'third' ? 'first' : 'third';

    // Reiniciar suavizado para evitar movimientos bruscos
    cameraInitialized = false;

    updateCamera(1 / 60);

    console.log(
        'Cámara:',
        cameraMode === 'third'
            ? 'Tercera persona'
            : 'Primera persona'
    );

}

// ==========================================
// BOTONES DE ANIMACIÓN
// ==========================================

document.querySelectorAll('[data-animation]').forEach((button) => {

    button.addEventListener('click', () => {

        const animationName = button.dataset.animation;

        if (!animations[animationName]) {

            showStatus(`Animación ${animationName} no disponible`);
            return;

        }

        // DAÑO
        if (animationName === 'Hurt') {

            manualAnimation = false;

            isJumping = false;
            verticalVelocity = 0;

            isHurt = true;

            playAnimation('Hurt');

            return;

        }

        // SALTO
        if (animationName === 'Jump') {

            if (!isJumping && !isHurt) {

                manualAnimation = false;

                isJumping = true;
                verticalVelocity = jumpForce;

                playAnimation('Jump');

            }

            return;

        }

        // RESTO DE ANIMACIONES
        isHurt = false;
        isJumping = false;

        verticalVelocity = 0;

        manualAnimation = true;

        playAnimation(animationName);

        showStatus(`Animación seleccionada: ${animationName}`);

    });

});


// ==========================================
// CONTROLES META QUEST 3 - WEBXR
// ==========================================

const vrControls = {
    forward: false,
    backward: false,
    turnLeft: false,
    turnRight: false,
    jump: false,
    flashlight: false
};

const vrDeadZone = 0.30;
const vrTurnSpeed = 1.2;

let previousVRJump = false;
let previousVRFlashlight = false;
let previousVRCamera = false;
let previousVRTrigger = false;

// Detectar los mandos conectados
function updateVRControls(delta) {

    if (!renderer.xr.isPresenting) {

        Object.keys(vrControls).forEach(key => {
            vrControls[key] = false;
        });

        previousVRJump = false;
        previousVRFlashlight = false;

        return;
    }

    const session = renderer.xr.getSession();

    if (!session) return;

    const inputSources = session.inputSources;

    let leftController = null;
    let rightController = null;

    for (const source of inputSources) {

        if (source.handedness === 'left') {
            leftController = source;
        }

        if (source.handedness === 'right') {
            rightController = source;
        }

    }

    // Si estamos en una pantalla de menú dentro de VR
    if (vrUIPanel && vrScreenState !== 'hidden') {
        vrUIPanel.visible = true;

        const rightTrigger = rightController?.gamepad?.buttons[0]?.pressed || false;
        const btnX = leftController?.gamepad?.buttons[4]?.pressed || false;
        const btnA = rightController?.gamepad?.buttons[4]?.pressed || false;

        // Cambiar personaje en pantalla de selección
        if (vrScreenState === 'selection' && ((btnX && !previousVRCamera) || (btnA && !previousVRJump))) {
            selectedCharacter = selectedCharacter === 'mujer' ? 'hombre' : 'mujer';
            preloadCharacter(selectedCharacter);
            renderVRScreen();
        }

        // Avanzar pantalla con el gatillo derecho (Index Trigger)
        if (rightTrigger && !previousVRTrigger) {
            if (vrScreenState === 'selection') {
                vrScreenState = 'instructions';
                if (characterScreen) characterScreen.hidden = true;
                renderVRScreen();
            } else if (vrScreenState === 'instructions') {
                vrScreenState = 'hidden';
                vrUIPanel.visible = false;
                // Disparar el inicio de partida existente
                if (beginGame) beginGame.click();
            } else if (vrScreenState === 'result') {
                window.location.reload();
            }
        }

        previousVRTrigger = rightTrigger;
        previousVRCamera = btnX;
        previousVRJump = btnA;
        return; // Evita que el personaje se mueva mientras lee los menús
    }

    // ======================================
    // PALANCA IZQUIERDA
    // ======================================

    let axisX = 0;
    let axisY = 0;

    if (leftController?.gamepad) {

        const axes = leftController.gamepad.axes;

        console.log(
            'JOYSTICK IZQUIERDO:',
            Array.from(axes)
        );

        // Lectura de los ejes del joystick izquierdo
        axisX = axes[2] ?? 0;
        axisY = -(axes[3] ?? 0);

        // Zona muerta
        axisX = Math.abs(axisX) > vrDeadZone ? axisX : 0;
        axisY = Math.abs(axisY) > vrDeadZone ? axisY : 0;
    }

        // Movimiento hacia delante y atrás
        vrControls.forward = axisY < -vrDeadZone;
        vrControls.backward = axisY > vrDeadZone;

        // Giro del personaje
        vrControls.turnLeft = axisX < -vrDeadZone;
        vrControls.turnRight = axisX > vrDeadZone;

    // ======================================
    // CAMBIAR VISTA - BOTÓN X DEL CONTROL IZQUIERDO
    // ======================================

    let cameraPressed = false;

    if (leftController?.gamepad) {
        cameraPressed = leftController.gamepad.buttons[4]?.pressed || false;
    }

    if (
        cameraPressed &&
        !previousVRCamera &&
        playerRoot &&
        character
    ) {
        cameraMode = cameraMode === 'third' ? 'first' : 'third';
        character.visible = cameraMode === 'third';

        console.log(
            'Cámara VR:',
            cameraMode === 'third' ? 'Tercera persona' : 'Primera persona'
        );
    }

    previousVRCamera = cameraPressed;

    // ======================================
    // BOTONES DEL CONTROL DERECHO
    // ======================================

    let jumpPressed = false;
    let flashlightPressed = false;

    if (rightController?.gamepad) {

        const buttons = rightController.gamepad.buttons;

        // A = botón 4
        // B = botón 5
        jumpPressed = buttons[4]?.pressed || false;
        flashlightPressed = buttons[5]?.pressed || false;

    }

    vrControls.jump = jumpPressed;
    vrControls.flashlight = flashlightPressed;

    // ======================================
    // SALTO - SOLO AL PRESIONAR
    // ======================================

    if (
        jumpPressed &&
        !previousVRJump &&
        playerRoot &&
        !isJumping &&
        !isHurt
    ) {

        manualAnimation = false;

        isJumping = true;
        verticalVelocity = jumpForce;

        playAnimation('Jump');

    }

    previousVRJump = jumpPressed;

    // ======================================
    // LINTERNA - SOLO AL PRESIONAR
    // ======================================

    if (
        flashlightPressed &&
        !previousVRFlashlight &&
        playerRoot
    ) {

        toggleFlashlight();

    }

    previousVRFlashlight = flashlightPressed;

}


// ==========================================
// CONTROLES DE TECLADO
// ==========================================

window.addEventListener('keydown', (event) => {

    if ([
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'Space'
    ].includes(event.code)) {

        event.preventDefault();

    }

    keys[event.code] = true;

    if (event.repeat) return;

    // ENCENDER Y APAGAR LINTERNA
if (
    event.code === 'KeyF' &&
    playerRoot &&
    document.activeElement !== playerNameInput
) {

    toggleFlashlight();

}

    // GIRO DE 90 GRADOS
    if (event.code === 'ArrowLeft') {

        targetRotationY += Math.PI / 2;

    }

    if (event.code === 'ArrowRight') {

        targetRotationY -= Math.PI / 2;

    }

    // SALTO
    if (
        event.code === 'Space' &&
        playerRoot &&
        !isJumping &&
        !isHurt
    ) {

        manualAnimation = false;

        isJumping = true;
        verticalVelocity = jumpForce;

        playAnimation('Jump');

    }

    // CAMBIAR CÁMARA
    if (event.code === 'KeyC') {

        toggleCamera();

    }

});

window.addEventListener('keyup', (event) => {

    keys[event.code] = false;

});

window.addEventListener('blur', () => {

    Object.keys(keys).forEach((key) => {

        keys[key] = false;

    });

});

// ==========================================
// INTERACCIÓN FÍSICA CON OBJETOS
// ==========================================

const pushedObjects = new Set();

function pushObject(object, direction) {

    if (!object.dynamic || !object.body) return;

    // Evitar aplicar fuerza repetidamente
    // mientras el personaje sigue tocando el objeto.
    if (pushedObjects.has(object)) return;

    pushedObjects.add(object);

    const force = 2.5;

    object.body.applyImpulse(
        {
            x: direction.x * force,
            y: 0.4,
            z: direction.z * force
        },
        true
    );

    object.body.wakeUp();

}

// ==========================================
// COLISIONES DEL JUGADOR
// ==========================================

function checkWallCollision(position, movementDirection = null) {

    const playerRadius = 0.32;

    const playerBox = new THREE.Box3(
        new THREE.Vector3(
            position.x - playerRadius,
            position.y,
            position.z - playerRadius
        ),
        new THREE.Vector3(
            position.x + playerRadius,
            position.y + characterHeight,
            position.z + playerRadius
        )
    );

    // ======================================
    // PAREDES
    // ======================================

    for (const collider of houseColliders) {

        const wall = collider.box;

        if (!wall || wall.isEmpty()) continue;

        if (playerBox.intersectsBox(wall)) {
            return true;
        }

    }


    // ======================================
    // ÁRBOLES DEL EXTERIOR
    // ======================================

    for (const treeBox of treeColliders) {

        if (!treeBox || treeBox.isEmpty()) continue;

        if (playerBox.intersectsBox(treeBox)) {
            return true;
        }

    }

    // ======================================
    // OBJETOS
    // ======================================

    if (updatePhysicalObjects?.objects) {

        for (const object of updatePhysicalObjects.objects) {

            if (!object.visualGroup) continue;

            const objectBox = new THREE.Box3()
                .setFromObject(object.visualGroup);

            if (objectBox.isEmpty()) continue;

            if (!playerBox.intersectsBox(objectBox)) {

                pushedObjects.delete(object);
                continue;

            }

            // Permitir pasar por encima de una mesa
            // cuando los pies del personaje ya están arriba.
            const standingAbove =
                playerBox.min.y >= objectBox.max.y - 0.12;

            if (standingAbove) continue;

            // Si es dinámico, intentar empujarlo.
            if (object.dynamic && movementDirection) {

                pushObject(object, movementDirection);

            }

            // El personaje se detiene ante el objeto.
            return true;

        }

    }

    return false;

}

// ==========================================
// ESCALERAS
// ==========================================

function updateStairs(previousPosition) {
    if (!playerRoot || isJumping || !previousPosition) return false;

    const stairMinX = -1.1;
    const stairMaxX = 1.1;
    const stairStartZ = -6.325;
    const stairEndZ = 1.475;

    const stairBottomY = 0; 
    const stairTopY = 4.15;

    const x = playerRoot.position.x;
    const z = playerRoot.position.z;

    const insideStairs =
        x >= stairMinX &&
        x <= stairMaxX &&
        z >= stairStartZ &&
        z <= stairEndZ;

    if (!insideStairs) return false;

    const progress = THREE.MathUtils.clamp(
        (z - stairStartZ) / (stairEndZ - stairStartZ),
        0,
        1
    );

    const stairY = THREE.MathUtils.lerp(
        stairBottomY,
        stairTopY,
        progress
    );

    // Evita subir al personaje si está caminando debajo
    // de las escaleras, lejos de la altura de los escalones.
    const heightDifference = Math.abs(
        stairY - previousPosition.y
    );

    if (heightDifference > 0.35) {
        return false;
    }

    playerRoot.position.y = stairY;
    groundY = stairY;
    verticalVelocity = 0;

    return true;
}




// ==========================================
// MOVIMIENTO DEL JUGADOR
// ==========================================

function updateMovement(delta) {

    if (!gameStarted || gameFinished || !playerRoot || isHurt) return;

    const forward = keys['ArrowUp'] || vrControls.forward;
    const backward = !forward && (
        keys['ArrowDown'] || vrControls.backward
    );
    isMoving = forward || backward;
    isMovingBackward = backward && !forward;
    isRunning = forward && (
        keys['ShiftLeft'] ||
        keys['ShiftRight']
    );

    if (isMoving) {

        manualAnimation = false;

    }

    
    // ======================================
    // ROTACIÓN DEL PERSONAJE
    // ======================================

    // GIRO CON LA PALANCA VR
    if (renderer.xr.isPresenting) {

        if (vrControls.turnLeft) {
            targetRotationY += vrTurnSpeed * delta;
        }

        if (vrControls.turnRight) {
            targetRotationY -= vrTurnSpeed * delta;
        }

    }

    // GIRO SUAVE COMPARTIDO POR TECLADO Y VR
    const angleDifference = Math.atan2(
        Math.sin(targetRotationY - playerRoot.rotation.y),
        Math.cos(targetRotationY - playerRoot.rotation.y)
    );

    const rotationStep = rotationSpeed * delta;

    playerRoot.rotation.y += THREE.MathUtils.clamp(
        angleDifference,
        -rotationStep,
        rotationStep
    );


    // ======================================
    // MOVIMIENTO
    // ======================================

    const previousPosition = playerRoot.position.clone();
    if (isMoving) {

        const direction = new THREE.Vector3(0, 0, 1);

        direction.applyQuaternion(playerRoot.quaternion);

        let speed = moveSpeed;

        if (isRunning) {

            speed = runSpeed;

        }

        if (isMovingBackward) {

            speed = moveSpeed * 0.7;

        }

        const movement =
            speed * delta * (isMovingBackward ? -1 : 1);

        const nextPosition = playerRoot.position.clone();

        nextPosition.addScaledVector(direction, movement);

        // COLISIÓN X
        const testX = nextPosition.clone();

        testX.z = playerRoot.position.z;

        const directionX = new THREE.Vector3(
            movement > 0 ? direction.x : -direction.x,
            0,
            0
        );

        if (!checkWallCollision(testX, directionX)) {

            playerRoot.position.x = testX.x;

        }

        // COLISIÓN Z
        const testZ = nextPosition.clone();

        testZ.x = playerRoot.position.x;

        const directionZ = new THREE.Vector3(
            0,
            0,
            movement > 0 ? direction.z : -direction.z
        );

        if (!checkWallCollision(testZ, directionZ)) {

            playerRoot.position.z = testZ.z;

        }

    }

   const onStairs = updateStairs(previousPosition);

    if (!isJumping && !onStairs) {

    const upperFloor = getUpperFloorSurface(
        playerRoot.position
    );

    const tableTop = getTableSurface(
        playerRoot.position
    );

    if (upperFloor !== null && playerRoot.position.y > 2) {

        groundY = upperFloor;
        playerRoot.position.y = upperFloor;
        verticalVelocity = 0;

    } else if (tableTop !== null && tableTop > groundY) {

        groundY = tableTop;

    } else if (groundY > 0.05) {

        isJumping = true;
        verticalVelocity = 0;
        groundY = 0;

    }

}

    updateMovementAnimation();

}

function getUpperFloorSurface(position) {

    const x = position.x;
    const z = position.z;

    // Piso izquierdo
    const leftFloor =
        x >= -12 &&
        x <= -1.5 &&
        z >= -10 &&
        z <= 10;

    // Piso derecho
    const rightFloor =
        x >= 1.5 &&
        x <= 12 &&
        z >= -10 &&
        z <= 10;

    // Piso frontal y descanso de escaleras
    const frontFloor =
        x >= -1.5 &&
        x <= 1.5 &&
        z >= 1.05 &&
        z <= 10;

    // Piso trasero
    const backFloor =
        x >= -1.5 &&
        x <= 1.5 &&
        z >= -10 &&
        z <= -7;

    if (
        leftFloor ||
        rightFloor ||
        frontFloor ||
        backFloor
    ) {
        return 4.15;
    }

    return null;
}


// ==========================================
// DETECTAR SUPERFICIES PARA SUBIR
// ==========================================

function getTableSurface(position) {

    if (!updatePhysicalObjects?.objects) return null;

    for (const object of updatePhysicalObjects.objects) {

        if (object.name !== 'Mesa') continue;

        const box = new THREE.Box3()
            .setFromObject(object.visualGroup);

        const radius = 0.32;

        const inside =
            position.x + radius > box.min.x &&
            position.x - radius < box.max.x &&
            position.z + radius > box.min.z &&
            position.z - radius < box.max.z;

        if (inside) {
            return box.max.y;
        }

    }

    return null;

}

// ==========================================
// SALTO Y ATERRIZAJE SOBRE OBJETOS
// ==========================================

function updateJump(delta) {

    if (!playerRoot || !isJumping) return;

    const previousY = playerRoot.position.y;

    verticalVelocity -= gravity * delta;

    playerRoot.position.y += verticalVelocity * delta;

    const tableTop = getTableSurface(playerRoot.position);

    // Detectar aterrizaje sobre la mesa
    if (
        tableTop !== null &&
        verticalVelocity < 0 &&
        previousY >= tableTop - 0.05 &&
        playerRoot.position.y <= tableTop
    ) {

        playerRoot.position.y = tableTop;

        groundY = tableTop;

        verticalVelocity = 0;

        isJumping = false;

        updateMovementAnimation();

        return;

    }

    // Aterrizaje en el suelo
    if (playerRoot.position.y <= groundY) {

        playerRoot.position.y = groundY;

        verticalVelocity = 0;

        isJumping = false;

        updateMovementAnimation();

    }

}

// ==========================================
// BUCLE PRINCIPAL
// ==========================================
const clock = new THREE.Clock();
function animate() {

    const delta = Math.min(clock.getDelta(), 0.05);

    if (mixer) {
        mixer.update(delta);
    }

    // Leer los controles de Meta Quest 3
    updateVRControls(delta);

    // Mostrar HUD solamente dentro de las gafas
    if (vrSanityHUD) {

        vrSanityHUD.visible =
            gameStarted &&
            !gameFinished &&
            renderer.xr.isPresenting;

    }

    // Movimiento del personaje (teclado y VR)
    updateMovement(delta);
    updateSanityObjects(delta);
    // Actualizar temporizador y condiciones de victoria/derrota
    updateGameSystems(delta);
    // Sincronizar el HUD de realidad virtual
    updateVRSanityHUD();
    updateJump(delta);

    // La cámara de escritorio solo se actualiza fuera de VR
    if (playerRoot) {

    if (renderer.xr.isPresenting) {

        // El visor acompaña la posición del jugador
        vrCameraRig.position.copy(playerRoot.position);
        vrCameraRig.rotation.y = playerRoot.rotation.y;

        if (cameraMode === 'first') {

            // Primera persona
            camera.position.set(
                0,
                characterHeight * 0.88,
                0
            );

            if (character) {
                character.visible = false;
            }

        } else {

            // Tercera persona
            camera.position.set(
                0,
                1.25,
                -2.5
            );

            if (character) {
                character.visible = true;
            }
        }

    } else {

        updateCamera(delta);

    }

    updateFlashlight();
}

    updateDynamicFog();

    // Actualizar fantasmas
    updateGhost(delta);

    physicsWorld.step();

    updatePhysicalObjects();

    renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);


// ==========================================
// ACTUALIZAR NIEBLA SEGÚN DISTANCIA DE LA CASA
// ==========================================

function updateDynamicFog() {

    if (!playerRoot || !scene.fog) return;

    const distance = Math.sqrt(
        Math.pow(playerRoot.position.x, 2) +
        Math.pow(playerRoot.position.z, 2)
    );

    const intensity = THREE.MathUtils.clamp(
        (distance - 9) / 30,
        0,
        1
    );

    scene.fog.near = THREE.MathUtils.lerp(
        18,
        5,
        intensity
    );

    scene.fog.far = THREE.MathUtils.lerp(
        65,
        22,
        intensity
    );

}

// ==========================================
// AJUSTAR VENTANA
// ==========================================

window.addEventListener('resize', () => {

    camera.aspect = window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

});

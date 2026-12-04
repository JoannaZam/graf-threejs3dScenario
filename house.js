import * as THREE from 'three';

export function createAbandonedHouse(scene) {

    const house = new THREE.Group();
    house.name = 'AbandonedHouse';


// =====================================
// TEXTURAS PROCEDURALES
// =====================================

function createWoodTexture() {

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#493d32';
    ctx.fillRect(0, 0, 512, 512);

    const plankHeight = 64;

    for (let y = 0; y < 512; y += plankHeight) {

        const tones = [
            '#504338',
            '#473a30',
            '#55473a',
            '#40352c'
        ];

        const tone = tones[
            Math.floor(Math.random() * tones.length)
        ];

        ctx.fillStyle = tone;
        ctx.fillRect(0, y, 512, plankHeight - 3);

        ctx.fillStyle = 'rgba(20, 16, 12, 0.65)';
        ctx.fillRect(0, y + plankHeight - 3, 512, 4);

        for (let i = 0; i < 25; i++) {

            const x = Math.random() * 512;
            const lineY = y + Math.random() * plankHeight;
            const length = 20 + Math.random() * 110;

            ctx.strokeStyle = Math.random() > 0.5
                ? 'rgba(20, 15, 11, 0.24)'
                : 'rgba(190, 170, 145, 0.09)';

            ctx.lineWidth = 1 + Math.random();

            ctx.beginPath();
            ctx.moveTo(x, lineY);
            ctx.lineTo(x + length, lineY + Math.random() * 2);
            ctx.stroke();
        }

        for (let i = 0; i < 12; i++) {

            const x = Math.random() * 512;
            const lineY = y + Math.random() * plankHeight;

            ctx.fillStyle = 'rgba(15, 12, 10, 0.12)';

            ctx.fillRect(
                x,
                lineY,
                15 + Math.random() * 35,
                1 + Math.random() * 3
            );
        }
    }

    for (let i = 0; i < 8; i++) {

        const x = Math.random() * 512;
        const y = Math.random() * 512;

        ctx.strokeStyle = 'rgba(20, 15, 11, 0.3)';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.ellipse(x, y, 7, 3, 0, 0, Math.PI * 2);
        ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4);

    return texture;
}


function createDirtyWallTexture() {

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;

    const ctx = canvas.getContext('2d');

    // Gris verdoso suave
    ctx.fillStyle = '#77796f';
    ctx.fillRect(0, 0, 512, 512);

    // Manchas pequeñas y difuminadas
    for (let i = 0; i < 85; i++) {

        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const radius = 12 + Math.random() * 35;

        const gradient = ctx.createRadialGradient(
            x, y, 1,
            x, y, radius
        );

        gradient.addColorStop(
            0,
            'rgba(45, 53, 43, 0.20)'
        );

        gradient.addColorStop(
            1,
            'rgba(45, 53, 43, 0)'
        );

        ctx.fillStyle = gradient;

        ctx.fillRect(
            x - radius,
            y - radius,
            radius * 2,
            radius * 2
        );
    }

    // Escurrimientos muy discretos
    for (let i = 0; i < 16; i++) {

        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const height = 20 + Math.random() * 65;

        ctx.strokeStyle = 'rgba(35, 45, 37, 0.12)';
        ctx.lineWidth = 1 + Math.random() * 3;

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(
            x + Math.random() * 4 - 2,
            y + height
        );

        ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    texture.repeat.set(3, 2);

    return texture;
}



// Creamos las texturas una sola vez
const woodTexture = createWoodTexture();
const wallTexture = createDirtyWallTexture();



    // =====================================
    // MATERIALES
    // =====================================
   
    const materials = {

        // MADERA VIEJA DEL PISO
        
        floor: new THREE.MeshStandardMaterial({
            map: woodTexture,
            color: 0xb0a090,
            roughness: 1,
            metalness: 0
        }),

        upperFloor: new THREE.MeshStandardMaterial({
            map: woodTexture,
            color: 0x999080,
            roughness: 1,
            metalness: 0
        }),

       wall: new THREE.MeshStandardMaterial({
        map: wallTexture,
        color: 0xffffff,
        roughness: 1,
        metalness: 0,
        side: THREE.DoubleSide
    }),

        stairs: new THREE.MeshStandardMaterial({
            map: woodTexture,
            color: 0x807568,
            roughness: 1,
            metalness: 0
        })

    };

    // =====================================
    // SISTEMA DE COLISIONES
    // =====================================

    const colliders = [];

    // =====================================
    // DECORACIÓN DEL INTERIOR
    // Solo visual, no modifica las colisiones
    // =====================================

    const decorMaterials = {
        darkWood: new THREE.MeshStandardMaterial({
            color: 0x30251d,
            roughness: 1
        }),

        oldWood: new THREE.MeshStandardMaterial({
            color: 0x574332,
            roughness: 1
        }),

        fabric: new THREE.MeshStandardMaterial({
            color: 0x51464a,
            roughness: 1
        }),

        dirtyFabric: new THREE.MeshStandardMaterial({
            color: 0x777064,
            roughness: 1
        }),

        metal: new THREE.MeshStandardMaterial({
            color: 0x292d2d,
            roughness: 0.9,
            metalness: 0.15
        }),

        frame: new THREE.MeshStandardMaterial({
            color: 0x241c17,
            roughness: 1
        })
    };


    // =====================================
    // FUNCIONES AUXILIARES
    // =====================================

    function addBox(
        name,
        x,
        y,
        z,
        width,
        height,
        depth,
        material
    ) {

        const geometry = new THREE.BoxGeometry(
            width,
            height,
            depth
        );

        const mesh = new THREE.Mesh(geometry, material);

        mesh.name = name;
        mesh.position.set(x, y, z);

        mesh.castShadow = true;
        mesh.receiveShadow = true;

        house.add(mesh);

        return mesh;
    }

    

function addWall(
    name,
    x,
    y,
    z,
    width,
    height,
    depth
) {

    const wallMaterial = materials.wall.clone();

    wallMaterial.side = THREE.DoubleSide;
    wallMaterial.depthWrite = true;
    wallMaterial.depthTest = true;

    const wall = addBox(
        name,
        x,
        y,
        z,
        width,
        height,
        depth,
        wallMaterial
    );

    // No forzar renderOrder.
    // Three.js gestionará la profundidad normalmente.

    const box = new THREE.Box3().setFromObject(wall);

    colliders.push({
        box: box
    });

    return wall;
}


// =====================================
// FUNCIÓN PARA CREAR VENTANAS
// =====================================

function addWindow(x, y, z, width, height, rotation = 0) {

    const windowGroup = new THREE.Group();

    const glass = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, 0.08),
        new THREE.MeshStandardMaterial({
            color: 0x252b30,
            roughness: 0.3,
            metalness: 0.2
        })
    );

    windowGroup.add(glass);

    const frameMaterial = new THREE.MeshStandardMaterial({
        color: 0x382b20,
        roughness: 1
    });

    const frameThickness = 0.12;

    const left = new THREE.Mesh(
        new THREE.BoxGeometry(
            frameThickness,
            height + 0.15,
            0.15
        ),
        frameMaterial
    );

    left.position.x = -width / 2;
    windowGroup.add(left);

    const right = left.clone();
    right.position.x = width / 2;
    windowGroup.add(right);

    const top = new THREE.Mesh(
        new THREE.BoxGeometry(
            width + 0.15,
            frameThickness,
            0.15
        ),
        frameMaterial
    );

    top.position.y = height / 2;
    windowGroup.add(top);

    const bottom = top.clone();
    bottom.position.y = -height / 2;
    windowGroup.add(bottom);

    windowGroup.position.set(x, y, z);
    windowGroup.rotation.y = rotation;

    house.add(windowGroup);
}

    // =====================================
    // DIMENSIONES GENERALES
    // =====================================

    const houseWidth = 24;
    const houseDepth = 20;

    const wallHeight = 4;
    const wallThickness = 0.25;

    const groundY = 0;
    const upperY = 4;

    // =====================================
    // SUELO
    // =====================================

    addBox(
        'GroundFloor',
        0,
        -0.15,
        0,
        houseWidth,
        0.3,
        houseDepth,
        materials.floor
    );

    // =====================================
    // SEGUNDO PISO
    // =====================================

    addBox(
        'UpperFloor_Left',
        -6.75,
        upperY,
        0,
        10.5,
        0.3,
        20,
        materials.upperFloor
    );

    addBox(
        'UpperFloor_Right',
        6.75,
        upperY,
        0,
        10.5,
        0.3,
        20,
        materials.upperFloor
    );

    addBox(
        'UpperFloor_Front',
        0,
        upperY,
        6,
        3,
        0.3,
        8,
        materials.upperFloor
    );

    addBox(
        'UpperFloor_Back',
        0,
        upperY,
        -8.5,
        3,
        0.3,
        3,
        materials.upperFloor
    );

    // =====================================
    // PAREDES EXTERIORES - PLANTA BAJA
    // =====================================

    addWall(
        'BackWall_Ground',
        0,
        2,
        -houseDepth / 2,
        houseWidth,
        wallHeight,
        wallThickness
    );

    addWall(
        'LeftWall_Ground',
        -houseWidth / 2,
        2,
        0,
        wallThickness,
        wallHeight,
        houseDepth
    );

    addWall(
        'RightWall_Ground',
        houseWidth / 2,
        2,
        0,
        wallThickness,
        wallHeight,
        houseDepth
    );

    addWall(
        'FrontWall_Left',
        -8,
        2,
        houseDepth / 2,
        8,
        wallHeight,
        wallThickness
    );

    addWall(
        'FrontWall_Right',
        8,
        2,
        houseDepth / 2,
        8,
        wallHeight,
        wallThickness
    );

    addWall(
        'EntranceTop',
        0,
        3.1,
        houseDepth / 2,
        2.5,
        1.8,
        wallThickness
    );

    // =====================================
    // PAREDES EXTERIORES - PLANTA ALTA
    // =====================================

    const secondWallY = upperY + wallHeight / 2;

    addWall(
        'BackWall_Upper',
        0,
        secondWallY,
        -houseDepth / 2,
        houseWidth,
        wallHeight,
        wallThickness
    );

    addWall(
        'LeftWall_Upper',
        -houseWidth / 2,
        secondWallY,
        0,
        wallThickness,
        wallHeight,
        houseDepth
    );

    addWall(
        'RightWall_Upper',
        houseWidth / 2,
        secondWallY,
        0,
        wallThickness,
        wallHeight,
        houseDepth
    );

    addWall(
        'FrontWall_Upper_Left',
        -8,
        secondWallY,
        houseDepth / 2,
        8,
        wallHeight,
        wallThickness
    );

    addWall(
        'FrontWall_Upper_Right',
        8,
        secondWallY,
        houseDepth / 2,
        8,
        wallHeight,
        wallThickness
    );

    addWall(
        'FrontWall_Upper_Center',
        0,
        secondWallY,
        houseDepth / 2,
        2.5,
        wallHeight,
        wallThickness
    );

    // =====================================
    // DISTRIBUCIÓN INTERIOR - PLANTA BAJA
    // =====================================
    
    
    // =====================================
    // PASILLO CON ENTRADAS A LAS HABITACIONES
    // =====================================

    // Pared izquierda: entrada central
    addWall('GroundHall_Left_Back', -2, 2, -5, 0.2, 4, 6);
    addWall('GroundHall_Left_Front', -2, 2, 5, 0.2, 4, 6);

    // Pared derecha: entrada central
    addWall('GroundHall_Right_Back', 2, 2, -5, 0.2, 4, 6);
    addWall('GroundHall_Right_Front', 2, 2, 5, 0.2, 4, 6);


    addWall(
        'LeftRoom_Divider1',
        -7,
        2,
        -4,
        10,
        4,
        0.2
    );

    addWall(
        'LeftRoom_Divider2',
        -7,
        2,
        3,
        10,
        4,
        0.2
    );

    addWall(
        'RightRoom_Divider1',
        7,
        2,
        -4,
        10,
        4,
        0.2
    );

    addWall(
        'RightRoom_Divider2',
        7,
        2,
        3,
        10,
        4,
        0.2
    );

    // =====================================
    // DISTRIBUCIÓN INTERIOR - PLANTA ALTA
    // =====================================

    addWall(
        'UpperHall_Left',
        -2,
        6,
        0,
        0.2,
        4,
        16
    );

    addWall(
        'UpperHall_Right',
        2,
        6,
        0,
        0.2,
        4,
        16
    );

    addWall(
        'UpperRoom_Divider1',
        -7,
        6,
        -4,
        10,
        4,
        0.2
    );

    addWall(
        'UpperRoom_Divider2',
        7,
        6,
        -4,
        10,
        4,
        0.2
    );

    // =====================================
    // VENTANAS
    // =====================================

    addWindow(-12.15, 2.2, -5, 2.5, 1.6, Math.PI / 2);
    addWindow(-12.15, 2.2, 5, 2.5, 1.6, Math.PI / 2);

    addWindow(12.15, 2.2, -5, 2.5, 1.6, Math.PI / 2);
    addWindow(12.15, 2.2, 5, 2.5, 1.6, Math.PI / 2);

    addWindow(-12.15, 6.2, -5, 2.5, 1.6, Math.PI / 2);
    addWindow(12.15, 6.2, -5, 2.5, 1.6, Math.PI / 2);

    // =====================================
    // ESCALERAS
    // =====================================

    const stairCount = 12;
    const stairWidth = 2.2;
    const stairHeight = 0.35;
    const stairDepth = 0.65;

    for (let i = 0; i < stairCount; i++) {

        const step = new THREE.Mesh(
            new THREE.BoxGeometry(
                stairWidth,
                stairHeight,
                stairDepth
            ),
            materials.stairs
        );

        step.name = `Stair_${i + 1}`;

        step.position.set(
            0,
            0.16 + i * stairHeight,
            -6 + i * stairDepth
        );

        step.castShadow = true;
        step.receiveShadow = true;

        house.add(step);
    }

    // =====================================
    // DESCANSO PARA CONECTAR CON EL SEGUNDO PISO
    // =====================================

    addBox(
        'StairLanding',
        0,
        4,
        1.8,
        2.2,
        0.3,
        1.4,
        materials.upperFloor
    );

    // =====================================
    // PUERTA PRINCIPAL
    // =====================================

    addBox(
        'MainDoor',
        0,
        1.1,
        9.9,
        2.2,
        2.2,
        0.15,
        materials.stairs
    );

    
    // =====================================
    // CASA ABANDONADA - DECORACIÓN EXTRA
    // =====================================

    // Materiales adicionales
    const extraMaterials = {
        roof: new THREE.MeshStandardMaterial({
            color: 0x292a27,
            roughness: 1
        }),

        rusty: new THREE.MeshStandardMaterial({
            color: 0x49352b,
            roughness: 1,
            metalness: 0.1
        }),

        cloth: new THREE.MeshStandardMaterial({
            color: 0x625b50,
            roughness: 1,
            side: THREE.DoubleSide
        }),

        dirty: new THREE.MeshStandardMaterial({
            color: 0x383b35,
            roughness: 1
        }),

        glass: new THREE.MeshStandardMaterial({
            color: 0x252d30,
            roughness: 0.3,
            metalness: 0.2
        }),

        faded: new THREE.MeshStandardMaterial({
            color: 0x756b58,
            roughness: 1
        })
    };


    // Crear objetos inclinados con colisión
    function addTiltedObject(
        name, x, y, z,
        width, height, depth,
        material, rotationY = 0, rotationZ = 0
    ) {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(width, height, depth),
            material
        );

        mesh.name = name;
        mesh.position.set(x, y, z);
        mesh.rotation.y = rotationY;
        mesh.rotation.z = rotationZ;

        mesh.castShadow = true;
        mesh.receiveShadow = true;

        house.add(mesh);
        mesh.updateMatrixWorld(true);

        colliders.push({
            box: new THREE.Box3().setFromObject(mesh)
        });

        return mesh;
    }


    // =====================================
    // TECHO DE LA CASA
    // =====================================

    // Dos lados inclinados del techo
    addTiltedObject(
        'AbandonedRoof_Left',
        -6.8, 10.1, 0,
        14.4, 0.4, 21.5,
        extraMaterials.roof,
        0, 0.30
    );

    addTiltedObject(
        'AbandonedRoof_Right',
        6.8, 10.1, 0,
        14.4, 0.4, 21.5,
        extraMaterials.roof,
        0, -0.30
    );

    // Viga superior
    addDecorBox(
        'Roof_Ridge',
        0, 12.15, 0,
        0.5, 0.5, 21.5,
        decorMaterials.darkWood
    );


    
    // =====================================
    // CORTINAS VIEJAS, SUCIAS Y ROTAS
    // =====================================

    // Textura de tela desgastada
    function createCurtainTexture() {

        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;

        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#625d50';
        ctx.fillRect(0, 0, 256, 256);

        // Manchas de suciedad
        for (let i = 0; i < 100; i++) {

            const x = Math.random() * 256;
            const y = Math.random() * 256;
            const radius = 3 + Math.random() * 18;

            ctx.fillStyle = `rgba(35, 32, 27, ${0.08 + Math.random() * 0.2})`;

            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }

        // Líneas verticales de la tela
        for (let x = 0; x < 256; x += 8) {

            ctx.strokeStyle = 'rgba(25, 23, 20, 0.15)';
            ctx.lineWidth = 2;

            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x + 2, 256);
            ctx.stroke();
        }

        // Pequeños agujeros en la tela
        for (let i = 0; i < 18; i++) {

            const x = Math.random() * 256;
            const y = Math.random() * 256;
            const radius = 2 + Math.random() * 5;

            ctx.clearRect(
                x,
                y,
                radius * 1.5,
                radius * 2
            );
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;

        return texture;
    }

    const curtainTexture = createCurtainTexture();

    const curtainMaterial = new THREE.MeshStandardMaterial({
        map: curtainTexture,
        color: 0xaaa18e,
        roughness: 1,
        side: THREE.DoubleSide,
        transparent: true,
        alphaTest: 0.08
    });

    // Crear cada pieza de tela
    function createCurtainPanel(width, height) {

        const geometry = new THREE.PlaneGeometry(
            width,
            height,
            12,
            16
        );

        const positions = geometry.attributes.position;

        // Pliegues y borde inferior desgarrado
        for (let i = 0; i < positions.count; i++) {

            const x = positions.getX(i);
            const y = positions.getY(i);

            const fold = Math.sin(x * 18) * 0.045;

            positions.setZ(
                i,
                fold + Math.sin(x * 35) * 0.018
            );

            // Bordes inferiores irregulares
            if (y < -height / 2 + 0.15) {

                const tear = Math.sin(x * 19) * 0.09;

                positions.setY(
                    i,
                    y + tear
                );
            }
        }

        geometry.computeVertexNormals();

        const curtain = new THREE.Mesh(
            geometry,
            curtainMaterial
        );

        curtain.castShadow = true;
        curtain.receiveShadow = true;

        return curtain;
    }

    function addOldCurtains(x, y, z, rotation = 0) {

        const curtainGroup = new THREE.Group();

        // Barra oxidada
        addDecorBox(
            'Curtain_Rod',
            x, y + 1.0, z,
            2.9, 0.07, 0.07,
            extraMaterials.rusty,
            rotation
        );

        // Cortina izquierda
        const left = createCurtainPanel(1.15, 1.95);
        left.position.set(-0.78, 0, 0);

        curtainGroup.add(left);

        // Cortina derecha
        const right = createCurtainPanel(1.15, 1.95);
        right.position.set(0.78, 0, 0);

        curtainGroup.add(right);

        curtainGroup.position.set(x, y, z);
        curtainGroup.rotation.y = rotation;

        house.add(curtainGroup);
    }

    // =====================================
    // VENTANAS DE PLANTA BAJA
    // =====================================

    addOldCurtains(-11.55, 2.2, -5, Math.PI / 2);
    addOldCurtains(-11.55, 2.2, 5, Math.PI / 2);

    addOldCurtains(11.55, 2.2, -5, Math.PI / 2);
    addOldCurtains(11.55, 2.2, 5, Math.PI / 2);

    // =====================================
    // VENTANAS DE PLANTA ALTA
    // =====================================

    addOldCurtains(-11.55, 6.2, -5, Math.PI / 2);
    addOldCurtains(11.55, 6.2, -5, Math.PI / 2);


    // =====================================
    // CORTINAS EN LAS ABERTURAS DE SALIDA
    // =====================================

    function addExitCurtain(x, y, width, height) {

        const curtain = createCurtainPanel(width, height);

        curtain.name = 'Exit_Old_Torn_Curtain';

        curtain.position.set(x, y, 9.78);

        house.add(curtain);
    }

    // PLANTA BAJA
    // Aberturas izquierda y derecha de la entrada

    addExitCurtain(-2.625, 1.1, 2.75, 2.2);
    addExitCurtain(2.625, 1.1, 2.75, 2.2);

    // SEGUNDO PISO
    // Aberturas izquierda y derecha de la salida superior

    addExitCurtain(-2.625, 6, 2.75, 3.8);
    addExitCurtain(2.625, 6, 2.75, 3.8);

    // =====================================
    // CORTINAS EN LAS ABERTURAS DE SALIDA
    // =====================================

    function addExitCurtain(x, y, width, height) {

        const curtain = createCurtainPanel(width, height);

        curtain.name = 'Exit_Old_Torn_Curtain';

        curtain.position.set(x, y, 9.78);

        house.add(curtain);
    }

    // PLANTA BAJA
    // Aberturas izquierda y derecha de la entrada

    addExitCurtain(-2.625, 1.1, 2.75, 2.2);
    addExitCurtain(2.625, 1.1, 2.75, 2.2);

    // SEGUNDO PISO
    // Aberturas izquierda y derecha de la salida superior

    addExitCurtain(-2.625, 6, 2.75, 3.8);
    addExitCurtain(2.625, 6, 2.75, 3.8);




    // =====================================
    // PUERTAS ROTAS Y DESPRENDIDAS
    // =====================================

    function addBrokenDoor(x, y, z, rotation = 0) {

        // Hoja principal inclinada
        addTiltedObject(
            'BrokenDoor_Main',
            x, y, z,
            1.8, 2.9, 0.13,
            decorMaterials.oldWood,
            rotation,
            0.12
        );

        // Tablas desprendidas
        addTiltedObject(
            'BrokenDoor_Plank1',
            x - 0.45, y + 0.2, z + 0.09,
            0.18, 2.5, 0.12,
            decorMaterials.darkWood,
            rotation,
            -0.12
        );

        addTiltedObject(
            'BrokenDoor_Plank2',
            x + 0.4, y - 0.1, z + 0.1,
            0.2, 1.7, 0.12,
            decorMaterials.darkWood,
            rotation,
            0.2
        );

        // Refuerzo metálico oxidado
        addTiltedObject(
            'BrokenDoor_Metal',
            x, y - 0.65, z + 0.12,
            1.1, 0.12, 0.08,
            extraMaterials.rusty,
            rotation
        );
    }

    // Puertas abandonadas apoyadas en las paredes
    addBrokenDoor(-10.5, 1.5, -3.0, 0.1);
    addBrokenDoor(10.4, 1.5, -3.0, -0.2);
    addBrokenDoor(-10.3, 5.6, 3.8, 0.15);
    addBrokenDoor(10.2, 5.6, 3.8, -0.15);


    // =====================================
    // SOFÁS VIEJOS
    // =====================================

    function addOldSofa(x, floorY, z, rotation = 0) {

        addDecorBox(
            'OldSofa_Base',
            x, floorY + 0.4, z,
            2.8, 0.65, 1.1,
            decorMaterials.darkWood,
            rotation
        );

        addDecorBox(
            'OldSofa_Seat',
            x, floorY + 0.8, z,
            2.5, 0.25, 0.95,
            extraMaterials.dirty,
            rotation
        );

        addDecorBox(
            'OldSofa_Back',
            x, floorY + 1.25, z - 0.48,
            2.7, 1.0, 0.25,
            decorMaterials.fabric,
            rotation
        );

        addDecorBox(
            'OldSofa_ArmLeft',
            x - 1.25, floorY + 0.85, z,
            0.3, 0.8, 1.1,
            decorMaterials.oldWood,
            rotation
        );

        addDecorBox(
            'OldSofa_ArmRight',
            x + 1.25, floorY + 0.85, z,
            0.3, 0.8, 1.1,
            decorMaterials.oldWood,
            rotation
        );
    }


    // =====================================
    // ESTANTERÍAS Y LIBROS
    // =====================================

    function addOldShelf(x, floorY, z) {

        addDecorBox(
            'OldShelf_Back',
            x, floorY + 1.4, z,
            1.7, 2.8, 0.15,
            decorMaterials.darkWood
        );

        for (let i = 0; i < 4; i++) {

            const shelfY = floorY + 0.5 + i * 0.65;

            addDecorBox(
                'OldShelf_Plank',
                x, shelfY, z + 0.2,
                1.7, 0.12, 0.55,
                decorMaterials.oldWood
            );

            for (let j = 0; j < 3; j++) {

                addDecorBox(
                    'OldBook',
                    x - 0.55 + j * 0.45,
                    shelfY + 0.22,
                    z + 0.2,
                    0.22, 0.38, 0.3,
                    j % 2 === 0
                        ? extraMaterials.rusty
                        : extraMaterials.faded
                );
            }
        }
    }


    // =====================================
    // GABINETES DE COCINA
    // =====================================

    function addKitchenCabinet(x, floorY, z) {

        addDecorBox(
            'KitchenCabinet_Base',
            x, floorY + 0.55, z,
            2.3, 1.1, 0.75,
            decorMaterials.darkWood
        );

        addDecorBox(
            'KitchenCabinet_Top',
            x, floorY + 1.15, z,
            2.5, 0.12, 0.9,
            extraMaterials.faded
        );

        for (let i = 0; i < 3; i++) {

            addDecorBox(
                'KitchenCabinet_Door',
                x - 0.7 + i * 0.7,
                floorY + 0.55,
                z + 0.4,
                0.62, 0.9, 0.06,
                decorMaterials.oldWood
            );
        }
    }


    // =====================================
    // REFRIGERADOR Y ESTUFA VIEJOS
    // =====================================

    function addOldFridge(x, floorY, z) {

        addDecorBox(
            'OldFridge_Body',
            x, floorY + 1.3, z,
            1.1, 2.6, 0.9,
            extraMaterials.dirty
        );

        addDecorBox(
            'OldFridge_Door',
            x, floorY + 1.3, z + 0.48,
            1.0, 2.45, 0.08,
            extraMaterials.faded
        );

        addDecorBox(
            'OldFridge_Handle',
            x + 0.37, floorY + 1.3, z + 0.55,
            0.06, 0.7, 0.06,
            extraMaterials.rusty
        );
    }

    function addOldStove(x, floorY, z) {

        addDecorBox(
            'OldStove_Body',
            x, floorY + 0.55, z,
            1.2, 1.1, 0.85,
            extraMaterials.dirty
        );

        for (let i = 0; i < 4; i++) {

            addDecorBox(
                'OldStove_Burner',
                x - 0.35 + (i % 2) * 0.7,
                floorY + 1.13,
                z - 0.2 + Math.floor(i / 2) * 0.4,
                0.3, 0.06, 0.3,
                extraMaterials.rusty
            );
        }
    }


    // =====================================
    // LÁMPARAS Y MUEBLES PEQUEÑOS
    // =====================================

    function addOldLamp(x, floorY, z) {

        addDecorBox(
            'OldLamp_Base',
            x, floorY + 0.08, z,
            0.4, 0.16, 0.4,
            extraMaterials.rusty
        );

        addDecorBox(
            'OldLamp_Stand',
            x, floorY + 0.65, z,
            0.09, 1.1, 0.09,
            decorMaterials.darkWood
        );

        addDecorBox(
            'OldLamp_Shade',
            x, floorY + 1.3, z,
            0.55, 0.4, 0.55,
            extraMaterials.faded
        );
    }


    // =====================================
    // ESCOMBROS Y TABLAS TIRADAS
    // =====================================

    function addDebris(x, floorY, z) {

        addTiltedObject(
            'Debris_Plank1',
            x, floorY + 0.12, z,
            1.8, 0.15, 0.3,
            decorMaterials.oldWood,
            0.3,
            0.08
        );

        addTiltedObject(
            'Debris_Plank2',
            x + 0.5, floorY + 0.18, z + 0.35,
            1.2, 0.13, 0.25,
            decorMaterials.darkWood,
            -0.4,
            -0.1
        );

        addDecorBox(
            'Debris_BrokenPiece',
            x - 0.35, floorY + 0.2, z - 0.3,
            0.5, 0.35, 0.4,
            extraMaterials.rusty
        );
    }


    // =====================================
    // DECORACIÓN PLANTA BAJA
    // =====================================

    // Sala y habitaciones
    addOldSofa(-7.5, 0, 6.5);
    addOldShelf(-10.5, 0, -7.8);
    addOldLamp(-8.7, 0, 5.0);
    addOldTable(7.5, 0, -7.0);
    addOldShelf(10.5, 0, -7.8);

    // Cocina
    addKitchenCabinet(7.5, 0, 5.8);
    addOldFridge(10.5, 0, 7.5);
    addOldStove(5.0, 0, 6.0);

    // Objetos abandonados
    addDebris(-10.0, 0, 1.8);
    addDebris(9.0, 0, 1.8);
    addCardboardBoxes(-8.5, 0, -8.5);
    addCardboardBoxes(8.5, 0, -8.5);


    // =====================================
    // DECORACIÓN SEGUNDO PISO
    // =====================================

    addOldSofa(-7.5, 4.15, 6.5);
    addOldShelf(-10.5, 4.15, -7.8);
    addOldLamp(-8.7, 4.15, 5.0);
    addOldTable(7.5, 4.15, -7.0);
    addOldShelf(10.5, 4.15, -7.8);

    addKitchenCabinet(7.5, 4.15, 5.8);
    addOldFridge(10.5, 4.15, 7.5);
    addOldStove(5.0, 4.15, 6.0);

    addDebris(-10.0, 4.15, 1.8);
    addDebris(9.0, 4.15, 1.8);
    addCardboardBoxes(-8.5, 4.15, -8.5);
    addCardboardBoxes(8.5, 4.15, -8.5);

    // Crear objetos decorativos
    function addDecorBox(
        name,
        x,
        y,
        z,
        width,
        height,
        depth,
        material,
        rotationY = 0
    ) {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(width, height, depth),
            material
        );

        mesh.name = name;
        mesh.position.set(x, y, z);
        mesh.rotation.y = rotationY;

        mesh.castShadow = true;
        mesh.receiveShadow = true;

        house.add(mesh);

        // Registrar colisión del objeto decorativo
        mesh.updateMatrixWorld(true);

        const decorCollider = new THREE.Box3().setFromObject(mesh);

        colliders.push({
            box: decorCollider
        });

        return mesh;
    }


    // =====================================
    // CAMAS VIEJAS
    // =====================================

    function addOldBed(x, floorY, z, rotation = 0) {

        addDecorBox(
            'OldBed_Frame',
            x, floorY + 0.28, z,
            2.5, 0.35, 3.2,
            decorMaterials.darkWood,
            rotation
        );

        addDecorBox(
            'OldBed_Mattress',
            x, floorY + 0.52, z,
            2.35, 0.22, 3.0,
            decorMaterials.dirtyFabric,
            rotation
        );

        addDecorBox(
            'OldBed_Pillow',
            x, floorY + 0.68, z - 1.12,
            0.85, 0.16, 0.55,
            decorMaterials.fabric,
            rotation
        );

        addDecorBox(
            'OldBed_Foot',
            x, floorY + 0.48, z + 1.25,
            2.35, 0.12, 0.35,
            decorMaterials.oldWood,
            rotation
        );
    }


    // =====================================
    // MESAS VIEJAS
    // =====================================

    function addOldTable(x, floorY, z) {

        addDecorBox(
            'OldTable_Top',
            x, floorY + 0.95, z,
            1.8, 0.16, 1.1,
            decorMaterials.oldWood
        );

        for (const dx of [-0.72, 0.72]) {

            for (const dz of [-0.38, 0.38]) {

                addDecorBox(
                    'OldTable_Leg',
                    x + dx,
                    floorY + 0.46,
                    z + dz,
                    0.13, 0.9, 0.13,
                    decorMaterials.darkWood
                );
            }
        }

        addDecorBox(
            'OldTable_Drawer',
            x, floorY + 0.72, z + 0.05,
            0.75, 0.28, 0.72,
            decorMaterials.darkWood
        );
    }


    // =====================================
    // ARMARIOS VIEJOS
    // =====================================

    function addOldWardrobe(x, floorY, z) {

        addDecorBox(
            'OldWardrobe_Body',
            x, floorY + 1.35, z,
            1.5, 2.7, 0.85,
            decorMaterials.darkWood
        );

        addDecorBox(
            'OldWardrobe_DoorLeft',
            x - 0.37, floorY + 1.35, z + 0.44,
            0.68, 2.55, 0.06,
            decorMaterials.oldWood
        );

        addDecorBox(
            'OldWardrobe_DoorRight',
            x + 0.37, floorY + 1.35, z + 0.44,
            0.68, 2.55, 0.06,
            decorMaterials.oldWood
        );

        addDecorBox(
            'OldWardrobe_HandleLeft',
            x - 0.08, floorY + 1.35, z + 0.49,
            0.045, 0.22, 0.045,
            decorMaterials.metal
        );

        addDecorBox(
            'OldWardrobe_HandleRight',
            x + 0.08, floorY + 1.35, z + 0.49,
            0.045, 0.22, 0.045,
            decorMaterials.metal
        );
    }


    // =====================================
    // CAJAS ABANDONADAS
    // =====================================

    function addCardboardBoxes(x, floorY, z) {

        addDecorBox(
            'DustyBox_Large',
            x, floorY + 0.45, z,
            0.9, 0.9, 0.85,
            decorMaterials.dirtyFabric,
            0.12
        );

        addDecorBox(
            'DustyBox_Small',
            x + 0.65, floorY + 0.28, z + 0.25,
            0.55, 0.55, 0.55,
            decorMaterials.oldWood,
            -0.18
        );
    }


    // =====================================
    // CUADROS VIEJOS
    // =====================================

    function addWallPicture(x, y, z, rotation = 0) {

        const picture = new THREE.Group();

        const frame = new THREE.Mesh(
            new THREE.BoxGeometry(1.15, 0.85, 0.09),
            decorMaterials.frame
        );

        frame.name = 'OldPicture_Frame';
        frame.castShadow = true;

        picture.add(frame);

        const canvas = new THREE.Mesh(
            new THREE.PlaneGeometry(0.95, 0.65),
            new THREE.MeshStandardMaterial({
                color: 0x343a35,
                roughness: 1
            })
        );

        canvas.position.z = 0.052;

        picture.add(canvas);

        picture.position.set(x, y, z);
        picture.rotation.y = rotation;

        house.add(picture);
    }


    // =====================================
    // DECORACIÓN PLANTA BAJA
    // =====================================

    addOldBed(-9.2, 0, -6.7, Math.PI / 2);

    addOldWardrobe(-11.0, 0, 5.6);

    addOldTable(-7.8, 0, 5.7);

    addCardboardBoxes(-10.2, 0, -2.0);

    addOldTable(8.5, 0, -6.8);

    addOldWardrobe(11.0, 0, 5.7);

    addCardboardBoxes(8.6, 0, 5.8);


    // =====================================
    // DECORACIÓN SEGUNDO PISO
    // =====================================

    addOldBed(-9.2, 4.15, -6.7, Math.PI / 2);

    addOldWardrobe(-11.0, 4.15, 5.6);

    addOldTable(-7.8, 4.15, 5.7);

    addCardboardBoxes(-10.2, 4.15, -2.0);

    addOldTable(8.5, 4.15, -6.8);

    addOldWardrobe(11.0, 4.15, 5.7);

    addCardboardBoxes(8.6, 4.15, 5.8);


    // =====================================
    // CUADROS EN LOS PASILLOS
    // =====================================

    addWallPicture(-2.14, 2.7, -1.0, Math.PI / 2);

    addWallPicture(2.14, 2.7, 1.0, -Math.PI / 2);

    addWallPicture(-2.14, 6.7, -1.0, Math.PI / 2);

    addWallPicture(2.14, 6.7, 1.0, -Math.PI / 2);

    // =====================================
    // GUARDAR COLISIONES
    // =====================================

    house.userData.colliders = colliders;


    // =====================================
    // AGREGAR CASA A LA ESCENA
    // =====================================

    scene.add(house);

    return house;
}

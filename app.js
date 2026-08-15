import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';


const scene = new THREE.Scene();

// Starfield
function createStarfield() {
  const starGeometry = new THREE.BufferGeometry();
  const starCount = 3000;

  const positions = new Float32Array(starCount * 3);

  for (let i = 0; i < starCount * 3; i += 3) {
    // Large sphere around the Moon
    const radius = 40 + Math.random() * 40;

    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i] =
      radius * Math.sin(phi) * Math.cos(theta);

    positions[i + 1] =
      radius * Math.cos(phi);

    positions[i + 2] =
      radius * Math.sin(phi) * Math.sin(theta);
  }

  starGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(positions, 3)
  );

  const starMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.08,
    sizeAttenuation: true
  });

  const stars = new THREE.Points(
    starGeometry,
    starMaterial
  );

  scene.add(stars);
}

createStarfield();

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

// Start slightly closer to the Moon
camera.position.set(0, 0, 4.5);


const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(
  window.innerWidth,
  window.innerHeight
);

renderer.setPixelRatio(
  Math.min(window.devicePixelRatio, 2)
);

document.body.appendChild(renderer.domElement);



const controls = new OrbitControls(
  camera,
  renderer.domElement
);

controls.enableDamping = true;

// Fixed zoom range
controls.minDistance = 2.8;
controls.maxDistance = 7;

// Keep Moon centered
controls.enablePan = false;



const ambientLight = new THREE.AmbientLight(
  0xffffff,
  0.8
);

scene.add(ambientLight);


const directionalLight =
  new THREE.DirectionalLight(
    0xffffff,
    2.0
  );

directionalLight.position.set(
  5,
  3,
  5
);

scene.add(directionalLight);


// All clickable markers
const clickableObjects = [];

// Apollo markers
const apolloObjects = [];

// Moonquake markers
const shallowObjects = [];
const deepObjects = [];
const impactObjects = [];

// Pulse rings
const pulseRings = [];


const loader = new GLTFLoader();

loader.load(
  './models/moon.glb',

  (gltf) => {

    const moonMesh = gltf.scene;

    // Make Moon 25% larger
    moonMesh.scale.set(
      1.25,
      1.25,
      1.25
    );

    scene.add(moonMesh);

    console.log(
      'Moon GLB loaded successfully!'
    );



    const box =
      new THREE.Box3().setFromObject(
        moonMesh
      );

    const size =
      new THREE.Vector3();

    box.getSize(size);

    const moonRadius =
      Math.min(
        size.x,
        size.y,
        size.z
      ) / 2;

    console.log(
      'Moon radius:',
      moonRadius
    );



    fetchLandingSites(moonRadius);

    fetchMoonquakes(moonRadius);
  },

  undefined,

  (error) => {

    console.error(
      'Error loading Moon GLB:',
      error
    );

  }
);



function latLonToVector3(
  lat,
  lon,
  radius
) {

  const phi =
    (90 - lat) *
    (Math.PI / 180);

  const theta =
    (lon + 180) *
    (Math.PI / 180);


  const x =
    -(radius *
      Math.sin(phi) *
      Math.cos(theta));


  const z =
    radius *
    Math.sin(phi) *
    Math.sin(theta);


  const y =
    radius *
    Math.cos(phi);


  return new THREE.Vector3(
    x,
    y,
    z
  );
}



function getQuakeColor(
  eventType
) {

  switch (eventType) {

    case 'shallow':
      return 0xff3333;

    case 'deep':
      return 0xff9f43;

    case 'artificial_impact':
      return 0xb56cff;

    default:
      return 0xffffff;
  }
}



async function fetchLandingSites(
  moonRadius
) {

  try {

    const response =
      await fetch(
        '/api/landing-sites'
      );


    if (!response.ok) {

      throw new Error(
        `Landing site API returned ${response.status}`
      );

    }


    const sites =
      await response.json();


    console.log(
      'Apollo sites loaded:',
      sites.length
    );


    sites.forEach(
      (site) => {

        const geometry =
          new THREE.SphereGeometry(
            moonRadius * 0.025,
            20,
            20
          );


        const material =
          new THREE.MeshBasicMaterial({
            color: 0x00ffcc
          });


        const marker =
          new THREE.Mesh(
            geometry,
            material
          );

        const position =
          latLonToVector3(
            site.latitude,
            site.longitude,
            moonRadius * 1.03
          );


        marker.position.copy(
          position
        );

        marker.userData = {

          title:
            site.mission,

          details:
            `
            Instrument: ${site.instrument}<br>
            Latitude: ${site.latitude}°<br>
            Longitude: ${site.longitude}°
            `

        };



        scene.add(marker);

        clickableObjects.push(
          marker
        );

        apolloObjects.push(
          marker
        );

      }
    );

  }

  catch (error) {

    console.error(
      'Apollo site loading failed:',
      error
    );

  }

}



async function fetchMoonquakes(
  moonRadius
) {

  try {

    const response =
      await fetch(
        '/api/moonquakes'
      );


    if (!response.ok) {

      throw new Error(
        `Moonquake API returned ${response.status}`
      );

    }


    const quakes =
      await response.json();


    console.log(
      'Moonquakes loaded:',
      quakes.length
    );


    let shallowCount = 0;
    let deepCount = 0;
    let impactCount = 0;


    quakes.forEach(
      (quake) => {

        if (
          quake.event_type ===
          'shallow'
        ) {

          shallowCount++;

        }

        else if (
          quake.event_type ===
          'deep'
        ) {

          deepCount++;

        }

        else if (
          quake.event_type ===
          'artificial_impact'
        ) {

          impactCount++;

        }

      }
    );


    const quakeCount =
      document.getElementById(
        'quake-count'
      );

    const shallowCountElement =
      document.getElementById(
        'shallow-count'
      );

    const deepCountElement =
      document.getElementById(
        'deep-count'
      );

    const impactCountElement =
      document.getElementById(
        'impact-count'
      );


    if (quakeCount) {

      quakeCount.textContent =
        quakes.length;

    }


    if (shallowCountElement) {

      shallowCountElement.textContent =
        `${shallowCount} events`;

    }


    if (deepCountElement) {

      deepCountElement.textContent =
        `${deepCount} events`;

    }


    if (impactCountElement) {

      impactCountElement.textContent =
        `${impactCount} events`;

    }

    quakes.forEach(
      (quake) => {

        // Ignore records without coordinates
        if (
          quake.latitude === null ||
          quake.latitude === undefined ||
          quake.longitude === null ||
          quake.longitude === undefined
        ) {

          console.warn(
            'Skipping quake without coordinates:',
            quake
          );

          return;

        }


        const position =
          latLonToVector3(
            Number(quake.latitude),
            Number(quake.longitude),
            moonRadius * 1.06
          );

        const markerColor =
          getQuakeColor(
            quake.event_type
          );


        const geometry =
          new THREE.SphereGeometry(
            moonRadius * 0.025,
            20,
            20
          );


        const material =
          new THREE.MeshBasicMaterial({
            color: markerColor
          });


        const marker =
          new THREE.Mesh(
            geometry,
            material
          );


        marker.position.copy(
          position
        );

        marker.userData = {

          title:
            quake.event_type,

          details:
            `
            Date: ${quake.event_timestamp ?? 'Unknown'}<br>
            Latitude: ${quake.latitude}°<br>
            Longitude: ${quake.longitude}°<br>
            Magnitude: ${quake.magnitude ?? 'N/A'}<br>
            Depth: ${quake.depth_km ?? 'N/A'} km
            `

        };


        scene.add(marker);

        clickableObjects.push(
          marker
        );


        if (
          quake.event_type ===
          'shallow'
        ) {

          shallowObjects.push(
            marker
          );

        }

        else if (
          quake.event_type ===
          'deep'
        ) {

          deepObjects.push(
            marker
          );

        }

        else if (
          quake.event_type ===
          'artificial_impact'
        ) {

          impactObjects.push(
            marker
          );

        }



        const ringGeometry =
          new THREE.RingGeometry(
            moonRadius * 0.03,
            moonRadius * 0.06,
            32
          );


        const ringMaterial =
          new THREE.MeshBasicMaterial({

            color: markerColor,

            side: THREE.DoubleSide,

            transparent: true,

            opacity: 0.8

          });


        const ring =
          new THREE.Mesh(
            ringGeometry,
            ringMaterial
          );


        ring.position.copy(
          position
        );


        ring.lookAt(
          0,
          0,
          0
        );


        scene.add(ring);


        pulseRings.push({

          object: ring,

          type:
            quake.event_type

        });

      }
    );

  }

  catch (error) {

    console.error(
      'Moonquake loading failed:',
      error
    );

  }

}


function setObjectsVisible(
  objects,
  visible
) {

  objects.forEach(
    (object) => {

      object.visible =
        visible;

    }
  );

}


function setPulseVisibility(
  type,
  visible
) {

  pulseRings.forEach(
    (pulse) => {

      if (
        pulse.type === type
      ) {

        pulse.object.visible =
          visible;

      }

    }
  );

}

const showApollo =
  document.getElementById(
    'show-apollo'
  );


if (showApollo) {

  showApollo.addEventListener(
    'change',
    (event) => {

      setObjectsVisible(
        apolloObjects,
        event.target.checked
      );

    }
  );

}


const showShallow =
  document.getElementById(
    'show-shallow'
  );


if (showShallow) {

  showShallow.addEventListener(
    'change',
    (event) => {

      setObjectsVisible(
        shallowObjects,
        event.target.checked
      );

      setPulseVisibility(
        'shallow',
        event.target.checked
      );

    }
  );

}

const showDeep =
  document.getElementById(
    'show-deep'
  );


if (showDeep) {

  showDeep.addEventListener(
    'change',
    (event) => {

      setObjectsVisible(
        deepObjects,
        event.target.checked
      );

      setPulseVisibility(
        'deep',
        event.target.checked
      );

    }
  );

}


const showImpact =
  document.getElementById(
    'show-impact'
  );


if (showImpact) {

  showImpact.addEventListener(
    'change',
    (event) => {

      setObjectsVisible(
        impactObjects,
        event.target.checked
      );

      setPulseVisibility(
        'artificial_impact',
        event.target.checked
      );

    }
  );

}


const raycaster =
  new THREE.Raycaster();

const mouse =
  new THREE.Vector2();


window.addEventListener(
  'click',
  (event) => {

    mouse.x =
      (event.clientX /
        window.innerWidth) *
        2 -
      1;


    mouse.y =
      -(event.clientY /
        window.innerHeight) *
        2 +
      1;


    raycaster.setFromCamera(
      mouse,
      camera
    );


    const intersects =
      raycaster.intersectObjects(
        clickableObjects
      );


    if (
      intersects.length > 0
    ) {

      const clickedObject =
        intersects[0].object;


      showPopup(
        clickedObject.userData.title,
        clickedObject.userData.details
      );

    }

  }
);



function showPopup(
  title,
  content
) {

  let card =
    document.getElementById(
      'popup-card'
    );


  if (!card) {

    card =
      document.createElement(
        'div'
      );


    card.id =
      'popup-card';


    card.style.position =
      'absolute';

    card.style.bottom =
      '20px';

    card.style.right =
      '20px';

    card.style.background =
      'rgba(15, 23, 42, 0.9)';

    card.style.color =
      '#ffffff';

    card.style.padding =
      '15px 20px';

    card.style.borderRadius =
      '10px';

    card.style.border =
      '1px solid #00ffcc';

    card.style.fontFamily =
      'sans-serif';

    card.style.zIndex =
      '1000';

    card.style.maxWidth =
      '320px';

    document.body.appendChild(
      card
    );

  }


  card.innerHTML = `

    <h3
      style="
        margin:0 0 8px 0;
        color:#00ffcc;
      "
    >
      ${title}
    </h3>

    <p
      style="
        margin:0;
        font-size:14px;
        line-height:1.5;
      "
    >
      ${content}
    </p>

  `;

}


function animate() {

  requestAnimationFrame(
    animate
  );

  pulseRings.forEach(
    (pulse) => {

      const ring =
        pulse.object;


      if (
        !ring.visible
      ) {

        return;

      }


      ring.scale.x +=
        0.015;

      ring.scale.y +=
        0.015;


      ring.material.opacity -=
        0.012;


      if (
        ring.material.opacity <=
        0
      ) {

        ring.scale.set(
          1,
          1,
          1
        );

        ring.material.opacity =
          0.8;

      }

    }
  );


  controls.update();

  renderer.render(
    scene,
    camera
  );

}


animate();

window.addEventListener(
  'resize',
  () => {

    camera.aspect =
      window.innerWidth /
      window.innerHeight;


    camera.updateProjectionMatrix();


    renderer.setSize(
      window.innerWidth,
      window.innerHeight
    );

  }
);
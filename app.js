import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// 1. Setup Scene, Camera, and Renderer
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 0, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

// 2. Add Orbit Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// 3. Add Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 2.0);
directionalLight.position.set(5, 3, 5);
scene.add(directionalLight);

// Array to hold interactive objects for Raycasting
const clickableObjects = [];
// Array to keep track of animated pulse rings
const pulseRings = [];

// 4. Load moon.glb Model
const loader = new GLTFLoader();
loader.load(
  './models/moon.glb',
  (gltf) => {
    const moonMesh = gltf.scene;

    moonMesh.scale.set(1, 1, 1);
    scene.add(moonMesh);

    console.log('Moon GLB loaded successfully!');

    // Calculate the actual size of the Moon model
const box = new THREE.Box3().setFromObject(moonMesh);

const size = new THREE.Vector3();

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
  (err) => console.error('Error loading Moon GLB:', err)
);

// 5. Helper: Lat/Lon to 3D Vector3
function latLonToVector3(lat, lon, radius = 1.01) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);

  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);

  return new THREE.Vector3(x, y, z);
}

// 6. Fetch Landing Sites (Apollo Locations)
async function fetchLandingSites(moonRadius) {
  try {
    const res = await fetch('http://127.0.0.1:8000/api/landing-sites');
    const sites = await res.json();

    sites.forEach((site) => {
      const geometry = new THREE.SphereGeometry(0.025, 16, 16);
      const material = new THREE.MeshBasicMaterial({ color: 0x00ffcc }); // Cyan for landing sites
      const marker = new THREE.Mesh(geometry, material);

      const pos = latLonToVector3(
  site.latitude,
  site.longitude,
  moonRadius * 1.03
);
      marker.position.copy(pos);

      // Store metadata on the object for click popups
      marker.userData = {
        title: site.mission,
        details: `Instrument: ${site.instrument}<br>Lat: ${site.latitude}°, Lon: ${site.longitude}°`
      };

      scene.add(marker);
      clickableObjects.push(marker);
    });
  } catch (err) {
    console.warn('Backend endpoint unavailable:', err);
  }
}

// 7. Fetch Moonquakes & Create Pulsing Epicenters
async function fetchMoonquakes(moonRadius) {
  try {
    const res = await fetch(
      'http://127.0.0.1:8000/api/moonquakes'
    );

    if (!res.ok) {
      throw new Error(
        `Moonquake API returned ${res.status}`
      );
    }

    const quakes = await res.json();

    console.log(
      'Moonquakes loaded:',
      quakes.length
    );

    quakes.forEach((quake) => {

      const pos = latLonToVector3(
        quake.latitude,
        quake.longitude,
        moonRadius * 1.06
      );

      // Marker
      const geometry =
        new THREE.SphereGeometry(
          moonRadius * 0.025,
          20,
          20
        );

      const material =
        new THREE.MeshBasicMaterial({
          color: 0xff0000
        });

      const marker =
        new THREE.Mesh(
          geometry,
          material
        );

      marker.position.copy(pos);
marker.userData = {
    title: quake.event_type,
    details: `
        Date: ${quake.event_timestamp ?? 'Unknown'}<br>
        Latitude: ${quake.latitude}°<br>
        Longitude: ${quake.longitude}°<br>
        Magnitude: ${quake.magnitude ?? 'N/A'}<br>
        Depth: ${quake.depth_km ?? 'N/A'} km
    `
};

      scene.add(marker);

      clickableObjects.push(marker);


      // Pulse ring
      const ringGeometry =
        new THREE.RingGeometry(
          moonRadius * 0.03,
          moonRadius * 0.06,
          32
        );

      const ringMaterial =
        new THREE.MeshBasicMaterial({
          color: 0xff0000,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 1
        });

      const ring =
        new THREE.Mesh(
          ringGeometry,
          ringMaterial
        );

      ring.position.copy(pos);

      ring.lookAt(0, 0, 0);

      scene.add(ring);

      pulseRings.push(ring);
    });

  } catch (err) {

    console.error(
      'Moonquake loading failed:',
      err
    );
  }
}

// 8. Raycasting for Mouse Clicks
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('click', (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(clickableObjects);

  if (intersects.length > 0) {
    const clickedObj = intersects[0].object;
    showPopup(clickedObj.userData.title, clickedObj.userData.details);
  }
});

// UI Popup Card Logic
function showPopup(title, content) {
  let card = document.getElementById('popup-card');
  if (!card) {
    card = document.createElement('div');
    card.id = 'popup-card';
    card.style.position = 'absolute';
    card.style.bottom = '20px';
    card.style.right = '20px';
    card.style.background = 'rgba(15, 23, 42, 0.9)';
    card.style.color = '#fff';
    card.style.padding = '15px 20px';
    card.style.borderRadius = '10px';
    card.style.border = '1px solid #00ffcc';
    card.style.fontFamily = 'sans-serif';
    card.style.zIndex = '1000';
    document.body.appendChild(card);
  }

  card.innerHTML = `
    <h3 style="margin:0 0 8px 0; color:#00ffcc;">${title}</h3>
    <p style="margin:0; font-size: 14px; line-height: 1.4;">${content}</p>
  `;
}

// 9. Animation Loop (Handles Radar Pulse Expansion)
function animate() {
  requestAnimationFrame(animate);

  // Pulse ring animation
  pulseRings.forEach((ring) => {
    ring.scale.x += 0.015;
    ring.scale.y += 0.015;
    ring.material.opacity -= 0.012;

    if (ring.material.opacity <= 0) {
      ring.scale.set(1, 1, 1);
      ring.material.opacity = 0.8;
    }
  });

  controls.update();
  renderer.render(scene, camera);
}
animate();

// Handle Window Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
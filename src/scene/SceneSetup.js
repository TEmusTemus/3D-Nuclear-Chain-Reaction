import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export function createScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#020617');
  scene.fog = new THREE.FogExp2('#020617', 0.018);

  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 200);
  camera.position.set(23, 16, 26);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 0, 0);
  controls.minDistance = 15;
  controls.maxDistance = 65;

  scene.add(new THREE.HemisphereLight('#6ea8ff', '#03050f', 1.4));
  const coreLight = new THREE.PointLight('#62a9ff', 1700, 55, 2);
  scene.add(coreLight);
  const rimLight = new THREE.PointLight('#ff8a42', 600, 45, 2);
  rimLight.position.set(-10, 4, 10);
  scene.add(rimLight);

  addStars(scene);
  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });
  return { scene, camera, renderer, controls };
}

function addStars(scene) {
  const positions = new Float32Array(900 * 3);
  for (let i = 0; i < positions.length; i += 3) {
    const p = new THREE.Vector3().randomDirection().multiplyScalar(70 + Math.random() * 40);
    positions.set([p.x, p.y, p.z], i);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  scene.add(new THREE.Points(geometry, new THREE.PointsMaterial({ color: '#6688bb', size: 0.14, transparent: true, opacity: 0.7 })));
}

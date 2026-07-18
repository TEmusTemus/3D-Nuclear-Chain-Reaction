import * as THREE from 'three';

export function createEnvironment(radius = 15) {
  const group = new THREE.Group();
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 32, 20),
    new THREE.MeshBasicMaterial({ color: '#3173bb', wireframe: true, transparent: true, opacity: 0.16 }),
  );
  group.add(shell);
  const rings = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.025, 6, 96),
    new THREE.MeshBasicMaterial({ color: '#4bb5ff', transparent: true, opacity: 0.35 }),
  );
  rings.rotation.x = Math.PI / 2;
  group.add(rings);
  return group;
}

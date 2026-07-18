import * as THREE from 'three';

export class Nucleus {
  constructor(position, radius = 0.3) {
    this.position = position.clone();
    this.radius = radius;
    this.consumed = false;
  }
}

export function createNucleiMesh(nuclei) {
  const geometry = new THREE.SphereGeometry(0.3, 12, 10);
  const material = new THREE.MeshStandardMaterial({ color: '#9ba5b5', metalness: 0.88, roughness: 0.28 });
  const mesh = new THREE.InstancedMesh(geometry, material, nuclei.length);
  const matrix = new THREE.Matrix4();
  nuclei.forEach((nucleus, index) => {
    matrix.setPosition(nucleus.position);
    mesh.setMatrixAt(index, matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

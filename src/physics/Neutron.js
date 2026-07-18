import * as THREE from 'three';

export class Neutron {
  constructor(position, direction, generation) {
    this.position = position.clone();
    this.velocity = direction.clone().normalize();
    this.generation = generation;
    this.trail = [];
  }

  update(delta, speed) {
    // A free neutron travels in a straight line between nuclear interactions.
    this.position.addScaledVector(this.velocity, speed * delta);
    this.trail.unshift(this.position.clone());
    if (this.trail.length > 7) this.trail.pop();
  }
}

export function createNeutronPoints(maxCount) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(maxCount * 3), 3));
  geometry.setDrawRange(0, 0);
  const material = new THREE.PointsMaterial({ color: '#ff9c32', size: 0.22, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  return new THREE.Points(geometry, material);
}

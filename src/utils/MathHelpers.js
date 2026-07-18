import * as THREE from 'three';

export function randomDirection() {
  return new THREE.Vector3().randomDirection();
}

export function randomPointInSphere(radius) {
  // Cubic-root scaling makes positions uniform throughout the reactor volume.
  return randomDirection().multiplyScalar(radius * Math.cbrt(Math.random()));
}

export function reflectedVelocity(velocity, normal) {
  return velocity.clone().reflect(normal).normalize();
}

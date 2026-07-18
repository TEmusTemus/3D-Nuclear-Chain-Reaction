import * as THREE from 'three';
import { Nucleus, createNucleiMesh } from './Nucleus.js';
import { Neutron, createNeutronPoints } from './Neutron.js';
import { randomDirection, randomPointInSphere, reflectedVelocity } from '../utils/MathHelpers.js';

export class ChainReaction {
  constructor(scene, options) {
    this.scene = scene;
    this.options = options;
    this.coreRadius = 15;
    this.maxNeutrons = 5000;
    this.nuclei = [];
    this.neutrons = [];
    this.events = [];
    this.kHistory = [];
    this.generation = 0;
    this.previousGenerationCount = 0;
    this.currentK = 0;
    this.meltdown = false;
    this.flashGeometry = new THREE.SphereGeometry(1, 12, 8);
    this.flashMaterial = new THREE.MeshBasicMaterial({ color: '#b9eaff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    this.neutronPoints = createNeutronPoints(this.maxNeutrons);
    this.trailPoints = createNeutronPoints(this.maxNeutrons * 7);
    this.trailPoints.material.size = 0.075;
    this.trailPoints.material.opacity = 0.28;
    scene.add(this.neutronPoints, this.trailPoints);
    this.reset();
  }

  reset() {
    this.nucleiMesh && this.scene.remove(this.nucleiMesh);
    this.events.forEach((event) => this.scene.remove(event.mesh));
    this.events = [];
    this.nuclei = Array.from({ length: this.options.nucleusCount }, () => new Nucleus(randomPointInSphere(this.coreRadius - 0.7)));
    this.nucleiMesh = createNucleiMesh(this.nuclei);
    this.scene.add(this.nucleiMesh);
    this.neutrons = Array.from({ length: this.options.initialNeutrons }, () => new Neutron(new THREE.Vector3(), randomDirection(), 1));
    this.generation = 1;
    this.previousGenerationCount = this.neutrons.length;
    this.currentK = 1;
    this.kHistory = [1];
    this.meltdown = false;
  }

  update(delta) {
    if (this.meltdown) return;
    const newborn = [];
    const alive = [];
    for (const neutron of this.neutrons) {
      neutron.update(delta, this.options.neutronSpeed);
      if (neutron.position.length() > this.coreRadius) continue; // Leakage: escaped neutrons cannot sustain fission.
      let interacted = false;
      for (let i = 0; i < this.nuclei.length; i += 1) {
        const nucleus = this.nuclei[i];
        // The interaction radius is enlarged for a readable, real-time educational model.
        // It represents the microscopic fission cross-section, not the visible sphere radius.
        if (nucleus.consumed || neutron.position.distanceToSquared(nucleus.position) > 3.24) continue;
        interacted = true;
        const effectiveProbability = this.options.fissionProbability * (1 - this.options.controlRodInsertion / 100);
        if (Math.random() < effectiveProbability) {
          // U-235 fission consumes the nucleus and emits multiple prompt neutrons.
          nucleus.consumed = true;
          this.hideNucleus(i);
          this.fissionFlash(nucleus.position);
          const count = Math.random() < this.options.neutronsPerFission % 1 ? Math.ceil(this.options.neutronsPerFission) : Math.floor(this.options.neutronsPerFission);
          for (let n = 0; n < count; n += 1) newborn.push(new Neutron(nucleus.position, randomDirection(), neutron.generation + 1));
        } else if (this.options.failedCollision === 'bounce') {
          const normal = neutron.position.clone().sub(nucleus.position).normalize();
          neutron.velocity.copy(reflectedVelocity(neutron.velocity, normal));
          alive.push(neutron);
        }
        break;
      }
      if (!interacted) alive.push(neutron);
    }
    this.neutrons = alive.concat(newborn).slice(0, this.maxNeutrons);
    if (alive.length + newborn.length > this.maxNeutrons) this.meltdown = true;
    this.updateGeneration();
    this.updateEffects(delta);
    this.updatePointClouds();
  }

  hideNucleus(index) {
    const matrix = new THREE.Matrix4().makeScale(0, 0, 0);
    this.nucleiMesh.setMatrixAt(index, matrix);
    this.nucleiMesh.instanceMatrix.needsUpdate = true;
  }

  fissionFlash(position) {
    const mesh = new THREE.Mesh(this.flashGeometry, this.flashMaterial.clone());
    mesh.position.copy(position);
    this.scene.add(mesh);
    this.events.push({ mesh, age: 0 });
  }

  updateEffects(delta) {
    this.events = this.events.filter((event) => {
      event.age += delta;
      const scale = 0.4 + event.age * 4;
      event.mesh.scale.setScalar(scale);
      event.mesh.material.opacity = Math.max(0, 0.9 - event.age * 2.5);
      if (event.age > 0.36) { this.scene.remove(event.mesh); event.mesh.material.dispose(); return false; }
      return true;
    });
  }

  updateGeneration() {
    const highest = this.neutrons.reduce((max, neutron) => Math.max(max, neutron.generation), this.generation);
    if (highest > this.generation) {
      const count = this.neutrons.filter((neutron) => neutron.generation === highest).length;
      this.currentK = this.previousGenerationCount ? count / this.previousGenerationCount : 0;
      this.previousGenerationCount = Math.max(count, 1);
      this.generation = highest;
      this.kHistory.push(this.currentK);
      if (this.kHistory.length > 60) this.kHistory.shift();
    }
  }

  updatePointClouds() {
    const positions = this.neutronPoints.geometry.attributes.position.array;
    const trails = this.trailPoints.geometry.attributes.position.array;
    let ti = 0;
    this.neutrons.forEach((neutron, index) => {
      positions[index * 3] = neutron.position.x; positions[index * 3 + 1] = neutron.position.y; positions[index * 3 + 2] = neutron.position.z;
      neutron.trail.forEach((point) => { trails[ti++] = point.x; trails[ti++] = point.y; trails[ti++] = point.z; });
    });
    this.neutronPoints.geometry.attributes.position.needsUpdate = true;
    this.neutronPoints.geometry.setDrawRange(0, this.neutrons.length);
    this.trailPoints.geometry.attributes.position.needsUpdate = true;
    this.trailPoints.geometry.setDrawRange(0, ti / 3);
  }
}

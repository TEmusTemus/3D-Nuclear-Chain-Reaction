import './style.css';
import * as THREE from 'three';
import { createScene } from './scene/SceneSetup.js';
import { createEnvironment } from './scene/Environment.js';
import { ChainReaction } from './physics/ChainReaction.js';
import { createControlPanel } from './ui/ControlPanel.js';

const options = {
  nucleusCount: 300,
  initialNeutrons: 7,
  fissionProbability: 0.4,
  neutronsPerFission: 2.5,
  neutronSpeed: 5,
  controlRodInsertion: 0,
  failedCollision: 'absorb',
  paused: false,
};

const app = document.querySelector('#app');
const { scene, camera, renderer, controls } = createScene(app);
scene.add(createEnvironment(15));
const reaction = new ChainReaction(scene, options);
createControlPanel(options, reaction);

const neutronCount = document.querySelector('#neutron-count');
const kFactor = document.querySelector('#k-factor');
const generationCount = document.querySelector('#generation-count');
const status = document.querySelector('#status');
const meltdown = document.querySelector('#meltdown');
const chart = document.querySelector('#k-chart');
const chartContext = chart.getContext('2d');
const clock = new THREE.Clock();

function updateHud() {
  const k = reaction.currentK;
  neutronCount.textContent = reaction.neutrons.length.toLocaleString();
  kFactor.textContent = k.toFixed(2);
  generationCount.textContent = reaction.generation;
  const [label, className] = reaction.neutrons.length === 0
    ? ['REACTION ENDED — RESET', 'status-cold']
    : k > 1.2 ? ['SUPERCRITICAL', 'status-hot'] : k < 0.8 ? ['SUBCRITICAL', 'status-cold'] : ['CRITICAL', 'status-stable'];
  status.textContent = label;
  status.className = className;
  meltdown.hidden = !reaction.meltdown;
}

function drawChart() {
  const { width, height } = chart;
  chartContext.clearRect(0, 0, width, height);
  chartContext.fillStyle = 'rgba(2, 10, 28, 0.84)';
  chartContext.fillRect(0, 0, width, height);
  chartContext.strokeStyle = 'rgba(133, 180, 255, 0.25)';
  chartContext.setLineDash([3, 3]);
  chartContext.beginPath(); chartContext.moveTo(0, height / 2); chartContext.lineTo(width, height / 2); chartContext.stroke();
  chartContext.setLineDash([]);
  chartContext.fillStyle = '#a9c7ff'; chartContext.font = '10px system-ui'; chartContext.fillText('K-FACTOR HISTORY', 10, 15);
  const values = reaction.kHistory;
  if (values.length < 2) return;
  chartContext.strokeStyle = '#53d6ff'; chartContext.lineWidth = 2; chartContext.beginPath();
  values.forEach((value, index) => {
    const x = (index / 59) * (width - 20) + 10;
    const y = height - 12 - Math.min(value, 2) / 2 * (height - 28);
    index ? chartContext.lineTo(x, y) : chartContext.moveTo(x, y);
  });
  chartContext.stroke();
}

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  if (!options.paused) reaction.update(delta);
  updateHud();
  drawChart();
  controls.update();
  renderer.render(scene, camera);
}

animate();

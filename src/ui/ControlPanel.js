import GUI from 'lil-gui';

export function createControlPanel(options, simulation) {
  const gui = new GUI({ title: 'REACTOR CONTROLS' });
  gui.add(options, 'fissionProbability', 0, 1, 0.01).name('Fission Probability');
  gui.add(options, 'neutronsPerFission', 2, 3, 0.1).name('Neutrons per Fission');
  gui.add(options, 'neutronSpeed', 1, 20, 0.1).name('Neutron Speed');
  gui.add(options, 'controlRodInsertion', 0, 100, 1).name('Control Rod Insertion %');
  gui.add(options, 'failedCollision', { Absorb: 'absorb', Bounce: 'bounce' }).name('Failed Collision');
  gui.add(options, 'paused').name('Pause');
  gui.add({ resetSimulation: () => simulation.reset() }, 'resetSimulation').name('Reset Simulation');
  return gui;
}

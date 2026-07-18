#3D Nuclear Chain Reaction Simulator

An interactive Three.js visualization of a U-235 fission chain reaction. It is an educational model rather than a reactor-physics calculation: it uses simplified collision probability, prompt-neutron emission, and leakage rules to make criticality intuitive.

<img width="1279" height="695" alt="image" src="https://github.com/user-attachments/assets/9caafed4-788b-4983-937b-355926bfc948" />

## Run locally

```powershell
npm install
npm run dev
```

Vite opens the simulator locally. Create a production build with `npm run build`.

## Physics model

U-235 nuclei are static targets inside a spherical reactor core. A neutron that reaches a nucleus may trigger fission; successful fission removes that nucleus, flashes blue-white, and releases two or three new prompt neutrons. Neutrons leaving the core leak away and are removed.

The multiplication factor, **k**, is the approximate ratio of neutrons produced in one generation to the preceding one. A reaction is **subcritical** below roughly 0.8, **critical** near 1.0, and **supercritical** above 1.2. Control rods reduce the effective fission probability by absorbing more neutrons. The model caps the neutron population at 5,000 to keep the browser responsive.

## Controls

- Drag with the left mouse button to orbit the reactor; use the wheel to zoom.
- Adjust **Fission Probability** and **Neutrons per Fission** to alter reactivity.
- Increase **Control Rod Insertion %** to suppress fission and stabilize the reaction.
- Choose whether a missed fission collision absorbs or bounces the neutron.
- Use **Pause** to inspect the scene and **Reset Simulation** to start a fresh reactor core. A reaction can naturally end if every neutron leaks out or is absorbed; press Reset after changing parameters to launch a new initial neutron pulse.

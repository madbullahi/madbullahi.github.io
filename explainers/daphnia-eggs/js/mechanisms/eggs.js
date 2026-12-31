/* =========================================================================
   Mechanism: the resting-egg case (ephippium) of a water flea, as a cutaway.
   Driver variable theta = degrees through one awakening. One cycle = 360.
   phi   0..130  Sealed: two embryos paused mid-development inside a dark, hardened case
                 (formed from the mother's carapace and shed at her moult); it can lie
                 in lake mud for decades, in rare cases centuries.
   phi 130..250  Wake: light and warmth (the main hatching cues in temperate Daphnia)
                 reach the eggs and development resumes.
   phi 250..360  Hatch: the case splits along its hinge and the young swim out.
   Checked against sources (Dec 2026): usually two eggs per ephippium; the case is a
   pigmented structure formed by the maternal carapace; light and temperature are the main
   cues; eggs about 700 years old hatched from South Center Lake sediment (Frisch et al.
   2014). Durations are not to scale. +X = along the hinge, +Y = up.
   ========================================================================= */
import { HUES, smooth, D2R } from '../kit.js';

const CLEAN = typeof location !== 'undefined' && new URLSearchParams(location.search).has('clean');
const PORTRAIT = typeof window !== 'undefined' && window.innerHeight > window.innerWidth * 1.4;

const WAKE = 130, HATCH = 250;
const C = { sealed: HUES.blue, wake: HUES.ochre, hatch: HUES.red };
// how far development has run (0 paused .. 1 ready), and how open the case is
const grow = (phi) => smooth(WAKE + 10, HATCH, phi) * (1 - smooth(352, 360, phi));
const light = (phi) => smooth(WAKE - 10, WAKE + 20, phi) * (1 - smooth(300, 340, phi));
const open = (phi) => smooth(HATCH, HATCH + 40, phi) * (1 - smooth(345, 360, phi));
const out = (phi) => smooth(HATCH + 25, 345, phi);
const tempC = (x) => 4 + 16 * x;

export default {
  id: 'eggs',
  meta: {
    pageTitle: 'The Egg Case That Waits Centuries',
    fig: 'Fig. 05',
    caption: 'Daphnia · ephippium · resting eggs · dormancy',
    title: 'Two eggs that can <em>wait centuries</em>',
    lede: 'When the pond turns bad, a water flea seals two eggs in a dark, hardened case. Paused mid-development, they can lie in the mud for decades, sometimes centuries, until light and warmth wake them.',
    titleBlock: { title: 'Daphnia ephippium', dwg: 'DPH-EP-005' },
    alt: 'Interactive 3D cutaway of a water flea resting-egg case (ephippium) with two eggs that wake and hatch',
    layout: 'figure',
  },
  cycle: 360,
  start: 60,
  phases: [
    { name: 'Sealed', nick: 'sealed', list: 'Sealed', short: 'SEALED', key: 'Paused in the case', color: C.sealed,
      text: 'Two embryos lie paused mid-development inside a dark, hardened case made from the mother\'s shell. Sealed in, they survive drying, freezing and burial in the mud. Most hatch the next spring; some stay buried for decades, and a few for centuries.' },
    { name: 'Wake', nick: 'wake', list: 'Wake', short: 'WAKE', key: 'Light and warmth reach them', color: C.wake,
      text: 'Light and warmth are the main signals. When they reach the eggs, the paused embryos start developing again: the body forms and a dark eye appears.' },
    { name: 'Hatch', nick: 'hatch', list: 'Hatch', short: 'HATCH', key: 'Young swim out', color: C.hatch,
      text: 'The case splits open along its hinge and the young water fleas swim out, ready to start a new population. Scientists use exactly this to bring back water fleas from old lake mud.' },
  ],
  bounds: () => [0, WAKE, HATCH],
  instances: { count: 1, label: 'Case', short: 'Case', offset: [0] },
  driver: {
    inputLabel: 'Water temperature',
    inputHint: 'Warmer water speeds development up. Durations here are not to scale.',
    input: 0.6,
    start: 13.6,
    target: tempC,
    inputFormat: (x) => `${Math.round(tempC(x))} °C`,
    inertia: 1.5,
    degPerSec: (c) => 12 + c * 2,                 // illustrative: warmer -> faster
  },
  speeds: [4, 2, 1],
  speed: 1,
  gauge: { max: 24, minor: 1, major: 4, label: 'WATER · °C', unit: '°C', value: (s) => s.rate, readout: (v) => Math.round(v) },
  plot: { label: 'Development through one awakening', x: (phi) => phi / 360, y: (phi) => 100 * grow(phi), yUnit: '%', xTicks: ['sealed', 'wake', 'hatch'], yMin: 110 },
  chart: { label: 'Awakening', note: 'Blue: sealed and paused. Ochre: light and warmth restart development. Red: the case opens and the young swim out. Not to scale.', markers: [] },
  layers: [
    { key: 'light', label: 'Light', on: true },
    { key: 'mud', label: 'Mud', on: true },
    { key: 'near', label: 'Near half', on: true },
  ],
  view: CLEAN
    ? { target: [0, 0.25, 0], dir: [0.5, 1.2, 4.6], radius: 2.2, radiusFigure: 1.5, minDist: 3, maxDist: 30, box: [[-1.6, -0.9, -0.9], [1.7, 1.9, 0.9]] }
    : { target: [0, 0.3, 0], dir: [0.5, 1.2, 4.6], radius: 2.2, radiusFigure: PORTRAIT ? 1.95 : 2.1, radiusCompact: 2.0,
      minDist: 3, maxDist: 30, box: [[-1.7, -0.9, -0.9], [1.8, 2.0, 0.9]] },
  compactCallouts: [1, 2, 3, 4],

  build(kit, { state }) {
    const { THREE, part, toon, M, lineMat, ghostLine, ghostFill, stream, scene } = kit;
    const root = new THREE.Group();
    scene.add(root);
    const caseMat = toon('#3a2f27');
    const nearMat = toon('#3a2f27', { transparent: true, opacity: 0.28, depthWrite: false, polygonOffset: false });
    const eggMat = toon('#c9a876', { transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: false });
    const bodyMat = toon('#f3eee2');
    
    /* ---------- the case: two valves hinged along the straight back edge ---------- */
    const s = new THREE.Shape();                                   // saddle outline in the valve plane (x along hinge, y down from it)
    s.moveTo(-1.2, 0); s.lineTo(1.0, 0); s.lineTo(1.35, 0.14); s.lineTo(1.18, -0.24);
    s.bezierCurveTo(1.1, -0.62, 0.7, -0.92, 0.15, -0.98);
    s.bezierCurveTo(-0.4, -1.0, -0.95, -0.85, -1.18, -0.52);
    s.bezierCurveTo(-1.32, -0.3, -1.3, -0.1, -1.2, 0);
    const valveGeo = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 28 });
    const HINGE_Y = 1.0;
    const valves = [1, -1].map((side) => {
      const pivot = new THREE.Group();
      pivot.position.set(0, HINGE_Y, 0);
      const m = part(valveGeo, side > 0 ? nearMat : caseMat, { outline: side < 0 });
      m.position.z = side > 0 ? 0.32 : -0.38;                        // a little bulge either side of the eggs
      pivot.add(m);
      root.add(pivot);
      return { pivot, side, m };
    });
    // the hinge band along the top
    const hinge = part(new THREE.CylinderGeometry(0.028, 0.028, 2.25, 12).rotateZ(Math.PI / 2), caseMat);
    hinge.position.set(-0.1, HINGE_Y, -0.03);
    root.add(hinge);

    /* ---------- two eggs, each holding an embryo that waits, then grows ---------- */
    const eggs = [-0.42, 0.32].map((x, i) => {
      const g = new THREE.Group();
      g.position.set(x, HINGE_Y - 0.5, 0);
      g.rotation.z = (i ? -18 : 14) * D2R;
      const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), eggMat);   // the egg membrane stays in the case after hatching
      shell.scale.set(0.2, 0.34, 0.2);
      shell.position.copy(g.position); shell.rotation.z = g.rotation.z;
      shell.renderOrder = 2;
      root.add(shell);
      const emb = new THREE.Group();                                // paused embryo: a small ball of cells
      const body = part(new THREE.SphereGeometry(1, 24, 16), bodyMat, { edges: false });
      body.scale.set(0.09, 0.12, 0.09);
      emb.add(body);
      // the young water flea it becomes: upright, head up, facing -x like the line art
      const pup = new THREE.Group();
      const pb = part(new THREE.SphereGeometry(1, 28, 18), bodyMat);
      pb.scale.set(0.12, 0.17, 0.1); pup.add(pb);
      const head = part(new THREE.SphereGeometry(0.08, 20, 14), bodyMat); head.position.set(-0.05, 0.15, 0); pup.add(head);
      const eye = part(new THREE.SphereGeometry(0.038, 14, 10), M.dark, { edges: false }); eye.position.set(-0.1, 0.17, 0.05); pup.add(eye);
      const spine = part(new THREE.ConeGeometry(0.022, 0.14, 10), bodyMat); spine.position.set(0.05, -0.2, 0); spine.rotation.z = 0.5; pup.add(spine);
      const gut = part(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 8), toon('#b9d6a1'), { edges: false }); gut.position.set(-0.02, 0, 0.085); gut.rotation.z = 0.15; pup.add(gut);
      const ant = new THREE.Group(); ant.position.set(0, 0.17, 0); pup.add(ant);
      const antPts = [[0, 0, 0], [0.16, 0.1, 0], [0.16, 0.1, 0], [0.3, 0.2, 0], [0.16, 0.1, 0], [0.31, 0.05, 0]].map((q) => new THREE.Vector3(...q));
      ant.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(antPts), lineMat));
      pup.scale.setScalar(0.001);
      emb.add(pup);
      g.add(emb);
      root.add(g);
      return { g, emb, body, pup, ant, shell, home: g.position.clone(), rot: g.rotation.z, i };
    });

    /* ---------- light from above (the wake-up signal) ---------- */
    const lightG = new THREE.Group();
    root.add(lightG);
    const beamMat = new THREE.MeshBasicMaterial({ color: C.wake, transparent: true, opacity: 0, depthWrite: false });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.25, 2.4, 40, 1, true), beamMat);
    beam.position.set(0, 1.9, 0);
    beam.renderOrder = 1;
    lightG.add(beam);
    const rays = stream([[0, 3.0, 0.3], [0.05, 1.6, 0.2], [0.0, 0.7, 0.1]].map((p) => new THREE.Vector3(...p)), C.wake, { parent: lightG, count: 14, size: 7 });

    /* ---------- the mud it rests in ---------- */
    const mud = new THREE.Group();
    root.add(mud);
    const mudTop = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.5, 1.9), ghostFill);
    mudTop.position.set(0.05, -0.2, 0);
    mud.add(mudTop);
    const edge = [];
    for (let k = 0; k <= 40; k++) { const x = -1.75 + 3.6 * k / 40; edge.push(new THREE.Vector3(x, 0.05 + 0.03 * Math.sin(x * 5), 0.95)); }
    const mudLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(edge), ghostLine);
    mudLine.computeLineDistances();
    mud.add(mudLine);

    let lastTheta = state.theta;
    const tmp = new THREE.Vector3();
    function pose(theta, dt, st) {
      const d = theta - lastTheta; lastTheta = theta;
      const step = Math.max(0, Math.abs(d) < 180 ? d : 0);
      const phi = st.phi[0];
      const o = open(phi), gr = grow(phi), li = light(phi), ou = out(phi);
      valves.forEach(({ pivot, side }) => { pivot.rotation.x = -side * o * 38 * D2R; });   // halves swing apart
      beamMat.opacity = 0.16 * li;
      rays.advance(step * 0.01 * li); rays.mat.opacity = 0.85 * li;
      eggs.forEach((e) => {
        const k = 1 + 0.6 * smooth(0, 0.6, gr);                     // the embryo fills the egg as it develops ...
        const m = smooth(0.55, 0.85, gr);                            // ... then takes the shape of a young flea
        e.body.scale.set(0.09 * k * (1 - m) + 1e-3, 0.12 * k * (1 - m) + 1e-3, 0.09 * k * (1 - m) + 1e-3);
        e.pup.scale.setScalar(Math.max(1e-3, m * 0.95));
        e.ant.rotation.z = ou > 0.02 ? (0.35 * Math.sin(phi * 0.9 + e.i) - 0.1) : -0.35;   // rows once it is out
        // hatching: the young leave the egg and swim up out of the case
        const lift = ou * (1.35 + e.i * 0.25), drift = ou * (e.i ? 0.55 : -0.45);
        e.g.position.set(e.home.x + drift, e.home.y + lift + 0.06 * Math.sin(phi * 0.15 + e.i), e.home.z + ou * 0.35);
        e.g.rotation.z = e.rot * (1 - ou);
        e.shell.material = eggMat;
      });
    }
    const all = [
      { n: 1, name: 'Egg case (ephippium)', at: (v) => valves[1].m.localToWorld(v.set(-0.95, -0.62, 0.03)) },
      { n: 2, name: 'Two eggs', at: (v) => eggs[1].shell.localToWorld(v.set(0.6, -0.4, 0.5)) },
      { n: 3, name: 'Embryo → young flea', at: (v) => eggs[0].emb.localToWorld(v.set(-0.05, 0.02, 0.09)) },
      { n: 4, name: 'Hinge (splits open)', at: (v) => hinge.localToWorld(v.set(-0.9, 0.04, 0)) },
      { n: 5, name: 'Light + warmth', at: (v) => v.set(0.5, 2.2, 0.3) },
      { n: 6, name: 'Lake mud', at: (v) => v.set(1.5, -0.25, 0.95) },
    ];
    return {
      root,
      pose,
      setLayer(key, on) {
        if (key === 'light') lightG.visible = on;
        if (key === 'mud') mud.visible = on;
        if (key === 'near') valves[0].m.visible = on;
      },
      callouts: all.filter((c) => !CLEAN || [1, 2, 3, 4].includes(c.n)).map((c, i) => (CLEAN ? { ...c, n: i + 1 } : c)),
      readouts: [
        { label: 'Water', value: ({ s }) => `${Math.round(s.rate)} °C` },
        { label: 'Embryos', value: ({ phi }) => (grow(phi) < 0.05 ? 'paused' : grow(phi) < 0.95 ? { text: 'developing', cls: 'on' } : 'ready') },
        { label: 'Case', value: ({ phi }) => (open(phi) > 0.2 ? { text: 'open', cls: 'hot' } : 'sealed') },
        { label: 'Oldest hatched', value: () => 'about 700 years' },
      ],
    };
  },
};

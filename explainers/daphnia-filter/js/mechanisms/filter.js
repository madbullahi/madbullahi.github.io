/* =========================================================================
   Mechanism: how a water flea (Daphnia) filters water, as a side-view schematic.
   Driver variable theta = limb-beat degrees. One cycle = 360 = one beat of the legs.
   phi 0..180: promotion (legs swing forward): water is drawn from the filter chamber
               through the filter combs of limbs 3 and 4; particles stay on the combs.
   phi 180..360: remotion (legs swing back): the filtered water is expelled backwards.
   Checked against sources (Dec 2026): water enters through the ventral gape and leaves
   posteriorly; filtration during promotion, about half the cycle, no filtering on the
   return stroke (Fryer 1991); comb mesh about 0.4-0.7 um, D. magna feeds efficiently on
   bacteria (Geller & Mueller 1981); caught material goes to the food groove and forward to
   the mouth; thoracic beat ~3.8 Hz (D. pulicaria). One side shown, geometry simplified.
   +X = towards the head, +Y = towards the back (dorsal).
   ========================================================================= */
import { HUES, clamp01, smooth, D2R } from '../kit.js';

const CLEAN = typeof location !== 'undefined' && new URLSearchParams(location.search).has('clean');
const PORTRAIT = typeof window !== 'undefined' && window.innerHeight > window.innerWidth * 1.4;

// ---------- geometry ----------
const HINGE_Y = 0.62;
const LIMB_X = [0.95, 0.5, 0.05, -0.42, -0.86];        // limbs 1..5, front to back
const LIMB_L = [0.72, 0.85, 1.05, 1.0, 0.7];
const LIMB_W = [0.24, 0.28, 0.34, 0.32, 0.24];
const LAG = 14;                                        // limb 5 leads, each limb ahead by this many degrees
const AMP = 22, MID = -2;                              // swing: MID - AMP (back) .. MID + AMP (forward), degrees

// ---------- kinematics from one angle ----------
const mod360 = (a) => ((a % 360) + 360) % 360;
const limbPhi = (phi, i) => mod360(phi + LAG * (i - 2));          // i = 0..4; posterior limbs lead
const limbAng = (phi, i) => (MID - AMP * Math.cos(limbPhi(phi, i) * D2R)) * D2R;   // 0 = back, 180 = forward
const filtering = (phi) => (phi < 180 ? smooth(0, 14, phi) * (1 - smooth(166, 180, phi)) : 0);
const expelling = (phi) => (phi >= 180 ? smooth(180, 194, phi) * (1 - smooth(346, 360, phi)) : 0);
const hz = (x) => 2 + 3 * x;                            // slider 0..1 -> 2..5 Hz; 3.8 Hz at x = 0.6

const C = { suck: HUES.blue, push: HUES.red, food: '#7b8494' };

export default {
  id: 'filter',
  meta: {
    pageTitle: 'How a Water Flea Filters Water',
    fig: 'Fig. 04',
    caption: 'Daphnia · thoracic legs · filter combs · food groove',
    title: 'How a <em>water flea</em> filters water',
    lede: 'Five pairs of leaf-shaped legs beat about four times a second. The third and fourth pairs carry combs so fine that bacteria cannot pass. One side is shown, simplified.',
    titleBlock: { title: 'Daphnia filter', dwg: 'DPH-FL-004' },
    alt: 'Interactive 3D schematic of the filtering legs of a water flea, Daphnia',
    layout: 'figure',
  },
  cycle: 360,
  start: 30,
  phases: [
    { name: 'Swing forward', nick: 'suck', list: 'Suck', short: 'SUCK + FILTER', key: 'Water drawn through the combs', color: C.suck,
      text: 'The legs swing forward and the spaces between them widen. Water from the chamber between the legs is sucked through the filter combs on legs 3 and 4. Bacteria are bigger than the gaps in the combs, so they stay behind.' },
    { name: 'Swing back', nick: 'push', list: 'Push', short: 'PUSH OUT', key: 'Filtered water pushed out', color: C.push,
      text: 'The legs swing back and the filtered water is pushed out towards the rear, under the carapace. No filtering happens on this stroke. Meanwhile the catch is combed off into the food groove and carried forward to the mouth.' },
  ],
  bounds: () => [0, 180],
  instances: { count: 1, label: 'Legs', short: 'Legs', offset: [0] },
  driver: {
    inputLabel: 'Beat rate',
    inputHint: 'How fast the legs beat. About 3.8 times a second has been measured in a close relative of D. magna.',
    input: 0.6,
    start: 3.8,
    target: hz,
    inputFormat: (x) => `${hz(x).toFixed(1)} Hz`,
    inertia: 2,
    degPerSec: (f) => f * 360,
  },
  speeds: [32, 12, 1],
  speed: 12,
  gauge: { max: 6, minor: 0.25, major: 1, label: 'LEG BEATS · HZ', unit: 'Hz', value: (s) => s.rate, readout: (v) => v.toFixed(1) },
  plot: { label: 'Leg 3 angle through one beat', x: (phi) => phi / 360, y: (phi) => (limbAng(phi, 2) / D2R) + 30, yUnit: '°', xTicks: ['0°', 'one beat', '360°'], yMin: 60 },
  chart: { label: 'Beat chart', note: 'Blue: legs swing forward and water is sucked through the combs. Red: legs swing back and the filtered water leaves.', markers: [] },
  layers: [
    { key: 'shell', label: 'Carapace', on: true },
    { key: 'flow', label: 'Water flow', on: true },
    { key: 'gut', label: 'Gut', on: true },
  ],
  // clean (episode) render: turned head-up and seen from the other side, so the legs face left as in the line-art clip
  view: CLEAN
    ? { target: [0.15, 0.05, 0], dir: [-0.35, 0.9, -5], radius: 2.2, radiusFigure: 2.05, minDist: 4, maxDist: 30, box: [[-1.4, -2.1, -0.4], [1.5, 2.0, 0.4]] }
    : { target: [0.05, -0.15, 0], dir: [0.9, 0.35, 5], radius: 2.2, radiusFigure: PORTRAIT ? 1.95 : 2.2, radiusCompact: 2.0,
      minDist: 4, maxDist: 30, box: [[-2.1, -1.5, -0.4], [2.0, 1.4, 0.4]] },
  compactCallouts: [1, 2, 3, 4],

  build(kit, { state }) {
    const { THREE, part, toon, M, lineMat, ghostLine, ghostFill, stream, scene } = kit;
    const root = new THREE.Group();
    scene.add(root);
    if (CLEAN) root.rotation.z = Math.PI / 2;                 // head up
    const C_SUCK = new THREE.Color(C.suck), C_PUSH = new THREE.Color(C.push);
    const softLine = new THREE.LineBasicMaterial({ color: kit.INK, transparent: true, opacity: 0.4 });
    const tissue = toon('#ece6e2', { transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: false });

    /* ---------- carapace: dashed outline with the gape open at the bottom ---------- */
    const shell = new THREE.Group();
    root.add(shell);
    const arc = [];
    for (let k = 0; k <= 120; k++) {
      const t = (-62 + (292 * k) / 120) * D2R;            // leaves a gap at the bottom: the gape
      arc.push(new THREE.Vector3(0.05 + 2.0 * Math.cos(t), 0.05 + 1.32 * Math.sin(t), -0.3));
    }
    const shellLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(arc), ghostLine);
    shellLine.computeLineDistances();
    shell.add(shellLine);
    const shellFill = new THREE.Mesh(new THREE.CircleGeometry(1, 64), ghostFill);
    shellFill.scale.set(2.0, 1.32, 1); shellFill.position.set(0.05, 0.05, -0.32);
    shell.add(shellFill);

    /* ---------- body: trunk with the gut inside, mouth at the front ---------- */
    const trunk = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), tissue);
    trunk.scale.set(1.55, 0.3, 0.3); trunk.position.set(-0.05, 0.92, 0);
    root.add(trunk);
    const gutGroup = new THREE.Group();
    root.add(gutGroup);
    const gutCurve = new THREE.CatmullRomCurve3([[1.32, 0.18, 0], [1.4, 0.6, 0], [1.05, 0.98, 0], [0, 1.0, 0], [-1.1, 0.95, 0], [-1.65, 0.7, 0]].map((p) => new THREE.Vector3(...p)));
    const gutMat = toon('#cfe3b9');
    gutGroup.add(part(new THREE.TubeGeometry(gutCurve, 80, 0.1, 16, false), gutMat, { edges: false }));
    const mouth = part(new THREE.SphereGeometry(0.13, 20, 14), M.dark);
    mouth.position.set(1.3, 0.12, 0.05);
    root.add(mouth);

    /* ---------- legs: leaf plates hinged under the trunk; 3 and 4 carry filter combs ---------- */
    const leaf = (w, l) => {
      const s = new THREE.Shape();
      s.moveTo(-w * 0.35, 0); s.lineTo(w * 0.35, 0);
      s.bezierCurveTo(w * 0.7, -l * 0.35, w * 0.55, -l * 0.85, w * 0.05, -l);
      s.bezierCurveTo(-w * 0.45, -l * 0.9, -w * 0.7, -l * 0.4, -w * 0.35, 0);
      return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false, curveSegments: 18 });
    };
    const combMat = new THREE.LineBasicMaterial({ color: kit.INK, transparent: true, opacity: 0.75 });
    const legs = LIMB_X.map((x, i) => {
      const g = new THREE.Group();
      g.position.set(x, HINGE_Y, 0.12);
      g.add(part(leaf(LIMB_W[i], LIMB_L[i]), i === 2 || i === 3 ? M.valve : M.alloy));
      if (i === 2 || i === 3) {                              // filter comb: a dense fan of setae on the front edge
        const pts = [];
        const n = 22, L = LIMB_L[i];
        for (let k = 0; k < n; k++) {
          const f = 0.18 + 0.8 * (k / (n - 1));
          const bx = LIMB_W[i] * 0.42 * Math.sin(Math.PI * f) + 0.02, by = -L * f;
          const a = (-0.25 - 0.9 * f);                       // splay forward and down
          pts.push(new THREE.Vector3(bx, by, 0.04), new THREE.Vector3(bx + 0.42 * Math.cos(a), by + 0.42 * Math.sin(a), 0.04));
        }
        g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), combMat));
      }
      root.add(g);
      return g;
    });
    // caught bacteria: round dots riding on the comb of leg 3 (a stream that is never advanced)
    const caughtCurve = [];
    for (let k = 0; k < 7; k++) caughtCurve.push(new THREE.Vector3(0.16 + 0.12 * Math.sin(k * 1.7), -0.32 - 0.1 * k, 0.07));
    const caught = stream(caughtCurve, C.food, { parent: legs[2], count: 22, size: 9 });
    caught.mat.opacity = 0.95;

    /* ---------- food groove along the midline, under the legs ---------- */
    const grooveCurve = new THREE.CatmullRomCurve3([[-0.55, -0.62, 0.05], [0.1, -0.58, 0.05], [0.8, -0.42, 0.05], [1.22, -0.1, 0.05], [1.3, 0.1, 0.05]].map((p) => new THREE.Vector3(...p)));
    root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(grooveCurve.getPoints(40)), softLine));

    /* ---------- water and bacteria: in through the gape, through the combs, out the back ---------- */
    const flow = new THREE.Group();
    root.add(flow);
    const V = (p) => p.map((q) => new THREE.Vector3(...q));
    const inWater = stream(V([[0.75, -1.45, 0.2], [0.55, -0.95, 0.2], [0.3, -0.45, 0.2], [0.05, -0.15, 0.2], [-0.2, 0.0, 0.2], [-0.45, 0.1, 0.22]]), C.suck, { parent: flow, count: 40 });
    const inBact = stream(V([[0.8, -1.45, 0.25], [0.6, -0.95, 0.25], [0.38, -0.5, 0.25], [0.25, -0.3, 0.25]]), C.food, { parent: flow, count: 12, size: 9 });
    const outWater = stream(V([[-0.55, -0.1, 0.2], [-0.9, -0.55, 0.2], [-1.3, -1.0, 0.2], [-1.75, -1.4, 0.2]]), C.push, { parent: flow, count: 30 });
    const groove = stream(grooveCurve.getPoints(10), C.food, { parent: flow, count: 18, size: 8 });
    let inAmt = 0, outAmt = 0;

    /* ---------- pose ---------- */
    let lastTheta = state.theta;
    function pose(theta, dt, s) {
      const d = theta - lastTheta;
      lastTheta = theta;
      const step = Math.max(0, Math.abs(d) < 180 ? d : 0);
      const phi = s.phi[0];
      legs.forEach((g, i) => { g.rotation.z = limbAng(phi, i); });
      const f = filtering(phi), e = expelling(phi);
      inAmt += (f - inAmt) * Math.min(1, dt * 10);
      outAmt += (e - outAmt) * Math.min(1, dt * 10);
      inWater.advance(step * 0.0035 * f); inWater.mat.opacity = inAmt * 0.9;
      inBact.advance(step * 0.0035 * f); inBact.mat.opacity = 0.95;
      outWater.advance(step * 0.0045 * e); outWater.mat.opacity = outAmt * 0.9;
      groove.advance(step * 0.0012); groove.mat.opacity = 0.9;            // the catch moves forward all the time
    }
    const tmp = new THREE.Vector3();
    const all = [
      { n: 1, name: 'Legs (5 pairs, one side shown)', at: (v) => legs[0].localToWorld(v.set(0, -LIMB_L[0] * 0.6, 0.03)) },
      { n: 2, name: 'Filter comb (legs 3 and 4)', at: (v) => legs[3].localToWorld(v.set(0.2, -LIMB_L[3] * 0.75, 0.04)) },
      { n: 3, name: 'Caught bacteria', at: (v) => legs[2].localToWorld(v.set(0.26, -0.6, 0.07)) },
      { n: 4, name: 'Food groove', at: (v) => grooveCurve.getPointAt(0.35, v) },
      { n: 5, name: 'Mouth', at: (v) => mouth.getWorldPosition(v) },
      { n: 6, name: 'Gut', at: (v) => gutCurve.getPointAt(0.55, v) },
      { n: 7, name: 'Carapace', at: (v) => v.set(-1.5, 0.95, -0.3) },
      { n: 8, name: 'Gape (water in)', at: (v) => v.set(0.75, -1.3, 0) },
    ];
    return {
      root,
      pose,
      setLayer(key, on) {
        if (key === 'shell') shell.visible = on;
        if (key === 'flow') flow.visible = on;
        if (key === 'gut') { gutGroup.visible = on; trunk.visible = on; }
      },
      callouts: all.filter((c) => !CLEAN || [2, 3, 4, 5].includes(c.n)).map((c, i) => (CLEAN ? { ...c, n: i + 1 } : c)),
      readouts: [
        { label: 'Leg beats', value: ({ s }) => `${s.rate.toFixed(1)} per second` },
        { label: 'Legs', value: ({ phi }) => (phi < 180 ? 'swinging forward' : 'swinging back') },
        { label: 'Combs', value: ({ phi }) => (filtering(phi) > 0.2 ? { text: 'water passing, bacteria stay', cls: 'on' } : 'no flow') },
        { label: 'Filtered water', value: ({ phi }) => (expelling(phi) > 0.2 ? { text: 'pushed out', cls: 'hot' } : 'held') },
        { label: 'Comb gaps', value: () => 'about 0.4-0.7 µm' },
      ],
    };
  },
};

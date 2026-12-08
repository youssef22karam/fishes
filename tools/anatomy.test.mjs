import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { after, test } from 'node:test';
import { createServer } from 'vite';

execFileSync(process.execPath, ['tools/reassemble.mjs']);
const vite = await createServer({ configFile: false, appType: 'custom', server: { middlewareMode: true, watch: null } });
after(() => vite.close());

const { discover } = await vite.ssrLoadModule('/src/gen/discover.ts');
const { SPECIES_BY_ID } = await vite.ssrLoadModule('/src/gen/generate.ts');
const { BodyModel } = await vite.ssrLoadModule('/src/engine/model.ts');
const { buildFish } = await vite.ssrLoadModule('/src/engine/build.ts');
const { cranialLoft, headShape, isSeadragon } = await vite.ssrLoadModule('/src/engine/horseHead.ts');
const { horseAxis } = await vite.ssrLoadModule('/src/engine/seahorse.ts');

const specimen = (hab, seed, novelty = 0.68) => discover(hab, seed, novelty).fish.species;
const formSamples = new Map();
for (let i = 1; i <= 350; i++) {
  const sp = specimen('ornamental', i, 0.74);
  if (sp.horse && !formSamples.has(sp.horse.form)) formSamples.set(sp.horse.form, sp);
}

test('The head loft has a narrow, animated terminal opening across ornamental forms', () => {
  assert.ok(formSamples.size >= 10);
  for (const [form, { horse }] of formSamples) {
    const hs = headShape(horse, horseAxis(horse));
    const rows = 64, cols = 48;
    const head = cranialLoft(hs, rows, cols);
    assert.ok(head.rest.every(Number.isFinite), form);
    assert.ok(head.open.every(Number.isFinite), form);
    assert.ok(head.idx.every((i) => i >= 0 && i < head.rest.length / 3), form);
    const aperture = (rows + 4) * (cols + 1);
    const height = (coords) => Math.hypot(
      coords[aperture * 3] - coords[(aperture + cols / 2) * 3],
      coords[aperture * 3 + 1] - coords[(aperture + cols / 2) * 3 + 1],
    );
    assert.ok(height(head.open) > height(head.rest) * 3, form);
    assert.ok(height(head.open) < hs.skull * 0.43, form);
  }
});

test('Seahorse neck and appendages stay registered in both tail poses', () => {
  for (const sp of [specimen('ornamental', 94, 0.7), specimen('ornamental', 844144065), ...['pygmy', 'crowned', 'maned', 'leafy', 'weedy', 'ribbon'].map((key) => formSamples.get(key))]) {
    const fish = buildFish(sp, sp.horse.seed);
    try {
      const b = fish.group.getObjectByName('body').geometry;
      const h = fish.group.getObjectByName('head').geometry;
      const bp = b.getAttribute('position'), hp = h.getAttribute('position');
      const neck = 132 * 113; // body loft: 112 columns
      for (let j = 0; j < 113; j++) {
        for (const comp of ['getX', 'getY', 'getZ']) {
          assert.ok(Math.abs(bp[comp](j) - hp[comp](neck + j)) < 1e-6, sp.name);
          assert.ok(Math.abs(b.morphAttributes.position[0][comp](j) - hp[comp](neck + j)) < 1e-6, sp.name);
          assert.ok(Math.abs(h.morphAttributes.position[0][comp](neck + j) - hp[comp](neck + j)) < 1e-6, sp.name);
          assert.ok(Math.abs(b.getAttribute('normal')[comp](j) - h.getAttribute('normal')[comp](neck + j)) < 1e-6, sp.name);
        }
      }
      const lobes = fish.group.getObjectByName('skin:marine-lobes');
      assert.equal(!!lobes, isSeadragon(sp.horse) && sp.horse.fronds > 0.02, sp.name);
      for (const mesh of fish.group.children) {
        const attr = mesh.geometry.getAttribute('position');
        assert.ok(attr.array.every(Number.isFinite), `${sp.name}: ${mesh.name}`);
        if (mesh.name.startsWith('skin:') && mesh.geometry.morphAttributes.position) {
          assert.equal(mesh.geometry.morphAttributes.position[0].count, attr.count, mesh.name);
        }
      }
      fish.tick({ ft: 5, clock: 7.5, dt: 1, fins: true, eyes: true, swim: true, gape: 1 });
      assert.equal(fish.group.getObjectByName('head').morphTargetInfluences[0], 1);
      assert.ok(fish.group.getObjectByName('body').morphTargetInfluences[0] > 0.5);
    } finally { fish.dispose(); }
  }
});

test('Jaw weights and soft tissue match behind the rictus, including rigid bills', () => {
  const lancer = specimen('seagrass', 568417444);
  assert.equal(lancer.rostrum.kind, 'bill');
  for (const sp of [lancer, ...Object.values(SPECIES_BY_ID)]) {
    const model = new BodyModel(sp, 2);
    if (!model.hasJaw()) continue;
    for (const x of [0, 0.002, 0.018, 0.037, 0.10]) {
      const s = model.rictus.s + x, phi = model.seamPhi(s);
      const u = model.poseAt(s, phi, false), l = model.poseAt(s, phi, true);
      assert.ok(Math.abs(u.jaw - l.jaw) < 1e-6, sp.name);
      for (let i = 0; i < 4; i++) assert.ok(Math.abs(u.plastic[i] - l.plastic[i]) < 1e-6, sp.name);
    }
    assert.ok(Number.isFinite(model.jawAngle()), sp.name);
    if (model.slenderJaw()) assert.ok(model.jawAngle() <= 19, sp.name);
  }
});

test('Ordinary fish do not render marine lobes, even with saved legacy fronds', () => {
  const sp = { ...specimen('seagrass', 568417444), fronds: { c: '#516920', at: [[0.4, 1, 0.12]] } };
  const fish = buildFish(sp, 568417444, { paint: false });
  try {
    assert.ok(!fish.group.children.some((m) => /frond|marine-lobe/.test(m.name)));
    for (const name of ['lip:upper', 'lip:lower', 'oral:floor', 'oral:palate', 'oral:corner:R', 'oral:corner:L']) {
      const p = fish.group.getObjectByName(name).geometry.getAttribute('position');
      assert.ok(p.array.every(Number.isFinite), name);
    }
  } finally { fish.dispose(); }
});
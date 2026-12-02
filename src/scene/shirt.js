import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';
import { BRAND } from '../brand.js';

// The hero object: a real 3D T-shirt.
// Model: "TShirt Basic Marvelous" by NairoDraw, CC-BY 4.0 (credit shown on the page, licence in
// public/models/shirt/license.txt). It was made in Marvelous Designer, the clothing-simulation tool,
// so its folds are real cloth folds.
//
// What we change:
// - Size and position: normalised to 1 unit tall, centred on the origin, front facing +z.
// - Fit: the original is a regular fit; Pau's shirt is oversized/boxy, so we widen the body and the
//   sleeves a little (x) and give it a touch more depth (z). Not a true dropped-shoulder cut, but it
//   reads roomier.
// - Material: plain black cotton. `sheen` is the key to fabric: a soft velvety glow at grazing angles
//   that plastic never has. We keep the model's own normal map, so the weave shows up close.
const OVERSIZE = { x: 1.12, y: 1, z: 1.06 };

export async function loadShirt(url) {
  const gltf = await new GLTFLoader().loadAsync(url); // goes through the shared loading manager → loader waits
  const model = gltf.scene;

  // One cotton material for every part (body, sleeve, collar, label), reusing the weave normal map.
  let normalMap = null;
  model.traverse((o) => o.isMesh && !normalMap && (normalMap = o.material.normalMap));
  const cotton = new THREE.MeshPhysicalMaterial({
    color: BRAND.fabric,
    roughness: 0.92,
    metalness: 0,
    // Sheen colour sets how bright the velvety edge glow is. White sheen on black fabric washes the
    // whole shirt to grey, so black cotton gets a dark grey sheen: a soft lift on the folds, still black.
    sheen: 1,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color('#2e2e2e'),
    normalMap,
    normalScale: new THREE.Vector2(0.6, 0.6),
    side: THREE.DoubleSide, // the inside shows through the neck and the hem
  });
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.material = cotton;
    o.castShadow = o.receiveShadow = true;
  });

  // Normalise: measure, then scale to 1 unit tall and move the centre to the origin.
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  const k = 1 / size.y;
  const fit = new THREE.Group(); // holds the normalisation + oversize; `group` stays free for animation
  model.position.sub(centre);
  fit.add(model);
  fit.scale.set(k * OVERSIZE.x, k * OVERSIZE.y, k * OVERSIZE.z);

  // Three layers, each moved by a different thing so they never fight:
  //   group → scroll animations (sections)   lift → the one-off intro rise   fit → model + idle sway
  const group = new THREE.Group();
  group.name = 'shirt';
  const lift = new THREE.Group();
  lift.add(fit);
  group.add(lift);
  group.updateMatrixWorld(true);

  // Where the print goes: shoot a ray at the front of the chest (from +z, at 62% of the height,
  // i.e. 0.12 above the centre) and take the point and surface direction it hits.
  const ray = new THREE.Raycaster(new THREE.Vector3(0, 0.12, 5), new THREE.Vector3(0, 0, -1));
  const hit = ray.intersectObject(fit, true)[0];
  const frontPoint = hit ? hit.point.clone() : new THREE.Vector3(0, 0.12, 0.1);
  const frontNormal = hit ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld) : new THREE.Vector3(0, 0, 1);
  const worldSize = new THREE.Box3().setFromObject(fit).getSize(new THREE.Vector3());

  // A gentle sway, as if the shirt hangs from a hook. Time-based ambient motion (off for reduced motion).
  let swaying = false, t = 0;
  function tick(dt) {
    if (!swaying) return;
    t += dt;
    fit.rotation.z = Math.sin(t * 0.9) * 0.012;
    fit.rotation.y = Math.sin(t * 0.6) * 0.035;
  }

  // The print, projected onto the body like a decal: a "projector" box placed in front of the chest
  // cuts the print out of the fabric's own surface, so it follows every fold instead of floating flat.
  // Oversized front print: 56% of the shirt's full width (sleeves included), centred a little below
  // the chest point so it covers chest and belly.
  let body = null;
  fit.traverse((o) => o.isMesh && (!body || o.geometry.attributes.position.count > body.geometry.attributes.position.count) && (body = o));
  function applyPrint({ texture, aspect }) {
    const width = worldSize.x * 0.56;
    const centreY = -0.045;
    const r = new THREE.Raycaster(new THREE.Vector3(0, centreY, 5), new THREE.Vector3(0, 0, -1));
    const h = r.intersectObject(body, false)[0];
    if (!h) return null;
    const n = h.face.normal.clone().transformDirection(body.matrixWorld);
    const aim = new THREE.Object3D();
    aim.position.copy(h.point);
    aim.lookAt(h.point.clone().add(n)); // the projector faces straight into the fabric
    const geo = new DecalGeometry(body, h.point, aim.rotation, new THREE.Vector3(width, width / aspect, 0.25));
    const mat = new THREE.MeshPhysicalMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      polygonOffset: true, // drawn just in front of the fabric it sits on, without z-fighting
      polygonOffsetFactor: -4,
      roughness: 0.95, // plastisol-ish ink: matte, no sheen
      normalMap: cotton.normalMap, // the weave shows through the ink, like a real print
      normalScale: new THREE.Vector2(0.5, 0.5),
    });
    const decal = new THREE.Mesh(geo, mat);
    // DecalGeometry is built in world space; bring it into `fit`'s space so it moves with the shirt.
    decal.applyMatrix4(fit.matrixWorld.clone().invert());
    fit.add(decal);
    return decal;
  }

  return {
    group,
    lift,
    applyPrint,
    meshes: fit, // what decals project onto
    frontPoint,
    frontNormal,
    size: worldSize,
    material: cotton,
    tick,
    setSway(on) {
      swaying = on;
      if (!on) fit.rotation.set(0, 0, 0);
    },
  };
}

// Fallback when the 3D model can't load (slow or failed download): a flat T-shirt silhouette in the
// same black fabric with the print on it. Same shape of object as loadShirt's result (group / lift /
// tick / setSway), so every section works unchanged — the story still reads, just in 2D.
export function flatShirt(print) {
  const s = new THREE.Shape();
  const pts = [[-0.3, -0.5], [0.3, -0.5], [0.3, 0.18], [0.5, 0.08], [0.56, 0.27], [0.3, 0.5], [0.1, 0.5], [0, 0.44], [-0.1, 0.5], [-0.3, 0.5], [-0.56, 0.27], [-0.5, 0.08], [-0.3, 0.18]];
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  const fit = new THREE.Group();
  fit.add(new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ color: BRAND.fabric, roughness: 0.95, side: THREE.DoubleSide })));
  if (print) {
    const w = 0.56;
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(w, w / print.aspect),
      new THREE.MeshBasicMaterial({ map: print.texture, transparent: true, depthWrite: false, side: THREE.DoubleSide })
    );
    plane.position.set(0, -0.045, 0.002);
    fit.add(plane);
  }
  const lift = new THREE.Group();
  lift.add(fit);
  const group = new THREE.Group();
  group.name = 'shirt (flat fallback)';
  group.add(lift);
  return { group, lift, meshes: fit, tick() {}, setSway() {}, flat: true };
}

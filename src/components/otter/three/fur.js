import * as THREE from "three";

// Shell-texture plush fur.
// Each furry mesh gets one InstancedMesh child that reuses its geometry. Instance i is pushed
// out along the normals to shell i, and the fragment shader cuts the shell into strands:
// a jittered 3D cell grid in object space gives each cell one strand that thins towards its tip.
// Strands are grouped into tufts that lean and vary in height and shade together, which is what
// makes faux fur read as fluffy instead of a flat carpet. Strands are cut with discard (no
// blending), so nothing needs sorting and all the shells of a mesh are one draw call.
//
// Per-vertex `furMask` (0..1) scales fur length: short on the face, parted along seams, none
// over the eyes. Phones and low-core machines get fewer shells and lighter meshes.

export const LOW_END =
  typeof window !== "undefined" &&
  (window.matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency || 8) <= 4);

export const FUR_SHELLS = LOW_END ? 8 : 14;

const cache = new Map();

function furMaterial(base, o) {
  const key = `${base.uuid}|${o.length}|${o.density}|${o.gravity}|${o.clump}`;
  if (cache.has(key)) return cache.get(key);

  const mat = base.clone();
  mat.sheen = 0; // the shells get their soft edge from the Fresnel term below, which is cheaper
  const uniforms = {
    furShells: { value: FUR_SHELLS },
    furLength: { value: o.length },
    furDensity: { value: o.density },
    furGravity: { value: o.gravity },
    furClump: { value: o.clump },
    furRim: { value: new THREE.Color(o.rim) },
    furScatter: { value: o.scatter },
  };

  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float furShells;
        uniform float furLength;
        uniform float furDensity;
        uniform float furGravity;
        attribute float furMask;
        varying float vFurL;
        varying float vFurMask;
        varying vec3 vFurP;`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vFurL = (float(gl_InstanceID) + 1.0) / furShells;
        vFurMask = furMask;
        vFurP = position * furDensity;
        float furLen = furLength * furMask;
        // world "down" in this mesh's own space, so the fur droops the same way however it's posed
        vec3 furDown = normalize((vec4(0.0, -1.0, 0.0, 0.0) * modelMatrix).xyz);
        transformed += normalize(objectNormal) * furLen * vFurL + furDown * furLen * furGravity * vFurL * vFurL;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float furClump;
        uniform vec3 furRim;
        uniform float furScatter;
        varying float vFurL;
        varying float vFurMask;
        varying vec3 vFurP;

        float furHash(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }
        // smooth value noise, so tufts blend into each other instead of showing a grid
        float furNoise(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(furHash(i), furHash(i + vec3(1, 0, 0)), f.x), mix(furHash(i + vec3(0, 1, 0)), furHash(i + vec3(1, 1, 0)), f.x), f.y),
            mix(mix(furHash(i + vec3(0, 0, 1)), furHash(i + vec3(1, 0, 1)), f.x), mix(furHash(i + vec3(0, 1, 1)), furHash(i + vec3(1, 1, 1)), f.x), f.y),
            f.z);
        }
        // 0..1 height along the strand at this point, or 2.0 if there is no strand here
        float furStrand(vec3 p, float L) {
          vec3 cell = floor(p);
          vec3 f = fract(p) - 0.5;
          vec3 jitter = vec3(furHash(cell + 7.1), furHash(cell + 3.7), furHash(cell + 1.3)) - 0.5;
          float t = L / (0.5 + 0.5 * furHash(cell));
          float d = length(f - jitter * 0.45);
          return (t < 1.0 && d < 0.72 * pow(1.0 - t, 0.6)) ? t : 2.0;
        }`
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        if (vFurMask < 0.06) discard; // bare (around the eyes)
        // Tufts: neighbouring strands lean the same way and share a height and shade
        vec3 tuft = vFurP * furClump;
        float tuftH = furNoise(tuft + 19.7);
        vec3 lean = vec3(furNoise(tuft + 2.1), furNoise(tuft + 5.3), furNoise(tuft + 9.1)) - 0.5;
        vec3 fp = vFurP + lean * vFurL * 1.6;
        float fL = vFurL / (0.75 + 0.45 * tuftH);
        float furT = min(furStrand(fp, fL), furStrand(fp * 1.31 + 11.3, fL));
        if (furT > 1.0) discard;
        // Shadowed at the roots, lighter at the tips, a little variation between tufts
        diffuseColor.rgb *= mix(0.6, 1.1, vFurL) * (0.92 + 0.16 * tuftH);`
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        // Fresnel rim: the outer shells glow at grazing angles, giving the fuzzy halo
        float furFres = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.2);
        totalEmissiveRadiance += furRim * furFres * vFurL * 0.6;
        // Light scattering through the tips (cheap subsurface look)
        totalEmissiveRadiance += diffuseColor.rgb * furScatter * vFurL;`
      );
  };
  mat.customProgramCacheKey = () => "otter-fur-shells";
  mat.addEventListener("dispose", () => cache.delete(key));
  cache.set(key, mat);
  return mat;
}

// The solid mesh under the shells is the "backing fabric": darker, so the gaps between strands read as depth.
function darkenBacking(mat) {
  if (mat.userData.furBacking) return;
  mat.userData.furBacking = true;
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <color_fragment>",
      "#include <color_fragment>\n diffuseColor.rgb *= 0.6;"
    );
  };
  mat.customProgramCacheKey = () => "otter-fur-backing";
}

/**
 * Adds fur shells to every mesh under `root` that uses one of `materials`.
 * `userData.fur` on a mesh scales its fur length (0 = none); a `furMask` vertex attribute varies it locally.
 */
export function addFur(root, materials, opts = {}) {
  const o = { length: 0.075, density: 46, gravity: 0.5, clump: 0.16, rim: "#f6e2cc", scatter: 0.14, ...opts };
  const targets = [];
  root.traverse((m) => {
    if (m.isMesh && !m.isInstancedMesh && !m.userData.furShell && materials.includes(m.material) && m.userData.fur !== 0) targets.push(m);
  });
  for (const m of targets) {
    const scale = m.userData.fur ?? 1;
    if (!m.geometry.attributes.furMask) {
      const n = m.geometry.attributes.position.count;
      m.geometry.setAttribute("furMask", new THREE.BufferAttribute(new Float32Array(n).fill(1), 1));
    }
    darkenBacking(m.material);
    const shells = new THREE.InstancedMesh(
      m.geometry,
      furMaterial(m.material, { ...o, length: +(o.length * scale).toFixed(4) }),
      FUR_SHELLS
    );
    shells.frustumCulled = false; // instance bounds don't include the shell offset
    shells.userData.furShell = true;
    m.add(shells);
  }
}

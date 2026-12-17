# stl2glb

Turns a heavy Onshape STL export into a Draco compressed GLB for the model viewer.

Onshape exports a loose triangle soup: every triangle carries its own three corners,
so a shared corner is written once per triangle that touches it, and every corner
carries a per-face normal. Both are wasted bytes, and the second one is what stops
the first from being recovered - weld on position alone and the vertex count halves,
weld on position *and* normal and nothing merges at all.

`stl2glb.py` welds on the exact 32-bit coordinates (the exporter emits identical
bytes for a shared corner, so no tolerance is needed) and drops normals entirely.
The viewer flat-shades the result, which is what it already does for STL parts -
`createMeshWithMaterial` calls `computeVertexNormals` on unindexed geometry, giving
per-face normals either way. What comes out is positions plus indices, and indices
are what Draco compresses hardest.

Only worth doing for parts that are actually heavy - a printed bracket at a few
thousand triangles is smaller as an STL than the GLB container would be.

## Usage

```sh
python3 tools/stl2glb/stl2glb.py part.stl /tmp/part-raw.glb

npx @gltf-transform/cli@4.4.2 optimize /tmp/part-raw.glb part.glb \
  --compress draco --texture-compress false --palette false --simplify false
```

Same flags as `tools/wrl2glb` - `simplify` would decimate the mesh, which is a
separate decision from compressing it, and there are no textures to compress.

Then point the entry in the project view at the `.glb` and delete the `.stl`, so
the 37 MB original never reaches git.

## Materials

The GLB carries one placeholder material with `metallicFactor` written out
explicitly (the glTF default of 1.0 renders black with no environment map). It is
not what you see: `applyPartMaterial` in `ModelViewer.vue` replaces it with the same
surface the STL parts get, driven by the `colorHex` on the entry, so a converted
part sits in an assembly looking like its neighbours. That swap is keyed on the
entry having a `colorHex` - board exports, which bake real materials and set none,
are left alone.

## Units and origin

Unchanged from the STL. Both formats are plain float millimetres and this project
models everything Z up, and `GLTFLoader` applies no axis conversion of its own, so
a part converted in place needs no `scale`, `position` or `rotation` on its entry -
unlike the KiCad boards, which come out of `wrl2glb` in metres around the sheet
origin.

## Checking the result

`inspect` should report the same triangle count as the STL and a bounding box
matching it to a few microns:

```sh
npx @gltf-transform/cli@4.4.2 inspect part.glb
```

Draco quantises positions to 14 bits by default, which over the 232 mm base works
out at a 14 micron grid - two orders of magnitude below what the printer resolves.
To check against the source rather than trust the numbers, decode it back and
compare:

```sh
npx @gltf-transform/cli@4.4.2 cp part.glb /tmp/part-decoded.glb
```

Rounded coordinates are a bad way to compare the two meshes - a vertex sitting near
a grid boundary rounds to either side of it, so the comparison measures the rounding
and not the geometry. Nearest-neighbour distance bounds the error directly, and
surface area and enclosed volume are tolerance-insensitive and catch anything
structural. What went through so far, all at the same triangle count:

| part | before | after | vertices | worst deviation | volume |
| --- | --- | --- | --- | --- | --- |
| `lamp-base-v2.0` | 37.8 MB | 910 KB | 2,267,250 -> 377,881 | 12 µm | 0.005% |
| `lamp-esp32-v2.0` | 2.8 MB | 71.8 KB | 168,756 -> 23,538 | 1.2 µm | 0.042% |

Draco can come back with *more* vertices than the weld produced - the board decodes
to 28,146 against 23,538 - because edgebreaker splits them at non-manifold seams.
The source has 58 duplicate triangles in it, which is the kind of thing that causes
it. Triangle count and volume are what matter; the extra vertices are duplicates.

## The decoder

`public/draco/` has to hold the **gltf** variant of the decoder, not the generic
one - they are different builds and only the gltf one decodes
`KHR_draco_mesh_compression`. It is already correct; if it ever needs refreshing:

```sh
cp node_modules/three/examples/jsm/libs/draco/gltf/draco_decoder.wasm \
   node_modules/three/examples/jsm/libs/draco/gltf/draco_wasm_wrapper.js public/draco/
```

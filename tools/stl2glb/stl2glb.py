#!/usr/bin/env python3
"""Binary STL -> uncompressed GLB, welded and indexed, ready for Draco.

Onshape writes one loose triangle soup per part, so the same corner is repeated
in every triangle that touches it. Welding on the exact 32-bit coordinates (the
exporter emits identical bytes for a shared corner) is what makes Draco pay off:
it turns 3N vertices into the ~N/2 the surface actually has, and the rest of the
file becomes indices, which Draco compresses far harder than positions.

Normals are deliberately dropped. Keeping STL's per-face normals would block the
weld - every corner would stay split three ways - and the viewer flat-shades the
part anyway, exactly as it does for the STL parts next to it.

Usage: python3 tools/stl2glb/stl2glb.py in.stl out.glb
"""
import json
import struct
import sys


def read_stl(path):
    data = open(path, 'rb').read()
    if data[:5] == b'solid' and b'facet normal' in data[:512]:
        raise SystemExit(f'{path}: ASCII STL, only binary is supported')
    count = struct.unpack('<I', data[80:84])[0]
    if len(data) < 84 + count * 50:
        raise SystemExit(f'{path}: truncated - {count} triangles do not fit')

    seen = {}
    positions = bytearray()
    indices = bytearray()
    off = 84
    for _ in range(count):
        for v in range(3):
            raw = data[off + 12 + v * 12:off + 24 + v * 12]
            i = seen.get(raw)
            if i is None:
                i = len(seen)
                seen[raw] = i
                positions += raw
            indices += struct.pack('<I', i)
        off += 50
    return count, len(seen), positions, indices


def bounds(positions):
    lo = [float('inf')] * 3
    hi = [float('-inf')] * 3
    for x, y, z in struct.iter_unpack('<3f', positions):
        for k, c in enumerate((x, y, z)):
            if c < lo[k]:
                lo[k] = c
            if c > hi[k]:
                hi[k] = c
    return lo, hi


def build_glb(tris, verts, positions, indices):
    pad = lambda b, fill: b + fill * (-len(b) % 4)
    idx_bytes = pad(bytes(indices), b'\x00')
    pos_bytes = pad(bytes(positions), b'\x00')
    lo, hi = bounds(positions)

    gltf = {
        'asset': {'version': '2.0', 'generator': 'tools/stl2glb'},
        'scene': 0,
        'scenes': [{'nodes': [0]}],
        'nodes': [{'mesh': 0}],
        'meshes': [{'primitives': [{'attributes': {'POSITION': 1}, 'indices': 0, 'material': 0}]}],
        # matches createMeshWithMaterial in ModelViewer.vue - metallicFactor has to
        # be written out, the glTF default of 1.0 renders black with no environment map
        'materials': [{
            'name': 'part',
            'pbrMetallicRoughness': {
                'baseColorFactor': [1, 1, 1, 1],
                'metallicFactor': 0.05,
                'roughnessFactor': 0.6,
            },
            'doubleSided': True,
        }],
        'accessors': [
            {'bufferView': 0, 'componentType': 5125, 'count': tris * 3, 'type': 'SCALAR'},
            {'bufferView': 1, 'componentType': 5126, 'count': verts, 'type': 'VEC3',
             'min': lo, 'max': hi},
        ],
        'bufferViews': [
            {'buffer': 0, 'byteOffset': 0, 'byteLength': len(idx_bytes), 'target': 34963},
            {'buffer': 0, 'byteOffset': len(idx_bytes), 'byteLength': len(pos_bytes), 'target': 34962},
        ],
        'buffers': [{'byteLength': len(idx_bytes) + len(pos_bytes)}],
    }

    js = pad(json.dumps(gltf, separators=(',', ':')).encode(), b' ')
    bin_ = idx_bytes + pos_bytes
    chunks = struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(bin_)) + b'BIN\x00' + bin_
    return b'glTF' + struct.pack('<II', 2, 12 + len(chunks)) + chunks


if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    src, dst = sys.argv[1], sys.argv[2]
    tris, verts, positions, indices = read_stl(src)
    open(dst, 'wb').write(build_glb(tris, verts, positions, indices))
    print(f'{src} -> {dst}: {tris} triangles, {tris * 3} -> {verts} vertices')

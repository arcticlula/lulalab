# wrl2glb

Turns a KiCad VRML export into a Draco compressed GLB for the board viewer.

KiCad 10 rebuilt `kicad-cli pcb export glb` on the STEP/OCC kernel, and its output
does not match the GLBs already in `public/*/models/pcb/`: it omits `metallicFactor`
(the glTF default is 1.0, so everything renders black without an environment map)
and writes the board body, soldermask and silkscreen as separate `BLEND` sheets,
which makes the whole board see-through in three.js.

The older boards came through the VRML exporter instead, which KiCad 10 still has.
This converts that VRML with the same `VRMLLoader` the viewer itself uses, so what
comes out is what the site will render.

## Usage

Export from KiCad (component models live outside the board file, so the paths have
to be declared):

```sh
MODELS=/Applications/KiCad/KiCad.app/Contents/SharedSupport/3dmodels

kicad-cli pcb export vrml -f --units m --user-origin 0x0mm -o board.wrl \
  -D KICAD10_3DMODEL_DIR="$MODELS" \
  -D KICAD9_3DMODEL_DIR="$MODELS" \
  -D KICAD_LUIS_3D="$HOME/Documents/Projects/Kicad Libs/Luis.3dshapes" \
  path/to/board.kicad_pcb
```

Copy it into `public/` so the dev server can serve it, start the receiver and the
dev server, then load the page once per variant:

```sh
cp board.wrl public/_conv.wrl
python3 tools/wrl2glb/saver.py out.glb &   # listens on :8907
npm run dev                                 # serves convert.html

# full board
open 'http://localhost:5173/convert.html?src=/_conv.wrl'
# bare board - keeps only groups spanning most of the model, dropping components
open 'http://localhost:5173/convert.html?src=/_conv.wrl&bare=1'
```

`convert.html` has to sit at the project root to be served, so copy it up while
converting and remove it afterwards.

Finally compress, matching the existing files (`palette` would collapse the ~31
materials into a texture atlas, `simplify` would chew up the fine silkscreen):

```sh
npx @gltf-transform/cli@4.4.2 optimize out.glb final.glb \
  --compress draco --texture-compress false --palette false --simplify false
```

## Units and origin

The two pipelines do not agree, which only shows up once boards are placed next to
each other (`Assembly` in the viewer) - on its own each model is framed by the
camera and looks fine either way.

| source | units | origin |
| --- | --- | --- |
| older boards (`main-board`, `display-board-big`, `old-display-board-adapter` v3.0) | metres | KiCad sheet, board centre at (100, 100) |
| this pipeline (`display-board-small` v3.0) | inches | board centre |

Y is negated in both (KiCad counts down, three.js up) and the board plane sits at
z = 0, 1.75 mm thick. So an assembly entry scales by 1000 (or 25.4 for a board off
this pipeline) to reach mm, and a sheet-origin board also shifts by
`{ x: -100, y: 100 }` to bring its centre to the origin - see the `scale` /
`position` / `rotation` fields on `IModel` and the `ns3-assembly` block in
`src/views/projects/NetscoreV3.vue`, which places its boards off their mounting
holes.

`--units m --user-origin 0x0mm` reproduces the old convention exactly, which is what
the command above uses - KiCad 10 defaults to inches and re-centres on the board, and
both have to be undone to land back on metres around the sheet origin. Verified by
re-exporting `main-board` v3.0 in place: same 38 materials, same
`x[49, 151] y[-117, -83]` mm, 1227588 bytes against the previous 1227620, and its
assembly entry needed no change.

Only `display-board-small` v3.0 is on the centred-inch convention, so it is the one entry
that scales by 25.4 with no positional shift.

## Checking the result

Compare against a board that already looks right - the material palette should
line up, and nothing should have a non-zero `metallicFactor`:

```sh
python3 - <<'PY'
import json, struct
p = 'public/netscore-common/models/pcb/display-board-small-v3.0.glb'
d = open(p,'rb').read(); n = struct.unpack('<I', d[12:16])[0]
j = json.loads(d[20:20+n])
for m in j['materials']:
    pbr = m['pbrMetallicRoughness']
    print(m.get('name'), pbr.get('baseColorFactor'), m.get('alphaMode','OPAQUE'), pbr.get('metallicFactor'))
PY
```

A bare board should come out with 5 materials; a populated one around 30.

Chrome can drive this headless, but **not** with `--virtual-time-budget` - virtual
time never advances past the load and the page sits at 0% CPU forever. Drop it, let
the browser run, and poll for the output file:

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu --no-first-run \
  --user-data-dir=/tmp/wrl2glb-profile \
  'http://localhost:5173/convert.html?src=/_conv.wrl' &
until [ -s out.glb ]; do sleep 3; done; pkill -f headless=new
```

# pcb-layers

Makes a top-view animation that steps through a KiCad board's layers for the media
carousel. It goes from the assembled board to the bare board, then through every copper
layer from F.Cu down to B.Cu, and loops back. A stackup legend in the corner shows the
layer on screen and the net poured on it (`GND`, `+3.3V`), or `signal` when there is no zone.

The 3D viewer can't do this. The VRML export behind the board GLBs (see `tools/wrl2glb`)
holds only the outer copper, the mask and the silk. The inner layers exist only in the
board file, so this script plots them from there.

## Usage

```sh
python3 tools/pcb-layers/pcb_layers.py path/to/board.kicad_pcb public/<slug>/videos/<name>
```

This writes `public/<slug>/videos/<name>.mp4` and `public/<slug>/videos/avif/<name>.avif`,
the pair `MediaCarousel` expects for a video. The board is not changed. It takes about
two minutes. Then add the entry to the page:

```ts
{ type: 'video', src: '<slug>/videos/<name>.mp4', description: '...' }
```

Requirements: KiCad 10 (`kicad-cli`, or set `KICAD_CLI`), Google Chrome, `avifenc`,
`ffmpeg`, and a `python3` with Pillow and numpy. Component models resolve through the
same `-D` paths as `tools/wrl2glb`, including `KICAD_LUIS_3D`.

| flag | default | |
| --- | --- | --- |
| `--size` | `1600x800` | output frame. The carousel is 2:1 |
| `--zoom` | `1.6` | `kicad-cli pcb render` zoom. Make it smaller if a part leaves the frame |
| `--legend` | `0.56,0.08` | top-left corner of the legend, as fractions of the frame. Put it where the board leaves space |
| `--legend-scale` | `1.0` | |
| `--edge` | `4` | width of the outline on the two render frames, in px at twice the output size |
| `--hold-first` | `3.0` | seconds on the assembled board |
| `--hold` | `1.4` | seconds on each copper layer. The bare board holds 1.2 s |
| `--wipe` | `0.6` | seconds per transition |
| `--angle` | `30` | wipe direction in degrees. 0 is left to right |
| `--avif-q`, `--avif-speed` | `50`, `4` | see below |
| `--keep DIR` | | keeps the renders, SVGs and frames in `DIR` to look at |

## How it works

1. **Renders.** `kicad-cli pcb render --side top` at twice the output size, from two copies
   of the board. One is the board as it is. The other has every footprint `(model ...)` block
   removed, which makes it the bare board. In both copies every dielectric gets the colour
   `BODY` (`#222114`), which renders as the copper frames' substrate (52, 50, 36), so all the
   frames show the same board. The default preset follows the board's plot settings. Those
   leave the mask out on the Multi-Tappy, so what shows is the body with the copper exposed. On a board
   whose plot settings include the mask, the mask colour covers the body. Without `BODY`
   the body renders almost black (22, 19, 18). `kicad-cli` returns an image a little smaller than
   requested (3168x1568 for 3200x1600), centred on the board, so it is padded back out.
   Its post-process shadow is a band of about 30% alpha, roughly 100 px wide, around the board.
   Alpha below 0.35 is cut, so the copper frames don't get a light halo.
2. **Layers.** `kicad-cli pcb export svg --page-size-mode 2` makes the page exactly the
   board outline, so every layer shares one frame. Headless Chrome rasterizes each SVG
   straight into the bare render's alpha bounding box (thresholded at 50%), so no resampling
   is needed. With the threshold, the box matches the outline's aspect to 0.03%.
3. **Outline.** Edge.Cuts is plotted too, thickened into a band just inside the board and
   painted in a lighter FR4 tone (`EDGE`) over the two renders. On the assembled frame the band is left out wherever the populated
   and bare renders differ, so a part over the edge (the ESP32 module, the FFC connector)
   stays on top of it.
4. **Holes.** F.Cu is plotted twice, with drill shapes off and on, and the difference is
   every plated hole. Holes are cut through all the copper frames, each with a 2 px copper
   ring for the barrel.
5. **Frames.** Copper on dark FR4, lit from the top left with a small drop shadow. Each
   transition is a diagonal wipe that peels the upper layer off the one below. Every wipe
   frame is two still images split along a line, which AV1 predicts almost for free. A
   crossfade with a scale-up was tried first: it doubled the silkscreen mid-way and made
   the AVIF 5.7 MB.
6. **Encoding.** `avifenc` takes the PNG frames with alpha and a `--duration` for each, so a
   1.4 s hold is one frame, not 42. The animation is 144 distinct frames for 17 s. The mp4
   fallback is the same frames over black through ffmpeg's concat demuxer.

## Checking the result

The PS2 Multi-Tappy main board (6 layers, 90x51 mm) came out at 674 KB AVIF and 937 KB mp4.
On the encoder settings: speed 4 instead of 6 saved about 17% at the same quality. At q50
the mean error against the source frames was under 2 levels on 0-255, and side-by-side
crops looked the same. Check those crops again before you go below q45.

To look at single frames: run with `--keep /tmp/x`. The holds are `frames/rgba/0000.png`
and then every 18th frame (1 hold + 17 wipe frames per state). Paste them onto a dark
background, because the frames are transparent.

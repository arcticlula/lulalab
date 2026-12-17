# scope2json

Turns Hantek DSO5102P screenshots (the 800x480 24-bit BMPs the scope saves to USB)
back into per-channel voltage data for the site.

A screenshot only holds what was drawn, not the acquisition record, so what comes
out is one min/max pair per screen column - the same envelope the scope drew. At
20 ms/div that is 0.5 ms per column. Zooming in past that shows steps, not detail.

## Usage

```sh
python3 tools/scope2json/scope2json.py tools/scope2json/netscore-v3.json
python3 tools/scope2json/scope2json.py tools/scope2json/netscore-v3.json --csv /tmp/csv
python3 tools/scope2json/scope2json.py tools/scope2json/dumbledoor.json
```

No dependencies for BMPs. A JPEG needs Pillow (`pip install pillow`), see below.
The manifest's `root` and `out` are relative to the manifest.
Each capture becomes `<out>/<id>.json`, and `--csv` also writes a
`time_s, CH1_min_V, CH1_max_V, ...` CSV per capture.

## The manifest

The scale settings are text on the screen, so they are read by hand into the
manifest: `timePerDiv` and `delay` (the blue label at the top, in seconds),
`ch1`/`ch2` in V/div (`null` when the channel is off) and the trigger. `readouts`
are optional Measure or Cursor panel values, carried through to the JSON as-is.

## Screen geometry

Fixed on this scope, and checked against its own markers (the trigger level arrow
and the trigger position marker land where these numbers put them):

- 40 px per time division, 50 px per volt division.
- The ADC is 8-bit with 200 codes over 8 divisions, so 25 codes per division and
  every code is drawn exactly 2 rows tall. Rows snap back to codes, so the values
  are exact multiples of `step` (V/div / 25) - the Measure panel values are too.
- Code 0 is rows 237-238 when the channel's ground marker (the numbered tag at the
  left edge) is at the centre, spanning rows 232-245. A marker moved up or down
  moves code 0 with it, in whole codes. A marker that isn't drawn whole, as when
  it is hidden under the other channel's, is taken to be at the centre.
- With a side menu open the plot shrinks from x 16-782 (centre 399) to x 16-655
  (centre 335). This is detected from the pixel at (700, 300).

## JPEG screenshots

A screenshot that only survives as a JPEG still works, as long as it is 800x480 (the
Dumbledoor ones are the BMPs as Hackaday re-encoded them). JPEG keeps each pixel's
brightness but averages colour over 2x2 blocks, so a trace pixel is matched by being
about as bright as the trace colour, with its two lit components well above the third
and close to each other, rather than by its exact colour. White cursor lines and
labels tinted by a trace beside them come out brighter than the trace, and tinted grid
dots dimmer.

Checked by re-encoding BMP captures the way Hackaday's are (quality 90, 4:2:0): a
single-channel capture matches its BMP in at least 99% of columns, and the rest are
one code out. Where CH1 and CH2 cross, their colours mix, so a capture with both
channels on comes out wrong around the crossings.

## Estimated columns and gaps

CH2 is drawn over CH1, and labels, cursor lines and markers are drawn over both. A
column where a trace has no pixels of its own is:

- taken from the trace covering it, clamped to the codes on either side;
- or interpolated, if the gap is 6 columns or less;
- or left `null`.

The first two are listed in each channel's `estimated` as `[start, end)` column
ranges. Trigger level arrows are masked, as they are drawn in the trace colour.

## Output

```jsonc
{
  "id": "vcc-ctrl-126-1", "source": "vcc_ctrl/pic_126_1.bmp",
  "timePerDiv": 0.02, "delay": 0.0595,
  "t0": -0.132, "dt": 0.0005,          // column i is at t0 + i*dt, trigger at t = 0
  "trigger": { "source": "CH2", "slope": "rising", "level": 2.04 },
  "channels": [
    { "id": "CH1", "voltsPerDiv": 2, "step": 0.08,
      "min": [3.92, ...], "max": [4.0, ...], "estimated": [[265, 266]] }
  ],
  "readouts": { ... }                 // only when the manifest has them
}
```

## Checking the result

`ScopeViewer` layers the captures of one view on a shared time axis. Put two captures
in one view only when they are the same stopped acquisition viewed at two timebases.
The zoomed-in capture's min/max, grouped into the wider capture's columns, should
match that capture best at zero time shift. Two separate runs match no better at zero
than at any other shift.

Compare against the capture's Measure panel, when it has one. `min` and `max` should
match to one code. The Measure panel covers the whole record, so a zoomed-in
capture can report a wider range than its screen shows.

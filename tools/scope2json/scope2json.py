#!/usr/bin/env python3
"""Digitizes the CH1/CH2 traces of Hantek DSO5102P screenshots (800x480 BMP or JPEG) into JSON.

Usage: python3 tools/scope2json/scope2json.py tools/scope2json/netscore-v3.json [--csv DIR]
"""

import argparse
import csv
import json
import os
import struct

CHANNELS = {'CH1': (255, 255, 0), 'CH2': (0, 255, 255)}
COLOR_TOL2 = 60 * 60
# a JPEG keeps each pixel's brightness (luma) but bleeds colour into the pixels around
# it, so there a trace pixel is one about as bright as the trace colour whose two lit
# components stand well above the third and close to each other - white tinted by a
# trace beside it is too bright, a tinted grid dot too dim
LUMA_TOL = 14
UNLIT_GAP = 40
# lit components may differ by this much of their lead over the unlit one, about 15
# degrees of hue - the light blue of the scope's labels is 30 degrees off cyan
HUE_TOL = 0.25

PX_PER_TDIV = 40
# 8-bit ADC, 200 codes over 8 divisions of 50 px - every code is drawn 2 rows tall
CODES_PER_VDIV = 25
# with the ground at the centre, code k covers rows 237-2k and 238-2k
ZERO_ROW = 238
PLOT_TOP, PLOT_BOTTOM = 29, 447
# rows of a channel's ground marker, the numbered tag left of the plot, at the centre
GROUND_MARKER = (232, 245)

# a side menu (Measure, Cursor, CH2...) narrows the plot and moves its centre
LAYOUTS = {
    'full': {'left': 16, 'right': 782, 'center': 399},
    'menu': {'left': 16, 'right': 655, 'center': 335},
}
MENU_PROBE = (700, 300)

# a missing column shorter than this is interpolated, a longer one stays a gap
MAX_FILL = 6


def read_bmp(path):
    data = open(path, 'rb').read()
    offset = struct.unpack_from('<I', data, 10)[0]
    width, height = struct.unpack_from('<ii', data, 18)
    bpp = struct.unpack_from('<H', data, 28)[0]
    if bpp != 24:
        raise ValueError(f'{path}: expected a 24-bit BMP, got {bpp}-bit')
    stride = (width * 3 + 3) & ~3
    rows = []
    for r in range(abs(height)):
        src = abs(height) - 1 - r if height > 0 else r
        b = data[offset + src * stride: offset + src * stride + width * 3]
        rows.append([(b[i + 2], b[i + 1], b[i]) for i in range(0, width * 3, 3)])
    return rows


def read_image(path):
    """Rows of (r, g, b). A BMP is read directly, anything else (a screenshot that only
    survives as a JPEG) needs Pillow."""
    if path.lower().endswith('.bmp'):
        return read_bmp(path)
    from PIL import Image
    im = Image.open(path).convert('RGB')
    data, w = im.tobytes(), im.width
    return [[tuple(data[i:i + 3]) for i in range(y * w * 3, (y + 1) * w * 3, 3)]
            for y in range(im.height)]


def matcher(color, lossy):
    """Tests whether a pixel is drawn in a trace's colour - close to it in a BMP, by
    brightness and hue after a lossy format."""
    r, g, b = color
    if not lossy:
        return lambda p: (p[0] - r) ** 2 + (p[1] - g) ** 2 + (p[2] - b) ** 2 < COLOR_TOL2
    i, j = [k for k in range(3) if color[k]]
    u = next(k for k in range(3) if not color[k])
    target = luma(color)

    def match(p):
        lit = min(p[i], p[j])
        return (abs(luma(p) - target) <= LUMA_TOL and p[u] <= lit - UNLIT_GAP
                and abs(p[i] - p[j]) <= (lit - p[u]) * HUE_TOL)
    return match


def luma(p):
    return 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]


def row_code(y, zero):
    return (zero - y) // 2


def detect_layout(px):
    x, y = MENU_PROBE
    # a JPEG's black isn't always exactly 0
    return 'full' if max(px[y][x]) < 40 else 'menu'


def ground_row(px, match):
    """The row code 0 ends on, from where the channel's ground marker is drawn.

    None when the marker isn't drawn whole, as when it is hidden under the other
    channel's - the caller then takes the ground to be at the centre.
    """
    top, bottom = GROUND_MARKER
    on = [match(px[y][0]) for y in range(PLOT_TOP, PLOT_BOTTOM + 1)]
    for start, end in ranges(on):
        # a JPEG can blur the marker's end rows by one
        if abs(end - start - (bottom - top + 1)) <= 1:
            shift = (2 * PLOT_TOP + start + end - 1 - top - bottom) / 2
            return ZERO_ROW + 2 * round(shift / 2)
    return None


def find_markers(px, layout, match):
    """Trigger level arrows at the right edge, drawn in the trace colour.

    A flat trace touches the edge for two or three rows, the filled arrow for a dozen.
    Returns (top, bottom, left) boxes whose pixels must not count as trace.
    """
    edge = layout['right'] + (1 if layout == LAYOUTS['full'] else 0)
    runs = []
    for y in range(PLOT_TOP, PLOT_BOTTOM + 1):
        x = edge
        while x > edge - 20 and match(px[y][x]):
            x -= 1
        runs.append((y, edge - x))
    boxes, group = [], []
    for y, n in runs + [(None, 0)]:
        if n >= 6:
            group.append((y, n))
            continue
        if len(group) >= 5:
            mid = (group[0][0] + group[-1][0]) // 2
            tip = edge - max(n for _, n in group) + 1
            boxes.append((mid - 8, mid + 8, tip - 1))
        group = []
    return boxes


def visible_codes(px, layout, match, boxes, zero):
    cols = []
    for x in range(layout['left'], layout['right'] + 1):
        codes = set()
        for y in range(PLOT_TOP, PLOT_BOTTOM + 1):
            if not match(px[y][x]):
                continue
            if any(top <= y <= bottom and x >= left for top, bottom, left in boxes):
                continue
            codes.add(row_code(y, zero))
        cols.append(codes)
    return cols


def envelope(cols, other):
    """Per column (min, max) code, plus which columns were estimated rather than seen.

    A column with no pixels of its own is taken from the other trace when that trace
    covers where this one was heading (it is drawn on top), clamped to the codes
    either side so an edge in the other trace doesn't become one here. Otherwise a
    short gap is interpolated.
    """
    env = [(min(c), max(c)) if c else None for c in cols]
    estimated = [False] * len(env)
    i = 0
    while i < len(env):
        if env[i] is not None:
            i += 1
            continue
        j = i
        while j < len(env) and env[j] is None:
            j += 1
        before = env[i - 1] if i > 0 else None
        after = env[j] if j < len(env) else None
        for k in range(i, j):
            o = other[k] if other else None
            near = [e for e in (before, after) if e]
            lo = max(min(o), min(e[0] for e in near) - 1) if o and near else 0
            hi = min(max(o), max(e[1] for e in near) + 1) if o and near else -1
            if lo <= hi:
                env[k] = (lo, hi)
                estimated[k] = True
            elif before and after and j - i <= MAX_FILL:
                f = (k - i + 1) / (j - i + 1)
                env[k] = (round(before[0] + (after[0] - before[0]) * f),
                          round(before[1] + (after[1] - before[1]) * f))
                estimated[k] = True
        i = j
    return env, estimated


def ranges(flags):
    out, start = [], None
    for i, f in enumerate(flags + [False]):
        if f and start is None:
            start = i
        elif not f and start is not None:
            out.append([start, i])
            start = None
    return out


def extract(path, cap):
    """The capture's JSON, plus each channel's ground in codes above the centre where
    its marker shows it moved."""
    px = read_image(path)
    if len(px) != 480 or len(px[0]) != 800:
        raise ValueError(f'{path}: expected 800x480')
    layout = LAYOUTS[detect_layout(px)]
    enabled = [ch for ch in CHANNELS if cap.get(ch.lower())]
    lossy = path.lower().endswith(('.jpg', '.jpeg'))

    visible, grounds = {}, {}
    for ch in CHANNELS:
        if ch not in enabled:
            visible[ch] = None
            continue
        match = matcher(CHANNELS[ch], lossy)
        boxes = find_markers(px, layout, match)
        zero = ground_row(px, match) or ZERO_ROW
        if zero != ZERO_ROW:
            grounds[ch] = (ZERO_ROW - zero) // 2
        visible[ch] = visible_codes(px, layout, match, boxes, zero)

    dt = cap['timePerDiv'] / PX_PER_TDIV
    out = {
        'id': cap['id'],
        'source': cap['src'],
        'timePerDiv': cap['timePerDiv'],
        'delay': cap['delay'],
        'dt': dt,
        't0': round(cap['delay'] + (layout['left'] - layout['center']) * dt, 9),
        'trigger': cap.get('trigger'),
        'channels': [],
    }
    if cap.get('readouts'):
        out['readouts'] = cap['readouts']

    for ch in enabled:
        other = next((visible[o] for o in enabled if o != ch), None)
        env, estimated = envelope(visible[ch], other)
        step = cap[ch.lower()] / CODES_PER_VDIV
        volts = lambda code: round(code * step, 4)
        out['channels'].append({
            'id': ch,
            'voltsPerDiv': cap[ch.lower()],
            'step': round(step, 6),
            'min': [volts(e[0]) if e else None for e in env],
            'max': [volts(e[1]) if e else None for e in env],
            'estimated': ranges(estimated),
        })
    return out, grounds


def write_csv(path, data):
    n = len(data['channels'][0]['min'])
    with open(path, 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['time_s'] + [f'{c["id"]}_{k}_V' for c in data['channels'] for k in ('min', 'max')])
        for i in range(n):
            row = [round(data['t0'] + i * data['dt'], 9)]
            for c in data['channels']:
                row += ['' if c['min'][i] is None else c['min'][i], '' if c['max'][i] is None else c['max'][i]]
            w.writerow(row)


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('manifest')
    parser.add_argument('--csv', metavar='DIR', help='also write one CSV per capture into DIR')
    args = parser.parse_args()

    manifest = json.load(open(args.manifest))
    base = os.path.dirname(os.path.abspath(args.manifest))
    root = os.path.join(base, manifest['root'])
    out_dir = os.path.join(base, manifest['out'])
    os.makedirs(out_dir, exist_ok=True)
    if args.csv:
        os.makedirs(args.csv, exist_ok=True)

    for cap in manifest['captures']:
        data, grounds = extract(os.path.join(root, cap['src']), cap)
        with open(os.path.join(out_dir, cap['id'] + '.json'), 'w') as f:
            json.dump(data, f, separators=(',', ':'))
        if args.csv:
            write_csv(os.path.join(args.csv, cap['id'] + '.csv'), data)
        summary = []
        for c in data['channels']:
            seen = [v for v in c['min'] if v is not None]
            gaps = len(c['min']) - len(seen)
            est = sum(b - a for a, b in c['estimated'])
            summary.append(f'{c["id"]} {min(seen):.2f}..{max(v for v in c["max"] if v is not None):.2f}V'
                           f' est {est} gap {gaps}'
                           + (f' ground {grounds[c["id"]]:+d} codes' if c['id'] in grounds else ''))
        print(f'{cap["id"]:22} {len(data["channels"][0]["min"])} cols  ' + '  '.join(summary))


if __name__ == '__main__':
    main()

"""Top-view animation that steps through a KiCad board's layers.

assembled -> bare board -> every copper layer from F.Cu down to B.Cu -> back,
with a stackup legend in the corner. Writes an animated AVIF (with alpha) and
an mp4 fallback on black. See README.md for the requirements and the flags.
"""
import argparse
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

KICAD_CLI = os.environ.get('KICAD_CLI', '/Applications/KiCad/KiCad.app/Contents/MacOS/kicad-cli')
KICAD_MODELS = '/Applications/KiCad/KiCad.app/Contents/SharedSupport/3dmodels'
LUIS_3D = os.path.expanduser('~/Documents/Projects/Kicad Libs/Luis.3dshapes')
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
FONT = '/System/Library/Fonts/Menlo.ttc'

FPS = 30
COPPER = np.array([214, 156, 78], np.float32)
SUBSTRATE = np.array([52, 50, 36], np.float32)
# dielectric colour for the renders - comes out as SUBSTRATE under kicad-cli's lighting, so the
# parts and mask frames sit on the same board as the copper ones. It only shows where the plot
# settings leave the mask out (the default preset follows them), otherwise the mask covers it
BODY = '#222114FF'
# outline on the render frames, a little lighter than SUBSTRATE
EDGE = np.array([128, 118, 80], np.float32)
DIM = (255, 255, 255, 70)
DIM_TEXT = (255, 255, 255, 120)
LIT_TEXT = (255, 255, 255, 255)


def run(cmd):
    cmd = [str(c) for c in cmd]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f'failed: {" ".join(map(str, cmd))}\n{r.stdout}\n{r.stderr}')


def copper_layers(pcb_text):
    """Copper layers in stack order, each with the nets of the zones poured on it."""
    block = re.search(r'\n\t\(layers\n(.*?)\n\t\)', pcb_text, re.S).group(1)
    names = re.findall(r'\(\d+ "([^"]+\.Cu)" (?:signal|power|mixed|jumper)', block)
    inner = sorted((n for n in names if n.startswith('In')), key=lambda n: int(n[2:-3]))
    order = ['F.Cu', *inner, 'B.Cu']
    nets = {n: [] for n in order}
    for z in re.finditer(r'\(zone\b(.{0,800})', pcb_text, re.S):
        net = re.search(r'\(net_name "([^"]*)"\)|\(net "([^"]*)"\)', z.group(1))
        lay = re.search(r'\(layers? ((?:"[^"]+"\s*)+)\)', z.group(1))
        if not net or not lay:
            continue
        name = net.group(1) or net.group(2)
        for layer in re.findall(r'"([^"]+)"', lay.group(1)):
            if layer in nets and name and name not in nets[layer]:
                nets[layer].append(name)
    return [(n, ' '.join(nets[n]) or 'signal') for n in order]


def sexpr_end(s, i):
    """Index of the ')' closing the s-expression that opens at s[i]."""
    depth = 0
    while True:
        c = s[i]
        if c == '(':
            depth += 1
        elif c == ')':
            depth -= 1
            if depth == 0:
                return i
        elif c == '"':
            i = s.index('"', i + 1)
            while s[i - 1] == '\\':
                i = s.index('"', i + 1)
        i += 1


def board_copy(src, dst, bare):
    """Copy of the board to render: every dielectric coloured BODY, and with bare=True
    every footprint (model ...) block removed."""
    s = src.read_text()
    if bare:
        out, i = [], 0
        while (j := s.find('(model ', i)) >= 0:
            out.append(s[i:s.rfind('\n', 0, j)])
            i = sexpr_end(s, j) + 1
        out.append(s[i:])
        s = ''.join(out)
    out, i = [], 0
    while (j := s.find('(layer "dielectric', i)) >= 0:
        end = sexpr_end(s, j)
        out += [s[i:j], re.sub(r'\s*\(color "[^"]*"\)', '', s[j:end]), f' (color "{BODY}")']
        i = end
    out.append(s[i:])
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text(''.join(out))
    pro = src.with_suffix('.kicad_pro')
    if pro.exists():
        shutil.copy(pro, dst.with_suffix('.kicad_pro'))


def render(pcb, out, w, h, zoom, project_dir):
    run([KICAD_CLI, 'pcb', 'render', '-o', out, '--side', 'top', '-w', w, '-h', h,
         '--zoom', zoom, '--quality', 'high',
         '-D', f'KICAD10_3DMODEL_DIR={KICAD_MODELS}', '-D', f'KICAD9_3DMODEL_DIR={KICAD_MODELS}',
         '-D', f'KICAD_LUIS_3D={LUIS_3D}', '-D', f'KIPRJMOD={project_dir}', pcb])
    # kicad-cli hands back a little less than asked for, centred on the board
    im = Image.open(out).convert('RGBA')
    canvas = Image.new('RGBA', (w, h))
    canvas.paste(im, ((w - im.width) // 2, (h - im.height) // 2))
    # the post-process drop shadow is a ~30% alpha band around the board - keep only the board
    rgba = np.asarray(canvas, np.float32)
    rgba[..., 3] = np.clip((rgba[..., 3] / 255 - 0.35) / 0.45, 0, 1) * 255
    return Image.fromarray(rgba.astype(np.uint8), 'RGBA')


def export_svg(pcb, layer, out, drill):
    run([KICAD_CLI, 'pcb', 'export', 'svg', '--mode-single', '--black-and-white',
         '--exclude-drawing-sheet', '--page-size-mode', '2', '--drill-shape-opt', drill,
         '-l', layer, '-o', out, pcb])


def rasterize(svg, out, w, h, profile):
    """SVG -> w x h greyscale PNG through headless Chrome (the page is the board outline)."""
    html = svg.with_suffix('.html')
    html.write_text(f'<!doctype html><body style="margin:0;background:#fff;overflow:hidden">'
                    f'<img src="{svg.name}" style="display:block;width:{w}px;height:{h}px">')
    run([CHROME, '--headless=new', '--disable-gpu', '--no-first-run', f'--user-data-dir={profile}',
         '--hide-scrollbars', '--force-device-scale-factor=1', f'--window-size={w},{h}',
         f'--screenshot={out}', f'file://{html}'])
    return 1 - np.asarray(Image.open(out).convert('L'), np.float32) / 255


def copper_frame(size, box, cu, holes, silhouette):
    """One copper layer: raised copper on the substrate, holes cut through."""
    W, H = size
    x0, y0, x1, y1 = box
    full = lambda a: np.pad(a, ((y0, H - y1), (x0, W - x1)))
    cu, holes = full(cu), full(holes)
    ring = np.asarray(Image.fromarray((holes * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)),
                      np.float32) / 255
    cu = np.maximum(cu, ring - holes)

    blur = lambda a, r: np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)),
                                   np.float32) / 255
    soft = blur(cu, 2)
    gy, gx = np.gradient(soft)
    light = np.clip(1 + 2.2 * (-gx - gy), 0.75, 1.3)[..., None]
    shadow = np.roll(np.roll(blur(cu, 4), 4, 0), 4, 1)[..., None]

    rgb = SUBSTRATE * (1 - 0.45 * shadow)
    rgb = rgb * (1 - cu[..., None]) + np.clip(COPPER * light, 0, 255) * cu[..., None]
    a = silhouette * (1 - holes)
    return to_image(rgb, a)


def edge_band(size, box, outline, silhouette, width):
    """Edge.Cuts thickened into a band just inside the board, so the renders show the outline
    the copper frames get from their substrate."""
    W, H = size
    x0, y0, x1, y1 = box
    line = np.pad((outline > 0.2).astype(np.uint8) * 255, ((y0, H - y1), (x0, W - x1)))
    band = np.asarray(Image.fromarray(line).filter(ImageFilter.MaxFilter(2 * width + 1)), np.float32) / 255
    return band * silhouette


def with_edge(im, band, under=None):
    """Paints the edge band in EDGE, except where `under` (another render of
    the same board) differs from im - a part sitting over the edge stays on top."""
    rgba = np.asarray(im, np.float32)
    if under is not None:
        diff = np.abs(rgba[..., :3] - np.asarray(under, np.float32)[..., :3]).max(-1) / 255
        parts = Image.fromarray(((diff > 0.1) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
        band = band * (1 - np.asarray(parts, np.float32) / 255)
    rgb = rgba[..., :3] * (1 - band[..., None]) + EDGE * band[..., None]
    return to_image(rgb, rgba[..., 3] / 255)


def to_image(rgb, a):
    rgba = np.dstack([np.clip(rgb, 0, 255), np.clip(a, 0, 1) * 255]).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')


def legend(size, rows, active, origin, scale):
    """Stackup cross-section: parts, mask, then copper with the dielectric between."""
    im = Image.new('RGBA', size)
    d = ImageDraw.Draw(im)
    s = scale
    reg = ImageFont.truetype(FONT, int(26 * s), index=0)
    bold = ImageFont.truetype(FONT, int(26 * s), index=1)
    x, y = origin
    step, bar = 40 * s, 100 * s
    lit = tuple(int(c) for c in COPPER) + (255,)
    ys = [y + i * step for i in range(len(rows))]
    first_cu = next(i for i, r in enumerate(rows) if r[2] == 'cu')
    d.rectangle([x, ys[first_cu], x + bar, ys[-1]], fill=(255, 255, 255, 18))
    for i, (name, role, kind) in enumerate(rows):
        c, cy = (lit if i == active else DIM), ys[i]
        if kind == 'parts':
            for k in range(3):
                bx = x + (8 + k * 32) * s
                d.rectangle([bx, cy - 9 * s, bx + 22 * s, cy + 9 * s], fill=c)
        elif kind == 'mask':
            d.rectangle([x, cy - 3 * s, x + bar, cy + 3 * s], fill=c)
        else:
            d.rectangle([x, cy - 5 * s, x + bar, cy + 5 * s], fill=c)
        font, col = (bold, LIT_TEXT) if i == active else (reg, DIM_TEXT)
        d.text((x + bar + 24 * s, cy), f'{name:<8}{role}', font=font, fill=col, anchor='lm')
    return im


def premul(im):
    a = np.asarray(im, np.float32) / 255
    return np.dstack([a[..., :3] * a[..., 3:], a[..., 3:]])


def unpremul(p):
    a = p[..., 3:]
    rgb = np.where(a > 1e-4, p[..., :3] / np.maximum(a, 1e-4), 0)
    return Image.fromarray((np.dstack([rgb, a]) * 255 + 0.5).clip(0, 255).astype(np.uint8), 'RGBA')


def wipe(top, bottom, p, w, soft, shade, peel):
    """Top layer split along p = w: peel=True uncovers bottom where p < w, peel=False
    slides top back on over bottom where p < w. The upper sheet shades the lower one at the edge."""
    m = np.clip((w - p) / soft + 0.5, 0, 1)
    if peel:
        dark = 1 - 0.45 * np.exp(-np.maximum(w - p, 0) / shade) * (p < w)
        return top * (1 - m) + bottom * (m * dark)
    dark = 1 - 0.45 * np.exp(-np.maximum(p - w, 0) / shade) * (p >= w)
    return top * m + bottom * ((1 - m) * dark)


def ease(t):
    return t * t * (3 - 2 * t)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('pcb', type=Path)
    ap.add_argument('out', type=Path, help='output path without extension: writes <out>.mp4 and avif/<name>.avif next to it')
    ap.add_argument('--size', default='1600x800', help='output frame size (default 1600x800, the carousel is 2:1)')
    ap.add_argument('--zoom', type=float, default=1.6, help='kicad-cli render zoom')
    ap.add_argument('--legend', default='0.56,0.08', help='legend top-left as fractions of the frame')
    ap.add_argument('--legend-scale', type=float, default=1.0)
    ap.add_argument('--edge', type=int, default=4, help='outline width on the render frames, px at 2x the output size')
    ap.add_argument('--hold-first', type=float, default=3.0, help='seconds on the assembled board')
    ap.add_argument('--hold', type=float, default=1.4, help='seconds on each layer')
    ap.add_argument('--wipe', type=float, default=0.6, help='seconds per transition')
    ap.add_argument('--angle', type=float, default=30, help='wipe direction in degrees, 0 = left to right')
    ap.add_argument('--avif-q', type=int, default=50)
    ap.add_argument('--avif-speed', type=int, default=4)
    ap.add_argument('--keep', type=Path, help='keep the intermediate files in this folder')
    args = ap.parse_args()

    W, H = map(int, args.size.split('x'))
    W2, H2 = 2 * W, 2 * H
    pcb = args.pcb.resolve()
    work = args.keep.resolve() if args.keep else Path(tempfile.mkdtemp(prefix='pcb-layers-'))
    work.mkdir(parents=True, exist_ok=True)
    layers = copper_layers(pcb.read_text())
    print('copper:', ', '.join(f'{n} ({r})' for n, r in layers))

    print('rendering')
    full_pcb, bare_pcb = work / 'full' / pcb.name, work / 'bare' / pcb.name
    board_copy(pcb, full_pcb, bare=False)
    board_copy(pcb, bare_pcb, bare=True)
    full = render(full_pcb, work / 'render-full.png', W2, H2, args.zoom, pcb.parent)
    bare = render(bare_pcb, work / 'render-bare.png', W2, H2, args.zoom, pcb.parent)
    silhouette = np.asarray(bare, np.float32)[..., 3] / 255
    box = Image.fromarray(((silhouette > 0.5) * 255).astype(np.uint8)).getbbox()
    bw, bh = box[2] - box[0], box[3] - box[1]

    print('exporting layers')
    profile = work / 'chrome-profile'
    masks = {}
    for name, _ in layers:
        svg = work / f'{name.replace(".", "_")}.svg'
        export_svg(pcb, name, svg, '0')
        masks[name] = rasterize(svg, work / f'{svg.stem}.png', bw, bh, profile)
    svg = work / 'F_Cu_drill.svg'
    export_svg(pcb, 'F.Cu', svg, '2')
    holes = np.clip(masks['F.Cu'] - rasterize(svg, work / 'F_Cu_drill.png', bw, bh, profile), 0, 1)
    svg = work / 'Edge_Cuts.svg'
    export_svg(pcb, 'Edge.Cuts', svg, '0')
    band = edge_band((W2, H2), box, rasterize(svg, work / 'Edge_Cuts.png', bw, bh, profile), silhouette, args.edge)

    print('compositing')
    states = ([with_edge(full, band, under=bare), with_edge(bare, band)]
              + [copper_frame((W2, H2), box, masks[n], holes, silhouette) for n, _ in layers])
    rows = [('parts', '', 'parts'), ('mask', '+ silk', 'mask')] + [(n, r, 'cu') for n, r in layers]
    lx, ly = (float(v) for v in args.legend.split(','))
    legends = [legend((W2, H2), rows, i, (lx * W2, ly * H2), 2 * args.legend_scale) for i in range(len(rows))]

    half = lambda im: premul(im.convert('RGBa').resize((W, H), Image.LANCZOS).convert('RGBA'))
    boards = [half(s) for s in states]
    keys = [half(l) for l in legends]

    # wipe coordinate: 0 at the board's leading corner, 1 at the trailing one
    th = np.radians(args.angle)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    bx0, by0, bx1, by1 = (v / 2 for v in box)
    span = (bx1 - bx0) * np.cos(th) + (by1 - by0) * np.sin(th)
    p = (((xx - bx0) * np.cos(th) + (yy - by0) * np.sin(th)) / span)[..., None]
    soft, shade = 6 / span, 40 / span

    holds = [round(FPS * v) for v in (args.hold_first, 1.2)] + [round(FPS * args.hold)] * len(layers)
    nwipe = max(1, round(FPS * args.wipe))
    frames = work / 'frames'
    shutil.rmtree(frames, ignore_errors=True)
    (frames / 'rgba').mkdir(parents=True)
    (frames / 'rgb').mkdir()
    seq = []

    def emit(frame, dur):
        n = len(seq)
        im = unpremul(frame)
        im.save(frames / 'rgba' / f'{n:04d}.png')
        black = Image.new('RGB', (W, H))
        black.paste(im, mask=im.getchannel('A'))
        black.save(frames / 'rgb' / f'{n:04d}.png')
        seq.append(dur)

    over = lambda top, bottom: top + bottom * (1 - top[..., 3:])
    n = len(states)
    for i in range(n):
        j = (i + 1) % n
        emit(over(keys[i], boards[i]), holds[i])
        for k in range(1, nwipe):
            e = ease(k / nwipe)
            w = -0.05 + 1.1 * e
            if j > i:  # peel this layer off the one under it
                b = wipe(boards[i], boards[j], p, w, soft, shade, peel=True)
            else:  # loop: lay the assembled board back on top
                b = wipe(boards[j], boards[i], p, w, soft, shade, peel=False)
            emit(over(keys[i] * (1 - e) + keys[j] * e, b), 1)
    print(f'{len(seq)} frames, {sum(seq) / FPS:.1f} s')

    out = args.out.resolve()
    avif = out.parent / 'avif' / f'{out.name}.avif'
    avif.parent.mkdir(parents=True, exist_ok=True)
    print('encoding', avif)
    cmd = ['avifenc', '--fps', str(FPS), '-q', str(args.avif_q), '--qalpha', '80', '-s', str(args.avif_speed), '-j', 'all']
    for k, dur in enumerate(seq):
        cmd += ['--duration', str(dur), str(frames / 'rgba' / f'{k:04d}.png')]
    run(cmd + [str(avif)])

    mp4 = out.with_suffix('.mp4')
    print('encoding', mp4)
    listing = frames / 'list.txt'
    listing.write_text(''.join(f"file 'rgb/{k:04d}.png'\nduration {d / FPS}\n" for k, d in enumerate(seq))
                       + f"file 'rgb/{len(seq) - 1:04d}.png'\n")
    run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(listing),
         '-vf', f'fps={FPS},format=yuv420p', '-c:v', 'libx264', '-crf', '23', '-preset', 'slow',
         '-movflags', '+faststart', '-an', str(mp4)])
    for f in (avif, mp4):
        print(f'{f}: {f.stat().st_size / 1024:.0f} KB')
    if not args.keep:
        shutil.rmtree(work)


if __name__ == '__main__':
    main()

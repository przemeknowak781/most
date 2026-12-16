# The Companies / Investors Our Expertise charts in the hero's shape (16.12).
# The hero's trail (.hz-trail__path, 1443 x 658, built by hz-trail.py) is
# re-drawn in the charts' 700 x 100 box: the same x, its whole height range
# over 96 of the 100 units (so the hollow stays clear of the foot and its
# point off the band below), thinned (Ramer-Douglas-Peucker) so that no
# point moves more than about 0.35 px on a 1440px window.
#
#   python3 docs/tools/expertise-trail.py           prints what to paste
#   python3 docs/tools/expertise-trail.py --json    the same as JSON
#
# for-investors.html: .aud-curve__line, .aud-curve__area and the mask's path
# (the area's d), --curve-start / --curve-end on the .aud-curve, and each
# li's --y (the line's height at its column's centre).
# for-companies.html: .aud-ridge__line, .aud-ridge__area, --ridge-start /
# --ridge-end on the .aud-ridge, and the four .aud-ridge__dot where the
# hero has its checkpoints.
# Then measure, at 1024-2560px, that every area's words stay clear of the
# line where it climbs across their column ("climb" below: about 0.17 of
# the plot clears it at 1440px, less on wide windows, where the words run
# wider). Where they do not, raise them with --lift on that li, a share of
# the plot: 06 has 0.12, as the line climbs 0.23 across its column.
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SPAN = 96                    # the trail's height range, in the box's 100
SX, SY = 1256 / 700, 302 / 100  # px per unit at 1440px (Investors' plot, the taller)
EPS = 0.35                   # px
MARKS = (20.03, 44.35, 77.62, 90.09)  # the hero's checkpoints, % of its width

html = open(os.path.join(ROOT, 'for-companies.html')).read()
d = re.search(r'class="hz-trail__path" d="M([^"]+)"', html).group(1)
nums = [float(v) for v in d.split()]
pts = list(zip(nums[0::2], nums[1::2]))
ymin, ymax = min(y for _, y in pts), max(y for _, y in pts)
P = [(x * 700 / 1443, (y - ymin) / (ymax - ymin) * SPAN) for x, y in pts]


def rdp(a, eps):
    if len(a) < 3:
        return a
    (x1, y1), (x2, y2) = a[0], a[-1]
    dx, dy = (x2 - x1) * SX, (y2 - y1) * SY
    n = (dx * dx + dy * dy) ** 0.5
    best, bi = -1, 0
    for i in range(1, len(a) - 1):
        px, py = (a[i][0] - x1) * SX, (a[i][1] - y1) * SY
        dist = abs(dx * py - dy * px) / n
        if dist > best:
            best, bi = dist, i
    if best <= eps:
        return [a[0], a[-1]]
    return rdp(a[:bi + 1], eps)[:-1] + rdp(a[bi:], eps)


S = [(round(x, 1), round(y, 1)) for x, y in rdp(P, EPS)]


def height(x):
    """The line's height at x, from 0 at the foot to 1 at the top."""
    for (x1, y1), (x2, y2) in zip(S, S[1:]):
        if x1 <= x <= x2:
            t = 0 if x2 == x1 else (x - x1) / (x2 - x1)
            return (100 - (y1 + t * (y2 - y1))) / 100
    raise ValueError(x)


def num(v):
    return ('%.1f' % v).rstrip('0').rstrip('.')


pairs = [num(x) + ' ' + num(y) for x, y in S]
y_end = S[-1][1]
out = {
    'line': 'M' + pairs[0] + ' L' + ' '.join(pairs[1:]),
    # a few units past the right and lower edges, under the run-on and over
    # the band, so that no seam of cream shows
    'area': 'M0 104 L' + ' '.join(pairs) + ' L700 %s L704 %s L704 104 Z' % (num(y_end + 2), num(y_end + 2)),
    'start': round((100 - S[0][1]) / 100, 3),
    'end': round((100 - y_end) / 100, 3),
    'columns': [],
    'dots': [{'x': m, 'y': round(height(m * 7), 3)} for m in MARKS],
}
for i in range(7):
    c = height(50 + 100 * i)
    climb = max(height(x / 10) for x in range(1000 * i + 40, 1000 * (i + 1) - 40)) - c
    out['columns'].append({'y': round(c, 3), 'climb': round(climb, 3)})

if '--json' in sys.argv:
    print(json.dumps(out))
else:
    print('points:', len(S))
    print('\nline d:\n' + out['line'])
    print('\narea d (and the mask path):\n' + out['area'])
    print('\n--curve-start / --ridge-start: %s   --curve-end / --ridge-end: %s' % (out['start'], out['end']))
    print('\nInvestors li --y:', ', '.join(str(c['y']) for c in out['columns']))
    print('climb over each point across its column:', ', '.join(str(c['climb']) for c in out['columns']))
    print('\nCompanies dots:')
    for i, dot in enumerate(out['dots']):
        print('  <span class="aud-ridge__dot" style="--x: %.2f%%; --y: %s; --i: %d"></span>' % (dot['x'], dot['y'], i))

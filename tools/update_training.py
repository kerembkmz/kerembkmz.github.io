#!/usr/bin/env python3
"""Rebuild data/training.js (weekly totals) from a COROS Training Hub activity list.

Usage (from the site folder):
    python3 tools/update_training.py                       # reads private/coros-activities.txt
    python3 tools/update_training.py other.txt --today 2026-12-27

How to refresh: in COROS Training Hub open the activity list, copy the newest activities
(the last 2 weeks is plenty), paste them into private/coros-activities.txt (replace the old
contents), run this script. Older activities are remembered in private/history.json.
Only totals are written (sessions, hours, distance). No routes, no locations.
Weeks run Monday to Sunday. The last entry is the week containing --today.
"""
import re, sys, datetime as dt, argparse, os

ap = argparse.ArgumentParser()
ap.add_argument('src', nargs='?', default='private/coros-activities.txt')
ap.add_argument('--today', default=None)
ap.add_argument('--weeks', type=int, default=10)
a = ap.parse_args()
today = dt.date.fromisoformat(a.today) if a.today else dt.date.today()

lines = [l.strip() for l in open(a.src, encoding='utf-8') if l.strip()]
MON = {m: i + 1 for i, m in enumerate('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split())}
WD = {d: i for i, d in enumerate('Mon Tue Wed Thu Fri Sat Sun'.split())}
HEAD = {'Date', 'Name', 'Distance/Sets', 'Activity Time', 'Avg. Speed', 'Avg. HR', 'Training Load'}

acts, i = [], 0
while i < len(lines):
    l = lines[i]
    if l in HEAD:
        i += 1; continue
    m = re.fullmatch(r'([A-Z][a-z]{2}) (\d{1,2})', l)
    if m and m[1] in MON and i + 1 < len(lines) and re.fullmatch(r'\d{4}', lines[i + 1]):
        day = dt.date(int(lines[i + 1]), MON[m[1]], int(m[2])); i += 2
    elif l in WD:  # this week's rows show only the weekday
        back = (today.weekday() - WD[l]) % 7
        day = today - dt.timedelta(days=back); i += 1
    else:
        i += 1; continue
    rec = lines[i:i + 6]; i += 6   # name, distance, time, speed/pace, hr, load
    name, dist, tm = rec[0], rec[1], rec[2]
    pace = rec[3] if len(rec) > 3 else ''
    h, mi, s = (int(x) for x in tm.split(':'))
    hours = h + mi / 60 + s / 3600
    if 'set(s)' in dist:
        sport, km = 'str', None
    elif pace.endswith('/100yard') or pace.endswith('/100m'):
        sport = 'swim'
        v = float(re.match(r'[\d.]+', dist)[0])
        km = v * 0.9144 / 1000 if 'yard' in dist else v / 1000
    elif pace.endswith('km/h'):
        sport, km = 'bike', float(re.match(r'[\d.]+', dist)[0])
    elif pace.endswith('/km'):
        sport, km = 'run', float(re.match(r'[\d.]+', dist)[0])
    else:
        print('skipped (unknown type):', day, name, file=sys.stderr); continue
    acts.append((day, sport, hours, km))

# Remember every activity ever pasted, so each refresh only needs the newest ones.
import json
HIST = 'private/history.json'
old = json.load(open(HIST)) if os.path.exists(HIST) else []
seen = {tuple(x) for x in old}
for day, sport, hours, km in acts:
    seen.add((day.isoformat(), sport, round(hours, 4), None if km is None else round(km, 3)))
json.dump(sorted(seen, key=lambda x: x[0]), open(HIST, 'w'))
acts = [(dt.date.fromisoformat(d), sp, h, k) for d, sp, h, k in seen]

monday = today - dt.timedelta(days=today.weekday())
starts = [monday - dt.timedelta(weeks=k) for k in range(a.weeks - 1, -1, -1)]
rows = []
for st in starts:
    w = {}
    for sport in ('swim', 'bike', 'run', 'str'):
        sel = [x for x in acts if x[1] == sport and st <= x[0] < st + dt.timedelta(days=7)]
        e = {'s': len(sel), 'h': round(sum(x[2] for x in sel), 3)}
        if sport != 'str':
            e['d'] = round(sum(x[3] for x in sel), 2 if sport == 'swim' else 1)
        w[sport] = e
    end = min(st + dt.timedelta(days=6), today)
    rows.append((st, w, end))

def fmt(e):
    return '{' + ','.join(f'{k}:{v}' for k, v in e.items()) + '}'

out = ['// Weekly totals built by tools/update_training.py from the COROS activity list.',
       '// One entry per week (Monday to Sunday), oldest first, last entry = this week.',
       '// s = sessions, h = hours (moving time; elapsed time for strength), d = distance in km.',
       'window.TRAINING = {', '  sample: false,', f"  updated: '{today.strftime('%b')} {today.day}, {today.year}',", '  weeks: [']
for n, (st, w, end) in enumerate(rows):
    out.append('    { ' + f"start:'{st.isoformat()}', end:'{end.isoformat()}', " + ', '.join(f'{k}:{fmt(w[k])}' for k in ('swim', 'bike', 'run', 'str')) + ' }'
               + (',' if n < len(rows) - 1 else '') + f'  // week of {st.isoformat()}')
out += ['  ]', '};', '']
open('data/training.js', 'w').write('\n'.join(out))
print(f'{len(acts)} activities read, {len(rows)} weeks written to data/training.js')
for st, w, end in rows:
    print(st, end, {k: (v['s'], v['h']) for k, v in w.items()})

#!/usr/bin/env python3
# After pasting the four email bodies into GHL, record exactly what is live.
# Usage: python3 nurture/plan/mark-synced.py "<who pasted them>"
# Writes nurture/plan/ghl-live.json (sha256 of each dist/emailN.body.html, the date and who).
# Same format as nurture/macro/ghl-live.json. Commit the file afterwards.
import datetime, hashlib, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
who = sys.argv[1] if len(sys.argv) > 1 else 'unknown'
emails = {}
for n in range(1, 5):
    with open(os.path.join(HERE, 'dist', f'email{n}.body.html'), 'rb') as f:
        emails[f'email{n}'] = hashlib.sha256(f.read()).hexdigest()
out = {
    'synced': datetime.date.today().isoformat(),
    'by': who,
    'note': 'sha256 of nurture/plan/dist/emailN.body.html as pasted into the GHL workflow UpState | Training Plan Nurture',
    'emails': emails,
}
with open(os.path.join(HERE, 'ghl-live.json'), 'w') as f:
    json.dump(out, f, indent=2)
    f.write('\n')
print(json.dumps(out, indent=2))

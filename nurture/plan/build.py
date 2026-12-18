# Brit's Brothers training plan nurture: 4 emails for the GHL workflow "UpState | Training Plan Nurture".
# Run: python3 nurture/plan/build.py   (or npm run build:nurture, which builds both nurtures)
# Writes dist/emailN.body.html (paste into the GHL workflow email action, source code view),
# dist/emailN.html (full standalone template) and preview/emailN.html (sample values filled).
# Subjects and preheaders go to manifest.json. Phone and address come from brand/brand.json.
# Same template as nurture/macro/build.py. Read nurture/plan/README.md before changing anything here.
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
BRAND = json.load(open('../../brand/brand.json'))
ID = BRAND['identity']
_d = re.sub(r'\D', '', ID['phone'])[-10:]
PHONE = f'({_d[:3]}) {_d[3:6]}-{_d[6:]}'
ADDR = f"{ID['address']['street']}, {ID['address']['city']}, {ID['address']['state']} {ID['address']['zip']}"
SITE = 'https://www.britsbrothersgym.com'
PDF = f'{SITE}/downloads/brits-brothers-training-plan.pdf'
def utm(path, n): return f"{SITE}{path}?utm_source=upstate&utm_medium=email&utm_campaign=plan-nurture&utm_content=email{n}"
FIRST = '{{contact.first_name}}'
W = lambda t: f'<b style="color:#fdfdff;">{t}</b>'
HEAD = lambda pre: f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="x-apple-disable-message-reformatting"><title>Brit's Brothers Gym</title></head>
<body style="margin:0;padding:0;background-color:#e9e9ec;"><div style="display:none;max-height:0;overflow:hidden;opacity:0;">{pre}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#e9e9ec;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:#121214;">
<tr><td style="padding:22px 28px;border-bottom:3px solid #cc1e23;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="padding-right:12px;"><img src="{SITE}/apple-touch-icon.png" width="44" height="44" alt="Brit's Brothers Gym" style="display:block;border:0;border-radius:22px;"></td>
<td><div style="font-family:Impact,'Arial Black',Arial,sans-serif;font-size:22px;letter-spacing:1px;color:#fdfdff;line-height:1;">BRIT'S BROTHERS</div>
<div style="font-family:Georgia,serif;font-style:italic;font-size:12px;color:#a7a7ad;padding-top:4px;">Est. 1994 &middot; Greenville, SC</div></td></tr></table></td></tr>'''
P = lambda t, top=18: f'<tr><td style="padding:{top}px 28px 0 28px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:25px;color:#d6d6db;">{t}</td></tr>'
H2 = lambda t: f'<tr><td style="padding:26px 28px 0 28px;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:bold;letter-spacing:3px;color:#cc1e23;text-transform:uppercase;">{t}</td></tr>'
def LIST(items):
    rows = ''.join(f'<tr><td valign="top" style="padding:6px 10px 6px 0;color:#cc1e23;font-size:16px;line-height:22px;">&#9632;</td><td style="padding:6px 0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:22px;color:#d6d6db;">{i}</td></tr>' for i in items)
    return f'<tr><td style="padding:12px 28px 0 28px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0">{rows}</table></td></tr>'
def BTN(label, url): return f'''<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#cc1e23" style="background-color:#cc1e23;"><a href="{url}" style="display:inline-block;padding:15px 28px;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:bold;letter-spacing:2px;color:#fdfdff;text-decoration:none;text-transform:uppercase;">{label}</a></td></tr></table>'''
REPLY = "This is not a no-reply address. Hit reply and a real person on our team reads it."
def CTA(title, text, label, url, extra=''):
    return f'''<tr><td style="padding:28px 20px 8px 20px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#1c1c1e;border:1px solid #2a2a2c;"><tr><td align="center" style="padding:26px 22px;font-family:Arial,Helvetica,sans-serif;">
<div style="font-family:Impact,'Arial Black',Arial,sans-serif;font-size:26px;line-height:30px;color:#fdfdff;letter-spacing:1px;">{title}</div>
<div style="font-size:15px;line-height:22px;color:#a7a7ad;padding:12px 0 20px 0;">{text}</div>{BTN(label,url)}
<div style="font-size:13px;line-height:20px;color:#a7a7ad;padding-top:16px;">{REPLY}{extra}</div></td></tr></table></td></tr>'''
SIGN = P("The Brit's Brothers team", 22)
FOOT = f'''<tr><td style="padding:26px 28px 28px 28px;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:17px;color:#6b6b72;">
This is a general training plan, not medical advice. If you have an injury, a medical condition or a restriction, talk to your doctor and tell your trainer before you start.<br><br>
Brit's Brothers Gym &middot; {ADDR} &middot; {PHONE}<br>
You are getting this because you downloaded the training plan at britsbrothersgym.com.</td></tr>
</table></td></tr></table></body></html>'''
PLAN_LINK = f'<a href="{PDF}" style="color:#fdfdff;">Open your plan</a>'

email1 = HEAD('Your Push, Pull and Legs plan, plus where to start.') + \
  P(f'{FIRST}, here is your Brits Brothers Training Plan. Save this email so you can pull it up at the gym.', 28) + \
  f'<tr><td align="center" style="padding:24px 28px 4px 28px;">{BTN("Download the plan", PDF)}</td></tr>' + \
  H2('Where to start') + \
  LIST([f'{W("Pick your level.")} Foundation, Build or Perform. You can mix levels across lifts.',
        f'{W("Learn reps in reserve.")} It is how the plan sets your effort, and it takes one page.',
        f'{W("Do the warm-up,")} then start with Push. Pull and Legs follow in order.']) + \
  CTA('WANT HELP PICKING YOUR LEVEL?', 'Book a free 30 minute evaluation and bring the plan. A trainer can set up the equipment with you and watch your first sets. No cost, no contract.', 'Book my free evaluation', utm('/consultation', 1)) + \
  SIGN + FOOT

email2 = HEAD('The plan runs on effort, not max weight. Here is how to judge it.') + \
  P(f'{FIRST}, the plan sets your effort with RIR: reps in reserve.', 28) + \
  P(f'At 3 RIR you end the set when you could still do three more clean reps. You do not do them to prove it. That is what lets you train hard week after week without grinding.') + \
  H2('How to judge it') + \
  LIST([f'{W("Count only clean reps.")} Same range, same posture, no help.',
        f'{W("Hit the effort before the minimum reps?")} The weight is too heavy. Take some off.',
        f'{W("Top of the range feels easy?")} Write it down. The progression takes care of the next step.']) + \
  P('RIR takes practice. Most people guess low at first, and that is fine.') + \
  CTA('HAVE A TRAINER WATCH A SET', 'A trainer can watch your main lift and show you where your 3 RIR really is.', 'Book my free evaluation', utm('/consultation', 2),
      f'<br><br>Need the plan again? {PLAN_LINK}.') + \
  SIGN + FOOT

email3 = HEAD('How the four-week block works, and when to add weight.') + \
  P(f'{FIRST}, here is how the four weeks play out on Build and Perform.', 28) + \
  LIST([f'{W("Week 1:")} choose a working weight at 3 RIR. Write down every set.',
        f'{W("Week 2:")} same weight at 2 RIR. Match or beat your reps.',
        f'{W("Week 3:")} the smallest weight increase, back at 3 RIR.',
        f'{W("Week 4:")} keep that weight at 2 RIR and match your Week 2 reps.']) + \
  P('On Foundation, stay at 3 RIR for all four weeks and add reps before you add weight.') + \
  P('Missed a target? Hold the weight and repeat the step. A new block never needs a big jump.') + \
  CTA('WANT A SECOND PAIR OF EYES?', 'Bring your log to a free evaluation. A trainer can check your setup and your next increase with you.', 'Book my free evaluation', utm('/consultation', 3),
      f'<br><br>Need the plan again? {PLAN_LINK}.') + \
  SIGN + FOOT

email4 = HEAD('A free 30 minute evaluation at the gym. No cost, no contract.') + \
  P(f'{FIRST}, last note in this series.', 28) + \
  P("The plan is built around Brits equipment: the Cybex press, Viking press, T-bar row, reverse hyper, Back Attack and the monolift. The quickest way to use it well is to have a trainer set those up with you once. Brit's Brothers was voted Best Trainer of the Upstate nine years running.") + \
  H2('Bring the plan to a free evaluation') + \
  LIST(['Pick your level for each lift', 'Set up the stations you are unsure about', 'Watch a set and check your RIR', 'No cost and no contract']) + \
  CTA('READY WHEN YOU ARE', 'Pick a time that works for you.', 'Book my free evaluation', utm('/consultation', 4)) + \
  SIGN + FOOT

emails = [
  dict(n=1, day=0, name='UpState Plan 1: Your plan', subject='Your Brits training plan', html=email1),
  dict(n=2, day=2, name='UpState Plan 2: Reps in reserve', subject='What 3 reps in reserve feels like', html=email2),
  dict(n=3, day=5, name='UpState Plan 3: The four-week block', subject='Week 2: same weight, one more rep', html=email3),
  dict(n=4, day=9, name='UpState Plan 4: Free evaluation', subject='Get your setup checked, on us', html=email4),
]
BANNED = BRAND['voice']['bannedWords']
sample = {'first_name': 'Jerry'}
os.makedirs('dist', exist_ok=True); os.makedirs('preview', exist_ok=True)
for e in emails:
    open(f"dist/email{e['n']}.html", 'w').write(e['html'])
    body = re.search(r'<body[^>]*>(.*)</body>', e['html'], re.S).group(1)
    body = re.sub(r'<div style="display:none;max-height:0;overflow:hidden;opacity:0;">.*?</div>\n?', '', body, count=1, flags=re.S)
    body = re.sub(r'>\s*\n\s*<', '><', '<div style="margin:0;padding:0;background-color:#e9e9ec;">' + body.strip() + '</div>').replace('\n', ' ')
    open(f"dist/email{e['n']}.body.html", 'w').write(body)
    pv = e['html']
    for k, v in sample.items(): pv = pv.replace('{{contact.%s}}' % k, v)
    open(f"preview/email{e['n']}.html", 'w').write(pv)
    left = re.findall(r'\{\{[^}]+\}\}', pv)
    dash = [c for c in '\u2014\u2013' if c in e['html'] + e['subject']]
    text = re.sub(r'<[^>]+>', ' ', e['html'] + ' ' + e['subject']).lower()
    banned = [w for w in BANNED if re.search(r'\b' + re.escape(w) + r'\b', text)]
    print(f"email{e['n']} day {e['day']:>2} | {e['subject']:<40} | {len(e['html'])//1024}KB | unfilled:{left} dashes:{dash} banned:{banned}")
for e in emails: e['preheader'] = re.search(r'opacity:0;">(.*?)</div>', e['html']).group(1)
json.dump([{k: v for k, v in e.items() if k != 'html'} for e in emails], open('manifest.json', 'w'), indent=2)
open('manifest.json', 'a').write('\n')

#!/usr/bin/env python3
"""What crashed on a tester's phone or watch, as far as Apple has been told. Only the machine's words are printed: this log is public, and a report also says who sent it.

    python3 .github/scripts/asc_crashes.py
"""
import json, re, sys, urllib.error
sys.argv = sys.argv[:1]
from asc_store import APP, API, token
import urllib.request


def get(path, kind='application/json'):
    r = urllib.request.Request(path if path.startswith('http') else API + path, headers={'Authorization': 'Bearer ' + token(), 'Accept': kind})
    try:
        with urllib.request.urlopen(r, timeout=60) as a: return a.read().decode(errors='replace')
    except urllib.error.HTTPError as e: print('  ', e.code, re.sub(r'\S+@\S+', '', e.read().decode(errors='replace'))[:200].replace('\n', ' ')); return ''


def rows(path): t = get(path); return json.loads(t).get('data', []) if t else []


def shown(log):
    on = False
    for line in log.splitlines():
        if re.match(r'(Hardware Model|OS Version|Version|Exception|Termination|Triggered|Crashed Thread|Date/Time)', line): print('   ', line[:200])
        if re.match(r'Thread \d+.*Crashed', line) or line.startswith('Last Exception'): on = True
        if on and not line.strip(): on = False
        if on: print('   ', line[:180])


print('Sent by testers'); found = rows(f'/v1/apps/{APP}/betaFeedbackCrashSubmissions?limit=10&sort=-createdDate')
for c in found:
    a = c['attributes']; print('-', a.get('createdDate'), a.get('deviceModel'), a.get('osVersion'), a.get('appPlatform')); t = get(f"/v1/betaFeedbackCrashSubmissions/{c['id']}/crashLog")
    if t: shown(json.loads(t)['data']['attributes'].get('logText') or '')
print('Collected by Apple')
for b in rows(f'/v1/builds?filter[app]={APP}&sort=-uploadedDate&limit=5&fields[builds]=version'):
    print('- build', b['attributes']['version'])
    for d in rows(f"/v1/builds/{b['id']}/diagnosticSignatures?limit=10"): print('   ', d['attributes'].get('diagnosticType'), d['attributes'].get('weight'), (d['attributes'].get('signature') or '')[:200])

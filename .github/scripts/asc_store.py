#!/usr/bin/env python3
"""Sends the store page in store/ to App Store Connect: texts, notes for the reviewer, pictures, film, and picks the newest
build. Never submits anything.

    python3 .github/scripts/asc_store.py [--look]

Only the version that is still being prepared is touched. What is already the same stays. --look changes nothing.
Needs ASC_KEY_ID, ASC_ISSUER_ID and the key file in ASC_KEY_PATH.
"""
import hashlib, json, os, re, sys, time, urllib.error, urllib.request
from pathlib import Path
import jwt

ROOT = Path(__file__).resolve().parents[2]; STORE = ROOT / 'store'; LOOK = '--look' in sys.argv
API = 'https://api.appstoreconnect.apple.com'; APP = '6851368139'
LANGS = {'en': 'en-US', 'da': 'da'}
SIZES = {'iphone-6.9': 'APP_IPHONE_67', 'iphone-6.3': 'APP_IPHONE_61'}
EDITABLE = {'PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED', 'INVALID_BINARY'}


def token():
    now = int(time.time())
    return jwt.encode({'iss': os.environ['ASC_ISSUER_ID'], 'iat': now, 'exp': now + 900, 'aud': 'appstoreconnect-v1'},
                      Path(os.environ['ASC_KEY_PATH']).read_text(), algorithm='ES256', headers={'kid': os.environ['ASC_KEY_ID']})


def call(method, path, body=None):
    if LOOK and method != 'GET': print('  would', method, path); return {}
    r = urllib.request.Request(path if path.startswith('http') else API + path, method=method, data=json.dumps(body).encode() if body else None,
                               headers={'Authorization': 'Bearer ' + token(), 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r, timeout=60) as a: raw = a.read()
    except urllib.error.HTTPError as e:
        text = e.read().decode(errors='replace')
        sys.exit(f'::error::{method} {path}: {e.code} ' + ' | '.join(x.get('detail', '') for x in json.loads(text).get('errors', [])) if text.startswith('{') else text[:400])
    return json.loads(raw) if raw else {}


def block(text, title):
    """The first ``` block after a line that starts with this title."""
    m = re.search(r'^(?:\*\*|## )' + re.escape(title) + r'.*?```\n(.*?)\n```', text, re.S | re.M)
    if not m: sys.exit(f'::error::No "{title}" in the listing')
    return m[1].strip()


def patch(kind, row, want):
    new = {k: v for k, v in want.items() if (row['attributes'].get(k) or '') != v}
    print(f"  {kind}: {', '.join(new) or 'nothing new'}")
    if new: call('PATCH', f"/v1/{kind}/{row['id']}", {'data': {'type': kind, 'id': row['id'], 'attributes': new}})


def upload(kind, parent, parent_id, path, extra=None):
    data = path.read_bytes()
    row = call('POST', f'/v1/{kind}', {'data': {'type': kind, 'attributes': {'fileName': path.name, 'fileSize': len(data), **(extra or {})},
               'relationships': {parent: {'data': {'type': parent + 's', 'id': parent_id}}}}})
    if LOOK: return
    row = row['data']
    for op in row['attributes']['uploadOperations']:
        part = data[op['offset']:op['offset'] + op['length']]
        urllib.request.urlopen(urllib.request.Request(op['url'], data=part, method=op['method'], headers={h['name']: h['value'] for h in op['requestHeaders']}), timeout=300).read()
    call('PATCH', f"/v1/{kind}/{row['id']}", {'data': {'type': kind, 'id': row['id'], 'attributes': {'uploaded': True, 'sourceFileChecksum': hashlib.md5(data).hexdigest()}}})
    for _ in range(90 if kind == 'appScreenshots' else 6): # films take long to be processed; those are looked at in the browser
        state = call('GET', f"/v1/{kind}/{row['id']}")['data']['attributes']['assetDeliveryState']
        if state['state'] == 'COMPLETE': return
        if state['state'] == 'FAILED': sys.exit(f"::error::{path.name}: {state['errors']}")
        time.sleep(3)


def files(kind, set_kind, type_key, loc, display, paths, extra=None):
    """Makes one set hold exactly these files, in this order."""
    if not paths: return
    sets = call('GET', f"/v1/appStoreVersionLocalizations/{loc}/{set_kind}s?limit=50")['data']
    found = next((s for s in sets if s['attributes'][type_key] == display), None)
    if not found:
        found = call('POST', f'/v1/{set_kind}s', {'data': {'type': set_kind + 's', 'attributes': {type_key: display}, 'relationships': {'appStoreVersionLocalization': {'data': {'type': 'appStoreVersionLocalizations', 'id': loc}}}}}).get('data', {'id': '-'})
        there = []
    else: there = call('GET', f"/v1/{set_kind}s/{found['id']}/{kind}?limit=50")['data']
    if [t['attributes'].get('sourceFileChecksum') for t in there] == [hashlib.md5(p.read_bytes()).hexdigest() for p in paths]: print(f'  {display}: the same {len(paths)}'); return
    for t in there: call('DELETE', f"/v1/{kind}/{t['id']}")
    for p in paths: upload(kind, set_kind, found['id'], p, extra)
    print(f'  {display}: {len(paths)} sent')


def main():
    versions = call('GET', f'/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=10')['data']
    version = next((v for v in versions if v['attributes']['appStoreState'] in EDITABLE), None)
    for v in versions: print('Version', v['attributes']['versionString'], v['attributes']['appStoreState'])
    if not version: sys.exit('::error::No version is being prepared. Make one in App Store Connect first.')
    print('Version', version['attributes']['versionString'], version['attributes']['appStoreState'])
    first = len(versions) == 1
    locs = {l['attributes']['locale']: l for l in call('GET', f"/v1/appStoreVersions/{version['id']}/appStoreVersionLocalizations")['data']}
    print('Languages there:', ', '.join(locs))
    for lang, locale in LANGS.items():
        print(locale)
        if locale not in locs: sys.exit(f'::error::{locale} is not set up in App Store Connect')
        t = (STORE / f'listing.{lang}.md').read_text()
        names = ('Promotional text', 'Keywords', "What's new", 'Description, both') if lang == 'en' else ('Kampagnetekst', 'Søgeord', 'Nyheder', 'Beskrivelse, begge')
        promo, keys, news, words = (block(t, n) for n in names)
        for n, v, most in (('promotional text', promo, 170), ('keywords', keys, 100), ('description', words, 4000)):
            if len(v) > most: sys.exit(f'::error::{lang} {n} has {len(v)} characters, {most} are allowed')
        want = {'promotionalText': promo, 'keywords': keys, 'description': words}
        if not first: want['whatsNew'] = news
        patch('appStoreVersionLocalizations', locs[locale], want)
        for size, display in SIZES.items():
            files('appScreenshots', 'appScreenshotSet', 'screenshotDisplayType', locs[locale]['id'], display, sorted((STORE / 'app-store' / lang).glob(size + '-*.png')))
        films = sorted((STORE / 'app-store' / lang).glob('preview*.mp4'))
        files('appPreviews', 'appPreviewSet', 'previewType', locs[locale]['id'], 'IPHONE_67', films, {'mimeType': 'video/mp4', 'previewFrameTimeCode': os.environ.get('POSTER', '00:00:14:12')})
    notes = (STORE / 'review-notes.md').read_text().split('```')[1].strip()
    detail = call('GET', f"/v1/appStoreVersions/{version['id']}/appStoreReviewDetail").get('data')
    if detail and all(detail['attributes'].get(k) for k in ('contactFirstName', 'contactLastName', 'contactPhone', 'contactEmail')): patch('appStoreReviewDetails', detail, {'notes': notes})
    else: print('::warning::Notes for the reviewer not sent: Apple takes them only when name, phone and e-mail are filled in, in App Store Connect. Then run this again.')
    builds = call('GET', f'/v1/builds?filter[app]={APP}&limit=5&sort=-uploadedDate')['data']
    print('Builds:', ', '.join(f"{b['attributes']['version']} {b['attributes']['processingState']}" for b in builds) or 'none')
    ready = next((b for b in builds if b['attributes']['processingState'] == 'VALID' and not b['attributes'].get('expired')), None)
    has = call('GET', f"/v1/appStoreVersions/{version['id']}/build").get('data')
    if ready and (not has or has['id'] != ready['id']):
        call('PATCH', f"/v1/appStoreVersions/{version['id']}/relationships/build", {'data': {'type': 'builds', 'id': ready['id']}})
        print('  build', ready['attributes']['version'], 'now belongs to this version')


if __name__ == '__main__': main()

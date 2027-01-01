#!/usr/bin/env python3
"""Sends the store page in store/ to App Store Connect: names, search words, texts, pictures, header and search film, notes for
the reviewer, and picks the newest build.

    python3 .github/scripts/asc_store.py [--look] [--swap] [--submit]

--look    changes nothing
--swap    takes a version that waits for review back out of the queue, so that it can become the one in package.json
--submit  sends it to review when everything is in place
Only a version that is still being prepared is touched. What is already the same stays.
Needs ASC_KEY_ID, ASC_ISSUER_ID and the key file in ASC_KEY_PATH.
"""
import hashlib, json, os, re, sys, time, urllib.error, urllib.request
from pathlib import Path
import jwt

ROOT = Path(__file__).resolve().parents[2]; STORE = ROOT / 'store'; LOOK = '--look' in sys.argv
API = 'https://api.appstoreconnect.apple.com'; APP = '6851368139'
PAGES = json.loads((STORE / 'locales.json').read_text())  # locale: name, subtitle, keywords, texts, and whose pictures
SHOTS = ('iphone-6.9', 'APP_IPHONE_67'); WATCH = ('watch', 'APP_WATCH_ULTRA') # 422 x 514; smaller watches get them scaled down
OLD = ('APP_IPHONE_61',)
LIMITS = {'name': 30, 'subtitle': 30, 'keywords': 100, 'promotionalText': 170, 'description': 4000}
SITE = 'https://majidkabir.github.io/hik/'
PLACES = {'header': 'PRODUCT_PAGE_HEADER_ASSET', 'search': 'APP_STORE_SEARCH_RESULTS_ASSET'}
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


def localize(kind, parent, parent_id, there, locale, want):
    """Changes the row of this language, or makes it."""
    if locale in there: patch(kind, there[locale], want); return there[locale]['id']
    print(f'  {kind}: new')
    row = call('POST', f'/v1/{kind}', {'data': {'type': kind, 'attributes': {'locale': locale, **want}, 'relationships': {parent: {'data': {'type': parent + 's', 'id': parent_id}}}}})
    return row['data']['id'] if row else None


def by_locale(path): return {l['attributes']['locale']: l for l in call('GET', path + '?limit=50')['data']}


def library():
    """Puts the header and the search film in the Asset Library, once each, and returns {place: (kind, id)}."""
    lib = call('GET', f'/v1/apps/{APP}/assetLibrary')['data']['id']; out = {}
    for name, place in PLACES.items():
        film, still = STORE / 'app-store/all' / f'{name}.mp4', STORE / 'app-store/all' / f'{name}.png'
        path = film if film.exists() else still
        if not path.exists(): continue
        kind, one = ('Videos', 'video') if path == film else ('Images', 'image'); ref = f"{name} {hashlib.md5(path.read_bytes()).hexdigest()[:10]}"
        have = call('GET', f'/v1/appAssetLibraries/{lib}/{kind.lower()}?limit=50')['data']
        row = next((h for h in have if h['attributes'].get('referenceName') == ref and h['attributes'].get('state') not in ('FAILED', 'AWAITING_UPLOAD')), None)
        if row: print(f'  {name}: already in the library'); out[place] = (one, kind, row['id']); continue
        data = path.read_bytes(); more = {'previewFrameTimeCode': json.loads((STORE / 'app-store/all/posters.json').read_text())[name]} if one == 'video' else {}
        row = call('POST', f'/v1/appAssetLibrary{kind}', {'data': {'type': f'appAssetLibrary{kind}', 'attributes': {'fileName': path.name, 'fileSize': len(data), 'category': 'CREATIVE_ASSETS', 'referenceName': ref, **more},
                   'relationships': {'assetLibrary': {'data': {'type': 'appAssetLibraries', 'id': lib}}}}})
        if LOOK: continue
        row = row['data']
        for op in row['attributes']['uploadOperations']:
            urllib.request.urlopen(urllib.request.Request(op['url'], data=data[op['offset']:op['offset'] + op['length']], method=op['method'], headers={h['name']: h['value'] for h in op['requestHeaders']}), timeout=600).read()
        call('PATCH', f"/v1/appAssetLibrary{kind}/{row['id']}", {'data': {'type': f'appAssetLibrary{kind}', 'id': row['id'], 'attributes': {'uploaded': True}}})
        for _ in range(100):
            a = call('GET', f"/v1/appAssetLibrary{kind}/{row['id']}")['data']['attributes']
            if a['state'] == 'FAILED': sys.exit(f"::error::{path.name}: {a.get('stateDetails')}")
            if a['state'] not in ('AWAITING_UPLOAD', 'UPLOAD_COMPLETE', 'PROCESSING'): break
            time.sleep(6)
        print(f"  {name}: {a['state']}"); out[place] = (one, kind, row['id'])
    return out


def place(loc, assets):
    there = call('GET', f'/v1/appStoreVersionLocalizations/{loc}/placements?limit=50&include=image,video')['data']
    for where, (one, kind, asset) in assets.items():
        old = [t for t in there if t['attributes'].get('placementType') == where]
        if any(((t.get('relationships', {}).get(one) or {}).get('data') or {}).get('id') == asset for t in old): continue
        for t in old: call('DELETE', f"/v1/appAssetLibraryPlacements/{t['id']}")
        call('POST', '/v1/appAssetLibraryPlacements', {'data': {'type': 'appAssetLibraryPlacements', 'attributes': {'placementType': where},
             'relationships': {one: {'data': {'type': f'appAssetLibrary{kind}', 'id': asset}}, 'appStoreVersionLocalization': {'data': {'type': 'appStoreVersionLocalizations', 'id': loc}}}}})
        print(f'  {where}: placed')


def all_versions():
    found = call('GET', f'/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=10')['data']
    for v in found: print('Version', v['attributes']['versionString'], v['attributes']['appStoreState'], v['attributes'].get('releaseType'))
    return found


def swap():
    """Out of the queue. Only what still waits: what a person is looking at is left alone."""
    waiting = call('GET', f'/v1/reviewSubmissions?filter[app]={APP}&filter[platform]=IOS&filter[state]=WAITING_FOR_REVIEW')['data']
    for w in waiting:
        call('PATCH', f"/v1/reviewSubmissions/{w['id']}", {'data': {'type': 'reviewSubmissions', 'id': w['id'], 'attributes': {'canceled': True}}}); print('Taken out of the queue')
    for _ in range(40):
        if LOOK or any(v['attributes']['appStoreState'] in EDITABLE for v in all_versions()): return
        time.sleep(15)


def main():
    for locale, t in PAGES.items():
        for k, most in LIMITS.items():
            if len(t[k]) > most: sys.exit(f'::error::{locale} {k} has {len(t[k])} characters, {most} are allowed')
    if '--swap' in sys.argv: swap()
    versions = all_versions(); number = json.loads((ROOT / 'package.json').read_text())['version']
    version = next((v for v in versions if v['attributes']['appStoreState'] in EDITABLE), None)
    if not version:
        if any(v['attributes']['appStoreState'] not in ('READY_FOR_SALE', 'READY_FOR_DISTRIBUTION', 'REPLACED_WITH_NEW_VERSION') for v in versions): sys.exit('::error::A version is at Apple. Wait, or take it back with --swap.')
        version = call('POST', '/v1/appStoreVersions', {'data': {'type': 'appStoreVersions', 'attributes': {'platform': 'IOS', 'versionString': number, 'releaseType': 'AFTER_APPROVAL'}, 'relationships': {'app': {'data': {'type': 'apps', 'id': APP}}}}}).get('data')
        if not version: return
    first = len(versions) <= 1 and not any('READY' in v['attributes']['appStoreState'] for v in versions); vid = version['id']
    patch('appStoreVersions', version, {'versionString': number})

    info = next(i for i in call('GET', f'/v1/apps/{APP}/appInfos')['data'] if i['attributes'].get('appStoreState', i['attributes'].get('state')) not in ('READY_FOR_SALE', 'READY_FOR_DISTRIBUTION', 'REPLACED_WITH_NEW_INFO'))
    full = call('GET', f"/v1/appInfos/{info['id']}?include=primaryCategory,primarySubcategoryOne,primarySubcategoryTwo,secondaryCategory")['data']
    print('Age', info['attributes'].get('appStoreAgeRating'), '| categories', ', '.join(((full['relationships'].get(k) or {}).get('data') or {}).get('id', '-') for k in ('primaryCategory', 'primarySubcategoryOne', 'primarySubcategoryTwo', 'secondaryCategory')))
    names, locs = by_locale(f"/v1/appInfos/{info['id']}/appInfoLocalizations"), by_locale(f'/v1/appStoreVersions/{vid}/appStoreVersionLocalizations')
    print('Languages there:', ', '.join(locs)); assets = library()
    for locale, t in PAGES.items():
        print(locale)
        localize('appInfoLocalizations', 'appInfo', info['id'], names, locale, {'name': t['name'], 'subtitle': t['subtitle'], 'privacyPolicyUrl': SITE + 'privacy.html'})
        names = names if locale in names else by_locale(f"/v1/appInfos/{info['id']}/appInfoLocalizations")
        locs = by_locale(f'/v1/appStoreVersions/{vid}/appStoreVersionLocalizations') # a new name can make the row of the version too
        want = {'promotionalText': t['promotionalText'], 'keywords': t['keywords'], 'description': t['description'], 'supportUrl': SITE, 'marketingUrl': SITE}
        if not first and t.get('whatsNew'): want['whatsNew'] = t['whatsNew']
        loc = localize('appStoreVersionLocalizations', 'appStoreVersion', vid, locs, locale, want)
        if not loc: continue
        files('appScreenshots', 'appScreenshotSet', 'screenshotDisplayType', loc, SHOTS[1], sorted((STORE / 'app-store' / t['pictures']).glob(SHOTS[0] + '-*.png')))
        files('appScreenshots', 'appScreenshotSet', 'screenshotDisplayType', loc, WATCH[1], sorted((STORE / 'app-store' / ('da' if locale == 'da' else 'en')).glob(WATCH[0] + '-*.png'))) # the other languages see the English ones: the game itself speaks no more than that
        for s in call('GET', f'/v1/appStoreVersionLocalizations/{loc}/appScreenshotSets?limit=50')['data']:
            if s['attributes']['screenshotDisplayType'] in OLD: call('DELETE', f"/v1/appScreenshotSets/{s['id']}")
        # no film here: it would stand before the pictures and push the K out of the search result. It is for the special pages
        for s in call('GET', f'/v1/appStoreVersionLocalizations/{loc}/appPreviewSets?limit=50')['data']: call('DELETE', f"/v1/appPreviewSets/{s['id']}"); print('  the film is taken off')
        place(loc, assets)
    notes = (STORE / 'review-notes.md').read_text().split('```')[1].strip()
    detail = call('GET', f'/v1/appStoreVersions/{vid}/appStoreReviewDetail').get('data')
    if detail and all(detail['attributes'].get(k) for k in ('contactFirstName', 'contactLastName', 'contactPhone', 'contactEmail')): patch('appStoreReviewDetails', detail, {'notes': notes})
    else: print('::warning::Notes for the reviewer not sent: name, phone and e-mail must be filled in first, in App Store Connect.')
    builds = call('GET', f'/v1/builds?filter[app]={APP}&filter[preReleaseVersion.version]={number}&limit=5&sort=-uploadedDate')['data']
    print(f'Builds of {number}:', ', '.join(f"{b['attributes']['version']} {b['attributes']['processingState']}" for b in builds) or 'none')
    ready = next((b for b in builds if b['attributes']['processingState'] == 'VALID' and not b['attributes'].get('expired')), None)
    has = call('GET', f'/v1/appStoreVersions/{vid}/build').get('data')
    if ready and (not has or has['id'] != ready['id']):
        call('PATCH', f'/v1/appStoreVersions/{vid}/relationships/build', {'data': {'type': 'builds', 'id': ready['id']}}); print('  build', ready['attributes']['version'], 'now belongs to this version')
    if '--submit' in sys.argv:
        if not ready: sys.exit(f'::error::There is no finished build of {number}')
        drafts = call('GET', f'/v1/reviewSubmissions?filter[app]={APP}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW')['data']
        sub = drafts[0] if drafts else call('POST', '/v1/reviewSubmissions', {'data': {'type': 'reviewSubmissions', 'attributes': {'platform': 'IOS'}, 'relationships': {'app': {'data': {'type': 'apps', 'id': APP}}}}}).get('data')
        if not sub: return
        if not call('GET', f"/v1/reviewSubmissions/{sub['id']}/items")['data']:
            call('POST', '/v1/reviewSubmissionItems', {'data': {'type': 'reviewSubmissionItems', 'relationships': {'reviewSubmission': {'data': {'type': 'reviewSubmissions', 'id': sub['id']}}, 'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': vid}}}}})
        call('PATCH', f"/v1/reviewSubmissions/{sub['id']}", {'data': {'type': 'reviewSubmissions', 'id': sub['id'], 'attributes': {'submitted': True}}}); time.sleep(10); all_versions()


if __name__ == '__main__': main()

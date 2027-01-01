#!/usr/bin/env python3
"""The public TestFlight link: what testers read, a group for everybody, the newest build in it, and Apple's beta review.

    python3 .github/scripts/asc_beta.py [--look]        BUILD=29 for a certain build: the newest can be one that is only being tried out (the watch)

Can be run again for every new build. The review contact is copied from the App Store version and never printed: the log is public.
"""
import os

from asc_store import APP, STORE, call

GROUP = 'Friends'
MAIL, SITE = 'majidkabir@gmail.com', 'https://majidkabir.github.io/hik/' # both are on the public help page
TEXT = {
    'en-US': ("Hik tries to walk home, but he has the hiccups. Hold your thumb on the screen and he holds it in. Let go and it throws him.\n\nIn English, Danish and Persian. For adults: he has had a few too many.",
              "New: Hik on your Apple Watch, with sound, settings and tonight's street. It also walks without the phone. And a hundred more things on the street, and something new for those who get far. The further he gets, the faster it goes. Tonight's street is the same for everybody, with a list of who got how far. With that street switched on, the game now opens there."),
    'da': ("Hik prøver at gå hjem, men han har hikke. Hold tommelfingeren på skærmen, så holder han det inde. Slip, så ryger han til vejrs.\n\nPå dansk, engelsk og persisk. For voksne: han har fået en tår over tørsten.",
           "Nyt: Hik på dit Apple Watch, med lyd, indstillinger og nattens vej. Det går også uden telefonen. Og hundrede flere ting på vejen, og noget nyt til dem, der når langt. Jo længere han når, jo hurtigere går det. Nattens vej er den samme for alle, med en liste over, hvem der nåede hvor langt. Når den vej er slået til, åbner spillet nu dér."),
}


def texts(kind, parent, parent_type, parent_id, there, make):
    for locale, want in make.items():
        row = next((r for r in there if r['attributes']['locale'] == locale), None)
        if row: call('PATCH', f"/v1/{kind}/{row['id']}", {'data': {'type': kind, 'id': row['id'], 'attributes': want}})
        else: call('POST', f'/v1/{kind}', {'data': {'type': kind, 'attributes': {'locale': locale, **want}, 'relationships': {parent: {'data': {'type': parent_type, 'id': parent_id}}}}})
        print(' ', kind, locale, 'set')


def main():
    build = next((b for b in call('GET', f'/v1/builds?filter[app]={APP}&limit=20&sort=-uploadedDate')['data'] if os.environ.get('BUILD', '') in ('', b['attributes']['version']) and b['attributes']['processingState'] == 'VALID' and not b['attributes'].get('expired')), None)
    if not build: raise SystemExit('::error::No build is ready')
    print('Build', build['attributes']['version'])
    texts('betaAppLocalizations', 'app', 'apps', APP, call('GET', f'/v1/apps/{APP}/betaAppLocalizations')['data'],
          {l: {'description': t[0], 'feedbackEmail': MAIL, 'marketingUrl': SITE, 'privacyPolicyUrl': SITE + 'privacy.html'} for l, t in TEXT.items()})
    texts('betaBuildLocalizations', 'build', 'builds', build['id'], call('GET', f"/v1/builds/{build['id']}/betaBuildLocalizations")['data'], {l: {'whatsNew': t[1]} for l, t in TEXT.items()})

    version = call('GET', f'/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=1')['data'][0]
    contact = call('GET', f"/v1/appStoreVersions/{version['id']}/appStoreReviewDetail")['data']['attributes']
    keys = ('contactFirstName', 'contactLastName', 'contactPhone', 'contactEmail')
    detail = call('GET', f'/v1/apps/{APP}/betaAppReviewDetail')['data']
    call('PATCH', f"/v1/betaAppReviewDetails/{detail['id']}", {'data': {'type': 'betaAppReviewDetails', 'id': detail['id'], 'attributes': {**{k: contact[k] for k in keys}, 'demoAccountRequired': False, 'notes': (STORE / 'review-notes.md').read_text().split('```')[1].strip()}}})
    print('  review contact and notes set')

    groups = call('GET', f'/v1/apps/{APP}/betaGroups?limit=50')['data']
    group = next((g for g in groups if g['attributes']['name'] == GROUP and not g['attributes']['isInternalGroup']), None)
    if not group:
        group = call('POST', '/v1/betaGroups', {'data': {'type': 'betaGroups', 'attributes': {'name': GROUP, 'publicLinkEnabled': True, 'publicLinkLimitEnabled': False, 'feedbackEnabled': True}, 'relationships': {'app': {'data': {'type': 'apps', 'id': APP}}}}}).get('data')
        print('  group made')
    if not group: return # only looking
    call('POST', f"/v1/betaGroups/{group['id']}/relationships/builds", {'data': [{'type': 'builds', 'id': build['id']}]})
    state = lambda: call('GET', f"/v1/builds/{build['id']}/buildBetaDetail")['data']['attributes']['externalBuildState']
    print('  state', state())
    if state() == 'READY_FOR_BETA_SUBMISSION':
        call('POST', '/v1/betaAppReviewSubmissions', {'data': {'type': 'betaAppReviewSubmissions', 'relationships': {'build': {'data': {'type': 'builds', 'id': build['id']}}}}})
        print('  sent to beta review:', state())
    g = call('GET', f"/v1/betaGroups/{group['id']}")['data']['attributes']
    print('LINK', g.get('publicLink'), 'enabled' if g.get('publicLinkEnabled') else 'off')
    for b in call('GET', f'/v1/builds?filter[app]={APP}&limit=10&sort=-uploadedDate&include=buildBetaDetail,preReleaseVersion')['data']:
        d = call('GET', f"/v1/builds/{b['id']}/buildBetaDetail")['data']['attributes']; v = call('GET', f"/v1/builds/{b['id']}/preReleaseVersion")['data']['attributes']['version']
        print(f"  {v} ({b['attributes']['version']}): inside {d['internalBuildState']}, outside {d['externalBuildState']}")
    for g in call('GET', f'/v1/betaGroups?filter[app]={APP}')['data']:
        a = g['attributes']; t = call('GET', f"/v1/betaGroups/{g['id']}/betaTesters?limit=200")['data']; n = [b['attributes']['version'] for b in call('GET', f"/v1/betaGroups/{g['id']}/builds?limit=20")['data']]
        print(f"  group {a['name']}: {'inside' if a['isInternalGroup'] else 'outside'}, {len(t)} testers {sorted(x['attributes'].get('state') or '-' for x in t)}, every build: {a.get('hasAccessToAllBuilds')}, builds {n}")


if __name__ == '__main__': main()

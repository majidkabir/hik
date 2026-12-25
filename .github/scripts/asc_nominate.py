#!/usr/bin/env python3
"""Tells the App Store's editors about the launch (a "featuring nomination"). Once: when there is one with this name it does nothing.
Uses the same key as asc_store.py. --look changes nothing."""

from asc_store import call, APP, PAGES

NAME = 'Hik: a launch'
WORDS = '''Hik has the hiccups and is nearly home. His house got worried and has gone out to look for him. They keep missing each other.

An endless runner for one thumb, in which holding on is the game: hold, and he holds the hiccup in; let go, and it throws him over whatever is in the way. Close is a joke and not an end: he slides over barriers on his stomach and says that was the plan. The score has legs and runs along under him.

Everything on the screen is drawn by the game's own pen, line by line, while you play: there are no picture files of the street. Every walk is another evening, some of them very rare, and there is a real ending.

No ads, no account, no purchases, no tracking, no network. In English, Danish and Persian, with real right-to-left Persian. Calm motion for those who need it.'''


def main():
    if any(n['attributes'].get('name') == NAME for state in ('DRAFT', 'SUBMITTED') for n in call('GET', f'/v1/nominations?filter[type]=APP_LAUNCH&filter[state]={state}&limit=50')['data']): print('Already told'); return
    call('POST', '/v1/nominations', {'data': {'type': 'nominations', 'attributes': {
        'name': NAME, 'type': 'APP_LAUNCH', 'description': WORDS[:1000], 'submitted': True, 'publishStartDate': '2026-12-28T09:00:00Z', 'publishEndDate': '2027-01-18T09:00:00Z',
        'deviceFamilies': ['IPHONE'], 'hasInAppEvents': False, 'launchInSelectMarketsFirst': False, 'locales': list(PAGES), 'supplementalMaterialsUris': ['https://majidkabir.github.io/hik/'],
        'notes': 'Made in Copenhagen, by an independent developer. The web version can be tried at the address given.'},
        'relationships': {'relatedApps': {'data': [{'type': 'apps', 'id': APP}]}}}})
    print('Told')


if __name__ == '__main__': main()

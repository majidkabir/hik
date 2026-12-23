# Hik

A drunk doodle tries to walk home and keeps missing his own front door. One thumb, no end, no internet. TypeScript and canvas, one web build, wrapped by Capacitor for iPhone and Android.

What it is and why: [docs/PRODUCT.md](docs/PRODUCT.md). Rules and texts: [docs/STORY.md](docs/STORY.md).

## Run

Node 24.

```sh
npm ci
npm run dev      # the game in a browser
npm test
npm run build    # into dist/, under 3 MB
```

## Phones

```sh
npm run app      # web build, then into ios/ and android/
npx cap open ios
npx cap open android
```

The version is the one in `package.json`, for all three. The build number is the workflow run.

| Workflow | Starts | Gives |
|---|---|---|
| CI | every push | tests, build, size |
| Android | by hand, or a tag like `v1.0.0` | debug APK; signed bundle if the `ANDROID_…` secrets exist |
| TestFlight | by hand | a build on your iPhone, see [docs/RELEASE.md](docs/RELEASE.md) |

What the shells expect from `src/app` (all of it also works in a browser):

```ts
// haptics.ts
import { Haptics, ImpactStyle } from '@capacitor/haptics';
tick:  () => { void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}); },
thump: () => { void Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => {}); },

// main.ts: Android keeps running behind other apps, and its back button should pause
import { App } from '@capacitor/app';
void App.addListener('pause', stop);
void App.addListener('backButton', () => { if (screens.open) void App.minimizeApp(); else stop(); });

// saves.ts: phones may clear localStorage, so keep a copy where they do not
import { Preferences } from '@capacitor/preferences';
void Preferences.set({ key: 'hik', value: json });                 // in keep(), after localStorage
const { value } = await Preferences.get({ key: 'hik' });           // at start, before load(),
if (value && !localStorage.getItem('hik')) localStorage.setItem('hik', value); // if localStorage is empty
```

`index.html` needs `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">` and, inline in the head, `html, body { background: #fbf6e6; overscroll-behavior: none; touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none }`. `vite.config.ts` needs `base: './'`.

## Store

```sh
npm run icons    # all icons and launch pictures from store/icon-source.png
npm run shots    # store pictures from the real game, with captions
```

Needs Python with `pillow` and `playwright`. Texts and answers are in `store/`.

## Folders

| | |
|---|---|
| `src/core` | the simulation: no screen, seeded, tested |
| `src/art`, `src/audio` | drawing and sound, all made by code |
| `src/content` | texts and tables |
| `src/app` | loop, touch, screens, saves |
| `src/contract.ts` | the types between them |
| `ios`, `android` | the two shells |
| `store` | listings, answers for the forms, picture plan |
| `tools` | checks, icons, store pictures |
| `docs` | brief, story, [privacy](docs/PRIVACY.md), release |

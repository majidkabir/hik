# Hik

<img src="store/app-store/en/iphone-6.3-3-hats.png" width="230" alt="Hik on a bin, with four traffic cones on his head"> <img src="store/app-store/en/iphone-6.3-4-moon.png" width="230" alt="The moon came down to have a look at him"> <img src="store/app-store/en/iphone-6.3-5-preben.png" width="230" alt="Hik lands in Preben's hammock">

**[Play it in the browser](https://claude.ai/artifact/5axK2yhwkoyweiahQ86vsx)** · **[Android: hik.apk](https://github.com/majidkabir/hik/releases/latest/download/hik.apk)** · iPhone: [TestFlight](https://testflight.apple.com/join/78F8E6Tv) (opens when Apple has checked the build), later the App Store

English, Danish and Persian. No ads, no account, nothing collected.

A drunk doodle tries to walk home and keeps missing his own front door. One thumb, no end, no internet. TypeScript and canvas, one web build, wrapped by Capacitor for iPhone and Android.

What it is and why: [docs/PRODUCT.md](docs/PRODUCT.md). Rules and texts: [docs/STORY.md](docs/STORY.md).

## Run

Node 24.

```sh
npm ci
npm run dev      # the game in a browser
npm test
npm run test:long # two hundred streets, walked on the real game; some minutes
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

Everything that only exists in the app (vibration, the back button, a safe copy of the save) is in `src/app/phone.ts`.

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
| `store` | listings, answers for the forms, picture plan, public pages |
| `tools` | checks, icons, store pictures |
| `docs` | brief, story, [privacy](docs/PRIVACY.md), release |

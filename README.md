# Hik

<img src="store/app-store/en/iphone-6.9-01.png" width="230" alt="A huge H. Hik holds his breath in it"> <img src="store/app-store/en/iphone-6.9-02.png" width="230" alt="A huge I comes out of his mouth"> <img src="store/app-store/en/iphone-6.9-03.png" width="230" alt="A huge K. He has flown into it, and only his hat got home">

**[Play it in the browser](https://majidkabir.github.io/hik/play/)** · **[Android: hik.apk](https://github.com/majidkabir/hik/releases/latest/download/hik.apk)** · iPhone: [TestFlight](https://testflight.apple.com/join/78F8E6Tv) (opens when Apple has checked the build), later the App Store

English, Danish and Persian. No ads, no account, nothing collected.

A drunk doodle tries to walk home and keeps missing his own front door. One thumb, no end. It plays without internet; only tonight's street, which is the same for everybody, needs it. TypeScript and canvas, one web build, wrapped by Capacitor for iPhone and Android.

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

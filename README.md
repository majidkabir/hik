<p align="center"><a href="https://majidkabir.github.io/hik/"><img src="docs/hik.webp" width="720" alt="The letters H I K stand in the street. Hik holds his breath, hiccups, and is thrown over them"></a></p>

# Hik

He is nearly home. He has the hiccups. Hold your thumb down and he holds it in; let go, and it throws him over whatever is in the way. There is no end: he always misses his own front door.

**[Play in the browser](https://majidkabir.github.io/hik/play/)** · **[Android (APK)](https://github.com/majidkabir/hik/releases/latest/download/hik.apk)** · **[iPhone and Apple Watch (TestFlight)](https://testflight.apple.com/join/78F8E6Tv)** · [More about him](https://majidkabir.github.io/hik/)

<img src="store/site/street/sofa.webp" width="32%" alt="He sits on a sofa that two movers are carrying"> <img src="store/site/street/scaffold.webp" width="32%" alt="He walks under a scaffold"> <img src="store/site/street/kite.webp" width="32%" alt="He jumps over the string of a kite">

Free, for adults (18+), in English, Danish and Persian. No ads, no account, no tracking. It works offline, except for tonight's street: one street a day, the same for everybody, with a scoreboard. [What that sends](docs/PRIVACY.md).

## How he is made

- **No game engine.** TypeScript and a canvas, under 3 MB. Capacitor wraps the same build for iPhone and Android.
- **The same game on a watch.** An Apple Watch has no browser, so it brings a small JavaScript engine and a canvas and a sound card of its own, in C. [How that works](watch/README.md).
- **Drawn and played by code.** The street, the people, the music and the hiccups are functions in `src/art` and `src/audio`.
- **The same street everywhere.** The rules in `src/core` know no screen and no clock, only a seed and your touches, so a walk can be repeated exactly.
- **That is also how the scoreboard is kept honest.** The phone never sends a score. It sends the touches, and the server walks the walk again with the same rules.

## Run it

Node 24.

```sh
npm ci
npm run dev        # the game in a browser
npm test
npm run test:long  # hundreds of streets on the real rules; some minutes
npm run build      # into dist/
```

`npm run app` puts the web build into `ios/` and `android/`. Building the apps, versions and stores: [docs/RELEASE.md](docs/RELEASE.md).

## Find your way

| | |
|---|---|
| `src/core` | the rules: seeded, tested, no screen |
| `src/art`, `src/audio` | drawing and sound |
| `src/content` | every text, in three languages |
| `src/app` | loop, touch, screens, saves |
| `server` | the scoreboard, a Cloudflare Worker: [how it works](server/README.md) |
| `tools`, `store` | checks, store pictures, the web page |
| `docs` | [what it is and why](docs/PRODUCT.md), [the story](docs/STORY.md), [what makes it fun](docs/FUN.md), [drawing](docs/ART.md), [sound](docs/SOUND.md) |

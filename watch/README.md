# Hik on the Apple Watch (being tried out)

The same rules and the same drawings as everywhere else. A watch has no browser, so the app brings a small JavaScript engine ([quickjs-ng](https://github.com/quickjs-ng/quickjs), MIT) and a canvas of its own.

- `src/` the watch's part of the game, and the bit of a browser that the drawing expects
- `native/` the canvas on Core Graphics (Cairo on Linux, for the tests) and the engine around the game
- `app/` the app itself: one screen, one finger, taps on the wrist
- `xcode/` adds the app to the Xcode project on the build machine; the iPhone's project stays as it is
- `test/` walks on Linux: `watch/native/quickjs.sh && watch/test/build.sh && /tmp/hik-watch/run /tmp/hik-watch/hik.js 600 30 77 /tmp/hik-watch/%d.png 200`

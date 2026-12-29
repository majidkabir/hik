# Release: what is left for you

Done: app id, app record, `APPLE_TEAM_ID`, the public pages ([help](https://majidkabir.github.io/hik/), [privacy](https://majidkabir.github.io/hik/privacy.html)), and in App Store Connect the texts, category, age 18+, price and privacy.

Everything not on this page (building, pictures, starting the workflows, pasting changed texts) is done for you.

# Now: Hik on your iPhone

## 1. Three secrets

GitHub does not show old secrets, so take them from the source.

Open https://github.com/majidkabir/hik/settings/secrets/actions → **New repository secret**. Three times:

| Secret | Where |
|---|---|
| `ASC_ISSUER_ID` | App Store Connect → **Users and Access** → **Integrations** → above the table |
| `ASC_KEY_ID` | The same page, in the table, next to the key you already use |
| `ASC_KEY_P8` | The file `AuthKey_<Key ID>.p8` on your Mac. In Terminal: `base64 -i ~/Downloads/AuthKey_<Key ID>.p8 \| pbcopy` |

Not in Downloads? `find ~ -name 'AuthKey_*.p8' 2>/dev/null`

If the file is gone: **+** on that page → Name `Hik`, Access **Admin** → **Generate** → **Download** (only possible once), and use the new Key ID.

## 2. Install it

After the TestFlight workflow is green, wait 5 to 20 minutes.

1. App Store Connect → **Hik** → **TestFlight** → **Internal Testing** → **+** → name `Me`, tick **Enable automatic distribution** → **Create** → add yourself. First time only.
2. On the iPhone: the TestFlight app → **Hik** → **Install**.

A run takes 10 to 15 Mac minutes, after about 5 cheap minutes of tests. While the repository is private that is at most about 1 USD. ([Price list](https://docs.github.com/en/enterprise-cloud@latest/billing/reference/actions-runner-pricing))

### If the run is red

| Red step or error | Do |
|---|---|
| Missing repository secret … | Step 1 |
| `npm test` or `npm run build` | Not you. It is the code |
| ASC_KEY_P8 is not the base64 … | Run the `base64` line again, paste again |
| No profiles … / certificate errors | The key must have **Admin** access |
| Too many certificates | Run again with "First revoke old development certificates …" ticked |
| Agreements missing | App Store Connect → **Business** → accept |

# The App Store

1.0.0 (2) was submitted on 24 December 2026, 18+, free, and goes public by itself when Apple approves it.

Public TestFlight link: https://testflight.apple.com/join/78F8E6Tv (group Friends). After a new TestFlight build, run **TestFlight link**.

Next version: raise `version` in `package.json`; run **iPhone look** (pictures on the branch `iphone-pictures`), **TestFlight** and **Android**; make the version in App Store Connect; then **Store page** sends texts, pictures and film and picks the newest build. Submitting is done in App Store Connect.

# Android

Not on Google Play (Majid's decision, 24 December 2026). It is an APK, made by GitHub: Actions → Android → Run workflow. It starts the game on an emulator first, and only if that works it becomes a release.

On the phone: https://github.com/majidkabir/hik/releases/latest/download/hik.apk → allow the browser to install apps when it asks. A new version installs over the old one and the fridge stays.

# If it should go to Google Play after all

1. A developer account: https://play.google.com/console. A personal one costs a fee once, and Google must first see 12 testers for 14 days before the game can be public. Say when you have it, and as which type.
2. The signing key, once. In Terminal, in your home folder. It asks for a password and your name; the rest may stay empty.
   ```sh
   keytool -genkeypair -v -keystore hik-upload.jks -alias hik -keyalg RSA -keysize 4096 -validity 10000
   base64 -i hik-upload.jks | pbcopy
   ```
3. Four secrets, on the same page as above:

   | Secret | Value |
   |---|---|
   | `ANDROID_KEYSTORE_B64` | paste |
   | `ANDROID_KEY_ALIAS` | `hik` |
   | `ANDROID_KEYSTORE_PASSWORD` | the password you chose |
   | `ANDROID_KEY_PASSWORD` | the same password |

Keep `hik-upload.jks` and the password in your password manager, never in the repository. It is only the upload key; Google holds the real one. If you lose it: Play Console → **App integrity** → **Request upload key reset**.

# The public page

https://majidkabir.github.io/hik/ is `store/site/` and, in `play/`, the browser version of the newest release (a normal build with plain file names). Both are copied to the repository `majidkabir.github.io`, folder `hik/`.

# How a build is made

The version is the one in `package.json`, for all three. The build number is the workflow run.

| Workflow | Starts | Gives |
|---|---|---|
| CI | every push | tests, build, size |
| Android | by hand, or a tag like `v1.0.0` | the APK on the releases page; a signed bundle if the `ANDROID_…` secrets exist |
| TestFlight | by hand | a build on the iPhone |
| Scoreboard server | a push to `main` that changes the server, the rules or the texts | the server, live |

By hand: `npm run app` (web build, then into `ios/` and `android/`), then `npx cap open ios` or `npx cap open android`. Everything that only exists in the app (vibration, the back button, a safe copy of the save) is in `src/app/phone.ts`.

Pictures: `npm run icons` (all icons and launch pictures, from `store/icon-source.png`) and `npm run shots` (store pictures from the real game, with captions). Both need Python with `pillow` and `playwright`. The web page is `store/site`; its script is built by `node tools/site-build.mjs`.

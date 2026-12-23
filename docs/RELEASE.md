# Release: the steps only you can do

**Part 1** gets Hik onto your own iPhone. About 15 minutes, once; after that only step 5. **Part 2** is the App Store and Google Play. That comes later.

# Part 1: your iPhone

## 1. Register the app id

1. Open https://developer.apple.com/account/resources/identifiers/list
2. Blue **+** → **App IDs** → **Continue** → **App** → **Continue**.
3. Description: `Hik`. Bundle ID: **Explicit**, `com.majidkabir.hik`. Tick no capabilities.
4. **Continue** → **Register**.

## 2. Create the app record

1. Open https://appstoreconnect.apple.com/apps → blue **+** → **New App**.
2. Platforms **iOS**. Name `Hik` (if it is taken: `Hik: Nearly Home`). Primary language **English (U.S.)**.
3. Bundle ID: pick `Hik - com.majidkabir.hik`. SKU: `hik`. User access: **Full Access**.
4. **Create**.

If the bundle ID is not in the list, wait a few minutes and reload.

## 3. Find the four values

The same four as for Aula+ and Safar-e Shahnameh. GitHub does not show old secrets, so take them from the source:

| Secret | Where |
|---|---|
| `APPLE_TEAM_ID` | https://developer.apple.com/account → **Membership details** → Team ID |
| `ASC_ISSUER_ID` | App Store Connect → **Users and Access** → **Integrations** → above the table |
| `ASC_KEY_ID` | The same page, in the table, next to the key you already use |
| `ASC_KEY_P8` | The file `AuthKey_<Key ID>.p8` on your Mac. In Terminal: `base64 -i ~/Downloads/AuthKey_<Key ID>.p8 \| pbcopy` |

Not in Downloads? Find it with `find ~ -name 'AuthKey_*.p8' 2>/dev/null`

If the .p8 file is gone: **+** on that page → Name `Hik`, Access **Admin** → **Generate** → **Download** (only possible once), and use the new Key ID.

## 4. Add them to GitHub

1. Open https://github.com/majidkabir/hik/settings/secrets/actions (if the repository has another name, change `hik`).
2. **New repository secret** → name and value from the table → **Add secret**. Four times.

## 5. Run the workflow

1. Repository → **Actions** → **TestFlight** (left) → **Run workflow** → **Run workflow**.
2. When it is green, wait 5 to 20 minutes. Then App Store Connect → **Hik** → **TestFlight**.
3. First time only: **Internal Testing** → **+** → name `Me`, tick **Enable automatic distribution** → **Create** → add yourself as tester.
4. On the iPhone: the TestFlight app → **Hik** → **Install**.

A run takes 10 to 15 Mac minutes. While the repository is private that is at most about 1 USD, or it comes out of your included minutes. ([Price list](https://docs.github.com/en/enterprise-cloud@latest/billing/reference/actions-runner-pricing))

### If the run is red

| Red step or error | Do |
|---|---|
| Missing repository secret … | Step 4 |
| `npm test` or `npm run build` | Not you. It is the code |
| ASC_KEY_P8 is not the base64 … | Run the `base64` line again, paste again |
| No profiles … / certificate errors | The key must have **Admin** access (step 3) |
| Too many certificates | Run again with "First revoke old development certificates …" ticked |
| No suitable application records | Step 2 is missing, or it has another bundle ID |
| Agreements missing | App Store Connect → **Business** → accept |

# Part 2: the stores

The texts, answers and pictures are in `store/`. These are the things that need you.

## A. Public pages (both stores)

`store/site/` holds a support page and the privacy policy. They must be at a public address before you can submit. Say yes to publishing them and where; put the two addresses into `store/listing.*.md`.

## B. App Store

1. App Store Connect → **Hik** → **App Information**: category, and **Age Rating** → answers from `store/answers.md` (it ends at 18+).
2. **App Privacy** → policy address → **Get Started** → **No, we do not collect data** → **Publish**.
3. **Pricing and Availability** → 0 → all countries.
4. **1.0 Prepare for Submission**: texts from `store/listing.en.md`, pictures from `store/app-store/en`. Then language menu → **Danish** → the same from `da`.
5. **Build** → **+** → the newest from TestFlight.
6. **App Review Information**: your name, phone and e-mail; untick **Sign-in required**; notes from `store/review-notes.md`.
7. **Add for Review** → **Submit**.

## C. Google Play: the signing key, once

In Terminal, in your home folder. It asks for a password and your name; the other questions may stay empty.

```sh
keytool -genkeypair -v -keystore hik-upload.jks -alias hik -keyalg RSA -keysize 4096 -validity 10000
base64 -i hik-upload.jks | pbcopy
```

Add four secrets, as in step 4 of part 1:

| Secret | Value |
|---|---|
| `ANDROID_KEYSTORE_B64` | paste |
| `ANDROID_KEY_ALIAS` | `hik` |
| `ANDROID_KEYSTORE_PASSWORD` | the password you chose |
| `ANDROID_KEY_PASSWORD` | the same password |

Keep `hik-upload.jks` and the password in your password manager, never in the repository. This is only the upload key; Google holds the real one. If you lose it, Play Console → **App integrity** → **Request upload key reset**, and wait a few days.

## D. Google Play: the app

1. https://play.google.com/console → **Create app** → `Hik`, English, Game, Free.
2. GitHub → **Actions** → **Android** → **Run workflow**. Download `hik-play-…` from the run.
3. **Test and release** → **Testing** → **Internal testing** → **Create new release** → accept Play App Signing → upload the `.aab`.
4. **App content** and **Store listing** → from `store/answers.md`, `store/listing.*.md` and `store/google-play`.
5. If the account is personal and newer than 13 November 2023: a closed test with 12 people for 14 days, then **Apply for production**.
6. **Production** → **Create new release**.

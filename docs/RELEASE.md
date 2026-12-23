# Hik on your iPhone: the steps only you can do

About 15 minutes, once. After that, only step 5.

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

If the .p8 file is gone: **+** on that page → Name `Hik`, Access **Admin** → **Generate** → **Download** (only possible once), and use the new Key ID.

## 4. Add them to GitHub

1. Open https://github.com/majidkabir/hik/settings/secrets/actions (if the repository has another name, change `hik`).
2. **New repository secret** → name and value from the table → **Add secret**. Four times.

## 5. Run the workflow

1. Repository → **Actions** → **TestFlight** (left) → **Run workflow** → **Run workflow**.
2. When it is green, wait 5 to 20 minutes. Then App Store Connect → **Hik** → **TestFlight**.
3. First time only: **Internal Testing** → **+** → name `Me` → add yourself.
4. On the iPhone: the TestFlight app → **Hik** → **Install**.

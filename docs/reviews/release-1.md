# Review 1: release and store

Reviewed 23 December 2026: commit `4d51959`. (Three files in `src/core` were being changed by somebody else while I read; I tested the commit.)

**Verdict: not ready. 10 must fix, 16 should fix.** The iOS project itself is right. The first TestFlight run would still fail, because the tests are red. The game does not use the phone parts yet, and the store pictures are the weakest part of the listing.

| Aspect | Score | |
|---|---|---|
| iOS project (path, scheme, signing, packages, icon, privacy manifest) | 9 | Differs from Capacitor's own template only where it should |
| TestFlight workflow | 5 | Stops in the `check` job; can revoke the wrong certificates |
| Phone parts used by the game (vibration, back, save) | 3 | Described in README, not in `src/` |
| Android project | 8 | 9 when back and backup work |
| Secrets | 6 | |
| Mac minutes | 8 | |
| App size | 10 | Web build 277 kB of 3 MB |
| English texts | 8 | |
| Danish texts | 7 | |
| Honesty of the claims | 7 | |
| Age rating | 8 | Right answer; wrong advice on how to get 13+ |
| Risk of rejection | 6 | |
| Icon | 7 | Still the placeholder, hand cut off |
| Store pictures | 5 | |
| RELEASE.md | 7 | |

**How I checked.** Ran the tests, build and `cap sync` on clean copies (Node 24 for the sync and for a second run of the street tests), compared both shells with the templates inside `@capacitor/cli`, compared the workflow with the two working ones, and rendered all 38 store pictures. **Not checked:** no Xcode and no Android SDK here, so neither app was compiled. My web searches gave only titles and links, not page text, and I was told not to open pages. Everything about store rules marked (memory) is from what I know and should be read once on the page before submitting.

## Would the first TestFlight run succeed?

| Part | |
|---|---|
| Tests in `check` | **No.** See 1 |
| Project path, scheme `App`, shared scheme in git | Yes |
| Capacitor's Swift packages | Yes. All local, nothing downloaded. A clean `cap sync ios` on Node 24 writes the same `Package.swift` and creates `public`, `config.xml` and `capacitor.config.json`, which are not in git |
| `npm ci` on the Mac | The lock file holds the Mac builds of the native packages (arm64) |
| Signing, export options, build number | Same as Aula+ and Safar, plus `MARKETING_VERSION`. Correct |
| Icon | 1024 × 1024, RGB, no alpha |
| Privacy manifest | In the target's Resources. Correct for `@capacitor/preferences` |
| Encryption question | Answered in Info.plist |

## Must fix

**1. The tests fail, so TestFlight never reaches the Mac.** On the commit, 3 of 165 fail:
- `street.test.ts:114`, bedsheet: 1 where more than 1 is expected
- `walk.test.ts:36`, first run: 1 free mistake where 2 are expected
- `street.test.ts:16`, two hundred streets: 129 s against a limit of 60 s. With this file run alone it passed (whole file 76 s), so it depends on the machine.

The developer must decide whether rule or test is right for the first two. For the third, in `vite.config.ts` replace `testTimeout: 60_000` with `testTimeout: 240_000`.

**2. A network error can revoke your own development certificates.** `asc_certs.py list > certs-before.txt` creates an empty file even when the script fails. The step "Revoke certificates this run created" runs `always()`, finds the empty list, and revokes every development certificate on the account, also the one on the owner's Mac. I reproduced the empty file. Replace the `list` line with:

```sh
python3 .github/scripts/asc_certs.py list > "$RUNNER_TEMP/certs.tmp"
mv "$RUNNER_TEMP/certs.tmp" "$RUNNER_TEMP/certs-before.txt"
```

Aula+ and Safar have the same fault. Tell the owner.

**3. Every npm package can read the Admin key.** `ASC_KEY_P8` is set for the whole job, so `npm ci`, the tests and the build see it. The two working workflows run no npm, so this is new here. In both jobs, remove `ASC_KEY_P8` from the job's `env:`. Put it only on "Check secrets" and "Write API key":

```yaml
        env:
          ASC_KEY_P8: ${{ secrets.ASC_KEY_P8 }}
```

In `android.yml`, replace the four `ANDROID_…` lines in the job's `env:` with `HAS_KEYSTORE: ${{ secrets.ANDROID_KEYSTORE_B64 != '' }}`, move the four to the step "Signed bundle for Google Play", and change both `if:` lines to `if: env.HAS_KEYSTORE == 'true'`.

**4. No vibration on iPhone.** Nothing in `src/` imports `@capacitor/…`. `haptics.ts` uses `navigator.vibrate`, which iPhones do not have (memory). The Settings switch and the listing both promise it. Replace the `haptics` object and `buzz` with:

```ts
import { Haptics as Phone, ImpactStyle } from '@capacitor/haptics';
export const haptics: Haptics = {
  tick: () => { void Phone.impact({ style: ImpactStyle.Light }).catch(() => {}); },
  thump: () => { void Phone.impact({ style: ImpactStyle.Heavy }).catch(() => {}); },
};
```

**5. Android's back button does nothing.** Capacitor's App plugin takes the press, finds no listener and no page to go back to, and stops. README's version is not enough either: back in Settings would leave the app. In `screens.ts` add `back(): boolean;` to `Screens`, and to the returned object:

```ts
back() { if (!current || current === 'pause') return false; back(); return true; },
```

In `main.ts`:

```ts
import { App } from '@capacitor/app';
void App.addListener('backButton', () => {
  if (screens.back()) return;
  if (screens.open || game.over) void App.minimizeApp(); else stop();
});
```

**6. The save is only in `localStorage`.** README itself says phones may clear it. Android's backup rules include only `CapacitorStorage.xml`, which is never written, so nothing is backed up. That makes the backup line in PRIVACY.md wrong on Android. Wire `Preferences` as README describes: copy back before `load()`, write in `keep()`.

**7. No privacy policy where the stores want it.** Both want a public address; `answers.md` says so and gives none. Apple also wants it easy to reach inside the app, guideline 5.1.1(i) (memory).
- Publish `docs/PRIVACY.md` at a public address. Write that address, and a support address, into both listings.
- Add a row to Settings, `privacy: ['Privacy', 'Privatliv']`, opening a page with: "Hik collects nothing about you. Your records stay on this phone." / "Hik indsamler ingenting om dig. Dine rekorder bliver på telefonen." and the address as plain text. The app then still has no links.

**8. The notes for App Review say something the reviewer can see is untrue.** "There is nothing to drink, collect or buy": he picks up a glass of water, and the fridge collects 41 notes. A false line about drink is the worst one to have. Replace the four lines from "Nobody drinks" to "What helps him" with:

```
- Nobody drinks alcohol in the game. He carries a mug that is never lifted to his mouth.
- Alcohol is not a goal, a reward, a power-up or a currency, and nothing is for sale.
- Being drunk only makes things harder: the street slopes and doubles, and he misses home.
- What helps him is a glass of water, a sandwich, and a fright that cures his hiccups.
```

And the settings line, because the drawing is only at the top after a fall:

```
To switch: tap pause at the top, then Settings, then Language.
```

**9. The description contradicts the game in two places, in both languages.**
"Every time … over the roof": four of the twelve visits go under, through or round. It also hides the best thing about the game.

- EN: "Every time the key is nearly in, he hiccups. He goes over the roof, or under the house, or in at the front and out at the back. There are twelve ways to miss a front door. Then you are told how close he was. 11 cm is good."
- DA: "Hver gang nøglen næsten er i, hikker han. Så ryger han over taget, ind under huset eller ind ad fordøren og ud på den anden side. Man kan gå forbi sin egen dør på tolv måder. Bagefter får du at vide, hvor tæt han var på. 11 cm er flot."

"Nobody drinks … A glass of water does":

- EN: "Hik is a grown-up who has had a few too many. Nobody drinks alcohol in the game, and being drunk doesn't help him with anything. A glass of water does."
- DA: "Hik er en voksen mand, der har fået en tår over tørsten. Ingen drikker alkohol i spillet, og det hjælper ham ikke at være fuld. Det gør et glas vand."

**10. The pictures would not stop me.** The world would: the upside-down town, the house on a shoe, the giant cone. But:
- **Hik is tiny.** About a seventh of the width in picture 1, and a pink dot in search results. The person the game is about cannot be seen.
- **Picture 1 is the weakest.** Small Hik, a bin, and an x and o on top of each other that look like a "no" sign. It does not show holding.
- **Picture 5 loses its joke.** BIN is unreadable at phone size, SKRALD even more so.
- **Picture 2 has a cut-off note** at the right edge in the 1206 and Google sizes ("You / me."). The code removes cut-off street texts, but not this one.
- **Picture 6 in Danish:** "mig." wraps onto its own line and collides with "18 m for langt".

Do this:

| New order | Scene | Change |
|---|---|---|
| 1 | home | No note. Hik at least a quarter of the width |
| 2 | hold | Hik at least a third of the width, red, cheeks full; o at least 1 m from x |
| 3 | hat | Keep the framing. It is the best picture |
| 4 | preben | Closer |
| 5 | excuse | Use an excuse that fits one line in both languages: `fall.bin.2` |
| 6 | margin | Close enough to read BIN and SKRALD at 115 px wide, or use a hanging word |

Closer means a smaller `streetW` and a matching `camX`, as the banner scene already does. Take them again after the camera change now under way. Test: shrink to 115 px wide. If you cannot see who the game is about, it is not done.

## Should fix

**11. Age: keep Frequent, 18+, but correct the reasoning.** It is honest. He is drunk from first second to last; "infrequent" would be false. The consequence: people with an age limit on the phone cannot find it, and some countries ask for proof of age for 18+ (memory). I could not confirm the quoted words "drunken behavior" or the 13+/18+ split; they match what I remember. Read [Apple's table](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/) once.
But "the mug only now and then" would not give 13+: he would still be drunk all the time. Replace "The honest way to 13+ …" with:
"The only honest way to 13+ is a Hik who is not drunk, only hiccuping. That is another game. We keep 18+."

**12. Rejection risk.**
- **1.4.3 (encouraging drinking): low to medium.** The game itself is well defended. The listing invites the question: `drunk` as a search word, and a foaming beer in all six pictures.
- **2.3.8 (pictures must suit everybody, whatever the rating): medium** (memory). `store-icon.py` knows this ("No mug: the icon is seen by everybody"); the pictures forgot it. Suggestion for the product owner: one flat dark liquid and no foam, in the whole game. The level still shows the slope, and the pictures stay true to the game.
- **4.2 (a wrapped web page): low once 4 to 6 are done**, medium today. Add to the review notes: "The whole game is inside the app and runs without a connection. It uses the phone's haptics and storage."
- **4.7 (mini-apps): does not apply.** Nothing is loaded from outside.

**13. Search words.** `drunk` out (see 12). `offline` and `uden net` are the same thing, but people type both.
- EN (100): `hiccup,endless,runner,one thumb,doodle,funny,offline,cartoon,jump,arcade,silly,hand drawn,walk,house`
- DA (99): `hikke,sjov,endeløst,løbespil,tegning,uden net,offline,hop,humor,hus,tommelfinger,fortov,dansk,komik`

**14. The promotional text gives away the plot.** STORY.md section 1: the shoe is the plot, "Never mention it in text."
- EN (104): `Hik lives at number 7. His house got worried and went out to look for him. They keep missing each other.`
- DA (108): `Hik bor i nummer 7. Huset blev bekymret og gik ud for at lede efter ham. De går hele tiden fejl af hinanden.`

**15. If the name is taken, the listing says the same thing twice:** "Hik: Nearly Home" with "Nearly home. Again." under it. Add below the spare name: "Then the subtitle is `He has the hiccups.`" / "Så er undertitlen `Han har hikke.`"

**16. Danish, line by line.** The rest is natural and dry in the right way.

| Now | Instead | Why |
|---|---|---|
| Det tager fire sekunder, hvis man kan stå stille, og han har hikke. | Det tager fire sekunder, hvis man kan stå stille. Det kan han ikke. Han har hikke. | Reads as if hiccups were a condition too |
| holder han hikken inde. Slip, så kommer den ud | holder han hikket inde. Slip, så kommer det ud | The game says "hikket" for the single one. Also "kommer det af sig selv" |
| Vejen er skæv, dobbelt og gentager sig selv. | Vejen hælder, står dobbelt og gentager sig selv. | Adjectives and a verb in one list |
| Et sted gad tegneren ikke mere og har bare skrevet SKRALD. | Et sted gad tegneren ikke mere og skrev bare SKRALD. | Tense |

"Han har hikke. Du holder den inde." on picture 1 is right as it is.
English: no language faults. All limits are kept in both languages.

**17. The icon is still the placeholder.** `store/icon-source.png` does not exist. The waving hand is cut off at the left edge and looks like a mistake. Draw the final one with the hand inside, or without the arm. Add dark and tinted versions for iPhone.

**18. The two violence answers disagree:** Apple "Infrequent", Google "No". Nobody attacks anybody. Use **None** for Apple.

**19. Google, "Is using it shown?"** He is visibly drunk the whole time. Replace the note with: "The mug is never lifted to the mouth. If the form counts being drunk as use, answer Yes."

**20. Google Play may need two weeks and 12 testers.** [Google has a testing rule for newer personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465). Nothing in the repository mentions it. Add to `answers.md`: "A personal account made after 13 November 2023 needs 12 testers for 14 days before the first release. Check the account's age first." (Date from memory.)

**21. RELEASE.md: he would have to ask in four places.**
- *The key file is not in Downloads.* Add: "Find it with `find ~ -name 'AuthKey_*.p8' 2>/dev/null`".
- *The run is red.* Add this table, mostly from his own Aula+ guide:

| Red step or error | Do |
|---|---|
| Missing repository secret … | Step 4 |
| `npm test` | Not you. Ask the developer |
| ASC_KEY_P8 is not the base64 … | Run the `base64` line again, paste again |
| No profiles … / certificate errors | The key must have **Admin** access |
| No suitable application records | Step 2, or another bundle ID there |
| Agreements missing | App Store Connect → **Business** → accept |

- *The build does not appear for him.* After "add yourself": "and tick **Enable automatic distribution**".
- *What about the store?* Say at the top: "This gets Hik onto your own iPhone. The App Store and Google Play come later." Then write that second guide: pictures, addresses, age form, review notes.

**22. Google Play signing is never explained.** The four `ANDROID_…` secrets are only named. The guide needs the `keytool` line, where to keep the file, and that a lost key means asking Google for a reset.

**23. The Android emulator test takes a picture of back, but does not check it.** That is how fault 5 slipped through.

**24. The emulator action is third party and referenced by a tag** (`@v2`). Pin it to a commit. More important until fault 3 is fixed.

**25. Mac minutes.** The cheap `check` job first is better than the two older workflows. Aula+'s guide says 10 to 15 minutes a run. In a private repository a Mac minute uses about ten of the free minutes, or costs roughly 0.06 USD; in a public one it is free (memory; [GitHub's price list](https://docs.github.com/en/enterprise-cloud@latest/billing/reference/actions-runner-pricing)). So under 1 USD a run. Put that in RELEASE.md instead of only "Mac minutes cost money".

**26. `pictures.md` says the 1206 size is "the one Apple requires".** Not confirmed. Both sizes are made, so nothing is at stake. Say "Upload both".

## Checked and fine

- Target SDK 37. Google asks for 36 since 31 August 2026 ([rule](https://developer.android.com/google/play/requirements/target-sdk)).
- Android asks only for vibration. INTERNET is removed, and CI proves it on the finished APK.
- Adaptive icon with a one-colour layer; no old icons needed from Android 8.
- Upright on tablets: `appCategory="game"` is the right way.
- Leaving the app pauses it, on both phones.
- Silent switch, system edge gestures, splash without a white flash.
- PRIVACY.md is clear and good in both languages, once 6 is done.
- Subtitle, short description and "He is not home yet.": leave them alone. They are the best lines in the listing.

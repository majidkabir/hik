# Privacy, inside the app

> **24 December 2026:** nothing to paste. New: `privacyUrl`.

Apple wants the privacy text within easy reach in the app. A row in Settings, at the bottom, opens a page with this text.

| Key | English | Danish |
|---|---|---|
| `privacy` | Privacy | Privatliv |
| `privacyText` | Hik collects nothing about you. Your records stay on this phone. | Hik indsamler ingenting om dig. Dine rekorder bliver på telefonen. |

Under it, as plain text and not as a link, the address of the privacy page, the same in both languages. The page is published, so the line can go in now; it is not in the app yet (`src/app/screens.ts`, `privacy`).

| Key | Both |
|---|---|
| `privacyUrl` | majidkabir.github.io/hik/privacy.html |

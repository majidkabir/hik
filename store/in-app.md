# Privacy, inside the app

> **24 December 2026:** nothing to paste. New: `privacyUrl`.

Apple wants the privacy text within easy reach in the app. A row in Settings, at the bottom, opens a page with this text.

| Key | English | Danish | Persian |
|---|---|---|---|
| `privacy` | Privacy | Privatliv | حریم خصوصی |
| `privacyText` | Hik collects nothing about you. Your records stay on this phone. | Hik indsamler ingenting om dig. Dine rekorder bliver på telefonen. | هیک هیچ اطلاعاتی ازت جمع نمی‌کنه. رکوردهات توی همین گوشی می‌مونه. |

Under it, as plain text and not as a link, the address of the privacy page, the same in all languages. It is in the app (`src/app/screens.ts`).

| Key | All |
|---|---|
| `privacyUrl` | majidkabir.github.io/hik/privacy.html |

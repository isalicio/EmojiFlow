# Chrome Web Store — EmojiFlow 1.1.3

## English listing
**Name:** EmojiFlow

**Short description (manifest):** Turn custom text shortcuts into emojis, with optional autocomplete. Free, open source and local.

**Long description:**

EmojiFlow turns the shortcuts you type into emojis, without opening an emoji picker. Type :crying: to insert 😭 instantly or start typing :cr and press Tab to accept an autocomplete suggestion.

Make EmojiFlow yours:
- 82 built-in shortcuts, all editable.
- Create, rename, delete, activate or deactivate individual shortcuts.
- Optional autocomplete as you type. Tab accepts the suggestion, Esc dismisses it, and ↑/↓ lets you choose between matches.
- Ten interface languages: English, Spanish, Catalan, French, German, Italian, Brazilian Portuguese, Dutch, Japanese and Simplified Chinese.
- Toggle the entire extension on or off, or pause it on individual websites from the toolbar icon.

EmojiFlow is free and open source under the MIT license. It runs locally and does not transmit what you type, display advertising or require an account.

Works with standard editable inputs, textareas and many rich-text editors on HTTP and HTTPS websites. Chrome internal pages, password fields and some complex web editors are not supported.

## Ficha en español
**Nombre:** EmojiFlow

**Descripción breve:** Convierte atajos de texto en emojis con autocompletado opcional. Gratis, local y de código abierto.

**Descripción larga:**

EmojiFlow transforma tus atajos de texto en emojis sin tener que abrir un selector. Escribe :crying: para insertar 😭 o empieza a escribir :cr y pulsa Tab para aceptar una sugerencia.

Personaliza EmojiFlow a tu manera:
- 82 atajos iniciales, todos editables.
- Crea, renombra, elimina, activa o desactiva atajos individuales.
- Autocompletado opcional mientras escribes. Tab acepta una sugerencia, Esc la descarta y ↑/↓ permite navegar entre coincidencias.
- Diez idiomas de interfaz: inglés, español, catalán, francés, alemán, italiano, portugués de Brasil, neerlandés, japonés y chino simplificado.
- Activa o desactiva la extensión completa o excluye sitios concretos desde el icono.

EmojiFlow es gratis y de código abierto bajo licencia MIT. Funciona localmente y no transmite lo que escribes, no muestra publicidad ni requiere una cuenta.

Compatible con campos de texto estándar y muchos editores de texto enriquecido en webs HTTP y HTTPS. No admite páginas internas de Chrome, campos de contraseña ni determinados editores complejos.

## Links and assets
- Website: https://emojiflow.wod.workers.dev/
- Privacy policy: https://emojiflow.wod.workers.dev/privacy.html
- Source: https://emojiflow.wod.workers.dev/assets/EmojiFlow-1.1.3.zip
- Category: Productivity (or the closest available productivity/tools category).
- Pricing: Free.
- Store icon: icon-128.png (128×128).
- Screenshots: capture the installed 1.1.3 settings UI in English (1280×800 or 640×400). Do not use prior previews, which show the replaced icon.
- Support email: publisher must provide a monitored address. Do not invent one.

## Privacy practices — draft answers for publisher review

**Single purpose:** Replace user-configured textual emoji shortcuts with Unicode emoji characters in editable website fields, with optional autocomplete.

**Storage permission:** Necessary to retain a user's enabled shortcuts, custom aliases, language, excluded hostnames and autocomplete settings locally across browser sessions.

**contextMenus:** Adds the pause/resume command to the extension icon’s right-click menu.

**activeTab:** Temporarily identifies the current website when you invoke the toolbar action or context menu, to toggle its local site exclusion. No browsing history is collected.

**HTTP/HTTPS content script access / host permissions:** Necessary to detect a completed emoji shortcut or a partial alias near the caret in editable fields on sites where the user types, and to insert the matching emoji. The content script excludes password and various sensitive inputs, does not store typed content, and makes no network requests.

**Remote code:** No. All code is bundled in the ZIP.

**Data collection:** The extension processes the text adjacent to the cursor transiently on-device. It does not collect, persist, transmit, sell, or use user-entered text for any unrelated purpose. The only persisted data is user-entered shortcut configuration, explicitly excluded hostnames and preferences in chrome.storage.local. Review Google's current definitions and certify the form accurately yourself.

## Publish checklist
1. The eligible publisher registers at https://chrome.google.com/webstore/devconsole/ and accepts the developer agreement and pays the one-time registration fee themselves if required.
2. Upload EmojiFlow-Chrome-Web-Store-1.1.3.zip, with manifest.json at the archive root.
3. Populate listing details, English and Spanish translations, icon and at least one final screenshot.
4. Add website, privacy policy and a monitored support email; complete privacy practices and any account verification required.
5. Confirm the publisher identity and any distribution disclosures, then submit for review.
6. Once approved, add the verified Chrome Web Store link to the public website.

Official guidance:
- https://developer.chrome.com/docs/webstore/register/
- https://developer.chrome.com/docs/webstore/prepare/
- https://developer.chrome.com/docs/webstore/cws-dashboard-listing
- https://developer.chrome.com/docs/webstore/cws-dashboard-privacy
- https://developer.chrome.com/docs/webstore/images
- https://developer.chrome.com/docs/webstore/program-policies/terms

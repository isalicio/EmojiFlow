# EmojiFlow

A free, open-source Chrome extension that transforms text shortcuts into emojis. Type `:crying:` to insert 😭 or type `:cr` and press Tab to accept an autocomplete suggestion.

- 82 editable built-in shortcuts, with per-shortcut activation and custom aliases.
- Optional inline autocomplete; use Tab, Esc and the arrow keys to navigate suggestions.
- English, Spanish, Catalan, French, German, Italian, Portuguese (Brazil), Dutch, Japanese and Simplified Chinese.
- Local settings with no accounts, analytics, remote code or text transmission.
- Manifest V3, dependency-free JavaScript.

## Install from source
1. Download or clone this project and extract it if necessary.
2. Open `chrome://extensions` in Chrome and enable Developer mode.
3. Choose Load unpacked and select the `extension` directory.
4. Reload already-open tabs. Click the extension icon → Configure my shortcuts.

The extension supports standard editable text inputs, textareas and many contenteditable editors. It excludes passwords, sensitive input types and Chrome internal pages. Complex web editors may require compatibility adjustments.

## Development
The source is in `extension/`. No build step is required. Edit the source and click Reload on the Chrome extensions page. Run `node tests/lookup.test.cjs` to test matching and locales.

## Privacy
See [Privacy policy](https://emojiflow.isxlicio.chatgpt.site/privacy.html). Settings remain in the browser's local extension storage. Typed text is processed transiently in the page to detect shortcuts and is not stored or transmitted.

## License
MIT — see LICENSE.

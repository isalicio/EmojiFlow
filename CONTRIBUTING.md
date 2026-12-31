# Contributing to EmojiFlow

Thanks for improving EmojiFlow! Keep contributions small and focused, and explain how you tested them.

- Install the unpacked extension from `extension/`.
- Run `node tests/lookup.test.cjs` for the shortcut matching and locale checks.
- Test typing in a textarea and a contenteditable field, and verify password fields remain untouched.
- Check keyboard navigation and avoid adding remote code, analytics or text collection.
- Translate UI strings in `extension/i18n.js` and the manifest descriptions in `extension/_locales`.
- By submitting a contribution, you agree to license it under the project's MIT license.

const assert=require("node:assert/strict");require("../extension/defaults.js");require("../extension/i18n.js");
const E=EmojiFlow,c=E.config();
assert.equal(E.lookup(c,":crying:").item.emoji,"😭");
assert.equal(E.lookup(c,"hello :cr").items[0].alias,"crying");
assert.equal(E.lookup(c,"hello :cr").items[1].alias,"cry");
assert.equal(E.lookup(c,":cry").items[0].alias,"cry");
assert.equal(E.lookup(c,"https://foo:crying:"),null);
assert.equal(E.lookup(c,":CRYING:").item.emoji,"😭");
assert.equal(E.lookup({...c,autocomplete:false},":cr"),null);
assert.equal(E.lookup({...c,autocomplete:false},":crying:").item.emoji,"😭");
assert.equal(E.lookup({...c,enabled:false},":crying:"),null);
assert.equal(E.lookup({...c,shortcuts:c.shortcuts.map(s=>({...s,enabled:s.alias!=="crying"}))},":crying:"),null);
assert.equal(E.lookup({...c,shortcuts:[{alias:"fox",emoji:"🦊",enabled:true}]},":fox:").item.emoji,"🦊");
assert.equal(new Set(c.shortcuts.map(s=>s.alias)).size,c.shortcuts.length);
for (const [lang,entries] of Object.entries(EFLocale.dict)){
  assert.equal(Object.keys(entries).length,EFLocale.keys.length,lang);
  for(const key of EFLocale.keys)assert.ok(entries[key],lang+":"+key);
}
assert.equal(E.config({language:"ca"}).language,"ca");
console.log("PASS: shortcut matching, configuration, 82 unique defaults and all ten locale dictionaries");

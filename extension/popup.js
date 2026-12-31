(async()=>{
 const $=id=>document.getElementById(id);
 function render(raw){const s=EmojiFlow.config(raw); EFLocale.use(s.language);$("enabled").checked=s.enabled;$("autocomplete").checked=s.autocomplete;$("count").textContent=EFLocale.t("count",{n:s.shortcuts.filter(x=>x.enabled).length,total:s.shortcuts.length});}
 render((await chrome.storage.local.get("emojiFlow")).emojiFlow);
 chrome.storage.onChanged.addListener((c,a)=>{if(a==="local"&&c.emojiFlow)render(c.emojiFlow.newValue);});
 for(const key of ["enabled","autocomplete"]){$(key).onchange=async()=>{const value=$(key).checked;try{const s=EmojiFlow.config((await chrome.storage.local.get("emojiFlow")).emojiFlow);s[key]=value;await chrome.storage.local.set({emojiFlow:s});}catch{$("status").textContent=EFLocale.t("saveError");}};}
 $("settings").onclick=()=>chrome.runtime.openOptionsPage();
})();

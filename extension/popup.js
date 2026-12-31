(async()=>{
 const $=id=>document.getElementById(id);
 let site=null, sites=[];
 try{const [tab]=await chrome.tabs.query({active:true,currentWindow:true});site=EmojiFlow.siteKey(tab?.url);}catch{}
 function renderSite(){
   $("site-name").textContent=site||EFLocale.t("siteUnavailable");
   $("site-toggle").hidden=!site;
   $("site-toggle").textContent=EFLocale.t(sites.includes(site)?"siteEnable":"siteDisable");
 }
 function render(raw){const s=EmojiFlow.config(raw); EFLocale.use(s.language);$("enabled").checked=s.enabled;$("autocomplete").checked=s.autocomplete;$("count").textContent=EFLocale.t("count",{n:s.shortcuts.filter(x=>x.enabled).length,total:s.shortcuts.length});renderSite();}
 const initial=await chrome.storage.local.get(["emojiFlow","emojiFlowDisabledSites"]);sites=EmojiFlow.siteList(initial.emojiFlowDisabledSites);render(initial.emojiFlow);
 chrome.storage.onChanged.addListener((c,a)=>{if(a!=="local")return;if(c.emojiFlowDisabledSites){sites=EmojiFlow.siteList(c.emojiFlowDisabledSites.newValue);renderSite();}if(c.emojiFlow)render(c.emojiFlow.newValue);});
 for(const key of ["enabled","autocomplete"]){$(key).onchange=async()=>{const value=$(key).checked;try{const s=EmojiFlow.config((await chrome.storage.local.get("emojiFlow")).emojiFlow);s[key]=value;await chrome.storage.local.set({emojiFlow:s});}catch{$("status").textContent=EFLocale.t("saveError");}};}
 $("site-toggle").onclick=async()=>{
   $("site-toggle").disabled=true;
   try{const r=await chrome.runtime.sendMessage({type:"emojiFlowSite",site,blocked:!sites.includes(site)});if(!r||r.error)throw Error();sites=r.sites;renderSite();}catch{$("status").textContent=EFLocale.t("saveError");}finally{$("site-toggle").disabled=false;}
 };
 $("settings").onclick=()=>chrome.runtime.openOptionsPage();
})();

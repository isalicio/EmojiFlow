/* EmojiFlow: action context menu and serialized local site-exclusion changes. */
importScripts("defaults.js", "i18n.js");
const E=EmojiFlow, KEY="emojiFlowDisabledSites", MENU="emojiflow-site-toggle";
let queue=Promise.resolve();
function run(task){const next=queue.then(task);queue=next.catch(console.error);return next;}
function menuTitle(language){return EFLocale.dict[EFLocale.resolve(language)].toggleSite;}
async function rebuildMenu(){
  const {emojiFlow}=await chrome.storage.local.get("emojiFlow");
  await chrome.contextMenus.removeAll();
  await new Promise((resolve,reject)=>chrome.contextMenus.create({
    id:MENU,title:menuTitle(emojiFlow?.language),contexts:["action"],
    documentUrlPatterns:["http://*/*","https://*/*"]
  },()=>chrome.runtime.lastError?reject(new Error(chrome.runtime.lastError.message)):resolve()));
}
chrome.runtime.onInstalled.addListener(()=>{run(rebuildMenu);});
chrome.runtime.onStartup.addListener(()=>{run(rebuildMenu);});
chrome.storage.onChanged.addListener((changes,area)=>{
  if(area==="local"&&changes.emojiFlow &&
      changes.emojiFlow.oldValue?.language!==changes.emojiFlow.newValue?.language)run(rebuildMenu);
});
async function changeSite(site,blocked){
  if(!site||site!==E.siteKey("https://"+site))throw new Error("Invalid site");
  const existing=E.siteList((await chrome.storage.local.get(KEY))[KEY]);
  const next=E.setSite(existing,site,blocked===undefined?!existing.includes(site):blocked);
  await chrome.storage.local.set({[KEY]:next});return next;
}
chrome.contextMenus.onClicked.addListener((info,tab)=>{
  if(info.menuItemId!==MENU)return;
  const site=E.siteKey(tab?.url||info.pageUrl);
  if(site)run(()=>changeSite(site));
});
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if(sender.id!==chrome.runtime.id||!sender.url?.startsWith(chrome.runtime.getURL(""))||msg?.type!=="emojiFlowSite")return;
  run(()=>msg.reset===true?chrome.storage.local.set({[KEY]:[]}).then(()=>[]):changeSite(msg.site,msg.blocked===true))
    .then(sites=>reply({sites}),()=>reply({error:true}));
  return true;
});

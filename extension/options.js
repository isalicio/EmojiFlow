(async()=>{
  const E=EmojiFlow, L=EFLocale, t=L.t, $=id=>document.getElementById(id);
  const initial=await chrome.storage.local.get(["emojiFlow","emojiFlowDisabledSites"]);
  let state=E.config(initial.emojiFlow), sites=E.siteList(initial.emojiFlowDisabledSites);
  async function changeSite(site,blocked){
    try{const r=await chrome.runtime.sendMessage({type:"emojiFlowSite",site,blocked});if(!r||r.error)throw Error();sites=E.siteList(r.sites);renderSites();$("status").textContent=t("saved");return true;}
    catch{$("status").textContent=t("saveError");return false;}
  }
  function renderSites(){
    $("site-empty").hidden=sites.length>0;
    $("site-list").replaceChildren();
    for(const site of sites){
      const row=document.createElement("div");row.className="site-row";
      const label=document.createElement("span");label.textContent=site;
      const button=document.createElement("button");button.className="secondary";button.textContent=t("siteEnable");
      button.onclick=()=>changeSite(site,false);row.append(label,button);$("site-list").append(row);
    }
  }
  chrome.storage.onChanged.addListener((changes,area)=>{if(area==="local"&&changes.emojiFlowDisabledSites){sites=E.siteList(changes.emojiFlowDisabledSites.newValue);renderSites();}});
  $("site-form").onsubmit=async e=>{
    e.preventDefault();const raw=$("site-input").value.trim();
    const site=E.siteKey(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)?raw:"https://"+raw);
    if(!site||/\s/.test(raw)){ $("status").textContent=t("siteInvalid");return;}
    if(await changeSite(site,true))$("site-input").value="";
  };
  state=structuredClone(state); L.use(state.language);
  const language=$("language");
  function languageOptions(){language.replaceChildren(new Option(t("auto"),"auto"), ...Object.entries(L.languages).map(([code,name])=>new Option(name,code)));language.value=state.language;}
  languageOptions();
  language.onchange=()=>{state.language=language.value;L.use(state.language);languageOptions();save();render();demoUpdate();};
  let saveSeq=0;
  async function save(){
    const seq=++saveSeq;$("status").textContent=t("saving");
    try{await chrome.storage.local.set({emojiFlow:structuredClone(state)});if(seq===saveSeq)$("status").textContent=t("saved");}
    catch{if(seq===saveSeq)$("status").textContent=t("saveError");}
    updateCount();
  }
  function updateCount(){$("count").textContent=t("count",{n:state.shortcuts.filter(s=>s.enabled).length,total:state.shortcuts.length});}
  function groups(){
    const old=$("group").value;$("group").replaceChildren(new Option(t("allCategories"),""));
    [...new Set(state.shortcuts.map(s=>s.group))].forEach(g=>$("group").add(new Option(L.group(g),g)));
    $("group").value=old;
  }
  const alertError=msg=>{$("status").textContent=msg;};
  function validEmoji(v){return v.length<=32 && /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u.test(v) && !/[a-z\s]/i.test(v);}
  function render(){
    $("enabled").checked=state.enabled;$("autocomplete").checked=state.autocomplete;
    groups();updateCount();renderSites();const q=$("search").value.trim().toLowerCase().replace(/^:|:$/g,"");const g=$("group").value,f=$("filter").value;
    const matches=state.shortcuts.filter(s=>(!q||[s.alias,s.emoji,L.name(s),s.name].some(v=>v.toLowerCase().includes(q)))&&(!g||s.group===g)&&(!f||s.enabled===(f==="enabled")));
    $("empty").hidden=!!matches.length;$("rows").replaceChildren();
    for(const s of matches){
      const row=document.createElement("div");row.className="shortcut";
      const ec=document.createElement("div");ec.className="emoji-cell";
      const emoji=document.createElement("input");emoji.className="emoji-edit";emoji.value=s.emoji;emoji.maxLength=32;emoji.setAttribute("aria-label",t("emojiOf")+" "+s.alias);
      emoji.addEventListener("change",()=>{const v=emoji.value.trim();if(!validEmoji(v)){emoji.value=s.emoji;alertError(t("invalidEmoji"));return;}s.emoji=v;emoji.value=v;save();});
      const name=document.createElement("span");name.className="emoji-name";name.textContent=L.name(s);name.title=L.name(s);ec.append(emoji,name);
      const wrap=document.createElement("div");wrap.className="alias-wrap";const a=document.createElement("input");a.value=s.alias;a.maxLength=50;a.spellcheck=false;a.setAttribute("aria-label",t("aliasOf")+" "+L.name(s));
      a.addEventListener("change",()=>{const v=E.normalize(a.value);if(!E.validAlias(v)||state.shortcuts.some(x=>x!==s&&x.alias===v)){a.value=s.alias;alertError(t(E.validAlias(v)?"duplicateAlias":"invalidAlias"));return;}s.alias=v;a.value=v;save();});
      a.addEventListener("keydown",e=>{if(e.key==="Enter")a.blur();});
      wrap.append(":",a,":");
      const toggle=document.createElement("input");toggle.type="checkbox";toggle.className="switch";toggle.checked=s.enabled;toggle.setAttribute("aria-label",t("enable")+" "+s.alias);toggle.addEventListener("change",()=>{s.enabled=toggle.checked;save();if(f)render();});
      const del=document.createElement("button");del.className="delete";del.textContent="×";del.title=t("remove")+" :"+s.alias+":";del.setAttribute("aria-label",del.title);del.onclick=()=>{if(confirm(t("deleteConfirm",{a:s.alias}))){state.shortcuts=state.shortcuts.filter(x=>x!==s);save();render();}};
      row.append(ec,wrap,toggle,del);$("rows").append(row);
    }
  }
  for(const field of ["enabled","autocomplete"]){$(field).onchange=()=>{state[field]=$(field).checked;save();demoUpdate();};}
  for(const field of ["search","group","filter"]){$(field).addEventListener(field==="search"?"input":"change",render);}
  $("add").onclick=()=>{$("form").reset();$("error").textContent="";$("dialog").showModal();$("new-emoji").focus();};
  $("cancel").onclick=()=>$("dialog").close();
  $("form").onsubmit=e=>{
    e.preventDefault();const emoji=$("new-emoji").value.trim(),alias=E.normalize($("new-alias").value),name=$("new-name").value.trim()||alias;
    if(!validEmoji(emoji)){$("error").textContent=t("invalidEmoji");return;}
    if(!E.validAlias(alias)){$("error").textContent=t("invalidAlias");return;}
    if(state.shortcuts.some(s=>s.alias===alias)){$("error").textContent=t("duplicateAlias");return;}
    state.shortcuts.unshift({id:crypto.randomUUID(),alias,emoji,name,group:"Personalizados",enabled:true});
    $("search").value="";$("group").value="";$("filter").value="";$("dialog").close();save();render();
  };
  $("reset").onclick=async()=>{if(confirm(t("resetConfirm"))){try{const r=await chrome.runtime.sendMessage({type:"emojiFlowSite",reset:true});if(!r||r.error)throw Error();sites=[];}catch{$("status").textContent=t("saveError");return;}state={...structuredClone(E.base),language:state.language};save();render();demoUpdate();}};
  // Extension pages cannot receive content scripts, so provide a local demo.
  const input=$("demo"),ghost=$("demo-ghost"),hint=$("demo-hint");let suggestion=null,index=0,dismissed=false;
  function replace(typed,emoji){const end=input.selectionEnd;input.setRangeText(emoji,end-typed.length,end,"end");suggestion=null;demoUpdate();}
  function demoUpdate(allow=false){
    ghost.textContent="";hint.textContent="";suggestion=null;
    if(input.selectionStart!==input.selectionEnd)return;
    const before=input.value.slice(0,input.selectionEnd),m=E.lookup(state,before);
    if(!m)return;
    if(m.kind==="exact"){if(allow)replace(m.typed,m.item.emoji);return;}
    if(dismissed)return;
    suggestion=m;index=Math.min(index,m.items.length-1);const item=m.items[index];
    if(input.selectionEnd===input.value.length){const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");ctx.font=getComputedStyle(input).font;ghost.style.left=(12+ctx.measureText(before).width-input.scrollLeft)+"px";ghost.textContent=item.alias.slice(m.typed.length-1)+":";}
    hint.textContent=item.emoji+"  :"+item.alias+":  · Tab"+(m.items.length>1?" · ↑ ↓ "+(index+1)+"/"+m.items.length:"");
  }
  input.addEventListener("input",()=>{index=0;dismissed=false;demoUpdate(true);});
  input.addEventListener("keydown",e=>{if(!suggestion)return;if(e.key==="Tab"&&!e.shiftKey){e.preventDefault();replace(suggestion.typed,suggestion.items[index].emoji);}else if(e.key==="Escape"){dismissed=true;demoUpdate();}else if(["ArrowDown","ArrowUp"].includes(e.key)&&suggestion.items.length>1){e.preventDefault();index=(index+(e.key==="ArrowDown"?1:suggestion.items.length-1))%suggestion.items.length;demoUpdate();}});
  input.addEventListener("blur",()=>{ghost.textContent="";hint.textContent="";suggestion=null;});
  input.addEventListener("click",()=>demoUpdate());
  render();
})();

(() => {
  "use strict";
  const {config,lookup,base} = EmojiFlow;
  let settings=config(), current=null, host=null, ghost=null, pill=null, mirror=null, composing=false, busy=false, frame=0, dismissed=null;
  let ready=false, blocked=true, sites=[], revision=0;
  // Chrome exposes ancestor origins even for cross-origin frames.
  const pageUrls=[location.href,...Array.from(location.ancestorOrigins||[])];
  function updateSite(){blocked=EmojiFlow.siteBlocked(sites,pageUrls);dismissed=null;if(blocked)hide();else refresh();}
  function start(){
    const initial=revision;
    chrome.storage.local.get(["emojiFlow","emojiFlowDisabledSites"]).then(r=>{
      if(initial!==revision){start();return;}
      settings=config(r.emojiFlow);sites=EmojiFlow.siteList(r.emojiFlowDisabledSites);ready=true;updateSite();
    }).catch(()=>{});
  }
  chrome.storage.onChanged.addListener((c,area)=>{
    if(area!=="local")return;
    if(!c.emojiFlow&&!c.emojiFlowDisabledSites)return;
    revision++;
    if(c.emojiFlow)settings=config(c.emojiFlow.newValue);
    if(c.emojiFlowDisabledSites)sites=EmojiFlow.siteList(c.emojiFlowDisabledSites.newValue);
    updateSite();
  });
  start();
  function target(event) {
    const source=event?.composedPath?.()[0] || deepActive();
    if (!(source instanceof HTMLElement)) return null;
    if (source instanceof HTMLInputElement || source instanceof HTMLTextAreaElement) {
      if (source.disabled||source.readOnly||source.matches('[data-emojiflow-ignore]')) return null;
      if (source instanceof HTMLInputElement && !["text","search"].includes(source.type)) return null;
      if (/password|one-time-code|cc-|transaction|webauthn/i.test(source.autocomplete||"") || /password|passwd|passcode|otp/i.test(source.name||"")) return null;
      return source;
    }
    if (!source.isContentEditable) return null;
    let el=source;
    while (el.parentElement?.isContentEditable) el=el.parentElement;
    if(el.closest('[data-emojiflow-ignore], [role="code"], .monaco-editor, .cm-editor, .CodeMirror, .ace_editor')) return null;
    return el;
  }
  function deepActive(){let a=document.activeElement;while(a?.shadowRoot?.activeElement)a=a.shadowRoot.activeElement;return a;}
  const isPlain = el => el instanceof HTMLInputElement||el instanceof HTMLTextAreaElement;
  function selectionFor(el){return el.getRootNode()?.getSelection?.() || window.getSelection();}
  function snapshot(el) {
    if(!el)return null;
    if(isPlain(el)){
      const end=el.selectionEnd;
      if(end===null||end!==el.selectionStart)return null;
      return {el,before:el.value.slice(Math.max(0,end-100),end),end,atEnd:end===el.value.length};
    }
    const sel=selectionFor(el);
    if(!sel||!sel.isCollapsed||!sel.rangeCount)return null;
    const caret=sel.getRangeAt(0).cloneRange();
    if(!el.contains(caret.endContainer))return null;
    // Limit matching to the current text block; never join tokens across paragraphs.
    let block=caret.endContainer.nodeType===Node.ELEMENT_NODE?caret.endContainer:caret.endContainer.parentElement;
    while(block!==el && block.parentElement && !/^(block|list-item|table-cell|flex|grid)$/.test(getComputedStyle(block).display))block=block.parentElement;
    const prefix=caret.cloneRange();prefix.selectNodeContents(block);
    try{prefix.setEnd(caret.endContainer,caret.endOffset);}catch{return null;}
    const suffix=caret.cloneRange();suffix.selectNodeContents(block);suffix.setStart(caret.endContainer,caret.endOffset);
    return {el,before:prefix.toString().slice(-100),caret,block,atEnd:!suffix.toString()};
  }
  function replace(s,typed,emoji) {
    if(!s.before.endsWith(typed))return false;
    busy=true;
    try{
      if(isPlain(s.el)){
        const start=s.end-typed.length;
        s.el.setSelectionRange(start,s.end);
        if(!document.execCommand("insertText",false,emoji)){
          s.el.setRangeText(emoji,start,s.end,"end");
          s.el.dispatchEvent(new InputEvent("input",{bubbles:true,composed:true,inputType:"insertText",data:emoji}));
        }
      }else{
        const r=s.caret.cloneRange();
        // Locate the beginning in the text nodes before the caret.
        const prefix=s.caret.cloneRange();prefix.selectNodeContents(s.block);prefix.setEnd(s.caret.endContainer,s.caret.endOffset);
        const offset=prefix.toString().length-typed.length;
        if(offset<0)return false;
        const walker=document.createTreeWalker(s.block,NodeFilter.SHOW_TEXT);
        let n,total=0,found=false;
        while((n=walker.nextNode())){
          if(total+n.length>offset){r.setStart(n,offset-total);found=true;break;}
          total+=n.length;
        }
        if(!found||r.toString()!==typed)return false;
        const sel=selectionFor(s.el);sel.removeAllRanges();sel.addRange(r);
        if(!document.execCommand("insertText",false,emoji)){
          r.deleteContents();const node=document.createTextNode(emoji);r.insertNode(node);r.setStartAfter(node);r.collapse(true);sel.removeAllRanges();sel.addRange(r);
          s.el.dispatchEvent(new InputEvent("input",{bubbles:true,composed:true,inputType:"insertText",data:emoji}));
        }
      }
      return true;
    }finally{busy=false;hide();}
  }
  function overlay(){
    if(host?.isConnected)return;
    host=document.createElement("div");host.setAttribute("aria-hidden","true");
    host.style.cssText="all:initial!important;position:fixed!important;inset:0!important;z-index:2147483647!important;pointer-events:none!important;display:block!important";
    const root=host.attachShadow({mode:"closed"});
    const css=document.createElement("style");css.textContent=`
      .ghost{position:fixed;white-space:pre;pointer-events:none;opacity:.46;display:none}
      .pill{position:fixed;display:none;align-items:center;gap:8px;white-space:nowrap;padding:6px 9px;background:#1e293b;color:#fff;border:1px solid #475569;border-radius:8px;font:12px/1.3 system-ui,sans-serif;box-shadow:0 3px 12px #0003}
      .key{font:10px/1.2 system-ui,sans-serif;border:1px solid #64748b;border-radius:4px;padding:2px 4px;color:#cbd5e1}.emoji{font-size:15px}.alias{color:#cbd5e1}.more{color:#94a3b8;font-size:10px}
      .mirror{position:fixed;visibility:hidden;pointer-events:none;margin:0;box-sizing:border-box;overflow:hidden}
    `;
    ghost=document.createElement("span");ghost.className="ghost";
    pill=document.createElement("div");pill.className="pill";
    mirror=document.createElement("div");mirror.className="mirror";
    root.append(css,ghost,pill,mirror);document.documentElement.append(host);
  }
  function hide(){current=null;if(ghost)ghost.style.display="none";if(pill)pill.style.display="none";if(mirror)mirror.replaceChildren();}
  function plainCaret(el,s){
    const c=getComputedStyle(el),b=el.getBoundingClientRect();
    const props=["fontFamily","fontSize","fontWeight","fontStyle","fontVariant","fontStretch","fontFeatureSettings","fontKerning","letterSpacing","wordSpacing","lineHeight","textIndent","textAlign","textTransform","direction","tabSize","paddingTop","paddingRight","paddingBottom","paddingLeft","borderTopWidth","borderRightWidth","borderBottomWidth","borderLeftWidth","borderStyle"];
    mirror.style.cssText="position:fixed;visibility:hidden;pointer-events:none;margin:0;box-sizing:border-box;overflow:hidden;";
    for(const p of props)mirror.style[p]=c[p];
    Object.assign(mirror.style,{left:b.left+"px",top:b.top+"px",width:(el.clientWidth+parseFloat(c.borderLeftWidth)+parseFloat(c.borderRightWidth))+"px",height:b.height+"px",whiteSpace:el instanceof HTMLInputElement?"pre":el.wrap==="off"?"pre":"pre-wrap",overflowWrap:"break-word"});
    if(el instanceof HTMLInputElement){mirror.style.lineHeight=Math.max(1,el.clientHeight-parseFloat(c.paddingTop)-parseFloat(c.paddingBottom))+"px";}
    const marker=document.createElement("span");
    marker.textContent="\u200b";
    mirror.replaceChildren(document.createTextNode(el.value.slice(0,s.end)),marker,document.createTextNode(el.value.slice(s.end)));
    mirror.scrollTop=el.scrollTop;mirror.scrollLeft=el.scrollLeft;
    const r=marker.getBoundingClientRect();
    return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,height:r.height};
  }
  function location(s){
    if(isPlain(s.el))return plainCaret(s.el,s);
    let r=s.caret.getBoundingClientRect();
    if(r.height)return r;
    // Some empty inline ranges have no rectangle; measure the last character.
    if(s.caret.endContainer.nodeType===Node.TEXT_NODE&&s.caret.endOffset>0){
      const t=s.caret.cloneRange();t.setStart(t.endContainer,t.endOffset-1);r=t.getBoundingClientRect();
      if(r.height)return {left:r.right,right:r.right,top:r.top,bottom:r.bottom,height:r.height};
    }
    return null;
  }
  function show(s,result,index=0){
    overlay();
    const item=result.items[index],r=location(s),b=s.el.getBoundingClientRect(),c=getComputedStyle(s.el);
    if(!r||!r.height||r.left<b.left-2||r.left>b.right+2||r.bottom<b.top||r.top>b.bottom||r.top>innerHeight||r.left>innerWidth||r.bottom<0){hide();return;}
    current={el:s.el,typed:result.typed,items:result.items,index};
    const remaining=item.alias.slice(result.typed.length-1)+":";
    ghost.textContent=remaining;
    Object.assign(ghost.style,{left:r.left+"px",top:r.top+"px",fontFamily:c.fontFamily,fontSize:c.fontSize,fontWeight:c.fontWeight,fontStyle:c.fontStyle,lineHeight:r.height+"px",letterSpacing:c.letterSpacing,color:c.color,display:s.atEnd?"block":"none",maxWidth:Math.max(0,Math.min(innerWidth,b.right)-r.left)+"px",overflow:"hidden"});
    pill.replaceChildren();
    for(const [cls,txt] of [["emoji",item.emoji],["alias",":"+item.alias+":"],["key","Tab"],...(result.items.length>1?[["more","↑↓ "+(index+1)+"/"+result.items.length]]:[])]){
      const span=document.createElement("span");span.className=cls;span.textContent=txt;pill.append(span);
    }
    pill.style.display="flex";
    const x=Math.max(4,Math.min(r.left,innerWidth-pill.offsetWidth-5));
    const y=r.bottom+5+pill.offsetHeight<innerHeight?r.bottom+5:Math.max(4,r.top-pill.offsetHeight-5);
    pill.style.left=x+"px";pill.style.top=y+"px";
  }
  function refresh(e, allowReplace=false){
    if(!ready||blocked||busy||composing||!settings.enabled){hide();return;}
    const el=target(e),s=snapshot(el);
    if(!s){hide();return;}
    const result=lookup(settings,s.before);
    if(!result){dismissed=null;hide();return;}
    if(result.kind==="exact"){hide();if(allowReplace)replace(s,result.typed,result.item.emoji);return;}
    if(dismissed&&dismissed.el===el&&dismissed.typed===result.typed){hide();return;}
    dismissed=null;
    const idx=current?.el===el&&current.typed===result.typed?Math.min(current.index,result.items.length-1):0;
    show(s,result,idx);
  }
  document.addEventListener("input",e=>{if(!busy){dismissed=null;refresh(e,!e.isComposing);}},true);
  document.addEventListener("compositionstart",()=>{composing=true;hide();},true);
  document.addEventListener("compositionend",e=>{composing=false;refresh(e,true);},true);
  document.addEventListener("keydown",e=>{
    if(!ready||blocked||!settings.enabled||!current||composing||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
    const s=snapshot(target(e));if(!s||s.el!==current.el||!s.before.endsWith(current.typed)){hide();return;}
    if(e.key==="Escape"){dismissed={el:s.el,typed:current.typed};hide();e.preventDefault();e.stopPropagation();return;}
    if(e.key==="Tab"){
      const {typed,items,index}=current;e.preventDefault();e.stopPropagation();replace(s,typed,items[index].emoji);return;
    }
    if((e.key==="ArrowDown"||e.key==="ArrowUp")&&current.items.length>1){
      e.preventDefault();e.stopPropagation();const {typed,items,index}=current;show(s,{typed,items},(index+(e.key==="ArrowDown"?1:items.length-1))%items.length);return;
    }
    if(["ArrowLeft","ArrowRight","Home","End","Enter"].includes(e.key))hide();
  },true);
  function schedule(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;refresh();});}
  document.addEventListener("selectionchange",schedule,true);
  document.addEventListener("scroll",()=>{if(current)schedule();},true);
  window.addEventListener("resize",()=>{if(current)schedule();});
  document.addEventListener("focusout",hide,true);
  window.addEventListener("blur",hide);
})();

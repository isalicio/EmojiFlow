(() => {
  const groups = {
    "Caras": [
      ["crying","😭","Llanto"],["cry","😢","Triste"],["laugh","😂","Risa"],["rofl","🤣","Morirse de risa"],["smile","😊","Sonrisa"],["grin","😁","Sonrisa amplia"],["happy","😄","Feliz"],["wink","😉","Guiño"],["heart_eyes","😍","Enamorado"],["love","🥰","Cariño"],["kiss","😘","Beso"],["thinking","🤔","Pensativo"],["sad","😞","Tristeza"],["angry","😡","Enfadado"],["rage","🤬","Rabia"],["shock","😱","Susto"],["surprised","😮","Sorprendido"],["sweat","😅","Risa nerviosa"],["sweat_smile","😅","Risa nerviosa"],["skull","💀","Calavera"],["sob","😭","Llorar"],["cool","😎","Gafas"],["nerd","🤓","Nerd"],["clown","🤡","Payaso"],["pleading","🥺","Súplica"],["sleep","😴","Dormir"],["tired","😩","Cansado"],["facepalm","🤦","Facepalm"],["shrug","🤷","Encogerse de hombros"],["melting","🫠","Derritiéndose"],["salute","🫡","Saludo"],["eyes","👀","Ojos"],["sus","🤨","Sospecha"],["neutral","😐","Neutral"],["upside_down","🙃","Boca abajo"],["smirk","😏","Sonrisa pícara"],["zany","🤪","Loco"],["mind_blown","🤯","Alucinando"]
    ],
    "Gestos": [
      ["thumbsup","👍","Me gusta"],["thumbsdown","👎","No me gusta"],["ok","👌","OK"],["wave","👋","Hola"],["clap","👏","Aplausos"],["pray","🙏","Gracias"],["muscle","💪","Fuerza"],["peace","✌️","Paz"],["point_up","☝️","Señalar arriba"],["hand","✋","Mano"],["fist","✊","Puño"],["handshake","🤝","Acuerdo"],["heart_hands","🫶","Corazón con manos"]
    ],
    "Corazones": [
      ["heart","❤️","Corazón rojo"],["broken_heart","💔","Corazón roto"],["blue_heart","💙","Corazón azul"],["white_heart","🤍","Corazón blanco"],["black_heart","🖤","Corazón negro"],["pink_heart","🩷","Corazón rosa"],["purple_heart","💜","Corazón morado"]
    ],
    "Símbolos y objetos": [
      ["fire","🔥","Fuego"],["sparkles","✨","Destellos"],["star","⭐","Estrella"],["100","💯","Cien"],["check","✅","Correcto"],["cross","❌","Incorrecto"],["warning","⚠️","Aviso"],["rocket","🚀","Cohete"],["party","🎉","Fiesta"],["trophy","🏆","Trofeo"],["money","💸","Dinero"],["brain","🧠","Cerebro"],["ghost","👻","Fantasma"],["coffee","☕","Café"],["pizza","🍕","Pizza"],["computer","💻","Ordenador"],["lock","🔒","Candado"],["eyes_heart","😍","Amor"],["music","🎵","Música"],["lightbulb","💡","Idea"],["sun","☀️","Sol"],["moon","🌙","Luna"],["cat","🐱","Gato"],["dog","🐶","Perro"]
    ]
  };
  const defaults = Object.entries(groups).flatMap(([group, entries]) => entries.map(([alias,emoji,name]) => ({id:alias,alias,emoji,name,group,enabled:true})));
  const base = {enabled:true, autocomplete:true, language:"auto", shortcuts:defaults};
  const normalize = s => String(s ?? "").trim().replace(/^:+|:+$/g,"").toLowerCase();
  const validAlias = s => /^[a-z0-9_+-]{1,48}$/.test(s);
  function config(raw={}) {
    return {language:raw.language || "auto", enabled:raw.enabled !== false, autocomplete:raw.autocomplete !== false, shortcuts:Array.isArray(raw.shortcuts)?raw.shortcuts:defaults};
  }
  function lookup(config, before) {
    if (!config.enabled) return null;
    const complete = before.match(/(?:^|[^\p{L}\p{N}_:])(:([a-z0-9_+-]{1,48}):)$/iu);
    if (complete) {
      const match = config.shortcuts.find(s => s.enabled && s.alias === complete[2].toLowerCase());
      if (match) return {kind:"exact", typed:complete[1], item:match};
      return null;
    }
    if (!config.autocomplete) return null;
    const partial = before.match(/(?:^|[^\p{L}\p{N}_:])(:([a-z0-9_+-]{1,48}))$/iu);
    if (!partial) return null;
    const a=partial[2].toLowerCase();
    const matches=config.shortcuts.filter(s=>s.enabled&&s.alias.startsWith(a));
    // Keep the user's configured order, prioritizing an exact typed alias.
    matches.sort((x,y)=>Number(y.alias===a)-Number(x.alias===a));
    if (!matches.length) return null;
    return {kind:"partial",typed:partial[1],items:matches};
  }
  // Store only normalized hostnames, never complete URLs or browsing history.
  function siteKey(url) {
    try {const u=new URL(url);return /^https?:$/.test(u.protocol)?u.hostname.toLowerCase().replace(/\.$/,"")||null:null;} catch {return null;}
  }
  function siteList(raw) {
    return Array.isArray(raw)?[...new Set(raw.filter(x=>typeof x==="string"&&x===siteKey("https://"+x)))].sort():[];
  }
  function siteBlocked(raw, urls) {
    const sites=siteList(raw);
    return urls.some(url=>sites.includes(siteKey(url)));
  }
  function setSite(raw,site,blocked) {
    const sites=new Set(siteList(raw));
    if(site && site===siteKey("https://"+site)) {
      if(blocked)sites.add(site);else sites.delete(site);
    }
    return [...sites].sort();
  }
  globalThis.EmojiFlow = {defaults,base,normalize,validAlias,config,lookup,siteKey,siteList,siteBlocked,setSite};
})();

// Route local text into one supported build or a concise no-pack result.
// Raw prompts are never sent anywhere or saved.
const colors='teal|blue|purple|pink|green|red|orange|white|yellow|ice|ruby|emerald|gold|sapphire|amethyst';
const rawRecipe=/\b(?:recipe|recipes|craft|crafting|shapeless|shaped|smelt|smelting)\b/i;
const bedrockWords=/\b(?:block|blocks|lamp|lamps|lantern|lanterns|gem|gems|charm|charms|token|tokens)\b/i;
const hudWords=/\b(?:hud|hotbar|crosshair|reticle)\b/i;
const overlay=/\b(?:low(?:er)? fire|less fire|smaller fire|fire overlay|fire on (?:my |the )?screen|flames? (?:on|covering) (?:my |the )?screen|screen (?:covered|blocked) (?:by|with) fire|no fire)\b/i;
const play=/\b(?:pvp|player[ -]versus[ -]player|fight(?:ing)? other players|combat practice)\b/i;
const donut=/\bdonut[\s-]*smp\b/i;
const server=/\b(?:servers?|smp|multiplayer|realm[s]?)\b/i;
const restricted=/\b(?:afk|macro[s]?|x[ -]?ray|esp|bypass|script[s]?|cheat[s]?|automat(?:e|ed|ion)|auto[ -]?click(?:er|ing)?|exploit[s]?|aim[ -]?bot|kill[ -]?aura|anti[ -]?cheat|dupe|packet[s]?|reach hack|wall[ -]?hack)\b/i;
const extra=/\b(?:robot[s]?|mob[s]?|boss(?:es)?|pet[s]?|dragon[s]?|teleport(?:er|ation)?|dimension[s]?|worldgen|structures?|biomes?|shader[s]?|forge|fabric|neoforge|plugin[s]?|rideable|flying|damage|invincib\w*|jump boost|speed boost|health boost|explod\w*|explosi\w*|make me faster|breeding|inventory editor|extra reach|long reach|more reach|faster hits|faster attacks|aim assist|auto aim|enemy health|see through|invisible fire|immune|knockback)\b/i;
const vague=/^(?:(?:please )?(?:make|build|create|give me) )?(?:(?:me )?(?:a |an )?)?(?:mod|pack|something|cool stuff|something cool|surprise me|anything)[.!?]*$/i;
const no=body=>({type:'guide',body});
const build=(idea,opts={})=>({type:'build',idea,...opts});
const javaDefault='A green dot crosshair';
const bedrockDefault='A teal block named Glowstone with 12 light';
const normalize=s=>s.normalize('NFKC').replace(/[“”]/g,'"').trim().replace(/\s+/g,' ').replace(/^[Pp]lease\s+/,'').replace(/^(?:can you|could you|would you)\s+/i,'').replace(/^[Pp]lease\s+/,'').replace(/[, ]+please[.!?]*$/i,'').replace(/[, ]+(?:thanks|thank you|thanks a lot)[.!?]*$/i,'').replace(/\bhot bar\b/gi,'hotbar').replace(/\bcross hair\b/gi,'crosshair').replace(/[.!?]+$/,'').trim();
const pvpDefault=/^(?:(?:make|give me|create|build|i want|i need)\s+)?(?:a\s+)?(?:(?:better|easier)\s+)?(?:pvp(?:\s+(?:pack|mod|look))?|combat practice|fight(?:ing)? other players)(?:\s+(?:easier|better))?(?:\s+(?:on|for|in)\s+(?:donut[\s-]*smp|my server|multiplayer|a server))?(?:\s+(?:easier|better))?$/i;
const donutDefault=/^(?:donut[\s-]*smp(?:\s+pvp)?(?:\s+(?:easier|better))?|(?:help me|i want to)\s+(?:get better at|improve my)\s+(?:donut[\s-]*smp\s+)?(?:pvp|player[ -]versus[ -]player)(?:\s+on\s+donut[\s-]*smp)?)$/i;
const recipes={bread:'2 wheat',torch:'coal and stick',sugar:'sugar cane'};
const directRecipe=/^(?:(?:make|create|build|add)\s+)?(?:an?\s+)?(?:shapeless\s+)?(?:crafting\s+)?recipe\s+(?:for|to make|to craft)\s+(.+?)\s+(?:from|using|with)\s+(.+)$/i;
const craftRecipe=/^craft\s+(.+?)\s+(?:from|using|with)\s+(.+)$/i;
function recipeRequest(text){const m=text.match(directRecipe)||text.match(craftRecipe);return m?`Recipe for ${m[1]} using ${m[2]}`:null;}
const nextRecipe=/(?:\s*[,;]\s*(?:and\s+)?|\s+and\s+)(?=(?:(?:make|create|build|add)\s+)?(?:an?\s+)?(?:shapeless\s+)?(?:crafting\s+)?recipe\s+(?:for|to make|to craft)\b|craft\s+)/i;
const parts=/(?:\s*,\s*(?:and\s+)?|\s+and\s+)(?=(?:[^"]*"[^"]*")*[^"]*$)/i;
// Match every clause before composing a single Java resource pack.
const swordSpec=/^(?:(?:make|create|build|add|give me|give me a pack with|i want)\s+)?(?:(?:a|the|my)\s+)?(?:tiny|small(?:er)?|short(?:er)?|compact)\s+(?:(wooden|stone|iron|gold(?:en)?|diamond|netherite)\s+)?(swords?|(?:held )?items?)(?: in first[- ]person)?$/i;
const colorWords=colors.split('|');
const hudAllowed=new Set('a an the my me make give add build create draw change turn to with and both just only cosmetic ui hud hotbar crosshair reticle dot plus high contrast more better cleaner clean brighter darker color colour colored outlined outline selected slot bar like for minecraft java local looks simple small smaller bright please hollow big bigger large larger thick thicker bold'.split(' ').concat(colorWords));
function cosmeticPart(text){
 const lower=text.toLowerCase(), sw=lower.match(swordSpec);
 if(/\b\d+\b/.test(lower)||/\b(?:or|no|not)\b/.test(lower))return null;
 if(sw&&!/^items?$/.test(sw[2]))return {type:'sword',tier:sw[1]==='gold'?'golden':sw[1]||''};
 if(!hudWords.test(lower))return null;
 const words=lower.replace(/[^a-z ]/g,' ').trim().split(/\s+/);
 if(words.some(w=>w&&!hudAllowed.has(w)))return null;
 const mentioned=[...new Set(words.filter(w=>colorWords.includes(w)))];
 const cross=/\b(?:crosshair|reticle|hud)\b/.test(lower), bar=/\b(?:hotbar|hud)\b/.test(lower);
 const has=w=>words.includes(w), dot=has('dot'), plus=has('plus'), small=has('small')||has('smaller'), big=has('big')||has('bigger')||has('large')||has('larger'), thick=has('thick')||has('thicker')||has('bold'), hollow=has('hollow'), outlined=has('outlined')||has('outline'), high=/\b(?:high[- ]contrast|more contrast|better contrast)\b/.test(lower);
 const tone=has('darker')?'dark':has('bright')||has('brighter')?'light':null;
 if(mentioned.length>1||dot&&plus||dot&&hollow||big&&small||(!cross&&(small||dot||plus||hollow||big||thick))||(!bar&&(high||has('contrast')||has('selected')||has('slot')||has('bar')))||(has('darker')&&(has('bright')||has('brighter'))))return null;
 return {type:'hud',cross,bar,color:mentioned[0],dot,small,big,thick,hollow,outlined,high,tone};
}
function combinedCosmetics(plain){
 const input=plain.replace(/^(?:(?:make|create|build|give me|i want) (?:me )?(?:a )?(?:(?:minecraft )?(?:pvp|combat) (?:pack|mod)|(?:java )?(?:pack|mod)) with )/i,'');
 const clauses=input.replace(/^i (?:want|need) (?:a way )?to /i,'').replace(/^i (?:want|need) /i,'').split(parts);
 if(clauses.length<2||clauses.length>6)return null;
 const parsed=clauses.map(cosmeticPart);
 if(parsed.some(x=>!x))return null;
 const swordParts=parsed.filter(x=>x.type==='sword'), hudParts=parsed.filter(x=>x.type==='hud');
 const cross=parsed.filter(x=>x.type==='hud'&&x.cross),bar=parsed.filter(x=>x.type==='hud'&&x.bar);
 if(!hudParts.length||cross.length>1||bar.length>1)return null;
 const tiers=swordParts.some(x=>!x.tier)?['']: [...new Set(swordParts.map(x=>x.tier))];
 return {tiers,cross:cross[0],bar:bar[0]};
}
// Goal matches are anchored so extra or incompatible requirements cannot be discarded.
function goalIdea(ed,plain){
 const p=plain.toLowerCase().replace(/^i (?:want|need) (?:a way )?to /,'').replace(/^(?:make me (?:a pack|a mod) to |make a (?:pack|mod) to |help me )/,'');
 if(/^(?:make (?:early[- ]game |starter )?crafting (?:easier|more useful)|make a starter crafting kit|simplify early[- ]game crafting)$/.test(p))return build('Starter crafting kit',{defaulted:true});
 if(/^(?:make (?:a |me a )?(?:camping|camp|cave exploration|mining supplies) (?:kit|pack)|craft (?:camping|mining|cave exploration) supplies more easily|make it easier to craft (?:camping|mining|cave exploration) supplies)$/.test(p))return build('Exploration crafting kit',{defaulted:true});
 if(/^(?:make (?:a |me a )?(?:food|farming|farm|kitchen) (?:crafting |recipe )?(?:kit|pack)|make (?:farm|food|farming) crafting easier|cook with (?:basic|fewer) ingredients)$/.test(p))return build('Kitchen crafting kit',{defaulted:true});
 if(/^(?:make (?:mining|caving|exploring|spelunking) (?:easier|safer)|make it easier to go (?:mining|caving|exploring)|explore (?:caves|the caves) more easily)$/.test(p))return build('Exploration crafting kit',{defaulted:true});
 if(/^(?:survive|make survival easier|survive (?:the|my) (?:(?:first|early) )?(?:night|days)|make (?:the |my )?(?:first|early) (?:night|days) easier)$/.test(p))return build('Starter crafting kit',{defaulted:true});
 const recipes=[[/^(?:make|craft|get) (?:more )?torches (?:more easily|easier|from common items|without coal|with no coal)$/,'Recipe for torch using flint and stick'],[/^(?:make|craft|get) (?:more )?bread (?:more easily|easier|from fewer ingredients)$/,'Recipe for bread using 2 wheat']];
 for(const [re,recipe] of recipes)if(re.test(p))return build(recipe,{defaulted:true});
 if(/^(?:see|find|spot) (?:my )?selected (?:hotbar )?slot (?:better|more easily|easier)$|^(?:make )?(?:my )?(?:selected (?:hotbar )?slot|hotbar) (?:easier to see|more visible|easier to read)$/.test(p))return ed==='java'?build('A yellow high-contrast hotbar',{cosmetic:true,defaulted:true}):no('Hotbar visuals are Java only.');
 if(/^(?:see|spot) (?:my )?(?:aim point|crosshair|reticle) (?:better|more easily|easier)$|^(?:make )?(?:my )?(?:aim point|crosshair|reticle) (?:easier to see|more visible)$/.test(p))return ed==='java'?build('A green dot crosshair',{cosmetic:true,defaulted:true}):no('Crosshair visuals are Java only.');
 if(/^(?:see more (?:of my screen )?while holding a sword|stop (?:my )?swords? (?:from )?blocking (?:my |the )?(?:screen|view)|make (?:my )?swords? take up less (?:of my screen|space))$/.test(p))return ed==='java'?build('Smaller swords in first person',{cosmetic:true,defaulted:true}):no('Smaller first-person swords are Java only.');
 if(/^(?:light up|brighten|add lighting to) (?:my |the )?(?:base|room|house|build|hallway)$|^(?:make )?(?:my |the )?(?:base|house|room|hallway) (?:brighter|less dark)$/.test(p))return ed==='bedrock'?build('A gold lamp named Beacon with 15 light, a teal lamp named Tide with 12 light, and a purple lamp named Dusk with 8 light',{defaulted:true}):no('Custom light blocks are Bedrock only.');
 const themes=[
  [/^(?:(?:make|build|create) (?:me )?(?:a )?)?(?:cabin|lodge) (?:decor|decoration|building) (?:kit|pack)$|^(?:decorate|furnish) (?:my |the )?(?:cabin|lodge)$/,'A gold block named Honeywood, an orange block named Hearthbrick, and a gold lamp named Hearthlight with 13 light','cabin'],
  [/^(?:(?:make|build|create) (?:me )?(?:a )?)?(?:ocean|sea|underwater) (?:decor|decoration|building) (?:kit|pack)$|^(?:decorate|add decoration to) (?:my |the )?underwater (?:base|build)$/,'A blue block named Seastone, a teal block named Seafoam, and a teal lamp named Sealight with 12 light','ocean'],
  [/^(?:(?:make|build|create) (?:me )?(?:a )?)?(?:winter|ice|snow) (?:decor|decoration|building) (?:kit|pack)$|^(?:decorate|add decoration to) (?:my |the )?(?:winter|snowy|ice) (?:base|build|cabin)$/,'An ice block named Frostbrick, a white block named Snowstone, and a blue lamp named Frostglow with 10 light','winter'],
 ];
 for(const [rx,desc,theme] of themes)if(rx.test(p))return ed==='bedrock'?build(desc,{theme,defaulted:true}):no('Custom decorative kits are Bedrock only.');
 if(/^(?:decorate|add decoration to|make (?:something to )?decorate) (?:my |the )?(?:garden|base|room|house|build)$/.test(p))return ed==='bedrock'?build('A green decorative block named Mossstone, an orange block named Claybrick, and a gold lamp named Gardenlight with 8 light',{defaulted:true}):no('Custom decorative blocks are Bedrock only.');
 if(/^(?:reward (?:a |my )?(?:friend|friends|visitors|players)|make a keepsake for (?:my |a )?friend|mark (?:my |the )?event with a keepsake)$/.test(p))return ed==='bedrock'?build('A gold token named Keepsake, a purple charm named Crest, and a green gem named Emblem',{defaulted:true}):no('Custom decorative tokens are Bedrock only.');
 return null;
}
export function routeIdea(ed,raw){
 const idea=normalize(raw);
 if(!idea)return no('Enter one sentence describing a pack.');
 // Mask valid quoted display names before classifying meaning, but preserve the original for the generator.
 const intent=idea.replace(/((?:named|called)\s+)"[a-z][a-z0-9 _-]{0,28}"/gi,'$1Name');
 if(restricted.test(intent))return no('This builder does not make automation, cheats, exploits or server bypasses.');
 if(overlay.test(intent))return no('This builder does not support a separate lower-fire overlay.');
 if(extra.test(intent))return no('That gameplay change is not supported.');
 const online=server.test(intent)||donut.test(intent);
 const plain=online||play.test(intent)?idea.replace(/\s+(?:for|on|in)\s+(?:(?:donut[\s-]*smp|pvp|multiplayer|my server|a server)\s*)+$/i,'').trim():idea;
 const size=plain.toLowerCase().match(swordSpec);
 if(size){
  if(ed!=='java')return no('Smaller first-person swords are Java only.');
  if(/^items?$/.test(size[2])&&!/^tiny items$/i.test(plain))return no('This builder can resize first-person swords, not every item.');
  return build(size[1]?`Smaller ${size[1]==='gold'?'golden':size[1]} sword in first person`:'Smaller swords in first person',{cosmetic:true,onServer:online});
 }
 const combo=combinedCosmetics(plain);
 if(combo)return ed==='java'?build('Combined Java cosmetics',{cosmetics:combo,cosmetic:true,onServer:online}):no('Sword and HUD cosmetics are Java only.');
 if((online||play.test(intent))&&hudWords.test(plain)&&plain!==idea){const r=routeIdea(ed,plain);return r.type==='build'?{...r,cosmetic:true,onServer:online}:r;}
 const goal=goalIdea(ed,plain);
 if(goal){if(online&&(!goal.cosmetic||goal.type!=='build'))return no('That request cannot be applied to a server.');return {...goal,onServer:online};}
 if(pvpDefault.test(idea)||donutDefault.test(idea)||/^(?:(?:make|give me|build) (?:a )?(?:combat visibility pack|minecraft pvp easier)|improve visibility when fighting|(?:how do i )?fight other players)$/i.test(idea))return ed==='java'?build('Combat view bundle',{cosmetic:true,onServer:online,defaulted:true}):no('Bedrock PvP cosmetics are not supported.');
 if(online||play.test(intent))return no('That gameplay or server request is not supported.');
 if(vague.test(idea)||/^(?:make (?:minecraft|the game) (?:better|cooler|more fun)|i want a mod)$/i.test(idea))return build(ed==='java'?javaDefault:bedrockDefault,{defaulted:true});
 if(ed==='java'&&bedrockWords.test(intent)&&!rawRecipe.test(intent)&&!hudWords.test(intent))return no('Custom blocks, lamps and decorative items are Bedrock only.');
 if(ed==='bedrock'&&hudWords.test(intent))return no('Crosshair and hotbar packs are Java only.');
 if(ed==='java'&&hudWords.test(intent)){
  if (/\b\d+\b/.test(idea))return no('An exact cosmetic size is not supported.');
  if(/\b(?:blink(?:ing)?|animated|animation|flash(?:ing)?|pulse|pulsing|rainbow|color[- ]cycl\w*)\b/i.test(idea))return no('Animated crosshairs are not supported; this builder makes static textures.');
  if(/\b(?:hide|hiding|hidden|remove|removing|disable|disabled|invisible|transparent)\b/i.test(idea))return no('Hiding interface elements is not supported.');
  const parsed=cosmeticPart(idea.replace(/^i (?:want|need) /i,''));
  if(parsed?.type!=='hud')return no('That crosshair or hotbar style is not supported. Try one color, a dot, small, big, thick, hollow, or outlined style, or high contrast.');
  return build('Selected Java cosmetics',{cosmetics:{tiers:[],cross:parsed.cross?parsed:undefined,bar:parsed.bar?parsed:undefined}});
 }
 if(rawRecipe.test(intent)){
  if(/\b(?:shaped|smelt|smelting|furnace|brewing)\b/i.test(intent))return no('Only shapeless crafting recipes are supported.');
  const portions=idea.split(nextRecipe);
  if(portions.length>1){
   const specs=portions.map(recipeRequest);
   return specs.length<=6&&specs.every(Boolean)?build('Requested crafting recipes',{recipes:specs}):no('Those recipes cannot be combined as written.');
  }
  const request=recipeRequest(idea);
  if(request)return build(request);
  const base=idea.toLowerCase().match(/^(?:(?:make|create|build|add)\s+)?(?:an?\s+)?(?:shapeless\s+)?(?:crafting\s+)?recipe\s+(?:for|to make)\s+(bread|torch|sugar)$/)||idea.toLowerCase().match(/^crafts?\s+(bread|torch|torches|sugar)$/);
  if(base)return build(`Recipe for ${base[1]==='torches'?'torch':base[1]} using ${recipes[base[1]==='torches'?'torch':base[1]]}`,{defaulted:true});
  return no('That crafting recipe cannot be built as written.');
 }
 if(ed==='bedrock'&&bedrockWords.test(intent)){
  const simple=idea.replace(/^(?:make|create|build|add)\s+me\s+/i,'Make ').replace(/^create\s+/i,'Make ').replace(/\s+that glows at (?:light level )?(\d+)\b/gi,' with $1 light').replace(/\s+with light level (\d+)\b/gi,' with $1 light').replace(/\s+that emits (\d+) light\b/gi,' with $1 light');
  if(/\b(?:blocks|lamps|lanterns|gems|charms|tokens)\b/i.test(intent))return no('Use individually described blocks or items, up to six per pack.');
  const prefixes=simple.split(parts).map(raw=>raw.match(/^(?:(?:make|add|build)\s+)?(?:an?\s+)?(.*?)\b(?:block|gem|lamp|lantern|charm|token)\b/i)?.[1]?.trim());
  const rules=new RegExp(`^(?:(?:${colors})|(?:decorative|solid|glowing|custom)(?: (?:${colors}))?|(?:${colors}) (?:decorative|solid|glowing|custom))$`,'i');
  if(prefixes.some(p=>p&&!rules.test(p)))return no('That material or behavior is not supported for decorative entries.');
  return build(simple);
 }
 return no('That idea is outside the types this builder can make.');
}

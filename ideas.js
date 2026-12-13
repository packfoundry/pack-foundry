// Route local text into an existing builder, an explicit choice, or practical help.
// Raw prompts are never sent anywhere and are never reused as suggested actions.
const colors='teal|blue|purple|pink|green|red|orange|white|yellow|ice|ruby|emerald|gold|sapphire|amethyst';
const rawRecipe=/\b(?:recipe|recipes|craft|crafting|shapeless|shaped|smelt|smelting)\b/i;
const bedrockWords=/\b(?:block|blocks|lamp|lamps|lantern|lanterns|gem|gems)\b/i;
const hudWords=/\b(?:hud|hotbar|crosshair|reticle)\b/i;
const sizeRequest=/\b(?:tiny|small(?:er)?|short(?:er)?|shrink|compact|reduce the size of)\b/i;
const heldRequest=/\b(?:held items?|items?|swords?|weapons?)\b/i;
const overlay=/\b(?:low(?:er)? fire|less fire|smaller fire|fire overlay|fire on (?:my |the )?screen|flames? (?:on|covering) (?:my |the )?screen|screen (?:covered|blocked) (?:by|with) fire|no fire)\b/i;
const compactChoice={label:'Smaller first-person swords',idea:'Smaller swords in first person'};
const play=/\b(?:pvp|player[ -]versus[ -]player|fight(?:ing)? other players|combat practice)\b/i;
const donut=/\bdonut[\s-]*smp\b/i;
const server=/\b(?:servers?|smp|multiplayer|realm[s]?)\b/i;
const restricted=/\b(?:afk|macro[s]?|x[ -]?ray|esp|bypass|script[s]?|cheat[s]?|automat(?:e|ed|ion)|auto[ -]?click(?:er|ing)?|exploit[s]?|aim[ -]?bot|kill[ -]?aura|anti[ -]?cheat|dupe|packet[s]?|reach hack|wall[ -]?hack)\b/i;
const extra=/\b(?:robot[s]?|mob[s]?|boss(?:es)?|pet[s]?|dragon[s]?|teleport(?:er|ation)?|dimension[s]?|worldgen|structures?|biomes?|shader[s]?|forge|fabric|neoforge|plugin[s]?|rideable|flying|damage|invincib\w*|jump boost|speed boost|health boost|explod\w*|explosi\w*|make me faster|breeding|inventory editor)\b/i;
const vague=/^(?:(?:please )?(?:make|build|create|give me) )?(?:(?:me )?(?:a |an )?)?(?:mod|pack|something|cool stuff|something cool|surprise me|anything)[.!?]*$/i;
const help=(title,body,choices=[])=>({type:'guide',title,body,choices});
const choice=(label,idea)=>({label,idea});
const bedChoices=[choice('Blue glowing block','A blue block named Glacier with 12 light'),choice('Purple gem','A purple gem named Amethyst')];
const javaChoices=[choice('Green dot crosshair','A green dot crosshair'),choice('Apple and sugar bread recipe','Recipe for bread using apple and sugar')];
const options=ed=>ed==='java'?javaChoices:bedChoices;
const normalize=s=>s.normalize('NFKC').trim().replace(/\s+/g,' ').replace(/^please\s+/i,'').replace(/[, ]+please[.!?]*$/i,'').replace(/^(?:can you|could you|would you)\s+/i,'');
export function routeIdea(ed,raw){
 const idea=normalize(raw);
 if(restricted.test(idea))return help('No pack created','This builder does not make automation, cheats, exploits, or changes that bypass a server’s rules. It can make optional visual packs, which do not change gameplay.',options(ed));
 if(overlay.test(idea))return help('A separate lower-fire overlay is not available','This builder cannot lower the on-screen fire without risking a change to how fire appears elsewhere. It will not hide fire. Choose a separate visual pack below if you want one.',ed==='java'?[compactChoice,javaChoices[0]]:bedChoices);
 if(sizeRequest.test(idea)&&heldRequest.test(idea)&&!extra.test(idea)&&!rawRecipe.test(idea)&&!hudWords.test(idea)&&!/(?:shield|axes?|pickaxes?|bows?|trident|tools?)\b/i.test(idea)){
  if(ed!=='java')return help('Smaller first-person swords are Java only','Bedrock generation here supports decorative blocks, lamps and gems, not held-item visuals.',bedChoices);
  const strict=idea.toLowerCase().replace(/[.!?]+$/,'').match(/^(?:(?:make|create|build|give me|give me a pack with|i want)\s+)?(?:(?:a|the)\s+)?(?:tiny|small(?:er)?|short(?:er)?|compact)\s+(?:(wooden|stone|iron|gold(?:en)?|diamond|netherite)\s+)?(swords?|(?:held )?items?)(?: in first[- ]person)?$/);
  if(strict&&/^sword/.test(strict[2]))return {type:'build',idea:strict[1]?`Smaller ${strict[1]==='gold'?'golden':strict[1]} sword in first person`:'Smaller swords in first person',cosmetic:true};
  return help('Try smaller first-person swords','This pack changes only the six vanilla swords in your first-person view. It does not resize other held items or change reach, damage, animations or rules.',[compactChoice]);
 }
 if(play.test(idea)||donut.test(idea))return {type:'pvp',idea};
 if(server.test(idea))return help('Check the server first','This page can make files for a local test world, but cannot check server rules, install anything on a server, or guarantee that a pack is allowed. Ask the server staff about the specific pack.');
 if(!idea||vague.test(idea)||/^(?:make (?:minecraft|the game) (?:better|cooler|more fun)|i want a mod)[.!?]*$/i.test(idea))return help('What should your pack change?',ed==='java'?'Choose an on-screen look or a simple recipe. Start with a supported idea below, then edit it before making the pack.':'Choose a name and color for a block, lamp or gem. You can give blocks and lamps a light level from 0 to 15.',options(ed));
 if(extra.test(idea))return help('That behavior is not available','This builder cannot make custom mobs, abilities, executable mods, or world changes. It will not silently create a smaller pack in place of those features. If you want a separate supported pack, choose an idea below.',options(ed));
 if(ed==='java'&&bedrockWords.test(idea)&&!rawRecipe.test(idea)&&!hudWords.test(idea))return help('Custom blocks, lamps and gems are Bedrock add-ons','For that kind of pack, switch to Bedrock if you use Bedrock Edition. On Java, this builder makes simple recipes and cosmetic HUD packs only.',javaChoices);
 if(ed==='bedrock'&&(hudWords.test(idea)||rawRecipe.test(idea)))return help('That template is available on Java','This builder offers recipes and cosmetic HUD packs for Java only. On Bedrock you can make named blocks, lamps and gems.',bedChoices);
 if(ed==='java'&&hudWords.test(idea)){
  const words=idea.toLowerCase().replace(/[^a-z ]/g,' ').split(/\s+/);
  const allowed=new Set('a an the my me make give add build create draw change turn to with and both or just only cosmetic ui hud hotbar crosshair reticle dot plus high contrast more better cleaner clean brighter darker color colour colored outlined outline selected slot bar like for minecraft java local looks simple small bright please'.split(' ').concat(colors.split('|')));
  if(rawRecipe.test(idea)||/\bor\b/i.test(idea)||/\bdot\b.*\bplus\b|\bplus\b.*\bdot\b/i.test(idea)||words.some(w=>w&&!allowed.has(w)))return help('Pick the cosmetic change you want','I can make a dot or plus crosshair, a colored outline for the selected hotbar slot, or both. I will not change game behavior, remove menus, or silently drop another feature.',[javaChoices[0],choice('Purple outlined hotbar','A purple high-contrast hotbar')]);
  return {type:'build',idea};
 }
 if(ed==='java'&&rawRecipe.test(idea)){
  if(/\b(?:shaped|smelt|smelting|furnace|brewing)\b/i.test(idea))return help('Only shapeless recipes are available','A shapeless recipe accepts its ingredients in any crafting-grid order. This builder does not make furnace recipes or fixed patterns.',[javaChoices[1]]);
  const direct=idea.match(/^(?:(?:make|create|build|add)\s+)?(?:an?\s+)?(?:shapeless\s+)?(?:crafting\s+)?recipe\s+(?:for|to make)\s+(.+?)\s+(?:from|using|with)\s+(.+)$/i);
  const verb=idea.match(/^craft\s+(.+?)\s+(?:from|using|with)\s+(.+)$/i);
  const m=direct||verb;
  if(m)return {type:'build',idea:`Recipe for ${m[1]} using ${m[2]}`};
  return {type:'build',idea};
 }
 if(ed==='bedrock'&&bedrockWords.test(idea)){
  const simple=idea.replace(/^(?:make|create|build|add)\s+me\s+/i,'Make ').replace(/^create\s+/i,'Make ').replace(/\s+that glows at (?:light level )?(\d+)\b/gi,' with $1 light').replace(/\s+with light level (\d+)\b/gi,' with $1 light').replace(/\s+that emits (\d+) light\b/gi,' with $1 light');
  if(/\b(?:blocks|lamps|lanterns|gems)\b/i.test(simple))return help('Describe each Bedrock entry separately','Make up to six entries, separated by commas or “and.” Give each one a distinct name. Amounts and placements are not added to the world automatically.',[choice('Two different blocks','A blue block named Glacier and a green block named Moss')]);
  const entries=simple.replace(/[.!?]+$/,'').split(/\s*,\s*(?:and\s+)?|\s+and\s+/i);
  const prefixes=entries.map(raw=>raw.match(/^(?:(?:make|add|build)\s+)?(?:an?\s+)?(.*?)\b(?:block|gem|lamp|lantern)\b/i)?.[1]?.trim());
  const allowedPrefix=new RegExp(`^(?:(?:${colors})|(?:decorative|solid|glowing|custom)(?: (?:${colors}))?|(?:${colors}) (?:decorative|solid|glowing|custom))$`,'i');
  if(prefixes.some(p=>p&&!allowedPrefix.test(p)))return help('Choose a named decorative entry','Try a color such as blue, purple or gold, then a block, lamp or gem. Advanced behavior and materials cannot be applied to this template.',bedChoices);
  return {type:'build',idea:simple};
 }
 return help('This idea needs a different tool or a smaller scope',ed==='java'?'This browser builder makes only cosmetic HUD packs and shapeless recipes with existing items. Nothing was downloaded.':'This browser builder makes only named decorative blocks, lamps and gems. Nothing was downloaded.',options(ed));
}

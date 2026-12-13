const enc=new TextEncoder(), NS='minecraft:';
const table=Uint32Array.from({length:256},(_,x)=>{for(let j=0;j<8;j++)x=x&1?0xedb88320^(x>>>1):x>>>1;return x>>>0});
const bytes=x=>typeof x==='string'?enc.encode(x):x;
function crc(data){let n=0xffffffff;for(const x of data)n=(n>>>8)^table[(n^x)&255];return (n^0xffffffff)>>>0;}
function join(parts){const out=new Uint8Array(parts.reduce((s,p)=>s+p.length,0));let pos=0;for(const p of parts){out.set(p,pos);pos+=p.length}return out;}
function header(n,fields){const a=new Uint8Array(n),v=new DataView(a.buffer);for(const [at,size,x] of fields)size===4?v.setUint32(at,x,true):v.setUint16(at,x,true);return a;}
export function zip(entries){let pos=0,size=0;const main=[],dir=[];for(const [name,data] of Object.entries(entries)){const n=bytes(name), b=bytes(data), c=crc(b);const a=header(30,[[0,4,0x04034b50],[4,2,20],[6,2,2048],[12,2,33],[14,4,c],[18,4,b.length],[22,4,b.length],[26,2,n.length]]);const d=header(46,[[0,4,0x02014b50],[4,2,20],[6,2,20],[8,2,2048],[14,2,33],[16,4,c],[20,4,b.length],[24,4,b.length],[28,2,n.length],[42,4,pos]]);main.push(a,n,b);dir.push(d,n);pos+=30+n.length+b.length;size+=46+n.length;}const count=Object.keys(entries).length;return join([...main,...dir,header(22,[[0,4,0x06054b50],[8,2,count],[10,2,count],[12,4,size],[16,4,pos]])]);}
const COLORS={teal:'#57d2bb',blue:'#529be7',purple:'#a77beb',pink:'#ea84b8',green:'#a7e778',red:'#ec707a',orange:'#ecaa59',white:'#edf3ee',yellow:'#eacc68',ice:'#a5dbf3',ruby:'#dc4659',emerald:'#60c679',gold:'#efcb5e',sapphire:'#6392ef',amethyst:'#a77beb'};
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,36);
const title=s=>s.replace(/(^|[ _-])\w/g,x=>x.toUpperCase());
const col=s=>COLORS[s.toLowerCase().match(new RegExp('\\b('+Object.keys(COLORS).join('|')+')\\b'))?.[1]]??COLORS.teal;
const meta=(description,format)=>JSON.stringify({pack:{description,...(format.length===2?{min_format:format,max_format:format}:{pack_format:format[0]})}});
const json=JSON.stringify;
function draw(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);return new Promise((ok,fail)=>c.toBlob(async b=>{if(!b)return fail(new Error('The browser could not draw the texture.'));ok(new Uint8Array(await b.arrayBuffer()));},'image/png'));}
const selectionColor=spec=>{
 const base=COLORS[spec.color]??COLORS.teal;
 if(!spec.tone)return base;
 const mix=spec.tone==='dark'?[0,.37]:[255,.52];
 const rgb=base.slice(1).match(/../g).map(c=>Math.round(parseInt(c,16)*(1-mix[1])+mix[0]*mix[1]));
 return '#'+rgb.map(c=>c.toString(16).padStart(2,'0')).join('');
};
function crosshairPainter(cross){
 return g=>{
  const dark='#182320', w=cross.thick?3:1, c=cross.thick?6:7, reach=cross.small?2:cross.big?5:4, radius=cross.small?0:cross.big?2:1;
  const bar=(x,y,bw,bh,dx)=>g.fillRect(x-dx,y-dx,bw+2*dx,bh+2*dx);
  if(cross.backing&&!cross.outlined){g.fillStyle=dark;g.fillRect(5,5,5,5);}
  const segs=cross.dot?[]:cross.hollow?[[7-reach,c,reach-1,w],[9,c,reach-1,w],[c,7-reach,w,reach-1],[c,9,w,reach-1]]:[[7-reach,c,2*reach+1,w],[c,7-reach,w,2*reach+1]];
  if(cross.outlined){g.fillStyle=dark;if(cross.dot)g.fillRect(6-radius,6-radius,3+radius*2,3+radius*2);else for(const [x,y,bw,bh] of segs)bar(x,y,bw,bh,1);}
  g.fillStyle=selectionColor(cross);
  if(cross.dot)g.fillRect(7-radius,7-radius,1+radius*2,1+radius*2);
  else for(const [x,y,bw,bh] of segs)bar(x,y,bw,bh,0);
 };
}
function crossSummary(cross){
 const tags=[cross.small?'small':null,cross.big?'big':null,cross.thick?'thick':null,cross.hollow?'hollow':null,cross.dot?'dot':null,cross.outlined?'outlined':null].filter(Boolean);
 return 'Crosshair'+(tags.length?' ('+tags.join(', ')+')':'');
}
async function hudAssets(cross,bar){
 const files={},options=[];
 if(cross)options.push(['crosshair',15,15,crosshairPainter(cross)]);
 if(bar)options.push(['hotbar',182,22,g=>{g.fillStyle=bar.high?'#0c1310':'#122019b8';g.fillRect(0,0,182,22);g.strokeStyle=bar.outlined?selectionColor(bar):bar.high?'#abc2b0':'#536d59';g.strokeRect(.5,.5,181,21);for(let i=1;i<9;i++)g.strokeRect(i*20+.5,3,.1,16);}],['hotbar_selection',24,23,g=>{g.strokeStyle=selectionColor(bar);g.strokeRect(1.5,1.5,21,20);}]);
 for(const [name,w,h,fn] of options)files['assets/minecraft/textures/gui/sprites/hud/'+name+'.png']=await draw(w,h,fn);
 return files;
}
async function hud(profile,idea,contentsOnly=false){const cross=/\b(crosshair|reticle|hud)\b/i.test(idea),bar=/\b(hotbar|hud)\b/i.test(idea);if(/\b(scoreboard|menus?|hide|disable|remove|recipe|craft)\b/i.test(idea))throw new Error('Menus and server information are not supported.');const color=col(idea), solid=/\b(?:high[- ]contrast|more contrast|better contrast)\b/i.test(idea);const result={'pack.mcmeta':meta('Pack Foundry cosmetic HUD',profile.resource_format)};
 const hex=col(idea), cname=Object.keys(COLORS).find(k=>COLORS[k]===hex)??'teal';
 const spec={color:cname,backing:true,dot:/\bdot\b/i.test(idea),small:/\b(?:small|smaller)\b/i.test(idea),big:/\b(?:big|bigger|large|larger)\b/i.test(idea),thick:/\b(?:thick|thicker|bold)\b/i.test(idea),hollow:/\bhollow\b/i.test(idea),outlined:/\boutline(?:d)?\b/i.test(idea)};
 const options=[];if(cross)options.push(['crosshair',15,15,crosshairPainter(spec)]);
 if(bar){options.push(['hotbar',182,22,(g)=>{g.fillStyle=solid?'#0c1310':'#122019b8';g.fillRect(0,0,182,22);g.strokeStyle=solid?'#abc2b0':'#536d59';g.strokeRect(.5,.5,181,21);for(let i=1;i<9;i++)g.fillRect(i*20,3,1,16);for(let i=1;i<9;i++)g.strokeRect(i*20+.5,3,.1,16)}],['hotbar_selection',24,23,(g)=>{g.strokeStyle=color;g.strokeRect(1.5,1.5,21,20)}]);}
 for(const [name,w,h,fn] of options)result['assets/minecraft/textures/gui/sprites/hud/'+name+'.png']=await draw(w,h,fn);
 if(contentsOnly)return Object.fromEntries(Object.entries(result).filter(([name])=>name!=='pack.mcmeta'));
 return {file:'cosmetic-hud-'+slug(profile.value)+'.zip',data:zip(result),kind:'Java resource pack',summary:[cross?crossSummary(spec):null,bar?'Hotbar and selected-slot outline':null].filter(Boolean)};
}
async function cosmeticMix(profile,{cross,bar,tiers}){
 const assets=await hudAssets(cross,bar);
 const swords=tiers.length?Object.assign({},...tiers.map(t=>smallerSwords(profile,t?'Smaller '+t+' sword in first person':'Smaller swords in first person',true))):{};
 const summary=[cross?crossSummary(cross):null,bar?'Hotbar and selected-slot outline':null,tiers.length?(!tiers[0]?'Six vanilla swords, smaller in first person':tiers.map(title).join(' + ')+' sword'+(tiers.length>1?'s':'')+', smaller in first person'):null].filter(Boolean);
 return {file:(tiers.length?'combat-cosmetics-':'cosmetic-hud-')+slug(profile.value)+'.zip',kind:'Java resource pack',summary,data:zip({'pack.mcmeta':meta('Pack Foundry cosmetic pack',profile.resource_format),...assets,...swords})};
}
const ITEMS=['enchanted golden apple','iron ingot','gold ingot','gold block','copper ingot','netherite ingot','amethyst shard','diamond sword','name tag','diamond','saddle','leather','sugar cane','sugar','apple','carrot','bread','wheat','emerald','coal','flint','stick','paper','string','glass','stone','dirt','sand','torch','quartz','obsidian','cobblestone','redstone','egg','bone','campfire','ladder','charcoal','oak log','oak planks','pumpkin','pumpkin pie','beetroot','beetroot soup','bowl','honey bottle'];
const commonPlurals={apples:'apple',beetroots:'beetroot',bones:'bone',bowls:'bowl',campfires:'campfire',carrots:'carrot',diamonds:'diamond',eggs:'egg',emeralds:'emerald',ladders:'ladder',saddles:'saddle','oak logs':'oak log','name tags':'name tag','pumpkins':'pumpkin','pumpkin pies':'pumpkin pie',sticks:'stick',torches:'torch','honey bottles':'honey bottle','iron ingots':'iron ingot','gold ingots':'gold ingot',wheats:'wheat',sugarcanes:'sugar cane',sugarcane:'sugar cane','oak plank':'oak planks'};
const numberWords={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9};
const countToken=s=>/^\d+$/.test(s)?Number(s):numberWords[s.toLowerCase()];
function item(s){const str=s.trim().replace(/^an? /,'').replace(/^minecraft:/,'').replaceAll('_',' ');const name=Object.hasOwn(commonPlurals,str)?commonPlurals[str]:str;return ITEMS.includes(name)?NS+slug(name):null;}
const displayItem=id=>id.split(':')[1].replaceAll('_',' ');
function recipeSpec(idea){
 const spec=idea.toLowerCase().trim().replace(/[.!?]+$/,'').match(/^(?:make |add )?(?:a )?(?:crafting )?recipe for (.+?) (?:from|using|with) (.+)$/);
 if(!spec)throw new Error('That crafting recipe cannot be built as written.');
 const result=spec[1].match(/^(?:(\d+|one|two|three|four|five|six|seven|eight|nine)\s+)?(.+)$/i), count=result[1]?countToken(result[1]):1, out=item(result[2]);
 if(!out)throw new Error('That recipe uses an unsupported output.');
 const max=/:(?:diamond_sword|saddle|beetroot_soup)$/.test(out)?1:out==='minecraft:honey_bottle'?16:64;
 if(!Number.isInteger(count)||count<1||count>max)throw new Error('That recipe output amount is outside its stack limit.');
 const materials=spec[2].split(/\s*,\s*(?:and\s+)?|\s+and\s+|\s*\+\s*/).map(s=>s.trim()).flatMap(w=>{const m=w.match(/^(\d+|one|two|three|four|five|six|seven|eight|nine)\s+(.+)$/i);const n=m?countToken(m[1]):1,id=item(m?m[2]:w);if(!id||n<1||n>9)throw new Error('A recipe ingredient or its amount is unsupported.');return Array(n).fill(id);});
 if(!materials.length||materials.length>9)throw new Error('Shapeless recipes support one to nine ingredients.');
 if(materials.includes(out))throw new Error('A recipe cannot craft an item from itself.');
 return {out,count,materials,name:out.split(':')[1]};
}
function recipeKey({out,count,materials}){
 const counts=new Map();for(const id of materials)counts.set(id,(counts.get(id)??0)+1);
 const parts=[...counts].sort(([a],[b])=>a<b?-1:1).map(([id,n])=>(n===1?'':n+'_')+id.split(':')[1]);
 const name=out.split(':')[1]+(count===1?'':'_x'+count)+'_from_'+parts.join('_and_');
 return name.length<=48?name:name.slice(0,39).replace(/_(?:and_?)?$/,'')+'_'+crc(enc.encode(name)).toString(36);
}
function javaRecipeFiles(profile,spec){
 const {out,count,materials}=spec,name=recipeKey(spec);
 const format=profile.format[0],ingredients=format>=57?materials:materials.map(item=>({item}));
 const key='packfoundry:'+name;
 const recipe={type:'minecraft:crafting_shapeless',...(format<107?{category:'misc'}:{}),ingredients,result:{id:out,count}};
 const unlock={parent:'minecraft:recipes/root',criteria:{has_ingredient:{trigger:'minecraft:inventory_changed',conditions:{items:[{items:materials[0]}]}}},rewards:{recipes:[key]}};
 return {['data/packfoundry/recipe/'+name+'.json']:json(recipe),['data/packfoundry/advancement/recipes/'+name+'.json']:json(unlock)};
}
function labelRecipe({out,count,materials}){
 const counts=new Map();for(const id of materials)counts.set(id,(counts.get(id)??0)+1);
 return 'Recipe for '+(count===1?'':count+' × ')+title(displayItem(out))+' using '+[...counts].map(([id,n])=>(n===1?'':n+' × ')+displayItem(id)).join(' + ');
}
function recipePack(edition,profile,ideas,opts={}){
 const specs=ideas.map(recipeSpec),names=specs.map(s=>s.name),seen=new Set(),single=specs.length===1,tag=opts.tag??(single?'recipe-'+recipeKey(specs[0]):'custom-recipes'),label=opts.label??(single?'Recipe for '+title(displayItem(specs[0].out)):'Pack Foundry Custom Recipes');
 for(const spec of specs){const k=[...spec.materials].sort().join(' ');if(seen.has(k))throw new Error('Two recipes use the same ingredients.');seen.add(k);}
 const totals=new Map();for(const n of names)totals.set(n,(totals.get(n)??0)+1);
 const instances=new Map();for(const spec of specs){const n=spec.name;if(totals.get(n)>1){const next=(instances.get(n)??0)+1;instances.set(n,next);spec.name=n+'_'+next;}}
 const summary=opts.summary??specs.map(labelRecipe);
 if(edition==='java'){
  const files={'pack.mcmeta':meta(label,profile.format)};
  for(const spec of specs)Object.assign(files,javaRecipeFiles(profile,spec));
  return {file:tag+'-'+slug(profile.value)+'.zip',kind:'Java data pack',summary,data:zip(files)};
 }
 const ns='pf'+crypto.randomUUID().replaceAll('-','').slice(0,8),r=manifest(label+' Resources',profile.format,'resources');
 const b={'manifest.json':json(manifest(label,profile.format,'data',[{uuid:r.header.uuid,version:[1,0,0]}]))};
 for(const {out,count,materials,name} of specs)b['recipes/'+name+'.json']=json({format_version:'1.21.0','minecraft:recipe_shapeless':{description:{identifier:ns+':'+name},tags:['crafting_table'],ingredients:materials.map(item=>({item:item})),result:{item:out,count},unlock:[{item:materials[0]}]}});
 return {file:tag+'-'+slug(profile.value)+'.mcaddon',kind:'Bedrock add-on',summary,data:zip({'behavior.mcpack':zip(b),'resources.mcpack':zip({'manifest.json':json(r)})})};
}
function manifest(name,format,type,dependencies){return {format_version:2,header:{name,description:'Pack Foundry add-on',uuid:crypto.randomUUID(),version:[1,0,0],min_engine_version:format},modules:[{type,version:[1,0,0],uuid:crypto.randomUUID()}],...(dependencies?{dependencies}: {})};}
const themeMaterials={cabin:[['oak_planks','stick'],['clay_ball','brick'],['torch','oak_planks']],ocean:[['prismarine_shard','cobblestone'],['prismarine_shard','sand'],['torch','prismarine_crystals']],winter:[['ice','cobblestone'],['snowball','sand'],['torch','ice']]};
const themedShades={cabin:['#916238','#b86b4d','#e7bc69'],ocean:['#3f7194','#519c93','#71d7c6'],winter:['#76a2d1','#c4dcea','#8ab8e5']};
function themeTexture(g,w,h,theme,index,light){
 const base=themedShades[theme][index];g.fillStyle=base;g.fillRect(0,0,w,h);
 if(light){g.fillStyle='#192c51b5';g.fillRect(1,1,14,14);g.fillStyle=base;g.fillRect(3,3,10,10);g.fillStyle='#ffffc0';g.fillRect(5,5,6,6);g.fillStyle='#ffffff70';g.fillRect(6,6,4,2);return;}
 if(theme==='cabin'&&index===0){g.fillStyle='#291b1745';for(let y=3;y<16;y+=4)g.fillRect(0,y,16,1);g.fillRect(4,1,7,1);g.fillRect(1,9,9,1);g.fillRect(8,13,6,1);return;}
 g.fillStyle='#25344b45';for(let y=4;y<16;y+=5){g.fillRect(0,y,16,1);for(let x=(y%2)*4+3;x<16;x+=8)g.fillRect(x,y-4,1,4);}
 g.fillStyle='#ffffff42';for(let y=1;y<16;y+=5)for(let x=1+(y%2)*4;x<16;x+=8)g.fillRect(x,y,3,1);
}
async function bedrock(profile,idea,theme){const clauses=idea.trim().replace(/[.!?]+$/,'').split(/(?:\s*,\s*(?:and\s+)?|\s+and\s+)(?=(?:[^"]*"[^"]*")*[^"]*$)/i);if(clauses.length>6)throw new Error('Build up to six entries in one Bedrock pack.');const namespace='pf'+crypto.randomUUID().replaceAll('-','').slice(0,8);const rp={},bp={},it={},bt={},names=[],usedIds=new Set(),langs=[];for(const raw of clauses){const c=raw.toLowerCase();const m=raw.match(/^(?:(?:make|add|build)\s+)?(?:an?\s+)?([a-z ]{0,32}?)\b(block|gem|lamp|lantern|charm|token)\b(?: +(?:named|called) +(?:"([a-z][a-z0-9 _-]{0,28})"|([a-z][a-z0-9_-]{0,20})))?(?:(?: that glows)|(?: with (\d+) light(?: level)?))?$/i);if(!m)throw new Error('That decorative entry cannot be built as written.');const type=m[2].toLowerCase(),isItem=['gem','charm','token'].includes(type),color=col(m[1]),customName=m[3]||m[4],name=customName?title(customName.trim().replace(/\s+/g,' ')):title((m[1]+' '+m[2]).trim().toLowerCase().replace(/\s+/g,' ')),id=slug(name);if(usedIds.has(id))throw new Error('Two entries would have the same item or block ID.');usedIds.add(id);const light=m[5]!==undefined?Number(m[5]):((type==='lamp'||type==='lantern'||/\bglowing\b/.test(m[1])||/ that glows$/.test(c))?15:0);if(light>15||light<0||isItem&&light)throw new Error('Blocks support light levels from 0 to 15. Decorative items do not emit light.');const index=names.length;names.push(name);const ident=namespace+':'+id;const p='textures/'+(isItem?'items':'blocks')+'/'+namespace+'_'+id;const key=namespace+'_'+id; (isItem?it:bt)[key]={textures:p};rp[p+'.png']=await draw(16,16,(g,w,h)=>{if(theme){themeTexture(g,w,h,theme,index,light);return;}g.fillStyle=color;if(isItem){if(type==='charm'){g.fillRect(6,2,4,3);g.fillRect(4,6,8,8);g.fillStyle='#ffffff80';g.fillRect(6,8,3,3);return;}if(type==='token'){g.fillRect(4,3,8,10);g.fillRect(3,5,10,6);g.fillStyle='#ffffff80';g.fillRect(5,5,5,1);return;}g.beginPath();g.moveTo(8,1);g.lineTo(14,6);g.lineTo(8,15);g.lineTo(2,6);g.closePath();g.fill();g.fillStyle='#ffffff6b';g.fillRect(5,5,2,2);}else{g.fillRect(0,0,w,h);g.fillStyle='#00000039';g.fillRect(0,12,16,4);g.fillRect(13,0,3,16);g.fillStyle='#ffffff47';g.fillRect(2,2,11,2);if(light){g.fillStyle='#fff5ba';g.fillRect(5,5,6,6);}}});
if(isItem)bp['items/'+id+'.json']=json({format_version:'1.21.0','minecraft:item':{description:{identifier:ident,menu_category:{category:'items'}},components:{'minecraft:icon':key,'minecraft:display_name':{value:name},'minecraft:max_stack_size':64}}});else{bp['blocks/'+id+'.json']=json({format_version:'1.21.0','minecraft:block':{description:{identifier:ident,menu_category:{category:'construction'}},components:{'minecraft:geometry':'minecraft:geometry.full_block','minecraft:material_instances':{'*':{texture:key,render_method:'opaque'}},'minecraft:light_emission':light,'minecraft:destructible_by_mining':{seconds_to_destroy:1}}}});langs.push('tile.'+ident+'.name='+name);if(theme){const ingredients=themeMaterials[theme][index].map(item=>({item:'minecraft:'+item}));bp['recipes/'+id+'.json']=json({format_version:'1.21.0','minecraft:recipe_shapeless':{description:{identifier:ident},tags:['crafting_table'],ingredients,result:{item:ident,count:1},unlock:[ingredients[0]]}});}}}
const name=names.join(' + ').slice(0,84),r=manifest(name+' Resources',profile.format,'resources');rp['manifest.json']=json(r);bp['manifest.json']=json(manifest(name+' Behavior',profile.format,'data',[{uuid:r.header.uuid,version:[1,0,0]}]));if(Object.keys(it).length)rp['textures/item_texture.json']=json({resource_pack_name:namespace,texture_name:'atlas.items',texture_data:it});if(Object.keys(bt).length)rp['textures/terrain_texture.json']=json({resource_pack_name:namespace,texture_name:'atlas.terrain',texture_data:bt});if(langs.length){rp['texts/languages.json']=json(['en_US']);rp['texts/en_US.lang']=langs.join('\n')+'\n';}return {file:slug(names[0])+'-'+slug(profile.value)+'.mcaddon',kind:'Bedrock add-on',summary:theme?[names[0]+' and '+names[1]+' blocks',names[2]+' lamp','three survival recipes']:names,data:zip({'behavior.mcpack':zip(bp),'resources.mcpack':zip(rp)})};}
const swordTiers=['wooden','stone','iron','golden','diamond','netherite'];
function smallerSwords(profile,idea,contentsOnly=false){
 const hit=idea.toLowerCase().match(/^(?:a )?smaller (?:(wooden|stone|iron|golden|diamond|netherite) sword|swords) in first person$/);
 if(!hit)throw new Error('Choose one supported sword material, or all six vanilla swords.');
 const tiers=hit[1]?[hit[1]]:swordTiers;
 const display={firstperson_righthand:{rotation:[0,-90,25],translation:[1.13,3.2,1.13],scale:[.53,.53,.53]},firstperson_lefthand:{rotation:[0,90,-25],translation:[1.13,3.2,1.13],scale:[.53,.53,.53]}};
 const entries={'pack.mcmeta':meta('Pack Foundry: smaller first-person swords',profile.resource_format)};
 for(const tier of tiers){const item=tier+'_sword';entries['assets/minecraft/models/item/'+item+'.json']=json({parent:'minecraft:item/handheld',textures:{layer0:'minecraft:item/'+item},display});}
 if(contentsOnly)return Object.fromEntries(Object.entries(entries).filter(([name])=>name!=='pack.mcmeta'));
 return {file:'smaller-'+(hit[1]?hit[1]+'-sword':'swords')+'-'+slug(profile.value)+'.zip',data:zip(entries),kind:'Java resource pack',summary:[hit[1]?title(hit[1])+' sword, smaller in first person':'Six vanilla swords, smaller in first person']};
}
const kits={
 'Starter crafting kit':{tag:'crafting-kit',label:'Pack Foundry Crafting Kit',recipes:['Recipe for torch using flint and stick','Recipe for bread using 2 wheat','Recipe for name tag using paper and string'],summary:['three shapeless recipes: flint + stick torch, two-wheat bread, paper + string name tag']},
 'Exploration crafting kit':{tag:'exploration-kit',label:'Pack Foundry Exploration Kit',recipes:['Recipe for 4 torches using flint and stick','Recipe for campfire using torch and 2 oak planks','Recipe for 3 ladders using 4 sticks'],summary:['three shapeless recipes: four flint-and-stick torches, campfire from a torch and planks, and cheaper ladders']},
 'Kitchen crafting kit':{tag:'kitchen-kit',label:'Pack Foundry Kitchen Kit',recipes:['Recipe for bread using 2 wheat','Recipe for beetroot soup using 3 beetroot and bowl','Recipe for pumpkin pie using pumpkin and honey bottle'],summary:['three shapeless recipes: two-wheat bread, three-beetroot soup, and pumpkin pie sweetened with honey']}
};
function craftingKit(ed,p,idea){const kit=kits[idea];return recipePack(ed,p,kit.recipes,kit);}
async function combatView(profile){
 const ui=await hud(profile,'A yellow high-contrast hotbar and dot crosshair',true);
 const swords=smallerSwords(profile,'Smaller swords in first person',true);
 const files={'pack.mcmeta':meta('Pack Foundry combat view',profile.resource_format),...ui,...swords};
 return {file:'combat-view-'+slug(profile.value)+'.zip',kind:'Java resource pack',summary:['smaller first-person swords','high-contrast hotbar','yellow dot crosshair'],data:zip(files)};
}
export async function generate(edition,profile,idea,cosmetics,recipes,theme){if(recipes&&profile&&(edition==='java'||edition==='bedrock'))return recipePack(edition,profile,recipes);if(cosmetics&&edition==='java'&&profile)return cosmeticMix(profile,cosmetics);if(!profile||!idea.trim()||idea.length>320)throw new Error('Choose a version and enter a short idea.');if(/\b(afk|macros?|x[ -]?ray|esp|bypass|scripts?|cheats?|automation|auto.?click|exploit|server|donut\s*smp)\b/i.test(idea))throw new Error('This builder makes personal packs, not automation, cheats, or server changes.');if(Object.hasOwn(kits,idea))return craftingKit(edition,profile,idea);if(edition==='bedrock')return /^recipe for /i.test(idea)?recipePack(edition,profile,[idea]):bedrock(profile,idea,theme);if(edition!=='java')throw new Error('Choose Java or Bedrock.');if(idea==='Combat view bundle')return combatView(profile);if(/^smaller .* in first person$/i.test(idea))return smallerSwords(profile,idea);return /\b(hud|hotbar|crosshair|reticle)\b/i.test(idea)?hud(profile,idea):recipePack(edition,profile,[idea]);}

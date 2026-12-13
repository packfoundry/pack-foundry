import { generate } from './pack.js?v=5';
import { routeIdea } from './ideas.js?v=5';
const el=id=>document.getElementById(id);
const gallery={bedrock:[['Glacier block','A blue decorative block that emits light.','A blue block named Glacier with 12 light','▦'],['Amethyst & gold','A purple gem and a warm glowing lamp.','A purple gem named Amethyst and a gold lamp','◇']],java:[['Clean HUD','A high-contrast hotbar and colored dot crosshair.','A purple high-contrast hotbar and dot crosshair','⊕'],['Apple bread recipe','A shapeless recipe for bread using an apple and sugar.','Recipe for bread using apple and sugar','▤']]};
let profiles,activeURL,runId=0;
const result=document.createElement('section');result.id='idea-help';result.className='idea-help';result.hidden=true;el('status').after(result);
function pick(ed,id){const list=profiles[ed]; const menu=el(id);menu.replaceChildren(...list.map(v=>new Option(v.label,v.value)));}
function profile(ed,id){return profiles[ed].find(row=>row.value===el(id).value);}
function reset(){runId++;chosenCosmetic=null;el('idea-help').replaceChildren();el('idea-help').hidden=true;if(activeURL)URL.revokeObjectURL(activeURL);activeURL=null;el('download').removeAttribute('href');el('download').hidden=true;el('status').textContent='';el('status').removeAttribute('data-error');if(profiles)el('generate').disabled=false;}
const donut=/\bdonut[\s-]*smp\b/i;
const pvpChoices=[['Green dot crosshair','A green dot crosshair'],['Purple outlined hotbar','A purple high-contrast hotbar']];
let chosenCosmetic=null;
function node(tag,text){const n=document.createElement(tag);n.textContent=text;return n;}
function showGuide(ed,v,guide){
 const result=el('idea-help');result.hidden=false;
 const title=node('h3',guide.title);title.tabIndex=-1;result.append(title,node('p',guide.body));
 if(guide.choices.length){
  const choices=document.createElement('div');choices.className='examples';
  for(const {label,idea} of guide.choices){const b=node('button',label);b.type='button';b.addEventListener('click',()=>{reset();el('idea').value=idea;el('status').textContent='Idea added. Edit it or tap Create Mod when ready.';el('idea').focus();});choices.append(b);}
  result.append(choices);
 }
 el('status').textContent='No pack created. See what you can try below.';title.focus({preventScroll:true});
}
function buildHelp(ed,message){
 const phrase=ed==='java'?'Recipe for bread using apple and sugar':'A blue block named Glacier with 12 light';
 const trans={title:'Try a more specific idea',body:message,choices:[{label:'Use a supported starting point',idea:phrase}]};
 if(/^The browser could not draw/.test(message)){trans.title='The browser could not create the pack';trans.choices=[];}
 if(/^Choose a block light level/.test(message))trans.title='Light levels go from 0 to 15';
 if(/^Unknown ingredient/.test(message))trans.title='That ingredient could not be used';
 if(/^Give each entry/.test(message))trans.title='Give your entries different names';
 if(/six entries/.test(message))trans.title='Up to six entries per pack';
 return trans;
}
function pvpHelp(ed,v,idea){
 const result=el('idea-help');const named=donut.test(idea);result.hidden=false;
 const title=node('h3',ed==='java'?'Choose a downloadable PvP look':'No Bedrock PvP visuals available');title.tabIndex=-1;
 const body=node('p',ed==='java'?'Pick a cosmetic resource pack for Java '+v.label+'. It changes only how your game looks, not how combat works.':'This builder cannot make Bedrock PvP visuals. If you play Java, its builder offers first-person cosmetic packs.');
 const rules=node('p',named?'Pack Foundry has not verified that Donut SMP allows these packs. Read the ':'Check your server’s rules before using a pack online. No download is server approval.');
 if(named){const link=node('a','Donut SMP rules');link.href='https://rules.donutsmp.net/';link.target='_blank';link.rel='noopener noreferrer';rules.append(link,document.createTextNode(' before use.'));}
 result.append(title,body,rules);
 if(ed==='java'){
  const choices=document.createElement('div');choices.className='examples';
  for(const [label,prompt] of [['Smaller first-person swords','Smaller swords in first person'],...pvpChoices]){const b=node('button',label);b.type='button';b.addEventListener('click',()=>{reset();chosenCosmetic=prompt;el('idea').value=prompt;el('status').textContent='Cosmetic selected for Java '+v.label+'. Tap Create Mod to make the download. Check server rules before using it online.';el('generate').focus();});choices.append(b);}
  result.append(choices);
 }
 el('status').textContent='No pack created yet.';title.focus({preventScroll:true});
}
function blob(result){return URL.createObjectURL(new Blob([result.data],{type:'application/octet-stream'}));}
function cards(){const ed=el('gallery-edition').value; const version=profile(ed,'gallery-version');el('cards').replaceChildren(...gallery[ed].map(([name,detail,idea,icon])=>{const card=document.createElement('article');card.className='entry panel';const box=document.createElement('div');box.className='tile';box.setAttribute('aria-hidden','true');box.textContent=icon;const tag=document.createElement('p');tag.className='tag';tag.textContent=(ed==='java'?'JAVA':'BEDROCK')+' / '+version.label;const h=document.createElement('h3');h.textContent=name;const p=document.createElement('p');p.textContent=detail;const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent='Prepare download';const a=document.createElement('a');a.className='secondary';a.hidden=true;a.textContent='Download '+name;b.addEventListener('click',async()=>{try{b.disabled=true;b.textContent='Preparing…';const r=await generate(ed,version,idea);const url=blob(r);a.href=url;a.download=r.file;a.hidden=false;b.hidden=true;a.focus();setTimeout(()=>{URL.revokeObjectURL(url);a.hidden=true;b.hidden=false;b.disabled=false;b.textContent='Prepare download';},180000);}catch(e){b.disabled=false;b.textContent='Try again';p.textContent=String(e.message);}});card.append(box,tag,h,p,b,a);return card;}));}
el('builder').addEventListener('submit',async e=>{e.preventDefault();if(!profiles)return;const wasChosen=chosenCosmetic===el('idea').value;reset();const token=runId,ed=el('edition').value,v=profile(ed,'version'),idea=el('idea').value.trim();const route=routeIdea(ed,idea);if(route.type==='pvp'){pvpHelp(ed,v,route.idea);return;}if(route.type==='guide'){showGuide(ed,v,route);return;}const status=el('status'),button=el('generate');button.disabled=true;status.textContent='Putting your blocks together…';try{const r=await generate(ed,v,route.idea);if(token!==runId)return;activeURL=blob(r);const a=el('download');a.href=activeURL;a.download=r.file;a.hidden=false;status.textContent='Pack ready! '+r.kind+' for '+v.label+': '+r.summary.join(', ')+'.'+(wasChosen||route.cosmetic?' Cosmetic only. Check your server’s rules before using it online.':'');a.focus();}catch(e){if(token!==runId)return;showGuide(ed,v,buildHelp(ed,e.message));}finally{if(token===runId)button.disabled=false;}});
el('edition').addEventListener('change',()=>{reset();pick(el('edition').value,'version')});for(const id of ['version','idea'])el(id).addEventListener('input',reset);
el('gallery-edition').addEventListener('change',()=>{pick(el('gallery-edition').value,'gallery-version');cards()});el('gallery-version').addEventListener('change',cards);
try{const r=await fetch('./versions.json?v=5');if(!r.ok)throw new Error();profiles=await r.json();pick('bedrock','version');pick('bedrock','gallery-version');cards();el('generate').disabled=false;}catch{el('status').textContent='Version options did not load. Refresh the page and try again.';el('status').dataset.error='';}

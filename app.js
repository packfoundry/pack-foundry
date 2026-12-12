import { generate } from './pack.js';
const el=id=>document.getElementById(id);
const example={bedrock:['A blue block named Glacier with 12 light','A purple gem named Amethyst and a gold lamp'],java:['A purple high-contrast hotbar and dot crosshair','Recipe for bread using apple and sugar']};
const gallery={bedrock:[['Glacier block','A blue decorative block that emits light.','A blue block named Glacier with 12 light','▦'],['Amethyst & gold','A purple gem and a warm glowing lamp.','A purple gem named Amethyst and a gold lamp','◇']],java:[['Clean HUD','A high-contrast hotbar and colored dot crosshair.','A purple high-contrast hotbar and dot crosshair','⊕'],['Apple bread recipe','A shapeless recipe for bread using an apple and sugar.','Recipe for bread using apple and sugar','▤']]};
let profiles,activeURL,runId=0;
const result=document.createElement('section');result.id='idea-help';result.className='idea-help';result.hidden=true;el('status').after(result);
function pick(ed,id){const list=profiles[ed]; const menu=el(id);menu.replaceChildren(...list.map(v=>new Option(v.label,v.value)));}
function profile(ed,id){return profiles[ed].find(row=>row.value===el(id).value);}
function reset(){runId++;chosenCosmetic=null;el('idea-help').replaceChildren();el('idea-help').hidden=true;if(activeURL)URL.revokeObjectURL(activeURL);activeURL=null;el('download').removeAttribute('href');el('download').hidden=true;el('status').textContent='';el('status').removeAttribute('data-error');if(profiles)el('generate').disabled=false;}
const donut=/\bdonut[\s-]*smp\b/i;
const pvp=/\b(pvp|player[ -]versus[ -]player)\b/i;
const pvpChoices=[['Green dot crosshair','A green dot crosshair'],['Purple outlined hotbar','A purple high-contrast hotbar']];
let chosenCosmetic=null;
function node(tag,text){const n=document.createElement(tag);n.textContent=text;return n;}
function pvpHelp(ed,v,idea){
 const result=el('idea-help'); const named=donut.test(idea);
 result.hidden=false;
 const title=node('h3',named?'Get better at Donut SMP PvP':'Get better at PvP');title.tabIndex=-1;
 const tips=document.createElement('ul');
 tips.append(node('li',ed==='java'?'Try a lower mouse sensitivity if you keep overshooting. Change one setting at a time.':'If you keep overshooting, lower your aim sensitivity a little and retest.'),node('li',ed==='java'?'Give your healing item its own hotbar slot and a key you can reach without letting go of movement. Practice switching, then timing hits with the attack indicator, in an offline test world.':'Give healing a fixed hotbar slot and practice switching to it without looking, in an offline test world.'));
 const rules=node('p',named?'Pack Foundry does not check live Donut SMP rules or verify what that server allows. Before equipping a pack there, read the ':'Pack Foundry does not check live server rules. Ask the server staff what is allowed before equipping a pack.');
 if(named){const link=node('a','Donut SMP rules');link.href='https://rules.donutsmp.net/';link.target='_blank';link.rel='noopener noreferrer';rules.append(link,document.createTextNode('.'));}
 result.append(title,tips,rules);
 if(ed==='java'){
  result.append(node('p','Optional download for Java '+v.label+': pick a look below, then tap Create Mod. These packs change only how your HUD looks, not how combat works. A download is not server approval.'));
  const choices=document.createElement('div');choices.className='examples';
  for(const [label,prompt] of pvpChoices){const b=node('button',label);b.type='button';b.addEventListener('click',()=>{reset();chosenCosmetic=prompt;el('idea').value=prompt;el('status').textContent='Cosmetic selected for Java '+v.label+'. Tap Create Mod to make the download. Check server rules before using it online.';el('generate').focus();});choices.append(b);}
  result.append(choices);
 }else{result.append(node('p','No Bedrock PvP cosmetics are available in this builder. The practice tips do not need a download.'));}
 el('status').textContent='Practice tips ready. No pack created.';title.focus({preventScroll:true});
}
function examples(){const ed=el('edition').value;el('examples').replaceChildren(...example[ed].map((s,i)=>{const b=document.createElement('button');b.type='button';b.textContent=gallery[ed][i][0];b.addEventListener('click',()=>{reset();el('idea').value=s;el('idea').focus()});return b;}));}
function blob(result){return URL.createObjectURL(new Blob([result.data],{type:'application/octet-stream'}));}
function cards(){const ed=el('gallery-edition').value; const version=profile(ed,'gallery-version');el('cards').replaceChildren(...gallery[ed].map(([name,detail,idea,icon])=>{const card=document.createElement('article');card.className='entry panel';const box=document.createElement('div');box.className='tile';box.setAttribute('aria-hidden','true');box.textContent=icon;const tag=document.createElement('p');tag.className='tag';tag.textContent=(ed==='java'?'JAVA':'BEDROCK')+' / '+version.label;const h=document.createElement('h3');h.textContent=name;const p=document.createElement('p');p.textContent=detail;const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent='Prepare download';const a=document.createElement('a');a.className='secondary';a.hidden=true;a.textContent='Download '+name;b.addEventListener('click',async()=>{try{b.disabled=true;b.textContent='Preparing…';const r=await generate(ed,version,idea);const url=blob(r);a.href=url;a.download=r.file;a.hidden=false;b.hidden=true;a.focus();setTimeout(()=>{URL.revokeObjectURL(url);a.hidden=true;b.hidden=false;b.disabled=false;b.textContent='Prepare download';},180000);}catch(e){b.disabled=false;b.textContent='Try again';p.textContent=String(e.message);}});card.append(box,tag,h,p,b,a);return card;}));}
el('builder').addEventListener('submit',async e=>{e.preventDefault();if(!profiles)return;const wasChosen=chosenCosmetic===el('idea').value;reset();const token=runId,ed=el('edition').value,v=profile(ed,'version'),idea=el('idea').value.trim();if(donut.test(idea)||pvp.test(idea)){pvpHelp(ed,v,idea);return;}const status=el('status'),button=el('generate');button.disabled=true;status.textContent='Putting your blocks together…';try{const r=await generate(ed,v,idea);if(token!==runId)return;activeURL=blob(r);const a=el('download');a.href=activeURL;a.download=r.file;a.hidden=false;status.textContent='Pack ready! '+r.kind+' for '+v.label+': '+r.summary.join(', ')+'.'+(wasChosen?' Cosmetic only. Check your server’s rules before using it online.':'');a.focus();}catch(e){if(token!==runId)return;status.textContent=e.message;status.dataset.error='';}finally{if(token===runId)button.disabled=false;}});
el('edition').addEventListener('change',()=>{reset();pick(el('edition').value,'version');examples()});for(const id of ['version','idea'])el(id).addEventListener('input',reset);
el('gallery-edition').addEventListener('change',()=>{pick(el('gallery-edition').value,'gallery-version');cards()});el('gallery-version').addEventListener('change',cards);
try{const r=await fetch('./versions.json');if(!r.ok)throw new Error();profiles=await r.json();pick('bedrock','version');pick('bedrock','gallery-version');examples();cards();el('generate').disabled=false;}catch{el('status').textContent='Version options did not load. Refresh the page and try again.';el('status').dataset.error='';}

const main=document.querySelector('main'), letters=Object.keys(words).sort((a,b)=>a.localeCompare(b,'cs'))
const key='luna-profily-1', easy=['A','B','D','J','K','M','P','S','T','Z']
const games=['Najdi obrázek','Najdi písmenko','Poslouchej','Velké a malé','Doplň písmenko','Pexeso']
const avatars=['🦊','🐼','🐸','🐱','🐰','🐯','🐨','🐵']
const clean=x=>typeof x==='string'?x.replace(/[<>&"']/g,'').trim().slice(0,18):''
const number=x=>Number.isSafeInteger(x)&&x>=0?x:0
const fresh=()=>({name:'Hráč 1',avatar:0,hat:0,hair:0,pairs:0,misses:0,history:[],results:games.map(()=>[0,0]),on:easy.slice(),system:false,sound:true,labels:false,wake:false,auto:true,level:0,log:[],stats:{},count:0})
function read(v){
 const s=fresh()
 try{
  s.name=clean(v.name)||s.name
  s.avatar=avatars[number(v.avatar)]?number(v.avatar):0
  s.pairs=number(v.pairs);s.misses=number(v.misses);s.count=s.pairs
  s.history=Array.isArray(v.history)?v.history.filter(l=>letters.includes(l)).slice(-5):[]
  s.results=games.map((_,i)=>[0,1].map(j=>number(v.results?.[i]?.[j])))
  s.hat=number(v.hat);s.hair=number(v.hair)
  if(Array.isArray(v.on)){
   const on=letters.filter(l=>v.on.includes(l))
   if(on.length>=2)s.on=on
  }
  for(const k of ['system','sound','labels','wake','auto'])if(typeof v[k]==='boolean')s[k]=v[k]
  if([2,3,4].includes(v.level))s.level=v.level
  if(Array.isArray(v.log))s.log=v.log.filter(x=>typeof x==='boolean').slice(-10)
  for(const l of letters){
   const t=v.stats?.[l]
   if(t&&[t.ok,t.help,t.last,t.retry].every(n=>Number.isSafeInteger(n)&&n>=0)&&Array.isArray(t.seen)){
    s.stats[l]={...t,seen:Object.keys(words[l]).filter(w=>t.seen.includes(w))}
    s.count+=t.ok+t.help
   }
  }
 }catch{}
 return s
}
let profiles=[fresh()],active=0
try{
 const data=JSON.parse(localStorage.getItem(key))
 if(Array.isArray(data?.profiles)&&data.profiles.length){
  profiles=data.profiles.slice(0,avatars.length).map(read)
  if(profiles[number(data.active)])active=number(data.active)
 }else profiles[0]=read(JSON.parse(localStorage.getItem('luna-pismenka-2.0'))||{})
}catch{}
let s=profiles[active],id=0,timer,round,mode,step,lock,pending=false,update,saveError=false
const stat=l=>s.stats[l]??{ok:0,help:0,last:0,retry:0,seen:[]}
const learned=l=>stat(l).ok>=3&&stat(l).seen.length>=2
function save(){try{profiles[active]=s;localStorage.setItem(key,JSON.stringify({profiles,active}));saveError=false}catch{saveError=true}}
const synth=window.speechSynthesis
let utteranceId=0,source
function talking(active){document.body.classList.toggle('speaking',active)}
function stopVoice(){
 utteranceId++
 source?.stop()
 source=null
 synth?.cancel()
 talking(false)
}
async function speak(text,...keys){
 stopVoice()
 if(!s.sound||document.hidden)return
 const token=utteranceId
 const current=()=>token===utteranceId
 if((!s.system||(!synth?.getVoices().some(v=>/^cs/i.test(v.lang))))&&keys.length&&keys.every(k=>clips[k])){
  try{
   audio??=new AudioContext()
   await audio.resume()
   const buffers=await Promise.all(keys.map(k=>audio.decodeAudioData(Uint8Array.from(atob(clips[k]),c=>c.charCodeAt(0)).buffer)))
   for(const buffer of buffers){
    if(!current())return
    const node=audio.createBufferSource()
    source=node
    node.buffer=buffer
    node.connect(audio.destination)
    talking(true)
    await new Promise(resolve=>{node.onended=resolve;node.start()})
    if(current()){source=null;talking(false)}
   }
   return
  }catch{if(!current())return;talking(false)}
 }
 const voice=synth?.getVoices().find(v=>/^cs/i.test(v.lang))
 if(!voice)return
 const u=new SpeechSynthesisUtterance(text)
 u.onstart=()=>{if(current())talking(true)}
 u.onend=u.onerror=()=>{if(current())talking(false)}
 u.voice=voice;u.lang='cs-CZ';u.rate=.88;synth.speak(u)
}
async function wake(){
 const needed=()=>round&&s.wake&&!document.hidden
 if(!needed()){lock?.release();lock=null;return}
 if(lock||pending||!navigator.wakeLock)return
 pending=true
 try{
  const w=await navigator.wakeLock.request('screen')
  if(!needed())w.release()
  else{lock=w;w.onrelease=()=>{if(lock===w)lock=null}}
 }catch{}finally{pending=false}
}
document.onvisibilitychange=()=>{if(document.hidden)stopVoice();wake()}
function screen(name,html,r=null){
 id++;clearTimeout(timer);stopVoice();round=r
 main.className=name;main.innerHTML=html
 const mascot=main.querySelector('.pony')
 if(mascot){
  const colors=palettes[s.hair]&&s.count>=hairCost[s.hair]?palettes[s.hair]:palettes[0]
  mascot.querySelectorAll('stop').forEach((el,i)=>el.setAttribute('stop-color',colors[i]))
  if(hats[s.hat]&&s.count>=hatCost[s.hat])mascot.querySelector('.head').insertAdjacentHTML('beforeend',hats[s.hat])
 }
 wake();window.scrollTo(0,0)
}
const icons={
 home:'M2 11L12 2L22 11M5 9V21H10V14H14V21H19V9',
 settings:'M3 6H21M3 17H21M8 3V9M16 14V20',
 sound:'M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 4Q26 12 19 20',
 off:'M3 9H7L12 4V20L7 15H3ZM16 9L22 15M22 9L16 15',
 book:'M12 7Q7 3 2 5V19Q7 17 12 21Q17 17 22 19V5Q17 3 12 7V21'
}
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
const pony=`<svg class="pony" role="img" aria-label="Luna" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 210">
<defs>
<linearGradient id="mane" x2=".3" y2="1"><stop stop-color="#ff9ec5"/><stop offset=".48" stop-color="#cb93ff"/><stop offset="1" stop-color="#80dffb"/></linearGradient>
<g id="ear"><path d="M47 85Q19 56 33 25Q65 26 78 66" fill="white"/><path d="M49 70Q37 53 40 38Q60 47 62 64" fill="#ffb5ce" stroke="none"/></g>
<g id="eye" fill="#372756"><ellipse cx="76" cy="112" rx="12" ry="16"/><path d="M66 107q-6 0-8-6" fill="none"/><g stroke="none"><circle cx="80" cy="105" r="6" fill="white"/><circle cx="72" cy="119" r="3" fill="#bb97ff"/><ellipse cx="58" cy="134" rx="13" ry="7" fill="#ffaabb"/></g></g>
</defs>
<g stroke="#573879" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
<path fill="url(#mane)" d="M66 58Q18 79 25 120Q25 146 5 148Q9 181 49 181L36 191Q76 214 112 186Q166 213 193 181L177 180Q210 175 214 146Q196 148 195 104Q190 55 145 48Z"/>
<g class="head">
<use class="ear" href="#ear"/><g transform="translate(220) scale(-1 1)"><use class="ear" href="#ear"/></g>
<path fill="white" d="M39 113Q37 43 112 44Q183 44 181 114Q188 175 110 175Q32 175 39 113Z"/>
<path fill="url(#mane)" d="M38 104Q28 54 80 43Q117 25 150 51Q174 59 176 91Q149 92 131 69Q110 103 72 92L88 73Q62 94 38 104Z"/>
<path fill="#ffe18b" d="M92 55L107 5Q110 0 113 5L129 55Q112 65 92 55Z"/>
<path stroke="#e89751" stroke-width="3" d="M102 25l15-6M97 44l25-9"/>
<path stroke="#fff" opacity=".65" fill="none" d="M48 80Q56 65 72 61M147 61l7 6"/>
<g class="features">
<g class="normal"><path class="curious" d="M58 97Q69 86 83 92" fill="none" stroke="#573879" stroke-width="4"/><use href="#eye"/><use href="#eye" transform="translate(220) scale(-1 1)"/></g>
<g class="expression" fill="none" stroke="#382452" stroke-width="7">
 <path class="joy" d="M56 119Q74 91 91 119M129 119Q146 91 164 119"/>
 <g class="oops"><path d="M51 104Q65 105 84 96M133 98L162 105" stroke-width="5"/><path d="M57 116Q74 130 90 114M130 114Q146 130 163 116"/></g>
 <path class="spark" fill="#ffce39" stroke-width="3" d="M73 91L80 105L96 107L84 119L87 135L73 127L59 135L62 119L50 107L66 105ZM147 91L154 105L170 107L158 119L161 135L147 127L133 135L136 119L124 107L140 105Z"/>
 <path stroke="#ff98b7" stroke-width="12" d="M48 135h14m96 0h14"/>
</g>
<ellipse cx="110" cy="148" rx="38" ry="22" fill="#ffe0ec" stroke="none"/>
<path d="M95 140v2m30-2v2" fill="none"/>
<path class="smile" d="M99 151q11 13 22 0" fill="none"/>
<path class="doubt" d="M98 157q10-10 24-3" fill="none"/>
<g class="laugh"><path d="M89 149Q110 154 131 149C128 174 92 174 89 149Z" fill="#622851"/><path d="M99 162Q110 155 121 162Q110 170 99 162" fill="#ff8bab" stroke="none"/></g>
<ellipse class="mouth" cx="110" cy="157" rx="9" ry="8" fill="#952c62"/>
</g></g>
<path fill="#865bea" d="M25 168Q70 159 110 186Q150 159 195 168L195 200Q148 190 110 207Q72 190 25 200Z"/>
<path fill="#fff9d8" d="M31 158Q72 150 110 180Q148 150 189 158V191Q147 183 110 201Q73 183 31 191ZM110 180V201"/>
<path fill="white" d="M41 175C39 145 76 147 74 178Q55 187 41 175ZM146 178C144 147 181 145 179 175Q165 187 146 178Z"/>
</g></svg>
`
const palettes=[['#ff9ec5','#cb93ff','#80dffb'],['#ffda67','#ff8d8d','#fc69bd'],['#baff9d','#4ce0d4','#4774f6'],['#768aff','#ad59ef','#ffbb77']]
const hatCost=[0,5,15,30,50], hairCost=[0,10,20,40]
const hats=['',...['#ff5093','#43ddc9'].map(color=>`<g transform="translate(154 66) rotate(24)" fill="${color}" stroke-width="3"><path d="M0 0Q-32-31-26 5Q-25 23 0 0Q32 24 26-5Q25-24 0 0Z"/><circle r="7" fill="#ffea83"/></g>`),...['#ffd644','#b7edff'].map(color=>`<g transform="translate(110 49)" fill="${color}" stroke-width="3"><path d="M-31-15L-14-4L0-24L14-4L31-15L25 12H-25Z"/><path d="M-25 5H25"/><circle cy="-4" r="6" fill="#ff6895"/></g>`)]
const rewards=[...hatCost,...hairCost].filter(Boolean).sort((a,b)=>a-b)
const star='<span class="star">★</span>'
const back=`<button aria-label="Domů" onclick="home()">${icon('home')}</button>`
const gear=`<button aria-label="Pro rodiče" onclick="gate()">${icon('settings')}</button>`
const score=()=>`<span class="score">${star} ${s.count}</span>`
function chooseProfile(){
 screen('profiles',`<header>${back}Kdo hraje?${gear}</header><div class="panel">${profiles.map((p,i)=>`<button class="player" aria-pressed="${i===active}" onclick="switchTo(${i})">${avatars[p.avatar]} ${p.name} · ${p.count} ★</button>`).join('')}<p>Nového hráče přidáš v nastavení pro rodiče.</p></div>`)
}
function switchTo(i,parent=false){
 active=i;s=profiles[i];save()
 if(parent)settings()
 else home()
}
function namePlayer(add){
 const name=clean(prompt('Přezdívka hráče (nejvýše 18 znaků)',add?'Hráč '+(profiles.length+1):s.name))
 if(!name)return
 if(add){
  if(profiles.length>=avatars.length)return
  const avatar=avatars.findIndex((_,i)=>profiles.every(p=>p.avatar!==i))
  profiles.push({...fresh(),name,avatar})
  switchTo(profiles.length-1,true)
 }else{s.name=name;save();settings()}
}
function removePlayer(){
 if(profiles.length<2||!confirm('Smazat profil '+s.name+' včetně všech výsledků a ozdob?'))return
 profiles.splice(active,1);switchTo(0,true)
}
function resetProgress(){
 if(!confirm('Smazat pokrok, hvězdičky a ozdoby hráče '+s.name+'?'))return
 const {stats,count,log,pairs,misses,results,history,hat,hair}=fresh()
 Object.assign(s,{stats,count,log,pairs,misses,results,history,hat,hair})
 save();settings()
}
function profileTools(){
 return `<div class="tools"><label>Hráč <select onchange="switchTo(+this.value,true)">${profiles.map((p,i)=>`<option value="${i}" ${i===active?'selected':''}>${avatars[p.avatar]} ${p.name}</option>`).join('')}</select></label>
 ${profiles.length<avatars.length?'<button onclick="namePlayer(true)">＋ Přidat hráče</button>':''}
 <button onclick="namePlayer(false)">Přejmenovat</button>
 ${profiles.length>1?'<button onclick="removePlayer()">Smazat profil</button>':''}</div>`
}
function report(){
 const ok=letters.reduce((v,l)=>v+stat(l).ok,0),total=s.count-s.pairs
 const practice=letters.filter(l=>stat(l).retry&&s.on.includes(l))
 return `<h3>Pokrok · ${s.name}</h3>
 <p>${ok} z ${total} samostatně ${total?'('+Math.round(100*ok/total)+' %)':''} · ${letters.filter(learned).length} se zlatou hvězdou</p>
 ${practice.length?'<p>Vrátíme se k písmenům '+practice.join(', ')+'</p>':''}
 <p>Posledních deset odpovědí<br>${s.log.map(v=>v?'🟢':'🟡').join(' ')||'—'}</p>
 <table><thead><tr><th>Hra</th><th>🟢 Samostatně</th><th>🟡 S pomocí</th></tr></thead><tbody>
 ${games.slice(0,5).map((g,i)=>`<tr><td>${g}</td><td>${s.results[i][0]}</td><td>${s.results[i][1]}</td></tr>`).join('')}</tbody></table>
 <p>Rozpis her od verze 2.4. Pexeso zvlášť · ${s.pairs} dvojic, ${s.misses} neshod.</p>
 <table><thead><tr><th>Písmeno</th><th>Samostatně</th><th>S pomocí</th><th>Obrázky</th></tr></thead><tbody>
 ${letters.filter(l=>stat(l).last).map(l=>`<tr><td>${l} ${learned(l)?'⭐':''}</td><td>${stat(l).ok}</td><td>${stat(l).help}</td><td>${stat(l).seen.length}/${Object.keys(words[l]).length}</td></tr>`).join('')}</tbody></table>
 <p>Obrázky počítáme jen při samostatné odpovědi v obrazových úlohách. Poslech a spojování velikostí nepřidávají obrázky.</p>`
}

function home(){
 screen('home',`<header><button aria-label="Zvuk" aria-pressed="${s.sound}" onclick="s.sound=!s.sound;save();home();speak('Ahoj!','on')">${icon(s.sound?'sound':'off')}</button><button class="who" aria-label="Změnit hráče" onclick="chooseProfile()">${avatars[s.avatar]} ${s.name}</button><button class="score" aria-label="Luniny odměny" onclick="dress()">${star} ${s.count}</button>${gear}</header>
 <div class="hero"><h1>${[...'Písmenka'].map((c,i)=>`<span style="color:${['#8052d8','#ed5294','#fa9435','#23adac','#5283eb'][i%5]}">${c}</span>`).join('')}</h1>
 <button class="luna" onclick="speak('Ahoj, jsem Luna! Pomoz mi vrátit písmenka do knížky.','hello')">${pony}</button></div>
 <nav><button onclick="start(0)"><b><img alt="" src="${words.A.auto}"></b>Najdi obrázek</button>
 <button onclick="start(1)"><b>Ab</b>Najdi písmenko</button>
 <button onclick="more()"><b>🎲</b>Další hry</button><button onclick="book()"><b style="color:#994881">${icon('book').replace('<svg','<svg style="width:1.35em;fill:#fff6ce"')}</b>Moje knížka</button></nav>
 <footer>Písmenka 2.4.1 · ©Cambor 2026 AI · Twemoji CC BY 4.0${saveError?' · Ukládání selhalo':''}${update?'<button onclick="upgrade()">Aktualizovat</button>':''}</footer>`)
}
function gate(){
 const a=5+Math.floor(Math.random()*5)
 if(prompt('Pro rodiče · Kolik je '+a+' + 7?')===String(a+7))settings()
}
function settings(){
 screen('settings',`<header>${back}Pro rodiče${score()}</header><section class="panel">${profileTools()}
 ${Object.entries({sound:'Zvuk',labels:'Názvy obrázků',auto:'Automaticky dál',wake:'Neuspávat při hře'}).map(([k,v])=>`<label class="row">${v}<input type="checkbox" ${s[k]?'checked':''} onchange="s.${k}=this.checked;save()"></label>`).join('')}
 <label class="row">Hlas Luny<select onchange="s.system=this.value==='system';save();speak('Ahoj!','on')"><option value="luna">Kasandra · offline</option><option value="system" ${s.system?'selected':''}>Ze zařízení</option></select></label>
 <button onclick="speak('Ahoj, jsem Luna! Pomoz mi najít písmenka do knížky!','hello')">Poslechnout hlas</button>
 <p>Kasandra je syntetický hlas ve hře. <a href="https://huggingface.co/ondrazarici/Cassandra-Kasandra-piper-cz">Ondřej Šimek</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Hlas zařízení může vyžadovat internet. ${synth?.getVoices().some(v=>/^cs/i.test(v.lang))?'':'Český systémový hlas teď není dostupný.'} Neuspávání závisí na podpoře zařízení.</p>
 <label class="row">Možnosti<select onchange="s.level=+this.value;save()">${[0,2,3,4].map(n=>`<option value="${n}" ${n===s.level?'selected':''}>${n||'Automaticky'}</option>`).join('')}</select></label>
 <h3>Skupiny písmen</h3><p>Vyberte alespoň dvě. Počet možností se přizpůsobí výběru. C a Ch oddělujeme, lze-li to.</p>
 <button onclick="s.on=easy.slice();save();settings()">Začátek</button> <button onclick="s.on=letters.slice();save();settings()">Všechny</button>
 <div class="chips">${letters.map(l=>`<button aria-pressed="${s.on.includes(l)}" onclick="toggle(this,'${l}')">${l}</button>`).join('')}</div>
 ${report()}
 <p><button onclick="resetProgress()">Smazat pokrok</button></p>
 <p>©Cambor 2026 AI · <a href="https://github.com/twitter/twemoji">Twemoji, Twitter a přispěvatelé</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · Andika, SIL OFL</p>${back}</section>`)
}
function toggle(b,l){
 if(s.on.includes(l)){
  if(s.on.length<=2)return alert('Nechte zapnutá alespoň dvě písmenka.')
  s.on=s.on.filter(x=>x!==l)
 }else s.on.push(l)
 b.setAttribute('aria-pressed',s.on.includes(l));save()
}
function book(){
 screen('book',`<header>${back}Moje knížka${score()}</header><section class="panel">${rainbow()}<button class="closet" onclick="dress()">${pony}<br>🎀 Ozdobit Lunu</button>
 <div class="chips">${letters.filter(l=>s.on.includes(l)).map(l=>`<button class="${stat(l).last?'lit '+(s.history.includes(l)?'arrive':''):''}" onclick="speak('${NAME[l]}. ${Object.keys(words[l]).join('. ')}','${l}',...Object.keys(words['${l}']))">${l} ${l.toLowerCase()}<small>${learned(l)?'⭐':stat(l).last?'✓':'○'}</small></button>`).join('')}</div>
 <p>✓ Procvičeno &nbsp; ⭐ Třikrát bez pomoci se dvěma či více obrázky</p><button class="primary" onclick="start(0)">▶ Hrát</button></section>`)
 speak('Tady jsou naše písmenka. Klepni na některé.','book')
}
const pick=a=>a[Math.floor(Math.random()*a.length)]
function shuffle(a){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function difficulty(){
 const recent=s.log.filter(Boolean).length
 return s.level||(s.log.length===10&&recent>=9?4:s.log.length>=5&&s.log.slice(-5).filter(Boolean).length>=4?3:2)
}
function makeRound(){
 const n=difficulty()
 const pool=shuffle([...s.on]).sort((a,b)=>stat(a).last-stat(b).last)
 const due=pool.filter(l=>stat(l).retry&&stat(l).retry<=s.count)
 const l=(s.count%3===0&&due.length?due:pool)[0]
 const alternatives=pool.filter(x=>x!==l&&![l+x,x+l].includes('CCh'))
 const choices=shuffle([l,...shuffle(alternatives.length?alternatives:pool.filter(x=>x!==l)).slice(0,n-1)])
 const items=choices.map(x=>{
  const all=Object.keys(words[x]),other=all.filter(w=>w!==stat(x).word)
  return Object.freeze({l:x,w:pick(other.length?other:all)})
 })
 const target=items.find(i=>i.l===l)
 return Object.freeze({id:id+1,items:Object.freeze(items),target,mode,task:mode===2?'Najdi písmeno '+NAME[l]+'.':mode===3?'Najdi malé písmeno '+NAME[l]+'.':mode===4?'Co chybí na začátku slova '+target.w+'?':mode?'Které písmenko je první ve slově '+target.w+'?':'Najdi obrázek. Které slovo začíná na písmeno '+NAME[l]+'?'})
}
const display=({l,w},picture)=>picture?`<img draggable="false" alt="${w}" src="${words[l][w]}">${s.labels?'<small>'+w+'</small>':''}`:`<strong>${l} ${l.toLowerCase()}</strong>`
let collected=[],setStart=0,lastPraise=''
const praises=[['yes','Výborně!'],['bravo','Skvělá práce!'],['wow','Paráda!'],['great','Krásně ti to jde!'],['magic','To byla trefa!'],['yay','Povedlo se!']]
function compliment(helped){
 const pair=helped&&lastPraise!=='help'?['help','Máme to!']:pick(praises.filter(([k])=>k!==lastPraise))
 lastPraise=pair[0];return pair
}
function more(){
 screen('more',`<header>${back}Další hry${score()}</header>
 <section class="panel"><button class="helper" onclick="speak('Co si spolu zahrajeme?','games')">${pony}</button>
 <nav>${['🔊','A a','_🍎','🃏'].map((ico,j)=>`<button onclick="start(${j+2})"><b>${ico}</b>${games[j+2]}</button>`).join('')}</nav></section>`)
 speak('Co si spolu zahrajeme?','games')
}
function start(m){
 if(m===2&&!s.sound){
  screen('more',`<header>${back}Poslouchej${score()}</header><section class="panel">${pony}<p>Pro poslech potřebujeme zvuk.</p><button class="primary" onclick="s.sound=true;save();start(2)">🔊 Zapnout a hrát</button></section>`)
  return
 }
 mode=m;step=0;setStart=s.count;collected=[]
 if(m===5)memory()
 else play()
}
function ask(r){
 const {w,l}=r.target
 const keys=[['find'+l],['ask'+w],['listen',l],['match',l],['missing',w]]
 speak(r.task,...keys[r.mode])
}
function question(r){
 const {l,w}=r.target
 if(mode===2)return '<strong aria-label="Přehrát písmeno">🔊</strong>'
 if(mode===3)return `<strong>${l}</strong>`
 if(mode===4)return `<img alt="Obrázek" src="${words[l][w]}"><b class="gap">_${w.slice(l.length)}</b>`
 return display(r.target,mode===1)
}
function remember(l){
 s.history=[...s.history.filter(x=>x!==l),l].slice(-5)
}
function record(i,helped){
 const t=stat(i.l)
 s.count++;t.last=s.count
 if(helped){t.help++;t.retry=s.count+2}
 else{t.ok++;t.retry=0}
 if(![2,3].includes(mode)){
  t.word=i.w
  if(!helped&&!t.seen.includes(i.w))t.seen.push(i.w)
 }
 s.results[mode][Number(helped)]++
 s.stats[i.l]=t;s.log=[...s.log.slice(-9),!helped];remember(i.l);collected.push(i.l);save()
}

function play(){
 const r=makeRound(),n=r.items.length
 screen('play',`<header>${back}<span>${step+1} / 5</span>${score()}${gear}</header>
 <button class="guide">${pony}<span aria-live="polite">${games[mode]} ${icon('sound')}</span></button>
 <button class="target">${question(r)}</button>
 <div style="--n:${n}" class="grid ${n===3?'three':''}">${r.items.map(i=>`<button class="answer">${mode===3?`<strong>${i.l.toLowerCase()}</strong>`:display(i,!mode)}</button>`).join('')}</div>
 <div class="buttons"><button class="next primary" hidden>Další ➜</button></div>`,r)
 const guide=main.querySelector('.guide'),label=guide.querySelector('span'),next=main.querySelector('.next')
 const answers=[...main.querySelectorAll('.answer')]
 let helped=false,done=false
 guide.onclick=()=>{if(!done)ask(r)}
 main.querySelector('.target').onclick=()=>{if(done)return;const {l,w}=r.target;if([1,4].includes(mode))speak(w,w);else speak(NAME[l],l)}
 function advance(){if(id===r.id&&done)++step===5?finish():play()}
 next.onclick=advance
 answers.forEach((b,j)=>b.onclick=()=>{
  if(done||id!==r.id||b.disabled)return
  const i=r.items[j]
  if(i!==r.target){
   if(helped){guide.classList.remove("try");void guide.offsetWidth}
   helped=true;b.disabled=true;guide.className='guide try';label.textContent='Zkus to znovu'
   speak((r.mode?NAME[i.l]:i.w)+'. Zkus to znovu. '+r.task,'again')
   return
  }
  done=true
  record(i,helped)
  if(mode===4)main.querySelector('.gap').textContent=i.w
  if(mode===2)main.querySelector('.target').innerHTML=display(i,false)
  answers.forEach(a=>a.disabled=true);b.classList.add('yes')
  main.querySelector('.score').outerHTML=score()
  guide.className='guide happy';label.textContent=helped?'Máme to! ★':'Skvěle! ★'
  const praise=compliment(helped)
  const picture=![2,3].includes(mode)
  speak(praise[1]+' '+(picture?i.w+'. ':'')+'Písmeno '+NAME[i.l]+'.',praise[0],picture?'say'+i.w:i.l)
  next.hidden=false;chime()
  if(s.auto)timer=setTimeout(advance,4800)
 })
 ask(r)
}
function memory(){
 const pool=shuffle([...s.on])
 if(pool.length>2&&pool.includes('C')&&pool.includes('Ch'))pool.splice(Math.max(pool.indexOf('Ch'),pool.indexOf('C')),1)
 const items=pool.slice(0,difficulty()).map(l=>({l,w:pick(Object.keys(words[l]))}))
 const n=items.length,turn=id+1
 const cards=[...items,...shuffle([...items])]
 screen('memory',`<header>${back}<span id="pairs">0 / ${n}</span>${score()}${gear}</header>
 <button class="guide">${pony}<span aria-live="polite">Najdi dvojici ${icon('sound')}</span></button>
 <div class="deck" style="--pairs:${n}">${cards.map((v,j)=>`<button class="card" data-type="${j<n?'picture':'letter'}" aria-label="${j<n?'Obrázek':'Písmeno'} ${j%n+1}">?</button>`).join('')}</div>
 <div class="buttons"><button class="hint" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1 12Q12 -4 23 12Q12 28 1 12Z"/><circle cx="12" cy="12" r="4"/></svg> Ukázat</button><button hidden class="primary next">Hotovo ➜</button></div>`,{id:turn,items,cards})
 const guide=main.querySelector('.guide'),label=guide.querySelector('span'),next=main.querySelector('.next')
 const buttons=[...main.querySelectorAll('.card')]
 const hint=main.querySelector('.hint')
 let first=-1,busy=false,visible=false
 hint.onclick=()=>{
  if(turn!==id||busy||step===n)return
  visible=!visible
  hint.setAttribute('aria-pressed',String(visible))
  hint.lastChild.textContent=visible?' Zakrýt':' Ukázat'
  buttons.forEach((b,j)=>{if(!b.disabled&&j!==first)close(j)})
  if(first<0){guide.className='guide';label.textContent='Najdi dvojici'}
  if(visible)promptPair()
  else if(first>=0)buttons[first].click()
  else promptPair()
 }
 function promptPair(){
  if(visible)speak('Spoj obrázek s prvním písmenkem.','peek')
  else speak('Otoč jednu růžovou a jednu modrou kartičku. Hledej obrázek a jeho první písmenko.','turnPair')
 }
 function describe(j){
  const {w,l}=cards[j],picture=j<n
  const keys=[picture?w:l]
  if(!visible)keys.push(picture?'pickBlue':'pickPink')
  speak((picture?w:NAME[l])+'. '+(picture?'Najdi písmenko.':'Najdi obrázek.'),...keys)
 }
 guide.onclick=()=>{if(!busy&&step<n){if(first<0)promptPair();else buttons[first].click()}}
 function close(j){
  buttons[j].classList.remove('selected')
  if(visible){open(j);return}
  buttons[j].textContent='?'
  buttons[j].className='card'
  buttons[j].setAttribute('aria-label',(j<n?'Obrázek ':'Písmeno ')+(j%n+1))
 }
 function open(j){
  const b=buttons[j]
  b.innerHTML=display(cards[j],j<n);b.classList.add('open');b.removeAttribute('aria-label')
 }
 function complete(){if(turn===id&&step===n)finish()}
 next.onclick=complete
 buttons.forEach((b,j)=>b.onclick=()=>{
  if(turn!==id||busy||b.disabled)return
  if(first===j){describe(j);return}
  const i=cards[j]
  if(first<0||(first<n)===(j<n)){
   if(first>=0)close(first)
   first=j;open(j);b.classList.add('selected');guide.className='guide'
   label.textContent=j<n?'Najdi písmenko':'Najdi obrázek'
   describe(j)
   return
  }
  open(j)
  const a=first;first=-1
  if(cards[a]!==i){
   busy=true;hint.disabled=true;b.classList.add('selected');s.misses++;save()
   guide.className='guide try';label.textContent='Zkus to znovu'
   speak('Zkus jinou dvojici.','retry')
   timer=setTimeout(()=>{
    if(turn!==id)return
    close(a);close(j);busy=false;hint.disabled=false;guide.className='guide';label.textContent='Najdi dvojici'
   },1650)
   return
  }
  buttons[a].classList.remove('selected')
  buttons[a].disabled=b.disabled=true
  s.pairs++;s.count++;step++;save()
  main.querySelector('#pairs').textContent=step+' / '+n
  main.querySelector('.score').outerHTML=score()
  guide.className='guide happy';label.textContent='Dvojice! ★'
  chime();speak(i.w+'. Písmeno '+NAME[i.l]+'.','pair','say'+i.w)
  if(step===n){
   hint.hidden=true;next.hidden=false
   if(s.auto)timer=setTimeout(complete,4600)
  }
 })
 promptPair()
}
function rainbow(){
 const colors=['#ff718f','#ffab54','#ffdc4b','#5ed595','#55c4fa','#9583f6','#c374dc']
 const next=rewards.find(x=>x>s.count)
 return `<div class="rain"><svg viewBox="0 0 310 155" role="img" aria-label="Duhová cesta, ${Math.min(50,s.count)} z 50">
 ${colors.map((c,j)=>{
  const r=143-11*j,d=`M${155-r} 150a${r} ${r} 0 0 1 ${2*r} 0`
  return `<path d="${d}" stroke="#ede7f5"/><path d="${d}" stroke="${c}" pathLength="50" stroke-dasharray="${Math.min(s.count,50)} 50"/>`
 }).join('')}</svg><div>${next?'🎁 '+s.count+' / '+next+' ★':'🌈 Hotovo!'}</div></div>`
}
function dress(){
 const entering=!main.classList.contains('dress')
 const choices=(k,costs,names)=>costs.map((cost,j)=>`<button aria-label="${names[j]}" aria-pressed="${s[k]===j}" ${cost>s.count?'disabled':''} onclick="s.${k}=${j};save();dress();chime()">${k==='hat'?['∅','🎀','🎀','👑','👑'][j]:`<span style="background:linear-gradient(120deg,${palettes[j].join(',')})"></span>`}<small>${names[j]}</small>${s.count<cost?'🔒 '+cost+'★':''}</button>`).join('')
 screen('dress',`<header>${back}Luniny ozdoby${score()}</header>
 <section class="panel">${rainbow()}${pony}
 <div class="looks">${choices('hat',hatCost,['Bez ozdob','Růžová','Mátová','Zlatá','Ledová'])}</div>
 <div class="looks">${choices('hair',hairCost,['Duha','Jahoda','Moře','Soumrak'])}</div>
 <button onclick="book()">${icon('book')} Knížka</button> <button class="primary" onclick="start(0)">▶ Hrát</button></section>`)
 if(entering)speak('Vyber mi ozdobu nebo barvu hřívy.','dress')
}
function finish(){
 const gift=rewards.some(x=>x>setStart&&x<=s.count)
 const win=mode===5?'Všechny dvojice!':'Pět hvězdiček!'
 screen('end',`<header>${back}${score()}</header><section>${pony}<h2>${win}</h2>
 <div class="earned">${mode===5?star.repeat(step):collected.map(l=>`<b>${l}</b>`).join('')}</div>
 <div class="tools"><button class="primary" onclick="start(mode)">▶ Znovu</button>
 <button onclick="book()">${icon('book')} Knížka</button><button onclick="dress()" aria-label="Ozdoby">${gift?'🎁 Novinka':'🎀'}</button></div></section>`)
 speak(win+(gift?' Čeká tě překvapení!':''),mode===5?'complete':'win',...(gift?['gift']:[]))
}

home()
function upgrade(){update?.postMessage('activate')}
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 const sw=navigator.serviceWorker
 let controlled=!!sw.controller
 sw.oncontrollerchange=()=>{if(controlled)location.reload();controlled=true}
 sw.register('./sw.js').then(reg=>{
  function offer(){if(reg.waiting&&sw.controller){update=reg.waiting;if(main.className==='home')home()}}
  offer()
  reg.onupdatefound=()=>{reg.installing.addEventListener('statechange',offer)}
 }).catch(()=>{})
}
let audio
function chime(){
 if(!s.sound)return
 try{
  audio??=new AudioContext()
  audio.resume()
  for(const [offset,hz] of [[0,660],[.11,880]]){
   const tone=audio.createOscillator(),gain=audio.createGain(),time=audio.currentTime+offset
   tone.frequency.value=hz
   gain.gain.setValueAtTime(.055,time)
   gain.gain.exponentialRampToValueAtTime(.0001,time+.22)
   tone.connect(gain).connect(audio.destination)
   tone.start(time);tone.stop(time+.23)
  }
 }catch{}
}

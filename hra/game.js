const main=document.querySelector('main'), letters=Object.keys(words).sort((a,b)=>a.localeCompare(b,'cs'))
const key='luna-pismenka-2.0', easy=['A','B','D','J','K','M','P','S','T','Z']
const fresh=()=>({on:easy.slice(),system:false,sound:true,labels:false,wake:false,auto:true,level:0,log:[],stats:{},count:0})
function read(){
 const s=fresh()
 try{
  const v=JSON.parse(localStorage.getItem(key))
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
let s=read(),id=0,timer,round,mode,step,lock,pending=false,update,saveError=false
const stat=l=>s.stats[l]??{ok:0,help:0,last:0,retry:0,seen:[]}
const learned=l=>stat(l).ok>=3&&stat(l).seen.length>=2
function save(){try{localStorage.setItem(key,JSON.stringify(s));saveError=false}catch{saveError=true}}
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
 if(!s.system&&keys.length&&keys.every(k=>clips[k])){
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
 main.className=name;main.innerHTML=html;wake();window.scrollTo(0,0)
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
<use href="#ear"/><use href="#ear" transform="translate(220) scale(-1 1)"/>
<path fill="white" d="M39 113Q37 43 112 44Q183 44 181 114Q188 175 110 175Q32 175 39 113Z"/>
<path fill="url(#mane)" d="M38 104Q28 54 80 43Q117 25 150 51Q174 59 176 91Q149 92 131 69Q110 103 72 92L88 73Q62 94 38 104Z"/>
<path fill="#ffe18b" d="M92 55L107 5Q110 0 113 5L129 55Q112 65 92 55Z"/>
<path stroke="#e89751" stroke-width="3" d="M102 25l15-6M97 44l25-9"/>
<path stroke="#fff" opacity=".65" fill="none" d="M48 80Q56 65 72 61M147 61l7 6"/>
<g class="features">
<g class="normal"><use href="#eye"/><use href="#eye" transform="translate(220) scale(-1 1)"/></g>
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
const star='<span class="star">★</span>'
const back=`<button aria-label="Domů" onclick="home()">${icon('home')}</button>`
const gear=`<button aria-label="Pro rodiče" onclick="gate()">${icon('settings')}</button>`
const score=()=>`<span class="score">${star} ${s.count}</span>`
function home(){
 screen('home',`<header><button aria-label="Zvuk" aria-pressed="${s.sound}" onclick="s.sound=!s.sound;save();home();speak('Ahoj!','on')">${icon(s.sound?'sound':'off')}</button>${score()}${gear}</header>
 <div class="hero"><h1>${[...'Písmenka'].map((c,i)=>`<span style="color:${['#8052d8','#ed5294','#fa9435','#23adac','#5283eb'][i%5]}">${c}</span>`).join('')}</h1>
 <button class="luna" onclick="speak('Ahoj, jsem Luna! Pomoz mi vrátit písmenka do knížky.','hello')">${pony}</button></div>
 <nav><button onclick="start(0)"><b><img alt="" src="${words.A.auto}"></b>Najdi obrázek</button>
 <button onclick="start(1)"><b>Ab</b>Najdi písmenko</button>
 <button onclick="book()"><b style="color:#994881">${icon('book').replace('<svg','<svg style="width:1.35em;fill:#fff6ce"')}</b>Moje knížka</button></nav>
 <footer>Písmenka 2.1.1 · ©Cambor 2026 AI · Twemoji CC BY 4.0${saveError?' · Ukládání selhalo':''}${update?'<button onclick="upgrade()">Aktualizovat</button>':''}</footer>`)
}
function gate(){
 const a=5+Math.floor(Math.random()*5)
 if(prompt('Pro rodiče · Kolik je '+a+' + 7?')===String(a+7))settings()
}
function settings(){
 screen('settings',`<header>${back}Pro rodiče${score()}</header><section class="panel">
 ${Object.entries({sound:'Zvuk',labels:'Názvy obrázků',auto:'Automaticky dál',wake:'Neuspávat při hře'}).map(([k,v])=>`<label class="row">${v}<input type="checkbox" ${s[k]?'checked':''} onchange="s.${k}=this.checked;save()"></label>`).join('')}
 <label class="row">Hlas Luny<select onchange="s.system=this.value==='system';save();speak('Ahoj!','on')"><option value="luna">Kasandra · offline</option><option value="system" ${s.system?'selected':''}>Ze zařízení</option></select></label>
 <button onclick="speak('Ahoj, jsem Luna! Pomoz mi najít písmenka do knížky!','hello')">Poslechnout hlas</button>
 <p>Kasandra je syntetický hlas ve hře. <a href="https://huggingface.co/ondrazarici/Cassandra-Kasandra-piper-cz">Ondřej Šimek</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Hlas zařízení může vyžadovat internet. ${synth?.getVoices().some(v=>/^cs/i.test(v.lang))?'':'Český systémový hlas teď není dostupný.'} Neuspávání závisí na podpoře zařízení.</p>
 <label class="row">Možnosti<select onchange="s.level=+this.value;save()">${[0,2,3,4].map(n=>`<option value="${n}" ${n===s.level?'selected':''}>${n||'Automaticky'}</option>`).join('')}</select></label>
 <h3>Skupiny písmen</h3><p>Vyberte alespoň dvě. Počet možností se přizpůsobí výběru. C a Ch oddělujeme, lze-li to.</p>
 <button onclick="s.on=easy.slice();save();settings()">Začátek</button> <button onclick="s.on=letters.slice();save();settings()">Všechny</button>
 <div class="chips">${letters.map(l=>`<button aria-pressed="${s.on.includes(l)}" onclick="toggle(this,'${l}')">${l}</button>`).join('')}</div>
 <h3>Pokrok</h3><p>Samostatně / s pomocí · počet různých obrázků zvládnutých samostatně</p>
 ${letters.filter(l=>stat(l).last).map(l=>`<div>${l} &nbsp; ${stat(l).ok} / ${stat(l).help} · ${stat(l).seen.length}</div>`).join('')}
 <p><button onclick="if(confirm('Opravdu smazat všechny hvězdičky a pokrok?')){Object.assign(s,{stats:{},count:0,log:[]});save();settings()}">Smazat pokrok</button></p>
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
 screen('book',`<header>${back}Moje knížka${score()}</header><section class="panel">${pony}
 <div class="chips">${letters.filter(l=>s.on.includes(l)).map(l=>`<button class="${stat(l).last?'lit':''}" onclick="speak('${NAME[l]}. ${Object.keys(words[l]).join('. ')}','${l}',...Object.keys(words['${l}']))">${l} ${l.toLowerCase()}<small>${learned(l)?'⭐':stat(l).last?'✓':'○'}</small></button>`).join('')}</div>
 <p>✓ Procvičeno &nbsp; ⭐ Třikrát bez pomoci se dvěma či více obrázky</p><button class="primary" onclick="start(0)">▶ Hrát</button></section>`)
 speak('Tady jsou naše písmenka. Klepni na některé.','book')
}
const pick=a=>a[Math.floor(Math.random()*a.length)]
function shuffle(a){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function makeRound(){
 const recent=s.log.filter(Boolean).length
 const n=s.level||(s.log.length===10&&recent>=9?4:s.log.length>=5&&s.log.slice(-5).filter(Boolean).length>=4?3:2)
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
 return Object.freeze({id:id+1,items:Object.freeze(items),target,mode,task:mode?'Které písmenko je první ve slově '+target.w+'?':'Najdi obrázek. Které slovo začíná na písmeno '+NAME[l]+'?'})
}
const display=({l,w},picture)=>picture?`<img draggable="false" alt="${w}" src="${words[l][w]}">${s.labels?'<small>'+w+'</small>':''}`:`<strong>${l} ${l.toLowerCase()}</strong>`
function start(m){mode=m;step=0;play()}
function play(){
 const r=makeRound(),n=r.items.length
 screen('play',`<header>${back}<span>${step+1} / 5</span>${score()}${gear}</header>
 <button class="guide">${pony}<span aria-live="polite">${mode?'Najdi písmenko':'Najdi obrázek'} ${icon('sound')}</span></button>
 <button class="target">${display(r.target,mode)}</button>
 <div style="--n:${n}" class="grid ${n===3?'three':''}">${r.items.map(i=>`<button class="answer">${display(i,!mode)}</button>`).join('')}</div>
 <div class="buttons"><button class="next primary" hidden>Další ➜</button></div>`,r)
 const guide=main.querySelector('.guide'),label=guide.querySelector('span'),next=main.querySelector('.next')
 const answers=[...main.querySelectorAll('.answer')]
 let helped=false,done=false
 guide.onclick=()=>{if(!done)speak(r.task,r.mode?'ask'+r.target.w:'find'+r.target.l)}
 main.querySelector('.target').onclick=()=>{if(!done)speak(r.mode?r.target.w:NAME[r.target.l],r.mode?r.target.w:r.target.l)}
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
  const t=stat(i.l)
  s.count++;t.last=s.count;t.word=i.w
  if(helped){t.help++;t.retry=s.count+2}
  else{t.ok++;t.retry=0;if(!t.seen.includes(i.w))t.seen.push(i.w)}
  s.stats[i.l]=t;s.log=[...s.log.slice(-9),!helped];save()
  answers.forEach(a=>a.disabled=true);b.classList.add('yes')
  main.querySelector('.score').outerHTML=score()
  guide.className='guide happy';label.textContent=helped?'Máme to! ★':'Skvěle! ★'
  speak(label.textContent.slice(0,-2)+' '+i.w+'. První písmeno je '+NAME[i.l]+'.',helped?'help':pick(['yes','bravo','wow']),'say'+i.w)
  next.hidden=false;chime()
  if(s.auto)timer=setTimeout(advance,4800)
 })
 speak(r.task,r.mode?'ask'+r.target.w:'find'+r.target.l)
}
function finish(){
 screen('end',`<header>${back}${score()}</header><section>${pony}<h2>Pět hvězdiček!</h2><h2>${star.repeat(5)}</h2><button class="primary" onclick="start(mode)">▶ Ještě jednou</button> <button onclick="book()">${icon('book')} Knížka</button></section>`)
 speak('Pět hvězdiček! Děkuji za pomoc.','win')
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
